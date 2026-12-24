<!-- 원문: https://docs.docker.com/reference/cli/docker/container/kill/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container kill

| 설명 | 실행 중인 하나 이상의 컨테이너 강제 종료 |
| - | - |
| **사용법** | `docker container kill [OPTIONS] CONTAINER [CONTAINER...]` |
| **별칭** | `docker kill` |

## 설명

`docker kill` 하위 명령은 하나 이상의 컨테이너를 강제 종료합니다. 컨테이너 안의 메인 프로세스에는 `SIGKILL` 시그널(기본값) 또는 `--signal` 옵션으로 지정한 시그널이 전송됩니다. 컨테이너는 ID, ID 접두사 또는 이름으로 참조할 수 있습니다.

`--signal` 플래그는 컨테이너로 전송되는 시스템 호출 시그널을 설정합니다. 이 시그널은 `SIG<NAME>` 형식의 시그널 이름(예: `SIGINT`)이거나, 커널의 syscall 테이블에 있는 위치와 일치하는 부호 없는 숫자(예: `2`)일 수 있습니다.

기본(`SIGKILL`) 시그널은 컨테이너를 종료하지만, `--signal`로 설정한 시그널은 컨테이너의 메인 프로세스에 따라 종료를 일으키지 않을 수 있습니다. 예를 들어 `SIGHUP` 시그널은 대부분의 경우 종료를 일으키지 않으며, 컨테이너는 시그널을 받은 후에도 계속 실행됩니다.

!!! note "Note"

    *shell* 형식의 `ENTRYPOINT`와 `CMD`는 `/bin/sh -c`의 자식 프로세스로 실행되며, 이는 시그널을 전달하지 않습니다. 즉, 실행 파일은 컨테이너의 PID 1이 아니며 Unix 시그널을 받지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-s, --signal`](#signal) |  | 컨테이너에 보낼 시그널 |

## 예제

### 컨테이너에 KILL 시그널 보내기

다음 예제는 `my_container`라는 컨테이너에 기본 `SIGKILL` 시그널을 보냅니다.

```console
$ docker kill my_container
```

### 컨테이너에 사용자 지정 시그널 보내기(--signal) {#signal}

다음 예제는 `my_container`라는 컨테이너에 `SIGHUP` 시그널을 보냅니다.

```console
$ docker kill --signal=SIGHUP  my_container
```

*이름* 또는 *번호*로 사용자 지정 시그널을 지정할 수 있습니다. `SIG` 접두사는 선택 사항이므로 다음 예제들은 동일합니다.

```console
$ docker kill --signal=SIGHUP my_container
$ docker kill --signal=HUP my_container
$ docker kill --signal=1 my_container
```

표준 Linux 시그널 목록은 [`signal(7)`](https://man7.org/linux/man-pages/man7/signal.7.html) 매뉴얼 페이지를 참고하세요.
