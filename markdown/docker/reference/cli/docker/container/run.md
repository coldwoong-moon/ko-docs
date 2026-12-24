<!-- 원문: https://docs.docker.com/reference/cli/docker/container/run/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container run

| 설명 | 이미지에서 새 컨테이너 생성 및 실행 |
| - | - |
| **사용법** | `docker container run [OPTIONS] IMAGE [COMMAND] [ARG...]` |
| **별칭** | `docker run` |

## 설명

`docker run` 명령은 새 컨테이너에서 명령을 실행하며, 필요한 경우 이미지를 풀하고 컨테이너를 시작합니다.

`docker start`를 사용하면 이전의 모든 변경 사항이 그대로 유지된 상태로 중지된 컨테이너를 다시 시작할 수 있습니다. 중지된 컨테이너를 포함한 모든 컨테이너의 목록을 보려면 `docker ps -a`를 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--add-host`](#add-host) |  | 사용자 지정 호스트-IP 매핑 추가(host:ip) |
| `--annotation` |  | (API 1.43+) 컨테이너에 어노테이션 추가(OCI 런타임으로 전달됨) |
| [`-a, --attach`](#attach) |  | STDIN, STDOUT 또는 STDERR에 연결 |
| `--blkio-weight` |  | 블록 IO(상대 가중치), 10에서 1000 사이 또는 0으로 비활성화(기본값 0) |
| `--blkio-weight-device` |  | 블록 IO 가중치(장치별 상대 가중치) |
| `--cap-add` |  | Linux 커널 권한(capability) 추가 |
| `--cap-drop` |  | Linux 커널 권한(capability) 제거 |
| [`--cgroup-parent`](#cgroup-parent) |  | 컨테이너의 선택적 부모 cgroup |
| `--cgroupns` |  | (API 1.41+) 사용할 cgroup 네임스페이스(host\|private)<br>'host':    Docker 호스트의 cgroup 네임스페이스에서 컨테이너 실행<br>'private': 자체 비공개 cgroup 네임스페이스에서 컨테이너 실행<br>'':        데몬의 default-cgroupns-mode 옵션으로<br>           구성된 cgroup 네임스페이스 사용(기본값) |
| [`--cidfile`](#cidfile) |  | 컨테이너 ID를 파일에 쓰기 |
| `--cpu-count` |  | CPU 개수(Windows 전용) |
| `--cpu-percent` |  | CPU 백분율(Windows 전용) |
| `--cpu-period` |  | CPU CFS(Completely Fair Scheduler) 주기 제한 |
| `--cpu-quota` |  | CPU CFS(Completely Fair Scheduler) 할당량 제한 |
| `--cpu-rt-period` |  | (API 1.25+) CPU 실시간 주기 제한(마이크로초) |
| `--cpu-rt-runtime` |  | (API 1.25+) CPU 실시간 런타임 제한(마이크로초) |
| `-c, --cpu-shares` |  | CPU 공유(상대 가중치) |
| `--cpus` |  | (API 1.25+) CPU 수 |
| `--cpuset-cpus` |  | 실행을 허용할 CPU(0-3, 0,1) |
| `--cpuset-mems` |  | 실행을 허용할 MEM(0-3, 0,1) |
| [`-d, --detach`](#detach) |  | 백그라운드에서 컨테이너를 실행하고 컨테이너 ID 출력 |
| [`--detach-keys`](#detach-keys) |  | 컨테이너를 분리하는 키 시퀀스 재정의 |
| [`--device`](#device) |  | 컨테이너에 호스트 장치 추가 |
| [`--device-cgroup-rule`](#device-cgroup-rule) |  | cgroup 허용 장치 목록에 규칙 추가 |
| `--device-read-bps` |  | 장치의 읽기 속도 제한(초당 바이트) |
| `--device-read-iops` |  | 장치의 읽기 속도 제한(초당 IO) |
| `--device-write-bps` |  | 장치의 쓰기 속도 제한(초당 바이트) |
| `--device-write-iops` |  | 장치의 쓰기 속도 제한(초당 IO) |
| `--dns` |  | 사용자 지정 DNS 서버 설정 |
| `--dns-option` |  | DNS 옵션 설정 |
| `--dns-search` |  | 사용자 지정 DNS 검색 도메인 설정 |
| `--domainname` |  | 컨테이너 NIS 도메인 이름 |
| `--entrypoint` |  | 이미지의 기본 ENTRYPOINT 덮어쓰기 |
| [`-e, --env`](#env) |  | 환경 변수 설정 |
| `--env-file` |  | 환경 변수 파일 읽기 |
| `--expose` |  | 포트 또는 포트 범위 노출 |
| [`--gpus`](#gpus) |  | (API 1.40+) 컨테이너에 추가할 GPU 장치('all'은 모든 GPU 전달) |
| `--group-add` |  | 참여할 추가 그룹 추가 |
| `--health-cmd` |  | 상태를 확인하기 위해 실행할 명령 |
| `--health-interval` |  | 검사 실행 간격(ms\|s\|m\|h)(기본값 0s) |
| `--health-retries` |  | 비정상으로 보고하는 데 필요한 연속 실패 횟수 |
| `--health-start-interval` |  | (API 1.44+) 시작 기간 동안의 검사 실행 간격(ms\|s\|m\|h)(기본값 0s) |
| `--health-start-period` |  | (API 1.29+) health-retries 카운트다운을 시작하기 전에 컨테이너가 초기화될 시작 기간(ms\|s\|m\|h)(기본값 0s) |
| `--health-timeout` |  | 한 번의 검사 실행에 허용되는 최대 시간(ms\|s\|m\|h)(기본값 0s) |
| `--help` |  | 사용법 출력 |
| `-h, --hostname` |  | 컨테이너 호스트 이름 |
| [`--init`](#init) |  | (API 1.25+) 컨테이너 안에서 시그널을 전달하고 프로세스를 회수하는 init 실행 |
| [`-i, --interactive`](#interactive) |  | 연결되지 않은 경우에도 STDIN을 열어 둠 |
| `--io-maxbandwidth` |  | 시스템 드라이브의 최대 IO 대역폭 제한(Windows 전용) |
| `--io-maxiops` |  | 시스템 드라이브의 최대 IOps 제한(Windows 전용) |
| `--ip` | `<nil>` | IPv4 주소(예: 172.30.100.104) |
| `--ip6` | `<nil>` | IPv6 주소(예: 2001:db8::33) |
| [`--ipc`](#ipc) |  | 사용할 IPC 모드 |
| [`--isolation`](#isolation) |  | 컨테이너 격리 기술 |
| [`-l, --label`](#label) |  | 컨테이너에 메타데이터 설정 |
| `--label-file` |  | 줄 단위로 구분된 레이블 파일 읽기 |
| `--link` |  | 다른 컨테이너에 대한 링크 추가 |
| `--link-local-ip` |  | 컨테이너 IPv4/IPv6 링크 로컬 주소 |
| [`--log-driver`](#log-driver) |  | 컨테이너의 로깅 드라이버 |
| `--log-opt` |  | 로그 드라이버 옵션 |
| `--mac-address` |  | 컨테이너 MAC 주소(예: 92:d0:c6:0a:29:33) |
| [`-m, --memory`](#memory) |  | 메모리 제한 |
| `--memory-reservation` |  | 메모리 소프트 제한 |
| `--memory-swap` |  | 메모리와 스왑을 합한 스왑 제한: '-1'은 무제한 스왑 활성화 |
| `--memory-swappiness` | `-1` | 컨테이너 메모리 스와피니스 조정(0~100) |
| [`--mount`](#mount) |  | 컨테이너에 파일 시스템 마운트 연결 |
| [`--name`](#name) |  | 컨테이너에 이름 할당 |
| [`--network`](#network) |  | 컨테이너를 네트워크에 연결 |
| `--network-alias` |  | 컨테이너에 네트워크 범위 별칭 추가 |
| `--no-healthcheck` |  | 컨테이너에 지정된 HEALTHCHECK 비활성화 |
| `--oom-kill-disable` |  | OOM Killer 비활성화 |
| `--oom-score-adj` |  | 호스트의 OOM 우선순위 조정(-1000~1000) |
| [`--pid`](#pid) |  | 사용할 PID 네임스페이스 |
| `--pids-limit` |  | 컨테이너 pids 제한 조정(무제한은 -1로 설정) |
| `--platform` |  | (API 1.32+) 서버가 다중 플랫폼을 지원하는 경우 플랫폼 설정 |
| [`--privileged`](#privileged) |  | 이 컨테이너에 확장된 권한 부여 |
| [`-p, --publish`](#publish) |  | 컨테이너의 포트를 호스트에 게시 |
| [`-P, --publish-all`](#publish-all) |  | 노출된 모든 포트를 임의의 포트에 게시 |
| [`--pull`](#pull) | `missing` | 실행하기 전에 이미지 풀(`always`, `missing`, `never`) |
| `-q, --quiet` |  | 풀 출력 숨기기 |
| [`--read-only`](#read-only) |  | 컨테이너의 루트 파일 시스템을 읽기 전용으로 마운트 |
| [`--restart`](#restart) | `no` | 컨테이너가 종료될 때 적용할 재시작 정책 |
| [`--rm`](#rm) |  | 컨테이너가 종료되면 컨테이너와 연결된 익명 볼륨을 자동으로 제거 |
| `--runtime` |  | 이 컨테이너에 사용할 런타임 |
| [`--security-opt`](#security-opt) |  | 보안 옵션 |
| `--shm-size` |  | /dev/shm의 크기 |
| `--sig-proxy` | `true` | 받은 시그널을 프로세스로 프록시 |
| [`--stop-signal`](#stop-signal) |  | 컨테이너를 중지할 시그널 |
| [`--stop-timeout`](#stop-timeout) |  | (API 1.25+) 컨테이너를 중지하는 타임아웃(초) |
| [`--storage-opt`](#storage-opt) |  | 컨테이너의 스토리지 드라이버 옵션 |
| [`--sysctl`](#sysctl) |  | sysctl 옵션 |
| [`--tmpfs`](#tmpfs) |  | tmpfs 디렉터리 마운트 |
| [`-t, --tty`](#tty) |  | 의사 TTY 할당 |
| [`--ulimit`](#ulimit) |  | ulimit 옵션 |
| [`--umask`](#umask) | `<nil>` | (API 1.56+) 컨테이너의 umask 설정 |
| `--use-api-socket` |  | Docker API 소켓과 필요한 인증 바인드 마운트 |
| `-u, --user` |  | 사용자 이름 또는 UID(형식: <name\|uid>[:<group\|gid>]) |
| [`--userns`](#userns) |  | 사용할 사용자 네임스페이스 |
| [`--uts`](#uts) |  | 사용할 UTS 네임스페이스 |
| [`-v, --volume`](#volume) |  | 볼륨 바인드 마운트 |
| `--volume-driver` |  | 컨테이너의 선택적 볼륨 드라이버 |
| [`--volumes-from`](#volumes-from) |  | 지정한 컨테이너의 볼륨 마운트 |
| [`-w, --workdir`](#workdir) |  | 컨테이너 내부의 작업 디렉터리 |

## 예제

### 이름 할당(--name) {#name}

`--name` 플래그를 사용하면 컨테이너의 사용자 지정 식별자를 지정할 수 있습니다. 다음 예제는 `nginx:alpine` 이미지를 사용하여 `test`라는 컨테이너를 [분리 모드](#detach)로 실행합니다.

```console
$ docker run --name test -d nginx:alpine
4bed76d3ad428b889c56c1ecc2bf2ed95cb08256db22dc5ef5863e1d03252a19
$ docker ps
CONTAINER ID   IMAGE          COMMAND                  CREATED        STATUS                  PORTS     NAMES
4bed76d3ad42   nginx:alpine   "/docker-entrypoint.…"   1 second ago   Up Less than a second   80/tcp    test
```

다른 명령에서 이름으로 컨테이너를 참조할 수 있습니다. 예를 들어 다음 명령은 `test`라는 컨테이너를 중지하고 제거합니다.

```console
$ docker stop test
test
$ docker rm test
test
```

`--name` 플래그를 사용하여 사용자 지정 이름을 지정하지 않으면 데몬은 `vibrant_cannon`과 같이 무작위로 생성된 이름을 컨테이너에 할당합니다. 사용자 정의 이름을 사용하면 컨테이너의 ID를 기억하기 쉽다는 이점이 있습니다.

또한 컨테이너를 사용자 정의 브리지 네트워크에 연결하면 같은 네트워크의 다른 컨테이너가 DNS를 통해 이름으로 컨테이너를 참조할 수 있습니다.

```console
$ docker network create mynet
cb79f45948d87e389e12013fa4d969689ed2c3316985dd832a43aaec9a0fe394
$ docker run --name test --net mynet -d nginx:alpine
58df6ecfbc2ad7c42d088ed028d367f9e22a5f834d7c74c66c0ab0485626c32a
$ docker run --net mynet busybox:latest ping test
PING test (172.18.0.2): 56 data bytes
64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.073 ms
64 bytes from 172.18.0.2: seq=1 ttl=64 time=0.411 ms
64 bytes from 172.18.0.2: seq=2 ttl=64 time=0.319 ms
64 bytes from 172.18.0.2: seq=3 ttl=64 time=0.383 ms
...
```

### 컨테이너 ID 캡처(--cidfile) {#cidfile}

자동화를 돕기 위해 Docker가 컨테이너 ID를 원하는 파일에 쓰도록 할 수 있습니다. 이는 일부 프로그램이 프로세스 ID를 파일에 쓰는 것과 비슷합니다(PID 파일로 본 적이 있을 것입니다).

```console
$ docker run --cidfile /tmp/docker_test.cid ubuntu echo "test"
```

이는 컨테이너를 생성하고 콘솔에 `test`를 출력합니다. `cidfile` 플래그는 Docker가 새 파일을 생성하고 컨테이너 ID를 그 파일에 쓰도록 시도하게 합니다. 파일이 이미 있으면 Docker는 오류를 반환합니다. Docker는 `docker run`이 종료될 때 이 파일을 닫습니다.

### PID 설정(--pid) {#pid}

```text
--pid=""  : Set the PID (Process) Namespace mode for the container,
             'container:<name|id>': joins another container's PID namespace
             'host': use the host's PID namespace inside the container
