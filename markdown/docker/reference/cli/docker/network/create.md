<!-- 원문: https://docs.docker.com/reference/cli/docker/network/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network create

| 설명 | 네트워크 생성 |
| - | - |
| **사용법** | `docker network create [OPTIONS] NETWORK` |

## 설명

새 네트워크를 만듭니다. `DRIVER`에는 내장 네트워크 드라이버인 `bridge` 또는 `overlay`를 사용할 수 있습니다. 서드파티 네트워크 드라이버나 직접 만든 사용자 지정 네트워크 드라이버를 설치했다면 여기에 해당 `DRIVER`를 지정할 수도 있습니다. `--driver` 옵션을 지정하지 않으면 명령이 자동으로 `bridge` 네트워크를 만듭니다. Docker Engine을 설치하면 `bridge` 네트워크가 자동으로 만들어집니다. 이 네트워크는 Docker Engine이 전통적으로 사용해 온 `docker0` 브리지에 해당합니다. `docker run`으로 새 컨테이너를 시작하면 컨테이너가 자동으로 이 브리지 네트워크에 연결됩니다. 이 기본 브리지 네트워크는 제거할 수 없지만 `network create` 명령을 사용해 새 네트워크를 만들 수 있습니다.

```console
$ docker network create -d bridge my-bridge-network
```

브리지 네트워크는 단일 Docker Engine 설치에 있는 격리된 네트워크입니다. 각각 Docker Engine을 실행하는 여러 Docker 호스트에 걸친 네트워크를 만들려면 Swarm 모드를 활성화하고 `overlay` 네트워크를 만들어야 합니다. Swarm 모드의 오버레이 네트워크에 대해 자세히 알아보려면 ["*오버레이 네트워크 사용하기*"](../../../../engine/network/drivers/overlay.md)를 참고하세요.

swarm 모드를 활성화한 후에는 swarm 범위의 오버레이 네트워크를 만들 수 있습니다.

```console
$ docker network create --scope=swarm --attachable -d overlay my-multihost-network
```

기본적으로 swarm 범위 네트워크에는 수동으로 시작한 컨테이너를 연결할 수 없습니다. 이 제한은 swarm 클러스터의 매니저가 아닌 노드에 접근할 수 있는 사람이 swarm 서비스의 네트워크 스택에 접근할 수 있는 컨테이너를 실행하지 못하도록 추가되었습니다.

위 예제에서 사용한 `--attachable` 옵션은 이 제한을 비활성화하고, swarm 서비스와 수동으로 시작한 컨테이너가 모두 오버레이 네트워크에 연결할 수 있게 합니다.

네트워크 이름은 고유해야 합니다. Docker 데몬은 이름 충돌을 식별하려고 시도하지만 이는 보장되지 않습니다. 이름 충돌을 피하는 것은 사용자의 책임입니다.

### 오버레이 네트워크의 제한 사항

