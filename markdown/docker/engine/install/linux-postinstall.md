<!-- 원문: https://docs.docker.com/engine/install/linux-postinstall/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine의 Linux 설치 후 단계

이 선택적 설치 후 절차는 Docker와 더 잘 동작하도록 Linux 호스트 머신을 구성하는 방법을 설명합니다.

## root가 아닌 사용자로 Docker 관리하기

Docker 데몬은 TCP 포트가 아니라 Unix 소켓에 바인딩합니다. 기본적으로 `root` 사용자가 Unix 소켓을 소유하며, 다른 사용자는 `sudo`를 사용해야만 접근할 수 있습니다. Docker 데몬은 항상 `root` 사용자로 실행됩니다.

Docker 데몬은 시작할 때 `docker` 그룹의 구성원이 접근할 수 있는 Unix 소켓을 만듭니다. 일부 Linux 배포판에서는 패키지 관리자로 Docker Engine을 설치할 때 시스템이 이 그룹을 자동으로 만듭니다. 이 경우 그룹을 수동으로 만들 필요가 없습니다.

Docker 데몬이 `root`로 실행되는 동안 `sudo` 없이 `docker` 명령을 실행하는 방법은 두 가지입니다.

- 로그인 세션 전체에서 접근하려면 [`docker` 그룹에 사용자를 추가](#add-your-user-to-the-docker-group)합니다.
- 비밀번호로 보호되는 Docker 사용 가능 셸에 들어가 [필요할 때 `docker` 그룹에 접근](#access-the-docker-group-on-demand)합니다.

!!! warning "Warning"

    `docker` 그룹은 사용자에게 루트 수준의 권한을 부여합니다. 이것이 시스템의 보안에 어떤 영향을 주는지에 대한 자세한 내용은 [Docker 데몬 공격 표면](../security/index.md#docker-daemon-attack-surface)을 참고하세요.

!!! note "Note"

    루트 권한 없이 Docker를 실행하려면 [root가 아닌 사용자로 Docker 데몬 실행하기(루트리스 모드)](../security/rootless/index.md)를 참고하세요.

### `docker` 그룹에 사용자 추가하기

`docker` 그룹을 만들고 사용자를 추가하려면 다음과 같이 합니다.

1. `docker` 그룹을 만듭니다.

    ```console
    $ sudo groupadd docker
    ```

2. `docker` 그룹에 사용자를 추가합니다.

    ```console
    $ sudo usermod -aG docker $USER
    ```

3. 로그아웃했다가 다시 로그인해 그룹 멤버십이 다시 평가되게 합니다.

    > 가상 머신에서 Linux를 실행한다면 변경 사항을 적용하기 위해 가상 머신을 다시 시작해야 할 수 있습니다.

    다음 명령을 실행해 그룹 변경 사항을 활성화할 수도 있습니다.

    ```console
    $ newgrp docker
    ```

4. `sudo` 없이 `docker` 명령을 실행할 수 있는지 확인합니다.

    ```console
    $ docker run hello-world
    ```

    이 명령은 테스트 이미지를 내려받아 컨테이너에서 실행합니다. 컨테이너가 실행되면 메시지를 출력하고 종료합니다.

    `docker` 그룹에 사용자를 추가하기 전에 `sudo`로 Docker CLI 명령을 실행했다면 다음 오류가 표시될 수 있습니다.

    ```text
    WARNING: Error loading config file: /home/user/.docker/config.json -
    stat /home/user/.docker/config.json: permission denied
    ```

    이 오류는 앞서 `sudo` 명령을 사용했기 때문에 `~/.docker/` 디렉터리의 권한 설정이 잘못되었음을 나타냅니다.

    이 문제를 해결하려면 `~/.docker/` 디렉터리를 제거하거나(자동으로 다시 만들어지지만 사용자 지정 설정은 사라집니다) 다음 명령으로 소유권과 권한을 바꾸세요.

    ```console
    $ sudo chown "$USER":"$USER" /home/"$USER"/.docker -R
    $ sudo chmod g+rwx "$HOME/.docker" -R
    ```

### 필요할 때 `docker` 그룹에 접근하기

그룹 비밀번호는 오래된 Unix 접근 제어 메커니즘이지만, 단일 사용자 워크스테이션에서 Docker 접근을 제한하는 데 유용할 수 있습니다. `sudo`처럼 이 방법은 권한이 있는 접근 전에 명시적인 비밀번호 단계를 추가합니다. `sudo docker`를 실행하는 것과 달리 `newgrp`는 Docker CLI를 사용자 ID로 계속 실행하고 셸의 기본 그룹을 통해 접근 권한을 부여하므로, CLI가 `root`로 구성에 접근하지 않습니다.

`docker` 그룹의 영구 구성원이 되면 로그인 세션의 모든 프로세스가 Docker 소켓에 접근할 수 있습니다. Docker 사용 가능 셸과 그 하위 프로세스는 Docker 소켓에 대한 접근 권한을 상속합니다. 이 방법은 로그인 세션의 다른 곳에서 실행되는 애플리케이션이 상시로 가지는 접근을 줄입니다. 이런 접근을 구성하려면 사용자를 그룹에 넣지 않고, 그룹 비밀번호를 설정하고, `newgrp`를 사용해 Docker 사용 가능 셸을 시작합니다.

!!! warning "Warning"

    그룹 비밀번호는 Docker 소켓에 대한 상시 접근을 줄이지만, 접근이 승인된 뒤 부여되는 루트 수준의 권한을 줄이지는 않습니다. 그룹 비밀번호는 공유 비밀이기도 하므로 사용자별 책임 추적을 제공하지 않습니다. 이 방법은 사용자로 실행되는 악성 코드에 대한 보안 경계가 아닙니다. 그런 코드는 나중에 Docker 사용 가능 셸에서 사용하는, 사용자가 쓸 수 있는 셸 구성, 명령, 스크립트를 수정해 인증한 뒤에 Docker 접근 권한을 얻을 수 있습니다. 신뢰할 수 없는 코드를 가두거나 침해된 로그인 세션을 보호하는 데 그룹 비밀번호에 의존하지 마세요. 이 구성은 단일 사용자 워크스테이션에 가장 적합합니다. 더 강한 격리가 필요하면 [루트리스 모드](../security/rootless/index.md)를 사용하거나 가상 머신에서 Docker를 실행하세요.

이 절차에는 `gpasswd`와 `newgrp`가 필요합니다. 이 명령들의 패키지 이름은 Linux 배포판에 따라 다릅니다. 두 명령을 모두 사용할 수 있는지 확인합니다.

```console
$ command -v gpasswd newgrp
/usr/bin/gpasswd
/usr/bin/newgrp
```

Docker 접근에 비밀번호를 요구하려면 다음과 같이 합니다.

1. `docker` 그룹이 없으면 만듭니다.

    ```console
    $ sudo groupadd --force docker
    ```

    `--force` 옵션을 사용하면 그룹이 이미 있어도 명령이 성공합니다.

2. 사용자가 `docker` 그룹의 구성원이면 멤버십을 제거합니다.

    ```console
    $ sudo gpasswd --delete "$USER" docker
    ```

    데스크톱이나 SSH 세션에서 완전히 로그아웃한 다음 다시 로그인하세요. 그룹 멤버십은 기존 프로세스의 자격 증명에 남아 있으므로 새 터미널을 여는 것만으로는 충분하지 않습니다.

    계속하기 전에 그룹 목록에 `docker`가 없는지 확인합니다.

    ```console
    $ id -nG
    user wheel
    ```

    그룹 목록은 시스템마다 다르지만 `docker`가 포함되어서는 안 됩니다.

3. `docker` 그룹에 전용 비밀번호를 설정합니다.

    ```console
    $ sudo gpasswd docker
    Changing the password for group docker
    New Password:
    Re-enter new password:
    ```

    사용자를 그룹에 다시 추가하지 마세요. 그룹 구성원으로 구성된 사용자는 그룹 비밀번호를 입력하지 않고 `newgrp`를 사용할 수 있습니다.

4. `docker`를 기본 그룹으로 하는 하위 셸을 시작합니다.

    ```console
    $ newgrp docker
    Password:
    ```

    셸이 여전히 사용자 ID를 사용하고 `docker`가 기본 그룹인지 확인한 다음 Docker 접근을 테스트합니다.

    ```console
    $ id -un
    user
    $ id -gn
    docker
    $ docker run --rm hello-world
    ```

    이 셸에서 시작한 명령과 애플리케이션은 Docker 소켓에 대한 접근 권한을 상속합니다. 셸 밖에서 이미 실행 중이던 애플리케이션은 접근 권한을 얻지 못합니다.

    !!! caution "Caution"

        이 셸에서 만든 파일과 디렉터리는 보통 그룹 소유자가 `docker`입니다. 이 셸은 Docker 관련 명령에만 사용하거나, 만든 파일의 그룹 소유권을 확인하세요.

5. 작업이 끝나면 Docker 사용 가능 셸을 종료합니다.

    ```console
    $ exit
    ```

    원래 셸의 그룹 목록에 `docker`가 더 이상 없는지 확인합니다.

    ```console
    $ id -nG
    user wheel
    ```

!!! caution "Caution"

    셸을 종료해도 셸 안에서 시작한 백그라운드 프로세스, 분리된 프로세스, 데몬화된 프로세스의 접근 권한은 취소되지 않습니다. 이런 프로세스는 종료될 때까지 `docker` 그룹을 유지합니다.

그룹 비밀번호를 바꾸려면 `sudo gpasswd docker`를 다시 실행합니다.

#### 비밀번호 기반 진입 비활성화하기

공유 비밀번호 사용을 중단하고 구성된 그룹 멤버십을 요구하려면 다음을 실행합니다.

```console
$ sudo gpasswd --restrict docker
```

이렇게 하면 비밀번호로 제한하는 설정이 되돌려집니다. 이후에는 `docker` 그룹의 구성원으로 구성된 사용자만 그룹에 들어갈 수 있습니다. 이 변경은 새로운 인증 시도에 영향을 줍니다. 기존 Docker 사용 가능 셸이나 그 하위 프로세스를 종료하지는 않습니다.

`gpasswd`는 로컬 `/etc/group` 파일과 `/etc/gshadow` 파일을 관리합니다. LDAP, NIS, 그 밖의 ID 서비스를 사용하는 시스템에서는 해당 서비스의 그룹 관리 메커니즘이 필요합니다.

## systemd로 부팅 시 Docker가 시작되도록 구성하기

많은 최신 Linux 배포판은 [systemd](https://systemd.io/)를 사용해 시스템이 부팅될 때 시작할 서비스를 관리합니다. Debian과 Ubuntu에서는 Docker 서비스가 기본적으로 부팅 시 시작됩니다. systemd를 사용하는 다른 Linux 배포판에서 부팅 시 Docker와 containerd를 자동으로 시작하려면 다음 명령을 실행합니다.

```console
$ sudo systemctl enable docker.service
$ sudo systemctl enable containerd.service
```

이 동작을 중지하려면 대신 `disable`을 사용합니다.

```console
$ sudo systemctl disable docker.service
$ sudo systemctl disable containerd.service
```

systemd 유닛 파일을 사용하면 HTTP 프록시를 추가하거나 Docker 런타임 파일에 다른 디렉터리나 파티션을 설정하는 등 시작할 때 Docker 서비스를 사용자 지정해 구성할 수 있습니다. 예는 [프록시를 사용하도록 데몬 구성하기](../daemon/proxy.md#systemd-unit-file)를 참고하세요.

## 기본 로깅 드라이버 구성하기

Docker는 호스트에서 실행 중인 모든 컨테이너의 로그 데이터를 수집하고 보기 위한 [로깅 드라이버](../logging/index.md)를 제공합니다. 기본 로깅 드라이버 `json-file`은 로그 데이터를 호스트 파일 시스템의 JSON 형식 파일에 씁니다. 시간이 지나면 이 로그 파일이 커져 디스크 자원이 고갈될 수 있습니다.

로그 데이터가 디스크를 지나치게 사용하는 문제를 피하려면 다음 옵션 가운데 하나를 고려하세요.

- `json-file` 로깅 드라이버에서 [로그 회전](../logging/drivers/json-file.md)을 켜도록 구성합니다.
- 기본적으로 로그 회전을 수행하는 ["local" 로깅 드라이버](../logging/drivers/local.md) 같은 [대체 로깅 드라이버](../logging/configure.md#configure-the-default-logging-driver)를 사용합니다.
- 원격 로깅 수집기로 로그를 보내는 로깅 드라이버를 사용합니다.

## 다음 단계

- 이미지를 빌드하고 컨테이너화된 애플리케이션으로 실행하는 방법을 알아보려면 [Docker 시작하기](https://docs.docker.com/learn/paths/get-started-with-docker-containers/)를 살펴보세요.
