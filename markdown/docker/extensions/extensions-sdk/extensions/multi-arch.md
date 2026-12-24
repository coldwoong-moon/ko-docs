<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/extensions/multi-arch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티 아키텍처 확장 빌드하기

확장이 최소한 다음 아키텍처를 지원하도록 하는 것을 적극 권장합니다.

- `linux/amd64`
- `linux/arm64`

Docker Desktop은 사용자의 시스템 아키텍처에 따라 확장 이미지를 가져옵니다. 확장이 사용자의 시스템 아키텍처와 일치하는 이미지를 제공하지 않으면 Docker Desktop은 확장을 설치할 수 없습니다. 그 결과 사용자는 Docker Desktop에서 확장을 실행할 수 없습니다.

## 여러 아키텍처용으로 빌드하고 푸시하기

`docker extension init` 명령으로 확장을 만들었다면 디렉터리 루트의 `Makefile`에 `push-extension`이라는 타깃이 포함되어 있습니다.

`make push-extension`을 실행하면 `linux/amd64`와 `linux/arm64` 플랫폼 모두에 대해 확장을 빌드하고 Docker Hub에 푸시할 수 있습니다.

예를 들면 다음과 같습니다.

```console
$ make push-extension
```

또는 빈 디렉터리에서 시작했다면 아래 명령을 사용해 여러 아키텍처용으로 확장을 빌드하세요.

```console
$ docker buildx build --push --platform=linux/amd64,linux/arm64 --tag=username/my-extension:0.0.1 .
```

그런 다음 [`docker buildx imagetools` 명령](../../../reference/cli/docker/buildx/imagetools/index.md)으로 이미지 매니페스트를 확인해 두 아키텍처 모두에서 이미지를 사용할 수 있는지 알아볼 수 있습니다.

```console
$ docker buildx imagetools inspect username/my-extension:0.0.1
Name:      docker.io/username/my-extension:0.0.1
MediaType: application/vnd.docker.distribution.manifest.list.v2+json
Digest:    sha256:f3b552e65508d9203b46db507bb121f1b644e53a22f851185d8e53d873417c48

Manifests:
  Name:      docker.io/username/my-extension:0.0.1@sha256:71d7ecf3cd12d9a99e73ef448bf63ae12751fe3a436a007cb0969f0dc4184c8c
  MediaType: application/vnd.docker.distribution.manifest.v2+json
  Platform:  linux/amd64

  Name:      docker.io/username/my-extension:0.0.1@sha256:5ba4ceea65579fdd1181dfa103cc437d8e19d87239683cf5040e633211387ccf
  MediaType: application/vnd.docker.distribution.manifest.v2+json
  Platform:  linux/arm64
```

!!! tip "Tip"

    이미지를 푸시하는 데 문제가 있으면 Docker Hub에 로그인되어 있는지 확인하세요. 로그인되어 있지 않다면 `docker login`을 실행해 인증하세요.

자세한 내용은 [멀티 플랫폼 이미지](../../../build/building/multi-platform.md) 페이지를 참고하세요.

## 멀티 아키텍처 바이너리 추가하기

확장에 호스트에 배포되는 바이너리가 포함되어 있다면, 여러 아키텍처용으로 확장을 빌드할 때 바이너리의 아키텍처도 올바른지 확인하는 것이 중요합니다.

현재 Docker는 `metadata.json` 파일에서 아키텍처별로 여러 바이너리를 명시적으로 지정하는 방법을 제공하지 않습니다. 하지만 확장의 `Dockerfile`에서 `TARGETARCH`에 따라 아키텍처별 바이너리를 추가할 수 있습니다.

다음 예제는 작업의 일부로 바이너리를 사용하는 확장을 보여 줍니다. 이 확장은 Mac용 Docker Desktop과 Windows용 Docker Desktop 모두에서 실행되어야 합니다.

`Dockerfile`에서 대상 아키텍처에 따라 바이너리를 다운로드합니다.

```Dockerfile
#syntax=docker/dockerfile:1.3-labs

FROM alpine AS dl
WORKDIR /tmp
RUN apk add --no-cache curl tar
ARG TARGETARCH
RUN <<EOT ash
    mkdir -p /out/darwin
    curl -fSsLo /out/darwin/kubectl "https://dl.k8s.io/release/$(curl -Ls https://dl.k8s.io/release/stable.txt)/bin/darwin/${TARGETARCH}/kubectl"
    chmod a+x /out/darwin/kubectl
EOT
RUN <<EOT ash
    if [ "amd64" = "$TARGETARCH" ]; then
        mkdir -p /out/windows
        curl -fSsLo /out/windows/kubectl.exe "https://dl.k8s.io/release/$(curl -Ls https://dl.k8s.io/release/stable.txt)/bin/windows/amd64/kubectl.exe"
    fi
EOT

FROM alpine
LABEL org.opencontainers.image.title="example-extension" \
    org.opencontainers.image.description="My Example Extension" \
    org.opencontainers.image.vendor="Docker Inc." \
    com.docker.desktop.extension.api.version=">= 0.3.3"

COPY --from=dl /out /
```

`metadata.json` 파일에서 플랫폼별로 모든 바이너리의 경로를 지정합니다.

```json
{
  "icon": "docker.svg",
  "ui": {
    "dashboard-tab": {
      "title": "Example Extension",
      "src": "index.html",
      "root": "ui"
    }
  },
  "host": {
    "binaries": [
      {
        "darwin": [
          {
            "path": "/darwin/kubectl"
          }
        ],
        "windows": [
          {
            "path": "/windows/kubectl.exe"
          }
        ]
      }
    ]
  }
}
```

그 결과 `TARGETARCH`의 값에 따라 다음과 같이 됩니다.

- `arm64`이면 가져온 `kubectl` 바이너리는 `arm64` 아키텍처에 해당하며, 최종 스테이지에서 `/darwin/kubectl`에 복사됩니다.
- `amd64`이면 `kubectl` 바이너리 두 개를 가져옵니다. 하나는 Darwin용이고 다른 하나는 Windows용입니다. 최종 스테이지에서 각각 `/darwin/kubectl`과 `/windows/kubectl.exe`에 복사됩니다.

!!! note "Note"

    Darwin용 바이너리의 대상 경로는 두 경우 모두 `darwin/kubectl`입니다. 다운로드되는 아키텍처별 바이너리만 달라집니다.

확장이 설치되면 확장 프레임워크는 확장 이미지에서 Darwin용은 `/darwin/kubectl`, Windows용은 `/windows/kubectl.exe`에 있는 바이너리를 사용자 호스트 파일 시스템의 특정 위치로 복사합니다.

## Windows 컨테이너를 실행하는 확장을 개발할 수 있나요?

Docker Extensions는 Windows, Mac, Linux용 Docker Desktop에서 지원되지만, 확장 프레임워크는 Linux 컨테이너만 지원합니다. 따라서 확장 이미지를 빌드할 때 OS로 `linux`를 대상으로 지정해야 합니다.
