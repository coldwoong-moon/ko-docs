<!-- 원문: https://docs.docker.com/engine/network/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 네트워킹 개요

컨테이너 네트워킹은 컨테이너가 서로, 그리고 Docker가 아닌 네트워크 서비스와 연결하고 통신하는 기능을 가리킵니다.

컨테이너는 기본적으로 네트워킹이 활성화되어 있으며 밖으로 나가는 연결을 만들 수 있습니다. 컨테이너는 자신이 어떤 종류의 네트워크에 연결되어 있는지, 네트워크 피어도 Docker 컨테이너인지에 대한 정보를 가지고 있지 않습니다. 컨테이너는 IP 주소, 게이트웨이, 라우팅 테이블, DNS 서비스, 그 밖의 네트워킹 세부 정보가 있는 네트워크 인터페이스만 볼 수 있습니다.

이 페이지에서는 컨테이너의 관점에서 본 네트워킹과 컨테이너 네트워킹에 관한 개념을 설명합니다.

Linux에서 Docker Engine을 처음 시작하면 "기본 브리지" 네트워크라는 내장 네트워크가 하나 있습니다. `--network` 옵션 없이 컨테이너를 실행하면 기본 브리지에 연결됩니다.

기본 브리지에 연결된 컨테이너는 Docker 호스트 외부의 네트워크 서비스에 접근할 수 있습니다. 이 컨테이너는 "매스커레이딩"을 사용합니다. 즉 Docker 호스트가 인터넷에 접근할 수 있으면 컨테이너가 인터넷에 접근하는 데 추가 구성이 필요하지 않습니다.

예를 들어 기본 브리지 네트워크에서 컨테이너를 실행하고 인터넷 호스트에 ping을 보내려면 다음과 같이 합니다.

```console
$ docker run --rm -ti busybox ping -c1 docker.com
PING docker.com (23.185.0.4): 56 data bytes
64 bytes from 23.185.0.4: seq=0 ttl=62 time=6.564 ms

--- docker.com ping statistics ---
1 packets transmitted, 1 packets received, 0% packet loss
round-trip min/avg/max = 6.564/6.564/6.564 ms
```

## 사용자 정의 네트워크

기본 구성에서 기본 브리지 네트워크에 연결된 컨테이너는 컨테이너 IP 주소를 사용해 서로 제한 없이 네트워크에 접근할 수 있습니다. 이름으로 서로를 참조할 수는 없습니다.

서로 완전히 접근할 수 있어야 하지만 다른 그룹의 컨테이너에는 접근이 제한되어야 하는 컨테이너 그룹을 분리하는 것이 유용할 수 있습니다.

사용자 지정 사용자 정의 네트워크를 만들고 컨테이너 그룹을 같은 네트워크에 연결할 수 있습니다. 사용자 정의 네트워크에 연결되면 컨테이너는 컨테이너 IP 주소나 컨테이너 이름을 사용해 서로 통신할 수 있습니다.

다음 예는 `bridge` 네트워크 드라이버로 네트워크를 만들고 그 네트워크에서 컨테이너를 실행합니다.

```console
$ docker network create -d bridge my-net
$ docker run --network=my-net -it busybox
```

### 드라이버

Docker Engine에는 기본 "bridge"뿐 아니라 여러 네트워크 드라이버가 있습니다. Linux에서는 다음 내장 네트워크 드라이버를 사용할 수 있습니다.

| 드라이버                        | 설명                                                                |
| :------------------------------ | :------------------------------------------------------------------ |
| [bridge](drivers/bridge.md)   | 기본 네트워크 드라이버입니다. |
| [host](drivers/host.md)       | 컨테이너와 Docker 호스트 사이의 네트워크 격리를 제거합니다. |
| [none](drivers/none.md)       | 컨테이너를 호스트와 다른 컨테이너로부터 완전히 격리합니다. |
| [overlay](drivers/overlay.md) | Swarm 오버레이 네트워크는 여러 Docker 데몬을 서로 연결합니다. |
| [ipvlan](drivers/ipvlan.md)   | 컨테이너를 외부 VLAN에 연결합니다. |
| [macvlan](drivers/macvlan.md) | 컨테이너가 호스트 네트워크의 장치로 나타납니다. |

구성 옵션과 기능에 대한 세부 사항을 포함한 자세한 정보는 네트워크 드라이버별 페이지에서 찾을 수 있습니다.

