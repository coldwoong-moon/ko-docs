<!-- 원문: https://docs.docker.com/engine/network/firewall-nftables/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# nftables와 Docker

!!! warning "Warning"

    Docker 29.0.0에서 도입된 nftables 지원은 실험적이며, 구성 옵션, 동작, 구현이 모두 향후 릴리스에서 바뀔 수 있습니다. 오버레이 네트워크의 규칙은 아직 iptables에서 마이그레이션되지 않았습니다. 따라서 Docker 데몬이 Swarm 모드로 실행 중일 때는 nftables를 활성화할 수 없습니다.

iptables 대신 nftables를 사용하려면 명령줄에서 Docker Engine 옵션 `--firewall-backend=nftables`를 사용하거나 구성 파일에서 `"firewall-backend": "nftables"`를 사용합니다. 호스트의 IP 포워딩 구성을 수정하고 iptables `DOCKER-USER` 체인에서 규칙을 마이그레이션해야 할 수도 있습니다. [iptables에서 nftables로 마이그레이션하기](#migrating-from-iptables-to-nftables)를 참고하세요.

브리지 네트워크를 위해 Docker는 호스트의 네트워크 네임스페이스에 nftables 규칙을 만듭니다. 브리지와 다른 네트워크 유형의 경우 DNS용 nftables 규칙도 컨테이너의 네트워크 네임스페이스에 만들어집니다.

데몬 옵션 `iptables`와 `ip6tables`를 사용해 nftables 규칙 생성을 비활성화할 수 있습니다. _이 옵션은 iptables와 nftables 모두에 적용됩니다._ [Docker가 방화벽 규칙을 조작하지 못하게 하기](packet-filtering-firewalls.md#prevent-docker-from-manipulating-firewall-rules)를 참고하세요. 하지만 컨테이너 네트워킹을 망가뜨릴 가능성이 높으므로 대부분의 사용자에게 권장하지 않습니다.

## Docker의 nftables 테이블

브리지 네트워크를 위해 Docker는 `ip docker-bridges`와 `ip6 docker-bridges` 두 개의 테이블을 만듭니다.

각 테이블에는 여러 [기본 체인](https://wiki.nftables.org/wiki-nftables/index.php/Configuring_chains#Adding_base_chains)이 있으며, 브리지 네트워크마다 추가 체인이 더해집니다. moby 프로젝트에는 nftables와 이것이 네트워크 및 컨테이너 구성에 어떻게 의존하는지를 설명하는 [내부 문서](https://github.com/moby/moby/blob/master/integration/network/bridge/nftablesdoc/index.md)가 있습니다. 하지만 테이블과 규칙은 Docker Engine 릴리스 간에 바뀔 가능성이 높습니다.

!!! note "Note"

    Docker의 테이블을 직접 수정하지 마세요. 수정 사항은 손실될 가능성이 높으며, Docker는 자신의 테이블을 완전히 소유할 것으로 기대합니다.

!!! note "Note"

    iptables에는 nftables 기본 체인에 해당하는 고정된 체인 집합이 있으므로 모든 규칙이 그 체인에 포함됩니다. `DOCKER-USER` 체인은 Docker의 규칙보다 먼저 실행되는 규칙을 `filter` 테이블의 `FORWARD` 체인에 삽입하는 방법으로 제공됩니다. Docker의 nftables 구현에는 `DOCKER-USER` 체인이 없습니다. 대신 Docker의 기본 체인과 같은 유형과 훅 지점을 가진 기본 체인이 있는 별도의 테이블에 규칙을 추가할 수 있습니다. 필요하면 [기본 체인 우선순위](https://wiki.nftables.org/wiki-nftables/index.php/Configuring_chains#Base_chain_priority)를 사용해 체인을 호출할 순서를 nftables에 알려 줄 수 있습니다. Docker는 각 기본 체인에 잘 알려진 [우선순위 값](https://wiki.nftables.org/wiki-nftables/index.php/Netfilter_hooks#Priority_within_hook)을 사용합니다.

## iptables에서 nftables로 마이그레이션하기

Docker 데몬이 iptables 방화벽 백엔드로 실행되고 있었다면, nftables 백엔드로 다시 시작하면 Docker의 iptables 체인과 규칙 대부분이 삭제되고 대신 nftables 규칙이 만들어집니다.

IP 포워딩이 활성화되어 있지 않으면 Docker는 이를 필요로 하는 브리지 네트워크를 만들 때 오류를 보고합니다. 기본 브리지 때문에 IPv4 포워딩이 비활성화되어 있으면 데몬을 시작하는 동안 오류가 보고됩니다. [IP 포워딩](#ip-forwarding)을 참고하세요.

`DOCKER-USER` 체인에 규칙이 있으면 [`DOCKER-USER` 마이그레이션하기](#migrating-docker-user)를 참고하세요.

iptables를 사용하는 Docker가 또는 호스트 방화벽 구성의 일부로 iptables `FORWARD` 정책이 `DROP`으로 설정되어 있으면 수동으로 업데이트해야 할 수 있습니다. [iptables의 FORWARD 정책](#forward-policy-in-iptables)을 참고하세요.

### IP 포워딩

Docker 호스트의 IP 포워딩은 포트 게시, 브리지 네트워크 간 통신, 호스트 외부에서 브리지 네트워크의 컨테이너로의 직접 라우팅을 포함한 Docker 기능을 가능하게 합니다.

iptables로 실행할 때 네트워크와 데몬 구성에 따라 Docker가 호스트에서 IPv4와 IPv6 포워딩을 활성화할 수 있습니다.

nftables 방화벽 백엔드를 활성화하면 Docker는 IP 포워딩을 직접 활성화하지 않습니다. 포워딩이 필요하지만 아직 활성화되어 있지 않으면 오류를 보고합니다. Docker의 IP 포워딩 확인을 비활성화해 포워딩이 비활성화되어 있다고 판단하더라도 시작하고 네트워크를 만들 수 있게 하려면, 데몬 옵션 `--ip-forward=false`나 구성 파일의 `"ip-forward": false`를 사용합니다.

!!! warning "Warning"

    IP 포워딩을 활성화할 때는 Docker가 아닌 인터페이스 간의 원치 않는 포워딩을 차단하는 방화벽 규칙이 있는지 확인하세요.

!!! note "Note"

    nftables로 마이그레이션하기 위해 Docker를 중지하면 Docker가 이미 시스템에서 IP 포워딩을 활성화했을 수 있습니다. 재부팅한 뒤 다른 서비스가 포워딩을 다시 활성화하지 않으면 Docker가 시작에 실패합니다.

Docker가 단일 네트워크 인터페이스가 있고 다른 소프트웨어가 실행되지 않는 VM에 있다면 차단해야 할 원치 않는 포워딩이 없을 것입니다. 하지만 여러 네트워크 인터페이스가 있는 물리 호스트에서는 호스트가 라우터로 동작하지 않는 한 nftables 규칙으로 인터페이스 간의 포워딩을 차단해야 할 것입니다.

호스트에서 IP 포워딩을 활성화하려면 다음 sysctl을 설정합니다.

- `net.ipv4.ip_forward=1`
- `net.ipv6.conf.all.forwarding=1`

호스트가 `systemd`를 사용한다면 `systemd-sysctl`을 사용할 수 있습니다. 예를 들어 `/etc/sysctl.d/99-sysctl.conf`를 편집합니다.

호스트가 `firewalld`를 실행 중이라면 이를 사용해 원치 않는 포워딩을 차단할 수 있습니다. Docker의 브리지는 `docker`라는 firewalld 영역에 있으며, Docker는 `ANY` 영역에서 `docker` 영역으로의 포워딩을 허용하는 `docker-forwarding`이라는 포워딩 정책을 만듭니다.

예를 들어 nftables를 사용해 `eth0`과 `eth1` 인터페이스 간의 포워딩을 차단하려면 다음을 사용할 수 있습니다.

```console
table inet no-ext-forwarding {
	chain no-ext-forwarding {
		type filter hook forward priority filter; policy accept;
		iifname "eth0" oifname "eth1" drop
		iifname "eth1" oifname "eth0" drop
	}
}
```

### iptables의 FORWARD 정책

패킷은 Docker의 nftables 체인뿐 아니라 iptables 체인에서도 처리되므로, `FORWARD` 정책이 `DROP`인 iptables 체인은 Docker의 nftables 규칙이 허용한 패킷을 버립니다.

`DROP` 정책을 제거하거나 Docker 관련 트래픽을 허용하는 추가 iptables 규칙을 iptables `FORWARD` 체인에 추가하지 않으면 포트 게시를 포함한 일부 기능이 동작하지 않습니다.

Docker가 iptables를 사용하면서 호스트의 IP 포워딩을 활성화하면 iptables `FORWARD` 체인의 기본 정책을 `DROP`으로 설정합니다. 따라서 nftables로 마이그레이션하기 위해 Docker를 중지하면 제거해야 하는 `DROP`이 설정되어 있을 수 있습니다. 어쨌든 재부팅하면 제거됩니다.

체인의 정책이 `DROP`인 것에 의존하는 `DOCKER-USER`의 규칙을 계속 사용하려면 Docker 관련 트래픽에 대한 명시적 `ACCEPT` 규칙을 추가해야 합니다.

현재 iptables `FORWARD` 정책을 확인하려면 다음을 사용합니다.

```console
$ iptables -L FORWARD
Chain FORWARD (policy DROP)
target     prot opt source               destination
$ ip6tables -L FORWARD
Chain FORWARD (policy ACCEPT)
target     prot opt source               destination
```

IPv4와 IPv6의 iptables 정책을 `ACCEPT`로 설정하려면 다음과 같이 합니다.

```console
$ iptables -P FORWARD ACCEPT
$ ip6tables -P FORWARD ACCEPT
```

### `DOCKER-USER` 마이그레이션하기

방화벽 백엔드가 "iptables"이면 iptables `DOCKER-USER`에 추가된 규칙은 필터 테이블의 `FORWARD` 체인에 있는 Docker의 규칙보다 먼저 처리됩니다.

iptables로 실행한 뒤 nftables로 데몬을 시작하면 Docker는 `FORWARD` 체인에서 `DOCKER-USER`로의 점프를 제거하지 않습니다. 따라서 `DOCKER-USER`에 만든 규칙은 점프를 제거하거나 호스트를 재부팅할 때까지 계속 실행됩니다.

nftables로 시작하면 데몬은 점프를 추가하지 않습니다. 따라서 기존 점프가 없으면 `DOCKER-USER`의 규칙은 무시됩니다.

#### ACCEPT 규칙 마이그레이션하기

`DOCKER-USER` 체인의 일부 규칙은 계속 동작합니다. 예를 들어 패킷이 버려지면 Docker의 `filter-FORWARD` 체인에 있는 nftables 규칙 앞이나 뒤에서 버려집니다. 하지만 다른 규칙, 특히 Docker의 `DROP` 규칙을 재정의하는 `ACCEPT` 규칙은 동작하지 않습니다.

nftables에서 "accept" 규칙은 최종적이지 않습니다. 해당 기본 체인의 처리는 종료하지만, 허용된 패킷은 여전히 다른 기본 체인에서 처리되며 거기에서 버려질 수 있습니다.

Docker의 `drop` 규칙을 재정의하려면 방화벽 마크를 사용해야 합니다. 호스트에서 아직 사용하지 않는 마크를 선택하고 Docker Engine 옵션 `--bridge-accept-fwmark`를 사용합니다.

예를 들어 `--bridge-accept-fwmark=1`은 `fwmark` 값이 `1`인 모든 패킷을 허용하도록 데몬에 지시합니다. 선택적으로 `--bridge-accept-fwmark=0x1/0x3`처럼 마크의 특정 비트와 일치시키는 마스크를 제공할 수 있습니다.

그런 다음 `DOCKER-USER`에서 패킷을 허용하는 대신 선택한 방화벽 마크를 추가하면 Docker가 패킷을 버리지 않습니다.

방화벽 마크는 Docker의 규칙이 실행되기 전에 추가되어야 합니다. 따라서 유형이 `filter`이고 훅이 `forward`인 체인에서 마크를 추가한다면 우선순위가 `filter - 1` 이하여야 합니다.

!!! note "Note"

    기본적으로 원격 호스트는 Docker 호스트의 주소 가운데 하나에 게시된 포트를 통해서만 컨테이너에 접근할 수 있습니다. 대신 컨테이너 자체의 IP 주소로 패킷을 보내는 것("직접 라우팅" 접근)은 허용되지 않습니다.

    이런 패킷은 `docker-bridges` 테이블의 `raw-PREROUTING` 체인에 있는 규칙에 의해 버려집니다. 버리기는 최종적이므로 자체 테이블의 규칙으로 허용할 수 없습니다. 또한 그 체인은 Docker의 `filter-FORWARD` 규칙보다 앞선 `prerouting` 훅에서 실행되므로 `--bridge-accept-fwmark`로 추가한 방화벽 마크는 영향을 주지 않습니다.

    이미 컨테이너로 주소가 지정된 상태로 호스트의 방화벽 규칙에 도달하는 모든 패킷이 이렇게 처리됩니다. 예를 들어 Kubernetes CNI 플러그인은 패킷이 호스트의 사전 라우팅 규칙에 도달하기 전에 서비스 주소를 컨테이너 주소로 변환할 수 있습니다. Docker는 그 결과를 원격 호스트가 컨테이너로 라우팅한 패킷과 구별할 수 없습니다. 이런 패킷이 어떤 호스트 인터페이스에 도착하는지는 플러그인의 데이터 경로에 따라 다르며, 오버레이 네트워크의 경우 일반적으로 터널 장치입니다.

    컨테이너의 *게시된* 포트에 대한 직접 라우팅 접근을 허용하려면 네트워크 옵션 `com.docker.network.bridge.trusted_host_interfaces`나 데몬 옵션 `allow-direct-routing`을 사용합니다. 게시되지 않은 포트는 여전히 보호됩니다. [브리지 네트워크의 컨테이너로 직접 라우팅하기](port-publishing.md#direct-routing-to-containers-in-bridge-networks)를 참고하세요. 게시 여부와 관계없이 모든 컨테이너 포트에 대한 직접 라우팅 접근을 허용하려면 [게이트웨이 모드](port-publishing.md#gateway-modes)를 참고하세요.

#### `DOCKER-USER`를 nftables 테이블로 교체하기

nftables에는 미리 정의된 체인이 없으므로, `DOCKER-USER` 체인을 교체하려면 자체 테이블을 만들고 체인과 규칙을 추가할 수 있습니다.

`DOCKER-USER` 체인은 유형이 `filter`이고 훅이 `forward`이므로 필터 포워드 체인의 규칙만 가질 수 있습니다. 자체 테이블의 기본 체인은 어떤 `type`이나 `hook`도 가질 수 있습니다. 규칙이 Docker의 규칙보다 먼저 실행되어야 한다면 기본 체인에 Docker의 체인보다 낮은 `priority` 숫자를 지정합니다. 또는 Docker의 규칙 뒤에 실행되게 하려면 더 높은 우선순위를 지정합니다.

Docker의 기본 체인은 [우선순위 값](https://wiki.nftables.org/wiki-nftables/index.php/Netfilter_hooks#Priority_within_hook)에 정의된 우선순위 값을 사용합니다.

#### 예: 컨테이너에 대한 외부 연결 제한하기

기본적으로 모든 원격 호스트가 Docker 호스트의 외부 주소에 게시된 포트에 연결할 수 있습니다.

특정 IP나 네트워크만 컨테이너에 접근할 수 있게 하려면 drop 규칙이 있는 기본 체인으로 테이블을 만듭니다. 예를 들어 다음 테이블은 `192.0.2.2`를 제외한 모든 IP 주소의 패킷을 버립니다.

```console
table ip my-table {
	chain my-filter-forward {
		type filter hook forward priority filter; policy accept;
		iifname "ext_if" ip saddr != 192.0.2.2 counter drop
	}
}
```

`ext_if`를 호스트의 외부 인터페이스 이름으로 변경해야 합니다.

대신 소스 서브넷의 연결을 허용할 수도 있습니다. 다음 테이블은 서브넷 `192.0.2.0/24`의 접근만 허용합니다.

```console
table ip my-table {
	chain my-filter-forward {
		type filter hook forward priority filter; policy accept;
		iifname "ext_if" ip saddr != 192.0.2.0/24 counter drop
	}
}
```

IP 포워딩을 사용하고 다른 외부 호스트가 접근해야 하는 다른 서비스를 호스트에서 실행 중이라면 더 구체적인 필터가 필요합니다. 예를 들어 Docker의 사용자 정의 브리지 네트워크에 속한 브리지 장치의 기본 접두사 `br-`과 일치시키려면 다음과 같이 합니다.

```console
table ip my-table {
	chain my-filter-forward {
		type filter hook forward priority filter; policy accept;
		iifname "ext_if" oifname "br-*" ip saddr != 192.0.2.0/24 counter drop
	}
}
```

nftables 구성과 고급 사용법에 대한 자세한 내용은 [nftables 위키](https://wiki.nftables.org/wiki-nftables/index.php/Main_Page)를 참고하세요.
