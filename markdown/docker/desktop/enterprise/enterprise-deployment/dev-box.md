<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/dev-box/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Microsoft Dev Box

!!! important "Important"

    Microsoft는 Microsoft Dev Box의 서비스 종료를 발표했습니다. 이 서비스는 2026년 9월 14일에 종료 준비 기간에 들어갔으며, 2028년 9월 18일 17:00 UTC에 완전히 종료됩니다. Microsoft는 Windows 365 또는 다른 솔루션으로 전환할 것을 권장합니다. [Microsoft Dev Box 서비스 종료 가이드](https://learn.microsoft.com/en-us/azure/dev-box/dev-box-retirement-guide)를 참고하세요.

    Windows 365 클라우드 PC나 다른 관리형 Windows 머신에 Docker Desktop을 배포하려면 [Intune](use-intune.md)과 함께 [MSI 설치 프로그램](msi-install-and-configure.md)을 사용하세요.

Docker Desktop은 Microsoft Dev Box에서 사용할 수 있도록 미리 구성된 이미지로 Microsoft Azure Marketplace에 제공됩니다. 이를 통해 개발자는 클라우드에 일관된 개발 환경을 빠르게 설정할 수 있습니다.

Microsoft Dev Box는 미리 구성된 클라우드 기반 개발자 워크스테이션을 제공하므로, 로컬 개발 환경을 구성하지 않고도 애플리케이션을 코딩, 빌드, 테스트할 수 있습니다. Microsoft Dev Box용 Docker Desktop 이미지에는 Docker Desktop과 의존성이 미리 설치되어 있어 바로 사용할 수 있는 컨테이너화된 개발 환경을 제공합니다.

## 주요 이점

- Docker Desktop, WSL2 및 의존성이 미리 설치됨
- 모든 팀원에게 동일한 환경 제공
- 일반적인 로컬 머신보다 많은 컴퓨팅과 스토리지
- 사용하지 않는 동안에도 세션 상태 유지
- 기존 Docker 구독으로 사용 가능

## 설정

### 사전 요구 사항

- Azure 구독
- Microsoft Dev Box 접근 권한
- Docker 구독(Pro, Team 또는 Business). 다음 구독 옵션 중 어느 것으로든 Microsoft Dev Box에서 Docker Desktop을 사용할 수 있습니다.

    - 기존 또는 신규 Docker 구독
    - Azure Marketplace에서 구매한 신규 Docker 구독
    - 조직에 SSO가 구성된 Docker Business 구독

### Dev Box에서 Docker Desktop 설정하기

1. Azure Marketplace의 [Docker Desktop for Microsoft Dev Box](https://azuremarketplace.microsoft.com/en-us/marketplace/apps/dockerinc1694120899427.devbox_azuremachine?tab=Overview) 목록으로 이동합니다.
1. **Get It Now**를 선택하여 가상 머신 이미지를 구독에 추가합니다.
1. Azure 워크플로에 따라 설정을 완료합니다.
1. 조직의 환경에 맞게 이미지를 사용하여 VM을 만들거나, Dev Center에 할당하거나, Dev Box Pool을 만듭니다.

### Docker Desktop 활성화하기

Docker Desktop 이미지로 Dev Box가 프로비저닝되면 다음을 수행합니다.

1. Dev Box 인스턴스를 시작합니다.
1. Docker Desktop을 실행합니다.
1. Docker ID로 로그인합니다.

## 지원

다음과 관련된 문제가 있는 경우:

- Docker Desktop 구성, 사용 또는 라이선스: [Docker Support](https://hub.docker.com/support)에서 지원 사례를 생성하세요.
- Dev Box 생성, Azure 포털 구성 또는 네트워킹: Azure 지원팀에 문의하세요.

## 제한 사항

- Microsoft Dev Box는 Windows 10과 11에서만 사용할 수 있습니다(Linux VM은 지원되지 않음).
- 성능은 Dev Box 구성과 네트워크 상태에 따라 다를 수 있습니다.
