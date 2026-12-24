<!-- 원문: https://docs.docker.com/engine/swarm/how-swarm-mode-works/nodes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 노드의 동작 방식

Swarm 모드를 사용하면 하나 이상의 Docker Engine으로 이루어진 Swarm이라는 클러스터를 만들 수 있습니다. Swarm은 하나 이상의 노드, 즉 Docker Engine을 실행하는 물리 머신이나 가상 머신으로 구성됩니다.

노드에는 [매니저](#manager-nodes)와 [워커](#worker-nodes)의 두 가지 유형이 있습니다.

![Swarm 모드 클러스터](../../../../../docker/engine/swarm/images/swarm-diagram.webp)

아직 읽지 않았다면 [Swarm 모드 개요](../index.md)와 [핵심 개념](../key-concepts.md)을 읽어 보세요.

## 매니저 노드

매니저 노드는 다음과 같은 클러스터 관리 작업을 처리합니다.

* 클러스터 상태 유지
* 서비스 스케줄링
* Swarm 모드 [HTTP API 엔드포인트](https://docs.docker.com/reference/api/engine/) 제공

매니저는 [Raft](https://raft.github.io/raft.pdf) 구현을 사용해 전체 Swarm과 Swarm에서 실행되는 모든 서비스의 일관된 내부 상태를 유지합니다. 테스트 목적이라면 매니저가 하나인 Swarm을 실행해도 됩니다. 매니저가 하나인 Swarm에서 매니저에 장애가 발생해도 서비스는 계속 실행되지만, 복구하려면 새 클러스터를 만들어야 합니다.

Swarm 모드의 내결함성 기능을 활용하려면 조직의 고가용성 요구 사항에 따라 홀수 개의 노드를 구현하는 것이 좋습니다. 매니저가 여러 개 있으면 다운타임 없이 매니저 노드의 장애에서 복구할 수 있습니다.

* 매니저가 3개인 Swarm은 최대 1개의 매니저 손실을 견딥니다.
* 매니저가 5개인 Swarm은 최대 2개의 매니저 노드가 동시에 손실되는 것을 견딥니다.
* 클러스터에 매니저 노드가 홀수 `N`개 있으면 최대 `(N-1)/2`개의 매니저 손실을 견딥니다. Docker는 Swarm에 최대 7개의 매니저 노드를 권장합니다.

    !!! important "Important"

        매니저를 더 추가한다고 해서 확장성이나 성능이 높아지는 것은 아닙니다. 일반적으로는 그 반대입니다.

## 워커 노드

워커 노드도 Docker Engine의 인스턴스이며, 컨테이너를 실행하는 것이 유일한 목적입니다. 워커 노드는 Raft 분산 상태에 참여하거나, 스케줄링 결정을 내리거나, Swarm 모드 HTTP API를 제공하지 않습니다.

매니저 노드 하나로 된 Swarm을 만들 수 있지만, 매니저 노드가 하나 이상 없으면 워커 노드를 둘 수 없습니다. 기본적으로 모든 매니저는 워커이기도 합니다. 매니저 노드가 하나인 클러스터에서 `docker service create` 같은 명령을 실행하면 스케줄러는 모든 태스크를 로컬 엔진에 배치합니다.

다중 노드 Swarm에서 스케줄러가 매니저 노드에 태스크를 배치하지 못하게 하려면 매니저 노드의 가용성을 `Drain`으로 설정합니다. 스케줄러는 `Drain` 모드인 노드에서 태스크를 정상적으로 중지하고 `Active` 노드에 태스크를 스케줄링합니다. 스케줄러는 가용성이 `Drain`인 노드에 새 태스크를 할당하지 않습니다.

노드 가용성을 변경하는 방법은 [`docker node update`](https://docs.docker.com/reference/cli/docker/node/update/) 명령줄 레퍼런스를 참고하세요.

## 역할 변경하기

`docker node promote`를 실행해 워커 노드를 매니저로 승격할 수 있습니다. 예를 들어 유지 관리를 위해 매니저 노드를 오프라인으로 전환할 때 워커 노드를 승격할 수 있습니다. [node promote](https://docs.docker.com/reference/cli/docker/node/promote/)를 참고하세요.

매니저 노드를 워커 노드로 강등할 수도 있습니다. [node demote](https://docs.docker.com/reference/cli/docker/node/demote/)를 참고하세요.

## 더 알아보기

* Swarm 모드 [서비스](services.md)의 동작 방식을 읽어 보세요.
* Swarm 모드에서 [PKI](pki.md)가 동작하는 방식을 알아보세요.
