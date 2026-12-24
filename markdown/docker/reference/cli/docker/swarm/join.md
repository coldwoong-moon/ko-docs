<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/join/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm join

| 설명 | 노드 및/또는 매니저로 swarm에 참여 |
| - | - |
| **사용법** | `docker swarm join [OPTIONS] HOST:PORT` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

노드를 swarm에 참여시킵니다. 노드는 `--token` 플래그로 전달하는 토큰에 따라 매니저 노드나 워커 노드로 참여합니다. 매니저 토큰을 전달하면 노드는 매니저로 참여합니다. 워커 토큰을 전달하면 노드는 워커로 참여합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--advertise-addr`](#advertise-addr) |  | 공고할 주소(형식: `<ip\|interface>[:port]`) |
| [`--availability`](#availability) | `active` | 노드의 가용성(`active`, `pause`, `drain`) |
| [`--data-path-addr`](#data-path-addr) |  | (API 1.31+) 데이터 경로 트래픽에 사용할 주소 또는 인터페이스(형식: `<ip\|interface>`) |
| [`--listen-addr`](#listen-addr) | `0.0.0.0:2377` | 수신 대기 주소(형식: `<ip\|interface>[:port]`) |
| [`--token`](#token) |  | swarm에 들어가기 위한 토큰 |

## 예제

### 노드를 매니저로 swarm에 참여시키기

아래 예시는 매니저 토큰을 사용해 매니저 노드를 참여시키는 방법을 보여 줍니다.

```console
$ docker swarm join --token SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233... 192.168.99.121:2377
This node joined a swarm as a manager.

$ docker node ls
ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
dkp8vy1dq1kxleu9g4u78tlag *  manager2  Ready   Active        Reachable
dvfxp4zseq4s0rih1selh0d20    manager1  Ready   Active        Leader
```

클러스터가 작동하려면 과반수의 매니저를 사용할 수 있어야 하므로, 클러스터에는 최대 3~7개의 매니저만 있어야 합니다. 이 관리 쿼럼에 참여할 필요가 없는 노드는 대신 워커로 참여해야 합니다. 매니저는 고정 IP 주소를 가진 안정적인 호스트여야 합니다.

### 노드를 워커로 swarm에 참여시키기

아래 예시는 워커 토큰을 사용해 워커 노드를 참여시키는 방법을 보여 줍니다.

```console
$ docker swarm join --token SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233... 192.168.99.121:2377
This node joined a swarm as a worker.

$ docker node ls
ID                           HOSTNAME  STATUS  AVAILABILITY  MANAGER STATUS
7ln70fl22uw2dvjn2ft53m3q5    worker2   Ready   Active
dkp8vy1dq1kxleu9g4u78tlag    worker1   Ready   Active        Reachable
dvfxp4zseq4s0rih1selh0d20 *  manager1  Ready   Active        Leader
```

### `--listen-addr value` {#listen-addr}

노드가 매니저이면 이 주소에서 인바운드 swarm 매니저 트래픽을 수신 대기합니다. 기본값은 0.0.0.0:2377에서 수신 대기하는 것입니다. 네트워크 인터페이스를 지정하여 해당 인터페이스의 주소에서 수신 대기할 수도 있습니다. 예: `--listen-addr eth0:2377`.

포트 지정은 선택 사항입니다. 값이 IP 주소나 인터페이스 이름만으로 되어 있으면 기본 포트 2377이 사용됩니다.

기존 swarm에 참여할 때는 일반적으로 이 플래그가 필요하지 않습니다.

### `--advertise-addr value` {#advertise-addr}

이 플래그는 API 접근을 위해 swarm의 다른 구성원에게 공고할 주소를 지정합니다. 지정하지 않으면 Docker는 시스템에 IP 주소가 하나뿐인지 확인하고, 그 IP 주소를 수신 대기 포트(`--listen-addr` 참고)와 함께 사용합니다. 시스템에 IP 주소가 여러 개 있으면 매니저 간 통신과 오버레이 네트워킹에 올바른 주소가 선택되도록 `--advertise-addr`를 지정해야 합니다.

네트워크 인터페이스를 지정하여 해당 인터페이스의 주소를 공고할 수도 있습니다. 예: `--advertise-addr eth0:2377`.

포트 지정은 선택 사항입니다. 값이 IP 주소나 인터페이스 이름만으로 되어 있으면 기본 포트 2377이 사용됩니다.

기존 swarm에 참여할 때는 일반적으로 이 플래그가 필요하지 않습니다. 로드 밸런서를 통해 새 노드를 참여시키는 경우에는 노드가 로드 밸런서의 IP 주소가 아닌 자신의 IP 주소를 공고하도록 이 플래그를 사용해야 합니다.

### `--data-path-addr` {#data-path-addr}

이 플래그는 이 노드에서 실행 중인 컨테이너에 도달할 수 있도록 전역 범위 네트워크 드라이버가 다른 노드에 게시할 주소를 지정합니다. 이 매개변수를 사용하면 컨테이너의 데이터 트래픽을 클러스터의 관리 트래픽과 분리할 수 있습니다. 지정하지 않으면 Docker는 공고 주소에 사용되는 것과 같은 IP 주소나 인터페이스를 사용합니다.

### `--token string` {#token}

노드가 swarm에 참여하는 데 필요한 비밀 값입니다.

### `--availability` {#availability}

이 플래그는 노드가 마스터에 참여할 때 노드의 가용성을 지정합니다. 가능한 가용성 값은 `active`, `pause`, `drain`입니다.

이 플래그는 특정 상황에서 유용합니다. 예를 들어 클러스터에 워커 노드 역할을 하지 않는 전용 매니저 노드를 두고 싶을 수 있습니다. 이렇게 하려면 `docker swarm join`에 `--availability=drain`을 전달하면 됩니다.
