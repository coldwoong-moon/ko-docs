<!-- 원문: https://docs.docker.com/engine/swarm/manage-nodes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm의 노드 관리하기

Swarm 관리 수명 주기의 일부로 다음 작업을 해야 할 수 있습니다.

* [Swarm의 노드 나열하기](#list-nodes)
* [개별 노드 검사하기](#inspect-an-individual-node)
* [노드 업데이트하기](#update-a-node)
* [Swarm에서 나가기](#leave-the-swarm)

## 노드 나열하기

Swarm의 노드 목록을 보려면 매니저 노드에서 `docker node ls`를 실행합니다.

```console
$ docker node ls

ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
46aqrk4e473hjbt745z53cr3t    node-5    Ready   Active        Reachable
61pi3d91s0w3b90ijw3deeb2q    node-4    Ready   Active        Reachable
a5b2m3oghd48m8eu391pefq5u    node-3    Ready   Active
e7p8btxeu3ioshyuj6lxiv6g0    node-2    Ready   Active
ehkv3bcimagdese79dn78otj5 *  node-1    Ready   Active        Leader
```

`AVAILABILITY` 열은 스케줄러가 노드에 태스크를 할당할 수 있는지 보여 줍니다.

* `Active`는 스케줄러가 노드에 태스크를 할당할 수 있다는 뜻입니다.
* `Pause`는 스케줄러가 노드에 새 태스크를 할당하지 않지만 기존 태스크는 계속 실행된다는 뜻입니다.
* `Drain`은 스케줄러가 노드에 새 태스크를 할당하지 않는다는 뜻입니다. 스케줄러는 기존 태스크를 모두 종료하고 사용 가능한 노드에 스케줄링합니다.

`MANAGER STATUS` 열은 노드의 Raft 합의 참여 상태를 보여 줍니다.

* 값이 없으면 Swarm 관리에 참여하지 않는 워커 노드임을 나타냅니다.
* `Leader`는 노드가 Swarm의 모든 관리와 오케스트레이션 결정을 내리는 주 매니저 노드라는 뜻입니다.
* `Reachable`은 노드가 Raft 합의 쿼럼에 참여하는 매니저 노드라는 뜻입니다. 리더 노드를 사용할 수 없게 되면 이 노드는 새 리더로 선출될 자격이 있습니다.
* `Unavailable`은 노드가 다른 매니저와 통신할 수 없는 매니저라는 뜻입니다. 매니저 노드를 사용할 수 없게 되면 새 매니저 노드를 Swarm에 참가시키거나 워커 노드를 매니저로 승격해야 합니다.

Swarm 관리에 대한 자세한 내용은 [Swarm 관리 가이드](admin_guide.md)를 참고하세요.

## 개별 노드 검사하기

매니저 노드에서 `docker node inspect <NODE-ID>`를 실행해 개별 노드의 세부 정보를 볼 수 있습니다. 출력은 기본적으로 JSON 형식이지만 `--pretty` 플래그를 전달해 결과를 사람이 읽기 쉬운 형식으로 출력할 수 있습니다. 예는 다음과 같습니다.

```console
$ docker node inspect self --pretty

ID:                     ehkv3bcimagdese79dn78otj5
Hostname:               node-1
Joined at:              2016-06-16 22:52:44.9910662 +0000 utc
Status:
 State:                 Ready
 Availability:          Active
Manager Status:
 Address:               172.17.0.2:2377
 Raft Status:           Reachable
 Leader:                Yes
Platform:
 Operating System:      linux
 Architecture:          x86_64
Resources:
 CPUs:                  2
 Memory:                1.954 GiB
Plugins:
  Network:              overlay, host, bridge, overlay, null
  Volume:               local
Engine Version:         1.12.0-dev
```

## 노드 업데이트하기

노드 속성을 수정해 다음 작업을 할 수 있습니다.

* [노드 가용성 변경하기](#change-node-availability)
* [레이블 메타데이터 추가 또는 제거하기](#add-or-remove-label-metadata)
* [노드 역할 변경하기](#promote-or-demote-a-node)

### 노드 가용성 변경하기

노드 가용성을 변경하면 다음 작업을 할 수 있습니다.

* 매니저 노드가 Swarm 관리 작업만 수행하고 태스크 할당에는 사용되지 않도록 드레인합니다.
* 유지 관리를 위해 내릴 수 있도록 노드를 드레인합니다.
* 새 태스크를 받을 수 없도록 노드를 일시 중지합니다.
* 사용할 수 없거나 일시 중지된 노드의 가용성 상태를 복원합니다.

예를 들어 매니저 노드의 가용성을 `Drain`으로 변경하려면 다음을 실행합니다.

```console
$ docker node update --availability drain node-1

node-1
```

여러 가용성 옵션에 대한 설명은 [노드 나열하기](#list-nodes)를 참고하세요.

### 레이블 메타데이터 추가 또는 제거하기

노드 레이블은 노드를 유연하게 구성하는 방법을 제공합니다. 서비스 제약에 노드 레이블을 사용할 수도 있습니다. 서비스를 만들 때 제약을 적용하면 스케줄러가 서비스의 태스크를 할당하는 노드를 제한할 수 있습니다.

매니저 노드에서 `docker node update --label-add`를 실행해 노드에 레이블 메타데이터를 추가합니다. `--label-add` 플래그는 `<key>`나 `<key>=<value>` 쌍을 지원합니다.

추가하려는 노드 레이블마다 `--label-add` 플래그를 한 번씩 전달합니다.

```console
$ docker node update --label-add foo --label-add bar=baz node-1

node-1
```

`docker node update`를 사용해 노드에 설정한 레이블은 Swarm 안의 노드 엔터티에만 적용됩니다. 이 레이블을 [dockerd](../manage-resources/labels.md)의 Docker 데몬 레이블과 혼동하지 마세요.

따라서 노드 레이블을 사용해 중요한 태스크를 특정 요구 사항을 충족하는 노드로 제한할 수 있습니다. 예를 들어 [PCI-SS 규정을 준수](https://www.pcisecuritystandards.org/)하는 머신처럼 특수 워크로드를 실행해야 하는 머신에만 스케줄링할 수 있습니다.

침해된 워커는 노드 레이블을 변경할 수 없으므로 이런 특수 워크로드를 침해할 수 없습니다.

그러나 컨테이너의 안전한 오케스트레이션에 영향을 주지 않는 일부 기능은 분산된 방식으로 설정하는 편이 더 나을 수 있으므로 엔진 레이블도 여전히 유용합니다. 예를 들어 엔진에는 특정 유형의 디스크 장치가 있음을 나타내는 레이블이 있을 수 있으며, 이는 보안과 직접 관련이 없을 수 있습니다. 이런 레이블은 Swarm 오케스트레이터가 더 쉽게 "신뢰"합니다.

서비스 제약에 대한 자세한 내용은 `docker service create` [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/service/create/)를 참고하세요.

### 노드 승격 또는 강등하기

워커 노드를 매니저 역할로 승격할 수 있습니다. 이는 매니저 노드를 사용할 수 없게 되거나 유지 관리를 위해 매니저를 오프라인으로 전환하려는 경우 유용합니다. 마찬가지로 매니저 노드를 워커 역할로 강등할 수 있습니다.

!!! note "Note"

    노드를 승격하거나 강등하는 이유와 관계없이, Swarm에서 매니저 노드의 쿼럼을 항상 유지해야 합니다. 자세한 내용은 [Swarm 관리 가이드](admin_guide.md)를 참고하세요.

노드 하나 또는 노드 집합을 승격하려면 매니저 노드에서 `docker node promote`를 실행합니다.

```console
$ docker node promote node-3 node-2

Node node-3 promoted to a manager in the swarm.
Node node-2 promoted to a manager in the swarm.
```

노드 하나 또는 노드 집합을 강등하려면 매니저 노드에서 `docker node demote`를 실행합니다.

```console
$ docker node demote node-3 node-2

Manager node-3 demoted in the swarm.
Manager node-2 demoted in the swarm.
```

`docker node promote`와 `docker node demote`는 각각 `docker node update --role manager`와 `docker node update --role worker`의 편의 명령입니다.

## Swarm 노드에 플러그인 설치하기

Swarm 서비스가 하나 이상의 [플러그인](../extend/plugin_api.md)에 의존한다면, 서비스가 배포될 수 있는 모든 노드에서 이 플러그인을 사용할 수 있어야 합니다. 각 노드에 플러그인을 수동으로 설치하거나 설치를 스크립트로 작성할 수 있습니다. 또한 Docker API에서 `ContainerSpec` 대신 `PluginSpec`을 지정해 전역 서비스와 비슷한 방식으로 플러그인을 배포할 수도 있습니다.

!!! note "Note"

    현재 Docker CLI나 Docker Compose를 사용해 Swarm에 플러그인을 배포하는 방법은 없습니다. 또한 비공개 저장소에서 플러그인을 설치할 수도 없습니다.

[`PluginSpec`](../extend/plugin_api.md#json-specification)은 플러그인 개발자가 정의합니다. 모든 Docker 노드에 플러그인을 추가하려면 `TaskTemplate`에 정의된 `PluginSpec` JSON을 전달해 [`service/create`](https://docs.docker.com/reference/api/engine/version/v1.57/operations/ServiceCreate/) API를 사용합니다.

## Swarm에서 나가기

Swarm에서 노드를 제거하려면 노드에서 `docker swarm leave` 명령을 실행합니다.

예를 들어 워커 노드에서 Swarm을 나가려면 다음을 실행합니다.

```console
$ docker swarm leave

Node left the swarm.
```

노드가 Swarm을 떠나면 Docker Engine은 Swarm 모드 실행을 중지합니다. 오케스트레이터는 더 이상 이 노드에 태스크를 스케줄링하지 않습니다.

노드가 매니저 노드이면 쿼럼 유지에 관한 경고가 표시됩니다. 경고를 무시하려면 `--force` 플래그를 전달합니다. 마지막 매니저 노드가 Swarm을 떠나면 Swarm을 사용할 수 없게 되어 재해 복구 조치를 취해야 합니다.

쿼럼 유지와 재해 복구에 관한 정보는 [Swarm 관리 가이드](admin_guide.md)를 참고하세요.

노드가 Swarm을 떠난 다음 매니저 노드에서 `docker node rm`을 실행해 노드 목록에서 노드를 제거할 수 있습니다.

예는 다음과 같습니다.

```console
$ docker node rm node-2
```

## 더 알아보기

* [Swarm 관리 가이드](admin_guide.md)
* [Docker Engine 명령줄 레퍼런스](https://docs.docker.com/reference/cli/docker/)
* [Swarm 모드 튜토리얼](swarm-tutorial/index.md)