```

기본적으로 모든 컨테이너에는 PID 네임스페이스가 활성화되어 있습니다.

PID 네임스페이스는 프로세스를 분리합니다. PID 네임스페이스는 시스템 프로세스를 보이지 않게 하며, PID 1을 포함한 프로세스 ID를 재사용할 수 있게 합니다.

경우에 따라 컨테이너가 호스트의 프로세스 네임스페이스를 공유하여, 컨테이너 안의 프로세스가 시스템의 모든 프로세스를 볼 수 있게 하고 싶을 수 있습니다. 예를 들어 `strace`나 `gdb` 같은 디버깅 도구가 있는 컨테이너를 빌드하고, 컨테이너 안의 프로세스를 디버깅할 때 이러한 도구를 사용하려는 경우입니다.

#### 예제: 컨테이너 안에서 htop 실행

호스트의 프로세스 네임스페이스를 공유하는 컨테이너에서 `htop`을 실행하려면 다음과 같이 합니다.

1. `--pid=host` 옵션으로 alpine 컨테이너를 실행합니다.

    ```console
    $ docker run --rm -it --pid=host alpine
    ```

2. 컨테이너에 `htop`을 설치합니다.

    ```console
    / # apk add --quiet htop
    ```

3. `htop` 명령을 호출합니다.

    ```console
    / # htop
    ```

#### 예제: 다른 컨테이너의 PID 네임스페이스에 참여

다른 컨테이너의 PID 네임스페이스에 참여하면 해당 컨테이너를 디버깅할 때 유용할 수 있습니다.

1. Redis 서버를 실행하는 컨테이너를 시작합니다.

    ```console
    $ docker run --rm --name my-nginx -d nginx:alpine
    ```

2. `--pid` 네임스페이스를 `my-nginx` 컨테이너에 연결하는
    Alpine 컨테이너를 실행합니다.

    ```console
    $ docker run --rm -it --pid=container:my-nginx \
      --cap-add SYS_PTRACE \
      --security-opt seccomp=unconfined \
      alpine
    ```

3. Alpine 컨테이너에 `strace`를 설치합니다.

    ```console
    / # apk add strace
    ```

4. `my-nginx` 컨테이너의 프로세스 ID인 프로세스 1에 연결합니다.

    ```console
    / # strace -p 1
    strace: Process 1 attached
    ```

### 컨테이너의 네임스페이스 재매핑 비활성화(--userns) {#userns}

데몬에서 사용자 네임스페이스를 활성화하면 모든 컨테이너는 기본적으로 사용자 네임스페이스가 활성화된 상태로 시작됩니다. 특정 컨테이너의 사용자 네임스페이스 재매핑을 비활성화하려면 `--userns` 플래그를 `host`로 설정할 수 있습니다.

```console
docker run --userns=host hello-world
```

`host`는 `--userns` 플래그의 유일하게 유효한 값입니다.

자세한 내용은 [사용자 네임스페이스로 컨테이너 격리](../../../../engine/security/userns-remap.md)를 참고하세요.

### UTS 설정(--uts) {#uts}

```text
--uts=""  : Set the UTS namespace mode for the container
            'host': use the host's UTS namespace inside the container
