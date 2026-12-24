<!-- 원문: https://docs.docker.com/engine/network/drivers/ipvlan/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# IPvlan 네트워크 드라이버

IPvlan 드라이버는 사용자가 IPv4와 IPv6 주소 지정을 모두 완전히 제어할 수 있게 합니다. VLAN 드라이버는 이를 기반으로, 언더레이 네트워크 통합에 관심이 있는 사용자를 위해 운영자가 레이어 2 VLAN 태깅은 물론 IPvlan L3 라우팅까지 완전히 제어할 수 있게 합니다. 물리적 제약을 추상화하는 오버레이 배포는 [다중 호스트 오버레이](overlay.md) 드라이버를 참고하세요.

IPvlan은 가벼운 컨테이너 네트워킹을 제공하는 네트워크 가상화 기법입니다. Linux 구현은 매우 가볍습니다. 격리를 위해 전통적인 Linux 브리지를 사용하는 대신, Linux 이더넷 인터페이스나 하위 인터페이스와 연결해 네트워크 간 분리와 물리 네트워크에 대한 연결을 적용하기 때문입니다.

IPvlan은 여러 고유한 기능을 제공하며 다양한 모드를 통해 더 혁신할 여지도 많습니다. 이 접근 방식의 두 가지 큰 장점은 Linux 브리지를 우회해 얻는 긍정적인 성능 효과와 움직이는 부분이 적어 단순하다는 점입니다. 전통적으로 Docker 호스트 NIC와 컨테이너 인터페이스 사이에 있던 브리지를 제거하면, Docker 호스트 인터페이스에 직접 연결된 컨테이너 인터페이스로만 이루어진 단순한 설정이 남습니다. 이런 시나리오에서는 포트 매핑이 필요 없으므로 외부를 향하는 서비스에서 쉽게 접근할 수 있습니다.

## 옵션

다음 표는 `ipvlan` 드라이버를 사용해 네트워크를 만들 때 `--opt`에 전달할 수 있는 드라이버별 옵션을 설명합니다.

| 옵션          | 기본값   | 설명                                                                  |
| ------------- | -------- | --------------------------------------------------------------------- |
| `ipvlan_mode` | `l2`     | IPvlan 동작 모드를 설정합니다. `l2`, `l3`, `l3s` 중 하나일 수 있습니다. |
| `ipvlan_flag` | `bridge` | IPvlan 모드 플래그를 설정합니다. `bridge`, `private`, `vepa` 중 하나일 수 있습니다. |
| `parent`      |          | 사용할 부모 인터페이스를 지정합니다.                                  |

## 예제

### 사전 요구 사항

- 이 페이지의 예는 모두 단일 호스트 예입니다.
- 모든 예는 Docker를 실행하는 단일 호스트에서 수행할 수 있습니다. `eth0.10` 같은 하위 인터페이스를 사용하는 예는 `eth0`이나 Docker 호스트의 다른 유효한 부모 인터페이스로 바꿀 수 있습니다. `.`이 있는 하위 인터페이스는 즉석에서 만들어집니다. `docker network create`에서 `-o parent` 인터페이스를 아예 생략할 수도 있으며, 이 경우 드라이버가 로컬 호스트 연결을 활성화하는 `dummy` 인터페이스를 만들어 예를 수행할 수 있게 합니다.
- 커널 요구 사항은 다음과 같습니다.

    - IPvlan Linux 커널 v4.2 이상(이전 커널에 대한 지원도 있지만 버그가 있습니다). 현재 커널 버전을 확인하려면 `uname -r`을 사용합니다.

### IPvlan L2 모드 사용 예

IPvlan `L2` 모드 토폴로지의 예는 다음 이미지에 나와 있습니다. 드라이버는 `-d driver_name` 옵션으로 지정합니다. 이 경우에는 `-d ipvlan`입니다.

![간단한 IPvlan L2 모드 예](../../../../../docker/engine/network/drivers/images/ipvlan_l2_simple.png.webp)

다음 예의 부모 인터페이스 `-o parent=eth0`은 다음과 같이 구성되어 있습니다.

```console
$ ip addr show eth0
3: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc pfifo_fast state UP group default qlen 1000
    inet 192.168.1.250/24 brd 192.168.1.255 scope global eth0
```

`docker network create`의 `--subnet`으로 호스트 인터페이스의 네트워크를 사용합니다. 컨테이너는 `-o parent=` 옵션으로 설정한 호스트 인터페이스와 같은 네트워크에 연결됩니다.

IPvlan 네트워크를 만들고 이 네트워크에 연결되는 컨테이너를 실행합니다.

