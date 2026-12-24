<!-- 원문: https://docs.docker.com/build/ci/github-actions/multi-platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 다중 플랫폼 이미지 빌드하기

[Docker GitHub Builder](index.md)를 사용하면 네이티브 러너에서 다중 플랫폼 이미지를 빌드하고 결합된 이미지 매니페스트를 게시할 수 있습니다.

## 여러 러너에 빌드 분산하기

같은 러너에서 여러 플랫폼을 빌드하면, 특히 복잡한 Dockerfile을 다루거나 타깃 플랫폼이 많을 때 빌드 시간이 크게 늘어날 수 있습니다. 사용자 지정 매트릭스와 병합 작업을 유지 관리하지 않고 플랫폼 빌드를 여러 러너로 나누려면 [Docker GitHub Builder](index.md)를 사용하세요. 재사용 가능한 워크플로가 플랫폼별 매트릭스를 계산하고, 각 플랫폼을 자체 러너에서 실행하고, 최종 매니페스트를 만들어 줍니다.

다음 워크플로는 [`build.yml` 재사용 가능한 워크플로](build-workflow.md)를 사용해 다중 플랫폼 Dockerfile 빌드를 분산합니다.

```yaml
name: ci

on:
  push:

permissions:
  contents: read

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: image
      push: true
      platforms: linux/amd64,linux/arm64
      meta-images: user/app
      meta-tags: |
        type=ref,event=branch
        type=ref,event=pr
        type=semver,pattern=문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)
        type=semver,pattern={{major}}.{{minor}}
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

기본값인 `distribute: true`를 사용하면 워크플로가 빌드를 러너마다 플랫폼 하나로 나누고, 마무리 단계에서 최종 다중 플랫폼 이미지를 조립합니다. 기본 `runner` 매핑은 Arm과 그 밖의 플랫폼에 네이티브 GitHub 호스팅 Linux 러너를 선택합니다. 매핑을 사용자 지정하려면 [러너 선택](github-builder-architecture/index.md#runner-selection)을 참고하세요. Docker 빌드 입력을 직접 제어해야 한다면 [Docker GitHub Builder build.yml로 빌드하기](build-workflow.md)를 참고하세요.

### Bake 사용하기

Bake 파일에 정의한 빌드에는 [Bake 재사용 가능한 워크플로](bake-workflow.md#build-and-push-a-bake-target)를 사용하세요. 타깃의 플랫폼을 분산하고 결합된 매니페스트를 게시합니다.

## 개별 액션과 QEMU로 빌드하기

작업의 Docker Engine을 구성하거나 빌드와 함께 다른 단계를 실행해야 한다면 개별 액션을 사용하세요. 다음 예는 QEMU를 사용해 러너 하나에서 두 플랫폼을 모두 빌드합니다.

다음 예와 같이 `platforms` 옵션을 사용해 [다중 플랫폼 이미지](../../building/multi-platform.md)를 빌드할 수 있습니다.

!!! note "Note"

    - 사용 가능한 플랫폼 목록은 [Docker Setup Buildx](https://github.com/marketplace/actions/docker-setup-buildx) 액션을 참고하세요.
    - 더 많은 플랫폼을 지원하려면 [Docker Setup QEMU](https://github.com/docker/setup-qemu-action) 액션으로 QEMU를 사용할 수 있습니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up QEMU
        uses: docker/setup-qemu-action@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          platforms: linux/amd64,linux/arm64
          push: true
          tags: user/app:latest
```

## 다중 플랫폼 이미지 빌드하고 로드하기

GitHub Actions 러너의 기본 Docker 설정은 다중 플랫폼 이미지를 빌드하고 레지스트리로 푸시하는 것을 지원합니다. 하지만 빌드한 뒤 다중 플랫폼 이미지를 러너의 로컬 이미지 저장소에 로드하는 것은 지원하지 않습니다. 다중 플랫폼 이미지를 로컬에 로드하려면 Docker Engine의 containerd 이미지 저장소 옵션을 활성화해야 합니다.

GitHub Actions 러너의 기본 Docker 설정을 직접 구성할 방법은 없지만, `docker/setup-docker-action`을 사용해 작업의 Docker Engine과 CLI 설정을 사용자 지정할 수 있습니다.

다음 예시 워크플로는 containerd 이미지 저장소를 활성화하고, 다중 플랫폼 이미지를 빌드하고, 결과를 GitHub 러너의 로컬 이미지 저장소에 로드합니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker
        uses: docker/setup-docker-action@v5
        with:
          daemon-config: |
            {
              "debug": true,
              "features": {
                "containerd-snapshotter": true
              }
            }

      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up QEMU
        uses: docker/setup-qemu-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          platforms: linux/amd64,linux/arm64
          load: true
          tags: user/app:latest
```
