<!-- 원문: https://docs.docker.com/reference/cli/docker/service/scale/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service scale

| 설명 | 하나 이상의 복제된 서비스 스케일링 |
| - | - |
| **사용법** | `docker service scale SERVICE=REPLICAS [SERVICE=REPLICAS...]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

scale 명령을 사용하면 하나 이상의 복제된 서비스를 원하는 레플리카 수로 스케일 업하거나 스케일 다운할 수 있습니다. 이 명령은 전역 모드인 서비스에는 적용할 수 없습니다. 명령은 즉시 반환되지만 서비스의 실제 스케일링에는 시간이 걸릴 수 있습니다. swarm에서 서비스를 활성 상태로 유지하면서 서비스의 모든 레플리카를 중지하려면 스케일을 0으로 설정하면 됩니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --detach` |  | (API 1.29+) 서비스가 수렴할 때까지 기다리지 않고 즉시 종료 |

## 예제

### 단일 서비스 스케일링하기

다음 명령은 "frontend" 서비스를 태스크 50개로 스케일링합니다.

```console
$ docker service scale frontend=50

frontend scaled to 50
```

다음 명령은 전역 서비스를 태스크 10개로 스케일링하려고 시도하며 오류를 반환합니다.

```console
$ docker service create --mode global --name backend backend:latest

b4g08uwuairexjub6ome6usqh

$ docker service scale backend=10

backend: scale can only be used with replicated or replicated-job mode
```

바로 이어서 `docker service ls`를 실행하면 실제 레플리카 수를 확인할 수 있습니다.

```console
$ docker service ls --filter name=frontend

ID            NAME      MODE        REPLICAS  IMAGE
3pr5mlvu3fh9  frontend  replicated  15/50     nginx:alpine
```

[`docker service update`](update.md) 명령으로도 서비스를 스케일링할 수 있습니다. 다음 명령들은 동일합니다.

```console
$ docker service scale frontend=50
$ docker service update --replicas=50 frontend
```

### 여러 서비스 스케일링하기

`docker service scale` 명령을 사용하면 여러 서비스의 원하는 태스크 수를 한 번에 설정할 수 있습니다. 다음 예시는 backend 서비스와 frontend 서비스를 모두 스케일링합니다.

```console
$ docker service scale backend=3 frontend=5

backend scaled to 3
frontend scaled to 5

$ docker service ls

ID            NAME      MODE        REPLICAS  IMAGE
3pr5mlvu3fh9  frontend  replicated  5/5       nginx:alpine
74nzcxxjv6fq  backend   replicated  3/3       redis:7.4.1
```
