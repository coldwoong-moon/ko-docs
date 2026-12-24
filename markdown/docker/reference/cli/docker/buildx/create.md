<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx create

| 설명 | 새 빌더 인스턴스 생성 |
| - | - |
| **사용법** | `docker buildx create [OPTIONS] [CONTEXT\|ENDPOINT]` |

## 설명

create는 Docker 컨텍스트 또는 엔드포인트를 가리키는 새 빌더 인스턴스를 만듭니다. 여기서 context는 `docker context ls`에 표시되는 컨텍스트의 이름이고, endpoint는 Docker 소켓의 주소(예: `DOCKER_HOST` 값)입니다.

기본적으로 현재 Docker 구성을 사용하여 context/endpoint 값을 결정합니다.

빌더 인스턴스는 빌드를 호출할 수 있는 격리된 환경입니다. 모든 Docker 컨텍스트에는 기본 빌더 인스턴스도 제공됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--append`](#append) |  | 빌더를 변경하는 대신 노드 추가 |
| `--bootstrap` |  | 생성 후 빌더 부팅 |
| [`--buildkitd-config`](#buildkitd-config) |  | BuildKit 데몬 구성 파일 |
| [`--buildkitd-flags`](#buildkitd-flags) |  | BuildKit 데몬 플래그 |
| [`--driver`](#driver) |  | 사용할 드라이버(사용 가능: `cloud`, `docker-container`, `kubernetes`, `remote`) |
| [`--driver-opt`](#driver-opt) |  | 드라이버 옵션 |
| [`--leave`](#leave) |  | 빌더를 변경하는 대신 노드 제거 |
| [`--name`](#name) |  | 빌더 인스턴스 이름 |
| [`--node`](#node) |  | 지정한 이름의 노드 생성/수정 |
| [`--platform`](#platform) |  | 현재 노드의 고정 플랫폼 |
| `--timeout` | `20s` | 빌더 상태를 로드하는 기본 타임아웃 재정의 |
| [`--use`](#use) |  | 현재 빌더 인스턴스 설정 |

## 예제

### 기존 빌더에 새 노드 추가(--append) {#append}

`--append` 플래그는 명령의 동작을 변경하여 `--name`으로 지정한 기존 빌더에 새 노드를 추가합니다. Buildx는 노드가 지원하는 플랫폼을 바탕으로 빌드에 적절한 노드를 선택합니다.

```console
$ docker buildx create mycontext1
eager_beaver

