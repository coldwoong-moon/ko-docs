<!-- 원문: https://docs.docker.com/build/building/export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 바이너리 내보내기

Docker를 사용해 애플리케이션을 독립 실행형 바이너리로 빌드할 수 있다는 사실을 알고 있었나요? 애플리케이션을 Docker 이미지로 패키징해 배포하고 싶지 않을 때도 있습니다. Docker로 애플리케이션을 빌드하고 익스포터로 출력을 디스크에 저장하세요.

`docker build`의 기본 출력 형식은 컨테이너 이미지입니다. 이 이미지는 로컬 이미지 저장소에 자동으로 로드되며, 그 이미지로 컨테이너를 실행하거나 레지스트리로 푸시할 수 있습니다. 내부적으로는 `docker` 익스포터라고 하는 기본 익스포터를 사용합니다.

대신 빌드 결과를 파일로 내보내려면 `--output` 플래그(줄여서 `-o`)를 사용합니다. `--output` 플래그를 사용하면 빌드의 출력 형식을 바꿀 수 있습니다.

## 빌드에서 바이너리 내보내기

`docker build --output` 플래그에 파일 경로를 지정하면 Docker는 빌드가 끝날 때 빌드 컨테이너의 내용을 호스트 파일 시스템의 지정한 위치로 내보냅니다. 이때 `local` [익스포터](../exporters/local-tar.md)를 사용합니다.

이 방식의 장점은 Docker의 강력한 격리 기능과 빌드 기능을 사용해 독립 실행형 바이너리를 만들 수 있다는 것입니다. Go, Rust, 그 밖에 단일 바이너리로 컴파일할 수 있는 언어에 잘 맞습니다.

다음 예는 "Hello, World!"를 출력하는 간단한 Rust 프로그램을 만들고 바이너리를 호스트 파일 시스템으로 내보냅니다.

1. 이 예제를 위한 새 디렉터리를 만들고 그 디렉터리로 이동합니다.

    ```console
    $ mkdir hello-world-bin
    $ cd hello-world-bin
    ```

2. 다음 내용으로 Dockerfile을 만듭니다.

    ```Dockerfile
    # syntax=docker/dockerfile:1
    FROM rust:alpine AS build
    WORKDIR /src
    COPY <<EOT hello.rs
    fn main() {
        println!("Hello World!");
    }
    EOT
    RUN rustc -o /bin/hello hello.rs

    FROM scratch
    COPY --from=build /bin/hello /
    ENTRYPOINT ["/hello"]
    ```

    !!! tip "Tip"

        `COPY <<EOT` 문법은 [here-document](../../reference/dockerfile.md#here-documents)입니다. Dockerfile에 여러 줄 문자열을 쓸 수 있게 해 줍니다. 여기서는 Dockerfile 안에 간단한 Rust 프로그램을 인라인으로 만드는 데 사용합니다.

    이 Dockerfile은 다단계 빌드를 사용해 첫 번째 단계에서 프로그램을 컴파일하고, 두 번째 단계에서 바이너리를 scratch 이미지로 복사합니다. 최종 이미지는 바이너리만 들어 있는 최소 이미지입니다. 전체 운영 체제가 없어도 실행되는 프로그램을 위한 최소 빌드 아티팩트를 만드는 데 `scratch` 이미지를 이렇게 사용하는 것이 일반적입니다.

3. Dockerfile을 빌드하고 바이너리를 현재 작업 디렉터리로 내보냅니다.

    ```console
    $ docker build --output=. .
    ```

    이 명령은 Dockerfile을 빌드하고 바이너리를 현재 작업 디렉터리로 내보냅니다. 바이너리의 이름은 `hello`이며 현재 작업 디렉터리에 만들어집니다.

## 다중 플랫폼 빌드 내보내기

[다중 플랫폼 빌드](multi-platform.md)와 함께 `local` 익스포터를 사용해 바이너리를 내보냅니다. 이렇게 하면 사용하는 컴파일러가 대상 플랫폼을 지원하는 한, 어떤 아키텍처의 어떤 머신에서든 실행할 수 있는 바이너리 여러 개를 한 번에 컴파일할 수 있습니다.

[빌드에서 바이너리 내보내기](#export-binaries-from-a-build) 절의 예제 Dockerfile을 이어서 사용합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM rust:alpine AS build
WORKDIR /src
COPY <<EOT hello.rs
fn main() {
    println!("Hello World!");
}
EOT
RUN rustc -o /bin/hello hello.rs

FROM scratch
COPY --from=build /bin/hello /
ENTRYPOINT ["/hello"]
```

`docker build` 명령에 `--platform` 플래그를 사용하면 이 Rust 프로그램을 여러 플랫폼용으로 빌드할 수 있습니다. `--output` 플래그와 함께 사용하면 빌드가 각 대상의 바이너리를 지정한 디렉터리로 내보냅니다.

예를 들어 `linux/amd64`와 `linux/arm64` 둘 다를 위해 프로그램을 빌드하려면 다음과 같이 합니다.

```console
$ docker build --platform=linux/amd64,linux/arm64 --output=out .
$ tree out/
out/
├── linux_amd64
│   └── hello
└── linux_arm64
    └── hello

3 directories, 2 files
```

## 추가 정보

`local` 익스포터 외에 다른 익스포터도 있습니다. 사용 가능한 익스포터와 사용 방법에 대한 자세한 내용은 [익스포터](../exporters/index.md) 문서를 참고하세요.
