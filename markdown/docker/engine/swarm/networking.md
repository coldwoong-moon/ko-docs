<!-- 원문: https://docs.docker.com/engine/swarm/networking/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 서비스 네트워크 관리하기

이 페이지에서는 Swarm 서비스의 네트워킹을 설명합니다.

## Swarm과 트래픽 유형

Docker Swarm은 두 가지 종류의 트래픽을 생성합니다.

- 제어 및 관리 플레인 트래픽: Swarm에 참가하거나 나가는 요청 같은 Swarm 관리 메시지가 포함됩니다. 이 트래픽은 항상 암호화됩니다.

- 애플리케이션 데이터 플레인 트래픽: 컨테이너 트래픽과 외부 클라이언트를 오가는 트래픽이 포함됩니다.

## 주요 네트워크 개념

Swarm 서비스에는 다음 세 가지 네트워크 개념이 중요합니다.

- 오버레이 네트워크는 Swarm에 참여하는 Docker 데몬 사이의 통신을 관리합니다. 독립 실행형 컨테이너용 사용자 정의 네트워크와 같은 방식으로 오버레이 네트워크를 만들 수 있습니다. 서비스 간 통신을 활성화하기 위해 서비스를 하나 이상의 기존 오버레이 네트워크에 연결할 수도 있습니다. 오버레이 네트워크는 `overlay` 네트워크 드라이버를 사용하는 Docker 네트워크입니다.

- 인그레스 네트워크는 서비스의 노드 사이에서 부하 분산을 돕는 특수한 오버레이 네트워크입니다. Swarm 노드가 게시된 포트로 요청을 받으면 그 요청을 `IPVS`라는 모듈에 넘깁니다. `IPVS`는 해당 서비스에 참여하는 모든 IP 주소를 추적하고, 그중 하나를 선택해 `ingress` 네트워크를 통해 요청을 라우팅합니다.

    `ingress` 네트워크는 Swarm을 초기화하거나 Swarm에 참가할 때 자동으로 만들어집니다. 대부분의 사용자는 구성을 사용자 지정할 필요가 없지만, Docker에서는 그렇게 할 수 있습니다.

- docker_gwbridge는 오버레이 네트워크(`ingress` 네트워크 포함)를 개별 Docker 데몬의 물리 네트워크에 연결하는 브리지 네트워크입니다. 기본적으로 서비스가 실행하는 각 컨테이너는 로컬 Docker 데몬 호스트의 `docker_gwbridge` 네트워크에 연결됩니다.

    `docker_gwbridge` 네트워크는 Swarm을 초기화하거나 Swarm에 참가할 때 자동으로 만들어집니다. 대부분의 사용자는 구성을 사용자 지정할 필요가 없지만, Docker에서는 그렇게 할 수 있습니다.

!!! tip "Tip"

    Swarm 네트워킹 전반에 대한 자세한 내용은 [네트워킹 개요](../network/index.md)도 참고하세요.

## 방화벽 고려 사항

Swarm에 참여하는 Docker 데몬은 다음 포트를 통해 서로 통신할 수 있어야 합니다.

* 컨테이너 네트워크 검색용 `7946`번 포트 TCP/UDP
* 오버레이 네트워크(인그레스 포함) 데이터 경로용 `4789`번 포트 UDP(구성 가능)

