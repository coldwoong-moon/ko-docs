<!-- 원문: https://docs.docker.com/build/ci/github-actions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build GitHub Actions

GitHub Actions는 빌드, 테스트, 배포 파이프라인을 자동화합니다. Docker가 유지 관리하는 재사용 가능한 워크플로로 이미지를 빌드하고 게시하려면 Docker GitHub Builder를 사용하세요. GitHub Builder는 Buildx 설정, 플랫폼 분산, 메타데이터, 서명을 관리합니다. 지원되는 빌드 작업에는 GitHub Builder로 시작하고, 재사용 가능한 워크플로 인터페이스 밖의 사용자 지정 작업 단계나 제어가 필요하면 개별 액션을 조합하세요.

## 시작하기

다음 워크플로를 사용해 GitHub 저장소에서 이미지를 빌드하고 Docker Hub에 푸시합니다.

### 사전 요구 사항

- 루트에 애플리케이션과 `Dockerfile`이 있는 GitHub 저장소.
- Docker Hub 계정과 이미지를 푸시할 권한이 있는 [개인 액세스 토큰](https://docs.docker.com/security/access-tokens/personal-access-tokens/).

### GitHub 저장소 구성하기

Docker Hub 자격 증명을 GitHub 저장소에 추가합니다.

1. 저장소의 **Settings**를 엽니다.
2. **Security** 아래에서 **Secrets and variables > Actions**로 이동합니다.
3. **Secrets** 아래에서 Docker 액세스 토큰이 들어 있는 `DOCKERHUB_TOKEN`이라는 저장소 시크릿을 만듭니다.
4. **Variables** 아래에서 Docker Hub 사용자 이름이 들어 있는 `DOCKERHUB_USERNAME`이라는 저장소 변수를 만듭니다.

### GitHub Actions 워크플로 설정하기 {#call-a-reusable-workflow}

저장소에 다음 내용으로 `.github/workflows/docker-ci.yml`을 만듭니다. `my-image`를 Docker Hub 저장소 이름으로 바꾸고, 기본 브랜치의 이름이 다르면 `main`을 바꾸세요.

```yaml
name: ci

on:
  push:
    branches:
      - main
  pull_request:

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: image
      push: ${{ github.event_name != 'pull_request' }}
      set-meta-labels: true
      set-meta-annotations: true
      meta-images: ${{ vars.DOCKERHUB_USERNAME }}/my-image
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

재사용 가능한 워크플로는 `steps` 안이 아니라 작업 수준에서 `uses`로 호출합니다. 저장소를 가져오려면 `contents: read`를, GitHub의 OpenID Connect 토큰으로 서명하려면 `id-token: write`를 부여합니다. 기본값인 `sign: auto`에서는 GitHub Builder가 이미지를 푸시할 때 증명 매니페스트에 서명합니다. 입력과 출력은 [Build 워크플로](build-workflow.md)를 참고하세요.

워크플로 파일을 커밋하고 기본 브랜치로 푸시해 실행합니다. 이 워크플로는 풀 리퀘스트에서도 실행됩니다. `push: false`이면 기본값인 `registry-login: auto`는 레지스트리 로그인을 건너뛰고 `sign: auto`는 서명을 건너뜁니다. 포크에서 온 풀 리퀘스트는 Docker Hub 시크릿이나 쓰기 가능한 OpenID Connect 토큰 없이 빌드할 수 있습니다. 비공개 의존성이 필요한 빌드에는 여전히 그 의존성에 대한 접근 권한이 필요합니다.

GitHub Builder는 워크플로를 트리거한 Git 참조의 저장소에서 빌드합니다. 호출자 작업에서 변경한 파일은 빌드에 포함되지 않습니다.

GitHub Builder는 메타데이터 액션을 사용해 GitHub 이벤트에서 태그를 생성합니다. 예를 들어 `main`으로 푸시하면 `DOCKERHUB_USERNAME/my-image:main`이 게시됩니다. `set-meta-labels`와 `set-meta-annotations` 스위치는 생성된 레이블과 애너테이션도 적용합니다. 둘 다 기본적으로 비활성화되어 있습니다. 이 메타데이터를 사용자 지정하려면 [태그와 레이블 관리](manage-tags-labels.md)와 [애너테이션](annotations.md)을 참고하세요.

이 워크플로는 이미지를 빌드하지만 애플리케이션 테스트는 실행하지 않습니다. 테스트를 추가하려면 [푸시 전 테스트](test-before-push.md)를 참고하세요. 추가 빌드 옵션은 [다중 플랫폼 이미지](multi-platform.md)와 [SBOM과 출처 증명](attestations.md)을 참고하세요.

Dockerfile 입력에는 [Build 워크플로](build-workflow.md)를, Bake로 정의한 빌드에는 [Bake 워크플로](bake-workflow.md)를 사용하세요. 둘 다 이미지 출력과 로컬 파일 출력을 지원합니다. 플랫폼 분산과 출력에 대한 자세한 내용은 [GitHub Builder 아키텍처](github-builder-architecture/index.md)를 참고하세요.

## 개별 액션으로 빌드하기 {#compose-individual-actions}

이미지를 작업의 Docker 이미지 저장소에 로드하거나, 같은 러너에서 빌드 전후에 단계를 실행하거나, 빌더를 직접 구성하려면 개별 액션을 사용하세요. GitHub Builder의 `image` 출력은 레지스트리에 게시하고 `local` 출력은 파일을 내보냅니다. 둘 다 이미지를 호출자의 Docker 이미지 저장소에 로드하거나 Docker 이미지 아카이브를 내보내지 않습니다. 다음 대안은 GitHub Builder 예와 같은 자격 증명, 트리거, 메타데이터를 사용합니다.

```yaml
name: Build and push Docker image

on:
  push:
    branches:
      - main
  pull_request:

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Extract Docker image metadata
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: ${{ vars.DOCKERHUB_USERNAME }}/my-image

      - name: Sign in to Docker Hub
        if: github.event_name != 'pull_request'
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push Docker image
        uses: docker/build-push-action@v7
        with:
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          annotations: ${{ steps.meta.outputs.annotations }}
```

빌드 액션은 기본적으로 Git 컨텍스트를 사용합니다. BuildKit이 워크플로를 트리거한 Git 참조의 저장소를 가져옵니다. 체크아웃 단계가 필요하지 않으며, 앞 단계에서 변경한 내용은 포함되지 않습니다. 앞 단계에서 변경한 파일이 빌드에 필요하면 체크아웃과 경로 컨텍스트를 사용하세요.

### 사용 가능한 액션

다음 GitHub Actions를 사용할 수 있습니다.

- [Build and push Docker images](https://github.com/marketplace/actions/build-and-push-docker-images): BuildKit으로 Docker 이미지를 빌드하고 푸시합니다.
- [Docker Buildx Bake](https://github.com/marketplace/actions/docker-buildx-bake): [Bake](../../bake/index.md)로 고수준 빌드를 사용할 수 있게 합니다.
- [Docker Login](https://github.com/marketplace/actions/docker-login): Docker 레지스트리에 로그인합니다.
- [Docker Setup Buildx](https://github.com/marketplace/actions/docker-setup-buildx): BuildKit 빌더를 만들고 부팅합니다.
- [Docker Metadata action](https://github.com/marketplace/actions/docker-metadata-action): Git 참조와 GitHub 이벤트에서 메타데이터를 추출해 태그, 레이블, 애너테이션을 생성합니다.
- [Docker Setup Compose](https://github.com/marketplace/actions/docker-setup-compose): [Compose](../../../compose/index.md)를 설치하고 설정합니다.
- [Docker Setup Docker](https://github.com/marketplace/actions/docker-setup-docker): Docker Engine을 설치합니다.
- [Docker Setup QEMU](https://github.com/marketplace/actions/docker-setup-qemu): 다중 플랫폼 빌드를 위한 [QEMU](https://github.com/qemu/qemu) 정적 바이너리를 설치합니다.
- [Docker Scout](https://github.com/docker/scout-action): Docker 이미지의 보안 취약점을 분석합니다.
