<!-- 원문: https://docs.docker.com/build-cloud/setup/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build Cloud 설정

Docker Build Cloud를 사용하려면 먼저 로컬 환경에 빌더를 추가해야 합니다.

## 사전 요구 사항

Docker Build Cloud를 시작하려면 다음을 수행해야 합니다.

- Docker Desktop 버전 4.26.0 이상 또는 Buildx 버전 0.37.0 이상을 설치합니다.
- [Docker Build Cloud Dashboard](https://app.docker.com/build/)에서 클라우드 빌더를 생성합니다.

    - 빌더를 생성할 때 이름을 정합니다(예: `default`). 이 이름을 아래 CLI 단계에서 `BUILDER_NAME`으로 사용합니다.

### Docker Desktop 없이 Docker Build Cloud 사용하기

Buildx 버전 0.37.0 이상에는 [`cloud` 드라이버](../build/builders/drivers/cloud.md)가 포함되어 있습니다. Docker Desktop 없이 Docker Build Cloud를 사용하려면 설치된 버전을 확인하세요.

```console
$ docker buildx version
```

설치된 Docker CLI에 호환되는 Buildx 버전이 포함되어 있지 않으면 [Buildx를 Docker CLI 플러그인으로 설치](https://github.com/docker/buildx#manual-download)하세요.

## 단계

클라우드 빌더는 CLI에서 `docker buildx create` 명령을 사용하거나 Docker Desktop 설정 GUI를 사용하여 추가할 수 있습니다.

=== "CLI"

    1. Docker 계정에 로그인합니다.

        ```console
        $ docker login
        ```

    2. Buildx를 클라우드 빌더에 연결합니다.

        ```console
        $ docker buildx create --driver cloud <ORG>/<BUILDER_NAME>
        ```

        `<ORG>`를 Docker 조직의 Docker Hub 네임스페이스(개인 계정을 사용하는 경우 사용자 이름)로, `<BUILDER_NAME>`을 대시보드에서 빌더를 생성할 때 정한 이름으로 바꾸세요.

        이렇게 하면 `cloud-ORG-BUILDER_NAME`이라는 이름으로 클라우드 빌더의 로컬 엔드포인트가 등록됩니다.

        !!! note "Note"

            이 명령은 Buildx를 기존 Docker Build Cloud 빌더에 연결합니다. 새 클라우드 빌더를 생성하지는 않습니다. 새 빌더를 추가하려면 [Docker Build Cloud Dashboard](https://app.docker.com/build/)를 사용하세요.

        !!! note "Note"

            조직이 `acme`이고 빌더 이름을 `default`로 정했다면 다음을 사용합니다.

            ```console
            $ docker buildx create --driver cloud acme/default
            ```

=== "Docker Desktop"

    1. Docker Desktop의 **Sign in** 버튼을 사용하여 Docker 계정에 로그인합니다.

    2. Docker Desktop 설정을 열고 **Builders** 탭으로 이동합니다.

    3. **Available builders** 아래에서 **Connect to builder**를 선택합니다.

이 빌더는 `linux/amd64`와 `linux/arm64` 아키텍처를 네이티브로 지원합니다. 따라서 멀티 플랫폼 이미지를 네이티브로 빌드하는 고성능 빌드 클러스터를 사용할 수 있습니다.

## 방화벽 구성

방화벽 뒤에서 Docker Build Cloud를 사용하려면 방화벽이 다음 주소로 가는 트래픽을 허용하는지 확인하세요.

- 3.211.38.21
- <https://auth.docker.io>
- <https://build-cloud.docker.com>
- <https://hub.docker.com>

## 다음 단계

- Docker Build Cloud를 사용하는 방법의 예는 [Docker Build Cloud로 빌드하기](usage.md)를 참고하세요.
- CI 시스템에서 Docker Build Cloud를 사용하는 방법의 예는 [CI에서 Docker Build Cloud 사용하기](ci.md)를 참고하세요.
