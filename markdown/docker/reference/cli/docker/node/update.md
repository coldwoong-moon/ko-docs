<!-- 원문: https://docs.docker.com/reference/cli/docker/node/update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker node update

| 설명 | 노드 업데이트 |
| - | - |
| **사용법** | `docker node update [OPTIONS] NODE` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

가용성, 레이블, 역할 같은 노드의 메타데이터를 업데이트합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--availability` |  | 노드의 가용성(`active`, `pause`, `drain`) |
| [`--label-add`](#label-add) |  | 노드 레이블 추가 또는 업데이트(`key=value`) |
| `--label-rm` |  | 노드 레이블이 있으면 제거 |
| `--role` |  | 노드의 역할(`worker`, `manager`) |

## 예제

### 노드에 레이블 메타데이터 추가하기(--label-add) {#label-add}

노드 레이블을 사용해 swarm 노드에 메타데이터를 추가합니다. 노드 레이블은 값이 비어 있는 키로 지정할 수 있습니다.

```bash
$ docker node update --label-add foo worker1
```

노드에 여러 레이블을 추가하려면 각 레이블마다 `--label-add` 플래그를 전달합니다.

```console
$ docker node update --label-add foo --label-add bar worker1
```

[서비스를 만들](../service/create.md) 때 노드 레이블을 제약 조건으로 사용할 수 있습니다. 제약 조건은 스케줄러가 서비스의 태스크를 배포하는 노드를 제한합니다.

예를 들어 스케줄러가 메시지 큐 서비스 태스크를 배포할 노드를 식별하도록 `type` 레이블을 추가하려면 다음과 같이 합니다.

```bash
$ docker node update --label-add type=queue worker1
```

`docker node update`를 사용해 노드에 설정한 레이블은 swarm 내의 노드 엔터티에만 적용됩니다. 이를 [dockerd](../../dockerd.md)의 docker 데몬 레이블과 혼동하지 마세요.

레이블에 대한 자세한 내용은 [사용자 지정 메타데이터 적용하기](../../../../engine/manage-resources/labels.md)를 참고하세요.
