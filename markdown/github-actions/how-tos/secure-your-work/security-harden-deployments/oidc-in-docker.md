<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-docker | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Docker에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 수명이 긴 자격 증명을 저장하지 않고 Docker에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 GitHub에 Docker 비밀번호, 개인용 액세스 토큰, 조직 액세스 토큰(OAT)을 저장하지 않고도 GitHub Actions 워크플로가 [Docker](https://www.docker.com/)에 인증해 Docker Hub와 Docker Build Cloud에 접근할 수 있습니다.

수명이 긴 자격 증명을 관리하는 대신 GitHub 조직과 Docker 조직 사이에 신뢰 관계를 구성합니다. 워크플로가 실행되면 GitHub가 수명이 짧은 OIDC 토큰을 발급하고, Docker는 이를 구성된 규칙 세트와 대조해 검증한 다음 워크플로에 범위가 지정된 액세스 토큰을 발급합니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 Docker를 구성하는 방법을 간략히 설명하고, GitHub Actions 워크플로에서 이 구성을 사용하는 방법을 보여 줍니다.

자세한 내용은 Docker 문서의 [OIDC connections](https://docs.docker.com/enterprise/security/oidc-connections/)를 참고하세요.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Docker 조직이 Docker Business, Docker Team, Docker Hardened Images 중 하나를 사용하거나 Docker Sponsored Open Source Program에 등록되어 있어야 합니다.
- Docker 조직의 조직 소유자 또는 편집자여야 합니다.
- 어떤 리포지토리, 브랜치, 워크플로가 Docker에 접근해야 하는지 계획하고 그에 맞게 규칙 세트를 구성해야 합니다.

## Docker에 ID 제공업체 추가하기

Docker에서 OIDC를 사용하려면 OIDC 연결을 만들어 GitHub Actions와 Docker 사이에 신뢰 관계를 설정합니다. 이 과정에 대한 자세한 내용은 Docker 문서의 [Create and manage OIDC connections](https://docs.docker.com/security/authentication/oidc-connections/create-manage/)를 참고하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직으로 이동합니다.
1. **Identity & auth** > **OIDC connections**로 이동합니다.
1. **Create OIDC connection**을 선택합니다.
1. 어떤 GitHub 리포지토리, 브랜치, 워크플로가 인증할 수 있는지 정의하는 규칙 세트를 하나 이상 구성합니다. 각 규칙 세트는 다음을 지정합니다.

    - **Rules**: OIDC 토큰 클레임(리포지토리, 브랜치, 워크플로 경로)과 대조하는 조건. `repo:my-org/*` 같은 와일드카드 패턴이 지원됩니다.
    - **Resources**: 워크플로가 접근할 수 있는 Docker Hub 리포지토리 또는 Docker Build Cloud 프로젝트.
    - **Scopes**: 권한 수준(`read`, `write`).

1. 연결을 저장하고, 워크플로에서 사용할 **연결 ID**를 복사합니다.

## GitHub Actions 워크플로 업데이트하기

Docker에서 OIDC 연결을 만들었으면 [`docker/login-action`](https://github.com/docker/login-action) 액션을 사용해 인증하도록 워크플로를 업데이트합니다.

다음 예제에서는 Docker에서 복사한 연결 ID의 자리 표시자로 `YOUR-CONNECTION-ID`를, Docker 조직 이름의 자리 표시자로 `YOUR-DOCKER-ORG`를 사용합니다.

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
      - name: Check out repository
        uses: actions/checkout@v6

      - name: Sign in to Docker Hub with OIDC
        uses: docker/login-action@abd2ef45e78c5afb21d64d4ca52ee8550d9572c7 # v4.5.1
        with:
          username: YOUR-DOCKER-ORG
        env:
          DOCKERHUB_OIDC_CONNECTIONID: YOUR-CONNECTION-ID

      - name: Build and push
        uses: docker/build-push-action@10e90e3645eae34f1e60eeb005ba3a3d33f178e8 # v6
        with:
          push: true
          tags: YOUR-DOCKER-ORG/my-image:latest
```

### 주요 워크플로 설정

- GitHub가 워크플로에 OIDC 토큰을 발급할 수 있으려면 **`permissions.id-token: write`**가 필요합니다.
- `DOCKERHUB_OIDC_CONNECTIONID`를 설정하고 `password`를 생략하면 `docker/login-action`이 OIDC 토큰 교환과 Docker 로그인을 한 단계로 처리합니다.
- `username` 필드에는 Docker 조직 이름을 지정해야 합니다.

### subject 클레임 일치

Docker는 GitHub OIDC 토큰의 `sub` 클레임을 구성된 규칙 세트와 대조해 평가합니다. 기본 subject 클레임 형식은 다음과 같습니다.

```text
repo:<owner>/<repo>:ref:refs/heads/<branch>
```

!!! note "Note"

    2026년 7월 15일 이후에 만들어진 리포지토리와 그 날짜 이후에 이름이 바뀌거나 이전된 리포지토리는 소유자 및 리포지토리 ID가 포함된 변경 불가능한 기본 OIDC `sub` 클레임을 사용합니다. 기존 리포지토리는 새 형식을 선택하지 않는 한 이전 형식을 유지합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#immutable-subject-claims)를 참고하세요.

워크플로 트리거에 따라 서로 다른 subject 클레임이 만들어집니다. 예를 들면 다음과 같습니다.

| 트리거 | subject 클레임 형식 |
|---------|---------------------|
| 브랜치 푸시 | `repo:my-org/my-repo:ref:refs/heads/main` |
| 풀 리퀘스트 | `repo:my-org/my-repo:pull_request` |
| 태그 | `repo:my-org/my-repo:ref:refs/tags/v1.0` |
| 환경 | `repo:my-org/my-repo:environment:production` |

규칙 세트에서 와일드카드 패턴을 사용해 여러 리포지토리나 브랜치를 일치시킬 수 있습니다. 레거시 subject 클레임에서 `repo:my-org/*`는 조직의 모든 리포지토리와 일치합니다. 변경 불가능한 subject 클레임에는 `repo:my-org@OWNER-ID/*`를 사용합니다. 조직에 두 형식을 사용하는 리포지토리가 모두 있으면 두 패턴을 모두 구성하세요.

자세한 내용은 Docker 문서의 [Rulesets and subject claims](https://docs.docker.com/security/authentication/oidc-connections/rulesets-claims/)를 참고하세요.