기본 VIP 기반 엔드포인트 모드를 사용해 네트워크를 만들 때는 `/24` 블록(기본값)으로 오버레이 네트워크를 만들어야 하며, 이 경우 IP 주소는 256개로 제한됩니다. 이 권장 사항은 [swarm 모드의 제한 사항](https://github.com/moby/moby/issues/30820)을 해결하기 위한 것입니다. IP 주소가 256개보다 많이 필요하더라도 IP 블록 크기를 늘리지 마세요. 외부 로드 밸런서와 함께 `dnsrr` 엔드포인트 모드를 사용하거나 더 작은 오버레이 네트워크를 여러 개 사용할 수 있습니다. 다양한 엔드포인트 모드에 대한 자세한 내용은 [서비스 검색 구성하기](../../../../engine/swarm/networking.md#configure-service-discovery)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--attachable` |  | (API 1.25+) 수동 컨테이너 연결 활성화 |
| `--aux-address` |  | 네트워크 드라이버가 사용하는 보조 IPv4 또는 IPv6 주소 |
| `--config-from` |  | (API 1.30+) 구성을 복사할 네트워크 |
| `--config-only` |  | (API 1.30+) 구성 전용 네트워크 생성 |
| `-d, --driver` | `bridge` | 네트워크를 관리할 드라이버 |
| `--gateway` |  | 마스터 서브넷의 IPv4 또는 IPv6 게이트웨이 |
| [`--ingress`](#ingress) |  | (API 1.29+) swarm 라우팅 메시 네트워크 생성 |
| [`--internal`](#internal) |  | 네트워크에 대한 외부 접근 제한 |
| `--ip-range` |  | 하위 범위에서 컨테이너 ip 할당 |
| `--ipam-driver` |  | IP 주소 관리(IPAM) 드라이버 |
| `--ipam-opt` |  | IPAM 드라이버별 옵션 설정 |
| `--ipv4` | `true` | IPv4 주소 할당 활성화 또는 비활성화 |
| `--ipv6` |  | IPv6 주소 할당 활성화 또는 비활성화 |
| `--label` |  | 네트워크에 메타데이터 설정 |
| `-o, --opt` |  | 드라이버별 옵션 설정 |
| `--scope` |  | (API 1.30+) 네트워크의 범위 제어 |
| `--subnet` |  | 네트워크 세그먼트를 나타내는 CIDR 형식의 서브넷 |

## 예제

### 컨테이너 연결하기

컨테이너를 시작할 때 `--network` 플래그를 사용해 네트워크에 연결합니다. 이 예제는 `busybox` 컨테이너를 `mynet` 네트워크에 추가합니다.

```console
$ docker run -itd --network=mynet busybox
```

컨테이너가 이미 실행된 후에 네트워크에 추가하려면 `docker network connect` 하위 명령을 사용합니다.

여러 컨테이너를 같은 네트워크에 연결할 수 있습니다. 연결되면 컨테이너는 다른 컨테이너의 IP 주소나 이름만으로 통신할 수 있습니다. `overlay` 네트워크나 멀티 호스트 연결을 지원하는 사용자 지정 플러그인의 경우, 같은 멀티 호스트 네트워크에 연결되어 있지만 서로 다른 데몬에서 시작된 컨테이너도 이 방식으로 통신할 수 있습니다.

`docker network disconnect` 명령을 사용하여 컨테이너를 네트워크에서 분리할 수 있습니다.

### 고급 옵션 지정하기

네트워크를 만들면 Docker Engine은 기본적으로 겹치지 않는 서브네트워크를 네트워크에 만듭니다. 이 서브네트워크는 기존 네트워크를 분할한 것이 아니며, 순전히 IP 주소 지정을 위한 것입니다. `--subnet` 옵션을 사용하면 이 기본값을 재정의하고 서브네트워크 값을 직접 지정할 수 있습니다. `bridge` 네트워크에서는 단일 서브넷만 만들 수 있습니다.

```console
$ docker network create --driver=bridge --subnet=192.168.0.0/16 br0
```

추가로 `--gateway`, `--ip-range`, `--aux-address` 옵션도 지정할 수 있습니다.

```console
$ docker network create \
  --driver=bridge \
  --subnet=172.28.0.0/16 \
  --ip-range=172.28.5.0/24 \
  --gateway=172.28.5.254 \
  br0
```

`--gateway` 플래그를 생략하면 Docker Engine이 기본 설정된 풀에서 하나를 선택합니다. `overlay` 네트워크와 이를 지원하는 네트워크 드라이버 플러그인에서는 여러 서브네트워크를 만들 수 있습니다. 이 예제는 단일 오버레이 네트워크에 IP를 256개보다 많이 두지 말라는 현재 지침을 따르기 위해 두 개의 `/25` 서브넷 마스크를 사용합니다. 각 서브네트워크에는 사용 가능한 주소가 126개 있습니다.

```console
$ docker network create -d overlay \
  --subnet=192.168.10.0/25 \
  --subnet=192.168.20.0/25 \
  --gateway=192.168.10.100 \
  --gateway=192.168.20.100 \
  --aux-address="my-router=192.168.10.5" --aux-address="my-switch=192.168.10.6" \
  --aux-address="my-printer=192.168.20.5" --aux-address="my-nas=192.168.20.6" \
  my-multihost-network
```

서브네트워크가 겹치지 않도록 하세요. 겹치면 네트워크 생성이 실패하고 Docker Engine이 오류를 반환합니다.

### 브리지 드라이버 옵션

사용자 지정 `bridge` 네트워크를 만들 때 다음 추가 옵션을 전달할 수 있습니다. 일부 옵션에는 기본 브리지 `docker0`을 구성하기 위해 dockerd 명령줄이나 `daemon.json`에서 사용할 수 있는 동등한 플래그가 있습니다.

| 네트워크 생성 옵션                            | `docker0`의 데몬 옵션 | 설명                                           |
|--------------------------------------------------|-----------------------------|-------------------------------------------------------|
| `com.docker.network.bridge.name`                 | -                           | Linux 브리지를 만들 때 사용할 브리지 이름 |
| `com.docker.network.bridge.enable_ip_masquerade` | `--ip-masq`                 | IP 마스커레이딩 활성화                                |
| `com.docker.network.bridge.enable_icc`           | `--icc`                     | 컨테이너 간 연결 활성화 또는 비활성화        |
| `com.docker.network.bridge.host_binding_ipv4`    | `--ip`                      | 컨테이너 포트를 바인딩할 때 사용할 기본 IP               |
| `com.docker.network.driver.mtu`                  | `--mtu`                     | 컨테이너 네트워크 MTU 설정                        |
| `com.docker.network.container_iface_prefix`      | -                           | 컨테이너 인터페이스의 사용자 지정 접두사 설정          |

다음 인수는 모든 네트워크 드라이버에 대해 `docker network create`에 전달할 수 있습니다. 마찬가지로 `docker0` 브리지에 사용되는 Docker 데몬 플래그 중 대략적으로 동등한 것을 함께 표시합니다.

| 네트워크 생성 옵션 | `docker0`의 데몬 옵션       | 설명                                |
|-----------------------|-----------------------------------|--------------------------------------------|
| `--gateway`           | -                                 | 마스터 서브넷의 IPv4 또는 IPv6 게이트웨이 |
| `--ip-range`          | `--fixed-cidr`, `--fixed-cidr-v6` | 범위에서 IP 주소 할당         |
| `--internal`          | -                                 | 네트워크에 대한 외부 접근 제한    |
| `--ipv4`              | -                                 | IPv4 주소 할당 활성화 또는 비활성화  |
| `--ipv6`              | `--ipv6`                          | IPv6 주소 할당 활성화 또는 비활성화  |
| `--subnet`            | `--bip`, `--bip6`                 | 네트워크의 서브넷                         |

예를 들어 `-o` 또는 `--opt` 옵션을 사용해 포트를 게시할 때의 IP 주소 바인딩을 지정해 보겠습니다.

```console
$ docker network create \
    -o "com.docker.network.bridge.host_binding_ipv4"="172.19.0.1" \
    simple-network
```

### 네트워크 내부 모드(--internal) {#internal}

내부 네트워크의 컨테이너는 서로 통신할 수 있지만 다른 네트워크와는 통신할 수 없습니다. 기본 경로가 구성되지 않고, 다른 네트워크와 주고받는 모든 트래픽을 차단하도록 방화벽 규칙이 설정되기 때문입니다. 게이트웨이 IP 주소(따라서 적절하게 구성된 호스트 서비스)와의 통신은 가능하며, 호스트는 모든 컨테이너 IP와 직접 통신할 수 있습니다.

기본적으로 컨테이너를 `overlay` 네트워크에 연결하면 Docker는 외부 연결을 제공하기 위해 브리지 네트워크도 컨테이너에 연결합니다. 외부에서 격리된 `overlay` 네트워크를 만들려면 `--internal` 옵션을 지정합니다.

### 네트워크 인그레스 모드(--ingress) {#ingress}

swarm 클러스터에서 라우팅 메시를 제공하는 데 사용할 네트워크를 만들 수 있습니다. 네트워크를 만들 때 `--ingress`를 지정하면 됩니다. 인그레스 네트워크는 한 번에 하나만 만들 수 있습니다. 이 네트워크는 의존하는 서비스가 없는 경우에만 제거할 수 있습니다. `--attachable` 옵션을 제외하면 오버레이 네트워크를 만들 때 사용할 수 있는 모든 옵션을 인그레스 네트워크를 만들 때도 사용할 수 있습니다.

```console
$ docker network create -d overlay \
  --subnet=10.11.0.0/16 \
  --ingress \
  --opt com.docker.network.driver.mtu=9216 \
  --opt encrypted=true \
  my-ingress-network
```

### 미리 정의된 네트워크에서 서비스 실행하기

미리 정의된 Docker 네트워크 `bridge`와 `host`에 서비스를 만들 수 있습니다.

```console
$ docker service create --name my-service \
  --network host \
  --replicas 2 \
  busybox top
```

### 로컬 범위 드라이버를 사용하는 swarm 네트워크

로컬 범위 네트워크 드라이버를 사용해 swarm 네트워크를 만들 수 있습니다. 네트워크를 만들 때 네트워크 범위를 `swarm`으로 승격하면 됩니다. 그러면 서비스를 만들 때 이 네트워크를 사용할 수 있습니다.

```console
$ docker network create -d bridge \
  --scope swarm \
  --attachable \
  swarm-network
```

호스트 간 연결을 제공하는 네트워크 드라이버(예: macvlan)의 경우, 각 호스트에서 네트워크를 연결하기 위해 노드별 구성이 필요하면 구성 전용 네트워크를 통해 해당 구성을 제공합니다. 그런 다음 swarm 범위 네트워크를 만들 때 구성이 포함된 네트워크의 이름을 지정합니다.

```console
node1$ docker network create --config-only --subnet 192.168.100.0/24 --gateway 192.168.100.115 mv-config
node2$ docker network create --config-only --subnet 192.168.200.0/24 --gateway 192.168.200.202 mv-config
node1$ docker network create -d macvlan --scope swarm --config-from mv-config --attachable swarm-network
```
