<!-- 원문: https://docs.docker.com/ai/gordon/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

Gordon은 Docker 워크플로에서 작업을 수행하는 AI 기반 어시스턴트입니다. 환경을 분석하고, 해결책을 제안하고, 사용자의 허가를 받아 명령을 실행합니다.

## 문서 둘러보기

- [Docker Desktop](how-to/docker-desktop.md): Gordon을 사용하여 Docker Desktop에서 컨테이너를 다룹니다.
- [CLI](how-to/cli.md): 터미널에서 `docker ai`로 Gordon을 사용합니다.
- [권한](how-to/permissions.md): Gordon이 수행하는 작업의 승인을 구성합니다.
- [도구 구성](how-to/configure-tools.md): Gordon이 사용할 수 있는 도구를 구성합니다.
- [사용 사례](use-cases.md): Gordon과 함께 할 수 있는 Docker 작업을 살펴봅니다.
- [사용량 한도](usage-limits.md): Gordon의 요금제 한도를 알아봅니다.

## Gordon이 하는 일

Gordon은 다음과 같은 Docker 작업을 도와줍니다.

- Docker 개념과 명령을 설명합니다.
- Docker 문서와 웹 리소스에서 해결책을 검색합니다.
- 모범 사례에 따라 Dockerfile을 작성하고 수정합니다.
- 로그를 읽고 수정 방법을 제안하여 컨테이너 실패를 디버깅합니다.
- 컨테이너, 이미지, 볼륨, 네트워크를 관리합니다.

Gordon은 모든 작업을 실행하기 전에 먼저 제안합니다. 무엇을 할지는 사용자가 승인합니다.

## Gordon을 사용할 수 있는 곳

Gordon은 네 곳에서 사용할 수 있습니다.

- Docker Desktop 사이드바에서 Gordon 보기를 열어 승인을 거쳐 Docker 명령을 실행합니다. [Docker Desktop에서 Gordon 사용하기](how-to/docker-desktop.md)를 참고하세요.
- 터미널에서 `docker ai`를 실행하여 명령줄에서 전체 어시스턴트를 사용합니다. [CLI로 Gordon 사용하기](how-to/cli.md)를 참고하세요.
- [hub.docker.com](https://hub.docker.com)의 저장소 페이지에서 Gordon 아이콘을 선택하여 저장소의 이미지, 태그, 메타데이터에 관해 질문합니다. 작업을 수행하려면 Docker Desktop으로 넘깁니다.
- [docs.docker.com](https://docs.docker.com)의 페이지에서 Gordon 아이콘을 선택하여 Docker에 관해 질문합니다.

Gordon은 사용량 할당량 안에서 무료로 사용할 수 있습니다. Docker Desktop과 CLI에서의 사용은 Docker 계정의 [사용량 한도](usage-limits.md)에 포함됩니다. Docker Hub와 docs.docker.com의 Gordon은 Docker 계정이나 Docker Desktop 설치가 필요 없습니다. 별도의 공유 공개 사용량 한도가 있으며 사용자의 Docker 환경에 접근하지 않습니다.

Gordon에 대한 Settings Management 제어는 Docker Desktop과 CLI에 적용됩니다. Docker Hub나 Docker 문서의 Gordon은 비활성화하지 않습니다.

## 시작하기

### 사전 요구 사항

시작하기 전에 다음이 필요합니다.

- Docker Desktop 4.74 이상
- Docker 계정에 로그인

!!! note "Note"

    Gordon은 로그인한 Docker Personal, Pro, Team 사용자에게 기본적으로 활성화되어 있습니다. Docker Business 조직에 속한 계정의 경우 Docker Desktop과 CLI의 Gordon이 기본적으로 비활성화되어 있습니다. 사용하려면 두 단계가 필요합니다.

    1. Docker 지원팀에 연락하여 조직에 Gordon을 활성화해 달라고 요청합니다. 활성화가 완료되면 Docker가 알려 줍니다.
    2. 확인을 받으면 조직 관리자가 [Settings Management](../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 통해 Gordon을 켜야 합니다. **Enable Gordon**을 **Enabled** 또는 **Always enabled**로 설정합니다. 이 설정이 Docker Desktop 클라이언트에 적용되려면 Settings Management의 모든 사전 요구 사항이 충족되어야 합니다.

### 빠른 시작

=== "Docker Desktop"

    1. Docker Desktop을 엽니다.
    2. 사이드바에서 **Gordon**을 선택합니다.
    3. 프로젝트 디렉터리를 선택합니다.
    4. "실행 중인 컨테이너가 뭐야?"처럼 질문을 입력합니다.

        ![Docker Desktop에서 실행 중인 Gordon](../../../../docker/ai/gordon/images/gordon_gui.avif)

    5. Gordon이 제안한 작업을 검토하고 승인합니다.

=== "CLI"

    1. 터미널을 열고 다음을 실행합니다.

        ```console
        $ docker ai
        ```

        Gordon의 터미널 사용자 인터페이스(TUI)가 열립니다.

    2. "실행 중인 컨테이너가 뭐야?"처럼 질문을 입력하고 <kbd>Enter</kbd>를 누릅니다.

        ![터미널에서 실행 중인 Gordon](../../../../docker/ai/gordon/images/gordon_tui.avif)

    3. Gordon이 제안한 작업을 검토하고 `y`를 입력하여 승인합니다.

### 권한

기본적으로 Gordon은 작업을 실행하기 전에 승인을 요청합니다. 개별 작업을 승인하거나 현재 세션의 모든 작업을 허용할 수 있습니다.

![Gordon 권한 요청](../../../../docker/ai/gordon/images/gordon_permissions_prompt.avif)

권한은 세션마다 초기화됩니다. 기본 권한을 구성하거나 자동 승인 모드를 활성화하려면 [권한](how-to/permissions.md)을 참고하세요.

### 예시 사용해 보기

컨테이너 검사:

```console
$ docker ai "show me logs from my nginx container"
```

Dockerfile 검토:

```console
$ docker ai "review my Dockerfile for best practices"
```

이미지 관리:

```console
$ docker ai "list my local images and their sizes"
```
