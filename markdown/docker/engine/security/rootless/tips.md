<!-- 원문: https://docs.docker.com/engine/security/rootless/tips/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 팁

## 고급 사용법

### 데몬

=== "With systemd (Highly recommended)"

    systemd 유닛 파일은 `~/.config/systemd/user/docker.service`로 설치됩니다.

    `systemctl --user`를 사용해 데몬의 수명 주기를 관리합니다.

    ```console
    $ systemctl --user start docker
    ```

    시스템이 시작될 때 데몬을 시작하려면 systemd 서비스와 lingering을 활성화합니다.

    ```console
    $ systemctl --user enable docker
    $ sudo loginctl enable-linger $(whoami)
    ```

    `User=` 지시자를 사용하더라도 루트리스 Docker를 systemd 전체 서비스(`/etc/systemd/system/docker.service`)로 시작하는 것은 지원되지 않습니다.

=== "Without systemd"

    systemd 없이 데몬을 직접 실행하려면 `dockerd` 대신 `dockerd-rootless.sh`를 실행해야 합니다.

    다음 환경 변수를 설정해야 합니다.

    - `$HOME`: 홈 디렉터리
    - `$XDG_RUNTIME_DIR`: 예상된 사용자만 접근할 수 있는 임시 디렉터리(예: `~/.docker/run`). 이 디렉터리는 호스트를 종료할 때마다 제거해야 합니다. 디렉터리는 tmpfs에 있어도 되지만 `/tmp` 아래에 있으면 안 됩니다. 이 디렉터리를 `/tmp` 아래에 두면 TOCTOU 공격에 취약할 수 있습니다.

디렉터리 경로와 관련해 다음 사항에 유의하는 것이 중요합니다.

- 소켓 경로는 기본적으로 `$XDG_RUNTIME_DIR/docker.sock`으로 설정됩니다. `$XDG_RUNTIME_DIR`은 일반적으로 `/run/user/$UID`로 설정됩니다.
- 데이터 디렉터리는 기본적으로 `~/.local/share/docker`로 설정됩니다. 데이터 디렉터리는 NFS에 있으면 안 됩니다.
- 데몬 구성 디렉터리는 기본적으로 `~/.config/docker`로 설정됩니다. 이 디렉터리는 클라이언트가 사용하는 `~/.docker`와 다릅니다.

### 클라이언트

Docker Engine v23.0부터 `dockerd-rootless-setuptool.sh install`은 `rootless` 컨텍스트를 사용하도록 `docker` CLI를 자동으로 구성합니다.

Docker Engine v23.0 이전에는 사용자가 소켓 경로나 CLI 컨텍스트를 명시적으로 지정해야 했습니다.

`$DOCKER_HOST`를 사용해 소켓 경로를 지정하려면 다음과 같이 합니다.

```console
$ export DOCKER_HOST=unix://$XDG_RUNTIME_DIR/docker.sock
$ docker run -d -p 8080:80 nginx
```

`docker context`를 사용해 CLI 컨텍스트를 지정하려면 다음과 같이 합니다.

```console
$ docker context use rootless
rootless
Current context is now "rootless"
$ docker run -d -p 8080:80 nginx
```

## 모범 사례

### Docker 안의 루트리스 Docker

"루트 권한이 있는" Docker 안에서 루트리스 Docker를 실행하려면 `docker:<version>-dind` 대신 `docker:<version>-dind-rootless` 이미지를 사용합니다.

```console
$ docker run -d --name dind-rootless --privileged docker:25.0-dind-rootless
```

`docker:<version>-dind-rootless` 이미지는 루트가 아닌 사용자(UID 1000)로 실행됩니다. 하지만 seccomp, AppArmor, 마운트 마스크를 비활성화하려면 `--privileged`가 필요합니다.

### TCP를 통해 Docker API 소켓 노출하기

TCP를 통해 Docker API 소켓을 노출하려면 `DOCKERD_ROOTLESS_ROOTLESSKIT_FLAGS="-p 0.0.0.0:2376:2376/tcp"`와 함께 `dockerd-rootless.sh`를 시작해야 합니다.

```console
$ DOCKERD_ROOTLESS_ROOTLESSKIT_FLAGS="-p 0.0.0.0:2376:2376/tcp" \
  dockerd-rootless.sh \
  -H tcp://0.0.0.0:2376 \
  --tlsverify --tlscacert=ca.pem --tlscert=cert.pem --tlskey=key.pem
```

