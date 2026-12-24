<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-google-cloud-platform | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Google Cloud Platform에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 Google Cloud Platform에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 GCP 자격 증명을 수명이 긴 GitHub 시크릿으로 저장하지 않고도 GitHub Actions 워크플로가 Google Cloud Platform(GCP)의 리소스에 접근할 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 GCP를 구성하는 방법을 간략히 설명하고, 토큰을 사용해 GCP에 인증하고 리소스에 접근하는 [`google-github-actions/auth`](https://github.com/google-github-actions/auth) 액션의 워크플로 예제를 제공합니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

2026년 7월 15일 이후에 만들어진 리포지토리와 그 날짜 이후에 이름이 바뀌거나 이전된 리포지토리는 소유자 및 리포지토리 ID가 포함된 변경 불가능한 기본 OIDC `sub` 클레임을 사용합니다(GitHub Enterprise Server에서는 사용할 수 없음). 기존 리포지토리는 새 형식을 선택하지 않는 한 이전 형식을 유지합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#immutable-subject-claims)를 참고하세요.

## Google Cloud 워크로드 ID 제공업체 추가하기

GCP에서 OIDC ID 제공업체를 구성하려면 다음 구성을 수행해야 합니다. 이러한 변경을 하는 방법은 [GCP 문서](https://github.com/google-github-actions/auth)를 참고하세요.

1. 새 ID 풀을 만듭니다.
1. 매핑을 구성하고 조건을 추가합니다.
1. 새 풀을 서비스 계정에 연결합니다.

ID 제공업체를 구성할 때 참고할 추가 지침은 다음과 같습니다.

- 보안 강화를 위해 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 검토했는지 확인하세요. 예제는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#configuring-the-subject-in-your-cloud-provider)를 참고하세요.
- 서비스 계정을 구성에 사용할 수 있으려면 `roles/iam.workloadIdentityUser` 역할에 할당해야 합니다. 자세한 내용은 [GCP 문서](https://cloud.google.com/iam/docs/workload-identity-federation?_ga=2.114275588.-285296507.1634918453#conditions)를 참고하세요.
- 사용할 발급자 URL: `https://token.actions.githubusercontent.com`

## GitHub Actions 워크플로 업데이트하기

OIDC를 사용하도록 워크플로를 업데이트하려면 YAML에서 두 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. [`google-github-actions/auth`](https://github.com/google-github-actions/auth) 액션을 사용해 OIDC 토큰(JWT)을 클라우드 액세스 토큰으로 교환합니다.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

### 권한 설정 추가하기

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

### 액세스 토큰 요청하기

`google-github-actions/auth` 액션은 GitHub OIDC 제공업체에서 JWT를 받은 다음 GCP에 액세스 토큰을 요청합니다. 자세한 내용은 GCP [문서](https://github.com/google-github-actions/auth)를 참고하세요.

이 예제에는 액션을 사용해 GCP에 서비스 목록을 요청하는 `Get_OIDC_ID_token`이라는 작업이 있습니다.

- `WORKLOAD-IDENTITY-PROVIDER`: GCP에 있는 ID 제공업체의 경로로 바꿉니다. 예: `projects/example-project-id/locations/global/workloadIdentityPools/name-of-pool/providers/name-of-provider`
- `SERVICE-ACCOUNT`: GCP에 있는 서비스 계정의 이름으로 바꿉니다.

이 액션은 [워크로드 ID 페더레이션](https://cloud.google.com/iam/docs/workload-identity-federation)을 사용해 GitHub OIDC 토큰을 Google Cloud 액세스 토큰으로 교환합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
name: List services in GCP
on:
  pull_request:
    branches:
      - main

permissions:
  id-token: write

jobs:
  Get_OIDC_ID_token:
    runs-on: ubuntu-latest
    steps:
    - id: 'auth'
      name: 'Authenticate to GCP'
      uses: 'google-github-actions/auth@f1e2d3c4b5a6f7e8d9c0b1a2c3d4e5f6a7b8c9d0'
      with:
          create_credentials_file: 'true'
          workload_identity_provider: 'WORKLOAD-IDENTITY-PROVIDER'
          service_account: 'SERVICE-ACCOUNT'
    - id: 'gcloud'
      name: 'gcloud'
      run: |-
        gcloud auth login --brief --cred-file="${{ steps.auth.outputs.credentials_file_path }}"
        gcloud services list
```

## 더 읽을거리

- [재사용 가능한 워크플로에서 OpenID Connect 사용하기](oidc-with-reusable-workflows.md)
- [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)
