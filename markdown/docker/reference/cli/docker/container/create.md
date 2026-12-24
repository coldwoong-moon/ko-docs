<!-- 원문: https://docs.docker.com/reference/cli/docker/container/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container create

| 설명 | 새 컨테이너 생성 |
| - | - |
| **사용법** | `docker container create [OPTIONS] IMAGE [COMMAND] [ARG...]` |
| **별칭** | `docker create` |

## 설명

`docker container create`(축약형: `docker create`) 명령은 지정한 이미지에서 새 컨테이너를 생성하되 시작하지는 않습니다.

컨테이너를 생성할 때 Docker 데몬은 지정한 이미지 위에 쓰기 가능한 컨테이너 레이어를 만들고, 지정한 명령을 실행할 수 있도록 준비합니다. 그런 다음 컨테이너 ID가 `STDOUT`에 출력됩니다. 이는 컨테이너가 시작되지 않는다는 점을 제외하면 `docker run -d`와 비슷합니다. 이후 언제든지 `docker container start`(축약형: `docker start`) 명령을 사용하여 컨테이너를 시작할 수 있습니다.

이는 필요할 때 바로 시작할 수 있도록 컨테이너 구성을 미리 설정해 두고 싶을 때 유용합니다. 새 컨테이너의 초기 상태는 `created`입니다.

