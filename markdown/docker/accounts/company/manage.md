<!-- 원문: https://docs.docker.com/accounts/company/manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 회사 관리하기

**구독:** Business<br>
**대상:** 관리자

회사를 생성한 다음에는 Docker Home에서 구성원의 역할과 소속을 관리합니다. 구성원을 초대하거나, 조직을 추가하거나, 회사 소유자를 관리하려면 [회사 설정하기](new-company.md)를 참고하세요.

## 사용자의 역할 변경하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택합니다.
1. 사용자를 찾아 **Actions** 메뉴를 선택한 다음 **Change role**을 선택합니다. 사용자가 둘 이상의 조직에 속해 있으면 메뉴 이름이 **Change roles**로 표시됩니다.
1. 다음 방법 중 하나로 변경을 완료합니다.

    - **조직이 하나인 경우.** 역할을 선택한 다음 **Save**를 선택합니다.
    - **조직이 여러 개인 경우.** **Organization**을 선택하고 역할을 선택한 다음 **Save**를 선택합니다.

사용자가 조직의 유일한 소유자라면 다른 소유자를 지정해야 그 역할을 변경할 수 있습니다.

## 사용자 제거하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택합니다.
1. 사용자를 찾아 **Actions** 메뉴를 선택한 다음 **Remove**를 선택합니다.
1. 다음 방법 중 하나로 제거를 완료합니다.

    - **조직이 하나인 경우.** **Remove**를 선택합니다.
    - **조직이 여러 개인 경우.** 조직을 선택한 다음 **Remove**를 선택합니다.

사용자가 조직의 유일한 소유자라면 다른 소유자를 지정해야 그 사용자를 조직에서 제거할 수 있습니다.

## 구성원 목록 CSV 내보내기

회사 소유자는 회사 안의 여러 조직에 속한 구성원을 CSV 파일로 내보낼 수 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택합니다.
1. **Download** 아이콘을 선택합니다. 브라우저에서 CSV 파일이 내려받아집니다.

    ??? note "CSV fields"

        - Name: 구성원의 이름
        - Username: 구성원의 Docker ID
        - Email: 구성원의 이메일 주소
        - Member of Organizations: 회사 안에서 구성원이 속한 조직
        - Invited to Organizations: 초대받은 사람에게 대기 중인 초대가 있는 조직
        - Account created: 계정이 생성된 날짜와 시각

## 회사에서 나가기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Company owners**를 선택합니다.
1. 자신의 계정을 찾아 **Actions** 메뉴를 선택한 다음 **Leave company**를 선택합니다.
1. **Leave**를 선택합니다.

자신이 유일한 회사 소유자라면 다른 소유자를 추가해야 나갈 수 있습니다.

## 회사 안의 조직에서 나가기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Users**를 선택합니다.
1. 자신의 계정을 찾아 **Actions** 메뉴를 선택한 다음 **Leave organization**을 선택합니다. 둘 이상의 조직에 속해 있으면 메뉴 이름이 **Leave organizations**로 표시됩니다.
1. **Leave**를 선택합니다.

자신이 조직의 유일한 소유자라면 다른 소유자를 지정해야 나갈 수 있습니다.

## 다음 단계

- [회사 설정하기](new-company.md): 구성원 초대, 소유자 추가, 조직 추가
- [팀 구성원 관리하기](../organization/manage/members.md#manage-members-on-a-team): 조직의 팀에 회사 구성원 추가
- [시트 관리하기](../organization/manage/manage-seats.md): 구독 시트 추가 또는 제거
- [역할과 권한](../../security/roles-and-permissions/index.md): 각 역할이 할 수 있는 일
