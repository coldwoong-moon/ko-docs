<!-- 원문: https://docs.docker.com/engine/daemon/alternative-runtimes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대체 컨테이너 런타임

Docker Engine은 컨테이너의 생성, 시작, 중지를 포함한 컨테이너 수명 주기를 관리하는 데 containerd를 사용합니다. 기본적으로 containerd는 runc를 컨테이너 런타임으로 사용합니다.

## 어떤 런타임을 사용할 수 있나요?

containerd [shim API](https://github.com/containerd/containerd/blob/main/core/runtime/v2/README.md)를 구현하는 모든 런타임을 사용할 수 있습니다. 이런 런타임은 containerd shim과 함께 제공되며 추가 구성 없이 사용할 수 있습니다. [containerd shim 사용하기](#use-containerd-shims)를 참고하세요.

자체 containerd shim을 구현하는 런타임의 예는 다음과 같습니다.

- [Wasmtime](https://wasmtime.dev/)
- [gVisor](https://github.com/google/gvisor)
- [Kata Containers](https://katacontainers.io/)

runc를 바로 대체하도록 설계된 런타임도 사용할 수 있습니다. 이런 런타임은 런타임 바이너리를 호출하는 데 runc containerd shim에 의존합니다. 이런 런타임은 데몬 구성에 수동으로 등록해야 합니다.

[youki](https://github.com/youki-dev/youki)는 runc를 바로 대체할 수 있는 런타임의 한 예입니다. 설정을 설명하는 [youki 예](#youki)를 참고하세요.

## containerd shim 사용하기

containerd shim을 사용하면 Docker 데몬의 구성을 변경하지 않고도 대체 런타임을 사용할 수 있습니다. containerd shim을 사용하려면 Docker 데몬이 실행 중인 시스템의 `PATH`에 shim 바이너리를 설치합니다.

`docker run`에서 shim을 사용하려면 `--runtime` 플래그의 값으로 런타임의 정규화된 이름을 지정합니다.

```console
$ docker run --runtime io.containerd.kata.v2 hello-world
```

### PATH에 설치하지 않고 containerd shim 사용하기

`PATH`에 설치하지 않고도 shim을 사용할 수 있으며, 이 경우 다음과 같이 데몬 구성에 shim을 등록해야 합니다.

```json
{
  "runtimes": {
    "foo": {
      "runtimeType": "/path/to/containerd-shim-foobar-v1"
    }
  }
}
```

shim을 사용하려면 할당한 이름을 지정합니다.

```console
$ docker run --runtime foo hello-world
```

### shim 구성하기

containerd shim에 추가 구성을 전달해야 한다면 데몬 구성 파일의 `runtimes` 옵션을 사용할 수 있습니다.

1. 구성하려는 shim의 `runtimes` 항목을 추가해 데몬 구성 파일을 편집합니다.

    - `runtimeType` 키에 런타임의 정규화된 이름을 지정합니다.
    - `options` 키 아래에 런타임 구성을 추가합니다.

    ```json
    {
      "runtimes": {
        "gvisor": {
          "runtimeType": "io.containerd.runsc.v1",
          "options": {
            "TypeUrl": "io.containerd.runsc.v1.options",
            "ConfigPath": "/etc/containerd/runsc.toml"
          }
        }
      }
    }
    ```

2. 데몬의 구성을 다시 로드합니다.

    ```console
    # systemctl reload docker
    ```

3. `docker run`의 `--runtime` 플래그로 사용자 지정한 런타임을 사용합니다.

    ```console
    $ docker run --runtime gvisor hello-world
    ```

containerd shim의 구성 옵션에 대한 자세한 내용은 [containerd shim 구성하기](https://docs.docker.com/reference/cli/dockerd/#configure-containerd-shims)를 참고하세요.

## 예제

다음 예는 Docker Engine에서 대체 컨테이너 런타임을 설정하고 사용하는 방법을 보여 줍니다.

- [youki](#youki)
- [Wasmtime](#wasmtime)

### youki

youki는 Rust로 작성된 컨테이너 런타임입니다. youki는 runc보다 빠르고 메모리를 적게 사용한다고 주장하므로 자원이 제한된 환경에 좋은 선택입니다.

youki는 runc를 바로 대체하는 역할을 하므로 런타임 바이너리를 호출하는 데 runc shim에 의존합니다. runc를 대체하는 런타임을 등록할 때는 런타임 실행 파일의 경로와 선택적으로 런타임 인수 집합을 구성합니다. 자세한 내용은 [runc 대체 런타임 구성하기](https://docs.docker.com/reference/cli/dockerd/#configure-runc-drop-in-replacements)를 참고하세요.

youki를 컨테이너 런타임으로 추가하려면 다음과 같이 합니다.

1. youki와 의존성을 설치합니다.

    안내는 [공식 설정 가이드](https://youki-dev.github.io/youki/user/basic_setup.html)를 참고하세요.

2. 기본적으로 `/etc/docker/daemon.json`에 있는 Docker 데몬 구성 파일을 편집해 youki를 Docker의 런타임으로 등록합니다.

    `path` 키에는 youki를 설치한 위치의 경로를 지정해야 합니다.

    ```console
    # cat > /etc/docker/daemon.json <<EOF
    {
      "runtimes": {
        "youki": {
          "path": "/usr/local/bin/youki"
        }
      }
    }
    EOF
    ```

3. 데몬의 구성을 다시 로드합니다.

    ```console
    # systemctl reload docker
    ```

이제 youki를 런타임으로 사용하는 컨테이너를 실행할 수 있습니다.

```console
$ docker run --rm --runtime youki hello-world
```

### Wasmtime

**제공 상태:** 실험적

Wasmtime은 [Bytecode Alliance](https://bytecodealliance.org/) 프로젝트이며 Wasm 컨테이너를 실행할 수 있는 Wasm 런타임입니다. Docker로 Wasm 컨테이너를 실행하면 두 계층의 보안이 제공됩니다. 컨테이너 격리의 모든 이점과 함께 Wasm 런타임 환경이 제공하는 샌드박싱까지 추가로 얻습니다.

Wasmtime을 컨테이너 런타임으로 추가하려면 다음 단계를 따르세요.

1. 데몬 구성 파일에서 [containerd 이미지 저장소](../storage/containerd.md) 기능을 켭니다.

    ```json
    {
      "features": {
        "containerd-snapshotter": true
      }
    }
    ```

2. Docker 데몬을 다시 시작합니다.

    ```console
    # systemctl restart docker
    ```

3. `PATH`에 Wasmtime containerd shim을 설치합니다.

    다음 명령의 Dockerfile은 소스에서 Wasmtime 바이너리를 빌드해 `./containerd-shim-wasmtime-v1`로 내보냅니다.

    ```console
    $ docker build --output . - <<EOF
    FROM rust:latest as build
    RUN cargo install \
        --git https://github.com/containerd/runwasi.git \
        --bin containerd-shim-wasmtime-v1 \
        --root /out \
        containerd-shim-wasmtime
    FROM scratch
    COPY --from=build /out/bin /
    EOF
    ```

    `PATH`에 있는 디렉터리에 바이너리를 넣습니다.

    ```console
    $ mv ./containerd-shim-wasmtime-v1 /usr/local/bin
    ```

이제 Wasmtime을 런타임으로 사용하는 컨테이너를 실행할 수 있습니다.

```console
$ docker run --rm \
 --runtime io.containerd.wasmtime.v1 \
 --platform wasi/wasm32 \
 michaelirwin244/wasm-example
```

## 관련 정보

- 컨테이너 런타임의 구성 옵션에 대해 자세히 알아보려면 [컨테이너 런타임 구성하기](https://docs.docker.com/reference/cli/dockerd/#configure-container-runtimes)를 참고하세요.
- 데몬이 기본값으로 사용할 런타임을 구성할 수 있습니다. [기본 컨테이너 런타임 구성하기](https://docs.docker.com/reference/cli/dockerd/#configure-the-default-container-runtime)를 참고하세요.
