<!-- 원문: https://docs.docker.com/accounts/company/new-company/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 회사 설정하기

**구독:** Business<br>
**대상:** 관리자

Docker Home에서 회사를 설정할 때는 먼저 회사를 생성한 다음 필요에 따라 소유자를 추가하고, 구성원을 초대하고, 조직을 더 추가합니다. 회사에 추가하려는 조직의 소유자여야 합니다.

## 회사 생성하기

회사를 생성하면 선택한 조직이 새 회사로 자동 이전됩니다. 회사 이름은 기존 사용자, 조직 또는 회사 네임스페이스와 같을 수 없습니다.

새 회사를 생성하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 회사에 추가할 조직을 선택합니다.
1. **Organization settings**를 선택합니다.
1. **Create a company**를 선택합니다.
1. 회사의 고유한 이름을 입력한 다음 **Continue**를 선택합니다.
1. 이전 세부 정보를 검토한 다음 **Create company**를 선택합니다.

회사에 조직을 더 추가하는 방법에 관한 자세한 내용은 [조직 더 추가하기](#add-more-organizations)를 참고하세요.

## 회사 소유자

회사에는 회사와 그 안의 모든 조직을 관리하는 소유자가 여러 명 있을 수 있습니다. 소유자는 최대 10명입니다. 회사 소유자 역할과 이 역할이 시트에 미치는 영향에 관한 자세한 내용은 [회사 구조](index.md#company-structure)를 참고하세요.

### 회사 소유자 추가하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Company owners**를 선택한 다음 **Add owner**를 선택합니다.
1. 구성원의 Docker ID를 지정한 다음 **Add company owner**를 선택합니다.

회사에 이미 소유자가 10명 있으면 **Add owner**를 사용할 수 없습니다.

### 회사 소유자 제거하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Company owners**를 선택합니다.
1. 제거할 회사 소유자를 찾아 **Actions** 메뉴를 선택한 다음 **Remove as company owner**를 선택합니다.

## 회사 초대

회사에 구성원을 추가하려면 회사 안의 조직에 초대합니다. 회사 소유자는 Docker ID나 이메일 주소를 사용하거나, 이메일 주소가 담긴 CSV 파일로 일괄 처리하여 회사 안의 어느 조직에나 구성원을 초대할 수 있습니다.

구성원과 초대는 회사 자체가 아니라 개별 조직에 속합니다. 대기 중인 초대는 초대받은 사람이 수락할 때까지 시트를 차지합니다.

### 조직에 구성원 초대하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택한 다음 **Invite**를 선택합니다.
1. 다음 방법 중 하나로 초대할 사람을 추가합니다.

    - **Emails or usernames.** **Emails or usernames**를 선택합니다. 초대할 사람의 Docker ID나 이메일 주소를 입력합니다. 초대할 사람마다 조직을 선택합니다.
    - **CSV upload.** **CSV upload**를 선택합니다. 이메일 주소가 담긴 CSV 파일을 업로드합니다. 초대할 사람들이 참여할 조직을 선택합니다.

초대받은 사람은 수락 방법이 담긴 이메일을 받습니다. 수락하면 새 구성원이 **Users** 페이지에 나타납니다. 표에는 각 구성원이 속한 조직의 수가 표시됩니다.

### 초대 다시 보내기

회사 소유자는 회사 수준의 **Users** 페이지에서 초대를 다시 보낼 수 있습니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택합니다.
1. 초대를 하나만 다시 보내거나 여러 개를 다시 보냅니다.

    - **한 명에게 보내기.** 표에서 초대받은 사람을 찾습니다. **Actions** 메뉴를 선택한 다음 **Resend**를 선택합니다. 다시 보내기 전에 올바른 사람을 선택했는지 확인합니다. 초대 다시 보내기 모달에는 그 사람을 처음 초대한 날짜가 표시됩니다. **Invite**를 선택하여 확정합니다.
    - **여러 명에게 보내기.** 초대받은 사람들 옆의 체크박스를 선택합니다. **Resend invites**를 선택한 다음 **Resend**를 선택하여 확정합니다.

### 초대 취소하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택합니다.
1. 초대받은 사람을 찾아 **Actions** 메뉴를 선택한 다음 **Remove**를 선택합니다.
1. 다음 방법 중 하나로 제거를 완료합니다.

    - **조직이 하나인 경우.** **Remove**를 선택합니다.
    - **조직이 여러 개인 경우.** 조직을 선택한 다음 **Remove**를 선택합니다.

초대받은 사람을 제거하면 대기 중인 초대가 취소됩니다.

## 조직 더 추가하기

회사 소유자는 자신이 소유자이기도 한 Docker Business 조직을 추가할 수 있습니다. 회사에 추가할 수 있는 조직 수에는 제한이 없습니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Managed organizations**를 선택합니다.
1. **Add organization**을 선택한 다음 드롭다운 목록에서 조직을 선택합니다.

회사에 속한 조직이 계속 회사의 관리를 받으려면 Docker Business 구독을 유지해야 합니다. 조직이 Docker Business에서 다운그레이드하면 더 이상 회사를 통해 관리할 수 없으며, 해당 조직의 소유자가 별도로 관리해야 합니다.

## 조직에 시트 추가하기

대기 중인 구독 변경이 없는 셀프서비스 구독을 사용한다면 Docker Home에서 시트를 추가할 수 있습니다. 시트 추가에 관한 자세한 내용은 [시트 관리하기](../organization/manage/manage-seats.md#add-seats-to-your-subscription)를 참고하세요.

영업 지원 구독을 사용한다면 Docker 지원팀이나 영업팀에 연락하여 시트를 추가해야 합니다.

## 다음 단계

- [회사 구성원 관리하기](manage.md): 역할 변경, 사용자 제거, 구성원 CSV 내보내기
- [조직 구성원 관리하기](../organization/manage/members.md): 조직 수준의 초대와 팀
- [회사 개요](index.md): 회사 구조와 소유자 시트
- [역할과 권한](../../security/roles-and-permissions/index.md): 각 역할이 할 수 있는 일
