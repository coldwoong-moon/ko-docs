<!-- 원문: https://docs.docker.com/reference/cli/docker/container/attach/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container attach

| 설명 | 로컬 표준 입력, 출력, 오류 스트림을 실행 중인 컨테이너에 연결 |
| - | - |
| **사용법** | `docker container attach [OPTIONS] CONTAINER` |
| **별칭** | `docker attach` |

## 설명

`docker attach`를 사용하면 컨테이너의 ID 또는 이름을 사용하여 터미널의 표준 입력, 출력, 오류(또는 이 셋의 임의 조합)를 실행 중인 컨테이너에 연결할 수 있습니다. 이를 통해 명령이 터미널에서 직접 실행되는 것처럼 출력을 보거나 대화형으로 제어할 수 있습니다.

!!! note "Note"

    `attach` 명령은 컨테이너의 `ENTRYPOINT` 및 `CMD` 프로세스의 출력을 표시합니다. 이 때문에 attach 명령이 멈춘 것처럼 보일 수 있지만, 실제로는 프로세스가 그 시점에 아무 출력도 쓰지 않고 있는 것일 수 있습니다.

Docker 호스트의 서로 다른 세션에서 컨테이너 안의 같은 프로세스에 동시에 여러 번 연결할 수 있습니다.

컨테이너를 중지하려면 `CTRL-c`를 사용합니다. 이 키 시퀀스는 컨테이너에 `SIGKILL`을 보냅니다. `--sig-proxy`가 true(기본값)이면 `CTRL-c`는 컨테이너에 `SIGINT`를 보냅니다. 컨테이너가 `-i`와 `-t`로 실행된 경우 `CTRL-p CTRL-q` 키 시퀀스를 사용하여 컨테이너에서 분리하고 계속 실행되도록 둘 수 있습니다.

!!! note "Note"

    컨테이너 안에서 PID 1로 실행되는 프로세스는 Linux에서 특별하게 취급됩니다. 기본 동작을 가진 모든 시그널을 무시합니다. 따라서 그렇게 하도록 코딩되어 있지 않으면 프로세스는 `SIGINT`나 `SIGTERM`을 받아도 종료되지 않습니다.

TTY가 활성화된 컨테이너(`-i` 및 `-t` 옵션 사용)에 연결하는 동안에는 `docker attach` 명령의 표준 입력을 리디렉션할 수 없습니다.

클라이언트가 `docker attach`를 사용하여 컨테이너의 `stdio`에 연결되어 있는 동안 Docker는 애플리케이션의 처리량을 최대화하기 위해 약 1MB의 메모리 버퍼를 사용합니다. 이 버퍼가 가득 차면 API 연결 속도가 영향을 받으므로, 출력 프로세스의 쓰기 속도에도 영향을 줍니다. 이는 SSH 같은 다른 애플리케이션과 비슷합니다. 따라서 느린 클라이언트 연결을 통해 많은 출력을 생성하는 성능이 중요한 애플리케이션을 포그라운드에서 실행하는 것은 권장되지 않습니다. 대신 `docker logs` 명령을 사용하여 로그에 접근하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--detach-keys`](#detach-keys) |  | 컨테이너를 분리하는 키 시퀀스 재정의 |
| `--no-stdin` |  | STDIN을 연결하지 않음 |
| `--sig-proxy` | `true` | 받은 모든 시그널을 프로세스로 프록시 |

## 예제

### 실행 중인 컨테이너에 연결하고 분리하기

다음 예제는 `top`을 실행하는 Alpine 컨테이너를 분리 모드로 시작한 다음 컨테이너에 연결합니다.

```console
$ docker run -d --name topdemo alpine top -b

$ docker attach topdemo

Mem: 2395856K used, 5638884K free, 2328K shrd, 61904K buff, 1524264K cached
CPU:   0% usr   0% sys   0% nic  99% idle   0% io   0% irq   0% sirq
Load average: 0.15 0.06 0.01 1/567 6
  PID  PPID USER     STAT   VSZ %VSZ CPU %CPU COMMAND
    1     0 root     R     1700   0%   3   0% top -b
```

컨테이너가 `-i` 및 `-t` 옵션 없이 시작되었으므로 시그널이 연결된 프로세스로 전달됩니다. 즉, 기본 `CTRL-p CTRL-q` 분리 키 시퀀스는 아무 효과가 없지만, `CTRL-c`를 누르면 컨테이너가 종료됩니다.

```console
<...>
  PID  PPID USER     STAT   VSZ %VSZ CPU %CPU COMMAND
    1     0 root     R     1700   0%   7   0% top -b
^P^Q
^C

$ docker ps -a --filter name=topdemo

CONTAINER ID   IMAGE     COMMAND    CREATED          STATUS                       PORTS     NAMES
96254a235bd6   alpine    "top -b"   44 seconds ago   Exited (130) 8 seconds ago             topdemo
```

이번에는 `-i` 및 `-t` 옵션을 설정하여 위 예제를 반복합니다.

```console
$ docker run -dit --name topdemo2 alpine /usr/bin/top -b
```

이제 컨테이너에 연결하고 `CTRL-p CTRL-q`("이스케이프 시퀀스 읽기")를 누르면 Docker CLI가 분리 시퀀스를 처리하고 `attach` 명령이 컨테이너에서 분리됩니다. `docker ps`로 컨테이너의 상태를 확인하면 컨테이너가 백그라운드에서 여전히 실행 중임을 알 수 있습니다.

```console
$ docker attach topdemo2

Mem: 2405344K used, 5629396K free, 2512K shrd, 65100K buff, 1524952K cached
CPU:   0% usr   0% sys   0% nic  99% idle   0% io   0% irq   0% sirq
Load average: 0.12 0.12 0.05 1/594 6
  PID  PPID USER     STAT   VSZ %VSZ CPU %CPU COMMAND
    1     0 root     R     1700   0%   3   0% top -b
read escape sequence

$ docker ps -a --filter name=topdemo2

CONTAINER ID   IMAGE     COMMAND    CREATED          STATUS          PORTS     NAMES
fde88b83c2c2   alpine    "top -b"   22 seconds ago   Up 21 seconds             topdemo2
```

### 컨테이너 명령의 종료 코드 얻기

이 두 번째 예제에서는 `bash` 프로세스가 반환한 종료 코드가 `docker attach` 명령을 통해 호출자에게도 반환되는 것을 볼 수 있습니다.

```console
$ docker run --name test -dit alpine
275c44472aebd77c926d4527885bb09f2f6db21d878c75f0a1c212c03d3bcfab

$ docker attach test
/# exit 13

$ echo $?
13

$ docker ps -a --filter name=test

CONTAINER ID   IMAGE     COMMAND     CREATED              STATUS                       PORTS     NAMES
a2fe3fd886db   alpine    "/bin/sh"   About a minute ago   Exited (13) 40 seconds ago             test
```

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