$ docker buildx create --name eager_beaver --append mycontext2
eager_beaver
```

### BuildKit 데몬의 구성 파일 지정(--buildkitd-config) {#buildkitd-config}

```text
--buildkitd-config FILE
```

BuildKit 데몬이 사용할 구성 파일을 지정합니다. 구성은 [`--buildkitd-flags`](#buildkitd-flags)로 재정의할 수 있습니다. [BuildKit 데몬 구성 파일 예제](https://github.com/moby/buildkit/blob/master/docs/buildkitd.toml.md)를 참고하세요.

구성 파일을 지정하지 않으면 Buildx는 기본적으로 다음 위치에서 파일을 찾습니다.

* `$BUILDX_CONFIG/buildkitd.default.toml`
* `$DOCKER_CONFIG/buildx/buildkitd.default.toml`
* `~/.docker/buildx/buildkitd.default.toml`

`docker-container` 빌더를 만들 때 `buildkitd.toml` 구성에 레지스트리 인증서를 지정했다면, 해당 파일이 컨테이너의 `/etc/buildkit/certs` 아래로 복사되고 이를 반영하도록 구성이 업데이트됩니다.

### BuildKit 데몬의 옵션 지정(--buildkitd-flags) {#buildkitd-flags}

```text
--buildkitd-flags FLAGS
```

BuildKit 데몬을 시작할 때 플래그를 추가합니다. 이 플래그는 [`--buildkitd-config`](#buildkitd-config)로 지정한 구성 파일보다 우선합니다. 사용 가능한 플래그는 `buildkitd --help`를 참고하세요.

```text
--buildkitd-flags '--debug --debugaddr 0.0.0.0:6666'
```

#### BuildKit 데몬 네트워크 모드

[`--buildkitd-config`](#buildkitd-config)로 지정한 구성 파일의 `worker.oci.networkMode` 옵션이나 여기의 `--oci-worker-net` 플래그를 사용하여 BuildKit 데몬의 네트워크 모드를 지정할 수 있습니다. 기본값은 `auto`이며 `bridge`, `cni`, `host` 중 하나일 수 있습니다.

```text
--buildkitd-flags '--oci-worker-net bridge'
```

!!! note "Note"

    네트워크 모드 "bridge"는 BuildKit v0.13부터 지원되며 다음 v0.14에서 기본값이 될 예정입니다.

### 사용할 빌더 드라이버 설정(--driver) {#driver}

```text
--driver DRIVER
```

사용할 빌더 드라이버를 설정합니다. 드라이버는 BuildKit 백엔드의 구성입니다. Buildx는 다음 드라이버를 지원합니다.

* `docker` (기본값)
* `cloud`
* `docker-container`
* `kubernetes`
* `remote`

빌드 드라이버에 대한 자세한 내용은 [여기](../../../../build/builders/drivers/index.md)를 참고하세요.

#### `docker` 드라이버

Docker 데몬에 내장된 빌더를 사용합니다. 이 드라이버를 사용하면 `buildx build`에서 [`--load`](build.md#load) 플래그가 기본적으로 적용됩니다. 그러나 다중 플랫폼 이미지 빌드나 캐시 내보내기는 현재 지원되지 않습니다.

#### `cloud` 드라이버

Docker Build Cloud 빌더를 사용합니다. Docker Build Cloud 접근 및 설정은 [Docker Build Cloud 설정](../../../../build-cloud/setup.md)을 참고하세요. 빌드 예제는 [Docker Build Cloud로 빌드하기](../../../../build-cloud/usage.md)를 참고하세요.

`--driver cloud`와 `<account>/<builder>` 또는 `cloud://<account>/<builder>` 형식의 빌더 이름을 사용하여 Buildx를 기존 클라우드 빌더에 연결합니다. `docker login`으로 로그인되어 있어야 하며 빌더에 대한 접근 권한이 있어야 합니다.

```console
$ docker buildx create --driver cloud --name cloud-builder --use org/builder
$ docker buildx create --driver cloud --name cloud-builder --use cloud://org/builder
```

출력을 지정하지 않으면 태그가 없는 결과가 클라우드 빌드 캐시에 남습니다. `--tag`를 사용하면 빌드가 단일 플랫폼을 대상으로 하고 하나의 클라우드 노드에서 실행될 때 Buildx가 이미지를 자동으로 로드합니다. 로드 동작, Docker 컨텍스트 및 기타 출력 구성에 대한 자세한 내용은 [Docker Build Cloud에서 결과 로드](../../../../build/exporters/index.md)를 참고하세요.

`buildx create`가 Build Cloud 빌더 그룹을 해석하면 각 서비스 인스턴스가 Buildx 노드가 됩니다. `--append`를 사용하려면 해석된 인스턴스 이름이 Buildx 빌더 안에서 고유해야 합니다. 해석된 클라우드 노드는 생성 시점의 스냅샷입니다. Build Cloud 멤버십이나 배치가 변경된 후 토폴로지를 새로 고치려면 Buildx 빌더를 다시 만드세요.

#### `docker-container` 드라이버

Docker를 통해 생성되는 BuildKit 컨테이너를 사용합니다. 이 드라이버를 사용하면 다중 플랫폼 이미지 빌드와 캐시 내보내기가 모두 지원됩니다.

