<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너 추가하기

리포지토리, 조직 또는 엔터프라이즈에 자체 호스팅 러너를 추가할 수 있습니다.

!!! warning "Warning"

    자체 호스팅 러너는 비공개 리포지토리에서만 사용하는 것이 좋습니다. 공개 리포지토리의 포크가 워크플로에서 코드를 실행하는 풀 리퀘스트를 만들어 자체 호스팅 러너 머신에서 위험한 코드를 실행할 수 있기 때문입니다.

    자세한 내용은 [안전한 사용 레퍼런스](../../../reference/security/secure-use.md)를 참고하세요.

## 사전 요구 사항

자체 호스팅 러너를 추가하기 전에 자체 호스팅 러너가 무엇이고 어떻게 작동하는지 이해해야 합니다. [자체 호스팅 러너](../../../concepts/runners/self-hosted-runners.md)를 참고하세요.

또한 다음 요구 사항을 충족해야 합니다.

- 환경에서 자체 호스팅 러너로 사용할 머신에 액세스할 수 있어야 합니다.

## 리포지토리에 자체 호스팅 러너 추가하기

단일 리포지토리에 자체 호스팅 러너를 추가할 수 있습니다. 사용자 리포지토리에 자체 호스팅 러너를 추가하려면 리포지토리 소유자여야 합니다. 조직 리포지토리의 경우 조직 소유자이거나 리포지토리에 대한 관리자 액세스 권한이 있어야 합니다.

REST API로 자체 호스팅 러너를 추가하는 방법에 대한 자세한 내용은 [자체 호스팅 러너용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/self-hosted-runners)를 참고하세요.

!!! note "Note"

    조직 소유자는 리포지토리 수준 자체 호스팅 러너를 만들 수 있는 리포지토리를 선택할 수 있습니다.

    자세한 내용은 [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#limiting-the-use-of-self-hosted-runners)를 참고하세요.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. **New self-hosted runner**를 클릭합니다.
1. 자체 호스팅 러너 머신의 운영 체제 이미지와 아키텍처를 선택합니다.

    ![운영 체제와 아키텍처 선택 화면의 스크린샷. 이러한 옵션이 진한 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../../github-actions/img/help/actions/creating-selfhosted-runner.png.webp)

1. 러너 애플리케이션을 다운로드해 자체 호스팅 러너 머신에 설치하는 방법을 보여 주는 안내가 표시됩니다.

    자체 호스팅 러너 머신에서 셸을 열고 표시된 순서대로 각 셸 명령을 실행합니다.

    !!! note "Note"

        Windows에서 자체 호스팅 러너 애플리케이션을 서비스로 설치하려면 관리자 권한으로 셸을 열어야 합니다. 또한 Windows 시스템 계정이 러너 디렉터리에 액세스할 수 있도록 자체 호스팅 러너 애플리케이션의 디렉터리로 `C:\actions-runner`를 사용하는 것이 좋습니다.

    안내에 따라 다음 작업을 완료합니다.

    - 자체 호스팅 러너 애플리케이션 다운로드 및 압축 풀기
    - `config` 스크립트를 실행해 자체 호스팅 러너 애플리케이션을 구성하고 GitHub Actions에 등록하기. `config` 스크립트에는 대상 URL과 요청을 인증하기 위해 자동으로 생성되는 시간 제한 토큰이 필요합니다. 토큰은 한 시간 후에 만료됩니다.

        - Windows에서는 `config` 스크립트가 자체 호스팅 러너 애플리케이션을 서비스로 설치할지도 묻습니다. Linux와 macOS에서는 러너 추가를 마친 후 서비스를 설치할 수 있습니다. 자세한 내용은 [자체 호스팅 러너 애플리케이션을 서비스로 구성하기](configure-the-application.md)를 참고하세요.

    - 자체 호스팅 러너 애플리케이션을 실행해 머신을 GitHub Actions에 연결하기

### 자체 호스팅 러너가 정상적으로 추가되었는지 확인하기

자체 호스팅 러너를 추가하는 단계를 완료하면 러너와 그 상태가 "Runners" 아래에 나열됩니다.

러너가 작업을 수락하려면 자체 호스팅 러너 애플리케이션이 활성 상태여야 합니다. 러너 애플리케이션이 GitHub에 연결되어 작업을 받을 준비가 되면 머신의 터미널에 다음 메시지가 표시됩니다.

```shell
√ Connected to GitHub

2019-10-24 05:45:56Z: Listening for Jobs
```

자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](monitor-and-troubleshoot.md)을 참고하세요.

