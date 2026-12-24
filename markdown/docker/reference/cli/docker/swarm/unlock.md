<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/unlock/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm unlock

| 설명 | swarm 잠금 해제 |
| - | - |
| **사용법** | `docker swarm unlock` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

사용자가 제공한 잠금 해제 키를 사용해 잠긴 매니저의 잠금을 해제합니다. 자동 잠금 설정이 켜져 있으면 Docker 데몬이 다시 시작된 후 매니저를 재활성화하는 데 이 명령을 사용해야 합니다. 잠금 해제 키는 자동 잠금을 활성화할 때 출력되며, `docker swarm unlock-key` 명령으로도 확인할 수 있습니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 예제

```console
$ docker swarm unlock
Enter unlock key:
```