`docker` 드라이버와 달리 빌드된 이미지는 `docker images`에 자동으로 나타나지 않으며, 그렇게 하려면 [`build --load`](build.md#load)를 사용해야 합니다.

#### `kubernetes` 드라이버

Kubernetes 파드를 사용합니다. 이 드라이버를 사용하면 정의된 BuildKit 컨테이너 이미지로 파드를 실행하여 이미지를 빌드할 수 있습니다.

루트리스 모드(`--driver-opt rootless=true`)를 사용하려면 `securityContext.appArmorProfile`을 지원하는 Kubernetes v1.30 이상이 필요하며, 이 기능은 v1.31에서 안정화되었습니다.

`docker` 드라이버와 달리 빌드된 이미지는 `docker images`에 자동으로 나타나지 않으며, 그렇게 하려면 [`build --load`](build.md#load)를 사용해야 합니다.

#### `remote` 드라이버

임의의 연결을 통해 BuildKit 데몬의 원격 인스턴스를 사용합니다. 이 드라이버를 사용할 때는 buildkit 인스턴스를 직접 수동으로 만들고 관리하며, buildx가 이를 가리키도록 구성합니다.

`docker` 드라이버와 달리 빌드된 이미지는 `docker images`에 자동으로 나타나지 않으며, 그렇게 하려면 [`build --load`](build.md#load)를 사용해야 합니다.

### 추가 드라이버별 옵션 설정(--driver-opt) {#driver-opt}

```text
--driver-opt OPTIONS
```

추가 드라이버별 옵션을 전달합니다. 사용 가능한 드라이버 옵션에 대한 정보는 해당 드라이버의 상세 문서를 참고하세요.

* [`docker` 드라이버](../../../../build/builders/drivers/docker.md)
* [`docker-container` 드라이버](../../../../build/builders/drivers/docker-container.md)
* [`kubernetes` 드라이버](../../../../build/builders/drivers/kubernetes.md)
* [`remote` 드라이버](../../../../build/builders/drivers/remote.md)

`BUILDX_DEFAULT_POLICY=1`이면 `docker-container` 드라이버는 빌더를 만들기 전에 서명된 `moby/buildkit` 빌더 이미지 태그를 검증합니다. 이 검증을 명시적으로 우회하려면 `allow-untrusted-image=true`를 설정합니다. 예를 들면 다음과 같습니다.

```console
$ BUILDX_DEFAULT_POLICY=1 docker buildx create --driver docker-container \
    --driver-opt allow-untrusted-image=true
```

이 옵션은 신뢰하는 이미지에만 사용하세요. 새 빌더 노드에 대한 빌더 이미지 검증이 비활성화됩니다.

### 빌더에서 노드 제거(--leave) {#leave}

`--leave` 플래그는 명령의 동작을 변경하여 빌더에서 노드를 제거합니다. 빌더는 `--name`으로 지정해야 하며, 제거할 노드는 `--node`로 설정합니다.

```console
$ docker buildx create --name mybuilder --node mybuilder0 --leave
```

### 빌더 이름 지정(--name) {#name}

```text
--name NAME
```

`--name` 플래그는 생성하거나 수정할 빌더의 이름을 지정합니다. 지정하지 않으면 자동으로 생성됩니다.

### 노드 이름 지정(--node) {#node}

```text
--node NODE
```

`--node` 플래그는 생성하거나 수정할 노드의 이름을 지정합니다. 이름을 지정하지 않으면 노드 이름은 기본적으로 노드가 속한 빌더의 이름에 인덱스 번호 접미사를 붙인 것이 됩니다.

### 노드가 지원하는 플랫폼 설정(--platform) {#platform}

```text
--platform PLATFORMS
```

`--platform` 플래그는 노드가 지원하는 플랫폼을 설정합니다. OS/architecture/variant 형식의 플랫폼을 쉼표로 구분한 목록을 받습니다. 노드는 지원하는 플랫폼을 자동으로 감지하기도 하지만, 수동으로 지정한 값이 감지된 값보다 우선하며, 여러 노드가 같은 플랫폼의 빌드를 지원할 때 사용할 수 있습니다.

```console
$ docker buildx create --platform linux/amd64
$ docker buildx create --platform linux/arm64,linux/arm/v7
```

### 새로 만든 빌더로 자동 전환(--use) {#use}

`--use` 플래그는 현재 빌더를 새로 만든 빌더로 자동 전환합니다. `docker buildx use $(docker buildx create ...)`를 실행하는 것과 같습니다.
