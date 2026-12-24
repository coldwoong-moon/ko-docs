<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/leave/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm leave

| 설명 | swarm에서 나가기 |
| - | - |
| **사용법** | `docker swarm leave [OPTIONS]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

워커에서 이 명령을 실행하면 해당 워커가 swarm에서 나갑니다.

매니저에서 `--force` 옵션을 사용하면 해당 매니저를 swarm에서 제거할 수 있습니다. 하지만 이렇게 해도 swarm의 쿼럼을 유지하기에 충분한 매니저가 있도록 swarm이 재구성되지는 않습니다. swarm에서 매니저를 안전하게 제거하는 방법은 매니저를 워커로 강등한 다음 `--force`를 사용하지 않고 쿼럼에서 나가도록 지시하는 것입니다. 단일 노드 swarm처럼 매니저가 나간 후 swarm을 더 이상 사용하지 않을 상황에서만 `--force`를 사용하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 경고를 무시하고 이 노드를 강제로 swarm에서 나가게 함 |

## 예제

매니저에서 본 다음 swarm을 생각해 봅시다.

```console
$ docker node ls

ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
7ln70fl22uw2dvjn2ft53m3q5    worker2   Ready   Active
dkp8vy1dq1kxleu9g4u78tlag    worker1   Ready   Active
dvfxp4zseq4s0rih1selh0d20 *  manager1  Ready   Active        Leader
```

`worker2`를 제거하려면 `worker2` 자체에서 다음 명령을 실행합니다.

```console
$ docker swarm leave

Node left the default swarm.
```

노드는 노드 목록에 여전히 나타나며 `down`으로 표시됩니다. 더 이상 swarm 운영에 영향을 주지 않지만, `down` 노드가 많으면 노드 목록이 어수선해질 수 있습니다. 목록에서 비활성 노드를 제거하려면 [`node rm`](../node/rm.md) 명령을 사용합니다.