```console
# IPvlan  (-o ipvlan_mode= Defaults to L2 mode if not specified)
$ docker network create -d ipvlan \
    --subnet=192.168.1.0/24 \
    --gateway=192.168.1.1 \
    -o ipvlan_mode=l2 \
    -o parent=eth0 db_net

# Start a container on the db_net network
$ docker run --net=db_net -it --rm alpine /bin/sh

# NOTE: the containers can NOT ping the underlying host interfaces as
# they are intentionally filtered by Linux for additional isolation.
```

IPvlan의 기본 모드는 `l2`입니다. `-o ipvlan_mode=`를 지정하지 않으면 기본 모드가 사용됩니다. 마찬가지로 `--gateway`를 비워 두면 네트워크에서 사용할 수 있는 첫 번째 주소가 게이트웨이로 설정됩니다. 예를 들어 네트워크를 만들 때 제공한 서브넷이 `--subnet=192.168.1.0/24`이면 컨테이너가 받는 게이트웨이는 `192.168.1.1`입니다.

이 모드가 다른 호스트와 상호 작용하는 방식을 이해하는 데 도움이 되도록, 다음 그림은 IPvlan L2 모드에 적용되는 두 Docker 호스트 사이의 같은 레이어 2 세그먼트를 보여 줍니다.

![여러 IPvlan 호스트](../../../../../docker/engine/network/drivers/images/macvlan-bridge-ipvlan-l2.webp)

다음은 `--gateway=192.168.1.1`과 `-o ipvlan_mode=l2`의 드라이버 기본값을 사용해 앞서 만든 네트워크 `db_net`과 정확히 같은 네트워크를 만듭니다.

```console
# IPvlan  (-o ipvlan_mode= Defaults to L2 mode if not specified)
$ docker network create -d ipvlan \
    --subnet=192.168.1.0/24 \
    -o parent=eth0 db_net_ipv

# Start a container with an explicit name in daemon mode
$ docker run --net=db_net_ipv --name=ipv1 -itd alpine /bin/sh

# Start a second container and ping using the container name
# to see the docker included name resolution functionality
$ docker run --net=db_net_ipv --name=ipv2 -it --rm alpine /bin/sh
$ ping -c 4 ipv1

# NOTE: the containers can NOT ping the underlying host interfaces as
# they are intentionally filtered by Linux for additional isolation.
```

드라이버는 네트워크의 컨테이너를 그 네트워크 외부의 모든 통신으로부터 완전히 격리하는 `--internal` 플래그도 지원합니다. 네트워크 격리는 네트워크의 부모 인터페이스와 밀접하게 결합되어 있으므로, `docker network create`에서 `-o parent=` 옵션을 생략한 결과는 `--internal` 옵션과 정확히 같습니다. 부모 인터페이스를 지정하지 않거나 `--internal` 플래그를 사용하면 netlink 유형 `dummy` 부모 인터페이스가 사용자를 위해 만들어져 부모 인터페이스로 사용되며, 사실상 네트워크를 완전히 격리합니다.

다음 두 `docker network create` 예는 컨테이너를 연결할 수 있는 동일한 네트워크를 만듭니다.

```console
# Empty '-o parent=' creates an isolated network
$ docker network create -d ipvlan \
    --subnet=192.168.10.0/24 isolated1

# Explicit '--internal' flag is the same:
$ docker network create -d ipvlan \
    --subnet=192.168.11.0/24 --internal isolated2

# Even the '--subnet=' can be left empty and the default
# IPAM subnet of 172.18.0.0/16 will be assigned
$ docker network create -d ipvlan isolated3

$ docker run --net=isolated1 --name=cid1 -it --rm alpine /bin/sh
$ docker run --net=isolated2 --name=cid2 -it --rm alpine /bin/sh
$ docker run --net=isolated3 --name=cid3 -it --rm alpine /bin/sh

# To attach to any use `docker exec` and start a shell
$ docker exec -it cid1 /bin/sh
$ docker exec -it cid2 /bin/sh
$ docker exec -it cid3 /bin/sh
```

### IPvlan 802.1Q 트렁크 L2 모드 사용 예

아키텍처 측면에서 IPvlan L2 모드 트렁킹은 게이트웨이와 L2 경로 격리에 관해서는 Macvlan과 같습니다. 몇 가지 예를 들면 ToR 스위치의 CAM 테이블 압박, 포트당 MAC 하나, 호스트 부모 NIC의 MAC 고갈 등에서 유리할 수 있는 미묘한 차이가 있습니다. 802.1Q 트렁크 시나리오는 동일해 보입니다. 두 모드 모두 태깅 표준을 준수하며, 언더레이 통합과 하드웨어 공급업체 플러그인 통합을 위해 물리 네트워크와 매끄럽게 통합됩니다.

