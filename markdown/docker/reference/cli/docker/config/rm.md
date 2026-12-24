<!-- 원문: https://docs.docker.com/reference/cli/docker/config/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker config rm

| 설명 | 하나 이상의 config 제거 |
| - | - |
| **사용법** | `docker config rm CONFIG [CONFIG...]` |
| **별칭** | `docker config remove` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

Swarm에서 지정한 config를 제거합니다.

config 사용에 대한 자세한 내용은 [Docker Configs를 사용하여 구성 데이터 저장](../../../../engine/swarm/configs.md)을 참고하세요.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 Swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 예제

다음 예제는 config를 제거합니다.

```console
$ docker config rm my_config
sapth4csdo5b6wz2p5uimh5xg
```

!!! warning "Warning"

    이 명령은 config를 제거하기 전에 확인을 요청하지 않습니다.
