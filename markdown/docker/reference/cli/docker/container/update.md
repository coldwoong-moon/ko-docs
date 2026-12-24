<!-- 원문: https://docs.docker.com/reference/cli/docker/container/update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container update

| 설명 | 하나 이상의 컨테이너 구성 업데이트 |
| - | - |
| **사용법** | `docker container update [OPTIONS] CONTAINER [CONTAINER...]` |
| **별칭** | `docker update` |

## 설명

`docker update` 명령은 컨테이너 구성을 동적으로 업데이트합니다. 이 명령을 사용해 컨테이너가 Docker 호스트의 리소스를 너무 많이 소비하지 못하게 할 수 있습니다. 명령 하나로 단일 컨테이너 또는 여러 컨테이너에 제한을 둘 수 있습니다. 컨테이너를 둘 이상 지정하려면 컨테이너 이름 또는 ID 목록을 공백으로 구분해 입력합니다.

!!! warning "Warning"

    `docker update`와 `docker container update` 명령은 Windows 컨테이너에서 지원되지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--blkio-weight` |  | 블록 IO(상대 가중치), 10에서 1000 사이의 값, 비활성화하려면 0(기본값 0) |
| `--cpu-period` |  | CPU CFS(Completely Fair Scheduler) 주기 제한 |
| `--cpu-quota` |  | CPU CFS(Completely Fair Scheduler) 할당량 제한 |
| `--cpu-rt-period` |  | (API 1.25+) CPU 실시간 주기 제한(마이크로초) |
| `--cpu-rt-runtime` |  | (API 1.25+) CPU 실시간 런타임 제한(마이크로초) |
| [`-c, --cpu-shares`](#cpu-shares) |  | CPU 배분 비율(상대 가중치) |
| `--cpus` |  | (API 1.29+) CPU 수 |
| `--cpuset-cpus` |  | 실행을 허용할 CPU(0-3, 0,1) |
| `--cpuset-mems` |  | 실행을 허용할 MEM(0-3, 0,1) |
| [`-m, --memory`](#memory) |  | 메모리 제한 |
| `--memory-reservation` |  | 메모리 소프트 제한 |
| `--memory-swap` |  | 메모리와 스왑을 합한 스왑 제한: 무제한 스왑을 활성화하려면 -1 |
| `--pids-limit` |  | (API 1.40+) 컨테이너 pids 제한 조정(무제한은 -1로 설정) |
| [`--restart`](#restart) |  | 컨테이너가 종료될 때 적용할 재시작 정책 |

## 예제

다음 절에서는 이 명령을 사용하는 방법을 보여 줍니다.

### 컨테이너의 cpu-shares 업데이트하기(--cpu-shares) {#cpu-shares}

컨테이너의 cpu-shares를 512로 제한하려면 먼저 컨테이너 이름이나 ID를 확인합니다. `docker ps`를 사용해 이 값을 찾을 수 있습니다. `docker run` 명령이 반환한 ID를 사용할 수도 있습니다. 그런 다음 다음과 같이 실행합니다.

```console
$ docker update --cpu-shares 512 abebf7571666
```

### 컨테이너의 cpu-shares와 메모리 업데이트하기(-m, --memory) {#memory}

여러 컨테이너의 여러 리소스 구성을 업데이트하려면 다음과 같이 합니다.

```console
$ docker update --cpu-shares 512 -m 300M abebf7571666 hopeful_morse
```

### 컨테이너의 재시작 정책 업데이트하기(--restart) {#restart}

실행 중인 컨테이너의 재시작 정책을 변경할 수 있습니다. 새 재시작 정책은 컨테이너에 `docker update`를 실행한 즉시 적용됩니다.

하나 이상의 컨테이너의 재시작 정책을 업데이트하려면 다음과 같이 합니다.

```console
$ docker update --restart=on-failure:3 abebf7571666 hopeful_morse
```

컨테이너가 `--rm` 플래그로 시작된 경우에는 재시작 정책을 업데이트할 수 없습니다. `AutoRemove`와 `RestartPolicy`는 컨테이너에서 함께 사용할 수 없습니다.