같은 VLAN에 있는 호스트는 일반적으로 같은 서브넷에 있으며, 거의 항상 보안 정책에 따라 함께 그룹화됩니다. 대부분의 시나리오에서 다중 계층 애플리케이션은 서로 다른 서브넷으로 계층화됩니다. 각 프로세스의 보안 프로필에 어떤 형태로든 격리가 필요하기 때문입니다. 예를 들어 프런트엔드 웹 서버와 같은 가상 네트워크에서 신용 카드 처리를 호스팅하면 규정 준수 문제가 될 뿐 아니라, 계층화된 심층 방어 아키텍처라는 오랜 모범 사례를 우회하게 됩니다. VLAN 또는 오버레이 드라이버를 사용할 때 이에 해당하는 VNI(Virtual Network Identifier)는 테넌트 트래픽을 격리하는 첫 단계입니다.

![Docker VLAN 심층 분석](../../../../../docker/engine/network/drivers/images/vlans-deeper-look.webp)

VLAN으로 태그된 Linux 하위 인터페이스는 이미 존재할 수도 있고, `docker network create`를 호출할 때 만들어질 수도 있습니다. `docker network rm`은 하위 인터페이스를 삭제합니다. `eth0` 같은 부모 인터페이스는 삭제되지 않으며, netlink 부모 인덱스가 0보다 큰 하위 인터페이스만 삭제됩니다.

드라이버가 VLAN 하위 인터페이스를 추가하거나 삭제하려면 형식이 `interface_name.vlan_tag`여야 합니다. 지정하는 부모에 다른 하위 인터페이스 이름을 사용할 수도 있지만, `docker network rm`을 호출할 때 링크가 자동으로 삭제되지 않습니다.

기존 부모 VLAN 하위 인터페이스를 사용하거나 Docker가 관리하게 할 수 있으므로, 사용자는 Linux 인터페이스와 네트워킹을 직접 완전히 관리하거나 Docker가 VLAN 부모 하위 인터페이스(netlink `ip link`)를 만들고 삭제하게 하여 수고를 들이지 않을 수 있습니다.

예를 들어 VLAN ID `10`으로 태그된 `eth0`의 하위 인터페이스를 나타내려면 `eth0.10`을 사용합니다. 이에 해당하는 `ip link` 명령은 `ip link add link eth0 name eth0.10 type vlan id 10`입니다.

이 예는 VLAN 태그가 지정된 네트워크를 만든 다음 컨테이너 두 개를 시작해 컨테이너 사이의 연결을 테스트합니다. 두 네트워크 사이를 라우팅하는 라우터가 없으면 서로 다른 VLAN은 서로 ping할 수 없습니다. 컨테이너 네임스페이스를 기본 호스트로부터 격리하기 위해 IPvlan의 설계상 기본 네임스페이스에는 도달할 수 없습니다.

#### VLAN ID 20

Docker 호스트가 태그하고 격리하는 첫 번째 네트워크에서 `eth0.20`은 `-o parent=eth0.20`으로 지정한, VLAN ID `20`으로 태그된 부모 인터페이스입니다. 다른 이름 형식을 사용할 수도 있지만, `ip link`나 Linux 구성 파일을 사용해 링크를 수동으로 추가하고 삭제해야 합니다. `-o parent`가 존재하고 Linux netlink를 준수하기만 하면 무엇이든 사용할 수 있습니다.

```console
# now add networks and hosts as you would normally by attaching to the master (sub)interface that is tagged
$ docker network create -d ipvlan \
    --subnet=192.168.20.0/24 \
    --gateway=192.168.20.1 \
    -o parent=eth0.20 ipvlan20

# in two separate terminals, start a Docker container and the containers can now ping one another.
$ docker run --net=ipvlan20 -it --name ivlan_test1 --rm alpine /bin/sh
$ docker run --net=ipvlan20 -it --name ivlan_test2 --rm alpine /bin/sh
```

#### VLAN ID 30

Docker 호스트가 태그하고 격리하는 두 번째 네트워크에서 `eth0.30`은 `-o parent=eth0.30`으로 지정한, VLAN ID `30`으로 태그된 부모 인터페이스입니다. `ipvlan_mode=`의 기본값은 l2 모드인 `ipvlan_mode=l2`입니다. 다음 예처럼 명시적으로 설정해도 결과는 같습니다.

