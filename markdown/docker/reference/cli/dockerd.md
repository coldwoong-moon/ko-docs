<!-- 원문: https://docs.docker.com/reference/cli/dockerd/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# dockerd

# 데몬

```markdown
Usage:	dockerd [OPTIONS]

A self-sufficient runtime for containers.

Options:
      --add-runtime runtime                   Register an additional OCI compatible runtime (default [])
      --allow-direct-routing                  Allow remote access to published ports on container IP addresses
      --apparmor-profile string               Path to AppArmor profile template
      --authorization-plugin list             Authorization plugins to load
      --bip string                            IPv4 address for the default bridge
      --bip6 string                           IPv6 address for the default bridge
  -b, --bridge string                         Attach containers to a network bridge
      --bridge-accept-fwmark string           In bridge networks, accept packets with this firewall mark/mask
      --cdi-spec-dir list                     CDI specification directories to use
      --cgroup-parent string                  Set parent cgroup for all containers
      --config-file string                    Daemon configuration file (default "/etc/docker/daemon.json")
      --containerd string                     containerd grpc address
      --containerd-namespace string           Containerd namespace to use (default "moby")
      --containerd-plugins-namespace string   Containerd namespace to use for plugins (default "plugins.moby")
      --cpu-rt-period int                     Limit the CPU real-time period in microseconds for the
                                              parent cgroup for all containers (not supported with cgroups v2)
      --cpu-rt-runtime int                    Limit the CPU real-time runtime in microseconds for the
                                              parent cgroup for all containers (not supported with cgroups v2)
      --cri-containerd                        start containerd with cri
      --data-root string                      Root directory of persistent Docker state (default "/var/lib/docker")
  -D, --debug                                 Enable debug mode
      --default-address-pool pool-options     Default address pools for node specific local networks
      --default-cgroupns-mode string          Default mode for containers cgroup namespace ("host" | "private") (default "private")
      --default-gateway ip                    Default gateway IPv4 address for the default bridge network
      --default-gateway-v6 ip                 Default gateway IPv6 address for the default bridge network
      --default-ipc-mode string               Default mode for containers ipc ("shareable" | "private") (default "private")
      --default-network-opt mapmap            Default network options (default map[])
      --default-runtime string                Default OCI runtime for containers (default "runc")
      --default-shm-size bytes                Default shm size for containers (default 64MiB)
      --default-stop-timeout int              Set the default container stop timeout in seconds (0 to terminate immediately) (default 10)
      --default-ulimit ulimit                 Default ulimits for containers (default [])
      --dns list                              DNS server to use
      --dns-opt list                          DNS options to use
      --dns-search list                       DNS search domains to use
      --exec-opt list                         Runtime execution options
      --exec-root string                      Root directory for execution state files (default "/var/run/docker")
      --experimental                          Enable experimental features
      --feature map                           Enable feature in the daemon
      --firewall-backend string               Firewall backend to use, iptables or nftables
      --fixed-cidr string                     IPv4 subnet for the default bridge network
      --fixed-cidr-v6 string                  IPv6 subnet for the default bridge network
  -G, --group string                          Group for the unix socket (default "docker")
      --help                                  Print usage
  -H, --host list                             Daemon socket(s) to connect to
      --host-gateway-ip list                  IP addresses that the special 'host-gateway' string in --add-host resolves to.
                                              Defaults to the IP addresses of the default bridge
      --http-proxy string                     HTTP proxy URL to use for outgoing traffic
      --https-proxy string                    HTTPS proxy URL to use for outgoing traffic
      --icc                                   Enable inter-container communication for the default bridge network (default true)
      --init                                  Run an init in the container to forward signals and reap processes
      --init-path string                      Path to the docker-init binary
      --insecure-registry list                Enable insecure registry communication
      --ip ip                                 Host IP for port publishing from the default bridge network (default 0.0.0.0)
      --ip-forward                            Enable IP forwarding in system configuration (default true)
      --ip-forward-no-drop                    Do not set the filter-FORWARD policy to DROP when enabling IP forwarding
      --ip-masq                               Enable IP masquerading for the default bridge network (default true)
      --ip6tables                             Enable addition of ip6tables rules (default true)
      --iptables                              Enable addition of iptables rules (default true)
      --ipv6                                  Enable IPv6 networking for the default bridge network
      --label list                            Set key=value labels to the daemon
      --live-restore                          Enable live restore of docker when containers are still running
      --log-driver string                     Default driver for container logs (default "json-file")
      --log-format string                     Set the logging format ("text"|"json") (default "text")
  -l, --log-level string                      Set the logging level ("debug"|"info"|"warn"|"error"|"fatal") (default "info")
      --log-opt map                           Default log driver options for containers (default map[])
      --max-concurrent-downloads int          Set the max concurrent downloads (default 3)
      --max-concurrent-uploads int            Set the max concurrent uploads (default 5)
      --max-download-attempts int             Set the max download attempts for each pull (default 5)
      --metrics-addr string                   Set default address and port to serve the metrics api on
      --mtu int                               Set the MTU for the default "bridge" network (default 1500)
      --network-control-plane-mtu int         Network Control plane MTU (default 1500)
      --no-new-privileges                     Set no-new-privileges by default for new containers
      --no-proxy string                       Comma-separated list of hosts or IP addresses for which the proxy is skipped
      --node-generic-resource list            Advertise user-defined resource
  -p, --pidfile string                        Path to use for daemon PID file (default "/var/run/docker.pid")
      --raw-logs                              Full timestamps without ANSI coloring
      --registry-mirror list                  Preferred registry mirror
      --rootless                              Enable rootless mode; typically used with RootlessKit
      --seccomp-profile string                Path to seccomp profile. Set to "unconfined" to disable the default seccomp profile (default "builtin")
      --selinux-enabled                       Enable selinux support
      --shutdown-timeout int                  Set the default shutdown timeout (default 15)
  -s, --storage-driver string                 Storage driver to use
      --storage-opt list                      Storage driver options
      --swarm-default-advertise-addr string   Set default address or interface for swarm advertised address
      --tls                                   Use TLS; implied by --tlsverify
      --tlscacert string                      Trust certs signed only by this CA (default "~/.docker/ca.pem")
      --tlscert string                        Path to TLS certificate file (default "~/.docker/cert.pem")
      --tlskey string                         Path to TLS key file (default "~/.docker/key.pem")
      --tlsverify                             Use TLS and verify the remote
      --userland-proxy                        Use userland proxy for loopback traffic (default true)
      --userland-proxy-path string            Path to the userland proxy binary
      --userns-remap string                   User/Group setting for user namespaces
      --validate                              Validate daemon configuration and exit
  -v, --version                               Print version information and quit
```

[]가 있는 옵션은 여러 번 지정할 수 있습니다.

## 설명

`dockerd`는 컨테이너를 관리하는 상주 프로세스입니다. Docker는 데몬과 클라이언트에 서로 다른 바이너리를 사용합니다. 데몬을 실행하려면 `dockerd`를 입력합니다.

