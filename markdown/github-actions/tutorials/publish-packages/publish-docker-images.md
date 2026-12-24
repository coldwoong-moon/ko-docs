<!-- 원문: https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Docker 이미지 게시하기

이 튜토리얼에서는 지속적 통합(CI) 워크플로의 일부로 Docker Hub 또는 GitHub Packages 같은 레지스트리에 Docker 이미지를 게시하는 방법을 알아봅니다.

## 소개

이 가이드에서는 Docker 빌드를 수행한 다음 Docker 이미지를 Docker Hub 또는 GitHub Packages에 게시하는 워크플로를 만드는 방법을 보여 줍니다. 단일 워크플로로 단일 레지스트리 또는 여러 레지스트리에 이미지를 게시할 수 있습니다.

!!! note "Note"

    다른 타사 Docker 레지스트리에 푸시하려는 경우 [GitHub Packages에 이미지 게시하기](#publishing-images-to-github-packages) 섹션의 예가 좋은 템플릿이 될 수 있습니다.

## 사전 요구 사항

워크플로 구성 옵션과 워크플로 파일을 만드는 방법을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [워크플로 작성하기](../../how-tos/write-workflows/index.md)를 참고하세요.

다음 항목도 기본적으로 이해하고 있으면 도움이 될 수 있습니다.

- [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)
- [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)
- [컨테이너 레지스트리 사용하기](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)

## 이미지 구성 정보

이 가이드에서는 GitHub 리포지토리에 Docker 이미지에 대한 완전한 정의가 저장되어 있다고 가정합니다. 예를 들어 리포지토리에는 *Dockerfile*과 이미지를 만들기 위해 Docker 빌드를 수행하는 데 필요한 다른 모든 파일이 포함되어야 합니다.

미리 정의된 주석 키를 사용해 설명, 라이선스, 소스 리포지토리를 포함한 메타데이터를 컨테이너 이미지에 추가할 수 있습니다. 자세한 내용은 [컨테이너 레지스트리 사용하기](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry#labelling-container-images)를 참고하세요.

이 가이드에서는 Docker `build-push-action` 액션을 사용해 Docker 이미지를 빌드하고 하나 이상의 Docker 레지스트리에 푸시합니다. 자세한 내용은 [`build-push-action`](https://github.com/marketplace/actions/build-and-push-docker-images)을 참고하세요.

## Docker Hub에 이미지 게시하기

!!! note "Note"

    Docker Hub는 일반적으로 푸시와 풀 작업 모두에 속도 제한을 적용하며, 이는 자체 호스팅 러너의 작업에 영향을 줍니다. 하지만 GitHub와 Docker 사이의 계약에 따라 GitHub 호스팅 러너에는 이러한 제한이 적용되지 않습니다.

GitHub에서 새 릴리스를 만들 때마다 워크플로를 트리거해 이미지를 게시할 수 있습니다. 아래 예의 워크플로는 `release` 이벤트가 `published` 활동 유형으로 트리거될 때 실행됩니다.

아래의 예제 워크플로에서는 Docker `login-action`과 `build-push-action` 액션을 사용해 Docker 이미지를 빌드하고, 빌드가 성공하면 빌드된 이미지를 Docker Hub에 푸시합니다.

Docker Hub에 푸시하려면 Docker Hub 계정이 있어야 하고 Docker Hub 리포지토리가 만들어져 있어야 합니다. 자세한 내용은 Docker 문서의 [Pushing a Docker container image to Docker Hub](https://docs.docker.com/docker-hub/quickstart/#step-3-build-and-push-an-image-to-docker-hub)를 참고하세요.

Docker Hub에 필요한 `login-action` 옵션은 다음과 같습니다.

- `username` 및 `password`: Docker Hub 사용자 이름과 비밀번호입니다. 워크플로 파일에 노출되지 않도록 Docker Hub 사용자 이름과 비밀번호를 시크릿으로 저장하는 것이 좋습니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

Docker Hub에 필요한 `metadata-action` 옵션은 다음과 같습니다.

- `images`: 빌드해서 Docker Hub에 푸시하는 Docker 이미지의 네임스페이스와 이름입니다.

Docker Hub에 필요한 `build-push-action` 옵션은 다음과 같습니다.

- `tags`: `DOCKER-HUB-NAMESPACE/DOCKER-HUB-REPOSITORY:VERSION` 형식의 새 이미지 태그입니다. 아래와 같이 단일 태그를 설정하거나 목록에 여러 태그를 지정할 수 있습니다.
- `push`: `true`로 설정하면 이미지가 성공적으로 빌드된 경우 레지스트리에 푸시됩니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Publish Docker image

on:
  release:
    types: [published]

jobs:
  push_to_registry:
    name: Push Docker image to Docker Hub
    runs-on: ubuntu-latest
    permissions:
      packages: write
      contents: read
      attestations: write
      id-token: write
    steps:
      - name: Check out the repo
        uses: actions/checkout@v6

      - name: Log in to Docker Hub
        uses: docker/login-action@f4ef78c080cd8ba55a85445d5b36e214a81df20a
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}

      - name: Extract metadata (tags, labels) for Docker
        id: meta
        uses: docker/metadata-action@9ec57ed1fcdbf14dcef7dfbe97b2010124a938b7
        with:
          images: my-docker-hub-namespace/my-docker-hub-repository

      - name: Build and push Docker image
        id: push
        uses: docker/build-push-action@3b5e8027fcad23fda98b2e3ac259d8d67585f671
        with:
          context: .
          file: ./Dockerfile
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}

      - name: Generate artifact attestation
        uses: actions/attest@v4
        with:
          subject-name: index.docker.io/my-docker-hub-namespace/my-docker-hub-repository
          subject-digest: ${{ steps.push.outputs.digest }}
          push-to-registry: true
```

위의 워크플로는 GitHub 리포지토리를 체크아웃하고, `login-action`을 사용해 레지스트리에 로그인한 다음, `build-push-action` 액션을 사용해 리포지토리의 `Dockerfile`을 기반으로 Docker 이미지를 빌드하고, 이미지를 Docker Hub에 푸시하고, 이미지에 태그를 적용합니다.

마지막 단계에서는 이미지에 대한 아티팩트 증명을 생성해 공급망 보안을 강화합니다. 자세한 내용은 [아티팩트 증명으로 빌드 출처 확립하기](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)를 참고하세요.

## GitHub Packages에 이미지 게시하기

GitHub에서 새 릴리스를 만들 때마다 워크플로를 트리거해 이미지를 게시할 수 있습니다. 아래 예의 워크플로는 변경 사항이 `release` 브랜치에 푸시될 때 실행됩니다.

아래의 예제 워크플로에서는 Docker `login-action`, `metadata-action`, `build-push-action` 액션을 사용해 Docker 이미지를 빌드하고, 빌드가 성공하면 빌드된 이미지를 GitHub Packages에 푸시합니다.

GitHub Packages에 필요한 `login-action` 옵션은 다음과 같습니다.

- `registry`: `ghcr.io`로 설정해야 합니다.
- `username`: `${{ github.actor }}` 컨텍스트를 사용해 워크플로 실행을 트리거한 사용자의 사용자 이름을 자동으로 사용할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../reference/workflows-and-actions/contexts.md#github-context)를 참고하세요.
- `password`: 비밀번호로 자동 생성된 `GITHUB_TOKEN` 시크릿을 사용할 수 있습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)를 참고하세요.

GitHub Packages에 필요한 `metadata-action` 옵션은 다음과 같습니다.

- `images`: 빌드하는 Docker 이미지의 네임스페이스와 이름입니다.

GitHub Packages에 필요한 `build-push-action` 옵션은 다음과 같습니다.

- `context`: 빌드의 컨텍스트를 지정된 경로에 있는 파일 집합으로 정의합니다.
- `push`: `true`로 설정하면 이미지가 성공적으로 빌드된 경우 레지스트리에 푸시됩니다.
- `tags` 및 `labels`: `metadata-action`의 출력으로 채워집니다.

!!! note "Note"

    - 이 워크플로는 GitHub에서 인증하지 않은 액션을 사용합니다. 이러한 액션은 타사에서 제공하며 별도의 서비스 약관, 개인정보처리방침, 지원 문서가 적용됩니다.
    - GitHub는 액션을 커밋 SHA로 고정할 것을 권장합니다. 최신 버전을 사용하려면 SHA를 업데이트해야 합니다. 태그나 브랜치를 참조할 수도 있지만 액션이 경고 없이 변경될 수 있습니다.

```yaml
name: Create and publish a Docker image
```

변경 사항이 `release`라는 브랜치에 푸시될 때마다 실행되도록 이 워크플로를 구성합니다.

```yaml
on:
  push:
    branches: ['release']
```

워크플로에 대한 두 개의 사용자 지정 환경 변수를 정의합니다. 이는 Container registry 도메인과 이 워크플로가 빌드하는 Docker 이미지의 이름에 사용됩니다.

```yaml
env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}
```

이 워크플로에는 단일 작업이 있습니다. 이 작업은 사용할 수 있는 최신 버전의 Ubuntu에서 실행되도록 구성됩니다.

```yaml
jobs:
  build-and-push-image:
    runs-on: ubuntu-latest
```

이 작업의 액션에 대해 `GITHUB_TOKEN`에 부여되는 권한을 설정합니다.

```yaml
    permissions:
      contents: read
      packages: write
      attestations: write
      id-token: write
```

```yaml
    steps:
      - name: Checkout repository
        uses: actions/checkout@v6
```

`docker/login-action` 액션을 사용해 패키지를 게시할 계정과 비밀번호로 Container registry 레지스트리에 로그인합니다. 게시된 패키지의 범위는 여기에 정의된 계정으로 지정됩니다.

```yaml
      - name: Log in to the Container registry
        uses: docker/login-action@65b78e6e13532edd9afa3aa52ac7964289d1a9c1
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
```

이 단계는 [docker/metadata-action](https://github.com/docker/metadata-action#about)을 사용해 지정된 이미지에 적용할 태그와 레이블을 추출합니다. `id` "meta"를 사용하면 이 단계의 출력을 이후 단계에서 참조할 수 있습니다. `images` 값은 태그와 레이블의 기본 이름을 제공합니다.

```yaml
      - name: Extract metadata (tags, labels) for Docker
        id: meta
        uses: docker/metadata-action@9ec57ed1fcdbf14dcef7dfbe97b2010124a938b7
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
```

이 단계는 `docker/build-push-action` 액션을 사용해 리포지토리의 `Dockerfile`을 기반으로 이미지를 빌드합니다. 빌드가 성공하면 이미지를 GitHub Packages에 푸시합니다.
`context` 매개변수를 사용해 빌드의 컨텍스트를 지정된 경로에 있는 파일 집합으로 정의합니다. 자세한 내용은 `docker/build-push-action` 리포지토리 README의 [Usage](https://github.com/docker/build-push-action#usage)를 참고하세요.
`tags`와 `labels` 매개변수를 사용해 "meta" 단계의 출력으로 이미지에 태그와 레이블을 지정합니다.

```yaml
      - name: Build and push Docker image
        id: push
        uses: docker/build-push-action@f2a1d5e99d037542a71f64918e516c093c6f3fc4
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
      
```

이 단계는 이미지에 대한 아티팩트 증명을 생성합니다. 아티팩트 증명은 이미지가 어디서 어떻게 빌드되었는지에 대한 위조할 수 없는 진술입니다. 이는 이미지를 사용하는 사람들의 공급망 보안을 강화합니다. 자세한 내용은 [아티팩트 증명으로 빌드 출처 확립하기](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)를 참고하세요.

```yaml
      - name: Generate artifact attestation
        uses: actions/attest@v4
        with:
          subject-name: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME}}
          subject-digest: ${{ steps.push.outputs.digest }}
          push-to-registry: true
      
