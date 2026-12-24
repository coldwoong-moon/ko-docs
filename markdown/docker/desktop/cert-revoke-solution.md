<!-- 원문: https://docs.docker.com/desktop/cert-revoke-solution/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# macOS에서 최근 발생한 Docker Desktop 문제 해결하기

이 가이드는 Docker Desktop을 사용하는 일부 macOS 사용자에게 최근 발생한 문제를 해결하는 단계를 제공합니다. 이 문제로 인해 Docker Desktop이 시작되지 않을 수 있으며, 경우에 따라 부정확한 악성 코드 경고가 표시될 수도 있습니다. 이 사고에 대한 자세한 내용은 [블로그 게시물](https://www.docker.com/blog/incident-update-docker-desktop-for-mac/)을 참고하세요.

!!! note "Note"

    Docker Desktop 4.28 이하 버전은 이 문제의 영향을 받지 않습니다.

## 사용할 수 있는 해결 방법

상황에 따라 다음과 같은 몇 가지 방법을 사용할 수 있습니다.

### Docker Desktop 4.37.2 버전으로 업그레이드하기(권장)

권장하는 방법은 최신 Docker Desktop 버전인 4.37.2로 업그레이드하는 것입니다.

가능하면 앱에서 직접 업데이트하세요. 그럴 수 없고 악성 코드 팝업이 계속 표시된다면 다음 단계를 따르세요.

1. 제대로 시작되지 않는 Docker 프로세스를 종료합니다.

    ```console
    $ sudo launchctl bootout system/com.docker.vmnetd 2>/dev/null || true
    $ sudo launchctl bootout system/com.docker.socket 2>/dev/null || true

    $ sudo rm /Library/PrivilegedHelperTools/com.docker.vmnetd || true
    $ sudo rm /Library/PrivilegedHelperTools/com.docker.socket || true

    $ ps aux | grep -i docker | awk '{print $2}' | sudo xargs kill -9 2>/dev/null
    ```

2. 악성 코드 팝업이 완전히 닫혔는지 확인합니다.

3. [4.37.2 버전을 다운로드하여 설치합니다](https://docs.docker.com/desktop/release-notes/#4372).

4. Docker Desktop을 실행합니다. 5~10초 후에 권한을 요청하는 팝업 메시지가 표시됩니다.

5. 암호를 입력합니다.

이제 Docker Desktop Dashboard가 표시됩니다.

!!! tip "Tip"

    이 단계를 완료한 후에도 악성 코드 팝업이 계속 표시되고 Docker가 휴지통에 있다면, 휴지통을 비우고 단계를 다시 실행해 보세요.

### 4.32~4.36 버전을 사용하는 경우 패치 설치하기

최신 버전으로 업그레이드할 수 없고 악성 코드 팝업이 표시된다면 다음 단계를 따르세요.

1. 제대로 시작되지 않는 Docker 프로세스를 종료합니다.

    ```console
    $ sudo launchctl bootout system/com.docker.vmnetd 2>/dev/null || true
    $ sudo launchctl bootout system/com.docker.socket 2>/dev/null || true

    $ sudo rm /Library/PrivilegedHelperTools/com.docker.vmnetd || true
    $ sudo rm /Library/PrivilegedHelperTools/com.docker.socket || true

    $ ps aux | grep docker | awk '{print $2}' | sudo xargs kill -9 2>/dev/null
    ```

2. 악성 코드 팝업이 완전히 닫혔는지 확인합니다.

3. 현재 기본 버전과 일치하는 [패치된 설치 프로그램을 다운로드하여 설치합니다](https://docs.docker.com/desktop/release-notes/). 예를 들어 4.36.0 버전을 사용한다면 4.36.1을 설치합니다.

4. Docker Desktop을 실행합니다. 5~10초 후에 권한을 요청하는 팝업 메시지가 표시됩니다.

5. 암호를 입력합니다.

이제 Docker Desktop Dashboard가 표시됩니다.

!!! tip "Tip"

    이 단계를 완료한 후에도 악성 코드 팝업이 계속 표시되고 Docker가 휴지통에 있다면, 휴지통을 비우고 단계를 다시 실행해 보세요.

## MDM 스크립트

IT 관리자이고 개발자에게 악성 코드 팝업이 표시되는 경우 다음을 수행하세요.

1. 개발자가 다시 서명된 Docker Desktop 4.32 이상 버전을 사용하는지 확인합니다.
2. 다음 스크립트를 실행합니다.

    ```console
    #!/bin/bash

    # Stop the docker services
    echo "Stopping Docker..."
    sudo pkill -i docker

    # Stop the vmnetd service
    echo "Stopping com.docker.vmnetd service..."
    sudo launchctl bootout system /Library/LaunchDaemons/com.docker.vmnetd.plist

    # Stop the socket service
    echo "Stopping com.docker.socket service..."
    sudo launchctl bootout system /Library/LaunchDaemons/com.docker.socket.plist

    # Remove vmnetd binary
    echo "Removing com.docker.vmnetd binary..."
    sudo rm -f /Library/PrivilegedHelperTools/com.docker.vmnetd

    # Remove socket binary
    echo "Removing com.docker.socket binary..."
    sudo rm -f /Library/PrivilegedHelperTools/com.docker.socket

    # Install new binaries
    echo "Install new binaries..."
    sudo cp /Applications/Docker.app/Contents/Library/LaunchServices/com.docker.vmnetd /Library/PrivilegedHelperTools/
    sudo cp /Applications/Docker.app/Contents/MacOS/com.docker.socket /Library/PrivilegedHelperTools/
    ```

## Homebrew cask

Homebrew cask를 사용하여 Docker Desktop을 설치했다면, 완전히 다시 설치하여 문제를 해결하는 방법을 권장합니다.

Docker Desktop을 다시 설치하려면 터미널에서 다음 명령을 실행합니다.

```console
$ brew update
$ brew reinstall --cask docker
```

이 명령은 Homebrew를 업데이트하고 Docker Desktop을 완전히 다시 설치하여, 수정 사항이 적용된 최신 버전을 사용할 수 있게 합니다.
