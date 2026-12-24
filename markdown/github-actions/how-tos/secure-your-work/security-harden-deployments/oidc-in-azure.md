<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-azure | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Azure에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 Azure에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 Azure 자격 증명을 수명이 긴 GitHub 시크릿으로 저장하지 않고도 GitHub Actions 워크플로가 Azure의 리소스에 접근할 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 Azure를 구성하는 방법을 간략히 설명하고, 토큰을 사용해 Azure에 인증하고 리소스에 접근하는 [`azure/login`](https://github.com/Azure/login) 액션의 워크플로 예제를 제공합니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

2026년 7월 15일 이후에 만들어진 리포지토리와 그 날짜 이후에 이름이 바뀌거나 이전된 리포지토리는 소유자 및 리포지토리 ID가 포함된 변경 불가능한 기본 OIDC `sub` 클레임을 사용합니다(GitHub Enterprise Server에서는 사용할 수 없음). 기존 리포지토리는 새 형식을 선택하지 않는 한 이전 형식을 유지합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#immutable-subject-claims)를 참고하세요.

## Azure에 페더레이션 자격 증명 추가하기

GitHub의 OIDC 제공업체는 Azure의 워크로드 ID 페더레이션과 함께 작동합니다. 개요는 Microsoft 문서 [Workload identity federation](https://docs.microsoft.com/en-us/azure/active-directory/develop/workload-identity-federation)을 참고하세요.

Azure에서 OIDC ID 제공업체를 구성하려면 다음 구성을 수행해야 합니다. 이러한 변경을 하는 방법은 [Azure 문서](https://docs.microsoft.com/en-us/azure/developer/github/connect-from-azure)를 참고하세요.

다음 절차에서는 Microsoft Entra ID(이전 이름 Azure AD)용 애플리케이션을 만듭니다.

1. Entra ID 애플리케이션과 서비스 주체를 만듭니다.
1. Entra ID 애플리케이션에 페더레이션 자격 증명을 추가합니다.
1. Azure 구성을 저장할 GitHub 시크릿을 만듭니다.

ID 제공업체를 구성할 때 참고할 추가 지침은 다음과 같습니다.

- 보안 강화를 위해 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 검토했는지 확인하세요. 예제는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#configuring-the-subject-in-your-cloud-provider)를 참고하세요.
- `audience` 설정의 권장 값은 `api://AzureADTokenExchange`이지만 여기에 다른 값을 지정할 수도 있습니다.

## GitHub Actions 워크플로 업데이트하기

OIDC를 사용하도록 워크플로를 업데이트하려면 YAML에서 두 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. [`azure/login`](https://github.com/Azure/login) 액션을 사용해 OIDC 토큰(JWT)을 클라우드 액세스 토큰으로 교환합니다.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

### 권한 설정 추가하기

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

### 액세스 토큰 요청하기

[`azure/login`](https://github.com/Azure/login) 액션은 GitHub OIDC 제공업체에서 JWT를 받은 다음 Azure에 액세스 토큰을 요청합니다. 자세한 내용은 [`azure/login`](https://github.com/Azure/login) 문서를 참고하세요.

다음 예제는 OIDC ID 토큰을 Azure와 교환해 액세스 토큰을 받으며, 이 토큰으로 클라우드 리소스에 접근할 수 있습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
name: Run Azure Login with OIDC
on: [push]

permissions:
  id-token: write
  contents: read
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: 'Az CLI login'
        uses: azure/login@8c334a195cbb38e46038007b304988d888bf676a
        with:
          client-id: ${{ secrets.AZURE_CLIENT_ID }}
          tenant-id: ${{ secrets.AZURE_TENANT_ID }}
          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}

      - name: 'Run az commands'
        run: |
          az account show
          az group list
```

## 더 읽을거리

- [재사용 가능한 워크플로에서 OpenID Connect 사용하기](oidc-with-reusable-workflows.md)
- [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)