```

UTS 네임스페이스는 해당 네임스페이스에서 실행 중인 프로세스에 보이는 호스트 이름과 도메인을 설정하기 위한 것입니다. 기본적으로 `--network=host`를 사용하는 컨테이너를 포함한 모든 컨테이너에는 자체 UTS 네임스페이스가 있습니다. `--uts`를 `host`로 설정하면 컨테이너가 호스트와 같은 UTS 네임스페이스를 사용합니다.

!!! note "Note"

    Docker는 `--hostname` 및 `--domainname` 플래그를 `--uts=host`와 함께 사용하는 것을 허용하지 않습니다. 이는 호스트의 UTS 네임스페이스에서 실행 중인 컨테이너가 호스트의 구성을 변경하려고 시도하는 것을 방지하기 위한 것입니다.

호스트의 호스트 이름이 변경될 때 컨테이너의 호스트 이름도 변경되기를 원하면 UTS 네임스페이스를 호스트와 공유할 수 있습니다. 더 고급 사용 사례는 컨테이너에서 호스트의 호스트 이름을 변경하는 것입니다.

### IPC 설정(--ipc) {#ipc}

```text
--ipc="MODE"  : Set the IPC mode for the container
```

`--ipc` 플래그는 다음 값을 받습니다.

| 값 | 설명 |
|:---------------------------|:----------------------------------------------------------------------------------|
| "" | 데몬의 기본값을 사용합니다. |
| "none" | 자체 비공개 IPC 네임스페이스이며 /dev/shm은 마운트되지 않습니다. |
| "private" | 자체 비공개 IPC 네임스페이스입니다. |
| "shareable" | 자체 비공개 IPC 네임스페이스이며 다른 컨테이너와 공유할 수 있습니다. |
| "container:<_name-or-ID_>" | 다른("shareable") 컨테이너의 IPC 네임스페이스에 참여합니다. |
| "host" | 호스트 시스템의 IPC 네임스페이스를 사용합니다. |

지정하지 않으면 데몬의 기본값이 사용되며, 데몬 버전과 구성에 따라 `"private"` 또는 `"shareable"`일 수 있습니다.

[System V 프로세스 간 통신(IPC)](https://linux.die.net/man/5/ipc) 네임스페이스는 이름 있는 공유 메모리 세그먼트, 세마포어, 메시지 큐를 분리합니다.

공유 메모리 세그먼트는 파이프나 네트워크 스택을 거치는 대신 메모리 속도로 프로세스 간 통신을 가속하는 데 사용됩니다. 공유 메모리는 데이터베이스와, 과학 컴퓨팅 및 금융 서비스 산업을 위해 맞춤 제작된(보통 C/OpenMPI, C++/boost 라이브러리 사용) 고성능 애플리케이션에서 흔히 사용됩니다. 이러한 유형의 애플리케이션이 여러 컨테이너로 나뉘어 있다면, 메인(즉, "donor") 컨테이너에는 `"shareable"` 모드를 사용하고 다른 컨테이너에는 `"container:<donor-name-or-ID>"`를 사용하여 컨테이너들의 IPC 메커니즘을 공유해야 할 수 있습니다.

### 컨테이너 권한 상승(--privileged) {#privileged}

`--privileged` 플래그는 컨테이너에 다음 기능을 부여합니다.

- 모든 Linux 커널 권한(capability)을 활성화합니다
- 기본 seccomp 프로필을 비활성화합니다
- 기본 AppArmor 프로필을 비활성화합니다
- SELinux 프로세스 레이블을 비활성화합니다
- 모든 호스트 장치에 대한 접근 권한을 부여합니다
- `/sys`를 읽기-쓰기로 만듭니다
- cgroups 마운트를 읽기-쓰기로 만듭니다

다시 말해, 컨테이너는 호스트가 할 수 있는 거의 모든 작업을 수행할 수 있게 됩니다. 이 플래그는 Docker 안에서 Docker를 실행하는 것과 같은 특수한 사용 사례를 허용하기 위해 존재합니다.

!!! warning "Warning"

    `--privileged` 플래그는 주의해서 사용하세요. `--privileged`를 사용하는 컨테이너는 안전하게 샌드박스 처리된 프로세스가 아닙니다. 이 모드의 컨테이너는 호스트에서 루트 셸을 얻고 시스템을 제어할 수 있습니다.

    대부분의 사용 사례에서 이 플래그는 우선적으로 선택할 해결책이 아닙니다. 컨테이너에 상승된 권한이 필요한 경우, 예를 들어 `--cap-add`로 개별 커널 권한(capability)을 추가하는 등 필요한 권한을 명시적으로 부여하는 방법을 우선 고려해야 합니다.

    자세한 내용은 [런타임 권한 및 Linux 커널 권한(capability)](../../../../engine/containers/run.md#runtime-privilege-and-linux-capabilities)을 참고하세요.

다음 예제는 작동하지 않습니다. Docker는 기본적으로 `CAP_SYS_ADMIN `(파일 시스템을 마운트하는 데 필요함)을 포함하여 잠재적으로 위험한 커널 권한(capability) 대부분을 제거하기 때문입니다.

```console
$ docker run -t -i --rm ubuntu bash
root@bc338942ef20:/# mount -t tmpfs none /mnt
mount: permission denied
```

`--privileged` 플래그를 추가하면 작동합니다.

```console
$ docker run -t -i --privileged ubuntu bash
root@50e3f57e16e6:/# mount -t tmpfs none /mnt
root@50e3f57e16e6:/# df -h
Filesystem      Size  Used Avail Use% Mounted on
none            1.9G     0  1.9G   0% /mnt
```

### 작업 디렉터리 설정(-w, --workdir) {#workdir}

```console
$ docker run -w /path/to/dir/ ubuntu pwd
```

`-w` 옵션은 지정한 디렉터리(이 예제에서는 `/path/to/dir/`) 안에서 명령을 실행합니다. 경로가 존재하지 않으면 Docker가 컨테이너 안에 생성합니다.

### 컨테이너별 스토리지 드라이버 옵션 설정(--storage-opt) {#storage-opt}

```console
$ docker run -it --storage-opt size=120G fedora /bin/bash
```

이 (size) 옵션은 생성 시점에 컨테이너 파일 시스템 크기를 120G로 제한합니다. 이 옵션은 `btrfs`, `overlay2`, `windowsfilter`, `zfs` 스토리지 드라이버에서만 사용할 수 있습니다.

`overlay2` 스토리지 드라이버의 경우 size 옵션은 기반 파일 시스템이 `xfs`이고 `pquota` 마운트 옵션으로 마운트된 경우에만 사용할 수 있습니다. 이러한 조건에서는 기반 파일 시스템 크기보다 작은 모든 크기를 전달할 수 있습니다.

`windowsfilter`, `btrfs`, `zfs` 스토리지 드라이버의 경우 기본 BaseFS 크기보다 작은 크기를 전달할 수 없습니다.

### tmpfs 마운트(--tmpfs) {#tmpfs}

`--tmpfs` 플래그를 사용하면 `tmpfs` 마운트를 만들 수 있습니다.

`--tmpfs`에 전달할 수 있는 옵션은 Linux `mount -t tmpfs -o` 명령과 동일합니다. 다음 예제는 `rw`, `noexec`, `nosuid`, `size=65536k` 옵션을 사용하여 빈 `tmpfs`를 컨테이너에 마운트합니다.

```console
$ docker run -d --tmpfs /run:rw,noexec,nosuid,size=65536k my_image
```

자세한 내용은 [tmpfs 마운트](../../../../engine/storage/tmpfs.md)를 참고하세요.

### 볼륨 마운트(-v) {#volume}

```console
$ docker  run  -v $(pwd):$(pwd) -w $(pwd) -i -t  ubuntu pwd
```

위 예제는 `-v` 플래그를 사용하여 현재 디렉터리를 컨테이너의 같은 경로에 마운트하고, 이를 작업 디렉터리로 설정한 다음, 컨테이너 안에서 `pwd` 명령을 실행합니다.

Docker Engine 버전 23부터 호스트의 상대 경로를 사용할 수 있습니다.

```console
$ docker  run  -v ./content:/content -w /content -i -t  ubuntu pwd
```

위 예제는 `-v` 플래그를 사용하여 현재 디렉터리의 `content` 디렉터리를 컨테이너의 `/content` 경로에 마운트하고, 이를 작업 디렉터리로 설정한 다음, 컨테이너 안에서 `pwd` 명령을 실행합니다.

```console
$ docker run -v /doesnt/exist:/foo -w /foo -i -t ubuntu bash
```

바인드 마운트된 볼륨의 호스트 디렉터리가 존재하지 않으면 Docker가 호스트에 이 디렉터리를 자동으로 생성합니다. 위 예제에서 Docker는 컨테이너를 시작하기 전에 `/doesnt/exist` 폴더를 생성합니다.

### 볼륨을 읽기 전용으로 마운트(--read-only) {#read-only}

```console
$ docker run --read-only -v /icanwrite busybox touch /icanwrite/here
```

볼륨을 `--read-only` 플래그와 함께 사용하여 컨테이너가 파일을 쓰는 위치를 제어할 수 있습니다. `--read-only` 플래그는 컨테이너의 루트 파일 시스템을 읽기 전용으로 마운트하여, 컨테이너에 지정된 볼륨 이외의 위치에 쓰는 것을 금지합니다.

```console
$ docker run -t -i -v /var/run/docker.sock:/var/run/docker.sock -v /path/to/static-docker-binary:/usr/bin/docker busybox sh
```

Docker Unix 소켓과 정적으로 링크된 Docker 바이너리([Linux 바이너리 받기](../../../../engine/install/binaries.md#install-static-binaries) 참고)를 바인드 마운트하면, 컨테이너에 호스트의 Docker 데몬을 생성하고 조작할 수 있는 전체 접근 권한을 부여하게 됩니다.

Windows에서는 Windows 스타일 경로 의미 체계를 사용하여 경로를 지정해야 합니다.

```powershell
PS C:\> docker run -v c:\foo:c:\dest microsoft/nanoserver cmd /s /c type c:\dest\somefile.txt
Contents of file

PS C:\> docker run -v c:\foo:d: microsoft/nanoserver cmd /s /c type d:\somefile.txt
Contents of file
```

다음 예제들은 Windows 기반 컨테이너를 사용할 때 실패합니다. 컨테이너 안의 볼륨 또는 바인드 마운트 대상은 존재하지 않거나 비어 있는 디렉터리, 또는 `C:` 이외의 드라이브 중 하나여야 하기 때문입니다. 또한 바인드 마운트의 소스는 파일이 아니라 로컬 디렉터리여야 합니다.

```powershell
net use z: \\remotemachine\share
docker run -v z:\foo:c:\dest ...
docker run -v \\uncpath\to\directory:c:\dest ...
docker run -v c:\foo\somefile.txt:c:\dest ...
docker run -v c:\foo:c: ...
docker run -v c:\foo:c:\existing-directory-with-contents ...
```

볼륨에 대한 심층적인 정보는 [컨테이너의 데이터 관리](../../../../engine/storage/volumes.md)를 참고하세요.

### --mount 플래그를 사용하여 바인드 마운트 또는 볼륨 추가 {#mount}

`--mount` 플래그를 사용하면 볼륨, 호스트 디렉터리, `tmpfs` 마운트를 컨테이너에 마운트할 수 있습니다.

`--mount` 플래그는 `-v` 또는 `--volume` 플래그가 지원하는 대부분의 옵션을 지원하지만 다른 구문을 사용합니다. `--mount` 플래그에 대한 심층적인 정보와 `--volume`과 `--mount`의 비교는 [바인드 마운트](../../../../engine/storage/bind-mounts.md)를 참고하세요.

`--volume`을 사용 중단할 계획은 없지만 `--mount` 사용을 권장합니다.

예는 다음과 같습니다.

```console
$ docker run --read-only --mount type=volume,target=/icanwrite busybox touch /icanwrite/here
```

```console
$ docker run -t -i --mount type=bind,src=/data,dst=/data busybox sh
```

### 포트 게시 또는 노출(-p, --expose) {#publish}

```console
$ docker run -p 127.0.0.1:80:8080/tcp nginx:alpine
```

이는 컨테이너의 `8080` 포트를 호스트의 `127.0.0.1`에 있는 TCP 포트 `80`에 바인딩합니다. `udp` 및 `sctp` 포트도 지정할 수 있습니다. [네트워킹 개요 페이지](../../../../engine/network/index.md)에서 Docker로 포트를 게시하는 방법을 자세히 설명합니다.

!!! note "Note"

    컨테이너의 포트를 게시할 때 IP 주소를 지정하지 않으면(즉, `-p 127.0.0.1:80:80` 대신 `-p 80:80`), Docker는 기본적으로 모든 인터페이스(주소 `0.0.0.0`)에 포트를 게시합니다. 이러한 포트는 외부에서 접근할 수 있습니다. Docker는 자체 iptables 규칙을 관리하므로, UFW가 이 특정 포트를 차단하도록 구성한 경우에도 마찬가지입니다. [자세히 알아보기](../../../../engine/network/packet-filtering-firewalls.md)

```console
$ docker run --expose 80 nginx:alpine
```

이는 호스트 시스템의 인터페이스에 포트를 게시하지 않고 컨테이너의 `80` 포트를 노출합니다.

### 노출된 모든 포트 게시(-P, --publish-all) {#publish-all}

```console
$ docker run -P nginx:alpine
```

`-P` 또는 `--publish-all` 플래그는 노출된 모든 포트를 호스트에 게시합니다. Docker는 노출된 각 포트를 호스트의 임의 포트에 바인딩합니다.

`-P` 플래그는 Dockerfile `EXPOSE` 지시어나 `docker run` 명령의 `--expose` 플래그를 사용해 노출된 것으로 명시적으로 표시한 포트 번호만 게시합니다.

포트 범위는 `/proc/sys/net/ipv4/ip_local_port_range`에 정의된 *임시 포트 범위* 안에 있습니다. 단일 포트나 포트 범위를 명시적으로 매핑하려면 `-p` 플래그를 사용합니다.

### 풀 정책 설정(--pull) {#pull}

컨테이너를 생성(및 실행)할 때 이미지 풀 정책을 설정하려면 `--pull` 플래그를 사용합니다.

`--pull` 플래그는 다음 값 중 하나를 받을 수 있습니다.

| 값 | 설명 |
|:--------------------|:------------------------------------------------------------------------------------------------------------------|
| `missing` (기본값) | 이미지 캐시에 이미지가 없으면 풀하고, 있으면 캐시된 이미지를 사용합니다. |
| `never` | 이미지가 없더라도 풀하지 않으며, 이미지 캐시에 이미지가 없으면 오류를 발생시킵니다. |
| `always` | 컨테이너를 생성하기 전에 항상 풀을 수행합니다. |

이미지에서 컨테이너를 생성(및 실행)할 때 데몬은 로컬 이미지 캐시에 이미지가 있는지 확인합니다. 이미지가 없으면 CLI에 오류가 반환되어 CLI가 풀을 시작할 수 있습니다.

기본값(`missing`)은 데몬의 이미지 캐시에 이미지가 없을 때만 이미지를 풀합니다. 이 기본값을 사용하면 로컬에만 존재하는 이미지(예: Dockerfile에서 빌드했지만 레지스트리에 푸시하지 않은 이미지)를 실행할 수 있고 네트워크 사용이 줄어듭니다.

`always` 옵션은 컨테이너를 생성하기 전에 항상 풀을 시작합니다. 이 옵션은 이미지가 최신 상태인지 확인하고 오래된 이미지를 사용하는 것을 방지하지만, 푸시하기 전에 로컬에서 빌드한 이미지를 테스트하려는 상황에는 적합하지 않을 수 있습니다(이미지를 풀하면 이미지 캐시의 기존 이미지를 덮어쓰기 때문입니다).

`never` 옵션은 컨테이너를 생성할 때 이미지의 (암시적) 풀을 비활성화하고, 이미지 캐시에서 사용할 수 있는 이미지만 사용합니다. 지정한 이미지를 찾을 수 없으면 오류가 발생하고 컨테이너가 생성되지 않습니다. 이 옵션은 네트워킹을 사용할 수 없는 상황이나, 컨테이너를 생성할 때 이미지가 암시적으로 풀되는 것을 방지하려는 경우에 유용합니다.

다음 예제는 `--pull=never` 옵션을 설정한 `docker run`을 보여 주며, 이미지 캐시에 이미지가 없으므로 오류가 발생합니다.

```console
$ docker run --pull=never hello-world
docker: Error response from daemon: No such image: hello-world:latest.
```

### 환경 변수 설정(-e, --env, --env-file) {#env}

```console
$ docker run -e MYVAR1 --env MYVAR2=foo --env-file ./env.list ubuntu bash
```

`-e`, `--env`, `--env-file` 플래그를 사용하여 실행 중인 컨테이너에 단순(배열이 아닌) 환경 변수를 설정하거나, 실행하는 이미지의 Dockerfile에 정의된 변수를 덮어쓸 수 있습니다.

컨테이너를 실행할 때 변수와 값을 정의할 수 있습니다.

```console
$ docker run --env VAR1=value1 --env VAR2=value2 ubuntu env | grep VAR
VAR1=value1
VAR2=value2
```

로컬 환경으로 내보낸 변수를 사용할 수도 있습니다.

```console
export VAR1=value1
export VAR2=value2