## 조직에 자체 호스팅 러너 추가하기

조직 수준에서 자체 호스팅 러너를 추가할 수 있으며, 이 러너는 조직의 여러 리포지토리에 대한 작업을 처리하는 데 사용할 수 있습니다. 조직에 자체 호스팅 러너를 추가하려면 조직 소유자여야 합니다. REST API로 자체 호스팅 러너를 추가하는 방법에 대한 자세한 내용은 [자체 호스팅 러너용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/self-hosted-runners)를 참고하세요.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.
1. **New runner**를 클릭한 다음 **New self-hosted runner**를 클릭합니다.
1. 자체 호스팅 러너 머신의 운영 체제 이미지와 아키텍처를 선택합니다.

    ![운영 체제와 아키텍처 선택 화면의 스크린샷. 이러한 옵션이 진한 주황색 윤곽선으로 강조 표시되어 있습니다.](../../../../../github-actions/img/help/actions/creating-selfhosted-runner.png.webp)

1. 러너 애플리케이션을 다운로드해 자체 호스팅 러너 머신에 설치하는 방법을 보여 주는 안내가 표시됩니다.

    자체 호스팅 러너 머신에서 셸을 열고 표시된 순서대로 각 셸 명령을 실행합니다.

    !!! note "Note"

        Windows에서 자체 호스팅 러너 애플리케이션을 서비스로 설치하려면 관리자 권한으로 셸을 열어야 합니다. 또한 Windows 시스템 계정이 러너 디렉터리에 액세스할 수 있도록 자체 호스팅 러너 애플리케이션의 디렉터리로 `C:\actions-runner`를 사용하는 것이 좋습니다.

    안내에 따라 다음 작업을 완료합니다.

    - 자체 호스팅 러너 애플리케이션 다운로드 및 압축 풀기
    - `config` 스크립트를 실행해 자체 호스팅 러너 애플리케이션을 구성하고 GitHub Actions에 등록하기. `config` 스크립트에는 대상 URL과 요청을 인증하기 위해 자동으로 생성되는 시간 제한 토큰이 필요합니다. 토큰은 한 시간 후에 만료됩니다.

        - Windows에서는 `config` 스크립트가 자체 호스팅 러너 애플리케이션을 서비스로 설치할지도 묻습니다. Linux와 macOS에서는 러너 추가를 마친 후 서비스를 설치할 수 있습니다. 자세한 내용은 [자체 호스팅 러너 애플리케이션을 서비스로 구성하기](configure-the-application.md)를 참고하세요.

    - 자체 호스팅 러너 애플리케이션을 실행해 머신을 GitHub Actions에 연결하기

### 자체 호스팅 러너가 정상적으로 추가되었는지 확인하기

자체 호스팅 러너를 추가하는 단계를 완료하면 러너와 그 상태가 "Runners" 아래에 나열됩니다.

러너가 작업을 수락하려면 자체 호스팅 러너 애플리케이션이 활성 상태여야 합니다. 러너 애플리케이션이 GitHub에 연결되어 작업을 받을 준비가 되면 머신의 터미널에 다음 메시지가 표시됩니다.

```shell
√ Connected to GitHub

2019-10-24 05:45:56Z: Listening for Jobs
```

자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](monitor-and-troubleshoot.md)을 참고하세요.

!!! note "Note"

    보안상의 이유로 공개 리포지토리는 기본적으로 러너 그룹의 러너를 사용할 수 없지만, 러너 그룹의 설정에서 이를 재정의할 수 있습니다. 자세한 내용은 [그룹으로 자체 호스팅 러너 접근 관리하기](manage-access.md#changing-which-repositories-can-access-a-runner-group)를 참고하세요.

## 엔터프라이즈에 자체 호스팅 러너 추가하기

GitHub Enterprise Cloud를 사용하는 경우 엔터프라이즈에 자체 호스팅 러너를 추가할 수 있으며, 이 러너를 여러 조직에 할당할 수 있습니다. 조직 소유자는 러너를 사용할 수 있는 리포지토리를 제어할 수 있습니다. 자세한 내용은 [GitHub Enterprise Cloud 문서](#adding-a-self-hosted-runner-to-an-enterprise)를 참고하세요.

## 다음 단계

자동화를 설정해 자체 호스팅 러너의 수를 확장할 수 있습니다. 자세한 내용은 [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md#autoscaling)를 참고하세요.
