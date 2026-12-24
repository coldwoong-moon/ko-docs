<!-- 원문: https://docs.github.com/en/actions/concepts/runners/private-networking | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub 호스팅 러너의 프라이빗 네트워킹

GitHub 호스팅 러너를 패키지 레지스트리, 시크릿 관리자, 기타 온프레미스 서비스 등 프라이빗 네트워크의 리소스에 연결할 수 있습니다.

## GitHub 호스팅 러너 네트워킹 소개

기본적으로 GitHub 호스팅 러너는 공용 인터넷에 접근할 수 있습니다. 하지만 이러한 러너가 패키지 레지스트리, 시크릿 관리자, 기타 온프레미스 서비스 같은 프라이빗 네트워크의 리소스에 접근해야 할 수도 있습니다.

GitHub 호스팅 러너는 모든 GitHub 고객이 공유합니다. 하지만 프라이빗 네트워킹을 사용하면, 호스팅 러너가 워크플로를 실행하는 동안 자신의 프라이빗 네트워크와 리소스에 연결하는 데만 사용되도록 구성할 수 있습니다.

이러한 접근을 구성하는 몇 가지 방법이 있으며, 각 방법에는 서로 다른 장단점이 있습니다.

## OIDC로 API 게이트웨이 사용하기

GitHub Actions에서는 OpenID Connect(OIDC) 토큰을 사용해 GitHub Actions 외부에서 워크플로를 인증할 수 있습니다. 자세한 내용은 [OIDC로 API 게이트웨이 사용하기](../../how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-oidc.md)를 참고하세요.

## WireGuard로 네트워크 오버레이 만들기

API 게이트웨이용 인프라를 별도로 유지 관리하고 싶지 않다면, 러너와 프라이빗 네트워크의 서비스 양쪽에서 WireGuard를 실행해 둘 사이에 오버레이 네트워크를 만들 수 있습니다. 자세한 내용은 [WireGuard로 네트워크 오버레이 만들기](../../how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-wireguard.md)를 참고하세요.

## Azure Virtual Network(VNET) 사용하기

Azure VNET에서 GitHub 호스팅 러너를 사용할 수 있습니다. 이렇게 하면 러너의 네트워킹 정책을 완전히 제어하면서 CI/CD에 GitHub가 관리하는 인프라를 사용할 수 있습니다. Azure VNET에 대한 자세한 내용은 Azure 문서의 [What is Azure Virtual Network?](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview)를 참고하세요.

GitHub Team 요금제를 사용하는 조직 소유자는 조직 수준에서 GitHub 호스팅 러너용 Azure 프라이빗 네트워킹을 구성할 수 있습니다. 자세한 내용은 [조직의 GitHub 호스팅 러너용 Azure 프라이빗 네트워킹 소개](https://docs.github.com/en/organizations/managing-organization-settings/about-azure-private-networking-for-github-hosted-runners-in-your-organization)를 참고하세요.
