<!-- 원문: https://docs.docker.com/build/building/multi-platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다중 플랫폼 빌드

다중 플랫폼 빌드는 여러 운영 체제나 CPU 아키텍처 조합을 대상으로 하는 한 번의 빌드 호출을 말합니다. 이미지를 빌드할 때 이 방식을 사용하면 `linux/amd64`, `linux/arm64`, `windows/amd64` 같은 여러 플랫폼에서 실행할 수 있는 이미지 하나를 만들 수 있습니다.

## 왜 다중 플랫폼 빌드인가?

Docker는 애플리케이션과 그 의존성을 컨테이너로 패키징해 "내 컴퓨터에서는 되는데" 문제를 해결합니다. 덕분에 개발, 테스트, 프로덕션 같은 서로 다른 환경에서 같은 애플리케이션을 쉽게 실행할 수 있습니다.

하지만 컨테이너화만으로는 문제의 일부만 해결됩니다. 컨테이너는 호스트 커널을 공유하므로 컨테이너 안에서 실행되는 코드가 호스트의 아키텍처와 호환되어야 합니다. 이 때문에 (에뮬레이션을 사용하지 않고는) arm64 호스트에서 `linux/amd64` 컨테이너를 실행하거나 Linux 호스트에서 Windows 컨테이너를 실행할 수 없습니다.

다중 플랫폼 빌드는 같은 애플리케이션의 여러 변형을 하나의 이미지로 패키징해 이 문제를 해결합니다. 이렇게 하면 x86-64를 실행하는 개발 머신이나 클라우드의 ARM 기반 Amazon EC2 인스턴스처럼 서로 다른 유형의 하드웨어에서 에뮬레이션 없이 같은 이미지를 실행할 수 있습니다.

### 단일 플랫폼 이미지와 다중 플랫폼 이미지의 차이

다중 플랫폼 이미지는 단일 플랫폼 이미지와 구조가 다릅니다. 단일 플랫폼 이미지에는 하나의 구성과 한 벌의 레이어를 가리키는 매니페스트 하나가 들어 있습니다. 다중 플랫폼 이미지에는 여러 매니페스트를 가리키는 매니페스트 목록이 들어 있으며, 각 매니페스트는 서로 다른 구성과 레이어 집합을 가리킵니다.

![다중 플랫폼 이미지 구조](../../../../docker/build/images/single-vs-multiplatform-image.svg)

다중 플랫폼 이미지를 레지스트리로 푸시하면 레지스트리는 매니페스트 목록과 모든 개별 매니페스트를 저장합니다. 이미지를 가져오면 레지스트리가 매니페스트 목록을 반환하고, Docker는 호스트의 아키텍처에 따라 올바른 변형을 자동으로 선택합니다. 예를 들어 ARM 기반 Raspberry Pi에서 다중 플랫폼 이미지를 실행하면 Docker는 `linux/arm64` 변형을 선택합니다. 같은 이미지를 x86-64 노트북에서 실행하면 Docker는 (Linux 컨테이너를 사용한다면) `linux/amd64` 변형을 선택합니다.

## 사전 요구 사항

다중 플랫폼 이미지에는 매니페스트 목록을 지원하는 이미지 저장소가 필요합니다. Docker Desktop과 Docker Engine 29.0 이상은 다중 플랫폼 이미지를 기본으로 지원하는 [containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)를 기본으로 사용합니다. 이 버전 가운데 하나를 사용한다면 추가 설정이 필요 없습니다.

이전 버전의 Docker Engine을 사용하거나, 아직 클래식 스토리지 드라이버를 사용하는 이전 버전에서 업그레이드했다면 두 가지 방법이 있습니다.

- [데몬 구성 파일](../../engine/storage/containerd.md)을 사용해 containerd 이미지 저장소를 활성화합니다.
- `docker-container` 드라이버를 사용하는 사용자 지정 빌더를 만듭니다(다음 절 참고).

### 사용자 지정 빌더

containerd 이미지 저장소를 사용하는 대신 `docker-container` 드라이버를 사용하는 사용자 지정 빌더를 만들 수 있습니다. 이 드라이버는 다중 플랫폼 빌드를 지원하지만, 결과 이미지는 Docker Engine 이미지 저장소에 로드되지 않습니다. `docker build --push`로 컨테이너 레지스트리에 직접 푸시할 수 있습니다.

