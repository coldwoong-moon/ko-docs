<!-- 원문: https://docs.docker.com/build/ci/github-actions/push-multi-registries/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 여러 레지스트리에 푸시하기

[Docker GitHub Builder](build-workflow.md)를 사용해 여러 레지스트리에 게시합니다. 이미지 이름은 `meta-images`에, 자격 증명은 `registry-auths` 시크릿에 나열합니다. 이 예는 `latest`와 `1.0.0` 태그를 Docker Hub와 GitHub Container Registry에 게시합니다.

```yaml
name: ci

on:
  push:

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
      packages: write
    with:
      output: image
      push: true
      platforms: linux/amd64,linux/arm64
      meta-tags: |
        type=raw,value=latest
        type=raw,value=1.0.0
      meta-images: |
        user/app
        ghcr.io/user/app
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
        - registry: ghcr.io
          username: ${{ github.repository_owner }}
          password: ${{ secrets.GITHUB_TOKEN }}
```

이미지 이름을 푸시할 수 있는 저장소로 바꾸세요. `packages: write` 권한은 GitHub Container Registry에 게시하는 것을 허용합니다.

## 개별 액션으로 푸시하기

다음 워크플로는 Docker Hub와 GitHub Container Registry에 연결하고 두 레지스트리에 모두 이미지를 푸시합니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    permissions:
      contents: read
      packages: write
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Login to GitHub Container Registry
        uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.repository_owner }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Set up QEMU
        uses: docker/setup-qemu-action@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          platforms: linux/amd64,linux/arm64
          push: true
          tags: |
            user/app:latest
            user/app:1.0.0
            ghcr.io/user/app:latest
            ghcr.io/user/app:1.0.0
```
