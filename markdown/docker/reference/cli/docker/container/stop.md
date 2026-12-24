<!-- 원문: https://docs.docker.com/reference/cli/docker/container/stop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container stop

| 설명 | 실행 중인 컨테이너를 하나 이상 중지 |
| - | - |
| **사용법** | `docker container stop [OPTIONS] CONTAINER [CONTAINER...]` |
| **별칭** | `docker stop` |

## 설명

컨테이너 안의 주 프로세스는 `SIGTERM`을 받고, 유예 기간이 지나면 `SIGKILL`을 받습니다. 첫 번째 시그널은 컨테이너 Dockerfile의 `STOPSIGNAL` 명령어나 `docker run` 및 `docker create`의 `--stop-signal` 옵션으로 변경할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-s, --signal`](#signal) |  | 컨테이너에 보낼 시그널 |
| [`-t, --timeout`](#timeout) |  | 컨테이너를 강제 종료하기 전에 기다릴 시간(초) |

## 예제

```console
$ docker stop my_container
```

### 시그널로 컨테이너 중지(-s, --signal) {#signal}

`--signal` 플래그는 컨테이너가 종료되도록 시스템 호출 시그널을 보냅니다. 이 시그널은 `SIG<NAME>` 형식의 시그널 이름(예: `SIGKILL`)이거나, 커널의 syscall 테이블에 있는 위치와 일치하는 부호 없는 숫자(예: `9`)일 수 있습니다. 사용 가능한 시그널은 [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html)을 참고하세요.

사용할 기본 시그널은 이미지의 [`StopSignal`](https://github.com/opencontainers/image-spec/blob/v1.1.0/config.md)로 정의됩니다. 이는 이미지를 빌드할 때 [`STOPSIGNAL`](../../../dockerfile.md#stopsignal) Dockerfile 명령어로 설정하거나, 컨테이너를 생성할 때 [`--stop-signal`](run.md#stop-signal) 옵션을 사용하여 구성할 수 있습니다. 컨테이너에 시그널이 구성되어 있지 않으면 기본값으로 `SIGTERM`이 사용됩니다.

### 타임아웃을 지정하여 컨테이너 중지(-t, --timeout) {#timeout}

`--timeout` 플래그는 미리 정의된 시스템 콜 시그널([`--signal`]{#signal) 참고)을 보낸 뒤 컨테이너가 중지될 때까지 기다리는 시간(초)을 설정합니다. 타임아웃이 지나도 컨테이너가 종료되지 않으면 `SIGKILL` 시그널로 강제 종료됩니다.

`--timeout`을 `-1`로 설정하면 타임아웃이 적용되지 않으며, 데몬은 컨테이너가 종료될 때까지 무기한 기다립니다.

기본 타임아웃은 컨테이너를 생성할 때 [`--stop-timeout`](run.md#stop-timeout) 옵션을 사용하여 지정할 수 있습니다. 컨테이너에 기본값이 구성되어 있지 않으면 데몬이 기본값을 결정하며, Linux 컨테이너는 10초, Windows 컨테이너는 30초입니다.