$ docker run --env VAR1 --env VAR2 ubuntu env | grep VAR
VAR1=value1
VAR2=value2
```

명령을 실행하면 Docker CLI 클라이언트는 로컬 환경에서 변수가 가진 값을 확인하여 컨테이너에 전달합니다. `=`를 제공하지 않았고 해당 변수가 로컬 환경에서 내보내지지 않은 경우, 변수는 컨테이너에서 설정 해제됩니다.

파일에서 환경 변수를 로드할 수도 있습니다. 이 파일은 `<variable>=value`(변수를 지정한 값으로 설정) 또는 `<variable>`(로컬 환경에서 값을 가져옴) 구문을 사용해야 하며, 주석에는 `#`을 사용합니다. `#`으로 시작하는 줄은 줄 주석으로 취급되어 무시되지만, 줄의 다른 위치에 나타나는 `#`은 변수 값의 일부로 취급됩니다.

```console
$ cat env.list
# This is a comment
VAR1=value1
VAR2=value2
USER

$ docker run --env-file env.list ubuntu env | grep -E 'VAR|USER'
VAR1=value1
VAR2=value2
USER=jonzeolla
```

### 컨테이너에 메타데이터 설정(-l, --label, --label-file) {#label}

레이블은 컨테이너에 메타데이터를 적용하는 `key=value` 쌍입니다. 컨테이너에 두 개의 레이블을 지정하려면 다음과 같이 합니다.

```console
$ docker run -l my-label --label com.example.foo=bar ubuntu bash
```

`my-label` 키는 값을 지정하지 않으므로 레이블의 기본값은 빈 문자열(`""`)입니다. 여러 레이블을 추가하려면 레이블 플래그(`-l` 또는 `--label`)를 반복합니다.

레이블 값을 덮어쓰지 않으려면 `key=value`가 고유해야 합니다. 키는 같지만 값이 다른 레이블을 지정하면 뒤에 오는 값이 이전 값을 덮어씁니다. Docker는 마지막으로 제공한 `key=value`를 사용합니다.

파일에서 여러 레이블을 로드하려면 `--label-file` 플래그를 사용합니다. 파일의 각 레이블은 EOL 표시로 구분합니다. 아래 예제는 현재 디렉터리의 labels 파일에서 레이블을 로드합니다.

```console
$ docker run --label-file ./labels ubuntu bash
```

레이블 파일 형식은 환경 변수를 로드하는 형식과 비슷합니다. (환경 변수와 달리 레이블은 컨테이너 안에서 실행 중인 프로세스에 보이지 않습니다.) 다음 예제는 레이블 파일 형식을 보여 줍니다.

```console
com.example.label1="a label"

# this is a comment
com.example.label2=another\ label
com.example.label3
```

`--label-file` 플래그를 여러 번 제공하여 여러 레이블 파일을 로드할 수 있습니다.

레이블 작업에 대한 추가 정보는 [레이블](../../../../engine/manage-resources/labels.md)을 참고하세요.

### 컨테이너를 네트워크에 연결(--network) {#network}

컨테이너를 시작하고 네트워크에 연결하려면 `--network` 옵션을 사용합니다.

실행 중인 컨테이너를 네트워크에 추가하려면 `docker network connect` 하위 명령을 사용합니다.

여러 컨테이너를 같은 네트워크에 연결할 수 있습니다. 연결되면 컨테이너들은 다른 컨테이너의 IP 주소나 이름만으로 통신할 수 있습니다. 다중 호스트 연결을 지원하는 `overlay` 네트워크나 사용자 지정 플러그인의 경우, 같은 다중 호스트 네트워크에 연결되어 있지만 서로 다른 엔진에서 시작된 컨테이너도 이 방식으로 통신할 수 있습니다.

!!! note "Note"

    기본 브리지 네트워크에서는 컨테이너가 내부 IP 주소를 사용해서만 서로 통신할 수 있습니다. 사용자가 생성한 브리지 네트워크는 컨테이너 이름을 사용한 컨테이너 간 DNS 이름 해석을 제공합니다.

`docker network disconnect` 명령을 사용하여 컨테이너를 네트워크에서 분리할 수 있습니다.

다음 명령은 `my-net`이라는 네트워크를 생성하고 `my-net` 네트워크에 `busybox` 컨테이너를 추가합니다.

```console
$ docker network create my-net
$ docker run -itd --network=my-net busybox
```

사용자 정의 네트워크에서 컨테이너를 시작할 때 `--ip` 및 `--ip6` 플래그를 사용하여 컨테이너의 IP 주소를 선택할 수도 있습니다. 컨테이너에 고정 IP를 할당하려면 네트워크의 서브넷 블록을 지정해야 합니다.

```console
$ docker network create --subnet 192.0.2.0/24 my-net
$ docker run -itd --network=my-net --ip=192.0.2.69 busybox
```

컨테이너를 둘 이상의 네트워크에 연결하려면 `--network` 옵션을 반복합니다.

```console
$ docker network create --subnet 192.0.2.0/24 my-net1
$ docker network create --subnet 192.0.3.0/24 my-net2
$ docker run -itd --network=my-net1 --network=my-net2 busybox
```

둘 이상의 네트워크에 연결할 때 옵션을 지정하려면 `--network` 플래그의 확장 구문을 사용합니다. 확장 `--network` 구문에서 쉼표로 구분하여 지정할 수 있는 옵션은 다음과 같습니다.

| 옵션 | 동등한 최상위 옵션 | 설명 |
|-----------------|---------------------------------------|-----------------------------------------------------------------------------------------|
| `name` |  | 네트워크 이름(필수) |
| `alias` | `--network-alias` | 컨테이너에 네트워크 범위 별칭 추가 |
| `ip` | `--ip` | IPv4 주소(예: 172.30.100.104) |
| `ip6` | `--ip6` | IPv6 주소(예: 2001:db8::33) |
| `mac-address` | `--mac-address` | 컨테이너 MAC 주소(예: 92:d0:c6:0a:29:33) |
| `link-local-ip` | `--link-local-ip` | 컨테이너 IPv4/IPv6 링크 로컬 주소 |
| `driver-opt` | `docker network connect --driver-opt` | 네트워크 드라이버 옵션 |
| `gw-priority` |  | gw-priority가 가장 높은 네트워크가 기본 게이트웨이를 제공합니다. 양수와 음수 값을 받습니다. |

```console
$ docker network create --subnet 192.0.2.0/24 my-net1
$ docker network create --subnet 192.0.3.0/24 my-net2
$ docker run -itd --network=name=my-net1,ip=192.0.2.42 --network=name=my-net2,ip=192.0.3.42 busybox
```

`net.ipv4.`, `net.ipv6.` 또는 `net.mpls.`로 시작하는 `sysctl` 설정은 `driver-opt` 레이블 `com.docker.network.endpoint.sysctls`를 사용하여 인터페이스별로 설정할 수 있습니다. 인터페이스 이름은 문자열 `IFNAME`이어야 합니다.

한 인터페이스에 둘 이상의 `sysctl`을 설정하려면 `driver-opt` 필드 전체를 따옴표로 묶고, 필요한 경우 셸을 위해 따옴표를 이스케이프해야 합니다. 예를 들어 `my-net`에 대한 인터페이스 이름이 `eth0`이면, 다음 예제는 sysctl `net.ipv4.conf.eth0.log_martians=1`과 `net.ipv4.conf.eth0.forwarding=0`을 설정하고 IPv4 주소 `192.0.2.42`를 할당합니다.

```console
$ docker network create --subnet 192.0.2.0/24 my-net
$ docker run -itd --network=name=my-net,\"driver-opt=com.docker.network.endpoint.sysctls=net.ipv4.conf.IFNAME.log_martians=1,net.ipv4.conf.IFNAME.forwarding=0\",ip=192.0.2.42 busybox
```

!!! note "Note"

    네트워크 드라이버는 수정할 수 있는 sysctl 설정을 제한할 수 있으며, 네트워크의 작동을 보호하기 위해 향후 새로운 제한이 추가될 수 있습니다.

`run` 명령을 사용할 때 컨테이너를 네트워크에 연결하는 방법에 대한 자세한 내용은 [Docker 네트워크 개요](../../../../engine/network/index.md)를 참고하세요.

### 컨테이너에서 볼륨 마운트(--volumes-from) {#volumes-from}

```console
$ docker run --volumes-from 777f7dc92da7 --volumes-from ba8c0c54f0f2:ro -i -t ubuntu pwd
```

`--volumes-from` 플래그는 참조한 컨테이너에 정의된 모든 볼륨을 마운트합니다. `--volumes-from` 인수를 반복하여 둘 이상의 컨테이너를 지정할 수 있습니다. 컨테이너 ID에 선택적으로 `:ro` 또는 `:rw` 접미사를 붙여 볼륨을 각각 읽기 전용 또는 읽기-쓰기 모드로 마운트할 수 있습니다. 기본적으로 Docker는 참조 컨테이너와 같은 모드(읽기-쓰기 또는 읽기 전용)로 볼륨을 마운트합니다.

