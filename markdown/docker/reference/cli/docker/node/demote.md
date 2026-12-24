<!-- 원문: https://docs.docker.com/reference/cli/docker/node/demote/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker node demote

| 설명 | swarm에서 하나 이상의 노드를 매니저에서 강등 |
| - | - |
| **사용법** | `docker node demote NODE [NODE...]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

기존 매니저를 강등해 더 이상 매니저가 아니게 합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 예제

```console
$ docker node demote <node name>
```
