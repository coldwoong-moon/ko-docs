<!-- 원문: https://docs.docker.com/build/ci/github-actions/annotations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 이미지 애너테이션 추가하기

애너테이션을 사용하면 매니페스트, 인덱스, 디스크립터 같은 OCI 이미지 구성 요소에 임의의 메타데이터를 지정할 수 있습니다.

## GitHub Builder로 애너테이션 추가하기 {#add-annotations-with-builder}

[Docker GitHub Builder](build-workflow.md)를 `set-meta-annotations: true`와 함께 사용하면 메타데이터 액션이 생성한 애너테이션을 적용할 수 있습니다. 다른 메타데이터를 유지하면서 생성된 값을 재정의하려면 `meta-annotations`를 사용하세요. 다음 예는 최종 이미지 인덱스에 사용자 지정 설명을 추가합니다.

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
    with:
      output: image
      push: true
      set-meta-annotations: true
      meta-annotations: |
        org.opencontainers.image.description=My application
      meta-images: user/app
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

## 개별 액션으로 애너테이션 추가하기

GitHub Actions로 이미지를 빌드할 때 애너테이션을 추가하려면 [metadata-action]을 사용해 OCI 호환 애너테이션을 자동으로 만듭니다. 메타데이터 액션은 `annotations` 출력을 만들며, [build-push-action]과 [bake-action]에서 모두 이 출력을 참조할 수 있습니다.

[metadata-action]: <https://github.com/docker/metadata-action#overwrite-labels-and-annotations>
[build-push-action]: <https://github.com/docker/build-push-action/>
[bake-action]: <https://github.com/docker/bake-action/>

=== "build-push-action"

    ```yaml hl_lines="32"
    name: ci

    on:
      push:

    env:
      IMAGE_NAME: user/app

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Login to Docker Hub
            uses: docker/login-action@v4
            with:
              username: ${{ vars.DOCKERHUB_USERNAME }}
              password: ${{ secrets.DOCKERHUB_TOKEN }}

          - name: Set up Docker Buildx
            uses: docker/setup-buildx-action@v4

          - name: Extract metadata
            id: meta
            uses: docker/metadata-action@v6
            with:
              images: ${{ env.IMAGE_NAME }}

          - name: Build and push
            uses: docker/build-push-action@v7
            with:
              tags: ${{ steps.meta.outputs.tags }}
              annotations: ${{ steps.meta.outputs.annotations }}
              push: true
    ```

=== "bake-action"

    ```yaml hl_lines="37"
    name: ci

    on:
      push:

    env:
      IMAGE_NAME: user/app

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Login to Docker Hub
            uses: docker/login-action@v4
            with:
              username: ${{ vars.DOCKERHUB_USERNAME }}
              password: ${{ secrets.DOCKERHUB_TOKEN }}

          - name: Set up Docker Buildx
            uses: docker/setup-buildx-action@v4

          - name: Extract metadata
            id: meta
            uses: docker/metadata-action@v6
            with:
              images: ${{ env.IMAGE_NAME }}

          - name: Build
            uses: docker/bake-action@v7
            with:
              files: |
                ./docker-bake.hcl
                cwd://${{ steps.meta.outputs.bake-file-tags }}
                cwd://${{ steps.meta.outputs.bake-file-annotations }}
              push: true
    ```

## 애너테이션 수준 구성하기

개별 액션을 사용하면 애너테이션은 기본적으로 이미지 매니페스트에 추가됩니다. [애너테이션 수준](../../metadata/annotations.md#specify-annotation-level)을 구성하려면 `metadata-action` 단계의 `DOCKER_METADATA_ANNOTATIONS_LEVELS` 환경 변수를 애너테이션을 추가할 모든 수준의 쉼표로 구분한 목록으로 설정합니다. 예를 들어 `DOCKER_METADATA_ANNOTATIONS_LEVELS`를 `index`로 설정하면 매니페스트 대신 이미지 인덱스에 애너테이션이 추가됩니다.

다음 예는 이미지 인덱스와 매니페스트에 모두 애너테이션을 만듭니다.

```yaml hl_lines="28"
name: ci

on:
  push:

env:
  IMAGE_NAME: user/app

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: ${{ env.IMAGE_NAME }}
        env:
          DOCKER_METADATA_ANNOTATIONS_LEVELS: manifest,index

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          tags: ${{ steps.meta.outputs.tags }}
          annotations: ${{ steps.meta.outputs.annotations }}
          push: true
```

!!! note "Note"

    애너테이션을 추가할 구성 요소를 빌드가 만들어야 합니다. 예를 들어 이미지 인덱스에 애너테이션을 추가하려면 빌드가 인덱스를 만들어야 합니다. 빌드가 매니페스트만 만드는데 `index`나 `index-descriptor`를 지정하면 빌드가 실패합니다.
