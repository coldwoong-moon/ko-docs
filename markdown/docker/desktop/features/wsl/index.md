<!-- 원문: https://docs.docker.com/desktop/features/wsl/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows의 Docker Desktop WSL 2 백엔드

WSL(Windows Subsystem for Linux) 2는 Microsoft가 만든 완전한 Linux 커널로, 가상 머신을 관리하지 않고도 Linux 배포판을 실행할 수 있게 합니다. WSL 2에서 Docker Desktop을 실행하면 Linux 작업 공간을 활용할 수 있고 Linux와 Windows 빌드 스크립트를 모두 유지 관리하지 않아도 됩니다. 또한 WSL 2는 파일 시스템 공유 개선, 더 빠른 콜드 스타트 시간, 동적 리소스 할당을 제공합니다.

WSL 2는 동적 메모리 할당을 사용하므로 Docker Desktop은 실제로 필요한 CPU와 메모리만 요청합니다. 덕분에 시스템의 나머지 부분을 위한 리소스를 확보하면서도 멀티 스테이지 이미지 빌드와 같이 메모리를 많이 사용하는 작업을 최대 속도로 실행할 수 있습니다.

## 사전 요구 사항

Docker Desktop WSL 2 기능을 켜기 전에 다음을 확인하세요.

- 최소 WSL 버전 2.1.5가 있어야 하지만, [Docker Desktop이 예상대로 작동하지 않는 문제를 방지](best-practices.md)하려면 최신 버전의 WSL이 이상적입니다.
- Windows용 Docker Desktop의 [시스템 요구 사항](../../setup/install/windows-install.md#system-requirements)을 충족해야 합니다.
- Windows에 WSL 2 기능을 설치해야 합니다. 자세한 안내는 [Microsoft 문서](https://docs.microsoft.com/en-us/windows/wsl/install-win10)를 참고하세요.

!!! tip "Tip"

    WSL 1.3.10부터 사용할 수 있는 WSL [autoMemoryReclaim](https://learn.microsoft.com/en-us/windows/wsl/wsl-config#experimental-settings) 설정(실험적)을 활성화하는 것을 고려해 보세요.
    이 설정을 사용하면 Windows가 WSL 가상 머신에서 사용하지 않는 메모리를 회수할 수 있어, 컨테이너 이미지 빌드가 완료된 후 Linux 커널의 페이지 캐시가 많은 양의 RAM을 붙잡고 있는 것을 방지합니다. 그 결과 호스트의 다른 애플리케이션이 사용할 수 있는 메모리가 늘어납니다.

## Docker Desktop WSL 2 켜기

Docker Desktop을 설치하기 전에 WSL Linux 배포판 안에 직접 설치한 Docker Engine이나 Docker CLI의 모든 버전을 제거하세요. 둘 다 실행하면 충돌이 발생할 수 있습니다.

1. [Windows용 Docker Desktop을 설치합니다](../../setup/install/windows-install.md).
2. 설치 중에 Docker Desktop이 WSL 2를 켜라는 메시지를 표시할 수 있습니다. 화면에 표시된 정보를 읽고 WSL 2 기능을 켜서 계속 진행합니다.
3. **Windows Start** 메뉴에서 Docker Desktop을 시작합니다.
4. **Settings**로 이동합니다.
5. **General** 탭에서 **Use WSL 2 based engine**을 선택합니다.

    WSL 2를 지원하는 시스템에 Docker Desktop을 설치했다면 이 옵션은 기본적으로 켜져 있으며 설정이 표시되지 않습니다.

6. **Apply**를 선택합니다.

이제 WSL 2 엔진을 사용하여 모든 Windows 터미널에서 `docker` 명령을 사용할 수 있습니다.

!!! tip "Tip"

    기본적으로 Docker Desktop은 WSL 2 엔진의 데이터를 `C:\Users\[USERNAME]\AppData\Local\Docker\wsl`에 저장합니다.
    위치를 변경하려면 Docker Dashboard에서 `Settings -> Resources -> Advanced` 페이지로 이동하세요.
    이 설정과 다른 Windows 설정에 대한 자세한 내용은 [설정 변경하기](../../settings-and-maintenance/settings.md)를 참고하세요.

## WSL 2 배포판에서 Docker 활성화하기

WSL 2를 사용하면 여러 Linux 배포판을 하나의 공유 커널에서 나란히 실행할 수 있습니다. Docker Desktop은 특정 배포판이 설치되어 있을 것을 요구하지 않으며, 배포판이 없어도 Windows에서 `docker` 명령이 작동합니다. 하지만 배포판에 WSL 통합을 활성화하면 해당 배포판의 터미널에서 `docker` 명령에 직접 접근할 수 있어 Linux 네이티브 개발 워크플로에 유용합니다.

!!! note "Note"

    전체 WSL 통합은 Docker Desktop이 WSL 2 엔진을 사용할 때만 사용할 수 있습니다. Docker VMM에서는 WSL 2 배포판에서 Docker CLI만 사용할 수 있습니다. 자세한 내용은 [Docker VMM으로 WSL 배포판에서 Docker 사용하기](#use-docker-from-wsl-distributions-with-docker-vmm)를 참고하세요.

1. 배포판이 WSL 2 모드로 실행되는지 확인합니다. WSL은 배포판을 v1 또는 v2 모드로 실행할 수 있습니다.

    WSL 모드를 확인하려면 다음을 실행합니다.

    ```console
    $ wsl.exe -l -v
    ```

    Linux 배포판을 v2로 업그레이드하려면 다음을 실행합니다.

    ```console
    $ wsl.exe --set-version (distribution name) 2
    ```

    향후 설치에 v2를 기본 버전으로 설정하려면 다음을 실행합니다.

    ```console
    $ wsl.exe --set-default-version 2
    ```

2. Docker Desktop이 시작되면 **Settings** > **Resources** > **WSL Integration**으로 이동합니다.

    Docker-WSL 통합은 기본 WSL 배포판인 [Ubuntu](https://learn.microsoft.com/en-us/windows/wsl/install)에서 활성화됩니다. 기본 WSL 배포판을 변경하려면 다음을 실행합니다.

    ```console
    $ wsl.exe --set-default <distribution name>
    ```

    **Resources** 아래에 **WSL integrations**가 없다면 Docker가 Windows 컨테이너 모드일 수 있습니다. 작업 표시줄에서 Docker 메뉴를 선택한 다음 **Switch to Linux containers**를 선택하세요.

3. **Apply**를 선택합니다.

## Docker VMM으로 WSL 배포판에서 Docker 사용하기

Docker Desktop이 [Docker VMM](../vmm/index.md)을 사용할 때 WSL 2 배포판에서 Docker CLI를 사용할 수 있지만 전체 WSL 통합은 사용할 수 없습니다. `docker`와 `docker compose`는 별도의 설정 없이 작동하지만, 배포판에는 Docker 소켓이 없으며 Windows 드라이브에 저장된 파일만 바인드 마운트할 수 있습니다.

WSL 2 배포판에서 `docker` 및 `docker compose` 명령은 WSL interop을 통해 Docker Desktop과 함께 제공되는 Windows `docker.exe`를 실행합니다. Docker Desktop은 배포판에 아무것도 설치하지 않습니다.

### 요구 사항

- Docker Desktop이 Docker VMM을 사용해야 합니다.
- 배포판이 WSL 2 모드로 실행되어야 합니다. WSL 1 배포판은 지원되지 않습니다.
- WSL interop이 켜져 있고 배포판이 Windows `PATH`를 자체 `PATH`에 추가해야 합니다. WSL은 기본적으로 두 가지를 모두 수행합니다.

Docker Desktop을 설치할 때 WSL이 이미 실행 중이었다면, 배포판이 업데이트된 Windows `PATH`를 인식하도록 `wsl --shutdown`을 실행하세요.

### 바인드 마운트

배포판 내부의 경로를 사용하여 Windows 드라이브에 저장된 파일을 바인드 마운트할 수 있습니다. 예를 들어 `/mnt/c/projects/app`입니다. Docker Desktop은 이 경로를 Windows 경로인 `C:\projects\app`으로 변환합니다. `/etc/wsl.conf`의 `[automount]` 섹션에서 `root` 설정으로 Windows 드라이브의 마운트 위치를 변경한 경우에도 작동합니다. 디렉터리를 처음 바인드 마운트할 때 Docker Desktop이 공유할지 묻습니다.

`/home`이나 `/tmp` 아래의 경로처럼 배포판 안에 저장된 파일은 바인드 마운트할 수 없습니다. 시도하면 명령이 다음과 같은 오류로 실패합니다.

```text
Mount denied: /home/user/app is inside the WSL distro "Ubuntu". With Docker VMM, only files on Windows drives (for example under /mnt/c) can be bind-mounted from WSL.
```

바인드 마운트를 사용하려면 프로젝트를 Windows 드라이브에 보관하세요. 배포판 안의 디렉터리에서 이미지를 빌드할 수는 있지만, `docker.exe`가 WSL 파일 공유를 통해 빌드 컨텍스트를 읽습니다. 이 방식은 더 느리며 파일 권한이 Linux `docker` CLI에 보이는 것과 다를 수 있습니다.

### 제한 사항

- 배포판 안에는 Docker 소켓이 없습니다. Docker SDK, Testcontainers, VS Code Dev Containers처럼 Docker Engine API에 직접 연결하는 도구는 연결할 수 없습니다. 배포판에 설치한 Linux `docker` CLI도 연결할 수 없습니다.
- `kill`이나 `timeout`으로 `docker run`을 중지하면 CLI는 중지되지만 컨테이너는 계속 실행됩니다. 대신 `docker stop`을 사용하세요. `Ctrl+C`를 누르는 것은 평소처럼 작동합니다.
- Docker Desktop은 배포판의 다음 환경 변수를 `docker.exe`에 전달합니다: `DOCKER_CONTEXT`, `DOCKER_BUILDKIT`, `DOCKER_DEFAULT_PLATFORM`, `BUILDKIT_PROGRESS`, `COMPOSE_PROJECT_NAME`, `COMPOSE_PROFILES`. `DOCKER_HOST`, `DOCKER_CONFIG` 또는 TLS 변수는 전달하지 않으므로 `docker.exe`는 Windows의 Docker CLI 구성과 컨텍스트를 사용합니다.

## Docker Desktop의 WSL 2 보안

Docker Desktop의 WSL 2 통합은 WSL의 기존 보안 모델 안에서 작동하며 표준 WSL 동작을 넘어서는 보안 위험을 초래하지 않습니다.

Docker Desktop은 자체 `docker-desktop` WSL 배포판 안에서 실행되며, 임의의 두 WSL 배포판이 서로 격리되는 것과 같은 방식으로 다른 배포판과 격리됩니다. Docker Desktop과 다른 배포판 간의 상호 작용은 해당 배포판에 WSL 통합을 명시적으로 활성화한 경우에만 발생합니다. 이 기능을 사용하면 통합된 배포판에서 Docker CLI에 쉽게 접근할 수 있습니다.

WSL은 Windows와 Linux 환경 간의 상호 운용성을 돕도록 설계되었습니다. 그 파일 시스템은 Windows 호스트의 `\\wsl$`에서 접근할 수 있으므로, Windows 프로세스가 WSL 안의 파일을 읽고 수정할 수 있습니다. 이 동작은 Docker Desktop에만 해당하는 것이 아니라 WSL 자체의 핵심적인 측면입니다.

더 엄격한 격리가 필요한 환경에서는 다음과 같이 하세요.

- 공유 커널 모델을 완전히 피하려면 WSL 2 대신 Hyper-V 또는 [Docker VMM](../vmm/index.md)으로 Docker Desktop을 실행하세요.
- 백엔드와 관계없이 컨테이너 워크로드에 추가 보호 계층을 더하려면 [Enhanced Container Isolation](../../enterprise/hardened-desktop/enhanced-container-isolation/index.md)을 활성화하세요.

## 추가 자료

- [모범 사례 살펴보기](best-practices.md)
- [Docker와 WSL 2로 개발하는 방법 이해하기](use-wsl.md)
- [WSL 2의 GPU 지원 알아보기](../gpu.md)
- [WSL의 사용자 지정 커널](custom-kernels.md)