`docker create` 명령은 대부분의 옵션을 `docker run` 명령(시작하기 전에 `docker create`를 수행함)과 공유합니다. 사용 가능한 플래그와 옵션에 대한 자세한 내용은 [`docker run` CLI 레퍼런스](run.md)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--add-host` |  | 사용자 지정 호스트-IP 매핑 추가(host:ip) |
| `--annotation` |  | (API 1.43+) 컨테이너에 어노테이션 추가(OCI 런타임으로 전달됨) |
| `-a, --attach` |  | STDIN, STDOUT 또는 STDERR에 연결 |
| `--blkio-weight` |  | 블록 IO(상대 가중치), 10에서 1000 사이 또는 0으로 비활성화(기본값 0) |
| `--blkio-weight-device` |  | 블록 IO 가중치(장치별 상대 가중치) |
| `--cap-add` |  | Linux 커널 권한(capability) 추가 |
| `--cap-drop` |  | Linux 커널 권한(capability) 제거 |
| `--cgroup-parent` |  | 컨테이너의 선택적 부모 cgroup |
| `--cgroupns` |  | (API 1.41+) 사용할 cgroup 네임스페이스(host\|private)<br>'host':    Docker 호스트의 cgroup 네임스페이스에서 컨테이너 실행<br>'private': 자체 비공개 cgroup 네임스페이스에서 컨테이너 실행<br>'':        데몬의 default-cgroupns-mode 옵션으로<br>           구성된 cgroup 네임스페이스 사용(기본값) |
| `--cidfile` |  | 컨테이너 ID를 파일에 쓰기 |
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
| `--device` |  | 컨테이너에 호스트 장치 추가 |
| `--device-cgroup-rule` |  | cgroup 허용 장치 목록에 규칙 추가 |
| `--device-read-bps` |  | 장치의 읽기 속도 제한(초당 바이트) |
| `--device-read-iops` |  | 장치의 읽기 속도 제한(초당 IO) |
| `--device-write-bps` |  | 장치의 쓰기 속도 제한(초당 바이트) |
| `--device-write-iops` |  | 장치의 쓰기 속도 제한(초당 IO) |
| `--dns` |  | 사용자 지정 DNS 서버 설정 |
| `--dns-option` |  | DNS 옵션 설정 |
| `--dns-search` |  | 사용자 지정 DNS 검색 도메인 설정 |
| `--domainname` |  | 컨테이너 NIS 도메인 이름 |
| `--entrypoint` |  | 이미지의 기본 ENTRYPOINT 덮어쓰기 |
| `-e, --env` |  | 환경 변수 설정 |
| `--env-file` |  | 환경 변수 파일 읽기 |
| `--expose` |  | 포트 또는 포트 범위 노출 |
| `--gpus` |  | (API 1.40+) 컨테이너에 추가할 GPU 장치('all'은 모든 GPU 전달) |
| `--group-add` |  | 참여할 추가 그룹 추가 |
| `--health-cmd` |  | 상태를 확인하기 위해 실행할 명령 |
| `--health-interval` |  | 검사 실행 간격(ms\|s\|m\|h)(기본값 0s) |
| `--health-retries` |  | 비정상으로 보고하는 데 필요한 연속 실패 횟수 |
| `--health-start-interval` |  | (API 1.44+) 시작 기간 동안의 검사 실행 간격(ms\|s\|m\|h)(기본값 0s) |
| `--health-start-period` |  | (API 1.29+) health-retries 카운트다운을 시작하기 전에 컨테이너가 초기화될 시작 기간(ms\|s\|m\|h)(기본값 0s) |
| `--health-timeout` |  | 한 번의 검사 실행에 허용되는 최대 시간(ms\|s\|m\|h)(기본값 0s) |
| `--help` |  | 사용법 출력 |
| `-h, --hostname` |  | 컨테이너 호스트 이름 |
| `--init` |  | (API 1.25+) 컨테이너 안에서 시그널을 전달하고 프로세스를 회수하는 init 실행 |
| `-i, --interactive` |  | 연결되지 않은 경우에도 STDIN을 열어 둠 |
| `--io-maxbandwidth` |  | 시스템 드라이브의 최대 IO 대역폭 제한(Windows 전용) |
| `--io-maxiops` |  | 시스템 드라이브의 최대 IOps 제한(Windows 전용) |
| `--ip` | `<nil>` | IPv4 주소(예: 172.30.100.104) |
| `--ip6` | `<nil>` | IPv6 주소(예: 2001:db8::33) |
| `--ipc` |  | 사용할 IPC 모드 |
| `--isolation` |  | 컨테이너 격리 기술 |
| `-l, --label` |  | 컨테이너에 메타데이터 설정 |
| `--label-file` |  | 줄 단위로 구분된 레이블 파일 읽기 |
| `--link` |  | 다른 컨테이너에 대한 링크 추가 |
| `--link-local-ip` |  | 컨테이너 IPv4/IPv6 링크 로컬 주소 |
| `--log-driver` |  | 컨테이너의 로깅 드라이버 |
| `--log-opt` |  | 로그 드라이버 옵션 |
| `--mac-address` |  | 컨테이너 MAC 주소(예: 92:d0:c6:0a:29:33) |
| `-m, --memory` |  | 메모리 제한 |
| `--memory-reservation` |  | 메모리 소프트 제한 |
| `--memory-swap` |  | 메모리와 스왑을 합한 스왑 제한: '-1'은 무제한 스왑 활성화 |
| `--memory-swappiness` | `-1` | 컨테이너 메모리 스와피니스 조정(0~100) |
| `--mount` |  | 컨테이너에 파일 시스템 마운트 연결 |
| `--name` |  | 컨테이너에 이름 할당 |
| `--network` |  | 컨테이너를 네트워크에 연결 |
| `--network-alias` |  | 컨테이너에 네트워크 범위 별칭 추가 |
| `--no-healthcheck` |  | 컨테이너에 지정된 HEALTHCHECK 비활성화 |
| `--oom-kill-disable` |  | OOM Killer 비활성화 |
| `--oom-score-adj` |  | 호스트의 OOM 우선순위 조정(-1000~1000) |
| `--pid` |  | 사용할 PID 네임스페이스 |
| `--pids-limit` |  | 컨테이너 pids 제한 조정(무제한은 -1로 설정) |
| `--platform` |  | (API 1.32+) 서버가 다중 플랫폼을 지원하는 경우 플랫폼 설정 |
| `--privileged` |  | 이 컨테이너에 확장된 권한 부여 |
| `-p, --publish` |  | 컨테이너의 포트를 호스트에 게시 |
| `-P, --publish-all` |  | 노출된 모든 포트를 임의의 포트에 게시 |
| `--pull` | `missing` | 생성하기 전에 이미지 풀(`always`, `missing`, `never`) |
| `-q, --quiet` |  | 풀 출력 숨기기 |
| `--read-only` |  | 컨테이너의 루트 파일 시스템을 읽기 전용으로 마운트 |
| `--restart` | `no` | 컨테이너가 종료될 때 적용할 재시작 정책 |
| `--rm` |  | 컨테이너가 종료되면 컨테이너와 연결된 익명 볼륨을 자동으로 제거 |
| `--runtime` |  | 이 컨테이너에 사용할 런타임 |
| `--security-opt` |  | 보안 옵션 |
| `--shm-size` |  | /dev/shm의 크기 |
| `--stop-signal` |  | 컨테이너를 중지할 시그널 |
| `--stop-timeout` |  | (API 1.25+) 컨테이너를 중지하는 타임아웃(초) |
| `--storage-opt` |  | 컨테이너의 스토리지 드라이버 옵션 |
| `--sysctl` |  | sysctl 옵션 |
| `--tmpfs` |  | tmpfs 디렉터리 마운트 |
| `-t, --tty` |  | 의사 TTY 할당 |
| `--ulimit` |  | ulimit 옵션 |
| `--umask` | `<nil>` | (API 1.56+) 컨테이너의 umask 설정 |
| `--use-api-socket` |  | (실험적(CLI)) Docker API 소켓과 필요한 인증 바인드 마운트 |
| `-u, --user` |  | 사용자 이름 또는 UID(형식: <name\|uid>[:<group\|gid>]) |
| `--userns` |  | 사용할 사용자 네임스페이스 |
| `--uts` |  | 사용할 UTS 네임스페이스 |
| `-v, --volume` |  | 볼륨 바인드 마운트 |
| `--volume-driver` |  | 컨테이너의 선택적 볼륨 드라이버 |
| `--volumes-from` |  | 지정한 컨테이너의 볼륨 마운트 |
| `-w, --workdir` |  | 컨테이너 내부의 작업 디렉터리 |

## 예제

### 컨테이너 생성 및 시작

다음 예제는 의사 TTY가 연결된 대화형 컨테이너를 생성한 다음, 컨테이너를 시작하고 연결합니다.

```console
$ docker container create -i -t --name mycontainer alpine
6d8af538ec541dd581ebc2a24153a28329acb5268abe5ef868c1f1a261221752