```console
# now add networks and hosts as you would normally by attaching to the master (sub)interface that is tagged.
$ docker network create -d ipvlan \
    --subnet=192.168.30.0/24 \
    --gateway=192.168.30.1 \
    -o parent=eth0.30 \
    -o ipvlan_mode=l2 ipvlan30

# in two separate terminals, start a Docker container and the containers can now ping one another.
$ docker run --net=ipvlan30 -it --name ivlan_test3 --rm alpine /bin/sh
$ docker run --net=ipvlan30 -it --name ivlan_test4 --rm alpine /bin/sh
```

게이트웨이는 컨테이너 안에서 기본 게이트웨이로 설정됩니다. 이 게이트웨이는 일반적으로 네트워크의 외부 라우터입니다.

```console
$$ ip route
  default via 192.168.30.1 dev eth0
  192.168.30.0/24 dev eth0  src 192.168.30.2
```

예: 같은 서브넷에서 컨테이너 두 개를 시작하고 서로 ping하는 다중 서브넷 IPvlan L2 모드. `192.168.114.0/24`가 `192.168.116.0/24`에 도달하려면 L2 모드에서는 외부 라우터가 필요합니다. L3 모드는 공통 `-o parent=`를 공유하는 서브넷 사이를 라우팅할 수 있습니다.

주소 공간이 고갈되면서, L3 VLAN 인터페이스 또는 흔히 "스위치 가상 인터페이스(switched virtual interface, SVI)"라고 부르는 곳에 보조 주소를 하나 더 추가하기 위해 네트워크 라우터에 보조 주소를 두는 일이 흔합니다.

```console
$ docker network create -d ipvlan \
    --subnet=192.168.114.0/24 --subnet=192.168.116.0/24 \
    --gateway=192.168.114.254 --gateway=192.168.116.254 \
    -o parent=eth0.114 \
    -o ipvlan_mode=l2 ipvlan114

$ docker run --net=ipvlan114 --ip=192.168.114.10 -it --rm alpine /bin/sh
$ docker run --net=ipvlan114 --ip=192.168.114.11 -it --rm alpine /bin/sh
```

핵심은 운영자가 물리 네트워크를 가상 네트워크에 매핑해, 운영을 대대적으로 개편하지 않고도 컨테이너를 환경에 통합할 수 있다는 점입니다. NetOps는 802.1Q 트렁크를 Docker 호스트에 넣습니다. 이 가상 링크가 네트워크를 만들 때 전달하는 `-o parent=`가 됩니다. 태그되지 않은(비VLAN) 링크의 경우 `-o parent=eth0`처럼 간단하며, VLAN ID가 있는 802.1Q 트렁크의 경우 각 네트워크가 네트워크의 해당 VLAN/서브넷에 매핑됩니다.

예를 들어 NetOps는 이더넷 링크를 통해 Docker 호스트 서버로 전달되는 VLAN의 VLAN ID와 관련 서브넷을 제공합니다. Docker 네트워크를 프로비저닝할 때 이 값을 `docker network create` 명령에 넣습니다. 이는 Docker Engine이 시작될 때마다 적용되는 영구 구성이므로 흔히 복잡한 구성 파일을 관리할 필요가 줄어듭니다. 네트워크 인터페이스를 미리 만들어 수동으로 관리할 수도 있으며, Docker 네트워킹은 이런 인터페이스를 절대 수정하지 않고 부모 인터페이스로 사용합니다. NetOps를 Docker 네트워크 명령에 매핑하는 예는 다음과 같습니다.

- VLAN: 10, 서브넷: 172.16.80.0/24, 게이트웨이: 172.16.80.1

    - `--subnet=172.16.80.0/24 --gateway=172.16.80.1 -o parent=eth0.10`

- VLAN: 20, IP 서브넷: 172.16.50.0/22, 게이트웨이: 172.16.50.1

    - `--subnet=172.16.50.0/22 --gateway=172.16.50.1 -o parent=eth0.20`

- VLAN: 30, 서브넷: 10.1.100.0/16, 게이트웨이: 10.1.100.1

    - `--subnet=10.1.100.0/16 --gateway=10.1.100.1 -o parent=eth0.30`

### IPvlan L3 모드 예

IPvlan에서는 각 엔드포인트에 경로를 배포해야 합니다. 드라이버는 IPvlan L3 모드 포트를 만들고 컨테이너를 인터페이스에 연결하기만 합니다. 클러스터 전체에 경로를 배포하는 것은 이 단일 호스트 범위 드라이버의 초기 구현 범위를 벗어납니다. L3 모드에서 Docker 호스트는 컨테이너에서 새 네트워크를 시작하는 라우터와 매우 비슷합니다. 이 네트워크는 경로를 배포하지 않으면 업스트림 네트워크가 알지 못하는 네트워크에 있습니다. IPvlan L3이 컨테이너 네트워킹에 어떻게 들어맞는지 궁금하다면 다음 예를 참고하세요.

