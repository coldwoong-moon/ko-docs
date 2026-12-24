<!-- 원문: https://docs.docker.com/accounts/organization/manage/members/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 구성원 초대 및 관리하기

Docker Home에서 조직의 구성원을 초대하고 관리합니다.

## 구성원 초대하기

소유자는 Docker ID, 이메일 주소, 이메일 주소가 담긴 CSV 파일을 사용하여 새 구성원을 초대할 수 있습니다. 초대받은 사람에게 Docker 계정이 없으면 계정을 만들고 이메일 주소를 인증해야 수락할 수 있습니다. 대기 중인 초대도 시트를 차지합니다.

구성원을 초대할 때 역할을 할당합니다. 각 역할의 접근 권한에 대한 자세한 내용은 [역할 및 권한][roles-permissions]을 참고하세요.

초대받는 사람에게 하나 이상의 제품 라이선스를 선택할 수도 있습니다. 초대를 수락하면 Docker가 사용 가능한 라이선스를 할당합니다. 시트와 달리 라이선스는 초대를 수락할 때까지 조직의 사용 가능한 라이선스에서 차감되지 않습니다. [초대][license-invitations]를 참고하세요.

**Members** 페이지에서는 행의 **action menu**나 **Bulk actions** 메뉴를 사용하여 구성원 한 명의 라이선스를 할당하거나 취소합니다. 팀 전체에 라이선스를 할당하거나 조직의 라이선스 수를 보려면 **Teams** 및 **Licenses** 보기를 사용하세요. [라이선스 관리][manage-licenses]를 참고하세요.

