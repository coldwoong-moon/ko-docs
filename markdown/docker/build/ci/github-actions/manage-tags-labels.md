<!-- 원문: https://docs.docker.com/build/ci/github-actions/manage-tags-labels/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 태그와 레이블 관리하기

[Docker GitHub Builder](build-workflow.md)를 사용해 GitHub 이벤트에서 태그와 OCI 레이블을 생성합니다. 메타데이터 액션을 구성하려면 `meta-images`와 `meta-tags`를 설정하고, 생성된 레이블을 적용하려면 `set-meta-labels: true`를 설정합니다. 이 워크플로는 푸시 이벤트와 예약 이벤트에서 Docker Hub와 GitHub Container Registry에 게시하고, 풀 리퀘스트에서는 게시하지 않고 빌드만 합니다.

```yaml
name: ci

on:
  schedule:
    - cron: "0 10 * * *"
  push:
    branches:
      - "**"
    tags:
      - "v*.*.*"
  pull_request:

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
      packages: write
    with:
      output: image
      push: ${{ github.event_name != 'pull_request' }}
      set-meta-labels: true
      meta-tags: |
        type=schedule
        type=ref,event=branch
        type=ref,event=pr
        type=semver,pattern=문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)
        type=semver,pattern={{major}}.{{minor}}
        type=semver,pattern={{major}}
        type=sha
      meta-images: |
        name/app
        ghcr.io/username/app
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
        - registry: ghcr.io
          username: ${{ github.repository_owner }}
          password: ${{ secrets.GITHUB_TOKEN }}
```

이미지 이름을 푸시할 수 있는 저장소로 바꾸세요. `packages: write` 권한은 GitHub Container Registry에 게시하는 것을 허용합니다. GitHub Builder는 `push`가 false이면 레지스트리 로그인과 서명을 건너뛰므로 포크의 풀 리퀘스트에는 레지스트리 시크릿이 필요하지 않습니다.

## 개별 액션으로 메타데이터 생성하기

"자동" 태그 관리와 레이블에 대한 [OCI 이미지 형식 명세](https://github.com/opencontainers/image-spec/blob/master/annotations.md)를 원한다면 전용 설정 단계에서 처리할 수 있습니다. 다음 워크플로는 [Docker Metadata Action](https://github.com/docker/metadata-action)을 사용해 GitHub Actions 이벤트와 Git 메타데이터를 바탕으로 태그와 레이블을 처리합니다.

```yaml
name: ci

on:
  schedule:
    - cron: "0 10 * * *"
  push:
    branches:
      - "**"
    tags:
      - "v*.*.*"
  pull_request:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Docker meta
        id: meta
        uses: docker/metadata-action@v6
        with:
          # list of Docker images to use as base name for tags
          images: |
            name/app
            ghcr.io/username/app
          # generate Docker tags based on the following events/attributes
          tags: |
            type=schedule
            type=ref,event=branch
            type=ref,event=pr
            type=semver,pattern=문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)
            type=semver,pattern={{major}}.{{minor}}
            type=semver,pattern={{major}}
            type=sha

      - name: Login to Docker Hub
        if: github.event_name != 'pull_request'
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Login to GHCR
        if: github.event_name != 'pull_request'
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
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```
