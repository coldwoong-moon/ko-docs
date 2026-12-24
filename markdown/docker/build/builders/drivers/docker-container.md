<!-- 원문: https://docs.docker.com/build/builders/drivers/docker-container/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker container 드라이버

Docker container 드라이버를 사용하면 전용 Docker 컨테이너에 관리되고 사용자 지정할 수 있는 BuildKit 환경을 만들 수 있습니다.

Docker container 드라이버를 사용하면 기본 Docker 드라이버보다 몇 가지 장점이 있습니다. 예를 들면 다음과 같습니다.

- 사용할 사용자 지정 BuildKit 버전을 지정합니다.
- 다중 아키텍처 이미지를 빌드합니다. [QEMU](#qemu)를 참고하세요.
- [캐시 가져오기와 내보내기](../../cache/backends/index.md)를 위한 고급 옵션을 사용합니다.

## 개요

Docker container 드라이버를 사용하는 `container`라는 새 빌더를 만들려면 다음 명령을 실행합니다.

```console
$ docker buildx create \
  --name container \
  --driver=docker-container \
  --driver-opt=[key=value,...]
container
```

다음 표는 `--driver-opt`에 전달할 수 있는 드라이버별 옵션을 설명합니다.

| 매개변수         | 유형    | 기본값           | 설명 |
| ---------------- | ------- | ---------------- | ---- |
| `image`          | String  |                  | 컨테이너에 사용할 BuildKit 이미지를 설정합니다. |
| `memory`         | String  |                  | 컨테이너가 사용할 수 있는 메모리 양을 설정합니다. |
| `memory-swap`    | String  |                  | 컨테이너의 메모리 스왑 제한을 설정합니다. |
| `cpu-quota`      | String  |                  | 컨테이너에 CPU CFS 할당량을 부과합니다. |
| `cpu-period`     | String  |                  | 컨테이너의 CPU CFS 스케줄러 주기를 설정합니다. |
| `cpu-shares`     | String  |                  | 컨테이너의 CPU 공유(상대적 가중치)를 구성합니다. |
| `cpuset-cpus`    | String  |                  | 컨테이너가 사용할 수 있는 CPU 코어 집합을 제한합니다. |
| `cpuset-mems`    | String  |                  | 컨테이너가 사용할 수 있는 CPU 메모리 노드 집합을 제한합니다. |
| `default-load`   | Boolean | `false`          | 이미지를 Docker Engine 이미지 저장소에 자동으로 로드합니다. |
| `network`        | String  |                  | 컨테이너의 네트워크 모드를 설정합니다. |
| `cgroup-parent`  | String  | `/docker/buildx` | Docker가 "cgroupfs" 드라이버를 사용하는 경우 컨테이너의 cgroup 부모를 설정합니다. |
| `restart-policy` | String  | `unless-stopped` | 컨테이너의 [재시작 정책](../../../engine/containers/start-containers-automatically.md#use-a-restart-policy)을 설정합니다. |
| `env.<key>`      | String  |                  | 컨테이너의 환경 변수 `key`를 지정한 `value`로 설정합니다. |
| `provenance-add-gha`   | Boolean |    `true`       | 출처 증명을 위해 GitHub Actions 컨텍스트를 빌더에 자동으로 씁니다. |

컨테이너의 자원 제한을 구성하기 전에 [컨테이너의 런타임 자원 제약 구성하기](../../../engine/containers/resource_constraints.md)를 읽어 보세요.

## 사용법

빌드를 실행하면 Buildx는 지정한 `image`(기본값은 [`moby/buildkit`](https://hub.docker.com/r/moby/buildkit))를 가져옵니다. 컨테이너가 시작되면 Buildx는 제출된 빌드를 컨테이너화된 빌드 서버에 제출합니다.

```console
$ docker buildx build -t <image> --builder=container .
WARNING: No output specified with docker-container driver. Build result will only remain in the build cache. To push result image into registry use --push or to load image into docker use --load
#1 [internal] booting buildkit
#1 pulling image moby/buildkit:buildx-stable-1
#1 pulling image moby/buildkit:buildx-stable-1 1.9s done
#1 creating container buildx_buildkit_container0
#1 creating container buildx_buildkit_container0 0.5s done
#1 DONE 2.4s
...
```

## 캐시 영속성

`docker-container` 드라이버는 모든 BuildKit 상태와 관련 캐시를 전용 Docker 볼륨에 저장하므로 캐시 영속성을 지원합니다.

`docker buildx rm`과 `docker buildx create`를 사용해 드라이버를 다시 만든 뒤에도 `docker-container` 드라이버의 캐시를 유지하려면 `--keep-state` 플래그를 사용해 빌더를 제거할 수 있습니다.

예를 들어 `container`라는 빌더를 만든 다음 상태를 유지하면서 제거하려면 다음과 같이 합니다.

```console
# setup a builder
$ docker buildx create --name=container --driver=docker-container --use --bootstrap
container
$ docker buildx ls
NAME/NODE       DRIVER/ENDPOINT              STATUS   BUILDKIT PLATFORMS
container *     docker-container
  container0    desktop-linux                running  v0.10.5  linux/amd64
$ docker volume ls
DRIVER    VOLUME NAME
local     buildx_buildkit_container0_state

# remove the builder while persisting state
$ docker buildx rm --keep-state container
$ docker volume ls
DRIVER    VOLUME NAME
local     buildx_buildkit_container0_state

# the newly created driver with the same name will have all the state of the previous one!
$ docker buildx create --name=container --driver=docker-container --use --bootstrap
container
```

## QEMU

`docker-container` 드라이버는 [QEMU](https://www.qemu.org/)(사용자 모드)를 사용해 네이티브가 아닌 플랫폼을 빌드하는 것을 지원합니다. 빌드할 아키텍처를 지정하려면 `--platform` 플래그를 사용합니다.

예를 들어 `amd64`와 `arm64`용 Linux 이미지를 빌드하려면 다음과 같이 합니다.

```console
$ docker buildx build \
  --builder=container \
  --platform=linux/amd64,linux/arm64 \
  -t <registry>/<image> \
  --push .
```

!!! note "Note"

    QEMU 에뮬레이션은 네이티브 빌드보다 훨씬 느릴 수 있으며, 컴파일이나 압축, 압축 해제처럼 계산량이 많은 작업에서 특히 그렇습니다.

## 사용자 지정 네트워크

빌더 컨테이너가 사용하는 네트워크를 사용자 지정할 수 있습니다. 빌드에 특정 네트워크를 사용해야 할 때 유용합니다.

예를 들어 `foonet`이라는 [네트워크를 만들어](https://docs.docker.com/reference/cli/docker/network/create/) 보겠습니다.

```console
$ docker network create foonet
```

이제 이 네트워크를 사용할 [`docker-container` 빌더](https://docs.docker.com/reference/cli/docker/buildx/create/)를 만듭니다.

```console
$ docker buildx create --use \
  --name mybuilder \
  --driver docker-container \
  --driver-opt "network=foonet"
```

[`mybuilder`](https://docs.docker.com/reference/cli/docker/buildx/inspect/)를 부팅하고 검사합니다.

```console
$ docker buildx inspect --bootstrap
```

[빌더 컨테이너를 검사](https://docs.docker.com/reference/cli/docker/inspect/)하고 어떤 네트워크를 사용하는지 확인합니다.

```console
$ docker inspect buildx_buildkit_mybuilder0 --format={{.NetworkSettings.Networks}}
map[foonet:0xc00018c0c0]
```

## 더 읽을거리

Docker container 드라이버에 대한 자세한 내용은 [buildx 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/create/#driver)를 참고하세요.
