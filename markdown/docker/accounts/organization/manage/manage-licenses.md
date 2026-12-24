<!-- 원문: https://docs.docker.com/accounts/organization/manage/manage-licenses/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 라이선스 관리하기

라이선스는 어떤 조직 구성원이 지원되는 Docker 제품을 사용할 수 있는지 제어합니다. 조직 소유자는 조직의 라이선스 가용성을 관리합니다.

!!! tip "Tip"

    제품 라이선스, Docker Team 및 Business 시트, 기타 Docker 추가 기능에 대해 자세히 알아보려면 [Docker 요금제](../../../subscription-billing/plans/index.md)를 참고하거나, <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_admin_licenses" class="link" rel="noopener">영업팀에 문의</a>하여 라이선스를 구매하세요.

## 라이선스 할당

구성원에게 라이선스를 할당하는 방법은 여러 가지입니다. 다음과 같이 할당할 수 있습니다.

- 팀을 통해 할당합니다. 나중에 팀에 참여하는 사람을 포함하여 해당 팀의 모든 구성원이 라이선스를 받습니다.
- **Members** 페이지의 action menu 또는 초대를 통해 할당합니다.
- 자동 할당을 켜서 구성원이 지원되는 제품을 사용할 때 라이선스를 받게 합니다.

구성원은 팀, 개별 할당, 자동 할당 중 하나로 받은 라이선스가 있으면 제품을 사용할 수 있습니다. 각 구성원은 제품당 라이선스 하나를 사용합니다. 같은 제품을 다른 팀이나 개별 할당으로 다시 할당해도 두 번째 라이선스를 소비하지 않습니다.

## 라이선스 할당하기

**Teams** 보기, **Members** 보기, 초대, 자동 할당을 통해 라이선스를 할당합니다.

### 팀

팀에 라이선스를 할당하면 나중에 팀에 참여하는 구성원을 포함하여 해당 팀의 모든 구성원이 라이선스를 받습니다.