=== "Email or username"

    1. [Docker Home](https://app.docker.com)에 로그인하고 왼쪽 위 계정 드롭다운에서 조직을 선택합니다.
    1. **Members**를 선택한 다음 **Invite**를 선택합니다.
    1. **Emails or usernames**를 선택합니다.
    1. 화면의 안내에 따라 구성원을 초대합니다. 최대 1000명까지 초대할 수 있으며 여러 항목은 쉼표, 세미콜론, 공백으로 구분합니다.

=== "CSV upload"

    1. [Docker Home](https://app.docker.com)에 로그인하고 왼쪽 위 계정 드롭다운에서 조직을 선택합니다. **Members** > **Invite** > **CSV upload**를 선택합니다.
    1. 선택 사항입니다. **Download the template CSV file**을 선택하여 예시 CSV 파일을 다운로드합니다. 다음은 유효한 CSV 파일 내용의 예입니다.

        ```text
        email
        docker.user-0@example.com
        docker.user-1@example.com
        ```

        CSV 파일 요구 사항은 다음과 같습니다.

        - 파일에는 `email`이라는 제목이 하나 이상 있는 헤더 행이 있어야 합니다. 추가 열은 허용되며 가져올 때 무시됩니다.
        - 파일에는 최대 1000개의 이메일 주소(행)를 포함할 수 있습니다. 1000명이 넘는 구성원을 초대하려면 CSV 파일을 여러 개 만들고 파일마다 이 절차를 완료하세요.

    1. 새 CSV 파일을 만들거나 다른 애플리케이션에서 CSV 파일을 내보냅니다.

        - 다른 애플리케이션에서 CSV 파일을 내보내려면 해당 애플리케이션의 문서를 참고하세요.
        - 새 CSV 파일을 만들려면 텍스트 편집기에서 새 파일을 열고, 첫 줄에 `email`을 입력하고, 다음 줄부터 한 줄에 이메일 주소를 하나씩 입력한 다음 `.csv` 확장자로 파일을 저장합니다.

    1. **Browse files**를 선택하여 CSV 파일을 선택하거나, CSV 파일을 **Select a CSV file to upload** 상자로 끌어다 놓습니다. 한 번에 CSV 파일 하나만 선택할 수 있습니다.
    1. CSV 파일이 업로드되면 **Review**를 선택하여 잘못된 이메일 주소, 대기 중인 초대가 있는 사람, 이미 조직에 있는 구성원, 같은 CSV 파일의 중복 이메일 주소를 확인합니다.
    1. 화면의 안내에 따라 구성원을 초대합니다.

Docker Hub API로 구성원을 일괄 초대할 수도 있습니다. 자세한 내용은 [초대 일괄 생성][bulk-invites] API 엔드포인트를 참고하세요.

대기 중인 초대는 Members 표에 표시됩니다. 초대받은 사람은 초대 이메일이나 **Notifications Center**에서 수락하거나 거절할 수 있습니다.

## 초대 수락하기

초대 이메일에서 수락하려면 다음을 수행하세요.

1. Docker 초대 이메일을 열고 Docker Hub 링크를 선택합니다.
1. Docker 계정 생성 페이지가 열립니다. 이미 계정이 있으면 **Already have an account? Sign in**을 선택합니다. 계정이 없으면 초대를 받은 이메일 주소와 같은 주소로 계정을 만듭니다.
1. 선택 사항입니다. 새 계정을 만들었다면 이메일 받은 편지함을 열고 Docker 인증 이메일을 사용하여 이메일 주소를 인증합니다.
1. Docker Hub에 로그인한 후 최상위 탐색 메뉴에서 **My Hub**를 선택합니다.
1. 초대에서 **Accept**를 선택합니다.

**Notifications Center**에서 수락하려면 다음을 수행하세요.

1. [Docker Hub](https://hub.docker.com/) 또는 [Docker Home](https://app.docker.com/)에 로그인합니다.
1. 헤더에서 **Notifications Center**를 엽니다.
1. 초대에서 **Accept**를 선택합니다.

초대를 수락하면 조직의 구성원이 됩니다.

초대 이메일 링크는 14일 후에 만료됩니다. 링크가 만료되었더라도 **Notifications Center**에서 수락할 수 있습니다.

## 초대 관리하기

구성원을 초대한 후 초대를 다시 보내거나 제거할 수 있습니다. 초대받은 사람마다 시트를 하나씩 차지합니다. CSV 파일의 이메일 주소 수가 사용 가능한 시트 수를 초과하면 구성원을 더 초대할 수 없습니다.

!!! tip "Tip"

    조직에 시트가 더 필요한가요? 구독에 [시트를 추가](manage-seats.md)하거나 요금제 옵션은 [Docker 가격][docker-pricing]을 참고하세요.

### 초대 다시 보내기

Docker Home에서 개별 초대 또는 여러 초대를 일괄로 다시 보낼 수 있습니다.

개별 초대를 다시 보내려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택합니다.
1. 초대받은 사람 옆의 **Actions** 메뉴를 선택한 다음 **Resend**를 선택합니다.
1. **Invite**를 선택하여 확인합니다.

초대를 일괄로 다시 보내려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택합니다.
1. **Usernames** 옆의 체크박스를 사용하여 초대받은 사람을 선택합니다.
1. **Resend invites**를 선택합니다.
1. **Resend**를 선택하여 확인합니다.

### 초대 제거하기

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택합니다.
1. 초대받은 사람 옆의 **Actions** 메뉴를 선택한 다음 **Remove invitee**를 선택합니다.
1. **Remove**를 선택하여 확인합니다.

## 팀의 구성원 관리하기

Docker Hub 또는 Docker Home을 사용하여 팀 구성원을 추가하거나 제거합니다. 조직 소유자는 구성원을 조직 내 하나 이상의 팀에 추가할 수 있습니다.

### 구성원 추가하기

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Teams**를 선택합니다.
1. 팀 이름을 선택합니다.
1. **Add member**를 선택합니다. 이메일 주소나 사용자 이름으로 구성원을 검색합니다.

초대받은 사람이 초대를 수락해야 팀에 추가할 수 있습니다.

### 구성원 역할 업데이트하기

조직 소유자는 조직 내 [역할](../../../security/roles-and-permissions/index.md)을 관리할 수 있습니다. 조직이 회사에 속해 있으면 회사 소유자도 해당 조직의 역할을 관리할 수 있습니다. SSO가 활성화되어 있으면 [역할 매핑에 SCIM][scim-role-mapping]을 사용할 수 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택합니다.
1. 역할을 편집할 구성원의 사용자 이름을 찾습니다. **Actions** 메뉴를 선택한 다음 **Edit role**을 선택합니다.

조직의 유일한 소유자가 자신의 역할을 편집하려면 먼저 새 소유자를 할당해야 자신의 역할을 변경할 수 있습니다.

### 팀에서 구성원 제거하기

조직에서 [SCIM 그룹 매핑](../../../security/provisioning/scim/group-mapping.md)으로 팀을 관리한다면 ID 제공자(IdP)에서 팀 멤버십을 업데이트하세요. 다음 단계에 따라 Docker Home에서 팀의 구성원을 제거할 수도 있습니다.

팀에서 구성원을 제거하면 해당 팀에 허용된 리소스에 대한 접근 권한이 취소됩니다. SCIM이 활성화된 상태에서 조직에서 완전히 제거하려면 [조직에서 구성원 제거](#remove-member-from-organization)를 참고하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Teams**를 선택한 다음 팀을 선택합니다.
1. 구성원 이름 옆의 **X**를 선택하여 팀에서 제거합니다.
1. 메시지가 표시되면 **Remove**를 선택하여 확인합니다.

## 조직에서 구성원 제거하기

조직 소유자는 조직에서 구성원을 제거할 수 있습니다. 구성원을 제거하면 조직의 리소스와 팀에 대한 접근 권한이 취소됩니다.

조직에서 [SCIM](../../../security/provisioning/scim/index.md)이 활성화된 SSO를 사용한다면 대신 IdP에서 구성원을 제거하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택합니다.
1. 제거할 구성원의 사용자 이름을 찾습니다. **Actions** 메뉴를 선택한 다음 **Remove member**를 선택합니다.
1. **Remove**를 선택하여 확인합니다.

## 구성원 목록 CSV 내보내기

조직 소유자는 모든 구성원의 CSV 파일을 내보낼 수 있습니다. Docker는 파일을 비동기로 생성하고 준비되면 소유자에게 이메일로 보냅니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Members**를 선택합니다.
1. **Download** 아이콘을 선택하여 내보내기를 시작합니다.
1. Docker에서 온 이메일을 열고 링크를 선택하여 CSV 파일을 다운로드합니다.

    ??? note "CSV fields"

        - Name: 구성원의 이름
        - Username: 구성원의 Docker ID
        - Email: 구성원의 이메일 주소
        - Type: 항목이 구성원인지 초대받은 사람인지 여부
        - Role: 조직에서 구성원의 역할
        - Teams: 구성원이 속한 팀
        - Date Joined: 구성원이 조직에 참여한 시점

## 다음 단계

구성원을 초대하고 관리한 후에는 다음 관련 주제를 살펴보세요.

- [구독 시트를 관리](manage-seats.md)하여 대기 중인 초대를 위한 시트를 추가합니다.
- [라이선스 할당을 관리](manage-licenses.md)하여 제품 접근을 제어합니다.
- [팀을 만들고 관리](manage-a-team.md)하여 구성원을 묶고 저장소 권한을 설정합니다.
- 역할 정의는 [역할 및 권한][roles-permissions]을 참고합니다.
- [SCIM 프로비저닝][scim-provisioning]으로 구성원 및 역할 관리를 자동화합니다.

[roles-permissions]: ../../../security/roles-and-permissions/index.md
[license-invitations]: manage-licenses.md#invitations
[manage-licenses]: manage-licenses.md
[bulk-invites]: <https://docs.docker.com/reference/api/hub/latest/operations/postV2InvitesBulk/>
[docker-pricing]: <https://www.docker.com/pricing?ref=Docs&refAction=DocsAdminMembers>
[scim-role-mapping]: ../../../security/provisioning/scim/index.md
[scim-provisioning]: ../../../security/provisioning/scim/index.md
