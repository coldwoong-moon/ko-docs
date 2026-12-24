<!-- 원문: https://docs.docker.com/engine/daemon/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 데몬 문제 해결하기

이 페이지에서는 문제가 발생했을 때 데몬의 문제를 해결하고 디버깅하는 방법을 설명합니다.

데몬에서 디버깅을 켜면 데몬의 런타임 활동을 파악하고 문제 해결에 도움을 받을 수 있습니다. 데몬이 응답하지 않으면 Docker 데몬에 `SIGUSR` 시그널을 보내 모든 스레드의 [전체 스택 트레이스를 강제로](logs.md#force-a-stack-trace-to-be-logged) 데몬 로그에 추가하게 할 수도 있습니다.

## 데몬

### Docker 데몬에 연결할 수 없음

```text
Cannot connect to the Docker daemon. Is 'docker daemon' running on this host?
```

이 오류는 다음을 나타낼 수 있습니다.

- 시스템에서 Docker 데몬이 실행 중이 아닙니다. 데몬을 시작하고 명령을 다시 실행해 보세요.
- Docker 클라이언트가 다른 호스트의 Docker 데몬에 연결하려고 하는데 그 호스트에 접근할 수 없습니다.

### Docker가 실행 중인지 확인하기

운영 체제와 관계없이 Docker가 실행 중인지 확인하는 방법은 `docker info` 명령을 사용해 Docker에 묻는 것입니다.

`sudo systemctl is-active docker`, `sudo status docker`, `sudo service docker status` 같은 운영 체제 유틸리티를 사용하거나 Windows 유틸리티로 서비스 상태를 확인할 수도 있습니다.

마지막으로 `ps`나 `top` 같은 명령을 사용해 프로세스 목록에서 `dockerd` 프로세스를 확인할 수 있습니다.

#### 클라이언트가 어떤 호스트에 연결하는지 확인하기

클라이언트가 어떤 호스트에 연결하는지 보려면 환경에서 `DOCKER_HOST` 변수의 값을 확인합니다.

```console
$ env | grep DOCKER_HOST
```

이 명령이 값을 반환하면 Docker 클라이언트는 그 호스트에서 실행되는 Docker 데몬에 연결하도록 설정되어 있습니다. 설정되어 있지 않으면 Docker 클라이언트는 로컬 호스트에서 실행되는 Docker 데몬에 연결하도록 설정되어 있습니다. 잘못 설정되어 있으면 다음 명령을 사용해 설정을 해제합니다.

```console
$ unset DOCKER_HOST
```

`DOCKER_HOST` 변수가 잘못 설정되지 않게 하려면 `~/.bashrc`나 `~/.profile` 같은 파일에서 환경을 편집해야 할 수 있습니다.

`DOCKER_HOST`가 의도한 대로 설정되어 있으면 원격 호스트에서 Docker 데몬이 실행 중인지, 방화벽이나 네트워크 중단이 연결을 막고 있지 않은지 확인합니다.

### `daemon.json`과 시작 스크립트 간의 충돌 해결하기

`daemon.json` 파일을 사용하면서 수동으로 또는 시작 스크립트를 통해 `dockerd` 명령에 옵션을 전달하고 이 옵션이 충돌하면, Docker가 다음과 같은 오류와 함께 시작에 실패합니다.

```text
unable to configure the Docker daemon with file /etc/docker/daemon.json:
the following directives are specified both as a flag and in the configuration
file: hosts: (from flag: [unix:///var/run/docker.sock], from file: [tcp://127.0.0.1:2376])
```

이와 비슷한 오류가 표시되고 플래그로 데몬을 수동으로 시작하고 있다면, 충돌을 제거하기 위해 플래그나 `daemon.json`을 조정해야 할 수 있습니다.

!!! note "Note"

    `hosts`에 대한 이 특정 오류 메시지가 표시되면 [다음 절](#configure-the-daemon-host-with-systemd)로 이동해 해결 방법을 확인하세요.

운영 체제의 init 스크립트를 사용해 Docker를 시작한다면 운영 체제별 방식으로 이 스크립트의 기본값을 재정의해야 할 수 있습니다.

#### systemd로 데몬 호스트 구성하기

문제를 해결하기 어려운 구성 충돌의 대표적인 예 하나는 기본값과 다른 데몬 주소를 지정하려는 경우입니다. Docker는 기본적으로 소켓에서 수신 대기합니다. `systemd`를 사용하는 Debian과 Ubuntu 시스템에서는 `dockerd`를 시작할 때 항상 호스트 플래그 `-H`가 사용된다는 뜻입니다. `daemon.json`에 `hosts` 항목을 지정하면 구성 충돌이 발생해 Docker 데몬이 시작에 실패합니다.

이 문제를 해결하려면 다음 내용으로 새 파일 `/etc/systemd/system/docker.service.d/docker.conf`를 만들어 데몬을 시작할 때 기본적으로 사용되는 `-H` 인수를 제거합니다.

```systemd
[Service]
ExecStart=
ExecStart=/usr/bin/dockerd
```

[HTTP나 HTTPS 프록시 구성](proxy.md)처럼 Docker와 함께 `systemd`를 구성해야 할 수 있는 다른 경우도 있습니다.

!!! note "Note"

    `daemon.json`에 `hosts` 항목을 지정하지 않거나 Docker를 수동으로 시작할 때 `-H` 플래그를 지정하지 않고 이 옵션을 재정의하면 Docker가 시작에 실패합니다.

Docker를 시작하기 전에 `sudo systemctl daemon-reload`를 실행합니다. Docker가 성공적으로 시작되면 이제 소켓 대신 `daemon.json`의 `hosts` 키에 지정된 IP 주소에서 수신 대기합니다.

!!! important "Important"

    Docker Desktop for Windows나 Docker Desktop for Mac에서는 `daemon.json`에 `hosts`를 설정하는 것이 지원되지 않습니다.

### 메모리 부족 문제

컨테이너가 시스템에서 사용할 수 있는 것보다 많은 메모리를 사용하려고 하면 메모리 부족(OOM) 예외가 발생할 수 있으며, 커널 OOM killer가 컨테이너나 Docker 데몬을 중지할 수 있습니다. 이를 막으려면 애플리케이션이 메모리가 충분한 호스트에서 실행되게 하고 [메모리 부족의 위험 이해하기](../containers/resource_constraints.md#understand-the-risks-of-running-out-of-memory)를 참고하세요.

### 커널 호환성

커널이 버전 3.10보다 오래되었거나 커널 모듈이 누락되어 있으면 Docker가 올바르게 실행될 수 없습니다. 커널 호환성을 확인하려면 [`check-config.sh`](https://raw.githubusercontent.com/docker/docker/master/contrib/check-config.sh) 스크립트를 다운로드해 실행할 수 있습니다.

```console
$ curl https://raw.githubusercontent.com/docker/docker/master/contrib/check-config.sh > check-config.sh

$ bash ./check-config.sh
```

이 스크립트는 Linux에서만 동작합니다.

### 커널 cgroup 스왑 제한 기능

Ubuntu나 Debian 호스트에서 이미지로 작업할 때 다음과 비슷한 메시지가 표시될 수 있습니다.

```text
WARNING: Your kernel does not support swap limit capabilities. Limitation discarded.
```

이 기능이 필요하지 않으면 경고를 무시해도 됩니다.

다음 안내에 따라 Ubuntu나 Debian에서 이 기능을 켤 수 있습니다. 메모리와 스왑 계정 기록은 Docker가 실행 중이 아니더라도 사용할 수 있는 전체 메모리의 약 1%의 오버헤드와 전체 성능의 10% 저하를 일으킵니다.

1. `sudo` 권한이 있는 사용자로 Ubuntu나 Debian 호스트에 로그인합니다.

2. `/etc/default/grub` 파일을 편집합니다. `GRUB_CMDLINE_LINUX` 줄을 추가하거나 편집해 다음 두 키-값 쌍을 추가합니다.

    ```text
    GRUB_CMDLINE_LINUX="cgroup_enable=memory swapaccount=1"
    ```

    파일을 저장하고 닫습니다.

3. GRUB 부트 로더를 업데이트합니다.

    ```console
    $ sudo update-grub
    ```

    GRUB 구성 파일의 문법이 올바르지 않으면 오류가 발생합니다. 이 경우 2단계와 3단계를 반복합니다.

    변경 사항은 시스템을 재부팅하면 적용됩니다.

## 네트워킹

### IP 포워딩 문제

systemd 버전 219 이상에서 `systemd-network`를 사용해 네트워크를 수동으로 구성하면 Docker 컨테이너가 네트워크에 접근하지 못할 수 있습니다. systemd 버전 220부터 특정 네트워크의 포워딩 설정(`net.ipv4.conf.<interface>.forwarding`)은 기본적으로 꺼져 있습니다. 이 설정은 IP 포워딩을 막습니다. 또한 컨테이너 안에서 `net.ipv4.conf.all.forwarding` 설정을 활성화하는 Docker의 동작과 충돌합니다.

RHEL, CentOS, Fedora에서 이 문제를 해결하려면 Docker 호스트의 `/usr/lib/systemd/network/`에 있는 `<interface>.network` 파일을 편집합니다. 예를 들면 `/usr/lib/systemd/network/80-container-host0.network`입니다.

`[Network]` 섹션 안에 다음 블록을 추가합니다.

```systemd
[Network]
...
IPForward=kernel
# OR
IPForward=true
```

이 구성은 예상대로 컨테이너에서의 IP 포워딩을 허용합니다.

### DNS 리졸버 문제

```console
DNS resolver found in resolv.conf and containers can't use it
```

Linux 데스크톱 환경에서는 `/etc/resolv.conf`에 추가해 DNS 요청을 캐시하는 데 `dnsmasq`를 사용하는 네트워크 관리자 프로그램이 실행되는 경우가 많습니다. `dnsmasq` 인스턴스는 `127.0.0.1`이나 `127.0.1.1` 같은 루프백 주소에서 실행됩니다. DNS 조회 속도를 높이고 DHCP 서비스를 제공합니다. 이런 구성은 Docker 컨테이너 안에서 동작하지 않습니다. Docker 컨테이너는 자체 네트워크 네임스페이스를 사용하고 `127.0.0.1` 같은 루프백 주소를 자기 자신으로 해석하며, 자체 루프백 주소에서 DNS 서버를 실행하고 있을 가능성은 낮습니다.

Docker가 `/etc/resolv.conf`에서 참조된 DNS 서버 가운데 완전히 동작하는 DNS 서버가 없음을 감지하면 다음 경고가 발생합니다.

```text
WARNING: Local (127.0.0.1) DNS resolver found in resolv.conf and containers
can't use it. Using default external servers : [8.8.8.8 8.8.4.4]
```

이 경고가 표시되면 먼저 `dnsmasq`를 사용하는지 확인합니다.

```console
$ ps aux | grep dnsmasq
```

컨테이너가 내부 네트워크의 호스트를 해석해야 한다면 공용 네임서버로는 충분하지 않습니다. 두 가지 선택지가 있습니다.

- Docker가 사용할 DNS 서버를 지정합니다.
- `dnsmasq`를 끕니다.

    `dnsmasq`를 끄면 실제 DNS 네임서버의 IP 주소가 `/etc/resolv.conf`에 추가되며 `dnsmasq`의 이점을 잃습니다.

이 방법 가운데 하나만 사용하면 됩니다.

### Docker의 DNS 서버 지정하기

구성 파일의 기본 위치는 `/etc/docker/daemon.json`입니다. `--config-file` 데몬 플래그를 사용해 구성 파일의 위치를 변경할 수 있습니다. 다음 안내는 구성 파일의 위치가 `/etc/docker/daemon.json`이라고 가정합니다.

1. Docker 데몬 구성을 제어하는 Docker 데몬 구성 파일을 만들거나 편집합니다. 기본값은 `/etc/docker/daemon.json` 파일입니다.

    ```console
    $ sudo nano /etc/docker/daemon.json
    ```

2. 하나 이상의 DNS 서버 IP 주소를 값으로 하는 `dns` 키를 추가합니다.

    ```json
    {
      "dns": ["8.8.8.8", "8.8.4.4"]
    }
    ```

    파일에 기존 내용이 있으면 `dns` 줄만 추가하거나 편집하면 됩니다. 내부 DNS 서버가 공용 IP 주소를 해석할 수 없으면 해석할 수 있는 DNS 서버를 하나 이상 포함하세요. 그러면 Docker Hub에 연결할 수 있고 컨테이너가 인터넷 도메인 이름을 해석할 수 있습니다.

    파일을 저장하고 닫습니다.

3. Docker 데몬을 다시 시작합니다.

    ```console
    $ sudo service docker restart
    ```

4. 이미지를 가져와 Docker가 외부 IP 주소를 해석할 수 있는지 확인합니다.

    ```console
    $ docker pull hello-world
    ```

5. 필요하면 ping을 보내 Docker 컨테이너가 내부 호스트 이름을 해석할 수 있는지 확인합니다.

    ```console
    $ docker run --rm -it alpine ping -c4 <my_internal_host>

    PING google.com (192.168.1.2): 56 data bytes
    64 bytes from 192.168.1.2: seq=0 ttl=41 time=7.597 ms
    64 bytes from 192.168.1.2: seq=1 ttl=41 time=7.635 ms
    64 bytes from 192.168.1.2: seq=2 ttl=41 time=7.660 ms
    64 bytes from 192.168.1.2: seq=3 ttl=41 time=7.677 ms
    ```

### `dnsmasq` 끄기

=== "Ubuntu"

    특정 IP 주소를 사용하도록 Docker 데몬의 구성을 변경하고 싶지 않다면 다음 안내에 따라 NetworkManager에서 `dnsmasq`를 끕니다.

    1. `/etc/NetworkManager/NetworkManager.conf` 파일을 편집합니다.

    2. 줄 시작 부분에 `#` 문자를 추가해 `dns=dnsmasq` 줄을 주석 처리합니다.

        ```text
        # dns=dnsmasq
        ```

        파일을 저장하고 닫습니다.

    3. NetworkManager와 Docker를 모두 다시 시작합니다. 대신 시스템을 재부팅할 수도 있습니다.

        ```console
        $ sudo systemctl restart network-manager
        $ sudo systemctl restart docker
        ```

=== "RHEL, CentOS, or Fedora"

    RHEL, CentOS, Fedora에서 `dnsmasq`를 끄려면 다음과 같이 합니다.

    1. `dnsmasq` 서비스를 끕니다.

        ```console
        $ sudo systemctl stop dnsmasq
        $ sudo systemctl disable dnsmasq
        ```

    2. [Red Hat 문서](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html/configuring_and_managing_networking/configuring-the-order-of-dns-servers_configuring-and-managing-networking)를 사용해 DNS 서버를 수동으로 구성합니다.

### 사라지는 Docker 네트워크

`docker0` 브리지나 사용자 지정 네트워크 같은 Docker 네트워크가 무작위로 사라지거나 제대로 동작하지 않는 것처럼 보이면, 다른 서비스가 Docker 인터페이스를 방해하거나 수정하고 있기 때문일 수 있습니다. 호스트에서 네트워킹 인터페이스를 관리하는 도구가 때때로 Docker 인터페이스도 부적절하게 수정하는 것으로 알려져 있습니다.

호스트에 있는 네트워크 관리 도구에 따라 Docker 인터페이스를 관리되지 않는 상태로 설정하도록 네트워크 관리자를 구성하는 방법은 다음 절을 참고하세요.

- `netscript`가 설치되어 있으면 [제거](#uninstall-netscript)를 고려하세요.
- [Docker 인터페이스를 관리되지 않는 상태로 취급](#un-manage-docker-interfaces)하도록 네트워크 관리자를 구성하세요.
- Netplan을 사용한다면 [사용자 지정 Netplan 구성을 적용](#prevent-netplan-from-overriding-network-configuration)해야 할 수 있습니다.

#### `netscript` 제거하기

시스템에 `netscript`가 설치되어 있으면 제거해 이 문제를 해결할 가능성이 높습니다. 예를 들어 Debian 기반 시스템에서는 다음과 같이 합니다.

```console
$ sudo apt-get remove netscript-2.4
```

#### Docker 인터페이스를 관리 대상에서 제외하기

어떤 경우에는 네트워크 관리자가 기본적으로 Docker 인터페이스를 관리하려고 합니다. 시스템의 네트워크 구성 설정을 편집해 Docker 네트워크를 관리되지 않는 상태로 명시적으로 표시해 볼 수 있습니다.

=== "NetworkManager"

    `NetworkManager`를 사용한다면 `/etc/network/interfaces` 아래의 시스템 네트워크 구성을 편집합니다.

    1. 다음 내용으로 `/etc/network/interfaces.d/20-docker0` 파일을 만듭니다.

        ```text
        iface docker0 inet manual
        ```

        이 예시 구성은 기본 `docker0` 브리지만 "관리 대상에서 제외"하며 사용자 지정 네트워크는 제외하지 않는다는 점에 유의하세요.

    2. 구성 변경을 적용하려면 `NetworkManager`를 다시 시작합니다.

        ```console
        $ systemctl restart NetworkManager
        ```

    3. `docker0` 인터페이스가 `unmanaged` 상태인지 확인합니다.

        ```console
        $ nmcli device
        ```

=== "systemd-networkd"

    `systemd-networkd`를 네트워킹 데몬으로 사용하는 시스템에서 Docker를 실행한다면 `/etc/systemd/network` 아래에 구성 파일을 만들어 Docker 인터페이스를 관리되지 않는 상태로 구성합니다.

    1. 다음 내용으로 `/etc/systemd/network/docker.network`를 만듭니다.

        ```ini
        # Ensure that the Docker interfaces are un-managed

        [Match]
        Name=docker0 br-* veth*

        [Link]
        Unmanaged=yes

        ```

    2. 구성을 다시 로드합니다.

        ```console
        $ sudo systemctl restart systemd-networkd
        ```

    3. Docker 데몬을 다시 시작합니다.

        ```console
        $ sudo systemctl restart docker
        ```

    4. Docker 인터페이스가 `unmanaged` 상태인지 확인합니다.

        ```console
        $ networkctl
        ```

### Netplan이 네트워크 구성을 재정의하지 못하게 하기

[`cloud-init`](https://cloudinit.readthedocs.io/en/latest/index.html)을 통해 [Netplan](https://netplan.io/)을 사용하는 시스템에서는 `netplan`이 네트워크 관리자 구성을 재정의하지 못하도록 사용자 지정 구성을 적용해야 할 수 있습니다.

1. [Docker 인터페이스를 관리 대상에서 제외하기](#un-manage-docker-interfaces)의 단계에 따라 네트워크 관리자 구성을 만듭니다.
2. `/etc/netplan/50-cloud-init.yml` 아래에 `netplan` 구성 파일을 만듭니다.

    다음 예시 구성 파일은 출발점입니다. 관리 대상에서 제외하려는 인터페이스에 맞게 조정하세요. 구성이 잘못되면 네트워크 연결 문제가 발생할 수 있습니다.

    ```yaml title="/etc/netplan/50-cloud-init.yml"
    network:
      ethernets:
        all:
          dhcp4: true
          dhcp6: true
          match:
            # edit this filter to match whatever makes sense for your system
            name: en*
      renderer: networkd
      version: 2
    ```

3. 새 Netplan 구성을 적용합니다.

    ```console
    $ sudo netplan apply
    ```

4. Docker 데몬을 다시 시작합니다.

    ```console
    $ sudo systemctl restart docker
    ```

5. Docker 인터페이스가 `unmanaged` 상태인지 확인합니다.

    ```console
    $ networkctl
    ```

## 볼륨

### 파일 시스템을 제거할 수 없음

```text
Error: Unable to remove filesystem
```

[Google cAdvisor](https://github.com/google/cadvisor) 같은 일부 컨테이너 기반 유틸리티는 `/var/lib/docker/` 같은 Docker 시스템 디렉터리를 컨테이너에 마운트합니다. 예를 들어 `cadvisor` 문서는 `cadvisor` 컨테이너를 다음과 같이 실행하도록 안내합니다.

```console
$ sudo docker run \
  --volume=/:/rootfs:ro \
  --volume=/var/run:/var/run:rw \
  --volume=/sys:/sys:ro \
  --volume=/var/lib/docker/:/var/lib/docker:ro \
  --publish=8080:8080 \
  --detach=true \
  --name=cadvisor \
  google/cadvisor:latest
```

`/var/lib/docker/`를 바인드 마운트하면 사실상 실행 중인 다른 모든 컨테이너의 모든 자원이 `/var/lib/docker/`를 마운트하는 컨테이너 안에 파일 시스템으로 마운트됩니다. 이런 컨테이너를 제거하려고 하면 다음과 같은 오류와 함께 실패할 수 있습니다.

```text
Error: Unable to remove filesystem for
74bef250361c7817bee19349c93139621b272bc8f654ae112dd4eb9652af9515:
remove /var/lib/docker/containers/74bef250361c7817bee19349c93139621b272bc8f654ae112dd4eb9652af9515/shm:
Device or resource busy
```

`/var/lib/docker/`를 바인드 마운트하는 컨테이너가 `/var/lib/docker/` 안의 파일 시스템 핸들에 `statfs`나 `fstatfs`를 사용하고 닫지 않으면 문제가 발생합니다.

일반적으로 이런 방식으로 `/var/lib/docker`를 바인드 마운트하는 것은 권장하지 않습니다. 하지만 `cAdvisor`의 핵심 기능에는 이 바인드 마운트가 필요합니다.

어떤 프로세스 때문에 오류에 언급된 경로가 사용 중이어서 제거되지 않는지 확실하지 않으면 `lsof` 명령으로 프로세스를 찾을 수 있습니다. 예를 들어 위 오류의 경우 다음과 같이 합니다.

```console
$ sudo lsof /var/lib/docker/containers/74bef250361c7817bee19349c93139621b272bc8f654ae112dd4eb9652af9515/shm
```

이 문제를 해결하려면 `/var/lib/docker`를 바인드 마운트하는 컨테이너를 중지하고 다른 컨테이너를 다시 제거해 보세요.