### SSH를 통해 Docker API 소켓 노출하기

SSH를 통해 Docker API 소켓을 노출하려면 원격 호스트에 `$DOCKER_HOST`가 설정되어 있어야 합니다.

```console
$ ssh -l <REMOTEUSER> <REMOTEHOST> 'echo $DOCKER_HOST'
unix:///run/user/1001/docker.sock
$ docker -H ssh://<REMOTEUSER>@<REMOTEHOST> run ...
```

### ping 패킷 라우팅하기

일부 배포판에서는 `ping`이 기본적으로 동작하지 않습니다.

`ping`을 사용할 수 있게 하려면 `/etc/sysctl.conf`(또는 `/etc/sysctl.d`)에 `net.ipv4.ping_group_range = 0   2147483647`을 추가하고 `sudo sysctl --system`을 실행합니다.

### 특권 포트 노출하기

특권 포트(1024 미만)를 노출하려면 `rootlesskit` 바이너리에 `CAP_NET_BIND_SERVICE`를 설정하고 데몬을 다시 시작합니다.

```console
$ sudo setcap cap_net_bind_service=ep $(which rootlesskit)
$ systemctl --user restart docker
```

또는 `/etc/sysctl.conf`(또는 `/etc/sysctl.d`)에 `net.ipv4.ip_unprivileged_port_start=0`을 추가하고 `sudo sysctl --system`을 실행합니다.

### 자원 제한하기

`--cpus`, `--memory`, `--pids-limit` 같은 cgroup 관련 `docker run` 플래그로 자원을 제한하는 것은 cgroup v2와 systemd로 실행할 때만 지원됩니다. cgroup v2를 활성화하려면 [cgroup 버전 변경하기](../../containers/runmetrics.md)를 참고하세요.

`docker info`의 `Cgroup Driver`에 `none`이 표시되면 조건이 충족되지 않은 것입니다. 이 조건이 충족되지 않으면 루트리스 모드는 cgroup 관련 `docker run` 플래그를 무시합니다. 해결 방법은 [cgroup 없이 자원 제한하기](#limiting-resources-without-cgroup)를 참고하세요.

`docker info`의 `Cgroup Driver`에 `systemd`가 표시되면 조건이 충족된 것입니다. 하지만 일반적으로 루트가 아닌 사용자에게는 기본적으로 `memory`와 `pids` 컨트롤러만 위임됩니다.

```console
$ cat /sys/fs/cgroup/user.slice/user-$(id -u).slice/user@$(id -u).service/cgroup.controllers
memory pids
```

모든 컨트롤러의 위임을 허용하려면 systemd 구성을 변경합니다.

```console
$ sudo mkdir -p /etc/systemd/system/user@.service.d
```

`/etc/systemd/system/user@.service.d/delegate.conf`를 만듭니다.

```ini
[Service]
Delegate=cpu cpuset io memory pids
```

그런 다음 systemd를 다시 로드합니다.

```console
$ sudo systemctl daemon-reload
```

!!! note "Note"

    `cpuset`을 위임하려면 systemd 244 이상이 필요합니다.

#### cgroup 없이 자원 제한하기

cgroup을 사용할 수 없을 때도 전통적인 `ulimit`과 [`cpulimit`](https://github.com/opsengine/cpulimit)을 사용할 수 있습니다. 하지만 이들은 컨테이너 단위가 아니라 프로세스 단위로 동작하며 컨테이너 프로세스가 임의로 비활성화할 수 있습니다.

예를 들면 다음과 같습니다.

- CPU 사용량을 0.5코어로 제한하려면(`docker run --cpus 0.5`와 비슷함) `docker run <IMAGE> cpulimit --limit=50 --include-children <COMMAND>`를 사용합니다.
- 최대 VSZ를 64MiB로 제한하려면(`docker run --memory 64m`과 비슷함) `docker run <IMAGE> sh -c "ulimit -v 65536; <COMMAND>"`를 사용합니다.

- 네임스페이스의 UID 2000당 최대 프로세스 수를 100으로 제한하려면(`docker run --pids-limit=100`과 비슷함) `docker run --user 2000 --ulimit nproc=100 <IMAGE> <COMMAND>`를 사용합니다.
