<!-- 원문: https://docs.docker.com/engine/network/packet-filtering-firewalls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 패킷 필터링과 방화벽

Linux에서 Docker는 네트워크 격리, [포트 게시](port-publishing.md), 필터링을 구현하기 위해 방화벽 규칙을 만듭니다.

이 규칙은 Docker 브리지 네트워크가 올바르게 동작하는 데 필요하므로 Docker가 만든 규칙을 수정해서는 안 됩니다.

이 페이지에서는 포트 게시와 NAT/매스커레이딩을 포함한 기능을 구현하는 Docker의 방화벽 규칙을 제어하는 옵션을 설명합니다.

!!! note "Note"

    Docker는 브리지 네트워크에 대해 방화벽 규칙을 만듭니다.

    `ipvlan`, `macvlan`, `host` 네트워킹에는 규칙이 만들어지지 않습니다.

## 방화벽 백엔드

기본적으로 Docker Engine은 iptables를 사용해 방화벽 규칙을 만듭니다. [iptables와 Docker](firewall-iptables.md)를 참고하세요. nftables도 지원합니다. [nftables와 Docker](firewall-nftables.md)를 참고하세요.

브리지 네트워크의 경우 iptables와 nftables는 기능이 같습니다.

Docker Engine 옵션 `firewall-backend`를 사용해 iptables와 nftables 가운데 무엇을 사용할지 선택할 수 있습니다. [데몬 구성](https://docs.docker.com/reference/cli/dockerd/)을 참고하세요.

## 라우터에서 Docker 사용하기

Linux에서 Docker는 호스트에 "IP 포워딩"이 활성화되어 있어야 합니다. 그래서 Docker는 시작할 때 `sysctl` 설정 `net.ipv4.ip_forward`와 `net.ipv6.conf.all.forwarding`이 아직 활성화되어 있지 않으면 활성화합니다. 이때 명시적으로 허용되지 않은 전달 패킷을 버리도록 방화벽도 구성합니다.

Docker가 기본 포워딩 정책을 "drop"으로 설정하면 Docker 호스트가 라우터로 동작하지 못하게 됩니다. 라우터 기능이 필요하지 않다면 IP 포워딩이 활성화되어 있을 때 권장하는 설정입니다.

Docker가 포워딩 정책을 "drop"으로 설정하지 못하게 하려면 `/etc/docker/daemon.json`에 `"ip-forward-no-drop": true`를 포함하거나 `dockerd` 명령줄에 `--ip-forward-no-drop` 옵션을 추가합니다.

!!! note "Note"

    실험적 nftables 백엔드에서 Docker는 IP 포워딩을 직접 활성화하지 않으며 기본 "drop" nftables 정책도 만들지 않습니다. [iptables에서 nftables로 마이그레이션하기](firewall-nftables.md#migrating-from-iptables-to-nftables)를 참고하세요.

## Docker가 방화벽 규칙을 조작하지 못하게 하기

[데몬 구성](https://docs.docker.com/reference/cli/dockerd/)에서 `iptables`나 `ip6tables` 키를 `false`로 설정하면 Docker가 대부분의 `iptables` 또는 `nftables` 규칙을 만들지 않습니다. 하지만 이 옵션은 대부분의 사용자에게 적합하지 않으며 Docker Engine의 컨테이너 네트워킹을 망가뜨릴 가능성이 높습니다.

예를 들어 Docker의 방화벽을 비활성화하고 대체 규칙이 없으면, 브리지 네트워크의 컨테이너는 매스커레이딩으로 인터넷 호스트에 접근할 수 없지만 모든 포트가 로컬 네트워크의 호스트에서 접근할 수 있게 됩니다.

Docker가 방화벽 규칙을 만드는 것을 완전히 막을 수는 없으며, 사후에 규칙을 만드는 것은 매우 복잡하고 이 안내의 범위를 벗어납니다.

## firewalld와의 통합

`iptables`나 `ip6tables` 옵션을 `true`로 설정해 Docker를 실행하고 시스템에 [firewalld](https://firewalld.org)가 활성화되어 있으면, Docker는 일반적인 iptables 또는 nftables 규칙 외에 대상이 `ACCEPT`인 `docker`라는 `firewalld` 영역을 만듭니다.

Docker가 만든 모든 브리지 네트워크 인터페이스(예: `docker0`)는 `docker` 영역에 삽입됩니다.

또한 Docker는 `ANY` 영역에서 `docker` 영역으로의 포워딩을 허용하는 `docker-forwarding`이라는 포워딩 정책을 만듭니다.

## Docker와 ufw

[Uncomplicated Firewall](https://launchpad.net/ufw)(ufw)은 Ubuntu와 함께 제공되는 프런트엔드이며 방화벽 규칙을 관리할 수 있게 합니다. Docker와 ufw는 서로 호환되지 않는 방식으로 방화벽 규칙을 사용합니다.

Docker를 사용해 컨테이너의 포트를 게시하면 그 컨테이너와 주고받는 트래픽은 ufw 방화벽 설정을 거치기 전에 방향이 바뀝니다. Docker는 `nat` 테이블에서 컨테이너 트래픽을 라우팅하므로, 패킷은 ufw가 사용하는 `INPUT`과 `OUTPUT` 체인에 도달하기 전에 방향이 바뀝니다. 패킷은 방화벽 규칙이 적용되기 전에 라우팅되므로 사실상 방화벽 구성이 무시됩니다.