$ docker container start --attach -i mycontainer
/ # echo hello world
hello world
```

위 내용은 다음 `docker run`과 같습니다.

```console
$ docker run -it --name mycontainer2 alpine
/ # echo hello world
hello world
```

### 볼륨 초기화

컨테이너 볼륨은 `docker create` 단계(즉, `docker run`도 포함)에서 초기화됩니다. 예를 들어 이를 통해 `data` 볼륨 컨테이너를 `create`한 다음 다른 컨테이너에서 사용할 수 있습니다.

```console
$ docker create -v /data --name data ubuntu

240633dfbb98128fa77473d3d9018f6123b99c454b3251427ae190a7d951ad57

$ docker run --rm --volumes-from data ubuntu ls -la /data

total 8
drwxr-xr-x  2 root root 4096 Dec  5 04:10 .
drwxr-xr-x 48 root root 4096 Dec  5 04:11 ..
```

마찬가지로 호스트 디렉터리를 바인드 마운트한 볼륨 컨테이너를 `create`한 다음 이후의 컨테이너에서 사용할 수 있습니다.

```console
$ docker create -v /home/docker:/docker --name docker ubuntu

9aa88c08f319cd1e4515c3c46b0de7cc9aa75e878357b1e96f91e2c773029f03

$ docker run --rm --volumes-from docker ubuntu ls -la /docker

total 20
drwxr-sr-x  5 1000 staff  180 Dec  5 04:00 .
drwxr-xr-x 48 root root  4096 Dec  5 04:13 ..
-rw-rw-r--  1 1000 staff 3833 Dec  5 04:01 .ash_history
-rw-r--r--  1 1000 staff  446 Nov 28 11:51 .ashrc
-rw-r--r--  1 1000 staff   25 Dec  5 04:00 .gitconfig
drwxr-sr-x  3 1000 staff   60 Dec  1 03:28 .local
-rw-r--r--  1 1000 staff  920 Nov 28 11:51 .profile
drwx--S---  2 1000 staff  460 Dec  5 00:51 .ssh
drwxr-xr-x 32 1000 staff 1140 Dec  5 04:01 docker
```
