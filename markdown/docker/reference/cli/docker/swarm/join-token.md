<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/join-token/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm join-token

| 설명 | 참여 토큰 관리 |
| - | - |
| **사용법** | `docker swarm join-token [OPTIONS] (worker\|manager)` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

참여 토큰은 노드가 swarm에 참여할 수 있게 하는 비밀 값입니다. 워커 역할용과 매니저 역할용의 두 가지 참여 토큰이 있습니다. [swarm join](join.md)을 실행할 때 `--token` 플래그를 사용해 토큰을 전달합니다. 노드는 swarm에 참여할 때만 참여 토큰을 사용합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-q, --quiet`](#quiet) |  | 토큰만 표시 |
| [`--rotate`](#rotate) |  | 참여 토큰 교체 |

## 예제

`swarm join-token`을 사용해 참여 토큰을 확인하거나 교체할 수 있습니다.

편의를 위해 `join-token`에 `worker` 또는 `manager`를 인수로 전달하면 새 노드를 swarm에 참여시키는 전체 `docker swarm join` 명령을 출력할 수 있습니다.

```console
$ docker swarm join-token worker

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233... \
    172.17.0.2:2377

$ docker swarm join-token manager

To add a manager to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233... \
    172.17.0.2:2377
```

지정한 역할의 새 참여 토큰을 생성하려면 `--rotate` 플래그를 사용합니다.

```console
$ docker swarm join-token --rotate worker

Successfully rotated worker join token.

To add a worker to this swarm, run the following command:

    docker swarm join \
    --token SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233... \
    172.17.0.2:2377
```

`--rotate`를 사용한 후에는 지정한 역할로 참여할 때 새 토큰만 유효합니다.

`-q`(또는 `--quiet`) 플래그는 토큰만 출력합니다.

```console
$ docker swarm join-token -q worker

SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233...
```

### `--rotate` {#rotate}

토큰은 새 노드가 swarm에 참여할 수 있게 하므로 비밀로 유지해야 합니다. 특히 매니저 토큰은 새 매니저 노드가 swarm에 참여할 수 있게 하므로 각별히 주의하세요. 악의적인 매니저는 swarm의 운영을 방해할 수 있습니다.

토큰이 버전 관리에 체크인되거나, 도난당하거나, 노드가 침해된 경우 swarm의 참여 토큰을 교체하세요. 알려지지 않은 토큰 유출로 악의적인 노드가 swarm에 참여하는 일이 없도록 토큰을 주기적으로 교체하는 것도 좋습니다.

참여 토큰을 교체하고 새로 생성된 토큰을 출력하려면 `docker swarm join-token --rotate`를 실행하고 역할로 `manager` 또는 `worker`를 전달합니다.

참여 토큰을 교체하면 새 노드가 이전 토큰을 사용해 swarm에 참여할 수 없게 됩니다. 참여 토큰은 swarm에 참여하는 새 노드를 인가하는 데만 사용되므로 교체는 swarm의 기존 노드에 영향을 주지 않습니다.

### `--quiet` {#quiet}

토큰만 출력합니다. 참여를 위한 전체 명령은 출력하지 않습니다.