![Docker IPvlan L2 모드](../../../../../docker/engine/network/drivers/images/ipvlan-l3.webp)

IPvlan L3 모드는 모든 브로드캐스트와 멀티캐스트 트래픽을 폐기합니다. 이 이유만으로도 IPvlan L3 모드는 대규모 확장과 예측 가능한 네트워크 통합을 원하는 사용자에게 가장 좋은 후보입니다. 브리징이 관여하지 않으므로 예측 가능하고, 그 결과 가동 시간이 늘어납니다. 브리징 루프는 장애 도메인의 크기에 따라 원인을 찾기 어려울 수 있는 대규모 중단의 원인이 되어 왔습니다. 이는 토폴로지 루프를 찾아 차단하기 위해 브로드캐스트 도메인(VLAN) 전체로 플러딩되는 BPDU(Bridge Port Data Units)의 연쇄적 특성 때문입니다. 브리징 도메인을 제거하거나 적어도 한 쌍의 ToR(top of rack switches)로 격리해 두면 문제를 해결하기 어려운 브리징 불안정성을 줄일 수 있습니다. IPvlan L2 모드는 루프 없는 논블로킹 패브릭을 제공할 수 있는 한 쌍의 ToR로만 트렁킹된 격리 VLAN에 적합합니다. 그다음 단계는 IPvlan L3 모드로 에지에서 라우팅하는 것이며, 이렇게 하면 장애 도메인이 로컬 호스트로만 줄어듭니다.

- L3 모드는 IPvlan 부모 인터페이스를 가리키는 netlink 경로가 기본 네임스페이스에 있어야 하므로 기본 네임스페이스와 별도의 서브넷에 있어야 합니다.
- 이 예에서 사용하는 부모 인터페이스는 `eth0`이며 서브넷 `192.168.1.0/24`에 있습니다. `docker network`가 `eth0`과 같은 서브넷에 있지 않다는 점에 주목하세요.
- IPvlan l2 모드와 달리, 서로 다른 서브넷/네트워크는 같은 부모 인터페이스 `-o parent=`를 공유하는 한 서로 ping할 수 있습니다.

```console
$$ ip a show eth0
3: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc pfifo_fast state UP group default qlen 1000
    link/ether 00:50:56:39:45:2e brd ff:ff:ff:ff:ff:ff
    inet 192.168.1.250/24 brd 192.168.1.255 scope global eth0
```

- 브로드캐스트 트래픽이 허용되지 않으므로 L3 모드 IPvlan 인터페이스에서 전통적인 게이트웨이는 큰 의미가 없습니다. 따라서 컨테이너의 기본 게이트웨이는 컨테이너의 `eth0` 장치를 가리킵니다. 자세한 내용은 아래에서 L3 컨테이너 안의 `ip route` 또는 `ip -6 route` CLI 출력을 참고하세요.

기본 IPvlan 모드가 `l2`이므로 `-o ipvlan_mode=l3` 모드를 명시적으로 지정해야 합니다.

다음 예에서는 부모 인터페이스를 지정하지 않습니다. 네트워크 드라이버는 네트워크 생성을 거부하는 대신 사용자를 위해 dummy 유형 링크를 만들고, 컨테이너가 서로만 통신하도록 격리합니다.

```console
# Create the IPvlan L3 network
$ docker network create -d ipvlan \
    --subnet=192.168.214.0/24 \
    --subnet=10.1.214.0/24 \
    -o ipvlan_mode=l3 ipnet210

# Test 192.168.214.0/24 connectivity
$ docker run --net=ipnet210 --ip=192.168.214.10 -itd alpine /bin/sh
$ docker run --net=ipnet210 --ip=10.1.214.10 -itd alpine /bin/sh

# Test L3 connectivity from 10.1.214.0/24 to 192.168.214.0/24
$ docker run --net=ipnet210 --ip=192.168.214.9 -it --rm alpine ping -c 2 10.1.214.10

# Test L3 connectivity from 192.168.214.0/24 to 10.1.214.0/24
$ docker run --net=ipnet210 --ip=10.1.214.9 -it --rm alpine ping -c 2 192.168.214.10

```

!!! note "Note"

    네트워크를 만들 때 `--gateway=` 옵션이 없다는 점에 주목하세요. `l3` 모드에서는 이 필드를 지정해도 무시됩니다. 컨테이너 안에서 컨테이너 라우팅 테이블을 살펴보세요.

    ```console
    # Inside an L3 mode container
    $$ ip route
     default dev eth0
      192.168.214.0/24 dev eth0  src 192.168.214.10
    ```

