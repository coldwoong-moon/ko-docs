<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-hashicorp-vault | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# HashiCorp Vault에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 HashiCorp Vault에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 GitHub Actions 워크플로가 HashiCorp Vault에 인증해 시크릿을 가져올 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 HashiCorp Vault를 구성하는 방법을 간략히 설명하고, [hashicorp/vault-action](https://github.com/hashicorp/vault-action) 액션에서 이 구성을 사용해 HashiCorp Vault에서 시크릿을 가져오는 방법을 보여 줍니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

## HashiCorp Vault에 ID 제공업체 추가하기

HashiCorp Vault에서 OIDC를 사용하려면 GitHub OIDC 제공업체에 대한 신뢰 구성을 추가해야 합니다. 자세한 내용은 HashiCorp Vault [문서](https://www.vaultproject.io/docs/auth/jwt)를 참고하세요.

인증에 JSON 웹 토큰(JWT)을 받아들이도록 Vault 서버를 구성하려면 다음과 같이 합니다.

1. JWT `auth` 메서드를 활성화하고 `write`를 사용해 Vault에 구성을 적용합니다.
    `oidc_discovery_url`과 `bound_issuer` 매개변수에는 `https://token.actions.githubusercontent.com`을 사용합니다. 이 매개변수들을 사용하면 Vault 서버가 인증 과정에서 받은 JSON 웹 토큰(JWT)을 검증할 수 있습니다.

    ```shell
    vault auth enable jwt
    ```

    ```shell
    vault write auth/jwt/config \
      bound_issuer="https://token.actions.githubusercontent.com" \
      oidc_discovery_url="https://token.actions.githubusercontent.com"
    ```

1. 워크플로가 시크릿을 가져오는 데 사용할 특정 경로에만 접근 권한을 부여하는 정책을 구성합니다. 고급 정책은 HashiCorp Vault [정책 문서](https://www.vaultproject.io/docs/concepts/policies)를 참고하세요.

    ```shell
    vault policy write myproject-production - <<EOF
    # Read-only permission on 'secret/data/production/*' path

    path "secret/data/production/*" {
      capabilities = [ "read" ]
    }
    EOF
    ```

1. 서로 다른 정책을 함께 묶는 역할을 구성합니다. 인증이 성공하면 이 정책들이 결과로 나온 Vault 액세스 토큰에 연결됩니다.

    ```shell
    vault write auth/jwt/role/myproject-production -<<EOF
    {
      "role_type": "jwt",
      "user_claim": "actor",
      "bound_claims": {
        "repository": "user-or-org-name/repo-name"
      },
      "policies": ["myproject-production"],
      "ttl": "10m"
    }
    EOF
    ```

- `ttl`은 결과로 나온 액세스 토큰의 유효 기간을 정의합니다.
- `bound_claims` 매개변수가 보안 요구 사항에 맞게 정의되어 있고 조건이 하나 이상 있는지 확인하세요. 필요에 따라 `bound_subject`와 `bound_audiences` 매개변수도 설정할 수 있습니다.
- 받은 JWT 페이로드의 임의 클레임을 확인하기 위해 `bound_claims` 매개변수에는 클레임과 필요한 값의 집합이 들어 있습니다. 위 예제에서 역할은 `user-or-org-name` 계정이 소유한 `repo-name` 리포지토리에서 들어오는 모든 인증 요청을 받아들입니다.
- GitHub의 OIDC 제공업체가 지원하는 사용 가능한 모든 클레임을 보려면 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-token-claims)를 참고하세요.

자세한 내용은 HashiCorp Vault [문서](https://www.vaultproject.io/docs/auth/jwt)를 참고하세요.

## GitHub Actions 워크플로 업데이트하기

OIDC를 사용하도록 워크플로를 업데이트하려면 YAML에서 두 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. [`hashicorp/vault-action`](https://github.com/hashicorp/vault-action) 액션을 사용해 OIDC 토큰(JWT)을 클라우드 액세스 토큰으로 교환합니다.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

Vault의 시크릿에 접근할 수 있게 하는 OIDC 통합을 워크플로에 추가하려면 다음과 같이 코드를 변경해야 합니다.

- GitHub OIDC 제공업체에서 토큰을 가져올 권한을 부여합니다.

    - 워크플로에는 `id-token` 값이 `write`로 설정된 `permissions:` 설정이 필요합니다. 그러면 워크플로의 모든 작업에서 OIDC 토큰을 가져올 수 있습니다.

- GitHub OIDC 제공업체에 JWT를 요청하고, 이를 HashiCorp Vault에 제시해 액세스 토큰을 받습니다.

    - [`hashicorp/vault-action`](https://github.com/hashicorp/vault-action) 액션을 사용해 JWT를 가져오고 Vault에서 액세스 토큰을 받을 수 있으며, [Actions 툴킷](https://github.com/actions/toolkit/)을 사용해 작업의 토큰을 가져올 수도 있습니다.

이 예제는 공식 액션과 함께 OIDC를 사용해 HashiCorp Vault에 시크릿을 요청하는 방법을 보여 줍니다.

### 권한 설정 추가하기

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

!!! note "Note"

    `permissions` 키를 사용하면 지정하지 않은 모든 권한은 *접근 권한 없음*으로 설정됩니다. 단, 메타데이터 범위는 예외로 항상 *읽기* 권한을 받습니다. 따라서 `contents: read` 같은 다른 권한을 추가해야 할 수 있습니다. 자세한 내용은 [자동 토큰 인증](../../../tutorials/authenticate-with-github_token.md)을 참고하세요.

### 액세스 토큰 요청하기

`hashicorp/vault-action` 액션은 GitHub OIDC 제공업체에서 JWT를 받은 다음, 시크릿을 가져오기 위해 HashiCorp Vault 인스턴스에 액세스 토큰을 요청합니다. 자세한 내용은 HashiCorp Vault GitHub Action [문서](https://github.com/hashicorp/vault-action)를 참고하세요.

이 예제는 HashiCorp Vault에 시크릿을 요청하는 작업을 만드는 방법을 보여 줍니다.

- `VAULT-URL`: HashiCorp Vault의 URL로 바꿉니다.
- `VAULT-NAMESPACE`: HashiCorp Vault에 설정한 네임스페이스로 바꿉니다. 예: `admin`.
- `ROLE-NAME`: HashiCorp Vault 신뢰 관계에 설정한 역할로 바꿉니다.
- `SECRET-PATH`: HashiCorp Vault에서 가져올 시크릿의 경로로 바꿉니다. 예: `secret/data/production/ci npmToken`.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
jobs:
  retrieve-secret:
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - name: Retrieve secret from Vault
        uses: hashicorp/vault-action@9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b
        with:
          method: jwt
          url: VAULT-URL
          namespace: VAULT-NAMESPACE # HCP Vault and Vault Enterprise only
          role: ROLE-NAME
          secrets: SECRET-PATH

      - name: Use secret from Vault
        run: |
          # This step has access to the secret retrieved above; see hashicorp/vault-action for more details.
```

!!! note "Note"

    - 공용 네트워크에서 Vault 서버에 접근할 수 없다면 사용 가능한 다른 Vault [인증 메서드](https://www.vaultproject.io/docs/auth)와 함께 자체 호스팅 러너를 사용하는 것을 고려하세요. 자세한 내용은 [자체 호스팅 러너](../../../concepts/runners/self-hosted-runners.md)를 참고하세요.
    - Vault Enterprise(HCP Vault 포함) 배포에서는 `VAULT-NAMESPACE`를 설정해야 합니다. 자세한 내용은 [Vault 네임스페이스](https://www.vaultproject.io/docs/enterprise/namespaces)를 참고하세요.

### 액세스 토큰 해지하기

기본적으로 Vault 서버는 TTL이 만료되면 액세스 토큰을 자동으로 해지하므로 액세스 토큰을 직접 해지할 필요가 없습니다. 하지만 작업이 완료되거나 실패한 직후에 액세스 토큰을 해지하려면 [Vault API](https://www.vaultproject.io/api/auth/token#revoke-a-token-self)를 사용해 발급된 토큰을 직접 해지할 수 있습니다.

1. `exportToken` 옵션을 `true`로 설정합니다(기본값: `false`). 그러면 발급된 Vault 액세스 토큰이 환경 변수 `VAULT_TOKEN`으로 내보내집니다.
1. [Revoke a Token (Self)](https://www.vaultproject.io/api/auth/token#revoke-a-token-self) Vault API를 호출해 액세스 토큰을 해지하는 단계를 추가합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
jobs:
  retrieve-secret:
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - name: Retrieve secret from Vault
        uses: hashicorp/vault-action@9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b
        with:
          exportToken: true
          method: jwt
          url: VAULT-URL
          role: ROLE-NAME
          secrets: SECRET-PATH

      - name: Use secret from Vault
        run: |
          # This step has access to the secret retrieved above; see hashicorp/vault-action for more details.

      - name: Revoke token
        # This step always runs at the end regardless of the previous steps result
        if: always()
        run: |
          curl -X POST -sv -H "X-Vault-Token: ${{ env.VAULT_TOKEN }}" \
            VAULT-URL/v1/auth/token/revoke-self
```

## 더 읽을거리

- [재사용 가능한 워크플로에서 OpenID Connect 사용하기](oidc-with-reusable-workflows.md)
- [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)
