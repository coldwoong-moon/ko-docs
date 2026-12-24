<!-- 원문: https://docs.docker.com/reference/cli/docker/service/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service

| 설명 | Swarm 서비스 관리 |
| - | - |
| **사용법** | `docker service` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

Swarm 서비스를 관리합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker service create`](create.md) | 새 서비스 생성 |
| [`docker service inspect`](inspect.md) | 하나 이상의 서비스에 대한 자세한 정보 표시 |
| [`docker service logs`](logs.md) | 서비스 또는 태스크의 로그 가져오기 |
| [`docker service ls`](ls.md) | 서비스 목록 표시 |
| [`docker service ps`](ps.md) | 하나 이상의 서비스의 태스크 목록 표시 |
| [`docker service rm`](rm.md) | 하나 이상의 서비스 제거 |
| [`docker service rollback`](rollback.md) | 서비스 구성의 변경 사항 되돌리기 |
| [`docker service scale`](scale.md) | 하나 이상의 복제된 서비스 스케일링 |
| [`docker service update`](update.md) | 서비스 업데이트 |