원격 Docker 호스트에서 컨테이너를 ping하거나 컨테이너가 원격 호스트를 ping할 수 있으려면, 원격 호스트나 그 사이의 물리 네트워크에 컨테이너의 Docker 호스트 eth 인터페이스의 호스트 IP 주소를 가리키는 경로가 있어야 합니다.

### 이중 스택 IPv4 IPv6 IPvlan L2 모드

- Libnetwork는 IPv4 주소 지정을 완전히 제어할 수 있게 할 뿐만 아니라, IPv6 주소 지정도 완전히 제어할 수 있게 하고 두 주소 체계 사이의 기능 동등성도 제공합니다.

- 다음 예는 IPv6만으로 시작합니다. 같은 VLAN `139`에서 컨테이너 두 개를 시작하고 서로 ping합니다. IPv4 서브넷을 지정하지 않았으므로 기본 IPAM이 기본 IPv4 서브넷을 프로비저닝합니다. 이 서브넷은 업스트림 네트워크가 VLAN `139`에서 명시적으로 라우팅하지 않는 한 격리됩니다.

```console
# Create a v6 network
$ docker network create -d ipvlan \
    --ipv6 --subnet=2001:db8:abc2::/64 --gateway=2001:db8:abc2::22 \
    -o parent=eth0.139 v6ipvlan139

# Start a container on the network
$ docker run --net=v6ipvlan139 -it --rm alpine /bin/sh
```

컨테이너의 eth0 인터페이스와 v6 라우팅 테이블을 확인합니다.

```console
# Inside the IPv6 container
$$ ip a show eth0
75: eth0@if55: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UNKNOWN group default
    link/ether 00:50:56:2b:29:40 brd ff:ff:ff:ff:ff:ff
    inet 172.18.0.2/16 scope global eth0
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc4::250:56ff:fe2b:2940/64 scope link
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc2::1/64 scope link nodad
       valid_lft forever preferred_lft forever

$$ ip -6 route
2001:db8:abc4::/64 dev eth0  proto kernel  metric 256
2001:db8:abc2::/64 dev eth0  proto kernel  metric 256
default via 2001:db8:abc2::22 dev eth0  metric 1024
```

두 번째 컨테이너를 시작하고 첫 번째 컨테이너의 v6 주소를 ping합니다.

```console
# Test L2 connectivity over IPv6
$ docker run --net=v6ipvlan139 -it --rm alpine /bin/sh

# Inside the second IPv6 container
$$ ip a show eth0
75: eth0@if55: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UNKNOWN group default
    link/ether 00:50:56:2b:29:40 brd ff:ff:ff:ff:ff:ff
    inet 172.18.0.3/16 scope global eth0
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc4::250:56ff:fe2b:2940/64 scope link tentative dadfailed
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc2::2/64 scope link nodad
       valid_lft forever preferred_lft forever

$$ ping6 2001:db8:abc2::1
PING 2001:db8:abc2::1 (2001:db8:abc2::1): 56 data bytes
64 bytes from 2001:db8:abc2::1%eth0: icmp_seq=0 ttl=64 time=0.044 ms
64 bytes from 2001:db8:abc2::1%eth0: icmp_seq=1 ttl=64 time=0.058 ms

2 packets transmitted, 2 packets received, 0% packet loss
round-trip min/avg/max/stddev = 0.044/0.051/0.058/0.000 ms
```

다음 예는 예시 VLAN ID `140`으로 이중 스택 IPv4/IPv6 네트워크를 설정합니다.

다음으로, 모두 명시적 게이트웨이가 있는 IPv4 서브넷 두 개와 IPv6 서브넷 하나로 네트워크를 만듭니다.

```console
$ docker network create -d ipvlan \
    --subnet=192.168.140.0/24 --subnet=192.168.142.0/24 \
    --gateway=192.168.140.1 --gateway=192.168.142.1 \
    --subnet=2001:db8:abc9::/64 --gateway=2001:db8:abc9::22 \
    -o parent=eth0.140 \
    -o ipvlan_mode=l2 ipvlan140
```

컨테이너를 시작하고 eth0과 v4 및 v6 라우팅 테이블을 확인합니다.