네이티브 Windows 컨테이너에는 다른 드라이버 집합이 있습니다. [Windows 컨테이너 네트워크 드라이버](https://learn.microsoft.com/en-us/virtualization/windowscontainers/container-networking/network-drivers-topologies)를 참고하세요.

### 여러 네트워크에 연결하기

컨테이너를 네트워크에 연결하는 것은 물리 호스트에 이더넷 케이블을 연결하는 것에 비유할 수 있습니다. 호스트가 여러 이더넷 네트워크에 연결될 수 있는 것처럼 컨테이너도 여러 Docker 네트워크에 연결될 수 있습니다.

예를 들어 프런트엔드 컨테이너는 외부 접근이 가능한 브리지 네트워크와, 외부 네트워크 접근이 필요 없는 백엔드 서비스를 실행하는 컨테이너와 통신하기 위한 [`--internal`](https://docs.docker.com/reference/cli/docker/network/create/#internal) 네트워크에 연결될 수 있습니다.

컨테이너는 서로 다른 유형의 네트워크에 연결될 수도 있습니다. 예를 들어 인터넷 접근을 제공하는 `ipvlan` 네트워크와 로컬 서비스에 접근하기 위한 `bridge` 네트워크에 연결할 수 있습니다.

컨테이너는 네트워킹 스택을 공유할 수도 있습니다. [컨테이너 네트워크](#container-networks)를 참고하세요.

패킷을 보낼 때 대상이 직접 연결된 네트워크의 주소이면 패킷은 그 네트워크로 전송됩니다. 그렇지 않으면 대상으로 라우팅하기 위해 기본 게이트웨이로 전송됩니다. 위의 예에서는 `ipvlan` 네트워크의 게이트웨이가 기본 게이트웨이여야 합니다.

기본 게이트웨이는 Docker가 선택하며 컨테이너의 네트워크 연결이 바뀔 때마다 변경될 수 있습니다. 컨테이너를 만들거나 새 네트워크를 연결할 때 Docker가 특정 기본 게이트웨이를 선택하게 하려면 게이트웨이 우선순위를 설정하세요. [`docker run`](https://docs.docker.com/reference/cli/docker/container/run/)과 [`docker network connect`](https://docs.docker.com/reference/cli/docker/network/connect/) 명령의 `gw-priority` 옵션을 참고하세요.

기본 `gw-priority`는 `0`이며, 우선순위가 가장 높은 네트워크의 게이트웨이가 기본 게이트웨이입니다. 따라서 어떤 네트워크가 항상 기본 게이트웨이여야 한다면 그 `gw-priority`를 `1`로 설정하는 것으로 충분합니다.

```console
$ docker run --network name=gwnet,gw-priority=1 --network anet1 --name myctr myimage
$ docker network connect anet2 myctr
```

## 게시된 포트

`docker create`나 `docker run`으로 컨테이너를 만들거나 실행하면 브리지 네트워크에 있는 컨테이너의 모든 포트에 Docker 호스트와 같은 네트워크에 연결된 다른 컨테이너가 접근할 수 있습니다. 호스트 외부에서는 접근할 수 없으며, 기본 구성에서는 다른 네트워크의 컨테이너에서도 접근할 수 없습니다.

호스트 외부와 다른 브리지 네트워크의 컨테이너에서 포트를 사용할 수 있게 하려면 `--publish`나 `-p` 플래그를 사용합니다.

비활성화하는 방법과 컨테이너로 직접 라우팅하는 방법을 포함해 포트 매핑에 대한 자세한 내용은 [포트 게시](port-publishing.md)를 참고하세요.

## IP 주소와 호스트 이름

네트워크를 만들 때 IPv4 주소 할당은 기본적으로 활성화되며 `--ipv4=false`로 비활성화할 수 있습니다. IPv6 주소 할당은 `--ipv6`로 활성화할 수 있습니다.

```console
$ docker network create --ipv6 --ipv4=false v6net
```

기본적으로 컨테이너는 연결되는 모든 Docker 네트워크마다 IP 주소를 받습니다. 컨테이너는 네트워크의 IP 서브넷에서 IP 주소를 받습니다. Docker 데몬은 컨테이너를 위해 동적 서브넷 분할과 IP 주소 할당을 수행합니다. 각 네트워크에는 기본 서브넷 마스크와 게이트웨이도 있습니다.

컨테이너를 만들 때 `--network` 플래그를 여러 번 전달하거나, 이미 실행 중인 컨테이너에 `docker network connect` 명령을 사용해 실행 중인 컨테이너를 여러 네트워크에 연결할 수 있습니다. 두 경우 모두 `--ip`나 `--ip6` 플래그를 사용해 특정 네트워크에서 컨테이너의 IP 주소를 지정할 수 있습니다.

마찬가지로 컨테이너의 호스트 이름은 기본적으로 Docker의 컨테이너 ID입니다. `--hostname`으로 호스트 이름을 재정의할 수 있습니다. `docker network connect`로 기존 네트워크에 연결할 때 `--alias` 플래그를 사용해 그 네트워크에서 컨테이너의 추가 네트워크 별칭을 지정할 수 있습니다.

### 서브넷 할당

Docker 네트워크는 명시적으로 구성한 서브넷이나 기본 풀에서 자동으로 할당된 서브넷을 사용할 수 있습니다.

#### 명시적 서브넷 구성

네트워크를 만들 때 정확한 서브넷을 지정할 수 있습니다.

```console
$ docker network create --ipv6 --subnet 192.0.2.0/24 --subnet 2001:db8::/64 mynet
```

#### 자동 서브넷 할당

`--subnet` 옵션을 제공하지 않으면 Docker는 미리 정의된 "기본 주소 풀"에서 서브넷을 자동으로 선택합니다. 이 풀은 `/etc/docker/daemon.json`에서 구성할 수 있습니다. Docker의 내장 기본값은 다음과 같습니다.

```json
{
  "default-address-pools": [
    { "base": "172.17.0.0/16", "size": 16 },
    { "base": "172.18.0.0/16", "size": 16 },
    { "base": "172.19.0.0/16", "size": 16 },
    { "base": "172.20.0.0/14", "size": 16 },
    { "base": "172.24.0.0/14", "size": 16 },
    { "base": "172.28.0.0/14", "size": 16 },
    { "base": "192.168.0.0/16", "size": 20 }
  ]
}
```

- `base`: 할당에 사용할 수 있는 서브넷입니다.
- `size`: 할당되는 각 서브넷에 사용되는 접두사 길이입니다.

IPv6 서브넷이 필요한데 `default-address-pools`에 IPv6 주소가 없으면 Docker는 고유 로컬 주소(ULA) 접두사에서 서브넷을 할당합니다. 대신 특정 IPv6 서브넷을 사용하려면 `default-address-pools`에 추가하세요. 자세한 내용은 [동적 IPv6 서브넷 할당](../daemon/ipv6.md#dynamic-ipv6-subnet-allocation)을 참고하세요.

Docker는 호스트에서 이미 사용 중인 주소 접두사를 피하려고 시도합니다. 하지만 일부 네트워크 환경에서는 라우팅 충돌을 막기 위해 `default-address-pools`를 사용자 지정해야 할 수 있습니다.

기본 풀은 큰 서브넷을 사용하므로 만들 수 있는 네트워크 수가 제한됩니다. 기본 서브넷을 더 작은 풀로 나누면 더 많은 네트워크를 지원할 수 있습니다.

예를 들어 이 구성을 사용하면 Docker가 `172.17.0.0/16`에서 256개의 네트워크를 만들 수 있습니다. Docker는 `172.17.0.0/24`, `172.17.1.0/24` 순으로 `172.17.255.0/24`까지 서브넷을 할당합니다.

```json
{
  "default-address-pools": [{ "base": "172.17.0.0/16", "size": 24 }]
}
```

`--subnet` 옵션에 지정되지 않은 주소를 사용해 기본 풀에서 특정 접두사 길이의 서브넷을 요청할 수도 있습니다.

```console
$ docker network create --ipv6 --subnet ::/56 --subnet 0.0.0.0/24 mynet
6686a6746b17228f5052528113ddad0e6d68e2e3905d648e336b33409f2d3b64
$ docker network inspect mynet -f '{{json .IPAM.Config}}' | jq .
[
  {
    "Subnet": "172.19.0.0/24",
    "Gateway": "172.19.0.1"
  },
  {
    "Subnet": "fdd3:6f80:972c::/56",
    "Gateway": "fdd3:6f80:972c::1"
  }
]
```

!!! note "Note"

    `--subnet`에서 지정되지 않은 주소를 지원하는 기능은 Docker 29.0.0에서 도입되었습니다. Docker를 이전 버전으로 다운그레이드하면 이 방식으로 만든 네트워크를 사용할 수 없게 됩니다. 이런 네트워크는 제거하고 다시 만들 수 있으며, 데몬을 29.0.0 이상으로 되돌리면 다시 동작합니다.

## DNS 서비스

컨테이너는 기본적으로 호스트와 같은 DNS 서버를 사용하지만 `--dns`로 재정의할 수 있습니다.

기본적으로 컨테이너는 `/etc/resolv.conf` 구성 파일에 정의된 DNS 설정을 상속합니다. 기본 `bridge` 네트워크에 연결되는 컨테이너는 이 파일의 복사본을 받습니다. [사용자 지정 네트워크](drivers/bridge.md#use-user-defined-bridge-networks)에 연결되는 컨테이너는 Docker의 내장 DNS 서버를 사용합니다. 내장 DNS 서버는 외부 DNS 조회를 호스트에 구성된 DNS 서버로 전달합니다. 내장 DNS 서버 주소는 `127.0.0.11`입니다. 이에 해당하는 IPv6 주소는 없으며, IPv4 주소는 IPv6 전용 컨테이너에서도 동작합니다. 애플리케이션에 명시적인 DNS 서버 주소가 필요하면 `127.0.0.11`을 사용하세요.

!!! note "Note"

    기본 `bridge` 네트워크의 컨테이너에 여러 DNS 서버를 구성하면 컨테이너의 리졸버 라이브러리가 서버를 조회하는 방식을 결정합니다. 일부 리졸버는 서버를 순서대로 조회합니다. 다른 리졸버는 병렬로 조회하고 그 응답이 `NXDOMAIN`이더라도 처음 받은 응답을 사용합니다. 사용자 지정 네트워크에서는 Docker의 내장 DNS 서버가 업스트림 서버를 순서대로 조회하고, 성공 응답이나 `NXDOMAIN` 응답을 받으면 멈춥니다.

컨테이너를 시작하는 데 사용하는 `docker run`이나 `docker create` 명령의 플래그로 컨테이너별로 DNS 해석을 구성할 수 있습니다. 다음 표는 DNS 구성과 관련해 사용할 수 있는 `docker run` 플래그를 설명합니다.

| 플래그         | 설명 |
| -------------- | ---- |
| `--dns`        | DNS 서버의 IP 주소입니다. 여러 DNS 서버를 지정하려면 `--dns` 플래그를 여러 개 사용합니다. DNS 요청은 컨테이너의 네트워크 네임스페이스에서 전달되므로, 예를 들어 `--dns=127.0.0.1`은 컨테이너 자체의 루프백 주소를 가리킵니다. |
| `--dns-search` | 정규화되지 않은 호스트 이름을 검색할 DNS 검색 도메인입니다. 여러 DNS 검색 접두사를 지정하려면 `--dns-search` 플래그를 여러 개 사용합니다. |
| `--dns-opt`    | DNS 옵션과 그 값을 나타내는 키-값 쌍입니다. 유효한 옵션은 운영 체제의 `resolv.conf` 문서를 참고하세요. |
| `--hostname`   | 컨테이너가 자신에 대해 사용하는 호스트 이름입니다. 지정하지 않으면 기본값은 컨테이너의 ID입니다. |

### 사용자 지정 호스트

컨테이너의 `/etc/hosts`에는 컨테이너 자체의 호스트 이름과 `localhost`, 그 밖의 몇 가지 일반적인 항목을 정의하는 줄이 있습니다. 호스트 머신의 `/etc/hosts`에 정의된 사용자 지정 호스트는 컨테이너에 상속되지 않습니다. 컨테이너에 추가 호스트를 전달하려면 `docker run` 레퍼런스 문서의 [컨테이너 hosts 파일에 항목 추가하기](https://docs.docker.com/reference/cli/docker/container/run/#add-host)를 참고하세요.

## 컨테이너 네트워크

사용자 정의 네트워크 외에 `--network container:<name|id>` 플래그 형식을 사용해 컨테이너를 다른 컨테이너의 네트워킹 스택에 직접 연결할 수 있습니다.

`container:` 네트워킹 모드를 사용하는 컨테이너에서는 다음 플래그가 지원되지 않습니다.

- `--add-host`
- `--hostname`
- `--dns`
- `--dns-search`
- `--dns-option`
- `--mac-address`
- `--publish`
- `--publish-all`
- `--expose`

다음 예는 Redis가 127.0.0.1에 바인딩되는 Redis 컨테이너를 실행한 다음, `redis-cli` 명령을 실행해 127.0.0.1을 통해 Redis 서버에 연결합니다.

```console
$ docker run -d --name redis redis --bind 127.0.0.1
$ docker run --rm -it --network container:redis redis redis-cli -h 127.0.0.1
```
