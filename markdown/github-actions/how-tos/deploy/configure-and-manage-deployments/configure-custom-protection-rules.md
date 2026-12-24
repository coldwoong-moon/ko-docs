<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/configure-custom-protection-rules | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사용자 지정 배포 보호 규칙 구성하기

GitHub Apps를 사용해 타사 시스템으로 배포를 보호하는 작업을 자동화하세요.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    사용자 지정 배포 보호 규칙은 모든 요금제의 공개 리포지토리에서 사용할 수 있습니다. 비공개 또는 내부 리포지토리에서 사용자 지정 배포 보호 규칙에 액세스하려면 GitHub Enterprise를 사용해야 합니다. [GitHub 요금제](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)를 참고하세요.

!!! note "Note"

    사용자 지정 배포 보호 규칙은 현재 공개 미리 보기이며 변경될 수 있습니다.

## 사용자 지정 배포 보호 규칙 정보

사용자 지정 배포 보호 규칙은 GitHub Apps로 구동됩니다. 배포 보호 규칙을 구성하고 리포지토리에 설치하면 리포지토리의 모든 환경에서 활성화할 수 있습니다.

환경에서 사용자 지정 배포 보호 규칙을 활성화하면, 워크플로 단계가 그 환경을 대상으로 할 때마다 배포 보호 규칙이 자동으로 실행됩니다. 배포에 환경을 대상으로 지정하는 방법에 대한 자세한 내용은 [배포용 환경 관리하기](manage-environments.md)를 참고하세요.

사용자 지정 배포 보호 규칙이 트리거되면 웹훅 이벤트 응답을 최대 30일 동안 기다린 후 시간이 초과되고 워크플로 작업이 실패합니다.

자체 사용자 지정 배포 보호 규칙을 만드는 방법에 대한 자세한 내용은 [사용자 지정 배포 보호 규칙 만들기](create-custom-protection-rules.md)를 참고하세요.

!!! note "Note"

    리포지토리에는 GitHub Apps 기반 배포 보호 규칙을 원하는 수만큼 설치할 수 있습니다. 하지만 한 환경에서 동시에 활성화할 수 있는 배포 보호 규칙은 최대 6개입니다.

## 기존 사용자 지정 배포 보호 규칙 사용하기

자체 사용자 지정 배포 보호 규칙을 만들거나 기존 사용자 지정 배포 보호 규칙을 사용할 수 있습니다.

다음은 배포 보호 규칙에 대한 공식 파트너 구현의 목록입니다.

- Datadog: Datadog 모니터를 사용해 GitHub Actions 배포 워크플로에 보호 규칙을 적용할 수 있습니다. 자세한 내용은 Datadog 문서의 [Gating your GitHub Actions Deployments with Datadog Monitors](https://docs.datadoghq.com/continuous_integration/guides/github_gating/)를 참고하세요.
- Honeycomb: Honeycomb으로 보내는 데이터를 기반으로 배포를 거부하거나 승인하는 임계값을 정의할 수 있습니다. 자세한 내용은 GitHub Marketplace의 [Honeycomb 앱](https://github.com/apps/honeycomb-io)을 참고하세요.
- New Relic: 자세한 내용은 GitHub Marketplace의 [New Relic 앱](https://github.com/apps/new-relic-gate)을 참고하세요.
- NCM NodeSource: 자세한 내용은 GitHub Marketplace의 [NCM NodeSource 앱](https://github.com/apps/ncm-nodesource)을 참고하세요.
- ServiceNow: 자세한 내용은 ServiceNow 문서의 [GitHub integration with DevOps Change Velocity](https://www.servicenow.com/docs/bundle/utah-devops/page/product/enterprise-dev-ops/concept/github-integration-dev-ops.html)를 참고하세요.

## 사전 요구 사항

리포지토리의 모든 환경에서 사용자 지정 배포 보호 규칙을 사용하려면 먼저 리포지토리에 그 규칙을 설치해야 합니다. 자세한 내용은 [자신의 GitHub App 설치하기](https://docs.github.com/en/apps/using-github-apps/installing-your-own-github-app)를 참고하세요.

리포지토리에 사용자 지정 배포 보호 규칙을 설치한 후에는 규칙을 적용하려는 각 환경에서 활성화해야 합니다.

## 환경에 사용자 지정 배포 보호 규칙 활성화하기

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

1. 왼쪽 사이드바에서 **Environments**를 클릭합니다.
1. 구성하려는 환경을 선택합니다.
1. "Deployment protection rules"에서 환경에 활성화하려는 각 사용자 지정 배포 보호 규칙 옆의 확인란을 선택합니다.
1. **Save protection rules**를 클릭합니다.

환경에 사용자 지정 배포 보호 규칙을 활성화하면, 워크플로가 그 환경을 참조하는 작업에 도달할 때마다 규칙이 자동으로 실행됩니다. 배포의 세부 정보를 검토해 배포에 대한 승인이나 거부의 결과를 확인할 수 있습니다. 자세한 내용은 [배포 검토하기](review-deployments.md)를 참고하세요.