```console
$ docker run --net=ipvlan140 --ip6=2001:db8:abc2::51 -it --rm alpine /bin/sh

$ ip a show eth0
78: eth0@if77: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UNKNOWN group default
    link/ether 00:50:56:2b:29:40 brd ff:ff:ff:ff:ff:ff
    inet 192.168.140.2/24 scope global eth0
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc4::250:56ff:fe2b:2940/64 scope link
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc9::1/64 scope link nodad
       valid_lft forever preferred_lft forever

$$ ip route
default via 192.168.140.1 dev eth0
192.168.140.0/24 dev eth0  proto kernel  scope link  src 192.168.140.2

$$ ip -6 route
2001:db8:abc4::/64 dev eth0  proto kernel  metric 256
2001:db8:abc9::/64 dev eth0  proto kernel  metric 256
default via 2001:db8:abc9::22 dev eth0  metric 1024
```

특정 `--ip4` 주소로 두 번째 컨테이너를 시작하고 IPv4 패킷을 사용해 첫 번째 호스트를 ping합니다.

```console
$ docker run --net=ipvlan140 --ip=192.168.140.10 -it --rm alpine /bin/sh
```

!!! note "Note"

    IPvlan `L2` 모드에서 같은 부모 인터페이스에 있는 서로 다른 서브넷은 서로 ping할 수 없습니다. 이를 위해서는 보조 서브넷으로 요청을 proxy-arp하는 라우터가 필요합니다. 그러나 IPvlan `L3`은 같은 `-o parent` 부모 링크를 공유하는 한 서로 다른 서브넷 사이에서 유니캐스트 트래픽을 라우팅합니다.

### 라우터가 할당한 IPv6 주소 사용하기

앞의 예에서는 Docker의 IPAM이 관리하는 서브넷에서 IPv6 주소를 할당합니다. 대신 `ipvlan` 네트워크에서는 SLAAC(stateless address autoconfiguration)를 사용해 컨테이너가 부모 네트워크의 라우터에서 직접 IPv6 주소를 받게 할 수 있습니다.

`ipvlan` 네트워크에 IPv6 서브넷이 없으면 Docker는 컨테이너 인터페이스에서 IPv6을 비활성화하므로, SLAAC가 의존하는 라우터 알림(router advertisement)을 받을 수 없습니다. 인터페이스에서 IPv6을 다시 활성화하려면 컨테이너를 네트워크에 연결할 때 `disable_ipv6` sysctl을 `0`으로 설정합니다.

```console
$ docker network connect \
    --driver-opt="com.docker.network.endpoint.sysctls=net.ipv6.conf.IFNAME.disable_ipv6=0" \
    my-ipvlan-net my-container
```

