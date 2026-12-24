<!-- 원문: https://docs.docker.com/engine/network/drivers/macvlan/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Macvlan 네트워크 드라이버

일부 애플리케이션, 특히 레거시 애플리케이션이나 네트워크 트래픽을 모니터링하는 애플리케이션은 물리 네트워크에 직접 연결되기를 기대합니다. 이런 상황에서는 `macvlan` 네트워크 드라이버를 사용해 각 컨테이너의 가상 네트워크 인터페이스에 MAC 주소를 할당해, 물리 네트워크에 직접 연결된 물리 네트워크 인터페이스처럼 보이게 할 수 있습니다. 이 경우 Docker 호스트에서 Macvlan에 사용할 물리 인터페이스와 네트워크의 서브넷 및 게이트웨이를 지정해야 합니다. 서로 다른 물리 네트워크 인터페이스를 사용해 Macvlan 네트워크를 격리할 수도 있습니다.

## 플랫폼 지원과 요구 사항

- macvlan 드라이버는 Linux 호스트에서만 동작합니다. Docker Desktop for Mac 또는 Windows나 Windows의 Docker Engine에서는 지원되지 않습니다.
- 대부분의 클라우드 제공업체는 macvlan 네트워킹을 차단합니다. 네트워킹 장비에 물리적으로 접근해야 할 수 있습니다.
- Linux 커널 버전 3.9 이상이 필요합니다(버전 4.0 이상 권장).
- macvlan 드라이버는 루트리스 모드에서 지원되지 않습니다.

## 고려 사항

- IP 주소 고갈이나, 네트워크에 고유한 MAC 주소가 부적절하게 많을 때 발생하는 "VLAN 확산"으로 인해 의도치 않게 네트워크 성능이 저하될 수 있습니다.

- 네트워킹 장비는 하나의 물리 인터페이스에 여러 MAC 주소를 할당할 수 있는 "무차별 모드"를 처리할 수 있어야 합니다.

- 애플리케이션이 (단일 Docker 호스트에서) 브리지나 (여러 Docker 호스트 간에 통신하기 위해) 오버레이를 사용해 동작할 수 있다면 장기적으로는 이런 솔루션이 더 나을 수 있습니다.

- macvlan 네트워크에 연결된 컨테이너는 호스트와 직접 통신할 수 없으며, 이는 Linux 커널의 제한입니다. 호스트와 컨테이너 간의 통신이 필요하면 컨테이너를 macvlan과 함께 브리지 네트워크에도 연결할 수 있습니다. 호스트에 같은 부모 인터페이스로 macvlan 인터페이스를 만들고 Docker 네트워크의 서브넷에 있는 IP 주소를 할당할 수도 있습니다.

## 옵션

다음 표는 `macvlan` 드라이버를 사용해 네트워크를 만들 때 `--opt`에 전달할 수 있는 드라이버별 옵션을 설명합니다.

| 옵션           | 기본값   | 설명 |
| -------------- | -------- | ---- |
| `macvlan_mode` | `bridge` | Macvlan 모드를 설정합니다. `bridge`, `vepa`, `passthru`, `private` 가운데 하나일 수 있습니다. |
| `parent`       |          | 사용할 부모 인터페이스를 지정합니다. |

## Macvlan 네트워크 만들기

Macvlan 네트워크를 만들 때 브리지 모드나 802.1Q 트렁크 브리지 모드로 만들 수 있습니다.

- 브리지 모드에서 Macvlan 트래픽은 호스트의 물리 장치를 통과합니다.

- 802.1Q 트렁크 브리지 모드에서 트래픽은 Docker가 즉석에서 만드는 802.1Q 하위 인터페이스를 통과합니다. 이를 통해 라우팅과 필터링을 더 세밀한 수준에서 제어할 수 있습니다.

### 브리지 모드

특정 물리 네트워크 인터페이스와 브리지하는 `macvlan` 네트워크를 만들려면 `docker network create` 명령에 `--driver macvlan`을 사용합니다. 또한 Docker 호스트에서 트래픽이 물리적으로 통과할 인터페이스인 `parent`를 지정해야 합니다.

```console
$ docker network create -d macvlan \
  --subnet=172.16.86.0/24 \
  --gateway=172.16.86.1 \
  -o parent=eth0 pub_net
```

특정 IP 주소가 이미 사용 중인 경우처럼 `macvlan` 네트워크에서 IP 주소를 제외해야 한다면 `--aux-addresses`를 사용합니다.

```console
$ docker network create -d macvlan \
  --subnet=192.168.32.0/24 \
  --ip-range=192.168.32.128/25 \
  --gateway=192.168.32.254 \
  --aux-address="my-router=192.168.32.129" \
  -o parent=eth0 macnet32
```

