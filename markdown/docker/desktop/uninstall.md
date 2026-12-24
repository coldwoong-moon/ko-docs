<!-- 원문: https://docs.docker.com/desktop/uninstall/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 제거

!!! warning "Warning"

    Docker Desktop을 제거하면 해당 머신에 있는 Docker 컨테이너, 이미지, 볼륨 및 기타 Docker 관련 데이터가 삭제되고, 애플리케이션이 생성한 파일도 제거됩니다. 제거하기 전에 중요한 데이터를 보존하려면 [데이터 백업 및 복원](settings-and-maintenance/backup-and-restore.md) 절을 참고하세요.

=== "Windows"

    #### GUI에서 제거

    1. Windows **Start** 메뉴에서 **Settings** > **Apps** > **Apps & features**를 선택합니다.
    2. **Apps & features** 목록에서 **Docker Desktop**을 선택한 다음 **Uninstall**을 선택합니다.
    3. **Uninstall**을 선택하여 선택 사항을 확인합니다.

    #### CLI에서 제거

    1. 설치 프로그램을 찾습니다.

        ```console
        # all-user installation
        $ C:\Program Files\Docker\Docker\Docker Desktop Installer.exe

        # per-user installation (Beta)
        $ %LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop Installer.exe
        ```

    2. Docker Desktop을 제거합니다.
    - PowerShell에서 다음을 실행합니다.

        ```console
        $ Start-Process 'Docker Desktop Installer.exe' -Wait uninstall
        ```

    - 명령 프롬프트에서 다음을 실행합니다.

        ```console
        $ start /w "" "Docker Desktop Installer.exe" uninstall
        ```

    Docker Desktop을 제거한 후에도 일부 파일이 남아 있을 수 있으며, 이러한 파일은 수동으로 제거할 수 있습니다. 해당 파일은 다음과 같습니다.

    ```console
    C:\ProgramData\Docker
    C:\ProgramData\DockerDesktop
    C:\Program Files\Docker
    C:\Users\<your user name>\AppData\Local\Docker
    C:\Users\<your user name>\AppData\Roaming\Docker
    C:\Users\<your user name>\AppData\Roaming\Docker Desktop
    C:\Users\<your user name>\.docker
    ```

=== "Mac"

    #### 클래식 GUI에서 제거

    1. Docker Desktop을 엽니다.
    2. Docker Desktop Dashboard의 오른쪽 위에 있는 **Troubleshoot** 아이콘을 선택합니다.
    3. **Uninstall**을 선택합니다.
    4. 확인 메시지가 나타나면 **Uninstall**을 다시 선택하여 확인합니다.

    그런 다음 Docker 애플리케이션을 휴지통으로 옮기면 됩니다.

    #### CLI에서 제거

    다음을 실행합니다.

    ```console
    $ /Applications/Docker.app/Contents/MacOS/uninstall
    ```

    그런 다음 Docker 애플리케이션을 휴지통으로 옮기면 됩니다.

    !!! note "Note"

        제거 명령으로 Docker Desktop을 제거할 때 다음 오류가 발생할 수 있습니다.

        ```console
        $ /Applications/Docker.app/Contents/MacOS/uninstall
        Password:
        Uninstalling Docker Desktop...
        Error: unlinkat /Users/<USER_HOME>/Library/Containers/com.docker.docker/.com.apple.containermanagerd.metadata.plist: > operation not permitted
        ```

        operation not permitted 오류는 `.com.apple.containermanagerd.metadata.plist` 파일 또는 상위 디렉터리인 `/Users/<USER_HOME>/Library/Containers/com.docker.docker/`에 대해 보고됩니다. Docker Desktop은 정상적으로 제거된 것이므로 이 오류는 무시해도 됩니다.
        나중에 사용 중인 터미널 애플리케이션에 **Full Disk Access**를 허용하여(**System Settings** > **Privacy & Security** > **Full Disk Access**) `/Users/<USER_HOME>/Library/Containers/com.docker.docker/` 디렉터리를 제거할 수 있습니다.

    Docker Desktop을 제거한 후에도 일부 파일이 남아 있을 수 있으며, 다음과 같이 제거할 수 있습니다.

    ```console
    $ rm -rf ~/Library/Group\ Containers/group.com.docker
    $ rm -rf ~/.docker
    ```

