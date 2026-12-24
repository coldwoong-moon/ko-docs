<!-- 원문: https://docs.docker.com/engine/daemon/remote-access/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 데몬의 원격 접근 구성하기

기본적으로 Docker 데몬은 로컬 클라이언트의 요청을 받아들이기 위해 Unix 소켓에서 연결을 수신 대기합니다. Unix 소켓뿐 아니라 IP 주소와 포트에서도 수신 대기하도록 구성해 Docker가 원격 클라이언트의 요청을 받아들이게 할 수 있습니다.

!!! warning "Warning"

    원격 클라이언트의 연결을 받아들이도록 Docker를 구성하면 호스트에 대한 무단 접근과 다른 공격에 취약해질 수 있습니다.

    Docker를 네트워크에 여는 것이 보안에 미치는 영향을 이해하는 것이 매우 중요합니다. 연결을 보호하기 위한 조치를 하지 않으면 루트가 아닌 원격 사용자가 호스트에 대한 루트 접근 권한을 얻을 수 있습니다.

    TLS 없는 원격 접근은 **권장하지 않으며**, 향후 릴리스에서는 명시적으로 옵트인해야 합니다. TLS 인증서를 사용해 이 연결을 보호하는 방법에 대한 자세한 내용은 [Docker 데몬 소켓 보호하기](../security/protect-access.md)를 참고하세요.

## 원격 접근 활성화하기

systemd를 사용하는 Linux 배포판에서는 `docker.service` systemd 유닛 파일을 사용해 데몬에 대한 원격 접근을 활성화할 수 있습니다. 또는 배포판이 systemd를 사용하지 않으면 `daemon.json` 파일을 사용할 수 있습니다.

systemd 유닛 파일과 `daemon.json` 파일을 모두 사용해 Docker가 연결을 수신 대기하도록 구성하면 충돌이 발생해 Docker가 시작되지 않습니다.

### systemd 유닛 파일로 원격 접근 구성하기

1. `sudo systemctl edit docker.service` 명령을 사용해 텍스트 편집기에서 `docker.service`의 재정의 파일을 엽니다.

2. 자신의 값으로 바꿔 다음 줄을 추가하거나 수정합니다.

    ```systemd
    [Service]
    ExecStart=
    ExecStart=/usr/bin/dockerd -H fd:// -H tcp://127.0.0.1:2375
    ```

3. 파일을 저장합니다.

4. `systemctl` 구성을 다시 로드합니다.

    ```console
    $ sudo systemctl daemon-reload
    ```

5. Docker를 다시 시작합니다.

    ```console
    $ sudo systemctl restart docker.service
    ```

6. 변경 사항이 적용되었는지 확인합니다.

    ```console
    $ sudo netstat -lntp | grep dockerd
    tcp        0      0 127.0.0.1:2375          0.0.0.0:*               LISTEN      3758/dockerd
    ```

### `daemon.json`으로 원격 접근 구성하기

!!! important "Important"

    Docker Desktop for Windows나 Docker Desktop for Mac에서는 `daemon.json`에 `hosts`를 설정하는 것이 지원되지 않습니다.

1. Unix 소켓과 IP 주소에 연결하도록 `/etc/docker/daemon.json`에서 `hosts` 배열을 다음과 같이 설정합니다.

    ```json
    {
      "hosts": ["unix:///var/run/docker.sock", "tcp://127.0.0.1:2375"]
    }
    ```

2. Docker를 다시 시작합니다.

3. 변경 사항이 적용되었는지 확인합니다.

    ```console
    $ sudo netstat -lntp | grep dockerd
    tcp        0      0 127.0.0.1:2375          0.0.0.0:*               LISTEN      3758/dockerd
    ```

### 방화벽을 통한 원격 API 접근 허용하기

Docker를 실행하는 호스트에서 방화벽을 실행하고 다른 원격 호스트에서 Docker Remote API에 접근하려면, Docker 포트로 들어오는 연결을 허용하도록 방화벽을 구성해야 합니다. TLS로 암호화된 전송을 사용한다면 기본 포트는 `2376`이고, 그렇지 않으면 `2375`입니다.

일반적인 방화벽 데몬 두 가지는 다음과 같습니다.

- [Uncomplicated Firewall(ufw)](https://help.ubuntu.com/community/UFW): Ubuntu 시스템에서 자주 사용됩니다.
- [firewalld](https://firewalld.org): RPM 기반 시스템에서 자주 사용됩니다.

사용하는 OS와 방화벽의 문서를 참고하세요. 다음 정보가 시작하는 데 도움이 될 수 있습니다. 이 안내에서 사용하는 설정은 허용 범위가 넓으므로 시스템을 더 엄격하게 잠그는 다른 구성을 사용하는 것이 좋을 수 있습니다.

- ufw의 경우 구성에서 `DEFAULT_FORWARD_POLICY="ACCEPT"`를 설정합니다.

- firewalld의 경우 정책에 다음과 비슷한 규칙을 추가합니다. 하나는 들어오는 요청용이고 하나는 나가는 요청용입니다.

    ```xml
    <direct>
      [ <rule ipv="ipv6" table="filter" chain="FORWARD_direct" priority="0"> -i zt0 -j ACCEPT </rule> ]
      [ <rule ipv="ipv6" table="filter" chain="FORWARD_direct" priority="0"> -o zt0 -j ACCEPT </rule> ]
    </direct>
    ```

    인터페이스 이름과 체인 이름이 올바른지 확인하세요.

## 추가 정보

데몬 원격 접근의 구성 옵션에 대한 자세한 정보는 [dockerd CLI 레퍼런스](https://docs.docker.com/reference/cli/dockerd/#bind-docker-to-another-hostport-or-a-unix-socket)를 참고하세요.