SELinux 같은 레이블링 시스템에서는 컨테이너에 마운트된 볼륨 내용에 적절한 레이블을 지정해야 합니다. 레이블이 없으면 보안 시스템이 컨테이너 안에서 실행 중인 프로세스가 내용을 사용하지 못하게 할 수 있습니다. 기본적으로 Docker는 OS가 설정한 레이블을 변경하지 않습니다.

컨테이너 컨텍스트에서 레이블을 변경하려면 볼륨 마운트에 두 접미사 `:z` 또는 `:Z` 중 하나를 추가할 수 있습니다. 이 접미사는 공유 볼륨의 파일 객체에 레이블을 다시 지정하도록 Docker에 지시합니다. `z` 옵션은 두 컨테이너가 볼륨 내용을 공유한다는 것을 Docker에 알립니다. 그 결과 Docker는 내용에 공유 콘텐츠 레이블을 지정합니다. 공유 볼륨 레이블을 사용하면 모든 컨테이너가 내용을 읽고 쓸 수 있습니다. `Z` 옵션은 내용에 공유되지 않는 비공개 레이블을 지정하도록 Docker에 지시합니다. 현재 컨테이너만 비공개 볼륨을 사용할 수 있습니다.

### 분리 모드(-d, --detach) {#detach}

`--detach`(또는 `-d`) 플래그는 터미널 창을 차지하지 않는 백그라운드 프로세스로 컨테이너를 시작합니다. 설계상 분리 모드로 시작된 컨테이너는 `--rm` 옵션도 함께 지정하지 않는 한, 컨테이너를 실행하는 데 사용된 루트 프로세스가 종료되면 종료됩니다. `-d`를 `--rm`과 함께 사용하면 컨테이너가 종료될 때와 데몬이 종료될 때 중 먼저 발생하는 시점에 컨테이너가 제거됩니다.

분리된 컨테이너에 `service x start` 명령을 전달하지 마세요. 예를 들어 다음 명령은 `nginx` 서비스를 시작하려고 시도합니다.

```console
$ docker run -d -p 80:80 my_image service nginx start
```

이는 컨테이너 안에서 `nginx` 서비스를 시작하는 데 성공합니다. 그러나 루트 프로세스(`service nginx start`)가 반환되고 분리된 컨테이너가 설계대로 중지된다는 점에서 분리된 컨테이너 패러다임에 맞지 않습니다. 결과적으로 `nginx` 서비스는 시작되지만 사용할 수 없습니다. 대신 `nginx` 웹 서버 같은 프로세스를 시작하려면 다음과 같이 합니다.

```console
$ docker run -d -p 80:80 my_image nginx -g 'daemon off;'
```

분리된 컨테이너와 입출력을 하려면 네트워크 연결이나 공유 볼륨을 사용합니다. 컨테이너가 더 이상 `docker run`을 실행한 명령줄을 수신하지 않으므로 이러한 방법이 필요합니다.

### 분리 시퀀스 재정의(--detach-keys) {#detach-keys}

`--detach-keys` 옵션을 사용하여 Docker의 분리 키 시퀀스를 재정의합니다. 이는 Docker의 기본 시퀀스가 다른 애플리케이션에 사용하는 키 시퀀스와 충돌하는 경우 유용합니다. 자신만의 분리 키 시퀀스를 정의하는 방법은 두 가지로, 컨테이너별로 재정의하거나 전체 구성에 대한 구성 속성으로 정의할 수 있습니다.

개별 컨테이너의 시퀀스를 재정의하려면 `docker attach` 명령에 `--detach-keys="<sequence>"` 플래그를 사용합니다. `<sequence>`의 형식은 문자 [a-Z]이거나, `ctrl-`와 다음 중 하나를 조합한 것입니다.

* `a-z`(소문자 알파벳 한 글자)
* `@`(at 기호)
* `[`(왼쪽 대괄호)
* `\\`(백슬래시 두 개)
* `_`(밑줄)
* `^`(캐럿)

