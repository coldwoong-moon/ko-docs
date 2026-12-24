<!-- 원문: https://docs.docker.com/desktop/features/wasm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Wasm 워크로드

**제공 상태:** 베타

!!! important "Important"

    Wasm 워크로드는 사용 중단되었으며 향후 Docker Desktop 릴리스에서 제거될 예정입니다. 이 기능은 더 이상 활발하게 유지 관리되지 않습니다.

WebAssembly(Wasm)는 Linux 및 Windows 컨테이너를 대체할 수 있는 빠르고 가벼운 기술입니다. 이제 Docker Desktop에서 기존 컨테이너와 나란히 Wasm 워크로드를 실행할 수 있습니다.

이 페이지에서는 Docker에서 Linux 컨테이너와 함께 Wasm 애플리케이션을 실행하는 기능에 대한 정보를 제공합니다.

!!! tip "Tip"

    Wasm 사용 사례와 장단점에 대한 자세한 내용은 [Docker Wasm 기술 프리뷰 블로그 게시물](https://www.docker.com/blog/docker-wasm-technical-preview/)에서 알아보세요.

## Wasm 워크로드 켜기

Wasm 워크로드를 사용하려면 [containerd 이미지 스토어](containerd.md) 기능이 켜져 있어야 합니다. 아직 containerd 이미지 스토어를 사용하고 있지 않다면 기존 이미지와 컨테이너에 접근할 수 없게 됩니다.

1. Docker Desktop에서 **Settings**로 이동합니다.
2. **General** 탭에서 **Use containerd for pulling and storing images**를 선택합니다.
3. **Beta features**로 이동하여 **Enable Wasm** 옵션을 선택합니다.
4. **Apply**를 선택하여 설정을 저장합니다.

Docker Desktop이 다음 런타임을 다운로드하고 설치합니다.

- `io.containerd.slight.v1`
- `io.containerd.spin.v2`
- `io.containerd.wasmedge.v1`
- `io.containerd.wasmtime.v1`
- `io.containerd.lunatic.v1`
- `io.containerd.wws.v1`
- `io.containerd.wasmer.v1`

## 사용 예

### `docker run`으로 Wasm 애플리케이션 실행하기

다음 `docker run` 명령은 시스템에서 Wasm 컨테이너를 시작합니다.

```console
$ docker run \
  --runtime=io.containerd.wasmedge.v1 \
  --platform=wasi/wasm \
  secondstate/rust-example-hello
```

이 명령을 실행한 후 [http://localhost:8080/](http://localhost:8080/)에 방문하면 이 예제 모듈의 "Hello world" 출력을 볼 수 있습니다.

오류 메시지가 표시되면 [문제 해결 섹션](#troubleshooting)에서 도움을 받으세요.

이 명령에 사용된 `--runtime` 및 `--platform` 플래그에 주목하세요.

- `--runtime=io.containerd.wasmedge.v1`: 표준 Linux 컨테이너 런타임 대신
    Wasm containerd shim을 사용하겠다고 Docker Engine에
    알립니다.
- `--platform=wasi/wasm`: 사용하려는 이미지의 아키텍처를 지정합니다. Wasm 아키텍처를
    활용하면 머신 아키텍처별로 별도의 이미지를 빌드할 필요가 없습니다. Wasm 런타임이
    Wasm 바이너리를 머신 명령어로 변환하는 마지막 단계를
    처리합니다.

### Docker Compose로 Wasm 애플리케이션 실행하기

다음 Docker Compose 파일을 사용하여 같은 애플리케이션을 실행할 수 있습니다.

```yaml
services:
  app:
    image: secondstate/rust-example-hello
    platform: wasi/wasm
    runtime: io.containerd.wasmedge.v1
```

일반적인 Docker Compose 명령을 사용하여 애플리케이션을 시작합니다.

```console
$ docker compose up
```

### Wasm으로 다중 서비스 애플리케이션 실행하기

네트워킹은 Linux 컨테이너에서 기대하는 것과 똑같이 작동하므로, 단일 애플리케이션 스택에서 Wasm 애플리케이션을 데이터베이스와 같은 다른 컨테이너화된 워크로드와 유연하게 결합할 수 있습니다.

다음 예제에서 Wasm 애플리케이션은 컨테이너에서 실행 중인 MariaDB 데이터베이스를 활용합니다.

1. 저장소를 클론합니다.

    ```console
    $ git clone https://github.com/second-state/microservice-rust-mysql.git
    Cloning into 'microservice-rust-mysql'...
    remote: Enumerating objects: 75, done.
    remote: Counting objects: 100% (75/75), done.
    remote: Compressing objects: 100% (42/42), done.
    remote: Total 75 (delta 29), reused 48 (delta 14), pack-reused 0
    Receiving objects: 100% (75/75), 19.09 KiB | 1.74 MiB/s, done.
    Resolving deltas: 100% (29/29), done.
    ```

2. 클론한 프로젝트로 이동하여 Docker Compose로 프로젝트를 시작합니다.

    ```console
    $ cd microservice-rust-mysql
    $ docker compose up
    [+] Running 0/1
    ⠿ server Warning                                                                                                  0.4s
    [+] Building 4.8s (13/15)
    ...
    microservice-rust-mysql-db-1      | 2022-10-19 19:54:45 0 [Note] mariadbd: ready for connections.
    microservice-rust-mysql-db-1      | Version: '10.9.3-MariaDB-1:10.9.3+maria~ubu2204'  socket: '/run/mysqld/mysqld.sock'  port: 3306  mariadb.org binary distribution
    ```

    다른 터미널 창에서 `docker image ls`를 실행하면 이미지 스토어에서 Wasm 이미지를 볼 수 있습니다.

    ```console
    $ docker image ls
    REPOSITORY   TAG       IMAGE ID       CREATED         SIZE
    server       latest    2c798ddecfa1   2 minutes ago   3MB
    ```

    이미지를 검사하면 이미지에 OS와 아키텍처의 조합인 `wasi/wasm` 플랫폼이 있음을 알 수 있습니다.

    ```console
    $ docker image inspect server | grep -A 3 "Architecture"
            "Architecture": "wasm",
            "Os": "wasi",
            "Size": 3001146,
            "VirtualSize": 3001146,
    ```

3. 브라우저에서 URL `http://localhost:8090`을 열고 샘플 주문을 몇 개 만듭니다. 이
    모든 작업은 Wasm 서버와 상호 작용합니다.

4. 모두 마쳤으면 애플리케이션을 실행한 터미널에서 `Ctrl+C`를 눌러 모든 것을
    정리합니다.

### Wasm 모듈 빌드 및 푸시하기

1. Wasm 애플리케이션을 빌드하는 Dockerfile을 만듭니다.

    정확한 방법은 사용하는 프로그래밍 언어에 따라 다릅니다.

2. `Dockerfile`의 별도 스테이지에서 모듈을 추출하고 이를 `ENTRYPOINT`로
    설정합니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM scratch
    COPY --from=build /build/hello_world.wasm /hello_world.wasm
    ENTRYPOINT [ "/hello_world.wasm" ]
    ```

3. `wasi/wasm` 아키텍처를 지정하여 이미지를 빌드하고 푸시합니다. Buildx를 사용하면
    단일 명령으로 쉽게 할 수 있습니다.

    ```console
    $ docker buildx build --platform wasi/wasm -t username/hello-world .
    ...
    => exporting to image                                                                             0.0s
    => => exporting layers                                                                            0.0s
    => => exporting manifest sha256:2ca02b5be86607511da8dc688234a5a00ab4d58294ab9f6beaba48ab3ba8de56  0.0s
    => => exporting config sha256:a45b465c3b6760a1a9fd2eda9112bc7e3169c9722bf9e77cf8c20b37295f954b    0.0s
    => => naming to docker.io/username/hello-world:latest                                            0.0s
    => => unpacking to docker.io/username/hello-world:latest                                         0.0s
    $ docker push username/hello-world
    ```

## 문제 해결

이 섹션에는 일반적인 문제를 해결하는 방법에 대한 안내가 있습니다.

### 알 수 없는 런타임이 지정됨

[containerd 이미지 스토어](containerd.md) 없이 Wasm 컨테이너를 실행하려고 하면 다음과 유사한 오류가 표시됩니다.

```text
docker: Error response from daemon: Unknown runtime specified io.containerd.wasmedge.v1.
```

Docker Desktop 설정에서 [containerd 기능을 켜고](containerd.md#switch-image-stores) 다시 시도하세요.

### shim 시작 실패: 런타임 경로를 확인하지 못함

Wasm 워크로드 실행을 지원하지 않는 이전 버전의 Docker Desktop을 사용하면 다음과 유사한 오류 메시지가 표시됩니다.

```text
docker: Error response from daemon: failed to start shim: failed to resolve runtime path: runtime "io.containerd.wasmedge.v1" binary not installed "containerd-shim-wasmedge-v1": file does not exist: unknown.
```

Docker Desktop을 최신 버전으로 업데이트하고 다시 시도하세요.

## 알려진 문제

- Docker Compose가 중단될 때 깨끗하게 종료되지 않을 수 있습니다. 해결 방법으로 `docker-compose` 프로세스에 SIGKILL을 보내(`killall -9 docker-compose`) 정리하세요.
- Docker Desktop을 통해 로그인한 후에도 Docker Hub로 푸시할 때 `server message: insufficient_scope: authorization failed`라는 오류가 발생할 수 있습니다. 해결 방법으로 CLI에서 `docker login`을 실행하세요.