### 802.1Q 트렁크 브리지 모드

`eth0.50`처럼 점이 포함된 `parent` 인터페이스 이름을 지정하면 Docker는 이를 `eth0`의 하위 인터페이스로 해석하고 하위 인터페이스를 자동으로 만듭니다.

```console
$ docker network create -d macvlan \
    --subnet=192.168.50.0/24 \
    --gateway=192.168.50.1 \
    -o parent=eth0.50 macvlan50
```

### Macvlan 대신 IPvlan 사용하기

`-o ipvlan_mode=l2` 옵션으로 만든 `ipvlan` 네트워크는 macvlan 네트워크와 비슷합니다. 주요 차이점은 `ipvlan` 드라이버가 각 컨테이너에 MAC 주소를 할당하지 않고, 레이어 2 네트워크 스택을 ipvlan 네트워크의 장치들이 공유한다는 것입니다. 따라서 컨테이너는 부모 인터페이스의 MAC 주소를 사용합니다.

네트워크에 보이는 MAC 주소가 줄어들고, 호스트의 MAC 주소가 각 컨테이너의 IP 주소와 연결됩니다.

네트워크 유형의 선택은 환경과 요구 사항에 따라 달라집니다. 장단점에 대한 몇 가지 설명은 [Linux 커널 문서](https://docs.kernel.org/networking/ipvlan.html#what-to-choose-macvlan-vs-ipvlan)에 있습니다.

```console
$ docker network create -d ipvlan \
    --subnet=192.168.210.0/24 \
    --gateway=192.168.210.254 \
     -o ipvlan_mode=l2 -o parent=eth0 ipvlan210
```

## IPv6 사용하기

[IPv6를 허용하도록 Docker 데몬을 구성](../../daemon/ipv6.md)했다면 이중 스택 IPv4/IPv6 `macvlan` 네트워크를 사용할 수 있습니다.

```console
$ docker network create -d macvlan \
    --subnet=192.168.216.0/24 --subnet=192.168.218.0/24 \
    --gateway=192.168.216.1 --gateway=192.168.218.1 \
    --subnet=2001:db8:abc8::/64 --gateway=2001:db8:abc8::10 \
     -o parent=eth0.218 \
     -o macvlan_mode=bridge macvlan216
```

### 라우터가 할당한 IPv6 주소 사용하기

앞의 예는 Docker의 IPAM이 관리하는 서브넷에서 IPv6 주소를 할당합니다. `macvlan` 네트워크에서는 대신 상태 비저장 주소 자동 구성(SLAAC)을 사용해 컨테이너가 부모 네트워크의 라우터에서 IPv6 주소를 직접 받게 할 수 있습니다.

`macvlan` 네트워크에 IPv6 서브넷이 없으면 Docker는 컨테이너 인터페이스의 IPv6를 비활성화하므로 SLAAC가 의존하는 라우터 광고를 받아들일 수 없습니다. 인터페이스의 IPv6를 다시 활성화하려면 컨테이너를 네트워크에 연결할 때 `disable_ipv6` sysctl을 `0`으로 설정합니다.

```console
$ docker network connect \
    --driver-opt="com.docker.network.endpoint.sysctls=net.ipv6.conf.IFNAME.disable_ipv6=0" \
    my-macvlan-net my-container
```

sysctl 이름에는 리터럴 문자열 `IFNAME`을 사용합니다. Docker가 이를 이 네트워크에 있는 컨테이너 인터페이스의 이름으로 바꿉니다. `disable_ipv6`는 인터페이스별 sysctl이므로 `docker run --sysctl`이 아니라 `endpoint.sysctls` 드라이버 옵션으로 설정해야 합니다. 자세한 내용은 [`docker network connect`](https://docs.docker.com/reference/cli/docker/network/connect/#sysctl)를 참고하세요.

## 사용 예

이 절에서는 브리지 모드와 802.1Q 트렁크 브리지 모드를 포함해 macvlan 네트워크를 다루는 실습 예를 제공합니다.

!!! note "Note"

    이 예는 이더넷 인터페이스가 `eth0`이라고 가정합니다. 장치의 이름이 다르면 그 이름을 대신 사용하세요.

### 브리지 모드 예

브리지 모드에서 트래픽은 `eth0`을 통해 흐르고 Docker는 MAC 주소를 사용해 컨테이너로 트래픽을 라우팅합니다. 네트워크의 네트워크 장치에는 컨테이너가 네트워크에 물리적으로 연결된 것처럼 보입니다.

1. `my-macvlan-net`이라는 macvlan 네트워크를 만듭니다. `subnet`, `gateway`, `parent` 값을 환경에 맞게 수정합니다.

    ```console
    $ docker network create -d macvlan \
      --subnet=172.16.86.0/24 \
      --gateway=172.16.86.1 \
      -o parent=eth0 \
      my-macvlan-net
    ```

    네트워크가 만들어졌는지 확인합니다.

    ```console
    $ docker network ls
    $ docker network inspect my-macvlan-net
    ```

2. `alpine` 컨테이너를 시작하고 `my-macvlan-net` 네트워크에 연결합니다. `-dit` 플래그는 컨테이너를 백그라운드에서 시작합니다. `--rm` 플래그는 컨테이너가 중지되면 제거합니다.

    ```console
    $ docker run --rm -dit \
      --network my-macvlan-net \
      --name my-macvlan-alpine \
      alpine:latest \
      ash
    ```

3. 컨테이너를 검사하고 `Networks` 섹션 안의 `MacAddress` 키에 주목합니다.

    ```console
    $ docker container inspect my-macvlan-alpine
    ```

    다음과 비슷한 출력을 찾습니다.

    ```json
    "Networks": {
      "my-macvlan-net": {
        "Gateway": "172.16.86.1",
        "IPAddress": "172.16.86.2",
        "IPPrefixLen": 24,
        "MacAddress": "02:42:ac:10:56:02",
        ...
      }
    }
    ```

4. 컨테이너가 자체 네트워크 인터페이스를 어떻게 보는지 확인합니다.

    ```console
    $ docker exec my-macvlan-alpine ip addr show eth0

    9: eth0@tunl0: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500 qdisc noqueue state UP
    link/ether 02:42:ac:10:56:02 brd ff:ff:ff:ff:ff:ff
    inet 172.16.86.2/24 brd 172.16.86.255 scope global eth0
       valid_lft forever preferred_lft forever
    ```

    라우팅 테이블을 확인합니다.

    ```console
    $ docker exec my-macvlan-alpine ip route

    default via 172.16.86.1 dev eth0
    172.16.86.0/24 dev eth0 scope link  src 172.16.86.2
    ```

5. 컨테이너를 중지하고(Docker가 자동으로 제거합니다) 네트워크를 제거합니다.

    ```console
    $ docker container stop my-macvlan-alpine
    $ docker network rm my-macvlan-net
    ```

### 802.1Q 트렁크 브리지 모드 예

802.1Q 트렁크 브리지 모드에서 트래픽은 `eth0`의 하위 인터페이스(`eth0.10`이라고 함)를 통해 흐르고 Docker는 MAC 주소를 사용해 컨테이너로 트래픽을 라우팅합니다. 네트워크의 네트워크 장치에는 컨테이너가 네트워크에 물리적으로 연결된 것처럼 보입니다.

1. `my-8021q-macvlan-net`이라는 macvlan 네트워크를 만듭니다. `subnet`, `gateway`, `parent` 값을 환경에 맞게 수정합니다.

    ```console
    $ docker network create -d macvlan \
      --subnet=172.16.86.0/24 \
      --gateway=172.16.86.1 \
      -o parent=eth0.10 \
      my-8021q-macvlan-net
    ```

    네트워크가 만들어졌고 부모가 `eth0.10`인지 확인합니다. Docker 호스트에서 `ip addr show`를 사용해 `eth0.10` 인터페이스가 있는지 확인할 수 있습니다.

    ```console
    $ docker network ls
    $ docker network inspect my-8021q-macvlan-net
    ```

2. `alpine` 컨테이너를 시작하고 `my-8021q-macvlan-net` 네트워크에 연결합니다.

    ```console
    $ docker run --rm -itd \
      --network my-8021q-macvlan-net \
      --name my-second-macvlan-alpine \
      alpine:latest \
      ash
    ```

3. 컨테이너를 검사하고 `MacAddress` 키에 주목합니다.

    ```console
    $ docker container inspect my-second-macvlan-alpine
    ```

    MAC 주소가 있는 `Networks` 섹션을 찾습니다.

4. 컨테이너가 자체 네트워크 인터페이스를 어떻게 보는지 확인합니다.

    ```console
    $ docker exec my-second-macvlan-alpine ip addr show eth0

    11: eth0@if10: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500 qdisc noqueue state UP
    link/ether 02:42:ac:10:56:02 brd ff:ff:ff:ff:ff:ff
    inet 172.16.86.2/24 brd 172.16.86.255 scope global eth0
       valid_lft forever preferred_lft forever
    ```

    라우팅 테이블을 확인합니다.

    ```console
    $ docker exec my-second-macvlan-alpine ip route

    default via 172.16.86.1 dev eth0
    172.16.86.0/24 dev eth0 scope link  src 172.16.86.2
    ```

5. 컨테이너를 중지하고 네트워크를 제거합니다.

    ```console
    $ docker container stop my-second-macvlan-alpine
    $ docker network rm my-8021q-macvlan-net
    ```