`a`, `ctrl-a`, `X`, `ctrl-\\` 값은 모두 유효한 키 시퀀스의 예입니다. 모든 컨테이너에 대해 다른 기본 키 시퀀스를 구성하려면 [**구성 파일** 섹션](../index.md#configuration-files)을 참고하세요.

### 컨테이너에 호스트 장치 추가(--device) {#device}

```console
$ docker run -it --rm \
    --device=/dev/sdc:/dev/xvdc \
    --device=/dev/sdd \
    --device=/dev/zero:/dev/foobar \
    ubuntu ls -l /dev/{xvdc,sdd,foobar}

brw-rw---- 1 root disk 8, 2 Feb  9 16:05 /dev/xvdc
brw-rw---- 1 root disk 8, 3 Feb  9 16:05 /dev/sdd
crw-rw-rw- 1 root root 1, 5 Feb  9 16:05 /dev/foobar
```

장치를 컨테이너에 직접 노출해야 하는 경우가 많습니다. `--device` 옵션을 사용하면 가능합니다. 예를 들어 특정 블록 스토리지 장치, 루프 장치 또는 오디오 장치를 특권이 없는(`--privileged` 플래그 없는) 컨테이너에 추가하고 애플리케이션이 직접 접근하게 할 수 있습니다.

기본적으로 컨테이너는 이러한 장치에 대해 `read`, `write`, `mknod`를 수행할 수 있습니다. 이는 각 `--device` 플래그에 세 번째 옵션 집합인 `:rwm`을 사용하여 재정의할 수 있습니다. 컨테이너가 특권 모드로 실행 중이면 Docker는 지정한 권한을 무시합니다.

```console
$ docker run --device=/dev/sda:/dev/xvdc --rm -it ubuntu fdisk  /dev/xvdc

Command (m for help): q
$ docker run --device=/dev/sda:/dev/xvdc:r --rm -it ubuntu fdisk  /dev/xvdc
You will not be able to write the partition table.

Command (m for help): q

$ docker run --device=/dev/sda:/dev/xvdc:rw --rm -it ubuntu fdisk  /dev/xvdc

Command (m for help): q

$ docker run --device=/dev/sda:/dev/xvdc:m --rm -it ubuntu fdisk  /dev/xvdc
fdisk: unable to open /dev/xvdc: Operation not permitted
```

!!! note "Note"

    `--device` 옵션은 일시적인 장치와 함께 안전하게 사용할 수 없습니다. 신뢰할 수 없는 컨테이너에 제거될 수 있는 블록 장치를 `--device`로 추가해서는 안 됩니다.

Windows의 경우 `--device` 옵션에 전달하는 문자열의 형식은 `--device=<IdType>/<Id>`입니다. Windows Server 2019 및 Windows 10 2018년 10월 업데이트부터 Windows는 IdType으로 `class`만, Id로 [장치 인터페이스 클래스 GUID](https://docs.microsoft.com/en-us/windows-hardware/drivers/install/overview-of-device-interface-classes)만 지원합니다. 컨테이너에서 지원되는 장치 인터페이스 클래스 GUID 목록은 [Windows 컨테이너 문서](https://docs.microsoft.com/en-us/virtualization/windowscontainers/deploy-containers/hardware-devices-in-containers)에 정의된 표를 참고하세요.

프로세스 격리 Windows 컨테이너에 이 옵션을 지정하면 Docker는 요청한 장치 인터페이스 클래스 GUID를 구현하는 *모든* 장치를 컨테이너에서 사용할 수 있게 합니다. 예를 들어 아래 명령은 호스트의 모든 COM 포트를 컨테이너에서 볼 수 있게 합니다.

```powershell
PS C:\> docker run --device=class/86E0D1E0-8089-11D0-9CE4-08003E301F73 mcr.microsoft.com/windows/servercore:ltsc2019
```

!!! note "Note"

    `--device` 옵션은 프로세스 격리 Windows 컨테이너에서만 지원되며, 컨테이너 격리가 `hyperv`이면 오류가 발생합니다.

#### CDI 장치

[Container Device Interface (CDI)](https://github.com/cncf-tags/container-device-interface/blob/main/SPEC.md)는 컨테이너 런타임이 서드파티 장치와 상호 작용할 수 있는 컨테이너를 생성하기 위한 표준화된 메커니즘입니다.

CDI는 현재 Linux 컨테이너에서만 지원되며 Docker Engine 28.3.0부터 기본적으로 활성화되어 있습니다.

CDI에서는 JSON 또는 YAML 파일을 사용하여 장치 구성을 선언적으로 정의합니다. 컨테이너가 장치 노드와 상호 작용할 수 있게 하는 것 외에도 환경 변수, 호스트 마운트(예: 공유 객체), 실행 가능한 훅과 같은 장치에 대한 추가 구성을 지정할 수 있습니다.

다음 예제와 같이 장치의 정규화된 이름을 사용하여 `--device` 플래그로 CDI 장치를 참조할 수 있습니다.

```console
$ docker run --device=vendor.com/class=device-name --rm -it ubuntu
```

이는 다음을 가정할 때, 지정한 CDI 장치 `vendor.com/class=device-name`에 접근할 수 있는 `ubuntu` 컨테이너를 시작합니다.

- 요청한 장치에 대한 유효한 CDI 사양(JSON 또는 YAML 파일)을
    데몬을 실행하는 시스템의 구성된 CDI 사양 디렉터리 중
    하나에서 사용할 수 있습니다.
- 데몬에서 CDI 기능이 활성화되어 있습니다. [CDI 장치
    활성화](../../dockerd.md#configure-cdi-devices)를 참고하세요.

### STDIN/STDOUT/STDERR에 연결(-a, --attach) {#attach}

`--attach`(또는 `-a`) 플래그는 `docker run`이 컨테이너의 `STDIN`, `STDOUT` 또는 `STDERR`에 바인딩하도록 합니다. 이를 통해 필요에 따라 출력과 입력을 조작할 수 있습니다. 다음과 같이 세 가지 표준 스트림(`STDIN`, `STDOUT`, `STDERR`) 중 어디에 연결할지 지정할 수 있습니다.

```console
$ docker run -a stdin -a stdout -i -t ubuntu /bin/bash
```

다음 예제는 컨테이너의 `STDIN`에만 연결하여 데이터를 컨테이너로 파이프하고 컨테이너의 ID를 출력합니다.

```console
$ echo "test" | docker run -i -a stdin ubuntu cat -
```

다음 예제는 출력이 컨테이너의 `STDERR`에만 연결되어 있으므로 오류가 없는 한 콘솔에 아무것도 출력하지 않습니다. 컨테이너의 로그에는 `STDERR`와 `STDOUT`에 쓰인 내용이 여전히 저장됩니다.

```console
$ docker run -a stderr ubuntu echo test
```

다음 예제는 `--attach`를 사용하여 파일을 컨테이너로 파이프하는 방법을 보여 줍니다. 이 명령은 빌드가 완료된 후 컨테이너의 ID를 출력하며, `docker logs`를 사용하여 빌드 로그를 가져올 수 있습니다. 이는 파일이나 다른 것을 컨테이너로 파이프하고 컨테이너 실행이 끝난 후 컨테이너의 ID를 가져와야 할 때 유용합니다.

```console
$ cat somefile | docker run -i -a stdin mybuilder dobuild
```

!!! note "Note"

    컨테이너 안에서 PID 1로 실행되는 프로세스는 Linux에서 특별하게 취급됩니다. 기본 동작을 가진 모든 시그널을 무시합니다. 따라서 그렇게 하도록 코딩되어 있지 않으면 프로세스는 `SIGINT`나 `SIGTERM`을 받아도 종료되지 않습니다.

[`docker cp` 명령](cp.md)도 참고하세요.

### STDIN을 열어 두기(-i, --interactive) {#interactive}

`--interactive`(또는 `-i`) 플래그는 컨테이너의 `STDIN`을 열어 두어 표준 입력을 통해 컨테이너에 입력을 보낼 수 있게 합니다.

```console
$ echo hello | docker run --rm -i busybox cat
hello
```

`-i` 플래그는 대부분 `--tty` 플래그와 함께 사용되어, 컨테이너의 I/O 스트림을 의사 터미널에 바인딩하고 컨테이너에 대한 대화형 터미널 세션을 만듭니다. 더 많은 예제는 [의사 TTY 할당](#tty)을 참고하세요.

```console
$ docker run -it debian
root@10a3e71492b0:/# factor 90
90: 2 3 3 5
root@10a3e71492b0:/# exit
exit
```

`-i` 플래그만 단독으로 사용하면 입력을 컨테이너로 파이프하는 것과 같은 조합이 가능합니다.

```console
$ docker run --rm -i busybox echo "foo bar baz" \
  | docker run --rm -i busybox awk '{ print $2 }' \
  | docker run --rm -i busybox rev
rab
```

### init 프로세스 지정 {#init}

`--init` 플래그를 사용하여 컨테이너에서 PID 1로 init 프로세스를 사용해야 함을 나타낼 수 있습니다. init 프로세스를 지정하면 좀비 프로세스 회수와 같은 init 시스템의 일반적인 책임이 생성된 컨테이너 안에서 수행됩니다.

사용되는 기본 init 프로세스는 Docker 데몬 프로세스의 시스템 경로에서 처음 발견되는 `docker-init` 실행 파일입니다. 기본 설치에 포함된 이 `docker-init` 바이너리는 [tini](https://github.com/krallin/tini)를 기반으로 합니다.

### 의사 TTY 할당(-t, --tty) {#tty}

`--tty`(또는 `-t`) 플래그는 의사 TTY를 컨테이너에 연결하여 터미널을 컨테이너의 I/O 스트림에 연결합니다. 컨테이너에 의사 TTY를 할당하면 TTY 장치가 제공하는 입출력 기능을 사용할 수 있습니다.

예를 들어 다음 명령은 `debian` 컨테이너에서 `passwd` 명령을 실행하여 `root` 사용자의 새 비밀번호를 설정합니다.

```console
$ docker run -i debian passwd root
New password: karjalanpiirakka9
Retype new password: karjalanpiirakka9
passwd: password updated successfully
```

`-i` 플래그만 사용하여 이 명령을 실행하면(컨테이너의 `STDIN`으로 텍스트를 보낼 수 있음) `passwd` 프롬프트가 비밀번호를 일반 텍스트로 표시합니다. 그러나 `-t` 플래그도 추가하여 같은 작업을 시도하면 비밀번호가 숨겨집니다.

```console
$ docker run -it debian passwd root
New password:
Retype new password:
passwd: password updated successfully
```

이는 `passwd`가 echo-off TTY 기능을 사용하여 터미널에 문자가 출력되지 않게 할 수 있기 때문입니다.

`-i` 플래그 없이 `-t` 플래그를 사용할 수 있습니다. 이 경우에도 컨테이너에 의사 TTY가 할당되지만 `STDIN`에 쓸 방법은 없습니다. 이것이 유용할 수 있는 유일한 경우는 컨테이너의 출력에 TTY 환경이 필요한 때입니다.

### 사용자 지정 cgroup 지정 {#cgroup-parent}

`--cgroup-parent` 플래그를 사용하면 컨테이너를 실행할 특정 cgroup을 전달할 수 있습니다. 이를 통해 cgroup을 직접 생성하고 관리할 수 있습니다. 해당 cgroup에 사용자 지정 리소스를 정의하고 컨테이너를 공통 부모 그룹 아래에 둘 수 있습니다.

### 동적으로 생성된 장치 사용(--device-cgroup-rule) {#device-cgroup-rule}

Docker는 컨테이너가 사용할 수 있는 장치를 생성 시점에 할당합니다. 할당된 장치는 cgroup.allow 파일에 추가되고, 컨테이너가 실행될 때 컨테이너 안에 생성됩니다. 이는 실행 중인 컨테이너에 새 장치를 추가해야 할 때 문제가 됩니다.

한 가지 해결책은 컨테이너에 더 허용적인 규칙을 추가하여 더 넓은 범위의 장치에 접근할 수 있게 하는 것입니다. 예를 들어 컨테이너가 주 번호 `42`와 임의의 부 번호(새 장치가 나타날 때 추가됨)를 가진 문자 장치에 접근해야 한다면 다음 규칙을 추가합니다.

```console
$ docker run -d --device-cgroup-rule='c 42:* rmw' --name my-container my-image
```

그러면 사용자는 필요한 장치가 추가될 때 해당 장치에 대해 `docker exec my-container mknod newDevX c 42 <minor>`를 실행하는 스크립트를 `udev`가 실행하도록 할 수 있습니다.

!!! note "Note"

    처음부터 존재하는 장치는 여전히 `docker run` / `docker create` 명령에 명시적으로 추가해야 합니다.

### NVIDIA GPU 접근 {#gpus}

`--gpus` 플래그를 사용하면 NVIDIA GPU 리소스에 접근할 수 있습니다. 먼저 [nvidia-container-runtime](https://nvidia.github.io/nvidia-container-runtime/)을 설치해야 합니다.

!!! note "Note"

    `--device` 플래그를 사용하여 GPU를 CDI 장치로 지정할 수도 있습니다. [CDI 장치](#cdi-devices)를 참고하세요.

자세한 내용은 [컨테이너의 리소스 지정](../../../../engine/containers/resource_constraints.md)을 읽어 보세요.

`--gpus`를 사용하려면 사용할 GPU(또는 all)를 지정합니다. 값을 제공하지 않으면 Docker는 사용 가능한 모든 GPU를 사용합니다. 아래 예제는 사용 가능한 모든 GPU를 노출합니다.

```console
$ docker run -it --rm --gpus all ubuntu nvidia-smi
```

`device` 옵션을 사용하여 GPU를 지정합니다. 아래 예제는 특정 GPU를 노출합니다.

```console
$ docker run -it --rm --gpus device=GPU-3a23c669-1f69-c64e-cf85-44e9b07e7a2a ubuntu nvidia-smi
```

아래 예제는 첫 번째와 세 번째 GPU를 노출합니다.

```console
$ docker run -it --rm --gpus '"device=0,2"' ubuntu nvidia-smi
```

### 재시작 정책(--restart) {#restart}

컨테이너의 *재시작 정책*을 지정하려면 `--restart` 플래그를 사용합니다. 재시작 정책은 컨테이너가 종료된 후 Docker 데몬이 컨테이너를 재시작할지 여부를 제어합니다. Docker는 다음 재시작 정책을 지원합니다.

| 플래그 | 설명 |
| :------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no` | 컨테이너를 자동으로 재시작하지 않습니다. (기본값) |
| `on-failure[:max-retries]` | 컨테이너가 0이 아닌 종료 코드로 나타나는 오류로 인해 종료되면 컨테이너를 재시작합니다. 선택적으로 `:max-retries` 옵션을 사용하여 Docker 데몬이 컨테이너 재시작을 시도하는 횟수를 제한할 수 있습니다. `on-failure` 정책은 컨테이너가 실패로 종료된 경우에만 재시작을 유발합니다. 데몬이 재시작되는 경우에는 컨테이너를 재시작하지 않습니다. |
| `always` | 컨테이너가 중지되면 항상 재시작합니다. 수동으로 중지한 경우에는 Docker 데몬이 재시작되거나 컨테이너 자체를 수동으로 재시작할 때만 재시작됩니다. |
| `unless-stopped` | `always`와 비슷하지만, 컨테이너가 (수동으로 또는 다른 방식으로) 중지되면 Docker 데몬이 재시작된 후에도 재시작되지 않습니다. |

```console
$ docker run --restart=always redis
```

이는 재시작 정책을 **always**로 하여 `redis` 컨테이너를 실행합니다. 컨테이너가 종료되면 Docker가 재시작합니다.

컨테이너에 재시작 정책이 활성화되어 있으면 [`docker ps`](ls.md)에 `Up` 또는 `Restarting`으로 표시됩니다. [`docker events`](../system/events.md)를 사용하여 재시작 정책이 적용되는 것을 확인하는 것도 유용할 수 있습니다.

서버에 과부하가 걸리는 것을 방지하기 위해 각 재시작 전에 점점 늘어나는 지연(이전 지연의 두 배, 100밀리초부터 시작)이 추가됩니다. 즉, 데몬은 100ms, 200ms, 400, 800, 1600 순으로 기다리며, `on-failure` 제한이나 최대 지연인 1분에 도달하거나 컨테이너를 `docker stop` 또는 `docker rm -f`할 때까지 계속합니다.

컨테이너가 성공적으로 재시작되면(컨테이너가 시작되어 10초 이상 실행되면) 지연은 기본값인 100ms로 초기화됩니다.

#### 재시작 시도 횟수 제한 지정

**on-failure** 정책을 사용할 때 Docker가 컨테이너 재시작을 시도하는 최대 횟수를 지정할 수 있습니다. 기본적으로 Docker는 컨테이너 재시작 시도를 멈추지 않습니다.

다음 예제는 재시작 정책을 **on-failure**로, 최대 재시작 횟수를 10으로 하여 `redis` 컨테이너를 실행합니다.

```console
$ docker run --restart=on-failure:10 redis
```

`redis` 컨테이너가 0이 아닌 종료 상태로 연속 10회 넘게 종료되면 Docker는 컨테이너 재시작 시도를 중지합니다. 최대 재시작 제한은 **on-failure** 정책에서만 유효합니다.

#### 컨테이너 재시작 검사

컨테이너의 재시작(시도) 횟수는 [`docker inspect`](../inspect.md) 명령을 사용하여 얻을 수 있습니다. 예를 들어 컨테이너 "my-container"의 재시작 횟수를 얻으려면 다음과 같이 합니다.

```console
$ docker inspect -f "{{ .RestartCount }}" my-container
2
```

또는 컨테이너가 마지막으로 (재)시작된 시간을 얻으려면 다음과 같이 합니다.

```console
$ docker inspect -f "{{ .State.StartedAt }}" my-container
2015-03-04T23:47:07.691840179Z
```

`--restart`(재시작 정책)를 `--rm`(정리) 플래그와 함께 사용하면 오류가 발생합니다. 컨테이너가 재시작되면 연결된 클라이언트의 연결이 끊어집니다.

### 정리(--rm) {#rm}

기본적으로 컨테이너의 파일 시스템은 컨테이너가 종료된 후에도 유지됩니다. 컨테이너의 최종 상태를 검사할 수 있고 모든 데이터가 유지되므로 디버깅이 훨씬 쉬워집니다.

수명이 짧은 **포그라운드** 프로세스를 실행하는 경우 이러한 컨테이너 파일 시스템이 쌓이기 시작할 수 있습니다. 컨테이너가 종료될 때 Docker가 컨테이너를 자동으로 정리하고 파일 시스템을 제거하도록 하려면 `--rm` 플래그를 사용합니다.

```text
--rm: Automatically remove the container and its associated anonymous volumes when it exits
```

!!! note "Note"

    `--rm` 플래그를 설정하면 Docker는 컨테이너가 제거될 때 컨테이너와 연결된 익명 볼륨도 제거합니다. 이는 `docker rm -v my-container`를 실행하는 것과 비슷합니다. 이름 없이 지정된 볼륨만 제거됩니다. 예를 들어 다음 명령을 실행하면 볼륨 `/foo`는 제거되지만 `/bar`는 제거되지 않습니다.

    ```console
    $ docker run --rm -v /foo -v awesome:/bar busybox top
    ```

    `--volumes-from`으로 상속된 볼륨도 같은 논리로 제거됩니다. 원래 볼륨이 이름과 함께 지정되었다면 제거되지 않습니다.

### 컨테이너 hosts 파일에 항목 추가(--add-host) {#add-host}

하나 이상의 `--add-host` 플래그를 사용하여 컨테이너의 `/etc/hosts` 파일에 다른 호스트를 추가할 수 있습니다. 다음 예제는 `my-hostname`이라는 호스트의 정적 주소를 추가합니다.

```console
$ docker run --add-host=my-hostname=8.8.8.8 --rm -it alpine

/ # ping my-hostname
PING my-hostname (8.8.8.8): 56 data bytes
64 bytes from 8.8.8.8: seq=0 ttl=37 time=93.052 ms
64 bytes from 8.8.8.8: seq=1 ttl=37 time=92.467 ms
64 bytes from 8.8.8.8: seq=2 ttl=37 time=92.252 ms
^C
--- my-hostname ping statistics ---
4 packets transmitted, 4 packets received, 0% packet loss
round-trip min/avg/max = 92.209/92.495/93.052 ms
```

IPv6 주소는 대괄호로 감쌀 수 있습니다.

```console
$ docker run --add-host my-hostname=[2001:db8::33] --rm -it alpine
```

`--add-host` 플래그는 호스트의 내부 IP 주소로 해석되는 특수 값 `host-gateway`를 지원합니다. 이는 컨테이너가 호스트 머신에서 실행 중인 서비스에 연결하게 하려는 경우 유용합니다.

관례적으로 `host-gateway`를 가리키는 호스트 이름으로 `host.docker.internal`을 사용합니다. Docker Desktop은 이 호스트 이름을 자동으로 해석합니다. [Docker Desktop의 네트워킹 사용 방법 살펴보기](../../../../desktop/features/networking/networking-how-tos.md#connect-a-container-to-a-service-on-the-host)와 [호스트 게이트웨이 IP 구성](../../dockerd.md#configure-host-gateway-ip)을 참고하세요.

다음 예제는 특수 값 `host-gateway`가 어떻게 작동하는지 보여 줍니다. 이 예제는 호스트의 내부 IP로 해석되는 `host.docker.internal` 호스트 이름을 통해 호스트에서 컨테이너로 파일을 제공하는 HTTP 서버를 실행합니다.

```console
$ echo "hello from host!" > ./hello
$ python3 -m http.server 8000
Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...
$ docker run \
  --add-host host.docker.internal=host-gateway \
  curlimages/curl -s host.docker.internal:8000/hello
hello from host!
```

`--add-host` 플래그는 `:` 구분자도 받습니다. 예를 들면 다음과 같습니다.

```console
$ docker run --add-host=my-hostname:8.8.8.8 --rm -it alpine
```

### 로깅 드라이버(--log-driver) {#log-driver}

컨테이너는 Docker 데몬과 다른 로깅 드라이버를 가질 수 있습니다. 컨테이너의 로깅 드라이버를 구성하려면 `docker run` 명령에 `--log-driver=<DRIVER>`를 사용합니다.

지원되는 로깅 드라이버와 사용 방법에 대해 알아보려면 [로깅 드라이버 구성](../../../../engine/logging/configure.md)을 참고하세요.

컨테이너의 로깅을 비활성화하려면 `--log-driver` 플래그를 `none`으로 설정합니다.

```console
$ docker run --log-driver=none -d nginx:alpine
5101d3b7fe931c27c2ba0e65fd989654d297393ad65ae238f20b97a020e7295b
$ docker logs 5101d3b
Error response from daemon: configured logging driver does not support reading
```

### 컨테이너에 ulimit 설정(--ulimit) {#ulimit}

컨테이너에서 `ulimit` 설정을 지정하려면 기본 컨테이너에서는 사용할 수 없는 추가 권한이 필요하므로, `--ulimit` 플래그를 사용하여 설정할 수 있습니다. `<type>=<soft limit>[:<hard limit>]` 형식으로 소프트 제한과 하드 제한을 사용하여 `--ulimit`을 지정합니다. 예를 들면 다음과 같습니다.

```console
$ docker run --ulimit nofile=1024:1024 --rm debian sh -c "ulimit -n"
1024
```

!!! note "Note"

    하드 제한 값을 제공하지 않으면 Docker는 두 값 모두에 소프트 제한 값을 사용합니다. 값을 전혀 제공하지 않으면 데몬에 설정된 기본 `ulimits`에서 상속됩니다.

!!! note "Note"

    `as` 옵션은 사용 중단되었습니다. 즉, 다음 스크립트는 지원되지 않습니다.

    ```console
    $ docker run -it --ulimit as=1024 fedora /bin/bash
    ```

#### `--ulimit`에 지원되는 옵션:

| 옵션 | 설명 |
|:-------------|:----------------------------------------------------------|
| `core` | 생성되는 코어 파일의 최대 크기(`RLIMIT_CORE`) |
| `cpu` | CPU 시간 제한(초)(`RLIMIT_CPU`) |
| `data` | 최대 데이터 세그먼트 크기(`RLIMIT_DATA`) |
| `fsize` | 최대 파일 크기(`RLIMIT_FSIZE`) |
| `locks` | 최대 파일 잠금 수(`RLIMIT_LOCKS`) |
| `memlock` | 메모리에 잠긴 주소 공간의 최대 크기(`RLIMIT_MEMLOCK`) |
| `msgqueue` | POSIX 메시지 큐의 최대 바이트 수(`RLIMIT_MSGQUEUE`) |
| `nice` | 최대 nice 우선순위 조정(`RLIMIT_NICE`) |
| `nofile` | 열린 파일 디스크립터의 최대 수(`RLIMIT_NOFILE`) |
| `nproc` | 사용 가능한 프로세스의 최대 수(`RLIMIT_NPROC`) |
| `rss` | 최대 상주 집합 크기(`RLIMIT_RSS`) |
| `rtprio` | 최대 실시간 스케줄링 우선순위(`RLIMIT_RTPRIO`) |
| `rttime` | 최대 실시간 실행 시간(`RLIMIT_RTTIME`) |
| `sigpending` | 보류 중인 시그널의 최대 수(`RLIMIT_SIGPENDING`) |
| `stack` | 최대 스택 크기(`RLIMIT_STACK`) |

Docker는 값을 적절한 OS `syscall`로 보내며 바이트 변환을 수행하지 않습니다. 값을 설정할 때 이 점을 고려하세요.

#### `nproc` 사용 시

Linux는 `nproc`을 컨테이너가 아니라 사용자가 사용할 수 있는 최대 프로세스 수를 설정하는 데 사용하므로, `ulimit` 플래그로 `nproc`을 설정할 때는 주의하세요. 예를 들어 `daemon` 사용자로 컨테이너 네 개를 시작해 보겠습니다.

```console
$ docker run -d -u daemon --ulimit nproc=3 busybox top

$ docker run -d -u daemon --ulimit nproc=3 busybox top

$ docker run -d -u daemon --ulimit nproc=3 busybox top

$ docker run -d -u daemon --ulimit nproc=3 busybox top
```

네 번째 컨테이너는 실패하고 "[8] System error: resource temporarily unavailable" 오류를 보고합니다. 호출자가 `nproc=3`을 설정하여 처음 세 컨테이너가 `daemon` 사용자에게 설정된 프로세스 할당량 세 개를 모두 사용했기 때문에 실패합니다.

### 컨테이너의 umask 설정(--umask) {#umask}

`--umask` 플래그는 컨테이너 프로세스의 umask를 설정하며, 이는 컨테이너 안에서 생성되는 파일과 디렉터리의 기본 권한을 제어합니다. 값은 8진수 표기법으로 지정해야 합니다. 앞의 0은 선택 사항입니다. 예를 들어 umask가 `022`이면 새 파일은 `644` 권한(`-rw-r--r--`)으로, 새 디렉터리는 `755` 권한(`drwxr-xr-x`)으로 생성됩니다.

`--umask` 플래그를 설정하지 않으면 OCI 런타임이 자체 기본 umask를 적용합니다. 기본 OCI 런타임(runc)은 기본 umask로 `0022`를 사용하지만, 이 값은 구현에서 정의하는 것이므로 OCI 런타임마다 다를 수 있습니다.

```console
$ docker run --rm busybox sh -c umask
0022
```

`--umask` 플래그를 설정하면 그 값이 컨테이너의 엔트리포인트, `docker exec`로 시작한 프로세스, 상태 확인(healthcheck)에 사용되는 OCI 프로세스 구성에 포함됩니다. OCI 런타임이 이 값을 따르는지는 런타임에 따라 다릅니다. runc는 `docker exec`와 상태 확인에서 구성된 umask를 따릅니다.

사용자 지정 umask를 설정하려면 `--umask` 플래그에 8진수 값을 지정합니다.

```console
$ docker run --rm --umask 077 busybox sh -c umask
0077
```

umask는 나중에 `docker exec`로 시작한 프로세스에도 적용됩니다.

```console
$ docker run --rm -d --name umask-test --umask 077 busybox sleep 60
$ docker exec umask-test sh -c umask
0077
```

umask를 `0`으로 설정하면 어떤 권한 비트도 가리지 않으므로 파일과 디렉터리가 전체 권한을 유지합니다. 다음 예제는 컨테이너 안에 파일과 디렉터리를 만듭니다.

```console
$ docker run --rm --umask 0 busybox sh -c 'touch file && mkdir dir && stat -c "%a %n" file dir'
666 file
777 dir
```

### 시그널로 컨테이너 중지하기(--stop-signal) {#stop-signal}

`--stop-signal` 플래그는 컨테이너가 종료되도록 보낼 시스템 콜 시그널을 설정합니다. 이 시그널은 `SIGKILL`처럼 `SIG<NAME>` 형식의 시그널 이름이거나, `9`처럼 커널 시스템 콜 테이블의 위치와 일치하는 부호 없는 숫자일 수 있습니다.

기본값은 이미지의 [`STOPSIGNAL`](../../../dockerfile.md#stopsignal)로 정의되며, 이미지에 `STOPSIGNAL`이 정의되어 있지 않으면 `SIGTERM`입니다.

### 선택적 보안 옵션(--security-opt) {#security-opt}

| 옵션                                    | 설명                                                                                                                                                                                                      |
|:------------------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `--security-opt="label=user:USER"`        | 컨테이너의 레이블 사용자 설정                                                                                                                                                                             |
| `--security-opt="label=role:ROLE"`        | 컨테이너의 레이블 역할 설정                                                                                                                                                                             |
| `--security-opt="label=type:TYPE"`        | 컨테이너의 레이블 타입 설정                                                                                                                                                                             |
| `--security-opt="label=level:LEVEL"`      | 컨테이너의 레이블 수준 설정                                                                                                                                                                            |
| `--security-opt="label=disable"`          | 컨테이너의 레이블 제한 끄기                                                                                                                                                                     |
| `--security-opt="apparmor=PROFILE"`       | 컨테이너에 적용할 apparmor 프로필 설정                                                                                                                                                          |
| `--security-opt="no-new-privileges=true"` | 컨테이너 프로세스가 새 권한을 얻지 못하게 하기                                                                                                                                                          |
| `--security-opt="seccomp=unconfined"`     | 컨테이너의 seccomp 제한 끄기                                                                                                                                                                   |
| `--security-opt="seccomp=builtin"`        | 컨테이너에 기본(내장) seccomp 프로필을 사용합니다. 사용자 지정 기본 프로필이 설정되어 있거나 seccomp가 비활성화된("unconfined") 데몬에서 실행되는 컨테이너에 seccomp를 활성화할 때 사용할 수 있습니다. |
| `--security-opt="seccomp=profile.json"`   | seccomp 필터로 사용할, 허용된 시스템 콜 목록이 담긴 seccomp Json 파일                                                                                                                                           |
| `--security-opt="systempaths=unconfined"` | 컨테이너의 시스템 경로(마스킹된 경로, 읽기 전용 경로) 제한 끄기                                                                                                                           |

`--security-opt` 플래그를 사용하면 컨테이너의 기본 레이블 지정 방식을 재정의할 수 있습니다. 다음 명령에서 수준(level)을 지정하면 컨테이너 간에 같은 콘텐츠를 공유할 수 있습니다.

```console
$ docker run --security-opt label=level:s0:c100,c200 -it fedora bash
```

!!! note "Note"

    MLS 레이블의 자동 변환은 지원되지 않습니다.

컨테이너의 보안 레이블 지정을 완전히 비활성화하려면 `label=disable`을 사용합니다.

```console
$ docker run --security-opt label=disable -it ubuntu bash
```

컨테이너 안의 프로세스에 더 엄격한 보안 정책을 적용하려면 사용자 지정 `type` 레이블을 지정할 수 있습니다. 다음 예제는 Apache 포트에서만 수신 대기할 수 있는 컨테이너를 실행합니다.

```console
$ docker run --security-opt label=type:svirt_apache_t -it ubuntu bash
```

!!! note "Note"

    `svirt_apache_t` 타입을 정의하는 정책을 작성해야 합니다.

컨테이너 프로세스가 추가 권한을 얻지 못하게 하려면 다음 명령을 사용할 수 있습니다.

```console
$ docker run --security-opt no-new-privileges -it ubuntu bash
```

이렇게 하면 `su`나 `sudo`처럼 권한을 높이는 명령이 더 이상 동작하지 않습니다. 또한 seccomp 필터가 권한을 내려놓은 뒤, 즉 더 나중에 적용되므로 더 제한적인 필터 집합을 사용할 수 있습니다. 자세한 내용은 [커널 문서](https://www.kernel.org/doc/Documentation/prctl/no_new_privs.txt)를 참고하세요.

Windows에서는 `--security-opt` 플래그로 `credentialspec` 옵션을 지정할 수 있습니다. `credentialspec`은 `file://spec.txt` 또는 `registry://keyname` 형식이어야 합니다.

### 타임아웃을 두고 컨테이너 중지하기(--stop-timeout) {#stop-timeout}

`--stop-timeout` 플래그는 미리 정의된 시스템 콜 시그널(`--stop-signal` 참고)을 보낸 뒤 컨테이너가 중지될 때까지 기다리는 시간(초)을 설정합니다. 타임아웃이 지나도 컨테이너가 종료되지 않으면 `SIGKILL` 시그널로 강제 종료됩니다.

`--stop-timeout`을 `-1`로 설정하면 타임아웃이 적용되지 않으며, 데몬은 컨테이너가 종료될 때까지 무기한 기다립니다.

기본값은 데몬이 결정하며, Linux 컨테이너는 10초, Windows 컨테이너는 30초입니다.

### 컨테이너의 격리 기술 지정하기(--isolation) {#isolation}

이 옵션은 Windows에서 Docker 컨테이너를 실행하는 상황에서 유용합니다. `--isolation=<value>` 옵션은 컨테이너의 격리 기술을 설정합니다. Linux에서는 Linux 네임스페이스를 사용하는 `default` 옵션만 지원됩니다. Linux에서 다음 두 명령은 동일합니다.

```console
$ docker run -d busybox top
$ docker run -d --isolation default busybox top
```

Windows에서 `--isolation`은 다음 값 중 하나를 받을 수 있습니다.

| 값     | 설명                                                                                |
|:----------|:-------------------------------------------------------------------------------------------|
| `default` | Docker 데몬의 `--exec-opt`로 지정한 값 또는 시스템 기본값을 사용합니다(아래 참고). |
| `process` | 커널을 공유하는 네임스페이스 격리입니다.                                                         |
| `hyperv`  | Hyper-V 하이퍼바이저 파티션 기반 격리입니다.                                              |

기본 격리 방식은 Windows 서버 운영 체제에서는 `process`이고, Windows 10 같은 Windows 클라이언트 운영 체제에서는 `hyperv`입니다. 프로세스 격리는 성능이 더 좋지만 이미지와 호스트가 같은 커널 버전을 사용해야 합니다.

Windows 서버에서 기본 구성을 가정하면 다음 명령들은 동일하며 `process` 격리로 실행됩니다.

```powershell
PS C:\> docker run -d microsoft/nanoserver powershell echo process
PS C:\> docker run -d --isolation default microsoft/nanoserver powershell echo process
PS C:\> docker run -d --isolation process microsoft/nanoserver powershell echo process
```

Docker `daemon`에 `--exec-opt isolation=hyperv` 옵션을 설정했거나 Windows 클라이언트 기반 데몬에서 실행하는 경우, 다음 명령들은 동일하며 `hyperv` 격리로 실행됩니다.

```powershell
PS C:\> docker run -d microsoft/nanoserver powershell echo hyperv
PS C:\> docker run -d --isolation default microsoft/nanoserver powershell echo hyperv
PS C:\> docker run -d --isolation hyperv microsoft/nanoserver powershell echo hyperv
```

### 컨테이너가 사용할 수 있는 메모리의 하드 제한 지정하기(-m, --memory) {#memory}

이 매개변수는 항상 컨테이너가 사용할 수 있는 메모리의 상한을 설정합니다. Linux에서는 이 값이 cgroup에 설정되며, 컨테이너 안의 애플리케이션은 `/sys/fs/cgroup/memory/memory.limit_in_bytes`에서 이를 조회할 수 있습니다.

Windows에서는 사용하는 격리 유형에 따라 컨테이너에 미치는 영향이 다릅니다.

- `process` 격리에서는 Windows가 컨테이너 안에서 실행되는 애플리케이션에 제한값이 아니라 호스트 시스템의 전체 메모리를 보고합니다.

    ```powershell
    PS C:\> docker run -it -m 2GB --isolation=process microsoft/nanoserver powershell Get-ComputerInfo *memory*

    CsTotalPhysicalMemory      : 17064509440
    CsPhyicallyInstalledMemory : 16777216
    OsTotalVisibleMemorySize   : 16664560
    OsFreePhysicalMemory       : 14646720
    OsTotalVirtualMemorySize   : 19154928
    OsFreeVirtualMemory        : 17197440
    OsInUseVirtualMemory       : 1957488
    OsMaxProcessMemorySize     : 137438953344
    ```

- `hyperv` 격리에서는 Windows가 메모리 제한에 컨테이너를 호스팅하는 데 필요한 최소한의 OS를 더한 크기를 담을 수 있는 유틸리티 VM을 만듭니다. 이 크기가 "Total Physical Memory"로 보고됩니다.

    ```powershell
    PS C:\> docker run -it -m 2GB --isolation=hyperv microsoft/nanoserver powershell Get-ComputerInfo *memory*

    CsTotalPhysicalMemory      : 2683355136
    CsPhyicallyInstalledMemory :
    OsTotalVisibleMemorySize   : 2620464
    OsFreePhysicalMemory       : 2306552
    OsTotalVirtualMemorySize   : 2620464
    OsFreeVirtualMemory        : 2356692
    OsInUseVirtualMemory       : 263772
    OsMaxProcessMemorySize     : 137438953344
    ```

### 런타임에 네임스페이스가 적용된 커널 매개변수(sysctl) 구성하기(--sysctl) {#sysctl}

`--sysctl`은 컨테이너에서 네임스페이스가 적용된 커널 매개변수(sysctl)를 설정합니다. 예를 들어 컨테이너의 네트워크 네임스페이스에서 IP 포워딩을 켜려면 다음 명령을 실행합니다.

```console
$ docker run --sysctl net.ipv4.ip_forward=1 someimage
```

!!! note "Note"

    모든 sysctl에 네임스페이스가 적용되는 것은 아닙니다. Docker는 호스트 시스템까지 변경하는 sysctl을 컨테이너 안에서 변경하는 것을 지원하지 않습니다. 커널이 발전함에 따라 더 많은 sysctl에 네임스페이스가 적용될 것으로 예상합니다.

#### 현재 지원되는 sysctl

IPC 네임스페이스:

- `kernel.msgmax`, `kernel.msgmnb`, `kernel.msgmni`, `kernel.sem`,
    `kernel.shmall`, `kernel.shmmax`, `kernel.shmmni`, `kernel.shm_rmid_forced`.
- `fs.mqueue.*`로 시작하는 sysctl
- `--ipc=host` 옵션을 사용하면 이 sysctl은 허용되지 않습니다.

네트워크 네임스페이스:

- `net.*`로 시작하는 sysctl
- `--network=host` 옵션을 사용하면 이 sysctl은 사용할 수 없습니다.