Swarm에서 네트워킹을 설정할 때는 특별히 주의해야 합니다. 개요는 [튜토리얼](swarm-tutorial/index.md#open-protocols-and-ports-between-the-hosts)을 참고하세요.

## 오버레이 네트워킹

Swarm을 초기화하거나 Docker 호스트를 기존 Swarm에 참가시키면 그 Docker 호스트에 새 네트워크 두 개가 만들어집니다.

- Swarm 서비스와 관련된 제어 및 데이터 트래픽을 처리하는 `ingress`라는 오버레이 네트워크. Swarm 서비스를 만들고 사용자 정의 오버레이 네트워크에 연결하지 않으면 기본적으로 `ingress` 네트워크에 연결됩니다.
- 개별 Docker 데몬을 Swarm에 참여하는 다른 데몬에 연결하는 `docker_gwbridge`라는 브리지 네트워크.

### 오버레이 네트워크 만들기

오버레이 네트워크를 만들려면 `docker network create` 명령을 사용할 때 `overlay` 드라이버를 지정합니다.

```console
$ docker network create \
  --driver overlay \
  my-network
```

위 명령은 사용자 지정 옵션을 지정하지 않으므로 Docker가 서브넷을 할당하고 기본 옵션을 사용합니다. `docker network inspect`를 사용해 네트워크에 관한 정보를 볼 수 있습니다.

오버레이 네트워크에 연결된 컨테이너가 없으면 구성에 특별한 내용이 없습니다.

```console
$ docker network inspect my-network
[
    {
        "Name": "my-network",
        "Id": "fsf1dmx3i9q75an49z36jycxd",
        "Created": "0001-01-01T00:00:00Z",
        "Scope": "swarm",
        "Driver": "overlay",
        "EnableIPv6": false,
        "IPAM": {
            "Driver": "default",
            "Options": null,
            "Config": []
        },
        "Internal": false,
        "Attachable": false,
        "Ingress": false,
        "Containers": null,
        "Options": {
            "com.docker.network.driver.overlay.vxlanid_list": "4097"
        },
        "Labels": null
    }
]
```

위 출력에서 드라이버가 `overlay`이고, 범위는 다른 유형의 Docker 네트워크에서 볼 수 있는 `local`, `host`, `global` 범위가 아니라 `swarm`이라는 점에 주목하세요. 이 범위는 Swarm에 참여하는 호스트만 이 네트워크에 접근할 수 있음을 나타냅니다.

네트워크의 서브넷과 게이트웨이는 서비스가 네트워크에 처음 연결될 때 동적으로 구성됩니다. 다음 예는 위와 같은 네트워크에 `redis` 서비스의 컨테이너 3개가 연결된 모습을 보여 줍니다.

```console
$ docker network inspect my-network
[
    {
        "Name": "my-network",
        "Id": "fsf1dmx3i9q75an49z36jycxd",
        "Created": "2017-05-31T18:35:58.877628262Z",
        "Scope": "swarm",
        "Driver": "overlay",
        "EnableIPv6": false,
        "IPAM": {
            "Driver": "default",
            "Options": null,
            "Config": [
                {
                    "Subnet": "10.0.0.0/24",
                    "Gateway": "10.0.0.1"
                }
            ]
        },
        "Internal": false,
        "Attachable": false,
        "Ingress": false,
        "Containers": {
            "0e08442918814c2275c31321f877a47569ba3447498db10e25d234e47773756d": {
                "Name": "my-redis.1.ka6oo5cfmxbe6mq8qat2djgyj",
                "EndpointID": "950ce63a3ace13fe7ef40724afbdb297a50642b6d47f83a5ca8636d44039e1dd",
                "MacAddress": "02:42:0a:00:00:03",
                "IPv4Address": "10.0.0.3/24",
                "IPv6Address": ""
            },
            "88d55505c2a02632c1e0e42930bcde7e2fa6e3cce074507908dc4b827016b833": {
                "Name": "my-redis.2.s7vlybipal9xlmjfqnt6qwz5e",
                "EndpointID": "dd822cb68bcd4ae172e29c321ced70b731b9994eee5a4ad1d807d9ae80ecc365",
                "MacAddress": "02:42:0a:00:00:05",
                "IPv4Address": "10.0.0.5/24",
                "IPv6Address": ""
            },
            "9ed165407384f1276e5cfb0e065e7914adbf2658794fd861cfb9b991eddca754": {
                "Name": "my-redis.3.hbz3uk3hi5gb61xhxol27hl7d",
                "EndpointID": "f62c686a34c9f4d70a47b869576c37dffe5200732e1dd6609b488581634cf5d2",
                "MacAddress": "02:42:0a:00:00:04",
                "IPv4Address": "10.0.0.4/24",
                "IPv6Address": ""
            }
        },
        "Options": {
            "com.docker.network.driver.overlay.vxlanid_list": "4097"
        },
        "Labels": {},
        "Peers": [
            {
                "Name": "moby-e57c567e25e2",
                "IP": "192.168.65.2"
            }
        ]
    }
]
```

### 오버레이 네트워크 사용자 지정하기

오버레이 네트워크에 기본 구성을 사용하고 싶지 않은 경우가 있을 수 있습니다. 구성할 수 있는 옵션의 전체 목록을 보려면 `docker network create --help` 명령을 실행하세요. 다음은 가장 흔히 변경하는 옵션입니다.

#### 서브넷과 게이트웨이 구성하기

기본적으로 네트워크의 서브넷과 게이트웨이는 첫 번째 서비스가 네트워크에 연결될 때 자동으로 구성됩니다. 네트워크를 만들 때 `--subnet`과 `--gateway` 플래그를 사용해 구성할 수 있습니다. 다음 예는 앞의 예를 확장해 서브넷과 게이트웨이를 구성합니다.

```console
$ docker network create \
  --driver overlay \
  --subnet 10.0.9.0/24 \
  --gateway 10.0.9.99 \
  my-network
```

##### 사용자 지정 기본 주소 풀 사용하기

Swarm 네트워크의 서브넷 할당을 사용자 지정하려면 `swarm init` 중에 [선택적으로 구성](swarm-mode.md)할 수 있습니다.

예를 들어 Swarm을 초기화할 때 다음 명령을 사용합니다.

```console
$ docker swarm init --default-addr-pool 10.20.0.0/16 --default-addr-pool-mask-length 26
```

사용자가 `--subnet` 명령줄 옵션을 사용하지 않고 네트워크를 만들 때마다, 풀에서 사용할 수 있는 다음 서브넷부터 순차적으로 이 네트워크의 서브넷이 할당됩니다. 지정된 네트워크가 이미 할당되어 있으면 그 네트워크는 Swarm에 사용되지 않습니다.

연속되지 않은 주소 공간이 필요하면 여러 풀을 구성할 수 있습니다. 그러나 특정 풀에서 할당하는 것은 지원되지 않습니다. 네트워크 서브넷은 IP 풀 공간에서 순차적으로 할당되며, 삭제된 네트워크에서 할당 해제되면 서브넷이 재사용됩니다.

기본 마스크 길이를 구성할 수 있으며 모든 네트워크에 동일하게 적용됩니다. 기본값은 `/24`입니다. 기본 서브넷 마스크 길이를 변경하려면 `--default-addr-pool-mask-length` 명령줄 옵션을 사용합니다.

!!! note "Note"

    기본 주소 풀은 `swarm init`에서만 구성할 수 있으며 클러스터를 만든 후에는 변경할 수 없습니다.

##### 오버레이 네트워크 크기 제한

Docker는 `/24` 블록으로 오버레이 네트워크를 만드는 것을 권장합니다. `/24` 오버레이 네트워크 블록은 네트워크를 IP 주소 256개로 제한합니다.

이 권장 사항은 [Swarm 모드의 제한](https://github.com/moby/moby/issues/30820)에 대응하기 위한 것입니다. IP 주소가 256개보다 많이 필요하더라도 IP 블록 크기를 늘리지 마세요. 외부 로드 밸런서와 함께 `dnsrr` 엔드포인트 모드를 사용하거나 더 작은 오버레이 네트워크를 여러 개 사용할 수 있습니다. 여러 엔드포인트 모드에 대한 자세한 내용은 [서비스 검색 구성하기](#configure-service-discovery)를 참고하세요.

#### DSR(direct server return) 사용하기

DSR(Direct server return)은 IPVS가 대상 MAC 주소를 변경해 패킷을 라우팅하도록 동-서(east-west) 오버레이 부하 분산을 변경합니다. 소스 IP와 대상 가상 IP(VIP)는 바뀌지 않습니다.

DSR을 사용하는 오버레이 네트워크를 만듭니다.

```console
$ docker network create \
  --driver overlay \
  --opt dsr \
  dsr-net
```

!!! note "Note"

    DSR은 Linux 노드의 서비스 간 트래픽에만 지원됩니다. 인그레스 라우팅 메시는 DSR을 사용하지 않습니다.

#### 애플리케이션 데이터 암호화 구성하기 {#encryption}

Swarm과 관련된 관리 및 제어 플레인 데이터는 항상 암호화됩니다. 암호화 메커니즘에 대한 자세한 내용은 [Docker Swarm 모드 오버레이 네트워크 보안 모델](../network/drivers/overlay.md)을 참고하세요.

Swarm 노드 사이의 애플리케이션 데이터는 기본적으로 암호화되지 않습니다. 주어진 오버레이 네트워크에서 이 트래픽을 암호화하려면 `docker network create`에 `--opt encrypted` 플래그를 사용합니다. 이 플래그는 vxlan 수준에서 IPSEC 암호화를 활성화합니다. 이 암호화로 인한 성능 저하는 무시할 수 없는 수준이므로 프로덕션에서 사용하기 전에 이 옵션을 테스트해야 합니다.

!!! note "Note"

    암호화를 활성화하려면 [자동으로 만들어진 인그레스를 사용자 지정](#customize-ingress)해야 합니다. 암호화는 네트워크 수준 옵션이므로 기본적으로 모든 인그레스 트래픽은 암호화되지 않습니다.

## 오버레이 네트워크에 서비스 연결하기

서비스를 기존 오버레이 네트워크에 연결하려면 `docker service create`에 `--network` 플래그를 전달하거나 `docker service update`에 `--network-add` 플래그를 전달합니다.

```console
$ docker service create \
  --replicas 3 \
  --name my-web \
  --network my-network \
  nginx
```

오버레이 네트워크에 연결된 서비스 컨테이너는 그 네트워크를 통해 서로 통신할 수 있습니다.

서비스가 연결된 네트워크를 보려면 `docker service ls`를 사용해 서비스 이름을 찾은 다음 `docker service ps <service-name>`을 사용해 네트워크를 나열합니다. 또는 네트워크에 어떤 서비스의 컨테이너가 연결되어 있는지 보려면 `docker network inspect <network-name>`을 사용합니다. Swarm에 참가해 있고 `running` 상태인 모든 Swarm 노드에서 이 명령을 실행할 수 있습니다.

### 서비스 검색 구성하기

서비스 검색은 서비스에 참여하는 노드 수나 노드의 IP 주소, 포트를 클라이언트가 알 필요 없이, 서비스의 외부 클라이언트가 보낸 요청을 개별 Swarm 노드로 라우팅하기 위해 Docker가 사용하는 메커니즘입니다. 같은 네트워크에 있는 서비스 간에 사용하는 포트는 게시할 필요가 없습니다. 예를 들어 데이터를 MySQL 서비스에 저장하는 WordPress 서비스가 있고 두 서비스가 같은 오버레이 네트워크에 연결되어 있다면, 클라이언트에 MySQL 포트를 게시할 필요 없이 WordPress HTTP 포트만 게시하면 됩니다.

서비스 검색은 두 가지 방식으로 동작할 수 있습니다. 하나는 내장 DNS와 가상 IP(VIP)를 사용하는 레이어 3 및 4의 내부 연결 기반 부하 분산이고, 다른 하나는 DNS 라운드 로빈(DNSRR)을 사용하는 레이어 7의 외부 사용자 지정 요청 기반 부하 분산입니다. 이는 서비스별로 구성할 수 있습니다.

- 기본적으로 서비스를 네트워크에 연결하고 그 서비스가 포트를 하나 이상 게시하면, Docker는 서비스에 가상 IP(VIP)를 할당합니다. 이는 클라이언트가 서비스에 도달하기 위한 "프런트엔드"입니다. Docker는 서비스에 있는 모든 워커 노드의 목록을 유지하고 클라이언트와 노드 중 하나 사이에서 요청을 라우팅합니다. 클라이언트의 각 요청은 서로 다른 노드로 라우팅될 수 있습니다.

- DNS 라운드 로빈(DNSRR) 서비스 검색을 사용하도록 서비스를 구성하면 단일 가상 IP가 없습니다. 대신 Docker는 서비스 이름에 대한 DNS 쿼리가 IP 주소 목록을 반환하도록 서비스의 DNS 항목을 설정하고, 클라이언트는 그중 하나에 직접 연결합니다.

    DNS 라운드 로빈은 HAProxy 같은 자체 로드 밸런서를 사용하려는 경우에 유용합니다. DNSRR을 사용하도록 서비스를 구성하려면 새 서비스를 만들거나 기존 서비스를 업데이트할 때 `--endpoint-mode dnsrr` 플래그를 사용합니다.

### 컨테이너 검색

대부분의 상황에서는 서비스 이름으로 연결합니다. Docker는 서비스를 뒷받침하는 실행 중인 모든 태스크("컨테이너") 사이에 요청을 분산합니다. 서비스를 뒷받침하는 모든 개별 태스크의 IP 주소를 직접 확인하려면 `tasks.<service-name>`에 대해 DNS 조회를 수행합니다. Docker는 실행 중인 복제본마다 하나씩, 해당 서비스의 모든 태스크 IP 주소 목록을 반환합니다.

## 인그레스 네트워크 사용자 지정하기 {#customize-ingress}

대부분의 사용자는 `ingress` 네트워크를 구성할 필요가 없지만, Docker에서는 그렇게 할 수 있습니다. 이는 자동으로 선택된 서브넷이 네트워크에 이미 있는 서브넷과 충돌하거나, MTU 같은 다른 저수준 네트워크 설정을 사용자 지정해야 하거나, [암호화를 활성화](#encryption)하려는 경우에 유용할 수 있습니다.

`ingress` 네트워크를 사용자 지정하려면 네트워크를 제거하고 다시 만들어야 합니다. 이 작업은 일반적으로 Swarm에서 서비스를 만들기 전에 수행합니다. 포트를 게시하는 기존 서비스가 있다면 `ingress` 네트워크를 제거하기 전에 그 서비스를 제거해야 합니다.

`ingress` 네트워크가 없는 동안에도 포트를 게시하지 않는 기존 서비스는 계속 동작하지만 부하 분산은 되지 않습니다. 이는 80번 포트를 게시하는 WordPress 서비스처럼 포트를 게시하는 서비스에 영향을 줍니다.

1. `docker network inspect ingress`를 사용해 `ingress` 네트워크를 검사하고, 컨테이너가 이 네트워크에 연결된 서비스를 모두 제거합니다. 이는 80번 포트를 게시하는 WordPress 서비스처럼 포트를 게시하는 서비스입니다. 이런 서비스를 모두 중지하지 않으면 다음 단계가 실패합니다.

2. 기존 `ingress` 네트워크를 제거합니다.

    ```console
    $ docker network rm ingress

    WARNING! Before removing the routing-mesh network, make sure all the nodes
    in your swarm run the same docker engine version. Otherwise, removal may not
    be effective and functionality of newly created ingress networks will be
    impaired.
    Are you sure you want to continue? [y/N]
    ```

3. `--ingress` 플래그와 설정하려는 사용자 지정 옵션을 사용해 새 오버레이 네트워크를 만듭니다. 이 예에서는 MTU를 1200으로, 서브넷을 `10.11.0.0/16`으로, 게이트웨이를 `10.11.0.2`로 설정합니다.

    ```console
    $ docker network create \
      --driver overlay \
      --ingress \
      --subnet=10.11.0.0/16 \
      --gateway=10.11.0.2 \
      --opt com.docker.network.driver.mtu=1200 \
      my-ingress
    ```

    !!! note "Note"

        `ingress` 네트워크의 이름을 `ingress`가 아닌 다른 이름으로 지정할 수 있지만 하나만 둘 수 있습니다. 두 번째 네트워크를 만들려고 하면 실패합니다.

4. 첫 번째 단계에서 중지한 서비스를 다시 시작합니다.

## docker_gwbridge 사용자 지정하기

`docker_gwbridge`는 오버레이 네트워크(`ingress` 네트워크 포함)를 개별 Docker 데몬의 물리 네트워크에 연결하는 가상 브리지입니다. Swarm을 초기화하거나 Docker 호스트를 Swarm에 참가시킬 때 Docker가 자동으로 만들지만, Docker 장치는 아닙니다. 이 브리지는 Docker 호스트의 커널에 존재합니다. 설정을 사용자 지정해야 한다면 Docker 호스트를 Swarm에 참가시키기 전에 하거나, 호스트를 Swarm에서 일시적으로 제거한 다음에 해야 합니다.

기존 브리지를 삭제하려면 운영 체제에 `brctl` 애플리케이션이 설치되어 있어야 합니다. 패키지 이름은 `bridge-utils`입니다.

1. Docker를 중지합니다.

2. `brctl show docker_gwbridge` 명령을 사용해 `docker_gwbridge`라는 브리지 장치가 있는지 확인합니다. 있으면 `brctl delbr docker_gwbridge`를 사용해 제거합니다.

3. Docker를 시작합니다. Swarm에 참가하거나 Swarm을 초기화하지 마세요.

4. 사용자 지정 설정으로 `docker_gwbridge` 브리지를 만들거나 다시 만듭니다. 이 예에서는 `10.11.0.0/16` 서브넷을 사용합니다. 사용자 지정할 수 있는 옵션의 전체 목록은 [브리지 드라이버 옵션](https://docs.docker.com/reference/cli/docker/network/create/#bridge-driver-options)을 참고하세요.

    ```console
    $ docker network create \
    --subnet 10.11.0.0/16 \
    --opt com.docker.network.bridge.name=docker_gwbridge \
    --opt com.docker.network.bridge.enable_icc=false \
    --opt com.docker.network.bridge.enable_ip_masquerade=true \
    docker_gwbridge
    ```

5. Swarm을 초기화하거나 Swarm에 참가합니다.

## 제어 트래픽과 데이터 트래픽에 별도 인터페이스 사용하기

기본적으로 Swarm 자체를 유지하기 위한 제어 및 관리 트래픽과 서비스 컨테이너를 오가는 데이터 트래픽을 포함한 모든 Swarm 트래픽은 같은 인터페이스를 통해 전송됩니다.

Swarm을 초기화하거나 Swarm에 참가할 때 `--data-path-addr` 플래그를 전달해 이 트래픽을 분리할 수 있습니다. 인터페이스가 여러 개 있으면 `--advertise-addr`을 명시적으로 지정해야 하며, `--data-path-addr`을 지정하지 않으면 기본값은 `--advertise-addr`입니다. Swarm 참가, 나가기, 관리에 관한 트래픽은 `--advertise-addr` 인터페이스를 통해 전송되고, 서비스의 컨테이너 사이의 트래픽은 `--data-path-addr` 인터페이스를 통해 전송됩니다. 이 플래그에는 IP 주소나 `eth0` 같은 네트워크 장치 이름을 사용할 수 있습니다.

이 예는 별도의 `--data-path-addr`로 Swarm을 초기화합니다. Docker 호스트에 서로 다른 네트워크 인터페이스 두 개가 있다고 가정합니다. 10.0.0.1은 제어 및 관리 트래픽에, 192.168.0.1은 서비스와 관련된 트래픽에 사용해야 합니다.

```console
$ docker swarm init --advertise-addr 10.0.0.1 --data-path-addr 192.168.0.1
```

이 예는 호스트 `192.168.99.100:2377`이 관리하는 Swarm에 참가하고 `--advertise-addr` 플래그를 `eth0`으로, `--data-path-addr` 플래그를 `eth1`로 설정합니다.

```console
$ docker swarm join \
  --token SWMTKN-1-49nj1cmql0jkz5s954yi3oex3nedyz0fb0xx14ie39trti4wxv-8vxv8rssmk743ojnwacrr2d7c \
  --advertise-addr eth0 \
  --data-path-addr eth1 \
  192.168.99.100:2377
```

## 오버레이 네트워크에서 포트 게시하기

같은 오버레이 네트워크에 연결된 Swarm 서비스는 사실상 모든 포트를 서로 노출합니다. 서비스 외부에서 포트에 접근하려면 `docker service create`나 `docker service update`에서 `-p` 또는 `--publish` 플래그를 사용해 그 포트를 *게시*해야 합니다. 쌍점으로 구분하는 레거시 구문과 쉼표로 구분된 값을 사용하는 새 구문이 모두 지원됩니다. 더 긴 구문은 어느 정도 그 자체로 의미가 드러나므로 더 권장됩니다.

<table>
<thead>
<tr>
<th>플래그 값</th>
<th>설명</th>
</tr>
</thead>
<tr>
<td><tt>-p 8080:80</tt> 또는<br /><tt>-p published=8080,target=80</tt></td>
<td>서비스의 TCP 80번 포트를 라우팅 메시의 8080번 포트에 매핑합니다.</td>
</tr>
<tr>
<td><tt>-p 8080:80/udp</tt> 또는<br /><tt>-p published=8080,target=80,protocol=udp</tt></td>
<td>서비스의 UDP 80번 포트를 라우팅 메시의 8080번 포트에 매핑합니다.</td>
</tr>
<tr>
<td><tt>-p 8080:80/tcp -p 8080:80/udp</tt> 또는 <br /><tt>-p published=8080,target=80,protocol=tcp -p published=8080,target=80,protocol=udp</tt></td>
<td>서비스의 TCP 80번 포트를 라우팅 메시의 TCP 8080번 포트에 매핑하고, 서비스의 UDP 80번 포트를 라우팅 메시의 UDP 8080번 포트에 매핑합니다.</td>
</tr>
</table>

## 더 알아보기

* [Swarm에 서비스 배포하기](services.md)
* [Swarm 관리 가이드](admin_guide.md)
* [Swarm 모드 튜토리얼](swarm-tutorial/index.md)
* [네트워킹 개요](../network/index.md)
* [Docker CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/)