```console
$ docker buildx create \
  --name container-builder \
  --driver docker-container \
  --bootstrap --use
```

!!! note "Note"

    `docker-container` 드라이버로 만든 빌드는 Docker Engine 이미지 저장소에 자동으로 로드되지 않습니다. 자세한 내용은 [빌드 드라이버](../builders/drivers/index.md)를 참고하세요.

Docker Engine을 단독으로 사용하면서 에뮬레이션으로 다중 플랫폼 이미지를 빌드해야 하는 경우, 공식 BuildKit 릴리스에는 QEMU 사용자 모드 에뮬레이터가 함께 들어 있으므로 대부분 QEMU를 수동으로 설치할 필요가 없습니다. 에뮬레이터가 함께 제공되지 않는 서드파티 BuildKit 패키지를 사용하는 등의 이유로 에뮬레이션이 실패하면 [QEMU 수동 설치](#install-qemu-manually)를 참고하세요.

## 다중 플랫폼 이미지 빌드하기

빌드를 실행할 때 `--platform` 플래그를 사용해 `linux/amd64`와 `linux/arm64` 같은 빌드 출력의 대상 플랫폼을 정의합니다.

```console
$ docker buildx build --platform linux/amd64,linux/arm64 .
```

## 전략

사용 사례에 따라 세 가지 전략으로 다중 플랫폼 이미지를 빌드할 수 있습니다.

1. [QEMU](#qemu)를 통한 에뮬레이션 사용하기
2. [여러 네이티브 노드](#multiple-native-nodes)가 있는 빌더 사용하기
3. 다단계 빌드로 [크로스 컴파일](#cross-compilation) 사용하기

### QEMU

빌더가 이미 지원한다면 QEMU 에뮬레이션으로 다중 플랫폼 이미지를 빌드하는 것이 가장 쉬운 시작 방법입니다. 에뮬레이션을 사용할 때는 Dockerfile을 바꿀 필요가 없으며, BuildKit이 에뮬레이션할 수 있는 아키텍처를 자동으로 감지합니다.

!!! note "Note"

    QEMU 에뮬레이션은 네이티브 빌드보다 훨씬 느릴 수 있으며, 컴파일이나 압축, 압축 해제처럼 계산량이 많은 작업에서 특히 그렇습니다.

    가능하면 대신 [여러 네이티브 노드](#multiple-native-nodes)나 [크로스 컴파일](#cross-compilation)을 사용하세요.

Docker Desktop은 에뮬레이션으로 다중 플랫폼 이미지를 실행하고 빌드하는 기능을 기본으로 지원합니다. 빌더가 Docker Desktop VM에 함께 들어 있는 QEMU를 사용하므로 구성이 필요 없습니다.

#### QEMU 수동 설치

에뮬레이터를 제공하지 않는 서드파티 BuildKit 패키지를 사용하는 경우처럼 BuildKit에 함께 들어 있는 QEMU 에뮬레이터가 빌드에서 동작하지 않으면, QEMU를 설치하고 호스트 OS에 실행 파일 유형을 등록할 수 있습니다. QEMU를 설치하기 위한 전제 조건은 다음과 같습니다.

- Linux 커널 버전 4.8 이상
- `binfmt-support` 버전 2.1.7 이상
- QEMU 바이너리는 정적으로 컴파일되고 `fix_binary` 플래그로 등록되어야 함

[`tonistiigi/binfmt`](https://github.com/tonistiigi/binfmt) 이미지를 사용하면 명령 하나로 QEMU를 설치하고 호스트에 실행 파일 유형을 등록할 수 있습니다.

```console
$ docker run --privileged --rm tonistiigi/binfmt --install all
```

이렇게 하면 QEMU 바이너리가 설치되고 [`binfmt_misc`](https://en.wikipedia.org/wiki/Binfmt_misc)에 등록되어, QEMU가 에뮬레이션을 위해 네이티브가 아닌 파일 형식을 실행할 수 있습니다.

QEMU를 설치하고 호스트 OS에 실행 파일 유형을 등록하고 나면 컨테이너 안에서 투명하게 동작합니다. `/proc/sys/fs/binfmt_misc/qemu-*`의 플래그에 `F`가 있는지 확인하면 등록 여부를 검증할 수 있습니다.

### 여러 네이티브 노드

여러 네이티브 노드를 사용하면 QEMU가 처리할 수 없는 더 복잡한 경우를 더 잘 지원하고 성능도 더 좋습니다.

`--append` 플래그를 사용하면 빌더에 노드를 추가할 수 있습니다.

다음 명령은 `node-amd64`와 `node-arm64`라는 Docker 컨텍스트로 다중 노드 빌더를 만듭니다. 이 예는 해당 컨텍스트를 이미 추가했다고 가정합니다.

```console
$ docker buildx create --use --name mybuild node-amd64
mybuild
$ docker buildx create --append --name mybuild node-arm64
$ docker buildx build --platform linux/amd64,linux/arm64 .
```

이 방식은 에뮬레이션보다 장점이 있지만, 다중 노드 빌더를 관리하면 빌더 클러스터를 설정하고 관리하는 부담이 생깁니다. 대안으로 Docker 인프라에서 관리형 다중 노드 빌더를 제공하는 서비스인 Docker Build Cloud를 사용할 수 있습니다. Docker Build Cloud를 사용하면 유지 관리 부담 없이 네이티브 다중 플랫폼 ARM 빌더와 X86 빌더를 얻을 수 있습니다. 클라우드 빌더를 사용하면 공유 빌드 캐시 같은 추가 이점도 있습니다.

Docker Build Cloud에 가입한 뒤 로컬 환경에 빌더를 추가하고 빌드를 시작하세요.

```console
$ docker buildx create --driver cloud <ORG>/<BUILDER_NAME>
cloud-<ORG>-<BUILDER_NAME>
$ docker build \
  --builder cloud-<ORG>-<BUILDER_NAME> \
  --platform linux/amd64,linux/arm64,linux/arm/v7 \
  --tag <IMAGE_NAME> \
  --push .
```

자세한 내용은 [Docker Build Cloud](https://docs.docker.com/build-cloud/)를 참고하세요.

### 크로스 컴파일

프로젝트에 따라, 사용하는 프로그래밍 언어가 크로스 컴파일을 잘 지원한다면 다단계 빌드를 활용해 빌더의 네이티브 아키텍처에서 대상 플랫폼용 바이너리를 빌드할 수 있습니다. `BUILDPLATFORM`과 `TARGETPLATFORM` 같은 특수 빌드 인수를 Dockerfile에서 자동으로 사용할 수 있습니다.

다음 예에서는 에뮬레이션이 작동하지 않도록 (`--platform=$BUILDPLATFORM` 옵션을 사용해) `FROM` 지시어를 빌더의 네이티브 플랫폼에 고정합니다. 그런 다음 미리 정의된 `$BUILDPLATFORM`과 `$TARGETPLATFORM` 빌드 인수를 `RUN` 지시어에서 보간합니다. 여기서는 값을 `echo`로 표준 출력에 출력하기만 하지만, 크로스 컴파일을 위해 컴파일러에 이 값을 전달하는 방법을 보여 줍니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM golang:alpine AS build
ARG TARGETPLATFORM
ARG BUILDPLATFORM
RUN echo "I am running on $BUILDPLATFORM, building for $TARGETPLATFORM" > /log
FROM alpine
COPY --from=build /log /log
```

## 예제

다중 플랫폼 빌드의 몇 가지 예는 다음과 같습니다.

- [에뮬레이션을 사용하는 간단한 다중 플랫폼 빌드](#simple-multi-platform-build-using-emulation)
- [Docker Build Cloud를 사용하는 다중 플랫폼 Neovim 빌드](#multi-platform-neovim-build-using-docker-build-cloud)
- [Go 애플리케이션 크로스 컴파일하기](#cross-compiling-a-go-application)

### 에뮬레이션을 사용하는 간단한 다중 플랫폼 빌드

이 예제는 QEMU 에뮬레이션으로 간단한 다중 플랫폼 이미지를 빌드하는 방법을 보여 줍니다. 이미지에는 컨테이너의 아키텍처를 출력하는 파일 하나가 들어 있습니다.

전제 조건은 다음과 같습니다.

- Docker Desktop, 또는 [QEMU를 설치한](#install-qemu-manually) Docker Engine

단계는 다음과 같습니다.

1. 빈 디렉터리를 만들고 그 디렉터리로 이동합니다.

    ```console
    $ mkdir multi-platform
    $ cd multi-platform
    ```

2. 컨테이너의 아키텍처를 출력하는 간단한 Dockerfile을 만듭니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM alpine
    RUN uname -m > /arch
    ```

3. `linux/amd64`와 `linux/arm64`용 이미지를 빌드합니다.

    ```console
    $ docker build --platform linux/amd64,linux/arm64 -t multi-platform .
    ```

4. 이미지를 실행해 아키텍처를 출력합니다.

    ```console
    $ docker run --rm multi-platform cat /arch
    ```

    - x86-64 머신에서 실행 중이면 `x86_64`가 표시됩니다.
    - ARM 머신에서 실행 중이면 `aarch64`가 표시됩니다.

### Docker Build Cloud를 사용하는 다중 플랫폼 Neovim 빌드

이 예제는 Docker Build Cloud로 다중 플랫폼 빌드를 실행해 `linux/amd64`와 `linux/arm64` 플랫폼용 [Neovim](https://github.com/neovim/neovim) 바이너리를 컴파일하고 내보내는 방법을 보여 줍니다.

Docker Build Cloud는 에뮬레이션 없이 네이티브 다중 플랫폼 빌드를 지원하는 관리형 다중 노드 빌더를 제공하므로, 컴파일처럼 CPU를 많이 사용하는 작업을 훨씬 빠르게 할 수 있습니다.

전제 조건은 다음과 같습니다.

- [Docker Build Cloud에 가입하고 빌더를 만들었어야 합니다](https://docs.docker.com/build-cloud/setup/).

단계는 다음과 같습니다.

1. 빈 디렉터리를 만들고 그 디렉터리로 이동합니다.

    ```console
    $ mkdir docker-build-neovim
    $ cd docker-build-neovim
    ```

2. Neovim을 빌드하는 Dockerfile을 만듭니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM debian:bookworm AS build
    WORKDIR /work
    RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
        --mount=type=cache,target=/var/lib/apt,sharing=locked \
        apt-get update && apt-get install -y \
        build-essential \
        cmake \
        curl \
        gettext \
        ninja-build \
        unzip
    ADD https://github.com/neovim/neovim.git#stable .
    RUN make CMAKE_BUILD_TYPE=RelWithDebInfo

    FROM scratch
    COPY --from=build /work/build/bin/nvim /
    ```

3. Docker Build Cloud를 사용해 `linux/amd64`와 `linux/arm64`용 이미지를 빌드합니다.

    ```console
    $ docker build \
       --builder <cloud-builder> \
       --platform linux/amd64,linux/arm64 \
       --output ./bin .
    ```

    이 명령은 클라우드 빌더로 이미지를 빌드하고 바이너리를 `bin` 디렉터리로 내보냅니다.

4. 두 플랫폼 모두에 대해 바이너리가 빌드되었는지 확인합니다. `linux/amd64`와 `linux/arm64` 둘 다에 대한 `nvim` 바이너리가 보여야 합니다.

    ```console
    $ tree ./bin
    ./bin
    ├── linux_amd64
    │   └── nvim
    └── linux_arm64
        └── nvim

    3 directories, 2 files
    ```

### Go 애플리케이션 크로스 컴파일하기

이 예제는 다단계 빌드로 여러 플랫폼용 Go 애플리케이션을 크로스 컴파일하는 방법을 보여 줍니다. 애플리케이션은 8080 포트에서 수신 대기하며 컨테이너의 아키텍처를 반환하는 간단한 HTTP 서버입니다. 이 예제에서는 Go를 사용하지만, 크로스 컴파일을 지원하는 다른 프로그래밍 언어에도 같은 원리가 적용됩니다.

Docker 빌드의 크로스 컴파일은 빌더의 플랫폼과 빌드 대상에 대한 정보를 제공하는, (BuildKit에) 미리 정의된 일련의 빌드 인수를 활용해 동작합니다. 이 미리 정의된 인수를 사용해 컴파일러에 플랫폼 정보를 전달할 수 있습니다.

Go에서는 `GOOS`와 `GOARCH` 환경 변수로 빌드할 대상 플랫폼을 지정할 수 있습니다.

전제 조건은 다음과 같습니다.

- Docker Desktop 또는 Docker Engine

단계는 다음과 같습니다.

1. 빈 디렉터리를 만들고 그 디렉터리로 이동합니다.

    ```console
    $ mkdir go-server
    $ cd go-server
    ```

2. Go 애플리케이션을 빌드하는 기본 Dockerfile을 만듭니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM golang:alpine AS build
    WORKDIR /app
    ADD https://github.com/dvdksn/buildme.git#eb6279e0ad8a10003718656c6867539bd9426ad8 .
    RUN go build -o server .

    FROM alpine
    COPY --from=build /app/server /server
    ENTRYPOINT ["/server"]
    ```

    이 Dockerfile은 아직 크로스 컴파일로 다중 플랫폼을 빌드할 수 없습니다. 이 Dockerfile을 `docker build`로 빌드하려고 하면 빌더는 지정된 플랫폼용 이미지를 빌드하기 위해 에뮬레이션을 사용하려고 합니다.

3. 크로스 컴파일 지원을 추가하려면 미리 정의된 `BUILDPLATFORM`, `TARGETOS`, `TARGETARCH` 빌드 인수를 사용하도록 Dockerfile을 업데이트합니다.

    - `--platform=$BUILDPLATFORM` 옵션을 사용해 `golang` 이미지를 빌더의 플랫폼에 고정합니다.
    - Go 컴파일 단계에 `ARG` 지시어를 추가해 이 단계의 명령에서 `TARGETOS`와 `TARGETARCH` 빌드 인수를 사용할 수 있게 합니다.
    - `GOOS`와 `GOARCH` 환경 변수를 `TARGETOS`와 `TARGETARCH`의 값으로 설정합니다. Go 컴파일러는 이 변수로 크로스 컴파일을 수행합니다.

    === "Updated Dockerfile"

        ```dockerfile
        # syntax=docker/dockerfile:1
        FROM --platform=$BUILDPLATFORM golang:alpine AS build
        ARG TARGETOS
        ARG TARGETARCH
        WORKDIR /app
        ADD https://github.com/dvdksn/buildme.git#eb6279e0ad8a10003718656c6867539bd9426ad8 .
        RUN GOOS=${TARGETOS} GOARCH=${TARGETARCH} go build -o server .

        FROM alpine
        COPY --from=build /app/server /server
        ENTRYPOINT ["/server"]
        ```

    === "Old Dockerfile"

        ```dockerfile
        # syntax=docker/dockerfile:1
        FROM golang:alpine AS build
        WORKDIR /app
        ADD https://github.com/dvdksn/buildme.git#eb6279e0ad8a10003718656c6867539bd9426ad8 .
        RUN go build -o server .

        FROM alpine
        COPY --from=build /app/server /server
        ENTRYPOINT ["/server"]
        ```

    === "Diff"

        ```diff
        # syntax=docker/dockerfile:1
        -FROM golang:alpine AS build
        +FROM --platform=$BUILDPLATFORM golang:alpine AS build
        +ARG TARGETOS
        +ARG TARGETARCH
        WORKDIR /app
        ADD https://github.com/dvdksn/buildme.git#eb6279e0ad8a10003718656c6867539bd9426ad8 .
        -RUN go build -o server .
        +RUN GOOS=${TARGETOS} GOARCH=${TARGETARCH} go build -o server .

        FROM alpine
        COPY --from=build /app/server /server
        ENTRYPOINT ["/server"]
        ```

4. `linux/amd64`와 `linux/arm64`용 이미지를 빌드합니다.

    ```console
    $ docker build --platform linux/amd64,linux/arm64 -t go-server .
    ```

이 예제는 Docker 빌드로 여러 플랫폼용 Go 애플리케이션을 크로스 컴파일하는 방법을 보여 주었습니다. 크로스 컴파일을 하는 구체적인 단계는 사용하는 프로그래밍 언어에 따라 다를 수 있습니다. 여러 플랫폼용 크로스 컴파일에 대해 더 알아보려면 해당 프로그래밍 언어의 문서를 참고하세요.

!!! tip "Tip"

    [xx - Dockerfile 크로스 컴파일 도우미](https://github.com/tonistiigi/xx)도 살펴보는 것이 좋습니다. `xx`는 Docker 빌드의 크로스 컴파일을 더 쉽게 해 주는 유틸리티 스크립트가 들어 있는 Docker 이미지입니다.