1. [Docker Home](https://app.docker.com)에 로그인한 다음 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **Teams**를 선택한 다음 팀 이름을 선택합니다.
1. **Licenses** 카드에서 **edit** 아이콘을 선택하여 **Add licenses**를 엽니다.
1. **Licenses** 아래에서 하나 이상의 라이선스를 선택합니다.

    - 각 라이선스에는 사용 가능한 수가 표시됩니다.
    - 모달에는 각 라이선스를 받는 구성원 수가 표시됩니다.

1. **Save**를 선택합니다.

Docker는 아직 라이선스가 없는 팀 구성원에게만 라이선스를 부여합니다.

- 구성원이 이미 해당 라이선스를 가지고 있으면 접근 권한이 유지되며, 추가 할당으로 라이선스를 더 소비하지 않습니다.

### 구성원

1. [Docker Home](https://app.docker.com)에 로그인한 다음 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **Members**를 선택합니다.
1. 구성원 행 끝의 **action menu**를 선택하여 활성 라이선스를 할당하거나 취소합니다.
1. 선택 사항입니다. 여러 구성원의 라이선스를 할당하거나 취소하려면 다중 선택으로 관리할 구성원을 고른 다음 **Bulk actions** 메뉴를 선택합니다.

### 초대

사용 가능한 라이선스가 있으면 초대를 수락할 때 할당이 이루어집니다.

- 수락할 때 사용 가능한 라이선스가 있으면 Docker가 라이선스를 할당하고 사용 가능한 라이선스 수가 하나 줄어듭니다.
- 수락할 때 남은 라이선스가 없으면 조직에는 참여하지만 라이선스는 받지 못합니다.
- Docker는 초대 시점에 라이선스를 예약하거나 차감하지 않습니다.

초대가 대기 중인 동안 **Licenses** 페이지에서 가용성을 모니터링할 수 있습니다.

초대를 통해 라이선스를 선택하려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com)에 로그인한 다음 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **Members**를 선택한 다음 **Invite**를 선택합니다.
1. **Emails or usernames**를 선택합니다.
1. 초대할 사람의 이메일 주소나 Docker ID를 입력한 다음 [역할](../../../security/roles-and-permissions/index.md)을 할당합니다.
1. **Licenses (optional)** 아래에서 조직이 사용할 수 있는 라이선스를 하나 이상 선택합니다.
1. **Invite**를 선택하여 초대를 보냅니다.

사용자는 초대 이메일의 링크나 **Notifications Center**에서 수락할 수 있습니다. CSV 파일 제한을 포함하여 초대 보내기, 다시 보내기, 제거에 대한 자세한 내용은 [조직 구성원 관리](members.md)를 참고하세요.

### 자동 할당

자동 라이선스 할당은 구성원이 지원되는 제품을 사용할 때 제품 라이선스를 부여합니다. **Licenses** 페이지의 제품 라이선스 카드에 있는 **Automatic license assignment** 토글을 사용하세요. 이 토글은 해당 제품이 자동 할당을 지원할 때만 표시되므로 모든 카드에 보이지 않을 수 있습니다.

토글이 켜져 있으면 다음과 같습니다.

- Docker Team 또는 Business: 구성원이 Docker Desktop을 사용할 때 라이선스를 받습니다.
- AI Governance: 구성원이 [Docker Sandboxes](../../../sandboxes/index.md)를 사용할 때 라이선스를 받습니다.
- 라이선스는 선착순으로 프로비저닝됩니다.
- 라이선스는 소진될 때까지 할당됩니다.

    - 사용 가능한 라이선스가 소진되면 라이선스가 더 확보될 때까지 자동 라이선스 할당이 중지됩니다.
    - 구성원은 계속 Docker Desktop을 사용할 수 있지만 Docker Desktop에 대한 조직 정책이 이들의 사용에 영향을 주지 않습니다.
    - [AI Governance 라이선스가 없는 구성원의 Docker Sandboxes 사용을 차단](../../../ai-governance/organization/manage-governance.md#block-members-without-a-license)하지 않는 한 구성원은 계속 Docker Sandboxes를 사용할 수 있습니다. Docker Sandboxes에 대한 조직 정책은 이들의 사용에 영향을 주지 않습니다. 자신의 머신에 있는 [로컬 정책](../../../ai-governance/local/index.md)만 적용됩니다.

AI Governance 라이선스에는 조직에 Docker Business 구독이 없더라도 싱글 사인온(SSO)과 SCIM(System for Cross-domain Identity Management) 또는 JIT(Just-in-Time) 프로비저닝이 포함됩니다. SSO를 통해 참여한 구성원도 초대한 구성원과 마찬가지로 Docker Sandboxes를 사용할 때 자동 할당된 라이선스를 받을 수 있습니다. [인증](../../../security/authentication/index.md)을 참고하세요.

## 라이선스 보기

**Licenses** 페이지에는 보유한 라이선스 수, 할당된 수, 그리고 팀에 할당되었는지 개별 구성원에게 할당되었는지가 표시됩니다. 이 페이지에서 남은 수량을 확인하고, 라이선스를 가진 구성원이나 팀을 보고, 구독에 라이선스를 추가하고, 자동 할당을 켜거나 끌 수 있습니다.

1. [Docker Home](https://app.docker.com)에 로그인한 다음 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **Licenses**를 선택합니다.

구매하지 않은 제품은 **Learn more** 및 **Add licenses**가 있는 카드로 표시됩니다. 보유한 제품에는 다음이 표시됩니다.

- **Available** 아래에 남은 라이선스와 전체 중 할당된 수가 표시됩니다. 라이선스를 가진 구성원을 보려면 **View all**을 선택합니다.
- **Team assignment** 아래에 팀에 할당된 라이선스가 표시됩니다. 해당 팀을 보려면 **View teams with this license**를 선택합니다.
- **Direct assignment** 아래에 개별 할당이 표시됩니다.

## 라이선스 제거하기

팀에서 라이선스를 제거하거나 [팀을 삭제](manage-a-team.md#delete-a-team)하면, 직접 할당이나 다른 팀의 멤버십으로 보유한 경우를 제외하고 팀의 모든 구성원에게서 해당 라이선스가 제거됩니다. 라이선스는 사용 가능한 풀로 돌아갑니다. 구성원이 팀을 떠날 때도 마찬가지입니다. 구성원 한 명의 라이선스를 취소하면 해당 라이선스가 사용 가능한 풀로 돌아갑니다.

라이선스를 제거하려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com)에 로그인한 다음 조직을 선택합니다.
1. 팀에서 라이선스를 제거하려면 다음을 수행합니다.

    - **Teams**를 선택한 다음 팀 이름을 선택합니다.
    - **Licenses** 카드에서 **edit** 아이콘을 선택합니다.
    - 팀이 더 이상 할당하지 않게 할 라이선스를 제거합니다.

1. 구성원 한 명의 라이선스를 취소하려면 다음을 수행합니다.

    - **Members**를 선택합니다.
    - 구성원 행 끝의 **action menu**를 사용합니다.
    - **Remove**를 선택합니다.

1. 확인 메시지를 검토한 다음 **Remove license**를 선택합니다.
