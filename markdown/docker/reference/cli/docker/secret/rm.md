<!-- 원문: https://docs.docker.com/reference/cli/docker/secret/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker secret rm

| 설명 | 하나 이상의 시크릿 제거 |
| - | - |
| **사용법** | `docker secret rm SECRET [SECRET...]` |
| **별칭** | `docker secret remove` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 시크릿을 swarm에서 제거합니다.

시크릿 사용에 대한 자세한 내용은 [Docker 시크릿으로 민감한 데이터 관리하기](../../../../engine/swarm/secrets.md)를 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 예제

이 예시는 시크릿을 제거합니다.

```console
$ docker secret rm secret.json
sapth4csdo5b6wz2p5uimh5xg
```

!!! warning "Warning"

    `docker rm`과 달리 이 명령은 시크릿을 제거하기 전에 확인을 요청하지 않습니다.
