<!-- 원문: https://docs.docker.com/reference/cli/docker/offload/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker offload create

| 설명 | Docker Offload 클라우드 샌드박스 생성 |
| - | - |
| **사용법** | `docker offload create [OPTIONS]` |

## 설명

Docker Offload 클라우드 샌드박스를 만듭니다.

이 명령은 Docker Desktop 설정에서 **Enable Docker Offload**가 꺼져 있거나 표시되지 않을 때 사용할 수 있습니다. 설정이 켜져 있으면 계속하기 전에 설정을 끄라는 메시지가 표시됩니다.

계정에 샌드박스가 이미 있으면 `create`는 두 번째 샌드박스를 만드는 대신 기존 샌드박스에 연결하고, 일시 중지된 상태이면 재개합니다.

샌드박스는 유휴 타임아웃 동안 유휴 상태이면 일시 중지됩니다. 유휴 타임아웃은 따로 설정하지 않으면 5m입니다. 유휴 상태란 내부에서 작업 중인 것이 없고, 진행 중인 명령, 빌드, 풀이 없는 상태입니다. 일시 중지해도 컨테이너는 유지되며, `run`, `start`, `attach`처럼 샌드박스가 필요한 docker 명령을 실행하면 재개됩니다. 일시 중지되면 연결된 세션이 끊어지므로 `docker attach`로 다시 연결합니다. Exec 세션은 다시 시작해야 합니다.

`--idle-timeout`으로 유휴 타임아웃을 1m 이상으로 설정하거나, `--keep-alive`로 일시 중지를 끕니다. 두 옵션 모두 이미 실행 중인 샌드박스에 즉시 적용되며, 이 머신에서 해당 샌드박스에 대해 유지됩니다. 새 샌드박스는 5m에서 시작합니다. keep-alive로 설정된 샌드박스는 중지할 때까지 실행되지만, 이 머신이 `--ttl`을 넘겨 절전 상태에 있거나 24h가 지나면 여전히 일시 중지됩니다.

`--cpus`, `--memory`, `--ttl`은 샌드박스를 만들 때만 적용됩니다. 샌드박스가 이미 실행 중이면 적용되지 않으며 `create`가 이를 알려 줍니다. 크기를 조정하려면 `--recreate`를 사용해 다시 만듭니다. 이 옵션은 샌드박스와 그 안의 모든 것을 삭제합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--cpus` |  | 새 샌드박스의 CPU 수: 1, 2, 4, 8 또는 16 |
| `--idle-timeout` |  | 샌드박스가 일시 중지되기 전까지 유휴 상태로 있을 수 있는 시간. 30m 같은 기간으로 지정(기본값 5m, 최솟값 1m, 0은 --keep-alive) |
| `--keep-alive` |  | 유휴 상태를 이유로 샌드박스를 일시 중지하지 않기 |
| `--memory` |  | 새 샌드박스의 메모리. 16g 같은 크기로 지정 |
| `--recreate` |  | 요청한 크기와 다르면 샌드박스를 다시 만듭니다. 이전 샌드박스와 그 안의 모든 것을 삭제합니다. |
| `--timeout` | `15m0s` | 샌드박스가 준비될 때까지 기다리는 시간 |
| `--ttl` |  | 이 머신이 절전 상태가 되거나 오프라인이 되는 등으로 데몬이 갱신을 중단한 후 샌드박스가 계속 실행되는 시간. 4h 같은 기간으로 지정 |

## 예제

### 샌드박스를 만들고 연결하기

```console
$ docker offload create
```

### 크기와 수명을 선택해 샌드박스 만들기

```console
$ docker offload create --cpus 8 --memory 16g --ttl 4h
```

### 유휴 타임아웃 변경하기

이미 실행 중인 샌드박스에 즉시 적용됩니다.

```console
$ docker offload create --idle-timeout 30m
```

### 샌드박스를 깨어 있는 상태로 유지하기

샌드박스는 중지할 때까지 실행되며 요금이 부과됩니다.

```console
$ docker offload create --keep-alive
```
