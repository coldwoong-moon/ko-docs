<!-- 원문: https://docs.docker.com/engine/swarm/swarm-tutorial/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 모드 시작하기

이 튜토리얼에서는 Docker Engine Swarm 모드의 기능을 소개합니다. 시작하기 전에 [핵심 개념](../key-concepts.md)을 익혀 두는 것이 좋습니다.

이 튜토리얼은 다음 과정을 안내합니다.

* Swarm 모드에서 Docker Engine 클러스터 초기화하기
* Swarm에 노드 추가하기
* Swarm에 애플리케이션 서비스 배포하기
* 모든 것이 실행된 후 Swarm 관리하기

이 튜토리얼에서는 터미널 창의 명령줄에 입력하는 Docker Engine CLI 명령을 사용합니다.

Docker를 처음 사용한다면 [Docker Engine 소개](../../index.md)를 참고하세요.

## 설정

이 튜토리얼을 실행하려면 다음이 필요합니다.

- [설정](#set-up)

    - [네트워크로 연결된 호스트 머신 세 대](#three-networked-host-machines)

        - [Linux 머신에 Docker Engine 설치하기](#install-docker-engine-on-linux-machines)

    - [매니저 머신의 IP 주소](#the-ip-address-of-the-manager-machine)
    - [호스트 간에 프로토콜과 포트 열기](#open-protocols-and-ports-between-the-hosts)

- [다음 단계](#next-steps)

### 네트워크로 연결된 호스트 머신 세 대

이 튜토리얼에는 Docker가 설치되어 있고 네트워크를 통해 통신할 수 있는 Linux 호스트 세 대가 필요합니다. 물리 머신, 가상 머신, Amazon EC2 인스턴스이거나 다른 방식으로 호스팅될 수 있습니다.

이 머신 중 한 대는 매니저(`manager1`)이고 두 대는 워커(`worker1`과 `worker2`)입니다.

!!! note "Note"

    단일 노드 Swarm을 테스트하기 위해서도 튜토리얼의 많은 단계를 따라 할 수 있으며, 이 경우 호스트 한 대만 필요합니다. 다중 노드 명령은 동작하지 않지만 Swarm을 초기화하고, 서비스를 만들고, 확장할 수 있습니다.

#### Linux 머신에 Docker Engine 설치하기

Linux 기반 물리 컴퓨터나 클라우드에서 제공하는 컴퓨터를 호스트로 사용한다면 플랫폼에 맞는 [Linux 설치 지침](../../install/index.md)을 따르기만 하면 됩니다. 머신 세 대를 가동하면 준비가 끝납니다. Linux 머신에서 단일 노드와 다중 노드 Swarm 시나리오를 모두 테스트할 수 있습니다.

### 매니저 머신의 IP 주소

IP 주소는 호스트 운영 체제가 사용할 수 있는 네트워크 인터페이스에 할당되어야 합니다. Swarm의 모든 노드는 이 IP 주소로 매니저에 연결해야 합니다.

다른 노드가 IP 주소로 매니저 노드에 연결하므로 고정 IP 주소를 사용해야 합니다.

사용 가능한 네트워크 인터페이스 목록을 보려면 Linux에서는 `ip addr`을, macOS에서는 `ifconfig`를 실행합니다.

이 튜토리얼에서는 `manager1` : `192.168.99.100`을 사용합니다.

### 호스트 간에 프로토콜과 포트 열기

다음 포트를 사용할 수 있어야 합니다. 일부 시스템에서는 이 포트가 기본적으로 열려 있습니다.

* 매니저 노드와의 통신과 매니저 노드 간 통신용 `2377`번 포트 TCP
* 오버레이 네트워크 노드 검색용 `7946`번 포트 TCP/UDP
* 오버레이 네트워크 트래픽용 `4789`번 포트 UDP(구성 가능)

암호화를 사용하는 오버레이 네트워크(`--opt encrypted`)를 만들 계획이라면 IP 프로토콜 50(IPSec ESP) 트래픽이 허용되는지도 확인해야 합니다.

`4789`번 포트는 VXLAN 포트라고도 하는 Swarm 데이터 경로 포트의 기본값입니다. VXLAN은 인증을 제공하지 않으므로 신뢰할 수 없는 트래픽이 이 포트에 도달하지 못하게 하는 것이 중요합니다. 이 포트는 신뢰할 수 있는 네트워크에만 열어야 하며, 경계 방화벽에서는 절대 열면 안 됩니다.

Swarm 트래픽이 지나는 네트워크를 완전히 신뢰할 수 없다면 암호화된 오버레이 네트워크를 사용할 것을 강력히 권장합니다. 암호화된 오버레이 네트워크만 사용한다면 다음과 같은 추가 강화를 권장합니다.

* 암호화를 사용하도록 [기본 인그레스 네트워크를 사용자 지정](../networking.md)합니다.
* 데이터 경로 포트에서 암호화된 패킷만 받아들입니다.

```bash
# Example iptables rule (order and other tools may require customization)
iptables -I INPUT -m udp --dport 4789 -m policy --dir in --pol none -j DROP
```

## 다음 단계

다음으로 Swarm을 만듭니다.

[Swarm 만들기](create-swarm.md)
