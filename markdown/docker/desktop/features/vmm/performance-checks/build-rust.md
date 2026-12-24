<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/build-rust/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 빌드에서 Rust 컴파일 시간 측정하기

이 점검은 많은 Docker 빌드와 같은 방식으로 실제 컴파일을 실행합니다. 소스 트리를 이미지에 복사하고 `cargo build --release`를 실행합니다. 다른 빌드 점검과 달리 작업 대부분이 엔진의 가상 머신 안에서 소비되는 CPU 시간이므로, 결과는 엔진이 가진 코어의 수와 속도에 따라 달라집니다.

프로그램은 고정된 커밋의 `ripgrep`이며 고정된 Rust 이미지로 빌드합니다. 결과는 아무것도 캐시되지 않은 상태에서 머신에서 단일 `docker build` 명령을 실행하는 데 걸린 실제 경과 시간입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

!!! warning "Warning"

    3단계에서는 로컬 빌드 캐시 전체를 삭제하는 `docker buildx prune -a -f`를 실행합니다. 해당 캐시가 필요한 머신에서는 이 점검을 실행하지 마세요.

## 설정

```console
$ mkdir -p ~/perfcheck/rust-build && cd ~/perfcheck/rust-build

$ git init --bare -q ripgrep-mirror.git
$ git -C ripgrep-mirror.git remote add origin https://github.com/BurntSushi/ripgrep.git
$ git -C ripgrep-mirror.git fetch -q --depth=1 origin 4649aa9700619f94cf9c66876e9549d83420e16c
$ git -C ripgrep-mirror.git update-ref refs/heads/pinned FETCH_HEAD

$ docker pull rust:1.83-slim-bookworm
```

Rust 이미지를 미리 풀하면 시간을 측정하는 빌드에서 다운로드가 제외됩니다.

## 점검 실행하기

1. 새 체크아웃을 만듭니다. 이 단계는 시간을 측정하지 않습니다.

    ```console
    $ rm -rf fixture && mkdir fixture
    $ git clone -q --no-local --no-checkout ripgrep-mirror.git fixture/repo
    $ git -C fixture/repo checkout -q --detach 4649aa9700619f94cf9c66876e9549d83420e16c
    $ cd fixture/repo
    ```

2. 빌드 파일을 작성합니다. `# syntax=` 줄은 반드시 첫 번째 줄이어야 합니다.

    ```console
    $ cat > Dockerfile.rust <<'EOF'
    # syntax=docker/dockerfile:1
    FROM rust:1.83-slim-bookworm
    WORKDIR /src
    COPY . .
    RUN cargo build --release --locked
    EOF
    ```

3. 컴파일에서 재사용할 것이 없도록 빌드 캐시를 비웁니다. 이 단계는 시간을
    측정하지 않습니다.

    ```console
    $ docker buildx prune -a -f
    ```

4. 시간을 측정할 명령을 실행합니다.

    ```console
    $ time docker build --no-cache --pull=false \
      -f Dockerfile.rust -t perfcheck-rust-build:ripgrep .
    ```

    경과 시간을 기록합니다.

    캐시가 비어 있고 빌드가 `--no-cache`를 사용하므로, 빌드는 `# syntax=` 줄에 지정된 작은 헬퍼 이미지를 가져올 수 있습니다. 이 이미지를 미리 다운로드하지 마세요. 이는 처음부터 빌드하는 비용의 일부입니다.

5. 실행이 유효한지 확인합니다. 컴파일러가 프로그램을 생성했어야 합니다.

    ```console
    $ docker run --rm --entrypoint /src/target/release/rg perfcheck-rust-build:ripgrep --version
    ripgrep 14.1.1
    ```

6. 정리합니다.

    ```console
    $ cd ../..
    $ rm -rf fixture
    ```
