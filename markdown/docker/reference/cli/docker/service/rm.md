<!-- 원문: https://docs.docker.com/reference/cli/docker/service/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service rm

| 설명 | 하나 이상의 서비스 제거 |
| - | - |
| **사용법** | `docker service rm SERVICE [SERVICE...]` |
| **별칭** | `docker service remove` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 서비스를 swarm에서 제거합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 예제

`redis` 서비스를 제거합니다.

```console
$ docker service rm redis

redis

$ docker service ls

ID  NAME  MODE  REPLICAS  IMAGE
```

!!! warning "Warning"

    `docker rm`과 달리 이 명령은 실행 중인 서비스를 제거하기 전에 확인을 요청하지 않습니다.