sysctl 이름에는 리터럴 문자열 `IFNAME`을 사용합니다. Docker가 이를 이 네트워크에 있는 컨테이너 인터페이스의 이름으로 바꿉니다. `disable_ipv6`는 인터페이스별 sysctl이므로 `docker run --sysctl`이 아니라 `endpoint.sysctls` 드라이버 옵션으로 설정해야 합니다. 자세한 내용은 [`docker network connect`](https://docs.docker.com/reference/cli/docker/network/connect/#sysctl)를 참고하세요.

### 이중 스택 IPv4 IPv6 IPvlan L3 모드

예: IPvlan L3 모드 이중 스택 IPv4/IPv6, 802.1Q VLAN 태그 118을 사용하는 다중 서브넷

모든 예와 마찬가지로 태그된 VLAN 인터페이스를 반드시 사용할 필요는 없습니다. 하위 인터페이스는 `eth0`, `eth1`, `bond0` 또는 `lo` 루프백을 제외한 호스트의 다른 유효한 인터페이스로 바꿀 수 있습니다.

가장 큰 차이는 L3 모드가 다음 홉이 있는 기본 경로를 만들지 않고 `dev eth`만 가리키는 기본 경로를 설정한다는 점입니다. 설계상 Linux가 ARP/브로드캐스트/멀티캐스트를 모두 필터링하기 때문입니다. 부모 인터페이스는 본질적으로 라우터 역할을 하므로 부모 인터페이스 IP와 서브넷은 컨테이너 네트워크와 달라야 합니다. 이는 브로드캐스트와 멀티캐스트 패킷을 전달하기 위해 같은 서브넷(브로드캐스트 도메인)에 있어야 하는 브리지 및 L2 모드와 반대입니다.

```console
# Create an IPv6+IPv4 Dual Stack IPvlan L3 network
# Gateways for both v4 and v6 are set to a dev e.g. 'default dev eth0'
$ docker network create -d ipvlan \
    --subnet=192.168.110.0/24 \
    --subnet=192.168.112.0/24 \
    --ipv6 --subnet=2001:db8:abc6::/64 \
    -o parent=eth0 \
    -o ipvlan_mode=l3 ipnet110


# Start a few of containers on the network (ipnet110)
# in separate terminals and check connectivity
$ docker run --net=ipnet110 -it --rm alpine /bin/sh
# Start a second container specifying the v6 address
$ docker run --net=ipnet110 --ip6=2001:db8:abc6::10 -it --rm alpine /bin/sh
# Start a third specifying the IPv4 address
$ docker run --net=ipnet110 --ip=192.168.112.30 -it --rm alpine /bin/sh
# Start a 4th specifying both the IPv4 and IPv6 addresses
$ docker run --net=ipnet110 --ip6=2001:db8:abc6::50 --ip=192.168.112.50 -it --rm alpine /bin/sh
```

인터페이스와 라우팅 테이블의 출력은 다음과 같습니다.

```console
$$ ip a show eth0
63: eth0@if59: <BROADCAST,MULTICAST,NOARP,UP,LOWER_UP> mtu 1500 qdisc noqueue state UNKNOWN group default
    link/ether 00:50:56:2b:29:40 brd ff:ff:ff:ff:ff:ff
    inet 192.168.112.2/24 scope global eth0
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc4::250:56ff:fe2b:2940/64 scope link
       valid_lft forever preferred_lft forever
    inet6 2001:db8:abc6::10/64 scope link nodad
       valid_lft forever preferred_lft forever

# Note the default route is the eth device because ARPs are filtered.
$$ ip route
  default dev eth0  scope link
  192.168.112.0/24 dev eth0  proto kernel  scope link  src 192.168.112.2

$$ ip -6 route
2001:db8:abc4::/64 dev eth0  proto kernel  metric 256
2001:db8:abc6::/64 dev eth0  proto kernel  metric 256
default dev eth0  metric 1024
```

!!! note "Note"

    `--ip6=` 주소를 지정할 때 버그가 있을 수 있습니다. 지정된 v6 주소가 있는 컨테이너를 삭제한 다음 같은 v6 주소로 새 컨테이너를 시작하면, 주소가 v6 풀로 제대로 반환되지 않는 것처럼 다음 오류가 발생합니다. 컨테이너를 마운트 해제하지 못하고 죽은 상태로 남게 됩니다.

```console
docker: Error response from daemon: Address already in use.
```

### 802.1Q 링크 수동으로 만들기

#### VLAN ID 40

드라이버가 VLAN 하위 인터페이스를 만들지 않게 하려면 `docker network create`를 실행하기 전에 하위 인터페이스가 존재해야 합니다. 하위 인터페이스 이름이 `interface.vlan_id` 형식이 아니어도, 인터페이스가 존재하고 활성 상태이기만 하면 역시 `-o parent=` 옵션에서 그대로 인정됩니다.

수동으로 만든 링크는 네트워크를 만들 때 존재하기만 하면 어떤 이름이든 사용할 수 있습니다. 수동으로 만든 링크는 `docker network rm`으로 네트워크를 삭제할 때 이름과 관계없이 삭제되지 않습니다.

```console
# create a new sub-interface tied to dot1q vlan 40
$ ip link add link eth0 name eth0.40 type vlan id 40

# enable the new sub-interface
$ ip link set eth0.40 up

# now add networks and hosts as you would normally by attaching to the master (sub)interface that is tagged
$ docker network create -d ipvlan \
    --subnet=192.168.40.0/24 \
    --gateway=192.168.40.1 \
    -o parent=eth0.40 ipvlan40

# in two separate terminals, start a Docker container and the containers can now ping one another.
$ docker run --net=ipvlan40 -it --name ivlan_test5 --rm alpine /bin/sh
$ docker run --net=ipvlan40 -it --name ivlan_test6 --rm alpine /bin/sh
```

예: 임의의 이름으로 수동으로 만든 VLAN 하위 인터페이스

```console
# create a new sub interface tied to dot1q vlan 40
$ ip link add link eth0 name foo type vlan id 40

# enable the new sub-interface
$ ip link set foo up

# now add networks and hosts as you would normally by attaching to the master (sub)interface that is tagged
$ docker network create -d ipvlan \
    --subnet=192.168.40.0/24 --gateway=192.168.40.1 \
    -o parent=foo ipvlan40

# in two separate terminals, start a Docker container and the containers can now ping one another.
$ docker run --net=ipvlan40 -it --name ivlan_test5 --rm alpine /bin/sh
$ docker run --net=ipvlan40 -it --name ivlan_test6 --rm alpine /bin/sh
```

수동으로 만든 링크는 다음 명령으로 정리할 수 있습니다.

```console
$ ip link del foo
```

모든 Libnetwork 드라이버와 마찬가지로 이 드라이버들은 서로 섞어서 사용할 수 있으며, Docker 사용자에게 최대한의 유연성을 제공하기 위해 서드 파티 생태계 드라이버를 병렬로 실행할 수도 있습니다.
