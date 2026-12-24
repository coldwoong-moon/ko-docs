<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-octopus-deploy | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Octopus Deploy에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 Octopus Deploy에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 Octopus Deploy 비밀번호나 API 키를 수명이 긴 GitHub 시크릿으로 저장하지 않고도 GitHub Actions 워크플로가 [Octopus Deploy](https://octopus.com/)에 인증해 패키지를 푸시하고, 릴리스를 만들고, 배포를 트리거할 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 Octopus Deploy를 구성하는 방법을 간략히 설명하고, 토큰을 사용해 Octopus Deploy 인스턴스에 인증하는 [`octopusdeploy/login`](https://github.com/OctopusDeploy/login) 액션의 워크플로 예제를 제공합니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

## Octopus Deploy에 ID 제공업체 추가하기

Octopus Deploy에서 OIDC를 사용하려면 먼저 GitHub Actions와 Octopus Deploy 인스턴스 사이에 신뢰 관계를 설정합니다. 이 과정에 대한 자세한 내용은 Octopus Deploy 문서의 [Using OpenID Connect with the Octopus API](https://octopus.com/docs/octopus-rest-api/openid-connect)를 참고하세요.

1. Octopus Deploy 인스턴스에 로그인합니다.
1. 토큰 요청을 통해 접근 권한을 부여받을 서비스 계정을 만들거나 엽니다.
1. GitHub Actions 워크플로 토큰 요청을 검증할 때 대조할 관련 subject를 정의해 새 OIDC ID를 구성합니다.

## GitHub Actions 워크플로 업데이트하기

OIDC를 사용하도록 워크플로를 업데이트하려면 YAML에서 두 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. [`OctopusDeploy/login`](https://github.com/OctopusDeploy/login) 액션을 사용해 OIDC 토큰(JWT)을 클라우드 액세스 토큰으로 교환합니다.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

### 권한 설정 추가하기

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

### 액세스 토큰 요청하기

[`OctopusDeploy/login`](https://github.com/OctopusDeploy/login) 액션은 GitHub OIDC 제공업체에서 JWT를 받은 다음 Octopus Server 인스턴스에 액세스 토큰을 요청합니다. 자세한 내용은 [`OctopusDeploy/login`](https://github.com/OctopusDeploy/login) 문서를 참고하세요.

다음 예제는 OIDC ID 토큰을 Octopus Deploy 인스턴스와 교환해 액세스 토큰을 받으며, 이 토큰으로 Octopus Deploy 리소스에 접근할 수 있습니다. `server`와 `service_account_id` 정보를 시나리오에 맞게 바꾸세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

jobs:
  create_release_in_octopus:
    runs-on: ubuntu-latest
    name: Create a release in Octopus
    permissions:
      # You might need to add other permissions here like `contents: read` depending on what else your job needs to do
      id-token: write # This is required to obtain an ID token from GitHub Actions for the job
    steps:
      - name: Login to Octopus
        uses: OctopusDeploy/login@34b6dcc1e86fa373c14e6a28c5507d221e4de629 #v1.0.2
        with:
          server: https://my.octopus.app
          service_account_id: 5be4ac10-2679-4041-a8b0-7b05b445e19e

      - name: Create a release in Octopus
        uses: OctopusDeploy/create-release-action@fe13cc69c1c037cb7bb085981b152f5e35257e1f #v3.2.2
        with:
          space: Default
          project: My Octopus Project
```

## 더 읽을거리

- [재사용 가능한 워크플로에서 OpenID Connect 사용하기](oidc-with-reusable-workflows.md)
- [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)
