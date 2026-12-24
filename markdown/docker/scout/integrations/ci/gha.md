<!-- 원문: https://docs.docker.com/scout/integrations/ci/gha/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 GitHub Actions와 통합하기

다음 예시는 GitHub Actions로 Docker Scout 워크플로를 설정하는 방법을 보여줍니다. 풀 리퀘스트로 트리거되면 액션이 이미지를 빌드하고, Docker Scout를 사용하여 새 버전을 프로덕션에서 실행 중인 해당 이미지의 버전과 비교합니다.

이 워크플로는 [docker/scout-action](https://github.com/docker/scout-action) GitHub 액션을 사용하여 `docker scout compare` 명령을 실행하고, 풀 리퀘스트의 이미지가 프로덕션에서 실행하는 이미지와 비교하여 어떤 수준인지 시각화합니다.

## 사전 요구 사항

- 이 예시에서는 Docker Hub나 다른 레지스트리에 Docker Scout를 활성화한
    기존 이미지 저장소가 있다고 가정합니다.
- 이 예시에서는 [환경](../environment/index.md)을 활용하여, 풀 리퀘스트에서
    빌드한 이미지를 `production`이라는 환경에 있는 같은 이미지의 다른 버전과
    비교합니다.

## 단계

먼저 이미지를 빌드하도록 GitHub Action 워크플로를 설정합니다. 이 부분은 Docker Scout에만 해당하는 내용은 아니지만, 비교할 대상이 있으려면 이미지를 빌드해야 합니다.

GitHub Actions YAML 파일에 다음을 추가합니다.

```yaml
name: Docker

on:
  push:
    tags: ["*"]
    branches:
      - "main"
  pull_request:
    branches: ["**"]

env:
  # Hostname of your registry
  REGISTRY: docker.io
  # Image repository, without hostname and tag
  IMAGE_NAME: ${{ github.repository }}
  SHA: ${{ github.event.pull_request.head.sha || github.event.after }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write

    steps:
      # Authenticate to the container registry
      - name: Authenticate to registry ${{ env.REGISTRY }}
        uses: docker/login-action@v4
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.REGISTRY_USER }}
          password: ${{ secrets.REGISTRY_TOKEN }}
      
      - name: Setup Docker buildx
        uses: docker/setup-buildx-action@v4

      # Extract metadata (tags, labels) for Docker
      - name: Extract Docker metadata
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          labels: |
            org.opencontainers.image.revision=${{ env.SHA }}
          tags: |
            type=edge,branch=$repo.default_branch
            type=semver,pattern=v문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)
            type=sha,prefix=,suffix=,format=short

      # Build and push Docker image with Buildx
      # (don't push on PR, load instead)
      - name: Build and push Docker image
        id: build-and-push
        uses: docker/build-push-action@v7
        with:
          sbom: ${{ github.event_name != 'pull_request' }}
          provenance: ${{ github.event_name != 'pull_request' }}
          push: ${{ github.event_name != 'pull_request' }}
          load: ${{ github.event_name == 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

이렇게 하면 다음 작업을 하는 워크플로 단계가 만들어집니다.

1. Docker Buildx를 설정합니다.
2. 레지스트리에 인증합니다.
3. Git 참조와 GitHub 이벤트에서 메타데이터를 추출합니다.
4. Docker 이미지를 빌드하여 레지스트리에 푸시합니다.

!!! note "Note"

    Scout 비교 단계는 풀 리퀘스트에서만 실행됩니다(`if: github.event_name == 'pull_request'`). 이러한 빌드에서는 이미지가 러너의 로컬 저장소(local store)에 들어갈 수 있도록 `load: true`를 설정하고 `sbom` / `provenance`를 끈 상태로 둡니다.

    푸시 이벤트에서는 같은 작업이 SBOM과 출처 증명을 켜고 레지스트리에 푸시합니다. PR 경로에서는 이러한 증명(또는 멀티 플랫폼 빌드)을 활성화하지 마세요. 그런 이미지는 로컬로 로드할 수 없어서 비교 단계에서 검사할 대상이 없게 됩니다.

이 설정을 마쳤으면 다음 단계를 추가하여 이미지 비교를 실행할 수 있습니다.

```yaml
      # You can skip this step if Docker Hub is your registry
      # and you already authenticated before
      - name: Authenticate to Docker
        uses: docker/login-action@v4
        with:
          username: ${{ secrets.DOCKER_USER }}
          password: ${{ secrets.DOCKER_PAT }}

      # Compare the image built in the pull request with the one in production
      - name: Docker Scout
        id: docker-scout
        if: ${{ github.event_name == 'pull_request' }}
        uses: docker/scout-action@v1
        with:
          command: compare
          image: ${{ steps.meta.outputs.tags }}
          to-env: production
          ignore-unchanged: true
          only-severities: critical,high
          github-token: ${{ secrets.GITHUB_TOKEN }}
```

compare 명령은 이미지를 분석하고 정책 준수 여부를 평가한 다음, 그 결과를 `production` 환경의 해당 이미지와 대조합니다. 이 예시에서는 심각도가 critical 및 high인 취약점만 포함하고 두 이미지에 모두 존재하는 취약점은 제외하여, 변경된 내용만 표시합니다.

GitHub 액션은 기본적으로 비교 결과를 풀 리퀘스트 댓글로 출력합니다.

두 이미지 간 정책 준수의 차이를 보려면 **Policies** 섹션을 펼치세요. 이 예시의 새 이미지는 정책을 완전히 준수하지는 않지만, 출력을 보면 기준 이미지에 비해 새 이미지의 상태가 개선되었음을 알 수 있습니다.