=== "Ubuntu"

    Ubuntu용 Docker Desktop을 제거하려면 다음과 같이 합니다.

    1. Docker Desktop 애플리케이션을 제거합니다. 다음을 실행합니다.

        ```console
        $ sudo apt remove docker-desktop
        ```

        이 명령은 Docker Desktop 패키지 자체를 제거하지만 모든 파일이나 설정을 삭제하지는 않습니다.

    2. 남은 파일을 수동으로 제거합니다.

        ```console
        $ rm -r $HOME/.docker/desktop
        $ sudo rm /usr/local/bin/com.docker.cli
        $ sudo apt purge docker-desktop
        ```

        이 명령은 `$HOME/.docker/desktop`에 있는 구성 및 데이터 파일과 `/usr/local/bin/com.docker.cli`의 심볼릭 링크를 제거하고, 남아 있는 systemd 서비스 파일을 완전히 삭제합니다.

    3. Docker 구성 설정을 정리합니다. `$HOME/.docker/config.json`에서 `credsStore`와 `currentContext` 속성을 제거합니다.

        이 항목들은 자격 증명을 저장할 위치와 활성 컨텍스트를 Docker에 알려 줍니다. Docker Desktop을 제거한 후에도 남아 있으면 이후의 Docker 설정과 충돌할 수 있습니다.

=== "Debian"

    Debian용 Docker Desktop을 제거하려면 다음을 실행합니다.

    1. Docker Desktop 애플리케이션을 제거합니다.

        ```console
        $ sudo apt remove docker-desktop
        ```

        이 명령은 Docker Desktop 패키지 자체를 제거하지만 모든 파일이나 설정을 삭제하지는 않습니다.

    2. 남은 파일을 수동으로 제거합니다.

        ```console
        $ rm -r $HOME/.docker/desktop
        $ sudo rm /usr/local/bin/com.docker.cli
        $ sudo apt purge docker-desktop
        ```

        이 명령은 `$HOME/.docker/desktop`에 있는 구성 및 데이터 파일과 `/usr/local/bin/com.docker.cli`의 심볼릭 링크를 제거하고, 남아 있는 systemd 서비스 파일을 완전히 삭제합니다.

    3. Docker 구성 설정을 정리합니다. `$HOME/.docker/config.json`에서 `credsStore`와 `currentContext` 속성을 제거합니다.

        이 항목들은 자격 증명을 저장할 위치와 활성 컨텍스트를 Docker에 알려 줍니다. Docker Desktop을 제거한 후에도 남아 있으면 이후의 Docker 설정과 충돌할 수 있습니다.

=== "Fedora"

    Fedora용 Docker Desktop을 제거하려면 다음과 같이 합니다.

    1. Docker Desktop 애플리케이션을 제거합니다. 다음을 실행합니다.

        ```console
        $ sudo dnf remove docker-desktop
        ```

        이 명령은 Docker Desktop 패키지 자체를 제거하지만 모든 파일이나 설정을 삭제하지는 않습니다.

    2. 남은 파일을 수동으로 제거합니다.

        ```console
        $ rm -r $HOME/.docker/desktop
        $ sudo rm /usr/local/bin/com.docker.cli
        $ sudo dnf remove docker-desktop
        ```

        이 명령은 `$HOME/.docker/desktop`에 있는 구성 및 데이터 파일과 `/usr/local/bin/com.docker.cli`의 심볼릭 링크를 제거하고, 남아 있는 systemd 서비스 파일을 완전히 삭제합니다.

    3. Docker 구성 설정을 정리합니다. `$HOME/.docker/config.json`에서 `credsStore`와 `currentContext` 속성을 제거합니다.

        이 항목들은 자격 증명을 저장할 위치와 활성 컨텍스트를 Docker에 알려 줍니다. Docker Desktop을 제거한 후에도 남아 있으면 이후의 Docker 설정과 충돌할 수 있습니다.

=== "Arch"

    Arch용 Docker Desktop을 제거하려면 다음과 같이 합니다.

    1. Docker Desktop 애플리케이션을 제거합니다. 다음을 실행합니다.

        ```console
        $ sudo pacman -Rns docker-desktop
        ```

        이 명령은 Docker Desktop 패키지와 함께 구성 파일 및 다른 패키지에 필요하지 않은 의존성을 제거합니다.

    2. 남은 파일을 수동으로 제거합니다.

        ```console
        $ rm -r $HOME/.docker/desktop
        ```

        이 명령은 `$HOME/.docker/desktop`에 있는 구성 및 데이터 파일을 제거합니다.

    3. Docker 구성 설정을 정리합니다. `$HOME/.docker/config.json`에서 `credsStore`와 `currentContext` 속성을 제거합니다.

        이 항목들은 자격 증명을 저장할 위치와 활성 컨텍스트를 Docker에 알려 줍니다. Docker Desktop을 제거한 후에도 남아 있으면 이후의 Docker 설정과 충돌할 수 있습니다.
