<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-jfrog | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# JFrog에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 JFrog에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 GitHub에 JFrog 비밀번호, 토큰, API 키를 저장하지 않고도 GitHub Actions 워크플로가 [JFrog](https://jfrog.com/)에 인증해 아티팩트를 내려받고 게시할 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 JFrog를 구성하는 방법을 간략히 설명하고, GitHub Actions 워크플로에서 이 구성을 사용하는 방법을 보여 줍니다.

GitHub Actions 워크플로 예제는 JFrog 문서의 [Sample GitHub Actions Integration](https://jfrog.com/help/r/jfrog-platform-administration-documentation/sample-github-actions-integration)을 참고하세요.

JFrog CLI를 사용하는 GitHub Actions 워크플로 예제는 `jfrog-github-oidc-example` 리포지토리의 [`build-publish.yml`](https://github.com/jfrog/jfrog-github-oidc-example/blob/main/.github/workflows/build-publish.yml)을 참고하세요.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- 보안을 위해 ID 매핑을 구성할 때 JFrog에서 Claims JSON을 설정해야 합니다. 자세한 내용은 [Configure identity mappings](https://jfrog.com/help/r/jfrog-platform-administration-documentation/configure-identity-mappings)와 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#customizing-the-token-claims)를 참고하세요.

    예를 들어 `iss`를 `https://token.actions.githubusercontent.com`으로 설정하고 `repository`를 `octo-org/octo-repo` 같은 값으로 설정할 수 있습니다. JFrog ID 매핑은 각 클레임을 정확한 값과 대조하므로, 지정한 리포지토리의 GitHub Actions 워크플로만 JFrog 플랫폼에 접근할 수 있게 하려면 `event_name`도 `push`처럼 워크플로를 트리거하는 이벤트로 설정하세요. 그러면 `event_name`이 `dynamic`인 Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰이 ID 매핑과 일치하지 않습니다. 워크플로가 둘 이상의 이벤트로 트리거된다면 이벤트 이름마다 별도의 ID 매핑을 만드세요. 다음은 ID 매핑을 구성할 때 사용하는 Claims JSON의 예입니다.

    ```json
    {
        "iss": "https://token.actions.githubusercontent.com",
        "repository": "octo-org/octo-repo",
        "event_name": "push"
    }
    ```

## JFrog에 ID 제공업체 추가하기

JFrog에서 OIDC를 사용하려면 GitHub Actions와 JFrog 플랫폼 사이에 신뢰 관계를 설정합니다. 이 과정에 대한 자세한 내용은 JFrog 문서의 [OpenID Connect Integration](https://docs.jfrog.com/administration/docs/openid-connect-integration)을 참고하세요.

1. JFrog Platform에 로그인합니다.
1. JFrog와 GitHub Actions 워크플로 사이에 신뢰를 구성합니다.
1. ID 매핑을 구성합니다.

## GitHub Actions 워크플로 업데이트하기

### OIDC로 JFrog에 인증하기

GitHub Actions 워크플로 파일에서 JFrog Platform에 구성한 제공업체 이름과 대상(audience)을 사용하고 있는지 확인하세요.

다음 예제에서는 자리 표시자 `YOUR_PROVIDER_NAME`과 `YOUR_AUDIENCE`를 사용합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
permissions:
  id-token: write
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Set up JFrog CLI with OIDC
        id: setup-jfrog-cli
        uses: jfrog/setup-jfrog-cli@29fa5190a4123350e81e2a2e8d803b2a27fed15e
        with:
          JF_URL: ${{ env.JF_URL }}
          oidc-provider-name: 'YOUR_PROVIDER_NAME'
          oidc-audience: 'YOUR_AUDIENCE' # This is optional

      - name: Upload artifact
        run: jf rt upload "dist/*.zip" my-repo/

```

!!! tip "Tip"

    OIDC 인증을 사용하면 `setup-jfrog-cli` 액션이 `oidc-user`와 `oidc-token`을 단계 출력으로 자동 제공합니다.
    이 출력은 JFrog 인증이 필요한 다른 통합에 사용할 수 있습니다.
    이 출력을 참조하려면 단계에 명시적인 `id`가 정의되어 있는지 확인하세요(예: `id: setup-jfrog-cli`).

### 다른 단계에서 OIDC 자격 증명 사용하기

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
      - name: Sign in to Artifactory Docker registry
        uses: docker/login-action@c94ce9fb468520275223c153574b00df6fe4bcc9 # v3.7.0
        with:
          registry: ${{ env.JF_URL }}
          username: ${{ steps.setup-jfrog-cli.outputs.oidc-user }}
          password: ${{ steps.setup-jfrog-cli.outputs.oidc-token }}
```

## 더 읽을거리

- JFrog 문서의 [OpenID Connect Integration](https://docs.jfrog.com/administration/docs/openid-connect-integration)
- JFrog 문서의 [Identity Mappings](https://jfrog.com/help/r/jfrog-platform-administration-documentation/identity-mappings)
- [OpenID Connect](../../../concepts/security/openid-connect.md)
