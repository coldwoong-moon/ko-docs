<!-- 원문: https://docs.docker.com/build/concepts/overview/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build 개요

Docker Build는 클라이언트-서버 아키텍처를 구현하며, 구성은 다음과 같습니다.

- 클라이언트: Buildx는 클라이언트이자 빌드를 실행하고 관리하기 위한 사용자 인터페이스입니다.
- 서버: BuildKit은 빌드 실행을 처리하는 서버, 즉 빌더입니다.

빌드를 호출하면 Buildx 클라이언트가 BuildKit 백엔드로 빌드 요청을 보냅니다. BuildKit은 빌드 지시어를 해석하고 빌드 단계를 실행합니다. 빌드 출력은 클라이언트로 돌려보내거나 Docker Hub 같은 레지스트리에 업로드합니다.

Buildx와 BuildKit은 모두 Docker Desktop과 Docker Engine에 기본으로 설치됩니다. `docker build` 명령을 호출하면 Buildx를 사용해, Docker에 함께 들어 있는 기본 BuildKit으로 빌드를 실행하는 것입니다.

## Buildx

Buildx는 빌드를 실행할 때 사용하는 CLI 도구입니다. `docker build` 명령은 Buildx를 감싼 래퍼입니다. `docker build`를 호출하면 Buildx가 빌드 옵션을 해석하고 BuildKit 백엔드로 빌드 요청을 보냅니다.

Buildx 클라이언트는 빌드 실행 외에도 많은 일을 할 수 있습니다. Buildx로 빌더라고 부르는 BuildKit 백엔드를 만들고 관리할 수도 있습니다. 레지스트리의 이미지를 관리하는 기능과 여러 빌드를 동시에 실행하는 기능도 지원합니다.

Docker Buildx는 Docker Desktop에 기본으로 설치됩니다. CLI 플러그인을 소스에서 빌드하거나 GitHub 저장소에서 바이너리를 받아 수동으로 설치할 수도 있습니다. 자세한 내용은 GitHub의 [Buildx README](https://github.com/docker/buildx#manual-download)를 참고하세요.

!!! note "Note"

    `docker build`는 내부적으로 Buildx를 호출하지만, 이 명령과 정식 명령인 `docker buildx build` 사이에는 미묘한 차이가 있습니다. 자세한 내용은 [`docker build`와 `docker buildx build`의 차이](../builders/index.md#difference-between-docker-build-and-docker-buildx-build)를 참고하세요.

## BuildKit

BuildKit은 빌드 워크로드를 실행하는 데몬 프로세스입니다.

빌드 실행은 `docker build` 명령을 호출하면서 시작됩니다. Buildx는 빌드 명령을 해석하고 BuildKit 백엔드로 빌드 요청을 보냅니다. 빌드 요청에는 다음이 포함됩니다.

- Dockerfile
- 빌드 인수
- 내보내기 옵션
- 캐싱 옵션

BuildKit은 빌드 지시어를 해석하고 빌드 단계를 실행합니다. BuildKit이 빌드를 실행하는 동안 Buildx는 빌드 상태를 모니터링하고 진행 상황을 터미널에 출력합니다.

빌드에 로컬 파일이나 빌드 시크릿처럼 클라이언트의 자원이 필요하면 BuildKit은 필요한 자원을 Buildx에 요청합니다.

이것은 이전 버전의 Docker에서 쓰던 레거시 빌더보다 BuildKit이 더 효율적인 점 가운데 하나입니다. BuildKit은 빌드에 필요한 자원만, 필요한 시점에 요청합니다. 이에 비해 레거시 빌더는 항상 로컬 파일 시스템의 복사본을 가져갑니다.

BuildKit이 Buildx에 요청할 수 있는 자원의 예는 다음과 같습니다.

- 로컬 파일 시스템 빌드 컨텍스트
- 빌드 시크릿
- SSH 소켓
- 레지스트리 인증 토큰

BuildKit에 대한 자세한 내용은 [BuildKit](../buildkit/index.md)을 참고하세요.
