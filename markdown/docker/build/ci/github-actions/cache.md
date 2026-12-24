<!-- 원문: https://docs.docker.com/build/ci/github-actions/cache/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 캐시 관리하기

재사용 가능한 빌드 워크플로에는 GitHub Actions 캐시 백엔드와 함께 Docker GitHub Builder를 사용하세요. 개별 액션 예에서는 다른 캐시 백엔드와 캐시 마운트를 다룹니다.

!!! note "Note"

    캐시 스토리지 백엔드에 대한 자세한 내용은 [캐시 스토리지 백엔드](../../cache/backends/index.md)를 참고하세요.

## GitHub 캐시

### GitHub Builder로 캐시 활성화하기 {#enable-cache-with-builder}

[Docker GitHub Builder](build-workflow.md)는 기본적으로 캐싱을 비활성화합니다. GitHub Actions 캐시를 가져오고 내보내려면 `cache: true`를 설정합니다. 중간 레이어를 내보내려면 `cache-mode: max`를 설정하고, 서로 다른 이미지의 빌드를 분리하려면 `cache-scope`를 사용합니다. GitHub Builder는 분산 빌드의 범위에 플랫폼을 추가하고, 캐시 내보내기 실패가 빌드를 중단시키지 않게 합니다.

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
      cache: true
      cache-mode: max
      cache-scope: app
      meta-images: user/app
    secrets:
      registry-auths: |
        - registry: docker.io
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
```

[Bake 워크플로](bake-workflow.md)에서도 같은 캐시 입력을 사용할 수 있습니다. 이벤트 제한은 [캐시 쓰기 제한](#cache-write-restrictions)을 참고하세요. GitHub Builder의 `cache-mode` 입력은 내보낼 레이어(`min` 또는 `max`)를 선택할 뿐이며 캐시 쓰기 권한을 부여하지 않습니다.

### 캐시 백엔드 API

다음 예는 개별 액션으로 백엔드를 구성합니다.

**제공 상태:** 실험적

[GitHub Actions 캐시 익스포터](../../cache/backends/gha.md) 백엔드는 [GitHub Cache 서비스 API](https://github.com/tonistiigi/go-actions-cache)를 사용해 캐시 블롭을 가져오고 업로드합니다. `url`(`$ACTIONS_RESULTS_URL`)과 `token`(`$ACTIONS_RUNTIME_TOKEN`) 속성은 워크플로 컨텍스트에서만 채워지므로, 이 캐시 백엔드는 GitHub Action 워크플로에서만 사용해야 합니다.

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

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          push: true
          tags: user/app:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

!!! important "Important"

    2025년 4월 15일부터 [GitHub Cache 서비스 API v2만 지원됩니다.](https://gh.io/gha-cache-sunset) 레거시 v1 API는 종료되었습니다.

    빌드하는 동안 다음 오류가 발생할 수 있습니다.

    ```console
    ERROR: failed to solve: This legacy service is shutting down, effective April 15, 2025. Migrate to the new service ASAP. For more information: https://gh.io/gha-cache-sunset
    ```

    이 경우 레거시 GitHub Cache 서비스 API v1만 지원하는 오래된 도구를 사용하고 있을 가능성이 큽니다. 사용 사례에 따라 업그레이드해야 하는 최소 버전은 다음과 같습니다.

    * Docker Buildx >= v0.21.0
    * BuildKit >= v0.20.0
    * Docker Compose >= v2.33.1
    * Docker Engine >= v28.0.0(containerd 이미지 저장소를 활성화하고 Docker 드라이버로 빌드하는 경우)

    GitHub 호스팅 러너에서 `docker/build-push-action`이나 `docker/bake-action` 액션으로 빌드한다면 Docker Buildx와 BuildKit이 이미 최신 상태이지만, 자체 호스팅 러너에서는 직접 업데이트해야 할 수 있습니다. 또는 `docker/setup-buildx-action` 액션을 사용해 Docker Buildx의 최신 버전을 설치할 수 있습니다.

    ```yaml
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v4
      with:
       version: latest
    ```

    Docker Compose로 빌드한다면 `docker/setup-compose-action` 액션을 사용할 수 있습니다.

    ```yaml
    - name: Set up Docker Compose
      uses: docker/setup-compose-action@v2
      with:
       version: latest
    ```

    containerd 이미지 저장소를 활성화한 Docker Engine으로 빌드한다면 `docker/setup-docker-action` 액션을 사용할 수 있습니다.

    ```yaml
    -
      name: Set up Docker
      uses: docker/setup-docker-action@v5
      with:
        version: latest
        daemon-config: |
          {
            "features": {
              "containerd-snapshotter": true
            }
          }
    ```

### 캐시 쓰기 제한

캐시를 내보내려면 GitHub Actions 캐시에 대한 쓰기 권한이 필요합니다. GitHub는 `issue_comment`와 `pull_request_target` 같은 이벤트가 기본 브랜치 컨텍스트에서 실행될 때 기본적으로 읽기 전용 캐시 접근 권한을 부여합니다. 이런 워크플로는 기존 캐시 항목을 복원할 수 있지만, `cache-to: type=gha`로 내보내면 이미지가 빌드되고 푸시된 뒤에도 `error writing layer blob: failed to reserve cache` 오류로 실패할 수 있습니다.

이는 풀 리퀘스트가 기본 브랜치에 병합될 때 `types: [closed]`를 사용하는 `pull_request` 워크플로에도 영향을 줍니다. 이때 실행은 풀 리퀘스트 병합 ref 대신 대상 브랜치 ref를 사용합니다. 병합 ref를 사용하는 일반 `pull_request` 실행은 기본적으로 읽기-쓰기 캐시 접근 권한을 유지합니다. GitHub의 [캐시 접근 정책](https://github.blog/changelog/2026-06-26-read-only-actions-cache-for-untrusted-triggers/)을 참고하세요.

읽기 전용 캐시 접근 권한이 있는 워크플로에서는 `cache-from: type=gha`를 유지하고 `cache-to`를 생략하세요. 캐시는 기본 브랜치의 `push` 워크플로처럼 쓰기 권한이 있는 워크플로에서 채웁니다. 병합 뒤의 빌드에는 `types: [closed]`를 사용하는 `pull_request` 대신 대상 브랜치의 `push`를 사용하세요.

GitHub의 워크플로 또는 작업 수준 [`cache-mode` 설정](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#cache-mode)으로 기본 캐시 접근 권한을 재정의할 수 있습니다. 신뢰할 수 없는 워크플로에 쓰기 권한을 부여하면 캐시 포이즈닝 위험이 커집니다.

캐시 내보내기가 선택 사항이라면 내보내기 실패가 빌드를 중단시키지 않게 할 수 있습니다.

```yaml
cache-from: type=gha
cache-to: type=gha,mode=max,ignore-error=true
```

`ignore-error=true`는 접근 오류뿐 아니라 모든 캐시 내보내기 오류를 억제합니다. 쓰기 권한을 부여하지 않으며, 쓰기가 거부될 때 캐시를 저장하지도 않습니다.

### 캐시 마운트

BuildKit은 기본적으로 캐시 마운트를 GitHub Actions 캐시에 보존하지 않습니다. 캐시 마운트를 GitHub Actions 캐시에 넣고 빌드 사이에 재사용하려면 [`reproducible-containers/buildkit-cache-dance`](https://github.com/reproducible-containers/buildkit-cache-dance)가 제공하는 우회 방법을 사용할 수 있습니다.

이 GitHub Action은 임시 컨테이너를 만들어 Docker 빌드 단계와 함께 캐시 마운트 데이터를 추출하고 주입합니다.

다음 예는 Go 프로젝트에서 이 우회 방법을 사용하는 방법을 보여 줍니다.

`build/package/Dockerfile`에 있는 Dockerfile 예

```Dockerfile
FROM golang:1.21.1-alpine as base-build

