<!-- 원문: https://docs.docker.com/engine/network/firewall-iptables/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# iptables와 Docker

Docker는 브리지 네트워크를 위해 호스트의 네트워크 네임스페이스에 iptables 규칙을 만듭니다. 브리지와 다른 네트워크 유형의 경우 DNS용 iptables 규칙도 컨테이너의 네트워크 네임스페이스에 만들어집니다.

데몬 옵션 `iptables`와 `ip6tables`를 사용해 iptables 규칙 생성을 비활성화할 수 있습니다. [Docker가 방화벽 규칙을 조작하지 못하게 하기](packet-filtering-firewalls.md#prevent-docker-from-manipulating-firewall-rules)를 참고하세요. 하지만 컨테이너 네트워킹을 망가뜨릴 가능성이 높으므로 대부분의 사용자에게 권장하지 않습니다.

### Docker와 iptables 체인

브리지와 오버레이 네트워크를 지원하기 위해 Docker는 `filter` 테이블에 다음과 같은 사용자 지정 `iptables` 체인을 만듭니다.

* `DOCKER-USER`

    * `DOCKER-FORWARD`와 `DOCKER` 체인의 규칙보다 먼저 처리되는 사용자 정의 규칙을 위한 자리입니다.

* `DOCKER-FORWARD`

    * Docker 네트워크 처리의 첫 번째 단계입니다. 설정된 연결과 관련이 없는 패킷을 다른 Docker 체인으로 전달하는 규칙과 설정된 연결의 일부인 패킷을 허용하는 규칙이 있습니다.

* `DOCKER`, `DOCKER-BRIDGE`, `DOCKER-INTERNAL`

    * 실행 중인 컨테이너의 포트 포워딩 구성에 따라, 설정된 연결의 일부가 아닌 패킷을 허용할지 결정하는 규칙입니다.

* `DOCKER-CT`

    * 브리지별 연결 추적 규칙입니다.

* `DOCKER-INGRESS`

    * Swarm 네트워킹과 관련된 규칙입니다.

`FORWARD` 체인에서 Docker는 `DOCKER-USER`, `DOCKER-FORWARD`, `DOCKER-INGRESS` 체인으로 무조건 점프하는 규칙을 추가합니다.

`nat` 테이블에서 Docker는 `DOCKER` 체인을 만들고 매스커레이딩과 포트 매핑을 구현하는 규칙을 추가합니다.

Docker의 기본 브리지 네트워크 구성에는 호스트에 IP 포워딩이 활성화되어 있어야 합니다. Docker가 IP 포워딩을 활성화하면 `filter` 테이블에 있는 iptables `FORWARD` 체인의 기본 정책도 `DROP`으로 설정합니다.

### Docker 규칙 앞에 iptables 정책 추가하기

이런 사용자 지정 체인의 규칙이 허용하거나 거부한 패킷은 `FORWARD` 체인에 추가된 사용자 정의 규칙에 보이지 않습니다. 따라서 이런 패킷을 필터링하는 추가 규칙을 더하려면 `DOCKER-USER` 체인을 사용하세요.

`FORWARD` 체인에 추가된 규칙은 Docker의 규칙 뒤에 처리됩니다.

!!! note "Note"

    기본적으로 원격 호스트는 Docker 호스트의 주소 가운데 하나에 게시된 포트를 통해서만 컨테이너에 접근할 수 있습니다. 대신 컨테이너 자체의 IP 주소로 패킷을 보내는 것("직접 라우팅" 접근)은 허용되지 않습니다.

    이런 패킷은 `filter` 테이블보다 먼저 처리되는 `raw` 테이블의 `PREROUTING` 체인에 있는 규칙에 의해 버려집니다. 따라서 `DOCKER-USER` 체인에 도달하지 않으며, `DOCKER-USER`의 규칙으로 허용할 수 없습니다.

    이미 컨테이너로 주소가 지정된 상태로 호스트의 방화벽 규칙에 도달하는 모든 패킷이 이렇게 처리됩니다. 예를 들어 Kubernetes CNI 플러그인은 패킷이 호스트의 `PREROUTING` 규칙에 도달하기 전에 서비스 주소를 컨테이너 주소로 변환할 수 있습니다. Docker는 그 결과를 원격 호스트가 컨테이너로 라우팅한 패킷과 구별할 수 없습니다. 이런 패킷이 어떤 호스트 인터페이스에 도착하는지는 플러그인의 데이터 경로에 따라 다르며, 오버레이 네트워크의 경우 일반적으로 터널 장치입니다.

    컨테이너의 *게시된* 포트에 대한 직접 라우팅 접근을 허용하려면 네트워크 옵션 `com.docker.network.bridge.trusted_host_interfaces`나 데몬 옵션 `allow-direct-routing`을 사용합니다. 게시되지 않은 포트는 여전히 보호됩니다. [브리지 네트워크의 컨테이너로 직접 라우팅하기](port-publishing.md#direct-routing-to-containers-in-bridge-networks)를 참고하세요. 게시 여부와 관계없이 모든 컨테이너 포트에 대한 직접 라우팅 접근을 허용하려면 [게이트웨이 모드](port-publishing.md#gateway-modes)를 참고하세요.

### 요청의 원래 IP와 포트 일치시키기

패킷이 `DOCKER-USER` 체인에 도착했을 때는 이미 대상 네트워크 주소 변환(DNAT) 필터를 통과한 상태입니다. 즉 사용하는 `iptables` 플래그는 컨테이너의 내부 IP 주소와 포트에만 일치할 수 있습니다.

네트워크 요청의 원래 IP와 포트를 기준으로 트래픽을 일치시키려면 [`conntrack` iptables 확장](https://ipset.netfilter.org/iptables-extensions.man.html#lbAO)을 사용해야 합니다. 예를 들면 다음과 같습니다.

```console
$ sudo iptables -I DOCKER-USER -p tcp -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
$ sudo iptables -I DOCKER-USER -p tcp -m conntrack --ctorigdst 198.51.100.2 --ctorigdstport 80 -j ACCEPT
```

!!! important "Important"

    `conntrack` 확장을 사용하면 성능이 저하될 수 있습니다.

### 호스트 인터페이스 간 포워딩 허용하기

Docker가 `filter` 테이블에 있는 `FORWARD` 체인의 기본 정책을 `DROP`으로 설정했다면, `DOCKER-USER`의 규칙을 사용해 호스트 인터페이스 간의 포워딩을 허용할 수 있습니다. 예를 들면 다음과 같습니다.

```console
$ iptables -I DOCKER-USER -i src_if -o dst_if -j ACCEPT
```

### 컨테이너에 대한 외부 연결 제한하기

기본적으로 모든 외부 소스 IP가 Docker 호스트의 주소에 게시된 포트에 연결할 수 있습니다.

특정 IP나 네트워크만 컨테이너에 접근할 수 있게 하려면 `DOCKER-USER` 필터 체인의 맨 위에 부정 규칙을 삽입합니다. 예를 들어 다음 규칙은 `192.0.2.2`를 제외한 모든 IP 주소의 패킷을 버립니다.

```console
$ iptables -I DOCKER-USER -i ext_if ! -s 192.0.2.2 -j DROP
```

`ext_if`를 호스트의 실제 외부 인터페이스에 맞게 변경해야 합니다. 대신 소스 서브넷의 연결을 허용할 수도 있습니다. 다음 규칙은 서브넷 `192.0.2.0/24`의 접근만 허용합니다.

```console
$ iptables -I DOCKER-USER -i ext_if ! -s 192.0.2.0/24 -j DROP
```

마지막으로 `--src-range`를 사용해 허용할 IP 주소 범위를 지정할 수 있습니다(`--src-range`나 `--dst-range`를 사용할 때는 `-m iprange`도 추가해야 한다는 점을 기억하세요).

```console
$ iptables -I DOCKER-USER -m iprange -i ext_if ! --src-range 192.0.2.1-192.0.2.3 -j DROP
```

`-s`나 `--src-range`를 `-d`나 `--dst-range`와 결합해 소스와 대상을 모두 제어할 수 있습니다. 예를 들어 Docker 호스트의 주소가 `2001:db8:1111::2`와 `2001:db8:2222::2`이면, `2001:db8:1111::2`에만 적용되는 규칙을 만들고 `2001:db8:2222::2`는 열어 둘 수 있습니다.

허용된 외부 주소 범위 밖의 서버가 보내는 응답을 허용해야 할 수도 있습니다. 예를 들어 컨테이너는 컨테이너의 서비스에 접근할 수 없는 호스트로 DNS나 HTTP 요청을 보낼 수 있습니다. 다음 규칙은 다른 규칙이 이미 허용한 흐름에 속하는 모든 수신 또는 발신 패킷을 허용합니다. 외부 주소 범위의 접근을 제한하는 `DROP` 규칙 앞에 배치해야 합니다.

```console
$ iptables -I DOCKER-USER -m state --state RELATED,ESTABLISHED -j ACCEPT
```

iptables 구성과 고급 사용법에 대한 자세한 내용은 [Netfilter.org HOWTO](https://www.netfilter.org/documentation/HOWTO/NAT-HOWTO.html)를 참고하세요.
