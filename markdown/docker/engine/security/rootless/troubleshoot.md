<!-- 원문: https://docs.docker.com/engine/security/rootless/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문제 해결

### 배포판별 힌트

=== "Ubuntu"

    - Ubuntu 24.04 이상은 기본적으로 권한 없는 사용자 네임스페이스 제한을 활성화합니다. 그래서 프로그램이 권한 없는 사용자 네임스페이스를 사용할 수 있도록 허용하는 AppArmor 프로필이 구성되어 있지 않으면 권한 없는 프로세스가 사용자 네임스페이스를 만들 수 없습니다.

        deb 패키지(`apt-get install docker-ce-rootless-extras`)를 사용해 `docker-ce-rootless-extras`를 설치하면 `rootlesskit`용 AppArmor 프로필이 이미 `apparmor` deb 패키지에 번들되어 있습니다. 이 설치 방법을 사용하면 AppArmor 구성을 수동으로 추가할 필요가 없습니다. 하지만 [설치 스크립트](https://get.docker.com/rootless)를 사용해 루트리스 추가 기능을 설치하면 `rootlesskit`용 AppArmor 프로필을 수동으로 추가해야 합니다.

        1. 현재 로그인한 사용자의 AppArmor 프로필을 만들고 설치합니다.

            ```console
            $ filename=$(echo $HOME/bin/rootlesskit | sed -e 's@^/@@' -e 's@/@.@g')
            $ [ ! -z "${filename}" ] && sudo cat <<EOF > /etc/apparmor.d/${filename}
            abi <abi/4.0>,
            include <tunables/global>

            "$HOME/bin/rootlesskit" flags=(unconfined) {
              userns,

              include if exists <local/${filename}>
            }
            EOF
            ```

        2. AppArmor를 다시 시작합니다.

            ```console
            $ systemctl restart apparmor.service
            ```

=== "Arch Linux"

    - `/etc/sysctl.conf`(또는 `/etc/sysctl.d`)에 `kernel.unprivileged_userns_clone=1`을 추가하고 `sudo sysctl --system`을 실행합니다.

=== "openSUSE and SLES"

    - `sudo modprobe ip_tables iptable_mangle iptable_nat iptable_filter`가 필요합니다. 구성에 따라 다른 배포판에서도 필요할 수 있습니다.

    - openSUSE 15와 SLES 15에서 동작하는 것으로 알려져 있습니다.

=== "CentOS, RHEL, and Fedora"

    - RHEL 8과 유사 배포판에서는 `fuse-overlayfs`를 설치하는 것이 좋습니다. `sudo dnf install -y fuse-overlayfs`를 실행합니다. RHEL 9와 유사 배포판에서는 이 단계가 필요하지 않습니다.

    - `sudo dnf install -y iptables`가 필요할 수 있습니다.

## 알려진 제한 사항

- 다음 스토리지 드라이버만 지원됩니다.

    - `overlay2`(커널 5.11 이상으로 실행하는 경우에만)
    - `fuse-overlayfs`(커널 4.18 이상으로 실행하고 `fuse-overlayfs`가 설치된 경우에만)
    - `btrfs`(커널 4.18 이상으로 실행하거나 `~/.local/share/docker`가 `user_subvol_rm_allowed` 마운트 옵션으로 마운트된 경우에만)
    - `vfs`

- cgroup은 cgroup v2와 systemd로 실행할 때만 지원됩니다. [자원 제한하기](tips.md#limiting-resources)를 참고하세요.
- 다음 기능은 지원되지 않습니다.

    - AppArmor
    - 체크포인트
    - 오버레이 네트워크
    - SCTP 포트 노출

- `ping` 명령을 사용하려면 [ping 패킷 라우팅하기](tips.md#routing-ping-packets)를 참고하세요.
- 권한 있는 TCP/UDP 포트(< 1024)를 노출하려면 [권한 있는 포트 노출하기](tips.md#exposing-privileged-ports)를 참고하세요.
- `docker inspect`에 표시되는 `IPAddress`는 RootlessKit의 네트워크 네임스페이스 안에 속합니다. 즉 네트워크 네임스페이스로 `nsenter`하지 않으면 호스트에서 IP 주소에 접근할 수 없습니다.
- `docker run -p`를 사용한 포트 포워딩은 기본적으로 소스 IP 주소를 전파하지 않습니다. 소스 IP 전파를 활성화하려면 [`docker run -p`가 소스 IP 주소를 전파하지 않음](#docker-run--p-does-not-propagate-source-ip-addresses)을 참고하세요.
- docker "data-root"로 NFS 마운트를 사용하는 것은 지원되지 않습니다. 이 제한은 루트리스 모드에만 해당하는 것은 아닙니다.
- `--cap-add`로 추가한 권한은 컨테이너의 사용자 네임스페이스가 관할하는 자원에만 적용됩니다. 호스트나 다른 전역 자원에 대한 권한은 부여하지 않습니다. 따라서 [초기 사용자 네임스페이스](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)의 권한이 필요한 작업은 여전히 실패할 수 있습니다.

### 과거의 제한 사항

#### Docker Engine v29.5 이전

- 호스트 네트워크(`docker run --net=host`)가 RootlessKit 안의 네임스페이스에 속했습니다. 즉 `--net=host`를 사용하는 컨테이너가 수신 대기하는 포트에 실제 호스트 네트워크 네임스페이스에서 접근할 수 없었습니다.

## 문제 해결

### 시스템에 systemd가 있는데 systemd로 설치할 수 없음

```console
$ dockerd-rootless-setuptool.sh install
[INFO] systemd not detected, dockerd-rootless.sh needs to be started manually:
...
```

`sudo su`를 통해 사용자로 전환하면 `rootlesskit`이 systemd를 제대로 감지할 수 없습니다. 로그인할 수 없는 사용자의 경우 `systemd-container` 패키지의 일부인 `machinectl` 명령을 사용해야 합니다. `systemd-container`를 설치한 뒤 다음 명령으로 `myuser`로 전환합니다.

```console
$ sudo machinectl shell myuser@
```

여기서 `myuser@`는 원하는 사용자 이름이고 @는 이 머신을 나타냅니다.

### Docker 데몬을 시작할 때의 오류

**\[rootlesskit:parent\] error: failed to start the child: fork/exec /proc/self/exe: operation not permitted**

이 오류는 주로 `/proc/sys/kernel/unprivileged_userns_clone`의 값이 0으로 설정되어 있을 때 발생합니다.

```console
$ cat /proc/sys/kernel/unprivileged_userns_clone
0
```

이 문제를 해결하려면 `/etc/sysctl.conf`(또는 `/etc/sysctl.d`)에 `kernel.unprivileged_userns_clone=1`을 추가하고 `sudo sysctl --system`을 실행합니다.

**\[rootlesskit:parent\] error: failed to start the child: fork/exec /proc/self/exe: no space left on device**

이 오류는 주로 `/proc/sys/user/max_user_namespaces`의 값이 너무 작을 때 발생합니다.

```console
$ cat /proc/sys/user/max_user_namespaces
0
```

이 문제를 해결하려면 `/etc/sysctl.conf`(또는 `/etc/sysctl.d`)에 `user.max_user_namespaces=28633`을 추가하고 `sudo sysctl --system`을 실행합니다.

**\[rootlesskit:parent\] error: failed to setup UID/GID map: failed to compute uid/gid map: No subuid ranges found for user 1001 ("testuser")**

이 오류는 `/etc/subuid`와 `/etc/subgid`가 구성되어 있지 않을 때 발생합니다. [전제 조건](index.md#prerequisites)을 참고하세요.

**could not get XDG_RUNTIME_DIR**

이 오류는 `$XDG_RUNTIME_DIR`이 설정되어 있지 않을 때 발생합니다.

systemd를 사용하지 않는 호스트에서는 디렉터리를 만든 다음 경로를 설정해야 합니다.

```console
$ export XDG_RUNTIME_DIR=$HOME/.docker/xrd
$ rm -rf $XDG_RUNTIME_DIR
$ mkdir -p $XDG_RUNTIME_DIR
$ dockerd-rootless.sh
```

!!! note "Note"

    로그아웃할 때마다 디렉터리를 제거해야 합니다.

systemd 호스트에서는 `pam_systemd`를 사용해 호스트에 로그인합니다(아래 참고). 값은 자동으로 `/run/user/$UID`로 설정되고 로그아웃할 때마다 정리됩니다.

**`systemctl --user`가 "Failed to connect to bus: No such file or directory"로 실패함**

이 오류는 주로 `sudo`를 사용해 루트 사용자에서 루트가 아닌 사용자로 전환할 때 발생합니다.

```console
# sudo -iu testuser
$ systemctl --user start docker
Failed to connect to bus: No such file or directory
```

`sudo -iu <USERNAME>` 대신 `pam_systemd`를 사용해 로그인해야 합니다. 예를 들면 다음과 같습니다.

- 그래픽 콘솔을 통해 로그인합니다.
- `ssh <USERNAME>@localhost`
- `machinectl shell <USERNAME>@`

**데몬이 자동으로 시작되지 않음**

데몬이 자동으로 시작되게 하려면 `sudo loginctl enable-linger $(whoami)`가 필요합니다. [고급 사용법](tips.md#advanced-usage)을 참고하세요.

### `docker pull` 오류

**docker: failed to register layer: Error processing tar file(exit status 1): lchown &lt;FILE&gt;: invalid argument**

이 오류는 `/etc/subuid`나 `/etc/subgid`에 사용할 수 있는 항목 수가 충분하지 않을 때 발생합니다. 필요한 항목 수는 이미지마다 다릅니다. 하지만 대부분의 이미지에는 65,536개 항목이면 충분합니다. [전제 조건](index.md#prerequisites)을 참고하세요.

**docker: failed to register layer: ApplyLayer exit status 1 stdout:  stderr: lchown &lt;FILE&gt;: operation not permitted**

이 오류는 주로 `~/.local/share/docker`가 NFS에 있을 때 발생합니다.

우회 방법은 다음과 같이 `~/.config/docker/daemon.json`에 NFS가 아닌 `data-root` 디렉터리를 지정하는 것입니다.

```json
{"data-root":"/somewhere-out-of-nfs"}
```

### `docker run` 오류

**docker: Error response from daemon: OCI runtime create failed: ...: read unix @-&gt;/run/systemd/private: read: connection reset by peer: unknown.**

이 오류는 주로 cgroup v2 호스트에서 사용자의 dbus 데몬이 실행 중이 아닐 때 발생합니다.

```console
$ systemctl --user is-active dbus
inactive

$ docker run hello-world
docker: Error response from daemon: OCI runtime create failed: container_linux.go:380: starting container process caused: process_linux.go:385: applying cgroup configuration for process caused: error while starting unit "docker
-931c15729b5a968ce803784d04c7421f791d87e5ca1891f34387bb9f694c488e.scope" with properties [{Name:Description Value:"libcontainer container 931c15729b5a968ce803784d04c7421f791d87e5ca1891f34387bb9f694c488e"} {Name:Slice Value:"use
r.slice"} {Name:PIDs Value:@au [4529]} {Name:Delegate Value:true} {Name:MemoryAccounting Value:true} {Name:CPUAccounting Value:true} {Name:IOAccounting Value:true} {Name:TasksAccounting Value:true} {Name:DefaultDependencies Val
ue:false}]: read unix @->/run/systemd/private: read: connection reset by peer: unknown.
```

문제를 해결하려면 `sudo apt-get install -y dbus-user-session`이나 `sudo dnf install -y dbus-daemon`을 실행한 다음 다시 로그인합니다.

오류가 계속 발생하면 (sudo 없이) `systemctl --user enable --now dbus`를 실행해 보세요.

**`--cpus`, `--memory`, `--pids-limit`이 무시됨**

이는 cgroup v1 모드에서 예상되는 동작입니다. 이 플래그를 사용하려면 cgroup v2를 활성화하도록 호스트를 구성해야 합니다. 자세한 내용은 [자원 제한하기](tips.md#limiting-resources)를 참고하세요.

### 네트워킹 오류

이 절에서는 루트리스 모드의 네트워킹 문제 해결 팁을 제공합니다.

루트리스 모드의 네트워킹은 RootlessKit의 네트워크 드라이버와 포트 드라이버를 통해 지원됩니다. 네트워크 성능과 특성은 사용하는 네트워크 드라이버와 포트 드라이버의 조합에 따라 달라집니다. 네트워킹과 관련해 예기치 않은 동작이나 성능 문제가 발생하면, RootlessKit이 지원하는 구성과 각각의 비교를 보여 주는 다음 표를 검토하세요.

| 네트워크 드라이버 | 포트 드라이버     | 네트워크 처리량 | 포트 처리량    | 소스 IP 전파          | SUID 없음 | 비고 |
| -------------- | -------------------- | -------------- | --------------- | --------------------- | ------- | ---- |
| `gvisor-tap-vsock`| `builtin`         | 느림           | 빠름 ✅         | ✅ (*)                | ✅      | slirp4netns가 설치되어 있지 않을 때의 기본값 |
| `slirp4netns`     | `builtin`         | 느림           | 빠름 ✅         | ✅ (*)                | ✅      | slirp4netns가 설치되어 있을 때의 기본값 |
| `vpnkit`          | `builtin`         | 느림           | 빠름 ✅         | ✅ (*)                | ✅      | 레거시 |
| `gvisor-tap-vsock`| `gvisor-tap-vsock`| 느림           | 느림            | ❌                    | ✅      | 권장하지 않음. 대신 `builtin` 포트 드라이버를 사용하세요. |
| `slirp4netns`     | `slirp4netns`     | 느림           | 느림            | ✅                    | ✅      |      |
| `pasta`           | `implicit`        | 느림           | 빠름 ✅         | ✅                    | ✅      | 실험적. pasta 버전 2023_12_04 이상 필요 |
| `pasta`           | `pesto`           | -              | -               | -                     | -       | IPv4 전용. Docker Engine 29.8 이상 필요 |
| `lxc-user-nic`    | `builtin`         | 빠름 ✅        | 빠름 ✅         | ✅ (*)                | ❌      | 실험적 |
| `bypass4netns`    | `bypass4netns`    | 빠름 ✅        | 빠름 ✅         | ✅                    | ✅      | **참고:** 사용자 지정 seccomp 프로필이 필요하므로 RootlessKit에 통합되어 있지 않음 |

(*) RootlessKit v3.0부터 적용됩니다. `userland-proxy`도 비활성화해야 합니다.

특정 네트워킹 문제를 해결하는 방법은 다음을 참고하세요.

- [`docker run -p`가 `cannot expose privileged port`로 실패함](#docker-run--p-fails-with-cannot-expose-privileged-port)
- [ping이 동작하지 않음](#ping-doesnt-work)
- [`docker inspect`에 표시되는 `IPAddress`에 접근할 수 없음](#ipaddress-shown-in-docker-inspect-is-unreachable)
- [`--net=host`가 호스트 네트워크 네임스페이스에서 포트를 수신 대기하지 않음](#--nethost-doesnt-listen-ports-on-the-host-network-namespace)
- [네트워크가 느림](#network-is-slow)
- [`docker run -p`가 소스 IP 주소를 전파하지 않음](#docker-run--p-does-not-propagate-source-ip-addresses)

#### `docker run -p`가 `cannot expose privileged port`로 실패함 {#docker-run--p-fails-with-cannot-expose-privileged-port}

호스트 포트로 권한 있는 포트(< 1024)를 지정하면 `docker run -p`가 이 오류로 실패합니다.

```console
$ docker run -p 80:80 nginx:alpine
docker: Error response from daemon: driver failed programming external connectivity on endpoint focused_swanson (9e2e139a9d8fc92b37c36edfa6214a6e986fa2028c0cc359812f685173fa6df7): Error starting userland proxy: error while calling PortManager.AddPort(): cannot expose privileged port 80, you might need to add "net.ipv4.ip_unprivileged_port_start=0" (currently 1024) to /etc/sysctl.conf, or set CAP_NET_BIND_SERVICE on rootlesskit binary, or choose a larger port number (>= 1024): listen tcp 0.0.0.0:80: bind: permission denied.
```

이 오류가 발생하면 대신 권한이 필요 없는 포트를 사용하는 것을 고려하세요. 예를 들어 80 대신 8080을 사용합니다.

```console
$ docker run -p 8080:80 nginx:alpine
```

권한 있는 포트의 노출을 허용하려면 [권한 있는 포트 노출하기](tips.md#exposing-privileged-ports)를 참고하세요.

#### ping이 동작하지 않음

`/proc/sys/net/ipv4/ping_group_range`가 `1 0`으로 설정되어 있으면 ping이 동작하지 않습니다.

```console
$ cat /proc/sys/net/ipv4/ping_group_range
1       0
```

자세한 내용은 [ping 패킷 라우팅하기](tips.md#routing-ping-packets)를 참고하세요.

#### `docker inspect`에 표시되는 `IPAddress`에 접근할 수 없음

데몬이 RootlessKit의 네트워크 네임스페이스 안에 속하므로 이는 예상되는 동작입니다. 대신 `docker run -p`를 사용하세요.

#### `--net=host`가 호스트 네트워크 네임스페이스에서 포트를 수신 대기하지 않음 {#--nethost-doesnt-listen-ports-on-the-host-network-namespace}

데몬이 RootlessKit의 네트워크 네임스페이스 안에 속했으므로 Docker Engine v29.5 이전에는 예상되는 동작이었습니다. 대신 `docker run -p`를 사용하거나 Docker Engine v29.5 이상으로 업그레이드하세요.

#### 네트워크가 느림

루트리스 모드의 Docker는 다음과 같이 사용자 모드에서 실행되는 TCP/IP 스택을 사용합니다.

- [slirp4netns](https://github.com/rootless-containers/slirp4netns)(slirp4netns가 설치되어 있을 때의 기본값)
- [pasta](https://passt.top/passt/about/)
- [VPNKit](https://github.com/moby/vpnkit)
- [gvisor-tap-vsock](https://github.com/containers/gvisor-tap-vsock)(위의 어느 것도 설치되어 있지 않을 때의 기본값)

사용자 모드의 TCP/IP 스택은 일반적으로 커널 모드의 스택보다 느리며, 사용하는 네트워크 드라이버에 따라 성능이 달라질 수 있습니다.

자세한 내용은 [RootlessKit 문서](https://github.com/rootless-containers/rootlesskit/blob/v3.0.0/docs/network.md)를 참고하세요.

##### 우회 방법 1: 사용자 모드 TCP/IP 스택 우회하기

사용자 모드 TCP/IP 스택을 우회하려면 `docker run --net=host`를 사용합니다. Docker Engine v29.5부터 적용됩니다. 하지만 컨테이너가 호스트 네트워크 네임스페이스를 공유해야 하므로 보안상의 이유로 바람직하지 않을 수 있습니다.

##### 우회 방법 2: 사용자 모드 TCP/IP 스택 비활성화하기

또는 `lxc-user-nic` 네트워크 드라이버(실험적)를 사용해 사용자 모드 TCP/IP 스택을 완전히 비활성화할 수 있습니다. 하지만 이렇게 하려면 권한 있는 도우미를 활성화하도록 `/etc/lxc/lxc-usernet`을 구성해야 합니다.

```bash
sudo apt-get install -y lxc
sudo mkdir -p /etc/lxc
cat <<EOF | sudo tee /etc/lxc/lxc-usernet
# USERNAME TYPE BRIDGE COUNT
$USER veth lxcbr0 10
EOF
```

또한 루트 모드 데몬의 iptables 규칙이 `lxc-user-nic` 드라이버를 방해할 수 있으므로 루트 모드 데몬이 실행 중이 아닌지 확인하세요.

```console
$ systemctl is-active docker.service
inactive

$ systemctl is-active docker.socket
inactive
```

네트워크 드라이버는 다음 내용으로 `~/.config/systemd/user/docker.service.d/override.conf`를 만들어 지정할 수 있습니다.

```systemd
[Service]
Environment="DOCKERD_ROOTLESS_ROOTLESSKIT_NET=lxc-user-nic"
# Optional: specify MTU (may affect throughput)
# Environment="DOCKERD_ROOTLESS_ROOTLESSKIT_MTU=<INTEGER>"
```

그런 다음 데몬을 다시 시작합니다.

```bash
systemctl --user daemon-reload
systemctl --user restart docker
```

#### `docker run -p`가 소스 IP 주소를 전파하지 않음 {#docker-run--p-does-not-propagate-source-ip-addresses}

=== "RootlessKit v3.0 or later"

    Docker Engine의 `userland-proxy`가 RootlessKit의 소스 IP 전파와 호환되지 않기 때문입니다.

    userland-proxy를 비활성화하려면 `~/.config/docker/daemon.json`에 다음 구성을 추가합니다.

    ```json
    {"userland-proxy": false}
    ```

    그런 다음 데몬을 다시 시작합니다.

    ```bash
    systemctl --user restart docker
    ```

    `br_netfilter` 커널 모듈을 로드해야 할 수도 있습니다.

    ```bash
    sudo tee /etc/modules-load.d/docker.conf <<EOF >/dev/null
    br_netfilter
    EOF

    sudo systemctl restart systemd-modules-load.service
    ```

=== "Prior versions"

    RootlessKit의 `builtin` 포트가 v3.0 전까지 소스 IP 전파를 지원하지 않았기 때문입니다. 소스 IP 전파를 활성화하려면 다음과 같이 할 수 있습니다.

    - `slirp4netns` RootlessKit 포트 드라이버를 사용합니다.
    - `implicit` 포트 드라이버와 함께 `pasta` RootlessKit 네트워크 드라이버를 사용합니다.

    `pasta` 네트워크 드라이버는 실험적이지만 `slirp4netns` 포트 드라이버보다 향상된 처리량 성능을 제공합니다. `pasta` 드라이버에는 Docker Engine 버전 25.0 이상이 필요합니다.

    RootlessKit 네트워킹 구성을 변경하려면 다음과 같이 합니다.

    1. `~/.config/systemd/user/docker.service.d/override.conf`에 파일을 만듭니다.
    2. 사용하려는 구성에 따라 다음 내용을 추가합니다.

        - `slirp4netns`

            ```systemd
            [Service]
            Environment="DOCKERD_ROOTLESS_ROOTLESSKIT_NET=slirp4netns"
            Environment="DOCKERD_ROOTLESS_ROOTLESSKIT_PORT_DRIVER=slirp4netns"
            ```

        - `implicit` 포트 드라이버와 함께 `pasta` 네트워크 드라이버

            ```systemd
            [Service]
            Environment="DOCKERD_ROOTLESS_ROOTLESSKIT_NET=pasta"
            Environment="DOCKERD_ROOTLESS_ROOTLESSKIT_PORT_DRIVER=implicit"
            ```

    3. 데몬을 다시 시작합니다.

        ```console
        $ systemctl --user daemon-reload
        $ systemctl --user restart docker
        ```

RootlessKit의 네트워킹 옵션에 대한 자세한 내용은 다음을 참고하세요.

- [네트워크 드라이버](https://github.com/rootless-containers/rootlesskit/blob/v3.0.0/docs/network.md)
- [포트 드라이버](https://github.com/rootless-containers/rootlesskit/blob/v3.0.0/docs/port.md)

### 디버깅 팁

**`dockerd` 네임스페이스로 들어가기**

`dockerd-rootless.sh` 스크립트는 자체 사용자, 마운트, 네트워크 네임스페이스에서 `dockerd`를 실행합니다.

디버깅을 위해 `nsenter -U --preserve-credentials -n -m -t $(cat $XDG_RUNTIME_DIR/docker.pid)`를 실행해 네임스페이스로 들어갈 수 있습니다.

## 제거하기

Docker 데몬의 systemd 서비스를 제거하려면 `dockerd-rootless-setuptool.sh uninstall`을 실행합니다.

```console
$ dockerd-rootless-setuptool.sh uninstall
+ systemctl --user stop docker.service
+ systemctl --user disable docker.service
Removed /home/testuser/.config/systemd/user/default.target.wants/docker.service.
[INFO] Uninstalled docker.service
[INFO] This uninstallation tool does NOT remove Docker binaries and data.
[INFO] To remove data, run: `/usr/bin/rootlesskit rm -rf /home/testuser/.local/share/docker`
```

`~/.bashrc`에 PATH와 DOCKER_HOST 환경 변수를 추가했다면 설정을 해제합니다.

데이터 디렉터리를 제거하려면 `rootlesskit rm -rf ~/.local/share/docker`를 실행합니다.

바이너리를 제거하려면, 패키지 관리자로 Docker를 설치한 경우 `docker-ce-rootless-extras` 패키지를 제거합니다. <https://get.docker.com/rootless>로 Docker를 설치했다면([패키지 없이 설치하기](index.md#install)) `~/bin` 아래의 바이너리 파일을 제거합니다.

```console
$ cd ~/bin
$ rm -f containerd containerd-shim containerd-shim-runc-v2 ctr docker docker-init docker-proxy dockerd dockerd-rootless-setuptool.sh dockerd-rootless.sh rootlesskit rootlesskit-docker-proxy runc vpnkit
```
