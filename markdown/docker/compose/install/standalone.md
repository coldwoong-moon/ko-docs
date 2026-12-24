<!-- 원문: https://docs.docker.com/compose/install/standalone/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 독립 실행형 Docker Compose 설치하기(레거시)

!!! warning "Warning"

    이 설치 시나리오는 권장되지 않으며 하위 호환성을 위해서만 지원됩니다. 대신 [Docker Desktop](https://docs.docker.com/desktop/)이나 [Docker Compose 플러그인](linux.md)을 사용하세요. 이 옵션 가운데 어느 것도 사용할 수 없을 때만 독립 실행형 바이너리를 사용하세요.

이 페이지에서는 Linux나 Windows Server에서 명령줄로 독립 실행형 Docker Compose를 설치하는 방법을 안내합니다.

!!! warning "Warning"

    독립 실행형 Docker Compose는 현재 표준 문법인 `compose` 대신 `-compose` 문법을 사용합니다. 예를 들어 독립 실행형 Docker Compose를 사용할 때는 `docker compose up` 대신 `docker-compose up`을 입력해야 합니다. 하위 호환성을 위해서만 사용하세요.

## Linux에서

1. 독립 실행형 Docker Compose를 내려받아 설치하려면 다음을 실행합니다.

    ```console
    $ curl -SL https://github.com/docker/compose/releases/download/v5.6.0/docker-compose-linux-x86_64 -o /usr/local/bin/docker-compose
    ```

2. 설치 대상 경로의 독립 실행형 바이너리에 실행 권한을 적용합니다.

    ```console
    $ chmod +x /usr/local/bin/docker-compose
    ```

3. `docker-compose`로 Docker Compose 명령을 테스트하고 실행합니다.

!!! tip "Tip"

    설치한 뒤 `docker-compose` 명령이 실패하면 경로를 확인하세요. `/usr/bin`이나 경로에 있는 다른 디렉터리에 심볼릭 링크를 만들 수도 있습니다. 예를 들면 다음과 같습니다.

    ```console
    $ sudo ln -s /usr/local/bin/docker-compose /usr/bin/docker-compose
    ```

## Windows Server에서

[Microsoft Windows Server에서 Docker 데몬을 직접 실행](../../engine/install/binaries.md#install-server-and-client-binaries-on-windows)하고 있고 Docker Compose를 설치하려면 다음 안내를 따르세요.

1. PowerShell을 관리자로 실행합니다. 설치를 진행하려면 이 앱이 장치를 변경하도록 허용할지 묻는 메시지가 표시될 때 **Yes**를 선택합니다.

2. 선택 사항입니다. TLS1.2가 활성화되어 있는지 확인합니다. GitHub는 보안 연결에 TLS1.2를 요구합니다. 2016 같은 이전 버전의 Windows Server를 사용하거나 TLS1.2가 활성화되어 있지 않다고 의심되면 PowerShell에서 다음 명령을 실행합니다.

    ```powershell
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    ```

3. Docker Compose의 최신 릴리스(v5.6.0)를 내려받습니다. 다음 명령을 실행합니다.

    ```powershell
     Start-BitsTransfer -Source "https://github.com/docker/compose/releases/download/v5.6.0/docker-compose-windows-x86_64.exe" -Destination $Env:ProgramFiles\Docker\docker-compose.exe
    ```

    다른 버전의 Docker Compose를 설치하려면 `v5.6.0`을 사용하려는 Compose 버전으로 바꿉니다.

    !!! note "Note"

        Windows Server 2019에서는 `$Env:ProgramFiles\Docker`에 Compose 실행 파일을 추가할 수 있습니다. 이 디렉터리는 시스템 `PATH`에 등록되어 있으므로 다음 단계에서 추가 구성 없이 `docker-compose --version` 명령을 실행할 수 있습니다.

4. 설치를 테스트합니다.

    ```console
    $ docker-compose.exe version
    Docker Compose version v5.6.0
    ```

## 다음 단계

- [Compose의 동작 방식 이해하기](../intro/compose-application-model.md)
- [빠른 시작 가이드 따라 하기](../gettingstarted.md)
