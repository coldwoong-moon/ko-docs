<!-- 원문: https://docs.docker.com/reference/cli/docker/container/exec/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container exec

| 설명 | 실행 중인 컨테이너에서 명령 실행 |
| - | - |
| **사용법** | `docker container exec [OPTIONS] CONTAINER COMMAND [ARG...]` |
| **별칭** | `docker exec` |

## 설명

`docker exec` 명령은 실행 중인 컨테이너에서 새 명령을 실행합니다.

`docker exec`로 지정한 명령은 컨테이너의 기본 프로세스(`PID 1`)가 실행 중인 동안에만 실행되며, 컨테이너가 재시작되어도 다시 시작되지 않습니다.

명령은 컨테이너의 기본 작업 디렉터리에서 실행됩니다.

명령은 실행 파일이어야 합니다. 연결된 명령이나 따옴표로 묶은 명령은 작동하지 않습니다.

- 작동함: `docker exec -it my_container sh -c "echo a && echo b"`
- 작동하지 않음: `docker exec -it my_container "echo a && echo b"`

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --detach` |  | 분리 모드: 백그라운드에서 명령 실행 |
| `--detach-keys` |  | 컨테이너를 분리하는 키 시퀀스 재정의 |
| [`-e, --env`](#env) |  | (API 1.25+) 환경 변수 설정 |
| `--env-file` |  | (API 1.25+) 환경 변수 파일 읽기 |
| `-i, --interactive` |  | 연결되지 않은 경우에도 STDIN을 열어 둠 |
| [`--privileged`](#privileged) |  | 명령에 확장된 권한 부여 |
| `-t, --tty` |  | 의사 TTY 할당 |
| `-u, --user` |  | 사용자 이름 또는 UID(형식: `<name\|uid>[:<group\|gid>]`) |
| [`-w, --workdir`](#workdir) |  | (API 1.35+) 컨테이너 내부의 작업 디렉터리 |

## 예제

### 실행 중인 컨테이너에서 `docker exec` 실행

먼저 컨테이너를 시작합니다.

```console
$ docker run --name mycontainer -d -i -t alpine /bin/sh
```

이는 `alpine` 이미지에서 `sh` 셸을 메인 프로세스로 하는 `mycontainer`라는 컨테이너를 생성하고 시작합니다. `-d` 옵션(`--detach`의 축약형)은 의사 TTY가 연결된 상태(`-t`)로 컨테이너를 백그라운드에서 분리 모드로 실행하도록 설정합니다. `-i` 옵션은 `STDIN`을 연결된 상태로 유지하도록 설정되며(`-i`), 이렇게 하면 `sh` 프로세스가 즉시 종료되지 않습니다.

다음으로 컨테이너에서 명령을 실행합니다.

```console
$ docker exec -d mycontainer touch /tmp/execWorks
```

이는 실행 중인 컨테이너 `mycontainer` 안에 새 파일 `/tmp/execWorks`를 백그라운드에서 생성합니다.

다음으로 컨테이너에서 대화형 `sh` 셸을 실행합니다.

```console
$ docker exec -it mycontainer sh
```

이는 컨테이너 `mycontainer`에서 새 셸 세션을 시작합니다.

### exec 프로세스의 환경 변수 설정(--env, -e) {#env}

다음으로 현재 bash 세션에서 환경 변수를 설정합니다.

`docker exec` 명령은 컨테이너가 생성될 때 설정된 환경 변수를 상속합니다. `--env`(또는 축약형 `-e`)를 사용하여 전역 환경 변수를 재정의하거나, `docker exec`로 시작한 프로세스에 추가 환경 변수를 설정할 수 있습니다.

다음 예제는 환경 변수 `$VAR_A`를 `1`로, `$VAR_B`를 `2`로 설정하여 컨테이너 `mycontainer`에 새 셸 세션을 생성합니다. 이 환경 변수는 해당 `docker exec` 명령으로 시작한 `sh` 프로세스에만 유효하며, 컨테이너 안에서 실행 중인 다른 프로세스에서는 사용할 수 없습니다.

```console
$ docker exec -e VAR_A=1 -e VAR_B=2 mycontainer env
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
HOSTNAME=f64a4851eb71
VAR_A=1
VAR_B=2
HOME=/root
```

### 컨테이너 권한 상승(--privileged) {#privileged}

[`docker run --privileged`](run.md#privileged)를 참고하세요.

### exec 프로세스의 작업 디렉터리 설정(--workdir, -w) {#workdir}

기본적으로 `docker exec` 명령은 컨테이너가 생성될 때 설정된 것과 같은 작업 디렉터리에서 실행됩니다.

```console
$ docker exec -it mycontainer pwd
/
```

`--workdir` 옵션(또는 축약형 `-w`)을 사용하여 명령을 실행할 대체 작업 디렉터리를 지정할 수 있습니다.

```console
$ docker exec -it -w /root mycontainer pwd
/root
```

### 일시 중지된 컨테이너에서 `docker exec` 실행 시도

컨테이너가 일시 중지되어 있으면 `docker exec` 명령은 다음 오류와 함께 실패합니다.

```console
$ docker pause mycontainer
mycontainer

$ docker ps

CONTAINER ID   IMAGE     COMMAND     CREATED          STATUS                   PORTS     NAMES
482efdf39fac   alpine    "/bin/sh"   17 seconds ago   Up 16 seconds (Paused)             mycontainer

$ docker exec mycontainer sh

Error response from daemon: Container mycontainer is paused, unpause the container before exec

$ echo $?
1
```
