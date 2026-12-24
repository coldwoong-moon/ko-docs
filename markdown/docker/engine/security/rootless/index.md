<!-- 원문: https://docs.docker.com/engine/security/rootless/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 루트리스 모드

루트리스 모드를 사용하면 Docker 데몬과 컨테이너를 루트가 아닌 사용자로 실행해 데몬과 컨테이너 런타임의 잠재적 취약점을 완화할 수 있습니다.

루트리스 모드는 [전제 조건](#prerequisites)이 충족되는 한 Docker 데몬을 설치하는 동안에도 루트 권한이 필요하지 않습니다.

## 동작 방식

루트리스 모드는 사용자 네임스페이스 안에서 Docker 데몬과 컨테이너를 실행합니다. [`userns-remap` 모드](../userns-remap.md)와 비슷하지만, `userns-remap` 모드에서는 데몬 자체가 루트 권한으로 실행되는 반면 루트리스 모드에서는 데몬과 컨테이너가 모두 루트 권한 없이 실행됩니다.

두 모드는 컨테이너 UID와 GID를 호스트에 매핑하는 방식도 다릅니다. 자세한 내용은 [UID/GID 매핑](uid-gid-mapping.md)을 참고하세요.

루트리스 모드는 `SETUID` 비트나 파일 권한(capability)이 있는 바이너리를 사용하지 않습니다. 단, 사용자 네임스페이스에서 여러 UID/GID를 사용하는 데 필요한 `newuidmap`과 `newgidmap`은 예외입니다.

## 사전 요구 사항

- 호스트에 `newuidmap`과 `newgidmap`을 설치해야 합니다. 이 명령은 대부분의 배포판에서 `uidmap` 패키지가 제공합니다.

- `/etc/subuid`와 `/etc/subgid`에는 사용자를 위한 하위 UID/GID가 65,536개 이상 있어야 합니다. 다음 예에서 사용자 `testuser`에게는 65,536개의 하위 UID/GID(231072-296607)가 있습니다.

```console
$ id -u
1001
$ whoami
testuser
$ grep ^$(whoami): /etc/subuid
testuser:231072:65536
$ grep ^$(whoami): /etc/subgid
testuser:231072:65536
```

전제 조건이 충족되지 않으면 `dockerd-rootless-setuptool.sh install` 스크립트(다음 내용 참고)가 자동으로 도움말을 표시합니다.

## 설치

!!! note "Note"

    시스템 전체 Docker 데몬이 이미 실행 중이라면 비활성화하는 것을 고려하세요.

    ```console
    $ sudo systemctl disable --now docker.service docker.socket
    $ sudo rm /var/run/docker.sock
    ```

    `docker` 서비스와 소켓을 종료하지 않기로 했다면 다음 절에서 `--force` 매개변수를 사용해야 합니다. 알려진 문제는 없지만, 종료하고 비활성화하기 전까지는 여전히 루트 권한이 있는 Docker를 실행하고 있는 것입니다.

=== "With packages (RPM/DEB)"

    [RPM/DEB 패키지](../../install/index.md)로 Docker 20.10 이상을 설치했다면 `/usr/bin`에 `dockerd-rootless-setuptool.sh`가 있을 것입니다.

    데몬을 설정하려면 루트가 아닌 사용자로 `dockerd-rootless-setuptool.sh install`을 실행합니다.

    ```console
    $ dockerd-rootless-setuptool.sh install
    [INFO] Creating /home/testuser/.config/systemd/user/docker.service
    ...
    [INFO] Installed docker.service successfully.
    [INFO] To control docker.service, run: `systemctl --user (start|stop|restart) docker.service`
    [INFO] To run docker.service on system startup, run: `sudo loginctl enable-linger testuser`

    [INFO] Creating CLI context "rootless"
    Successfully created context "rootless"
    [INFO] Using CLI context "rootless"
    Current context is now "rootless"

    [INFO] Make sure the following environment variable(s) are set (or add them to ~/.bashrc):
    export PATH=/usr/bin:$PATH

    [INFO] Some applications may require the following environment variable too:
    export DOCKER_HOST=unix:///run/user/1000/docker.sock
    ```

    `dockerd-rootless-setuptool.sh`가 없으면 `docker-ce-rootless-extras` 패키지를 수동으로 설치해야 할 수 있습니다. 예를 들면 다음과 같습니다.

    ```console
    $ sudo apt-get install -y docker-ce-rootless-extras
    ```

=== "Without packages"

    `apt-get`과 `dnf` 같은 패키지 관리자를 실행할 권한이 없다면 [https://get.docker.com/rootless](https://get.docker.com/rootless)에서 제공하는 설치 스크립트 사용을 고려하세요. `s390x`용 정적 패키지는 제공되지 않으므로 `s390x`에서는 지원되지 않습니다.

    ```console
    $ curl -fsSL https://get.docker.com/rootless | sh
    ...
    [INFO] Creating /home/testuser/.config/systemd/user/docker.service
    ...
    [INFO] Installed docker.service successfully.
    [INFO] To control docker.service, run: `systemctl --user (start|stop|restart) docker.service`
    [INFO] To run docker.service on system startup, run: `sudo loginctl enable-linger testuser`

    [INFO] Creating CLI context "rootless"
    Successfully created context "rootless"
    [INFO] Using CLI context "rootless"
    Current context is now "rootless"

    [INFO] Make sure the following environment variable(s) are set (or add them to ~/.bashrc):
    export PATH=/home/testuser/bin:$PATH

    [INFO] Some applications may require the following environment variable too:
    export DOCKER_HOST=unix:///run/user/1000/docker.sock
    ```

    바이너리는 `~/bin`에 설치됩니다.

`docker info`를 실행해 `docker` 클라이언트가 루트리스 데몬에 연결되는지 확인합니다.

```console
$ docker info
Client: Docker Engine - Community
 Version:    28.3.3
 Context:    rootless
...
Server:
...
 Security Options:
  seccomp
   Profile: builtin
  rootless
  cgroupns
...
```

오류가 발생했다면 [문제 해결](troubleshoot.md)을 참고하세요.
