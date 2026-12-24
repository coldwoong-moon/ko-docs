<!-- 원문: https://docs.docker.com/reference/cli/docker/node/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker node rm

| 설명 | swarm에서 하나 이상의 노드 제거 |
| - | - |
| **사용법** | `docker node rm [OPTIONS] NODE [NODE...]` |
| **별칭** | `docker node remove` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

swarm에서 지정한 노드를 제거합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --force`](#force) |  | swarm에서 노드 강제 제거 |

## 예제

### swarm에서 중지된 노드 제거하기

```console
$ docker node rm swarm-node-02

Node swarm-node-02 removed from swarm
```

### swarm에서 실행 중인 노드 제거 시도하기

swarm에서 지정한 노드를 제거하지만, 노드가 down 상태인 경우에만 제거합니다. 활성 노드를 제거하려고 하면 오류가 발생합니다.

```console
$ docker node rm swarm-node-03

Error response from daemon: rpc error: code = 9 desc = node swarm-node-03 is not
down and can't be removed
```

### swarm에서 접근할 수 없는 노드 강제로 제거하기(--force) {#force}

워커 노드에 접근할 수 없게 되었거나, 노드가 침해되었거나 예상대로 동작하지 않아 종료해야 하는 경우 `--force` 옵션을 사용할 수 있습니다. 노드에서 실행 중인 태스크의 유형에 따라 일시적인 오류나 중단이 발생할 수 있습니다.

```console
$ docker node rm --force swarm-node-03

Node swarm-node-03 removed from swarm
```

매니저 노드를 swarm에서 제거하려면 먼저 (`docker node demote`를 사용해) 워커 노드로 강등해야 합니다.