```

위의 워크플로는 "release" 브랜치에 대한 푸시로 트리거됩니다. GitHub 리포지토리를 체크아웃하고 `login-action`을 사용해 Container registry에 로그인합니다. 그런 다음 Docker 이미지의 레이블과 태그를 추출합니다. 마지막으로 `build-push-action` 액션을 사용해 이미지를 빌드하고 Container registry에 게시합니다.

## Docker Hub와 GitHub Packages에 이미지 게시하기

각 레지스트리에 대해 `login-action`과 `build-push-action` 액션을 사용하면 단일 워크플로에서 Docker 이미지를 여러 레지스트리에 게시할 수 있습니다.

다음 예제 워크플로는 이전 섹션([Docker Hub에 이미지 게시하기](#publishing-images-to-docker-hub) 및 [GitHub Packages에 이미지 게시하기](#publishing-images-to-github-packages))의 단계를 사용해 두 레지스트리 모두에 푸시하는 단일 워크플로를 만듭니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Publish Docker image

on:
  release:
    types: [published]

jobs:
  push_to_registries:
    name: Push Docker image to multiple registries
    runs-on: ubuntu-latest
    permissions:
      packages: write
      contents: read
    steps:
      - name: Check out the repo
        uses: actions/checkout@v6

      - name: Log in to Docker Hub
        uses: docker/login-action@f4ef78c080cd8ba55a85445d5b36e214a81df20a
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}

      - name: Log in to the Container registry
        uses: docker/login-action@65b78e6e13532edd9afa3aa52ac7964289d1a9c1
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata (tags, labels) for Docker
        id: meta
        uses: docker/metadata-action@9ec57ed1fcdbf14dcef7dfbe97b2010124a938b7
        with:
          images: |
            my-docker-hub-namespace/my-docker-hub-repository
            ghcr.io/${{ github.repository }}

      - name: Build and push Docker images
        id: push
        uses: docker/build-push-action@3b5e8027fcad23fda98b2e3ac259d8d67585f671
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

위의 워크플로는 GitHub 리포지토리를 체크아웃하고, `login-action`을 두 번 사용해 두 레지스트리 모두에 로그인하고, `metadata-action` 액션으로 태그와 레이블을 생성합니다.
그런 다음 `build-push-action` 액션이 Docker 이미지를 빌드해 Docker Hub와 Container registry에 푸시합니다.

!!! note "Note"

    여러 레지스트리에 푸시할 때는 다음 사항에 유의하세요.

    - 이미지 다이제스트가 레지스트리마다 다를 수 있어 증명 확인이 어려울 수 있습니다.
    - 일관된 다이제스트를 유지하고 단일 증명으로 모든 사본을 확인할 수 있게 하려면 먼저 하나의 레지스트리에 푸시한 다음 [`crane copy`](https://github.com/google/go-containerregistry/blob/main/cmd/crane/doc/crane_copy.md) 같은 도구를 사용해 이미지를 다른 곳에 복제하세요.
    - 대신 각 레지스트리에 개별적으로 빌드하고 푸시하기로 선택한 경우 아티팩트를 계속 확인할 수 있도록 각각에 대해 별도의 증명을 생성해야 합니다.

## 실습

[Docker 이미지 게시하기](https://github.com/skills/publish-docker-images) GitHub Skills 연습으로 Docker 이미지 게시를 실습해 보세요.

이 연습에서는 다음을 수행하는 방법을 알아봅니다.

- `GITHUB_TOKEN`을 사용해 GitHub Packages에 인증합니다.
- 컨테이너 이미지를 빌드해 Container registry(`ghcr.io`)에 게시합니다.
- `docker/login-action`, `docker/build-push-action`, `docker/setup-buildx-action` 같은 공식 Docker 액션을 사용합니다.
- `docker/metadata-action`으로 브랜치, 풀 리퀘스트, 릴리스를 기반으로 태그를 자동으로 생성합니다.
- 적절한 컨테이너 버전 관리로 기능, 풀 리퀘스트, 릴리스를 만듭니다.
