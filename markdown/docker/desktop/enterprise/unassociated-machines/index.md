<!-- 원문: https://docs.docker.com/desktop/enterprise/unassociated-machines/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 연결되지 않은 머신 관리하기

**구독:** Team, Business<br>
**대상:** 관리자

조직 소유자는 사용 패턴으로 볼 때 조직에 속할 가능성이 높지만 현재 사용자 계정에 연결되지 않은 Docker Desktop 머신을 파악하고, 보고, 관리할 수 있습니다. 이 셀프서비스 기능은 조직 전체의 Docker Desktop 사용 현황을 파악하고, IT 부서의 개입 없이 사용자 온보딩을 간소화하는 데 도움이 됩니다.

## Docker가 연결되지 않은 머신을 식별하는 방법

Docker는 텔레메트리 데이터를 사용하여 어떤 머신이 조직에 속할 가능성이 높은지 식별합니다.

- 도메인 일치: 조직과 연결된 이메일 도메인으로 로그인한 사용자
- 레지스트리 패턴: 조직에서 사용 중임을 나타내는 컨테이너 레지스트리 접근 패턴 분석

## 연결되지 않은 머신 보기

연결되지 않은 머신에 대한 자세한 정보를 보려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.

머신 목록에는 다음이 표시됩니다.

- 머신 ID(Docker가 생성한 식별자)
- 사용자가 조직에 속하는지 예측하는 데 사용된 레지스트리 주소
- 사용자 이메일(사용자가 로그인한 상태로 Docker Desktop을 사용하는 경우에만 표시됨)
- Docker Desktop 버전
- 운영 체제(OS)
- 마지막 활동 날짜
- 로그인 강제 상태

다음을 수행할 수 있습니다.

- 목록을 CSV로 내보내기
- 개별 머신 또는 여러 머신에 대해 작업 수행

## 연결되지 않은 머신에 로그인 강제 활성화하기

!!! important "Important"

    연결되지 않은 머신에 대한 로그인 강제는 `registry.json`과 구성 프로필을 통해 사용할 수 있는 [조직 수준의 로그인 강제](../enforce-sign-in/index.md)와 다릅니다. 이 로그인 강제는 관리자가 머신 사용자를 식별할 수 있도록 로그인만 요구하므로, 사용자는 어떤 이메일 주소로든 로그인할 수 있습니다. 이미 조직에 속한 사용자만 로그인할 수 있도록 제한하는 더 엄격한 보안 제어는 [로그인 강제](../enforce-sign-in/index.md)를 참고하세요.

로그인 강제는 조직에서 연결되지 않은 머신을 누가 사용하는지 식별하는 데 도움이 됩니다. 강제를 활성화하면 이러한 머신의 사용자는 Docker Desktop에 로그인해야 합니다. 사용자가 로그인하면 이메일 주소가 Unassociated 목록에 나타나며, 이후 해당 사용자를 조직에 추가할 수 있습니다.

다음 두 가지 방법으로 로그인 강제를 활성화할 수 있습니다.

- 조직의 연결되지 않은 모든 머신에 대해
- 연결되지 않은 개별 머신에 대해

### 연결되지 않은 모든 머신에 대해 활성화하기

연결되지 않은 모든 머신에 로그인 강제를 활성화하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.
1. **Enforce sign-in** 토글을 켭니다.
1. 팝업 창에서 **Require sign-in**을 선택하여 확인합니다.

연결되지 않은 모든 머신의 **Sign-in required** 상태가 **Yes**로 업데이트됩니다.

로그인 강제는 Docker Desktop이 다시 시작된 후에만 적용됩니다. 사용자는 다음에 다시 시작할 때까지 Docker Desktop을 계속 사용할 수 있습니다.

!!! note "Note"

    연결되지 않은 모든 머신에 로그인 강제를 활성화하면, 이후 새로 감지되는 머신에도 로그인 강제가 자동으로 활성화됩니다.

### 연결되지 않은 개별 머신에 대해 활성화하기

연결되지 않은 개별 머신에 로그인 강제를 활성화하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.
1. 로그인 강제를 활성화할 머신을 찾습니다.
1. **Actions** 메뉴를 선택하고 **Turn on sign-in enforcement**를 선택합니다.
1. 팝업 창에서 **Require sign-in**을 선택하여 확인합니다.

해당 머신의 **Sign-in required** 상태가 **Yes**로 업데이트됩니다.

### 로그인이 강제되면 일어나는 일

로그인 강제를 활성화하면 다음과 같이 됩니다.

- 사용자가 Docker Desktop을 열면 로그인 프롬프트가 표시됩니다. Docker Desktop을 계속 사용하려면 로그인해야 합니다.
- 사용자 이메일 주소가 **Unassociated** 목록에 나타납니다.
- 사용자를 조직에 추가할 수 있습니다.

사용자는 조직에 추가되기 전이라도 로그인하는 즉시 Docker Desktop을 계속 사용할 수 있습니다.

## 연결되지 않은 머신을 조직에 추가하기

조직의 사용자가 로그인하지 않고 Docker를 사용하면 해당 머신이 **Unassociated** 목록에 나타납니다. 다음 두 가지 방법으로 이러한 사용자를 조직에 추가할 수 있습니다.

- 자동 추가:

    - 자동 프로비저닝: 자동 프로비저닝이 활성화된 확인된 도메인이 있으면, 일치하는 이메일 도메인으로 로그인하는 사용자가 자동으로 조직에 추가됩니다. 도메인 확인과 자동 프로비저닝에 대한 자세한 내용은 [도메인 관리](../../../security/provisioning/domain-management.md)를 참고하세요.
    - SSO 사용자 프로비저닝: [Just-in-Time 프로비저닝](../../../security/provisioning/just-in-time.md)으로 SSO를 구성한 경우, SSO 연결을 통해 로그인하는 사용자가 자동으로 조직에 추가됩니다.

- 수동 추가: 자동 프로비저닝이나 SSO를 설정하지 않았거나 사용자의 이메일 도메인이 구성된 도메인과 일치하지 않으면, 사용자의 이메일이 **Unassociated** 목록에 나타나며 여기에서 직접 추가할 수 있습니다.

!!! note "Note"

    사용자를 추가할 때 조직의 시트가 부족하면 **Get more seats**를 안내하는 팝업이 나타납니다.

### 개별 사용자 추가하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.
1. 조직에 추가할 머신을 찾습니다.
1. **Actions** 메뉴를 선택하고 **Add to organization**을 선택합니다.
1. 팝업 창에서 **Add user**를 선택합니다.

### 사용자 일괄 추가하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.
1. **체크박스**를 사용하여 조직에 추가할 머신을 선택합니다.
1. **Add to organization** 버튼을 선택합니다.
1. 팝업 창에서 **Add users**를 선택하여 확인합니다.

## 로그인 강제 비활성화하기

### 연결되지 않은 모든 머신에 대해 비활성화하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.
1. **Enforce sign-in** 토글을 끕니다.
1. 팝업 창에서 **Turn off sign-in requirement**를 선택하여 확인합니다.

연결되지 않은 모든 머신의 **Sign-in required** 상태가 **No**로 업데이트됩니다.

### 연결되지 않은 특정 머신에 대해 비활성화하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Unassociated**를 선택합니다.
1. 로그인 강제를 비활성화할 머신을 찾습니다.
1. **Actions** 메뉴를 선택하고 **Turn off sign-in enforcement**를 선택합니다.
1. 팝업 창에서 **Turn off sign-in requirement**를 선택하여 확인합니다.

해당 머신의 **Sign-in required** 상태가 **No**로 업데이트됩니다.
