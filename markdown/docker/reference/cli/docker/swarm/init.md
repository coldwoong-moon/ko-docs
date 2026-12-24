<!-- 원문: https://docs.docker.com/reference/cli/docker/swarm/init/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker swarm init

| 설명 | swarm 초기화 |
| - | - |
| **사용법** | `docker swarm init [OPTIONS]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

swarm을 초기화합니다. 이 명령의 대상이 되는 Docker Engine은 새로 생성된 단일 노드 swarm의 매니저가 됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--advertise-addr`](#advertise-addr) |  | 공고할 주소(형식: `<ip\|interface>[:port]`) |
| [`--autolock`](#autolock) |  | 매니저 자동 잠금 활성화(중지된 매니저를 시작하려면 잠금 해제 키 필요) |
| [`--availability`](#availability) | `active` | 노드의 가용성(`active`, `pause`, `drain`) |
| `--cert-expiry` | `2160h0m0s` | 노드 인증서의 유효 기간(ns\|us\|ms\|s\|m\|h) |
| [`--data-path-addr`](#data-path-addr) |  | (API 1.31+) 데이터 경로 트래픽에 사용할 주소 또는 인터페이스(형식: `<ip\|interface>`) |
| [`--data-path-port`](#data-path-port) |  | (API 1.40+) 데이터 경로 트래픽에 사용할 포트 번호(1024 - 49151). 값을 설정하지 않거나 0으로 설정하면 기본 포트(4789) 사용 |
| [`--default-addr-pool`](#default-addr-pool) |  | (API 1.39+) CIDR 형식의 기본 주소 풀 |
| `--default-addr-pool-mask-length` | `24` | (API 1.39+) 기본 주소 풀의 서브넷 마스크 길이 |
| [`--dispatcher-heartbeat`](#dispatcher-heartbeat) | `5s` | 디스패처 하트비트 주기(ns\|us\|ms\|s\|m\|h) |
| [`--external-ca`](#external-ca) |  | 하나 이상의 인증서 서명 엔드포인트 사양 |
| [`--force-new-cluster`](#force-new-cluster) |  | 현재 상태에서 새 클러스터를 강제로 생성 |
| [`--listen-addr`](#listen-addr) | `0.0.0.0:2377` | 수신 대기 주소(형식: `<ip\|interface>[:port]`) |
| [`--max-snapshots`](#max-snapshots) |  | (API 1.25+) 추가로 보존할 Raft 스냅샷 수 |
| [`--snapshot-interval`](#snapshot-interval) | `10000` | (API 1.25+) Raft 스냅샷 사이의 로그 항목 수 |
| `--task-history-limit` | `5` | 태스크 기록 보존 한도 |

## 예제

```console
$ docker swarm init --advertise-addr 192.168.99.121

Swarm initialized: current node (bvz81updecsj6wjz393c09vti) is now a manager.

To add a worker to this swarm, run the following command:

    docker swarm join --token SWMTKN-1-aabbccdd00112233aabbccdd00112233aabbccdd00112233aa-aabbccdd00112233... 172.17.0.2:2377

To add a manager to this swarm, run 'docker swarm join-token manager' and follow the instructions.
```

`docker swarm init` 명령은 워커 토큰과 매니저 토큰이라는 두 개의 무작위 토큰을 생성합니다. 새 노드를 swarm에 참여시키면 노드는 [swarm join](join.md)에 전달하는 토큰에 따라 워커 노드나 매니저 노드로 참여합니다.

swarm을 생성한 후에는 [swarm join-token](join-token.md)을 사용해 토큰을 표시하거나 교체할 수 있습니다.

### 매니저 키와 데이터 보호하기(--autolock) {#autolock}

`--autolock` 플래그는 암호화 키를 사용한 매니저 자동 잠금을 활성화합니다. 모든 매니저가 저장하는 개인 키와 데이터는 출력에 표시되는 암호화 키로 보호되며, 이 키 없이는 접근할 수 없습니다. 매니저가 다시 시작된 후 재활성화할 수 있도록 이 키를 안전하게 저장하세요. 매니저를 재활성화하려면 `docker swarm unlock` 명령에 키를 전달합니다. `docker swarm update --autolock=false`를 실행하면 자동 잠금을 비활성화할 수 있습니다. 비활성화한 후에는 매니저를 시작하는 데 암호화 키가 더 이상 필요하지 않으며, 매니저가 사용자 개입 없이 스스로 시작됩니다.

### 노드 상태 확인 빈도 구성하기(--dispatcher-heartbeat) {#dispatcher-heartbeat}

`--dispatcher-heartbeat` 플래그는 노드가 자신의 상태를 보고해야 하는 빈도를 설정합니다.

### 외부 인증 기관 사용하기(--external-ca) {#external-ca}

이 플래그는 외부 CA를 사용해 노드 인증서를 발급하도록 swarm을 설정합니다. 값은 `protocol=X,url=Y` 형식입니다. `protocol` 값은 외부 CA에 서명 요청을 보내는 데 사용할 프로토콜을 지정합니다. 현재 지원되는 값은 `cfssl`뿐입니다. URL은 서명 요청을 제출할 엔드포인트를 지정합니다.

### 노드를 단일 노드 매니저로 강제로 다시 시작하기(--force-new-cluster) {#force-new-cluster}

이 플래그는 상실된 쿼럼의 일부였던 기존 노드를 데이터 손실 없이 단일 노드 매니저로 강제로 다시 시작합니다.

### 인바운드 컨트롤 플레인 트래픽용 인터페이스 지정하기(--listen-addr) {#listen-addr}

노드는 이 주소에서 인바운드 swarm 매니저 트래픽을 수신 대기합니다. 기본값은 `0.0.0.0:2377`에서 수신 대기하는 것입니다. 네트워크 인터페이스를 지정하여 해당 인터페이스의 주소에서 수신 대기할 수도 있습니다. 예: `--listen-addr eth0:2377`.

포트 지정은 선택 사항입니다. 값이 IP 주소나 인터페이스 이름만으로 되어 있으면 기본 포트 2377이 사용됩니다.

### 아웃바운드 컨트롤 플레인 트래픽용 인터페이스 지정하기(--advertise-addr) {#advertise-addr}

`--advertise-addr` 플래그는 API 접근과 오버레이 네트워킹을 위해 swarm의 다른 구성원에게 공고할 주소를 지정합니다. 지정하지 않으면 Docker는 시스템에 IP 주소가 하나뿐인지 확인하고, 그 IP 주소를 수신 대기 포트(`--listen-addr` 참고)와 함께 사용합니다. 시스템에 IP 주소가 여러 개 있으면 매니저 간 통신과 오버레이 네트워킹에 올바른 주소가 선택되도록 `--advertise-addr`를 지정해야 합니다.

네트워크 인터페이스를 지정하여 해당 인터페이스의 주소를 공고할 수도 있습니다. 예: `--advertise-addr eth0:2377`.

포트 지정은 선택 사항입니다. 값이 IP 주소나 인터페이스 이름만으로 되어 있으면 기본 포트 2377이 사용됩니다.

### 데이터 트래픽용 인터페이스 지정하기(--data-path-addr) {#data-path-addr}

`--data-path-addr` 플래그는 이 노드에서 실행 중인 컨테이너에 도달할 수 있도록 전역 범위 네트워크 드라이버가 다른 노드에 게시할 주소를 지정합니다. 이 매개변수를 사용하면 컨테이너의 데이터 트래픽을 클러스터의 관리 트래픽과 분리할 수 있습니다.

지정하지 않으면 공고 주소의 IP 주소나 인터페이스가 사용됩니다.

`--data-path-addr`를 설정해도 VXLAN 소켓이 바인딩되는 인터페이스나 소스 IP 주소는 제한되지 않습니다. `--advertise-addr`와 마찬가지로 이 플래그의 목적은 컨트롤 플레인 트래픽에 사용할 주소를 swarm의 다른 구성원에게 알리는 것입니다. 노드의 VXLAN 포트에 대한 접근을 제한하려면 방화벽 규칙을 사용하세요.

### 데이터 트래픽용 포트 번호 구성하기(--data-path-port) {#data-path-port}

`--data-path-port` 플래그를 사용하면 데이터 경로 트래픽에 사용할 UDP 포트 번호를 구성할 수 있습니다. 제공하는 포트 번호는 1024 - 49151 범위 내에 있어야 합니다. 이 플래그를 설정하지 않거나 0으로 설정하면 기본 포트 번호 4789가 사용됩니다. 데이터 경로 포트는 swarm을 초기화할 때만 구성할 수 있으며 swarm에 참여하는 모든 노드에 적용됩니다. 다음 예시는 새 Swarm을 초기화하고 데이터 경로 포트를 UDP 포트 7777로 구성합니다.

```console
$ docker swarm init --data-path-port=7777
```

swarm이 초기화된 후 `docker info` 명령을 사용해 포트가 구성되었는지 확인합니다.

```console
$ docker info
<...>
ClusterID: 9vs5ygs0gguyyec4iqf2314c0
Managers: 1
Nodes: 1
Data Path Port: 7777
<...>
```

### 기본 서브넷 풀 지정하기(--default-addr-pool) {#default-addr-pool}

`--default-addr-pool` 플래그는 전역 범위 네트워크의 기본 서브넷 풀을 지정합니다. 예를 들어 주소 풀 두 개를 지정하려면 다음과 같이 합니다.

```console
$ docker swarm init \
  --default-addr-pool 30.30.0.0/16 \
  --default-addr-pool 40.40.0.0/16
```

서브넷 풀의 기본 서브넷 풀 마스크 길이를 지정하려면 `--default-addr-pool-mask-length` 플래그를 사용합니다.

### 보관할 스냅샷 수의 한도 설정하기(--max-snapshots) {#max-snapshots}

이 플래그는 현재 Raft 스냅샷 외에 보존할 이전 Raft 스냅샷의 수를 설정합니다. 기본적으로 이전 스냅샷은 보존되지 않습니다. 이 옵션은 디버깅에 사용하거나 재해 복구를 위해 swarm 상태의 이전 스냅샷을 저장하는 데 사용할 수 있습니다.

### Raft 스냅샷 로그 간격 구성하기(--snapshot-interval) {#snapshot-interval}

`--snapshot-interval` 플래그는 Raft 스냅샷 사이에 허용할 로그 항목 수를 지정합니다. 이 값을 높게 설정하면 스냅샷이 덜 자주 트리거됩니다. 스냅샷은 Raft 로그를 압축하고 새 매니저에게 상태를 더 효율적으로 전송할 수 있게 합니다. 하지만 스냅샷을 자주 생성하면 성능 비용이 발생합니다.

### 매니저의 가용성 구성하기(--availability) {#availability}

`--availability` 플래그는 노드가 마스터에 참여할 때 노드의 가용성을 지정합니다. 가능한 가용성 값은 `active`, `pause`, `drain`입니다.

이 플래그는 특정 상황에서 유용합니다. 예를 들어 클러스터에 워커 노드 역할을 하지 않는 전용 매니저 노드를 두고 싶을 수 있습니다. 이렇게 하려면 `docker swarm init`에 `--availability=drain`을 전달하면 됩니다.
