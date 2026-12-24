<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-wireguard | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# WireGuard로 네트워크 오버레이 만들기

러너와 프라이빗 네트워크의 서비스 사이에 오버레이 네트워크를 만들 수 있습니다.

## WireGuard로 네트워크 오버레이 만들기

API 게이트웨이를 위한 별도의 인프라를 유지 관리하고 싶지 않다면 양쪽에서 WireGuard를 실행해 러너와 프라이빗 네트워크의 서비스 사이에 오버레이 네트워크를 만들 수 있습니다.

이 방식에는 여러 가지 단점이 있습니다.

- 비공개 서비스에서 실행 중인 WireGuard에 도달하려면 워크플로가 참조할 수 있는 잘 알려진 IP 주소와 포트가 필요합니다. 이는 공용 IP 주소와 포트, 네트워크 게이트웨이의 포트 매핑 또는 DNS를 동적으로 업데이트하는 서비스일 수 있습니다.
- WireGuard는 기본적으로 NAT 통과를 처리하지 않으므로 이 서비스를 제공할 방법을 찾아야 합니다.
- 이 연결은 일대일이므로 고가용성이나 높은 처리량이 필요하면 WireGuard 위에 직접 구축해야 합니다.
- 러너와 비공개 서비스 모두에 대한 키를 생성하고 안전하게 저장해야 합니다. WireGuard는 UDP를 사용하므로 네트워크가 UDP 트래픽을 지원해야 합니다.

장점도 있습니다. 기존 서버에서 WireGuard를 실행할 수 있어 별도의 인프라를 유지 관리할 필요가 없으며, GitHub 호스팅 러너에서 잘 지원됩니다.

## 예: WireGuard 구성하기

이 예제 워크플로는 비공개 서비스에 연결하도록 WireGuard를 구성합니다.

이 예에서 프라이빗 네트워크에서 실행되는 WireGuard 인스턴스의 구성은 다음과 같습니다.

- 오버레이 네트워크 IP 주소 `192.168.1.1`
- 공용 IP 주소와 포트 `1.2.3.4:56789`
- 공개 키 `examplepubkey1234...`

GitHub Actions 러너의 WireGuard 인스턴스 구성은 다음과 같습니다.

- 오버레이 네트워크 IP 주소 `192.168.1.2`
- `WIREGUARD_PRIVATE_KEY` 아래에 GitHub Actions 시크릿으로 저장된 개인 키

```yaml
name: WireGuard example

on:
  workflow_dispatch:

jobs:
  wireguard_example:
    runs-on: ubuntu-latest
    steps:
      - run: sudo apt install wireguard

      - run: echo "${{ secrets.WIREGUARD_PRIVATE_KEY }}" > privatekey

      - run: sudo ip link add dev wg0 type wireguard

      - run: sudo ip address add dev wg0 192.168.1.2 peer 192.168.1.1

      - run: sudo wg set wg0 listen-port 48123 private-key privatekey peer examplepubkey1234... allowed-ips 0.0.0.0/0 endpoint 1.2.3.4:56789

      - run: sudo ip link set up dev wg0

      - run: curl -vvv http://192.168.1.1
```

자세한 내용은 [WireGuard의 Quick Start](https://www.wireguard.com/quickstart/)를 참고하고, 키를 안전하게 저장하는 방법은 [GitHub Actions에서 시크릿 사용하기](../../../write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

### Tailscale을 사용해 네트워크 오버레이 만들기

Tailscale은 WireGuard를 기반으로 만들어진 상용 제품입니다. 이 옵션은 WireGuard와 매우 비슷하지만, Tailscale은 오픈 소스 구성 요소라기보다 완전한 제품 경험에 가깝습니다.

단점은 WireGuard와 비슷합니다. 연결이 일대일이므로 고가용성이나 높은 처리량을 위해 추가 작업이 필요할 수 있습니다. 여전히 키를 생성하고 안전하게 저장해야 합니다. 프로토콜도 여전히 UDP이므로 네트워크가 UDP 트래픽을 지원해야 합니다.

하지만 WireGuard에 비해 몇 가지 장점이 있습니다. NAT 통과가 내장되어 있어 공용 인터넷에 포트를 노출할 필요가 없습니다. 또한 Tailscale은 오버레이 네트워크에 연결하는 단계가 하나뿐인 GitHub Actions 워크플로를 제공하므로, 이러한 옵션 중 가장 빠르게 설정하고 실행할 수 있습니다.

자세한 내용은 [Tailscale GitHub Action](https://github.com/tailscale/github-action)을 참고하고, 키를 안전하게 저장하는 방법은 [GitHub Actions에서 시크릿 사용하기](../../../write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.