WORKDIR /build

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=bind,source=go.mod,target=go.mod \
    --mount=type=bind,source=go.sum,target=go.sum \
    go mod download

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    --mount=type=bind,target=. \
    go build -o /bin/app ./src
...
```

CI 액션 예

```yaml
name: ci

on:
  push:

jobs:
  build:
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

      - name: Docker meta
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: user/app
          tags: |
            type=ref,event=branch
            type=ref,event=pr
            type=semver,pattern=문서 버전: [v2.14.4](https://github.com/pydantic/pydantic/releases/tag/v2.14.4)
            type=semver,pattern={{major}}.{{minor}}

      - name: Go Build Cache for Docker
        uses: actions/cache@v5
        with:
          path: go-build-cache
          key: ${{ runner.os }}-go-build-cache-${{ hashFiles('**/go.sum') }}

      - name: Inject go-build-cache
        uses: reproducible-containers/buildkit-cache-dance@4b2444fec0c0fb9dbf175a96c094720a692ef810 # v2.1.4
        with:
          cache-source: go-build-cache

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          cache-from: type=gha
          cache-to: type=gha,mode=max
          file: build/package/Dockerfile
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          platforms: linux/amd64,linux/arm64
```

이 우회 방법에 대한 자세한 내용은 [GitHub 저장소](https://github.com/reproducible-containers/buildkit-cache-dance)를 참고하세요.

### 로컬 캐시

!!! note "Note"

    이미 캐시가 있는 디렉터리로 내보내면 이전 내보내기의 블롭이 남으므로 실행할 때마다 디렉터리가 커집니다. 다음 예는 `reset=true`를 전달해 이를 삭제합니다. 이 매개변수에는 Buildx 버전 0.35.0 이상이 필요합니다.

이 액션과 함께 [actions/cache](https://github.com/actions/cache)와 [local 캐시 익스포터](../../cache/backends/local.md)를 사용해 [GitHub 캐시](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows)를 활용할 수도 있습니다.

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

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Cache Docker layers
        uses: actions/cache@v5
        with:
          path: ${{ runner.temp }}/.buildx-cache
          key: ${{ runner.os }}-buildx-${{ github.sha }}
          restore-keys: |
            ${{ runner.os }}-buildx-

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          push: true
          tags: user/app:latest
          cache-from: type=local,src=${{ runner.temp }}/.buildx-cache
          cache-to: type=local,dest=${{ runner.temp }}/.buildx-cache,mode=max,reset=true
```

## 인라인 캐시

[inline 캐시 익스포터](../../cache/backends/inline.md)에는 개별 액션을 사용하세요. 다만 `inline` 캐시 익스포터는 `min` 캐시 모드만 지원합니다. `max` 캐시 모드를 사용하려면 [레지스트리 캐시 예](#registry-cache)와 같이 `cache-to` 옵션에 registry 캐시 익스포터를 사용해 이미지와 캐시를 따로 푸시하세요.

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

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          push: true
          tags: user/app:latest
          cache-from: type=registry,ref=user/app:latest
          cache-to: type=inline
```

## 레지스트리 캐시

[registry 캐시 익스포터](../../cache/backends/registry.md)를 사용하면 레지스트리의 캐시 매니페스트나 (특수한) 이미지 구성에서 캐시를 가져오고 내보낼 수 있습니다.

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

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          push: true
          tags: user/app:latest
          cache-from: type=registry,ref=user/app:buildcache
          cache-to: type=registry,ref=user/app:buildcache,mode=max
```