디버그 출력과 함께 데몬을 실행하려면 `dockerd --debug`를 사용하거나 [`daemon.json` 파일](#daemon-configuration-file)에 `"debug": true`를 추가합니다.

!!! note "Note"

    **실험적 기능 활성화하기**

    `--experimental` 플래그로 `dockerd`를 시작하거나 `daemon.json` 파일에 `"experimental": true`를 추가하여 실험적 기능을 활성화합니다.

### 환경 변수

다음은 `dockerd` 데몬이 지원하는 환경 변수의 목록입니다. 이러한 환경 변수 중 일부는 Docker 데몬과 `docker` CLI가 모두 지원합니다. `docker` CLI가 지원하는 환경 변수에 대해 알아보려면 [환경 변수](docker/index.md#environment-variables)를 참고하세요.

| 변수                | 설명                                                                                                                                                                                    |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DOCKER_CERT_PATH`  | 인증 키의 위치. 이 변수는 [`docker` CLI](docker/index.md)와 `dockerd` 데몬이 모두 사용합니다. |
| `DOCKER_DRIVER`     | 사용할 스토리지 드라이버. |
| `DOCKER_RAMDISK`    | 설정하면 `pivot_root`를 비활성화합니다. |
| `DOCKER_TLS_VERIFY` | 설정하면 Docker가 TLS를 사용하고 원격 측을 검증합니다. 이 변수는 [`docker` CLI](docker/index.md)와 `dockerd` 데몬이 모두 사용합니다. |
| `DOCKER_TMPDIR`     | 데몬이 생성하는 임시 파일의 위치. |
| `HTTP_PROXY`        | NoProxy로 재정의되지 않는 한 HTTP 요청에 사용할 프록시 URL. 자세한 내용은 [Go 사양](https://pkg.go.dev/golang.org/x/net/http/httpproxy#Config)을 참고하세요. |
| `HTTPS_PROXY`       | NoProxy로 재정의되지 않는 한 HTTPS 요청에 사용할 프록시 URL. 자세한 내용은 [Go 사양](https://pkg.go.dev/golang.org/x/net/http/httpproxy#Config)을 참고하세요. |
| `MOBY_DISABLE_PIGZ` | 이미지를 가져올 때 [`unpigz`](https://linux.die.net/man/1/pigz)가 설치되어 있더라도 이를 사용해 레이어를 병렬로 압축 해제하지 않도록 합니다. |
| `NO_PROXY`          | 프록시에서 제외할 호스트를 지정하는 쉼표로 구분된 값. 자세한 내용은 [Go 사양](https://pkg.go.dev/golang.org/x/net/http/httpproxy#Config)을 참고하세요. |

## 예제

### 프록시 구성

!!! note "Note"

    [Docker Desktop](../../desktop/index.md)을 실행 중이라면 [Docker Desktop 매뉴얼](../../desktop/features/networking/networking-how-tos.md#httphttps-proxy-support)을 참고하세요.

예를 들어 기업 환경에서처럼 HTTP 프록시 서버 뒤에 있는 경우, 이미지 풀이나 푸시 같은 작업에 프록시 서버를 사용하도록 Docker 데몬을 구성해야 할 수 있습니다. 데몬은 세 가지 방법으로 구성할 수 있습니다.

1. 환경 변수(`HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`)를 사용합니다.
2. [데몬 구성 파일](#daemon-configuration-file)의 `http-proxy`, `https-proxy`, `no-proxy` 필드를 사용합니다(Docker Engine 버전 23.0 이상).
3. `--http-proxy`, `--https-proxy`, `--no-proxy` 명령줄 옵션을 사용합니다(Docker Engine 버전 23.0 이상).

명령줄 옵션과 구성 파일 옵션은 환경 변수보다 우선합니다. `systemd`를 사용하는 호스트에서 이러한 환경 변수를 설정하려면 [systemd로 Docker 제어 및 구성하기](../../engine/daemon/proxy.md)를 참고하세요.

### 데몬 소켓 옵션

Docker 데몬은 `unix`, `tcp`, `fd`의 세 가지 소켓 유형을 통해 [Docker Engine API](https://docs.docker.com/reference/api/engine/) 요청을 수신 대기할 수 있습니다.

기본적으로 `unix` 도메인 소켓(또는 IPC 소켓)이 `/var/run/docker.sock`에 생성되며, `root` 권한이나 `docker` 그룹 멤버십이 필요합니다.

Docker 데몬에 원격으로 접근해야 하는 경우 tcp 소켓을 활성화해야 합니다. TCP 소켓을 사용하면 Docker 데몬은 기본적으로 암호화되지 않고 인증되지 않은 직접 접근을 제공합니다. [내장 HTTPS 암호화 소켓](../../engine/security/protect-access.md)을 사용하거나 데몬 앞에 안전한 웹 프록시를 배치하여 데몬을 보호해야 합니다. `-H tcp://0.0.0.0:2375`로 모든 네트워크 인터페이스의 포트 `2375`에서 수신 대기하거나, IP 주소를 사용해 특정 네트워크 인터페이스에서 수신 대기할 수 있습니다(`-H tcp://192.168.59.103:2375`). 관례적으로 데몬과의 암호화되지 않은 통신에는 포트 `2375`를, 암호화된 통신에는 포트 `2376`을 사용합니다.

!!! note "Note"

    HTTPS 암호화 소켓을 사용하는 경우 TLS 버전 1.0 이상만 지원된다는 점에 유의하세요. SSLv3 이하 프로토콜은 보안상의 이유로 지원되지 않습니다.

systemd 기반 시스템에서는 `dockerd -H fd://`로 [systemd 소켓 활성화](https://0pointer.de/blog/projects/socket-activation.html)를 통해 데몬과 통신할 수 있습니다. 대부분의 설정에서는 `fd://`를 사용하면 되지만, `dockerd -H fd://3`처럼 개별 소켓을 지정할 수도 있습니다. 지정한 소켓 활성화 파일을 찾을 수 없으면 데몬이 종료됩니다. Docker 및 systemd와 함께 systemd 소켓 활성화를 사용하는 예시는 [Docker 소스 트리](https://github.com/docker/docker/tree/master/contrib/init/systemd/)에서 찾을 수 있습니다.

여러 `-H` 옵션을 사용해 Docker 데몬이 동시에 여러 소켓에서 수신 대기하도록 구성할 수 있습니다.

아래 예시는 기본 Unix 소켓과 이 호스트의 특정 IP 주소 2개에서 수신 대기하는 데몬을 실행합니다.

```console
$ sudo dockerd -H unix:///var/run/docker.sock -H tcp://192.168.59.106 -H tcp://10.10.10.2
```

Docker 클라이언트는 `DOCKER_HOST` 환경 변수를 따라 클라이언트의 `-H` 플래그를 설정합니다. 다음 명령 중 **하나**를 사용하세요.

```console
$ docker -H tcp://0.0.0.0:2375 ps
```

```console
$ export DOCKER_HOST="tcp://0.0.0.0:2375"

$ docker ps
```

`DOCKER_TLS_VERIFY` 환경 변수를 빈 문자열이 아닌 값으로 설정하는 것은 `--tlsverify` 플래그를 설정하는 것과 같습니다. 다음은 서로 동일합니다.

```console
$ docker --tlsverify ps
# or
$ export DOCKER_TLS_VERIFY=1
$ docker ps
```

Docker 클라이언트는 `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` 환경 변수(또는 해당 소문자 버전)를 따릅니다. `HTTPS_PROXY`는 `HTTP_PROXY`보다 우선합니다.

Docker 클라이언트는 SSH를 통한 원격 데몬 연결을 지원합니다.

```console
$ docker -H ssh://me@example.com:22/var/run/docker.sock ps
$ docker -H ssh://me@example.com:22 ps
$ docker -H ssh://me@example.com ps
$ docker -H ssh://example.com ps
```

SSH 연결을 사용하려면 공개 키 인증으로 원격 호스트에 도달할 수 있도록 `ssh`를 설정해야 합니다. 비밀번호 인증은 지원되지 않습니다. 키가 암호문구로 보호되는 경우 `ssh-agent`를 설정해야 합니다.

#### Docker를 다른 호스트/포트 또는 Unix 소켓에 바인딩하기

!!! warning "Warning"

    기본 `docker` 데몬 바인딩을 TCP 포트나 Unix `docker` 사용자 그룹으로 변경하면 root가 아닌 사용자가 호스트에 대한 root 접근 권한을 얻을 수 있으므로 보안 위험이 발생합니다. `docker`에 대한 접근을 반드시 제어하세요. TCP 포트에 바인딩하면 해당 포트에 접근할 수 있는 모든 사람이 Docker에 대한 전체 접근 권한을 갖게 되므로, 개방된 네트워크에서는 권장되지 않습니다.

`-H`를 사용하면 Docker 데몬이 특정 IP와 포트에서 수신 대기하도록 할 수 있습니다. 기본적으로 root 사용자의 로컬 연결만 허용하도록 `unix:///var/run/docker.sock`에서 수신 대기합니다. 모든 사람에게 접근 권한을 주기 위해 `0.0.0.0:2375`나 특정 호스트 IP로 설정할 수도 있지만, 누군가 데몬이 실행 중인 호스트에 대한 root 접근 권한을 얻을 수 있으므로 권장되지 않습니다.

마찬가지로 Docker 클라이언트는 `-H`를 사용해 사용자 지정 포트에 연결할 수 있습니다. Docker 클라이언트는 기본적으로 Linux에서는 `unix:///var/run/docker.sock`에, Windows에서는 `tcp://127.0.0.1:2376`에 연결합니다.

`-H`는 다음 형식의 호스트 및 포트 지정을 받습니다.

```text
tcp://[host]:[port][path] or unix://path
```

예를 들면 다음과 같습니다.

- `tcp://` -> TLS 암호화가 켜져 있으면 포트 `2376`, 일반 텍스트로 통신하면 포트 `2375`에서 `127.0.0.1`로 TCP 연결
- `tcp://host:2375` -> host:2375에서 TCP 연결
- `tcp://host:2375/path` -> host:2375에서 TCP 연결하고 모든 요청 앞에 경로 추가
- `unix://path/to/socket` -> `path/to/socket`에 위치한 Unix 소켓

`-H`가 비어 있으면 `-H`를 전달하지 않았을 때와 같은 값이 기본값으로 사용됩니다.

`-H`는 TCP 바인딩의 짧은 형식인 `host:`, `host:port`, `:port`도 받습니다.

Docker를 데몬 모드로 실행합니다.

```console
$ sudo <path to>/dockerd -H 0.0.0.0:5555 &
```

`ubuntu` 이미지를 다운로드합니다.

```console
$ docker -H :5555 pull ubuntu
```

예를 들어 TCP와 Unix 소켓 모두에서 수신 대기하려면 `-H`를 여러 번 사용할 수 있습니다.

```console
$ sudo dockerd -H tcp://127.0.0.1:2375 -H unix:///var/run/docker.sock &
# Download an ubuntu image, use default Unix socket
$ docker pull ubuntu
# OR use the TCP port
$ docker -H tcp://127.0.0.1:2375 pull ubuntu
```

### 데몬 스토리지 드라이버

Linux에서 Docker 데몬은 `overlay2`, `fuse-overlayfs`, `btrfs`, `zfs` 등 여러 이미지 레이어 스토리지 드라이버를 지원합니다.

`overlay2`는 현재 지원되는 모든 Linux 배포판에서 권장되는 스토리지 드라이버이며 기본으로 선택됩니다. 다른 스토리지 드라이버를 선호할 강력한 이유가 없다면 `overlay2`를 사용해야 합니다.

스토리지 드라이버와 선택 방법에 대한 자세한 내용은 [스토리지 드라이버 선택하기](../../engine/storage/drivers/select-storage-driver.md)에서 확인할 수 있습니다.

Windows에서 Docker 데몬은 `windowsfilter` 스토리지 드라이버만 지원합니다.

### 스토리지 드라이버별 옵션

특정 스토리지 드라이버는 `--storage-opt` 플래그로 지정하는 옵션으로 구성할 수 있습니다. `zfs`용 옵션은 `zfs`로 시작하고, `btrfs`용 옵션은 `btrfs`로 시작합니다.

#### ZFS 옵션

##### `zfs.fsname`

데몬이 데이터셋을 생성하는 데 사용할 ZFS 파일 시스템을 지정합니다. 기본적으로 `/var/lib/docker`의 ZFS 파일 시스템이 사용됩니다.

###### 예제

```console
$ sudo dockerd -s zfs --storage-opt zfs.fsname=zroot/docker
```

#### Btrfs 옵션

##### `btrfs.min_space`

컨테이너에 사용되는 하위 볼륨을 생성할 때 사용할 최소 크기를 지정합니다. 사용자가 **--storage-opt size** 옵션으로 컨테이너를 생성하거나 실행할 때 btrfs에 디스크 할당량을 사용하는 경우, Docker는 **size**가 **btrfs.min_space**보다 작지 않도록 해야 합니다.

###### 예제

```console
$ sudo dockerd -s btrfs --storage-opt btrfs.min_space=10G
```

#### Overlay2 옵션

##### `overlay2.size`

컨테이너의 기본 최대 크기를 설정합니다. 기반 파일 시스템이 `xfs`이고 `pquota` 마운트 옵션으로 마운트된 경우에만 지원됩니다. 이 조건에서 사용자는 기반 파일 시스템 크기보다 작은 임의의 크기를 전달할 수 있습니다.

###### 예제

```console
$ sudo dockerd -s overlay2 --storage-opt overlay2.size=1G
```

#### Windowsfilter 옵션

##### `size`

컨테이너에 사용되는 샌드박스를 생성할 때 사용할 크기를 지정합니다. 기본값은 20G입니다.

###### 예제

```powershell
C:\> dockerd --storage-opt size=40G
```

### 런타임 옵션

Docker 데몬은 Linux 커널의 `namespaces`, `cgroups`, `SELinux`에 대한 인터페이스로 [OCI](https://github.com/opencontainers/runtime-spec) 호환 런타임(`containerd` 데몬을 통해 호출됨)에 의존합니다.

#### 컨테이너 런타임 구성하기

기본적으로 Docker 데몬은 컨테이너 런타임으로 runc를 사용합니다. 런타임을 추가하도록 데몬을 구성할 수 있습니다.

`PATH`에 설치된 containerd shim은 데몬의 구성을 편집하지 않고도 바로 사용할 수 있습니다. 예를 들어 Kata Containers shim(`containerd-shim-kata-v2`)을 `PATH`에 설치하면 데몬의 구성을 편집하지 않고도 `docker run`에서 해당 런타임을 선택할 수 있습니다.

```console
$ docker run --runtime io.containerd.kata.v2
```

containerd shim을 구현하지 않는 컨테이너 런타임이나 `PATH` 외부에 설치된 containerd shim은 구성 파일이나 `--add-runtime` 명령줄 플래그를 사용해 데몬에 등록해야 합니다.

다른 컨테이너 런타임을 사용하는 방법의 예시는 [대체 컨테이너 런타임](../../engine/daemon/alternative-runtimes.md)을 참고하세요.

##### `daemon.json`을 사용해 런타임 구성하기

데몬의 구성 파일을 사용해 컨테이너 런타임을 등록하고 구성하려면 `runtimes` 아래에 런타임을 항목으로 추가합니다.

```json
{
  "runtimes": {
    "<runtime>": {}
  }
}
```

항목의 키(앞 예시의 `<runtime>`)는 런타임의 이름을 나타냅니다. 이 이름은 `docker run --runtime <runtime>`으로 컨테이너를 실행할 때 참조하는 이름입니다.

런타임 항목에는 런타임의 구성을 지정하는 객체가 들어 있습니다. 객체의 속성은 등록하려는 런타임의 종류에 따라 다릅니다.

- 런타임이 자체 containerd shim을 구현하는 경우, 객체에는 `runtimeType` 필드와 선택적 `options` 필드가 포함되어야 합니다.

    ```json
    {
      "runtimes": {
        "<runtime>": {
          "runtimeType": "<name-or-path>",
          "options": {}
        }
      }
    }
    ```

    [shim 구성하기](#configure-containerd-shims)를 참고하세요.

- 런타임이 runc를 그대로 대체하도록 설계된 경우, 객체에는 `path` 필드와 선택적 `runtimeArgs` 필드가 포함됩니다.

    ```json
    {
      "runtimes": {
        "<runtime>": {
          "path": "/path/to/bin",
          "runtimeArgs": ["...args"]
        }
      }
    }
    ```

    [runc 드롭인 대체 런타임 구성하기](#configure-runc-drop-in-replacements)를 참고하세요.

구성 파일에서 런타임 구성을 변경한 후에는 변경 사항을 적용하기 위해 데몬을 다시 로드하거나 다시 시작해야 합니다.

```console
$ sudo systemctl reload dockerd
```

##### containerd shim 구성하기

등록하려는 런타임이 containerd shim을 구현하거나, runc shim을 사용하는 런타임을 등록하려는 경우 런타임 항목에 다음 형식을 사용합니다.

```json
{
  "runtimes": {
    "<runtime>": {
      "runtimeType": "<name-or-path>",
      "options": {}
    }
  }
}
```

`runtimeType`은 다음 중 하나를 가리킵니다.

- containerd shim의 정규화된 전체 이름.

    shim의 정규화된 전체 이름은 containerd의 CRI 구성에서 런타임을 등록할 때 사용하는 `runtime_type`과 같습니다. 예: `io.containerd.runsc.v1`.

- containerd shim 바이너리의 경로.

    이 옵션은 containerd shim 바이너리를 `PATH` 외부에 설치한 경우에 유용합니다.

`options`는 선택 사항입니다. shim에 사용할 런타임 구성을 지정할 수 있습니다. `options`에 지정할 수 있는 구성 매개변수는 등록하는 런타임에 따라 다릅니다. 대부분의 shim에서 지원되는 구성 옵션은 `TypeUrl`과 `ConfigPath`입니다. 예를 들면 다음과 같습니다.

```json
{
  "runtimes": {
    "gvisor": {
      "runtimeType": "io.containerd.runsc.v1",
      "options": {
        "TypeUrl": "io.containerd.runsc.v1.options",
        "ConfigPath": "/etc/containerd/runsc.toml"
      }
    }
  }
}
```

같은 runtimeType을 사용해 여러 런타임을 구성할 수 있습니다. 예를 들면 다음과 같습니다.

```json
{
  "runtimes": {
    "gvisor-foo": {
      "runtimeType": "io.containerd.runsc.v1",
      "options": {
        "TypeUrl": "io.containerd.runsc.v1.options",
        "ConfigPath": "/etc/containerd/runsc-foo.toml"
      }
    },
    "gvisor-bar": {
      "runtimeType": "io.containerd.runsc.v1",
      "options": {
        "TypeUrl": "io.containerd.runsc.v1.options",
        "ConfigPath": "/etc/containerd/runsc-bar.toml"
      }
    }
  }
}
```

`options` 필드는 `"runtimeType": "io.containerd.runc.v2"`와 함께 사용할 때 특별한 구성 매개변수 집합을 받습니다. runc 매개변수에 대한 자세한 내용은 [CRI 플러그인 구성 가이드](https://github.com/containerd/containerd/blob/v1.7.2/docs/cri/config.md#full-configuration)의 runc 구성 섹션을 참고하세요.

##### runc 드롭인 대체 런타임 구성하기

등록하려는 런타임이 runc를 그대로 대체할 수 있는 경우, 데몬 구성 파일을 사용하거나 `dockerd` cli의 `--add-runtime` 플래그를 사용해 런타임을 등록할 수 있습니다.

구성 파일을 사용하는 경우 항목은 다음 형식을 사용합니다.

```json
{
  "runtimes": {
    "<runtime>": {
      "path": "/path/to/binary",
      "runtimeArgs": ["...args"]
    }
  }
}
```

여기서 `path`는 런타임 실행 파일의 절대 경로이거나 `PATH`에 설치된 실행 파일의 이름입니다.

```json
{
  "runtimes": {
    "runc": {
      "path": "runc"
    }
  }
}
```

`runtimeArgs`를 사용하면 선택적으로 런타임에 추가 인수를 전달할 수 있습니다. 이 형식의 항목은 containerd runc shim을 사용해 사용자 지정 런타임 바이너리를 호출합니다.

`--add-runtime` CLI 플래그를 사용하는 경우 다음 형식을 사용합니다.

```console
$ sudo dockerd --add-runtime <runtime>=<path>
```

명령줄을 통한 런타임 인수 정의는 지원되지 않습니다.

runc 드롭인 대체 런타임의 구성 예시는 [대체 컨테이너 런타임 > youki](../../engine/daemon/alternative-runtimes.md#youki)를 참고하세요.

##### 기본 컨테이너 런타임 구성하기

containerd 런타임 shim의 정규화된 전체 이름이나 등록된 런타임의 이름을 지정할 수 있습니다. 기본 런타임은 데몬 구성 파일을 사용하거나 `dockerd` cli의 `--default-runtime` 플래그를 사용해 지정할 수 있습니다.

구성 파일을 사용하는 경우 항목은 다음 형식을 사용합니다.

```json
{
  "default-runtime": "io.containerd.runsc.v1"
}
```

`--default-runtime` CLI 플래그를 사용하는 경우 다음 형식을 사용합니다.

```console
$ dockerd --default-runtime io.containerd.runsc.v1
```

#### containerd를 독립적으로 실행하기

기본적으로 Docker 데몬은 `containerd`를 자동으로 시작합니다. `containerd` 시작을 제어하려면 `containerd`를 수동으로 시작하고 `--containerd` 플래그를 사용해 `containerd` 소켓의 경로를 전달합니다. 예를 들면 다음과 같습니다.

```console
$ sudo dockerd --containerd /run/containerd/containerd.sock
```

#### cgroup 드라이버 구성하기

`--exec-opt native.cgroupdriver` CLI 플래그를 사용해 런타임이 컨테이너 cgroup을 관리하는 방법을 구성할 수 있습니다.

`cgroupfs` 또는 `systemd`만 지정할 수 있습니다. `systemd`를 지정했는데 사용할 수 없으면 시스템에서 오류가 발생합니다. `native.cgroupdriver` 옵션을 생략하면 cgroup v1 호스트에서는 ` cgroupfs`가 사용되고, systemd를 사용할 수 있는 cgroup v2 호스트에서는 `systemd`가 사용됩니다.

이 예시는 `cgroupdriver`를 `systemd`로 설정합니다.

```console
$ sudo dockerd --exec-opt native.cgroupdriver=systemd
```

이 옵션을 설정하면 데몬이 시작하는 모든 컨테이너에 적용됩니다.

#### 컨테이너 격리 기술 구성하기(Windows)

Windows 컨테이너의 경우 `--exec-opt isolation` 플래그를 사용해 사용할 기본 컨테이너 격리 기술을 지정할 수 있습니다.

다음 예시는 `hyperv`를 기본 격리 기술로 설정합니다.

```console
> dockerd --exec-opt isolation=hyperv
```

데몬 시작 시 격리 값을 지정하지 않으면 기본값은 Windows 클라이언트에서는 `hyperv`, Windows 서버에서는 `process`입니다.

### 데몬 DNS 옵션

모든 Docker 컨테이너의 DNS 서버를 설정하려면 다음을 사용합니다.

```console
$ sudo dockerd --dns 8.8.8.8
```

모든 Docker 컨테이너의 DNS 검색 도메인을 설정하려면 다음을 사용합니다.

```console
$ sudo dockerd --dns-search example.com
```

### 안전하지 않은 레지스트리

이 섹션에서 "레지스트리"는 비공개 레지스트리를 의미하며, `myregistry:5000`은 비공개 레지스트리의 플레이스홀더 예시입니다.

Docker는 비공개 레지스트리를 안전한 레지스트리 또는 안전하지 않은 레지스트리로 간주합니다. 안전한 레지스트리는 TLS를 사용하며, CA 인증서의 사본이 Docker 호스트의 `/etc/docker/certs.d/myregistry:5000/ca.crt`에 배치되어 있습니다. 안전하지 않은 레지스트리는 TLS를 사용하지 않거나(즉, 일반 텍스트 HTTP에서 수신 대기), Docker 데몬이 알지 못하는 CA 인증서로 TLS를 사용합니다. 후자는 `/etc/docker/certs.d/myregistry:5000/` 아래에서 인증서를 찾을 수 없거나 인증서 검증에 실패한 경우(즉, 잘못된 CA) 발생할 수 있습니다.

기본적으로 Docker는 로컬 레지스트리를 제외한 모든 레지스트리가 안전하다고 가정합니다. Docker가 레지스트리를 안전하다고 가정하면 안전하지 않은 레지스트리와 통신할 수 없습니다. 안전하지 않은 레지스트리와 통신하려면 Docker 데몬에 다음 두 가지 형식 중 하나로 `--insecure-registry`를 지정해야 합니다.

* `--insecure-registry myregistry:5000`은 myregistry:5000을 안전하지 않은 것으로 간주해야 한다고 Docker 데몬에 알립니다.
* `--insecure-registry 10.1.0.0/16`은 도메인이 CIDR 구문으로 표현된 서브넷에 속하는 IP 주소로 해석되는 모든 레지스트리를 안전하지 않은 것으로 간주해야 한다고 Docker 데몬에 알립니다.

이 플래그를 여러 번 사용하면 여러 레지스트리를 안전하지 않은 것으로 표시할 수 있습니다.

안전하지 않은 레지스트리가 안전하지 않은 것으로 표시되어 있지 않으면 `docker pull`, `docker push`, `docker search`에서 오류 메시지가 발생하며, 사용자에게 레지스트리를 안전하게 하거나 위에서 설명한 대로 Docker 데몬에 `--insecure-registry` 플래그를 전달하라고 안내합니다.

Docker 1.3.2부터 IP 주소가 127.0.0.0/8 범위에 속하는 로컬 레지스트리는 자동으로 안전하지 않은 것으로 표시됩니다. 향후 변경될 수 있으므로 이에 의존하는 것은 권장되지 않습니다.

`--insecure-registry`를 활성화하는 것, 즉 암호화되지 않은 통신 및/또는 신뢰할 수 없는 통신을 허용하는 것은 로컬 레지스트리를 실행할 때 유용할 수 있습니다. 하지만 이를 사용하면 보안 취약점이 생기므로 테스트 목적으로만 활성화해야 합니다. 보안을 강화하려면 `--insecure-registry`를 활성화하는 대신 시스템의 신뢰할 수 있는 CA 목록에 CA를 추가해야 합니다.

#### 레거시 레지스트리

레거시 v1 프로토콜만 지원하는 레지스트리에 대한 작업은 더 이상 지원되지 않습니다. 구체적으로 데몬은 v1 레지스트리에 대해 푸시, 풀, 로그인을 시도하지 않습니다. 예외로 `search`는 v1 레지스트리에서 여전히 수행할 수 있습니다.

### HTTPS_PROXY 뒤에서 Docker 데몬 실행하기

`HTTPS` 프록시를 사용하는 LAN 내부에서 실행할 때는 프록시의 인증서가 Docker Hub의 인증서를 대체합니다. 이러한 인증서를 Docker 호스트의 구성에 추가해야 합니다.

1. 배포판의 `ca-certificates` 패키지를 설치합니다.
2. 네트워크 관리자에게 프록시의 CA 인증서를 요청하여 `/etc/pki/tls/certs/ca-bundle.crt`에 추가합니다.
3. 그런 다음 `HTTPS_PROXY=http://username:password@proxy:port/ dockerd`로 Docker 데몬을 시작합니다. `username:`과 `password@`는 선택 사항이며, 프록시가 인증을 요구하도록 설정된 경우에만 필요합니다.

이렇게 하면 Docker 데몬의 요청에만 프록시와 인증이 추가됩니다. 이미지를 빌드하고 컨테이너를 실행할 때 프록시를 사용하려면 [프록시 서버를 사용하도록 Docker 구성하기](../../engine/cli/proxy.md)를 참고하세요.

### 기본 컨테이너 중지 타임아웃

`--default-stop-timeout` 플래그는 컨테이너에 `--stop-timeout`이 구성되어 있지 않을 때 컨테이너가 중지되기를 기다리는 시간(초)을 설정합니다. 기본값은 Linux에서 `10`초, Windows에서 `30`초입니다. 값이 `0`이면 기다리지 않고 컨테이너를 강제로 종료합니다. 음수 값은 유효하지 않습니다.

[데몬 구성 파일](#daemon-configuration-file)의 `default-stop-timeout` 옵션으로 타임아웃을 구성할 수도 있습니다. 이 옵션은 데몬을 다시 시작하지 않고 다시 로드할 수 있습니다.

### 기본 `ulimit` 설정

`--default-ulimit` 플래그를 사용하면 모든 컨테이너에 사용할 기본 `ulimit` 옵션을 설정할 수 있습니다. `docker run`의 `--ulimit`과 같은 옵션을 받습니다. 이러한 기본값을 설정하지 않으면 `ulimit` 설정은 Docker 데몬에서 상속됩니다. `docker run`에 전달된 `--ulimit` 옵션은 데몬 기본값을 재정의합니다.

`ulimit` 플래그로 `nproc`을 설정할 때 주의하세요. `nproc`은 Linux에서 컨테이너가 아니라 사용자가 사용할 수 있는 최대 프로세스 수를 설정하도록 설계되었습니다. 자세한 내용은 [`docker run` 레퍼런스](docker/container/run.md#ulimit)를 참고하세요.

### 접근 인가

Docker의 접근 인가는 조직이 구매하거나 직접 빌드할 수 있는 인가 플러그인으로 확장할 수 있습니다. Docker `daemon`을 시작할 때 `--authorization-plugin=PLUGIN_ID` 옵션을 사용해 하나 이상의 인가 플러그인을 설치할 수 있습니다.

```console
$ sudo dockerd --authorization-plugin=plugin1 --authorization-plugin=plugin2,...
```

`PLUGIN_ID` 값은 플러그인의 이름이거나 사양 파일의 경로입니다. 이름을 지정할 수 있는지 경로를 지정할 수 있는지는 플러그인의 구현에 따라 결정됩니다. 사용할 수 있는 플러그인에 대한 정보는 Docker 관리자에게 문의하세요.

플러그인을 설치하면 명령줄이나 Docker의 Engine API를 통해 `daemon`에 보내는 요청을 플러그인이 허용하거나 거부합니다. 플러그인을 여러 개 설치한 경우 요청이 완료되려면 각 플러그인이 순서대로 요청을 허용해야 합니다.

인가 플러그인을 만드는 방법에 대한 자세한 내용은 [인가 플러그인](../../engine/extend/plugins_authorization.md) 섹션을 참고하세요.

### 기본 AppArmor 프로필 구성하기

`--apparmor-profile` 옵션은 Docker의 기본 `docker-default` 컨테이너 프로필에 사용할 AppArmor 프로필 정의의 경로를 설정합니다. 이 옵션은 Linux 호스트에서만 지원됩니다. 파일은 정적 프로필이거나 Go 템플릿일 수 있습니다.

이에 해당하는 `daemon.json` 구성은 다음과 같습니다.

```json
{
  "apparmor-profile": "/etc/docker/apparmor/docker-default"
}
```

변경 사항을 적용하려면 데몬을 다시 시작합니다. 템플릿 값, 안전한 파일 배치, 보안 고려 사항, 확인 방법은 [기본 AppArmor 프로필 사용자 지정하기](../../engine/security/apparmor.md#customize-the-default-profile)를 참고하세요.

### 데몬 사용자 네임스페이스 옵션

Linux 커널의 [사용자 네임스페이스 지원](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)은 프로세스, 즉 컨테이너가 호스트 시스템에서 사용하는 기존의 사용자 및 그룹 범위를 벗어난 고유한 사용자 및 그룹 ID 범위를 가질 수 있게 하여 추가적인 보안을 제공합니다. 가장 중요한 보안 개선 사항 중 하나는 기본적으로 `root` 사용자로 실행되는 컨테이너 프로세스가 컨테이너 내부에서는 예상되는 관리 권한을 갖지만(일부 제한 있음), 호스트에서는 사실상 권한이 없는 `uid`로 매핑된다는 점입니다.

이 기능을 사용하는 방법과 제한 사항에 대한 자세한 내용은 [사용자 네임스페이스로 컨테이너 격리하기](../../engine/security/userns-remap.md)를 참고하세요.

### 호스트 게이트웨이 IP 구성하기

Docker 데몬은 `docker run`과 `docker build` 명령의 `--add-host` 플래그에 사용할 수 있는 특별한 `host-gateway` 값을 지원합니다. 이 값은 호스트의 주소로 해석되므로 컨테이너가 호스트에서 실행 중인 서비스에 연결할 수 있습니다.

기본적으로 `host-gateway`는 기본 브리지의 IPv4 주소로 해석되며, IPv6 주소가 있으면 해당 주소로도 해석됩니다.

dockerd 명령줄 인터페이스의 `--host-gateway-ip` 플래그나 데몬 구성 파일의 `host-gateway-ip` 키를 사용해 다른 IP로 해석되도록 구성할 수 있습니다.

명령줄에서 IPv4 주소와 IPv6 주소를 모두 제공하려면 `--host-gateway-ip` 옵션을 두 번 사용합니다.

데몬 구성 파일에서 주소를 제공하려면 아래와 같이 JSON 배열과 함께 `"host-gateway-ips"`를 사용합니다. 이전 버전의 데몬과의 호환성을 위해 단일 IP 주소를 `"host-gateway-ip"` 옵션에 JSON 문자열로 지정할 수도 있습니다.

```console
$ cat > /etc/docker/daemon.json
{ "host-gateway-ips": ["192.0.2.1", "2001:db8::1111"]}
$ sudo systemctl restart docker
$ docker run -it --add-host host.docker.internal:host-gateway \
  busybox ping host.docker.internal 
PING host.docker.internal (192.0.2.1): 56 data bytes
$ docker run -it --add-host host.docker.internal:host-gateway \
  busybox ping -6 host.docker.internal
PING host.docker.internal (2001:db8::1111): 56 data bytes
```

### CDI 장치 구성하기

Container Device Interface(CDI)는 컨테이너 런타임이 서드파티 장치와 상호 작용할 수 있는 컨테이너를 생성하기 위한 [표준화된](https://github.com/cncf-tags/container-device-interface/blob/main/SPEC.md) 메커니즘입니다.

CDI는 현재 Linux 컨테이너에서만 지원되며 Docker Engine 28.3.0부터 기본적으로 활성화되어 있습니다.

요청한 장치 사양을 데몬의 파일 시스템에서 사용할 수 있으면 Docker 데몬은 CDI 장치를 사용하는 컨테이너 실행을 지원합니다.

기본 사양 디렉터리는 다음과 같습니다.

- 정적 CDI 사양: `/etc/cdi/`
- 생성된 CDI 사양: `/var/run/cdi`

#### 사용자 지정 위치 설정하기

CDI 사양의 사용자 지정 위치를 설정하려면 `daemon.json` 구성 파일의 `cdi-spec-dirs` 옵션이나 `dockerd` CLI의 `--cdi-spec-dir` 플래그를 사용합니다.

```json
{
  "cdi-spec-dirs": ["/etc/cdi/", "/var/run/cdi"]
}
```

`docker info` 명령을 사용해 구성된 CDI 사양 디렉터리를 확인할 수 있습니다.

#### CDI 장치 비활성화하기

이 기능은 기본적으로 활성화되어 있습니다. 비활성화하려면 `daemon.json` 파일에서 `cdi` 옵션을 사용합니다.

```json
"features": {
  "cdi": false
},
```

CDI 장치의 상태를 확인하려면 `docker info`를 실행합니다.

#### 데몬 로깅 형식 {#log-format}

`--log-format` 옵션이나 [데몬 구성 파일](#daemon-configuration-file)의 "log-format" 옵션을 사용하면 데몬이 생성하는 로그의 형식을 설정할 수 있습니다. 로깅 형식은 `--log-format` 명령줄 옵션이나 구성 파일의 "log-format" 필드 중 하나로만 구성해야 합니다. 명령줄 옵션과 구성 파일의 "log-format" 필드를 모두 사용하면 오류가 발생합니다. 이 옵션을 설정하지 않으면 기본값은 "text"입니다.

다음 예시는 `--log-format` 명령줄 옵션을 통해 `json` 형식의 로그를 사용하도록 데몬을 구성합니다.

```console
$ dockerd --log-format=json
# ...
{"level":"info","msg":"API listen on /var/run/docker.sock","time":"2024-09-16T11:06:08.558145428Z"}
```

다음 예시는 "log-format"이 설정된 `daemon.json` 구성 파일을 보여 줍니다.

```json
{
  "log-format": "json"
}
```

### 기타 옵션

IP 마스커레이딩은 주소 변환을 사용해 공인 IP가 없는 컨테이너가 인터넷의 다른 머신과 통신할 수 있게 합니다. 이는 일부 네트워크 토폴로지를 방해할 수 있으며, `--ip-masq=false`로 비활성화할 수 있습니다.

Docker는 Docker 데이터 디렉터리(`/var/lib/docker`)와 `/var/lib/docker/tmp`에 대한 소프트 링크를 지원합니다. `DOCKER_TMPDIR`과 데이터 디렉터리는 다음과 같이 설정할 수 있습니다.

```console
$ export DOCKER_TMPDIR=/mnt/disk2/tmp
$ sudo -E dockerd --data-root /var/lib/docker -H unix://
```

#### 기본 cgroup 부모

`--cgroup-parent` 옵션을 사용하면 컨테이너의 기본 cgroup 부모를 설정할 수 있습니다. 이 옵션을 설정하지 않으면 기본값은 cgroupfs 드라이버의 경우 `/docker`, systemd cgroup 드라이버의 경우 `system.slice`입니다.

cgroup이 슬래시(`/`)로 시작하면 루트 cgroup 아래에 cgroup이 생성되고, 그렇지 않으면 데몬 cgroup 아래에 cgroup이 생성됩니다.

데몬이 `daemoncgroup` cgroup에서 실행 중이라고 가정하면, `--cgroup-parent=/foobar`는 `/sys/fs/cgroup/memory/foobar`에 cgroup을 생성하고, `--cgroup-parent=foobar`를 사용하면 `/sys/fs/cgroup/memory/daemoncgroup/foobar`에 cgroup을 생성합니다.

systemd cgroup 드라이버에는 `--cgroup-parent`에 대한 다른 규칙이 있습니다. systemd는 슬라이스로 계층을 나타내며 슬라이스의 이름은 트리에서의 위치를 인코딩합니다. 따라서 systemd cgroup의 `--cgroup-parent`는 슬라이스 이름이어야 합니다. 이름은 대시로 구분된 일련의 이름으로 구성될 수 있으며, 이는 루트 슬라이스에서 해당 슬라이스까지의 경로를 나타냅니다. 예를 들어 `--cgroup-parent=user-a-b.slice`는 컨테이너의 메모리 cgroup이 `/sys/fs/cgroup/memory/user.slice/user-a.slice/user-a-b.slice/docker-<id>.scope`에 생성됨을 의미합니다.

이 설정은 `docker create`와 `docker run`의 `--cgroup-parent` 옵션을 사용해 컨테이너별로 설정할 수도 있으며, 이 경우 데몬의 `--cgroup-parent` 옵션보다 우선합니다.

#### 데몬 메트릭

`--metrics-addr` 옵션은 메트릭 API를 제공할 TCP 주소를 받습니다.

`localhost:9323`에서 메트릭 API를 제공하려면 `--metrics-addr 127.0.0.1:9323`을 지정합니다. 그러면 `127.0.0.1:9323/metrics`의 API에 요청을 보내 [prometheus](https://prometheus.io/docs/instrumenting/exposition_formats/) 형식의 메트릭을 받을 수 있습니다.

포트 `9323`은 다른 Prometheus 익스포터 및 서비스와의 충돌을 피하기 위한 [Docker 메트릭과 연결된 기본 포트](https://github.com/prometheus/prometheus/wiki/Default-port-allocations)입니다.

Prometheus 서버를 실행 중이라면 이 주소를 스크레이프 구성에 추가하여 Prometheus가 Docker의 메트릭을 수집하도록 할 수 있습니다. 자세한 내용은 [Prometheus로 Docker 메트릭 수집하기](../../engine/daemon/prometheus.md)를 참고하세요.

#### 노드 Generic 리소스

`--node-generic-resources` 옵션은 Swarm 클러스터에서 사용자 정의 리소스를 공고할 수 있게 하는 키-값 쌍(`key=value`)의 목록을 받습니다.

현재 예상되는 사용 사례는 NVIDIA GPU를 공고하여 `NVIDIA-GPU=[0-16]`을 요청하는 서비스가 태스크를 실행하기에 충분한 GPU가 있는 노드에 배치되도록 하는 것입니다.

사용 예시:

```json
{
  "node-generic-resources": [
    "NVIDIA-GPU=UUID1",
    "NVIDIA-GPU=UUID2"
  ]
}
```

### 데몬의 기능 활성화하기(--feature) {#feature}

`--feature` 옵션을 사용하면 데몬의 기능을 활성화하거나 비활성화할 수 있습니다. 이 옵션은 [daemon.json 구성 파일](#daemon-configuration-file)의 "features" 필드에 해당합니다. 기능은 `--feature` 명령줄 옵션이나 구성 파일의 "features" 필드 중 하나로만 구성해야 합니다. 명령줄 옵션과 구성 파일의 "features" 필드를 모두 사용하면 오류가 발생합니다. 여러 기능을 구성하려면 feature 옵션을 여러 번 지정할 수 있습니다. `--feature` 옵션은 이름과 선택적 불리언 값을 받습니다. 값을 생략하면 기본값은 `true`입니다.

다음 예시는 `cdi`와 `containerd-snapshotter` 기능을 활성화하여 데몬을 실행합니다. `cdi` 옵션에는 값이 제공됩니다.

```console
$ dockerd --feature cdi=true --feature containerd-snapshotter
```

다음은 `daemon.json` 구성 파일을 사용하는 동일한 예시입니다.

```json
{
  "features": {
    "cdi": true,
    "containerd-snapshotter": true
  }
}
```

### 데몬 구성 파일

`--config-file` 옵션을 사용하면 데몬의 모든 구성 옵션을 JSON 형식으로 설정할 수 있습니다. 이 파일은 플래그 이름과 같은 이름을 키로 사용합니다. 단, 여러 항목을 허용하는 플래그의 경우 플래그 이름의 복수형을 사용합니다(예: `label` 플래그의 경우 `labels`).

구성 파일에 설정한 옵션은 플래그로 설정한 옵션과 충돌해서는 안 됩니다. 값에 관계없이 파일과 플래그 사이에 중복된 옵션이 있으면 Docker 데몬이 시작되지 않습니다. 이는 의도된 동작이며, 구성을 다시 로드할 때 도입된 변경 사항이 조용히 무시되는 것을 방지합니다. 예를 들어 구성 파일에서 데몬 레이블을 설정하고 `--label` 플래그로도 데몬 레이블을 설정하면 데몬이 시작되지 않습니다. 파일에 없는 옵션은 데몬이 시작될 때 무시됩니다.

`--validate` 옵션을 사용하면 Docker 데몬을 시작하지 않고 구성 파일의 유효성을 검사할 수 있습니다. 구성 파일이 유효하지 않으면 0이 아닌 종료 코드가 반환됩니다.

```console
$ dockerd --validate --config-file=/tmp/valid-config.json
configuration OK

$ echo $?
0

$ dockerd --validate --config-file /tmp/invalid-config.json
unable to configure the Docker daemon with file /tmp/invalid-config.json: the following directives don't match any configuration option: unknown-option

$ echo $?
1
```

##### Linux의 경우

Linux에서 구성 파일의 기본 위치는 `/etc/docker/daemon.json`입니다. 파일이 존재하지 않으면 먼저 생성해야 합니다. 기본이 아닌 위치를 지정하려면 `--config-file` 플래그를 사용합니다.

다음은 Linux에서 허용되는 구성 옵션의 전체 예시입니다.

```json
{
  "allow-direct-routing": false,
  "apparmor-profile": "",
  "authorization-plugins": [],
  "bip": "",
  "bip6": "",
  "bridge": "",
  "bridge-accept-fwmark": "",
  "builder": {
    "gc": {
      "enabled": true,
      "defaultReservedSpace": "10GB",
      "policy": [
        { "maxUsedSpace": "512MB", "keepDuration": "48h", "filter": [ "type=source.local" ] },
        { "reservedSpace": "10GB", "maxUsedSpace": "100GB", "keepDuration": "1440h" },
        { "reservedSpace": "50GB", "minFreeSpace": "20GB", "maxUsedSpace": "200GB", "all": true }
      ]
    }
  },
  "cgroup-parent": "",
  "containerd": "/run/containerd/containerd.sock",
  "containerd-namespace": "docker",
  "containerd-plugins-namespace": "docker-plugins",
  "data-root": "",
  "debug": true,
  "default-address-pools": [
    {
      "base": "172.30.0.0/16",
      "size": 24
    },
    {
      "base": "172.31.0.0/16",
      "size": 24
    }
  ],
  "default-cgroupns-mode": "private",
  "default-gateway": "",
  "default-gateway-v6": "",
  "default-network-opts": {},
  "default-runtime": "runc",
  "default-shm-size": "64M",
  "default-stop-timeout": 10,
  "default-ulimits": {
    "nofile": {
      "Hard": 64000,
      "Name": "nofile",
      "Soft": 64000
    }
  },
  "dns": [],
  "dns-opts": [],
  "dns-search": [],
  "exec-opts": [],
  "exec-root": "",
  "experimental": false,
  "features": {
    "cdi": true,
    "containerd-snapshotter": true
  },
  "firewall-backend": "",
  "fixed-cidr": "",
  "fixed-cidr-v6": "",
  "group": "",
  "host-gateway-ip": "",
  "hosts": [],
  "proxies": {
    "http-proxy": "http://proxy.example.com:80",
    "https-proxy": "https://proxy.example.com:443",
    "no-proxy": "*.test.example.com,.example.org"
  },
  "icc": false,
  "init": false,
  "init-path": "/usr/libexec/docker-init",
  "insecure-registries": [],
  "ip": "0.0.0.0",
  "ip-forward": false,
  "ip-masq": false,
  "iptables": false,
  "ip6tables": false,
  "ipv6": false,
  "labels": [],
  "live-restore": true,
  "log-driver": "json-file",
  "log-format": "text",
  "log-level": "",
  "log-opts": {
    "cache-disabled": "false",
    "cache-max-file": "5",
    "cache-max-size": "20m",
    "cache-compress": "true",
    "env": "os,customer",
    "labels": "somelabel",
    "max-file": "5",
    "max-size": "10m"
  },
  "max-concurrent-downloads": 3,
  "max-concurrent-uploads": 5,
  "max-download-attempts": 5,
  "mtu": 0,
  "no-new-privileges": false,
  "node-generic-resources": [
    "NVIDIA-GPU=UUID1",
    "NVIDIA-GPU=UUID2"
  ],
  "pidfile": "",
  "raw-logs": false,
  "registry-mirrors": [],
  "runtimes": {
    "cc-runtime": {
      "path": "/usr/bin/cc-runtime"
    },
    "custom": {
      "path": "/usr/local/bin/my-runc-replacement",
      "runtimeArgs": [
        "--debug"
      ]
    }
  },
  "seccomp-profile": "",
  "selinux-enabled": false,
  "shutdown-timeout": 15,
  "storage-driver": "",
  "storage-opts": [],
  "swarm-default-advertise-addr": "",
  "tls": true,
  "tlscacert": "",
  "tlscert": "",
  "tlskey": "",
  "tlsverify": true,
  "userland-proxy": false,
  "userland-proxy-path": "/usr/libexec/docker-proxy",
  "userns-remap": ""
}
```

!!! note "Note"

    데몬을 시작할 때 이미 플래그로 설정한 옵션은 `daemon.json`에 설정할 수 없습니다. systemd를 사용해 Docker 데몬을 시작하는 시스템에서는 `-H`가 이미 설정되어 있으므로 `daemon.json`의 `hosts` 키를 사용해 수신 대기 주소를 추가할 수 없습니다. systemd 드롭인 파일을 사용해 데몬을 구성하는 방법의 예시는 [사용자 지정 Docker 데몬 옵션](../../engine/daemon/proxy.md#systemd-unit-file)을 참고하세요.

##### Windows의 경우

Windows에서 구성 파일의 기본 위치는 `%programdata%\docker\config\daemon.json`입니다. 파일이 존재하지 않으면 먼저 생성해야 합니다. 기본이 아닌 위치를 지정하려면 `--config-file` 플래그를 사용합니다.

다음은 Windows에서 허용되는 구성 옵션의 전체 예시입니다.

```json
{
  "authorization-plugins": [],
  "bridge": "",
  "containerd": "\\\\.\\pipe\\containerd-containerd",
  "containerd-namespace": "docker",
  "containerd-plugins-namespace": "docker-plugins",
  "data-root": "",
  "debug": true,
  "default-network-opts": {},
  "default-runtime": "",
  "default-stop-timeout": 30,
  "default-ulimits": {},
  "dns": [],
  "dns-opts": [],
  "dns-search": [],
  "exec-opts": [],
  "experimental": false,
  "features": {},
  "fixed-cidr": "",
  "group": "",
  "host-gateway-ip": "",
  "hosts": [],
  "insecure-registries": [],
  "labels": [],
  "log-driver": "",
  "log-format": "text",
  "log-level": "",
  "max-concurrent-downloads": 3,
  "max-concurrent-uploads": 5,
  "max-download-attempts": 5,
  "mtu": 0,
  "pidfile": "",
  "raw-logs": false,
  "registry-mirrors": [],
  "shutdown-timeout": 15,
  "storage-driver": "",
  "storage-opts": [],
  "swarm-default-advertise-addr": "",
  "tlscacert": "",
  "tlscert": "",
  "tlskey": "",
  "tlsverify": true
}
```

`default-runtime` 옵션은 기본적으로 설정되어 있지 않으며, 이 경우 dockerd가 런타임을 자동으로 감지합니다. 이 감지는 `containerd` 플래그의 설정 여부를 기준으로 합니다.

허용되는 값은 다음과 같습니다.

- `com.docker.hcsshim.v1` - Windows 지원이 처음 추가된 이후 Docker가 사용해 온 내장 런타임이며 Windows의 v1 HCS API를 사용합니다.
- `io.containerd.runhcs.v1` - containerd `runhcs` shim을 사용해 컨테이너를 실행하며 Windows의 v2 HCS API를 사용합니다.

#### 기능 옵션

`daemon.json`의 선택적 필드 `features`를 사용하면 특정 데몬 기능을 활성화하거나 비활성화할 수 있습니다.

```json
{
  "features": {
    "some-feature": true,
    "some-disabled-feature-enabled-by-default": false
  }
}
```

기능 옵션의 목록은 다음과 같습니다.

- `containerd-snapshotter`: `true`로 설정하면 데몬은 이미지와 컨테이너 데이터를 저장하는 데 기존 스토리지 드라이버 대신 containerd 스냅샷터를 사용합니다. 자세한 내용은 [containerd 스토리지](../../engine/storage/containerd.md)를 참고하세요.
- `windows-dns-proxy`: `true`로 설정하면 데몬의 내부 DNS 리졸버가 요청을 외부 서버로 전달합니다. 이 설정이 없어도 컨테이너에서 실행되는 대부분의 애플리케이션은 컨테이너 자체에 구성된 보조 DNS 서버를 사용할 수 있지만, `nslookup`은 외부 이름을 해석할 수 없습니다. 현재 기본값은 `false`이며, 향후 릴리스에서 `true`로 변경됩니다. 이 옵션은 Windows에서만 허용됩니다.

    !!! warning "Warning"

        `windows-dns-proxy` 기능 플래그는 향후 릴리스에서 제거됩니다.

#### 구성 다시 로드 동작

일부 옵션은 프로세스를 다시 시작하지 않고도 데몬이 실행 중일 때 다시 구성할 수 있습니다. 데몬은 다시 로드하기 위해 Linux에서는 `SIGHUP` 시그널을, Windows에서는 키가 `Global\docker-daemon-config-$PID`인 전역 이벤트를 사용합니다. 구성 파일의 옵션을 수정할 수 있지만, 데몬은 여전히 지정된 CLI 플래그와 충돌하는 설정이 있는지 확인합니다. 충돌이 있으면 데몬은 자신을 다시 구성하지 못하지만 실행을 중지하지는 않습니다.

현재 다시 구성할 수 있도록 지원되는 옵션의 목록은 다음과 같습니다.

| 옵션                               | 설명                                                                                                        |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `debug`                            | 데몬의 디버그 모드를 전환합니다. |
| `labels`                           | 데몬 레이블을 새 레이블 집합으로 대체합니다. |
| `live-restore`                     | [라이브 복원](../../engine/daemon/live-restore.md)을 전환합니다. |
| `max-concurrent-downloads`         | 각 풀의 최대 동시 다운로드 수를 구성합니다. |
| `max-concurrent-uploads`           | 각 푸시의 최대 동시 업로드 수를 구성합니다. |
| `max-download-attempts`            | 각 풀의 최대 다운로드 시도 횟수를 구성합니다. |
| `default-runtime`                  | 컨테이너를 생성할 때 런타임을 지정하지 않은 경우 사용할 런타임을 구성합니다. |
| `default-stop-timeout`             | 컨테이너별 타임아웃이 없는 컨테이너를 중지할 때의 타임아웃을 구성합니다. |
| `runtimes`                         | 컨테이너를 실행하는 데 사용할 수 있는 OCI 런타임의 목록을 구성합니다. |
| `authorization-plugin`             | 사용할 인가 플러그인을 지정합니다. |
| `insecure-registries`              | 데몬이 안전하지 않은 것으로 간주해야 하는 레지스트리의 목록을 지정합니다. |
| `registry-mirrors`                 | 레지스트리 미러의 목록을 지정합니다. |
| `shutdown-timeout`                 | 모든 컨테이너를 종료하기 위한 새 타임아웃으로 데몬의 기존 구성 타임아웃을 구성합니다. |
| `features`                         | 특정 기능을 활성화하거나 비활성화합니다. |

### 여러 데몬 실행하기

!!! note "Note"

    단일 호스트에서 여러 데몬을 실행하는 것은 실험적인 기능으로 간주됩니다. 해결되지 않은 문제가 발생할 수 있으며, 경우에 따라 예상대로 작동하지 않을 수 있습니다.

이 섹션에서는 단일 호스트에서 여러 Docker 데몬을 실행하는 방법을 설명합니다. 여러 데몬을 실행하려면 각 데몬이 같은 호스트의 다른 데몬과 충돌하지 않도록 구성해야 합니다. 이러한 옵션은 플래그로 제공하거나 [데몬 구성 파일](#daemon-configuration-file)을 사용해 설정할 수 있습니다.

각 데몬에 대해 다음 데몬 옵션을 구성해야 합니다.

```text
-b, --bridge=                          Attach containers to a network bridge
--exec-root=/var/run/docker            Root of the Docker execdriver
--data-root=/var/lib/docker            Root of persisted Docker data
-p, --pidfile=/var/run/docker.pid      Path to use for daemon PID file
-H, --host=[]                          Daemon socket(s) to connect to
--iptables=true                        Enable addition of iptables rules
--config-file=/etc/docker/daemon.json  Daemon configuration file
--tlscacert="~/.docker/ca.pem"         Trust certs signed only by this CA
--tlscert="~/.docker/cert.pem"         Path to TLS certificate file
--tlskey="~/.docker/key.pem"           Path to TLS key file
```

데몬마다 이러한 플래그에 다른 값을 사용하면 같은 호스트에서 문제없이 실행할 수 있습니다. 이러한 옵션의 의미를 이해하고 올바르게 사용하는 것이 중요합니다.

- `-b, --bridge=` 플래그는 기본 브리지 네트워크로 `docker0`으로 설정됩니다. 이 네트워크는 Docker를 설치할 때 자동으로 생성됩니다. 기본값을 사용하지 않는 경우 브리지를 수동으로 생성하고 구성하거나 'none'으로 설정해야 합니다: `--bridge=none`
- `--exec-root`는 컨테이너 상태가 저장되는 경로입니다. 기본값은 `/var/run/docker`입니다. 여기에 실행 중인 데몬의 경로를 지정합니다.
- `--data-root`는 이미지, 볼륨, 클러스터 상태 같은 영구 데이터가 저장되는 경로입니다. 기본값은 `/var/lib/docker`입니다. 다른 데몬과의 충돌을 피하려면 각 데몬에 대해 이 매개변수를 별도로 설정합니다.
- `-p, --pidfile=/var/run/docker.pid`는 데몬의 프로세스 ID가 저장되는 경로입니다. 여기에 PID 파일의 경로를 지정합니다.
- `--host=[]`는 Docker 데몬이 클라이언트 연결을 수신 대기하는 위치를 지정합니다. 지정하지 않으면 기본값은 `/var/run/docker.sock`입니다.
- `--iptables=false`는 Docker 데몬이 iptables 규칙을 추가하지 못하게 합니다. 여러 데몬이 iptables 규칙을 관리하면 다른 데몬이 설정한 규칙을 덮어쓸 수 있습니다. 이 옵션을 비활성화하면 컨테이너 포트를 노출하기 위해 iptables 규칙을 수동으로 추가해야 한다는 점에 유의하세요. Docker가 iptables 규칙을 추가하지 못하게 하면 `--ip-masq`를 `true`로 설정하더라도 Docker는 IP 마스커레이딩 규칙도 추가하지 않습니다. IP 마스커레이딩 규칙이 없으면 기본 브리지 이외의 네트워크를 사용할 때 Docker 컨테이너가 외부 호스트나 인터넷에 연결할 수 없습니다.
- `--config-file=/etc/docker/daemon.json`은 구성 파일이 저장되는 경로입니다. 데몬 플래그 대신 사용할 수 있습니다. 각 데몬의 경로를 지정합니다.
- `--tls*` Docker 데몬은 암호화되고 인증된 원격 연결을 강제하는 `--tlsverify` 모드를 지원합니다. `--tls*` 옵션을 사용하면 개별 데몬에 특정 인증서를 사용할 수 있습니다.

네트워크 없이 Docker 데몬의 별도 "부트스트랩" 인스턴스를 실행하는 예시 스크립트:

```console
$ sudo dockerd \
        -H unix:///var/run/docker-bootstrap.sock \
        -p /var/run/docker-bootstrap.pid \
        --iptables=false \
        --ip-masq=false \
        --bridge=none \
        --data-root=/var/lib/docker-bootstrap \
        --exec-root=/var/run/docker-bootstrap
```

### 기본 네트워크 옵션

`daemon.json` 구성 파일의 `default-network-opts` 키와 이에 해당하는 `--default-network-opt` CLI 플래그를 사용하면 새 네트워크의 네트워크 드라이버 옵션에 대한 기본값을 지정할 수 있습니다.

다음 예시는 `daemon.json` 파일을 사용해 `bridge` 드라이버의 옵션을 구성하는 방법을 보여 줍니다.

```json
{
  "default-network-opts": {
    "bridge": {
      "com.docker.network.bridge.host_binding_ipv4": "127.0.0.1",
      "com.docker.network.driver.mtu": "1234"
    }
  }
}
```

이 예시는 `bridge` 네트워크 드라이버를 사용합니다. 사용 가능한 드라이버 옵션의 개요는 [브리지 네트워크 드라이버 페이지](../../engine/network/drivers/bridge.md#options)를 참고하세요.

구성을 변경하고 데몬을 다시 시작하면, 새로 생성하는 네트워크는 이러한 옵션 구성을 기본값으로 사용합니다.

```console
$ docker network create mynet
$ docker network inspect mynet --format "{{json .Options}}"
{"com.docker.network.bridge.host_binding_ipv4":"127.0.0.1","com.docker.network.driver.mtu":"1234"}
```

이 데몬 구성을 변경해도 기존 네트워크에는 영향을 주지 않는다는 점에 유의하세요.

`--default-network-opt` CLI 플래그는 테스트와 디버깅에 유용하지만, 영구적인 데몬 구성에는 `daemon.json` 파일을 사용하는 것이 좋습니다. CLI 플래그는 `driver=opt=value` 형식의 값을 받습니다. 예를 들면 다음과 같습니다.

```console
$ sudo dockerd \
  --default-network-opt bridge=com.docker.network.bridge.host_binding_ipv4=127.0.0.1 \
  --default-network-opt bridge=com.docker.network.driver.mtu=1234
```
