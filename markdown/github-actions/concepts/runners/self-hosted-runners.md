<!-- 원문: https://docs.github.com/en/actions/concepts/runners/self-hosted-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너

러너를 직접 호스팅하고 GitHub Actions 워크플로에서 작업을 실행하는 환경을 사용자 지정할 수 있습니다.

자체 호스팅 러너는 자신의 인프라에서 GitHub Actions의 작업을 실행하기 위해 직접 배포하고 관리하는 시스템입니다.

자체 호스팅 러너의 특징은 다음과 같습니다.

- GitHub 호스팅 러너보다 하드웨어, 운영 체제, 소프트웨어 도구를 더 많이 제어할 수 있습니다. 운영 체제와 다른 모든 소프트웨어를 업데이트할 책임은 사용자에게 있다는 점에 유의하세요.
- 회사가 이미 유지 관리하고 비용을 지불하고 있는 머신과 서비스를 사용할 수 있습니다.
- GitHub Actions에서 무료로 사용할 수 있지만, 러너 머신을 유지 관리하는 비용은 사용자가 부담합니다.
- 더 큰 작업을 실행할 처리 능력이나 메모리, 로컬 네트워크에서 사용할 수 있는 소프트웨어 설치 등 필요에 맞는 사용자 지정 하드웨어 구성을 만들 수 있습니다.
- 자동 업데이트는 자체 호스팅 러너 애플리케이션에만 제공되며, 러너의 자동 업데이트를 비활성화할 수 있습니다.
- 작업을 실행할 때마다 깨끗한 인스턴스가 필요하지 않습니다.
- 물리 머신, 가상 머신, 컨테이너, 온프레미스, 클라우드 어디에나 둘 수 있습니다.

자체 호스팅 러너는 관리 계층의 어느 수준에서나 사용할 수 있습니다. 리포지토리 수준 러너는 단일 리포지토리 전용이고, 조직 수준 러너는 조직에 있는 여러 리포지토리의 작업을 처리할 수 있습니다. 조직 소유자는 리포지토리 수준 자체 호스팅 러너를 만들 수 있는 리포지토리를 선택할 수 있습니다. [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#limiting-the-use-of-self-hosted-runners)를 참고하세요. 마지막으로, 엔터프라이즈 수준 러너는 엔터프라이즈 계정의 여러 조직에 할당할 수 있습니다.

## 다음 단계

작업 공간에 자체 호스팅 러너를 설정하려면 [자체 호스팅 러너 추가하기](../../how-tos/manage-runners/self-hosted-runners/add-runners.md)를 참고하세요.

자체 호스팅 러너의 요구 사항과 지원되는 소프트웨어 및 하드웨어에 대한 정보는 [자체 호스팅 러너 레퍼런스](../../reference/runners/self-hosted-runners.md)를 참고하세요.
