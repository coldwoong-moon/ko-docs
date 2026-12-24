<!-- 원문: https://docs.docker.com/security/roles-and-permissions/custom-roles/manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Home에서 사용자 지정 역할 관리

**구독:** Business<br>
**대상:** 관리자

사용자 지정 역할을 만들고, 권한을 관리하고, 사용자와 팀에 할당하세요. 사용자나 팀에 필요한 권한만 부여하려면 사용자 지정 역할을 사용하세요. 전체 권한 목록은 [사용자 지정 역할 권한 레퍼런스](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/)를 참고하세요.

## 사용자 지정 역할 만들기

사용자 지정 역할을 할당하려면 먼저 역할을 만드세요.

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. **Roles**를 선택한 다음 **Create role**을 선택합니다.
1. 역할을 정의합니다.

    - **Label**을 입력합니다.
    - 고유한 **Name** 식별자를 입력합니다. 식별자는 영구적입니다.
    - 선택 사항인 **Description**을 추가합니다.

1. 권한 범주를 펼치고 권한의 체크박스를 선택해 역할의 권한을 설정합니다. 사용 가능한 전체 권한 목록은 [사용자 지정 역할 권한 레퍼런스](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/)를 참고하세요.
1. **Review**를 선택해 구성과 선택한 권한을 검토합니다.
1. **Create**를 선택합니다.

사용자 지정 역할을 만든 뒤 [사용자나 팀에 할당](#assign-custom-roles)할 수 있습니다.

## 사용자 지정 역할 편집하기

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. **Roles**를 선택합니다.
1. 목록에서 사용자 지정 역할을 찾은 다음 **Actions** 메뉴를 선택합니다.
1. **Edit**를 선택합니다.
1. 다음 설정 중 원하는 항목을 편집합니다.

    - **Label**
    - **Description**
    - **Permissions**

1. **Save**를 선택합니다.

## 사용자 지정 역할 할당하기

=== "Individual users"

    1. [Docker Home](https://app.docker.com)에 로그인합니다.
    1. **Members**를 선택합니다.
    1. 사용자 지정 역할을 할당할 구성원을 찾은 다음 **Actions** 메뉴를 선택합니다.
    1. **Change role**을 선택합니다.
    1. **Select a role** 드롭다운 목록에서 사용자 지정 역할을 선택합니다.
    1. **Save**를 선택합니다.

=== "Bulk users"

    1. [Docker Home](https://app.docker.com)에 로그인합니다.
    1. **Members**를 선택합니다.
    1. 사용자 이름 열의 체크박스를 사용해 사용자 지정 역할을 할당할 사용자를 선택합니다.
    1. **Change role**을 선택합니다.
    1. **Select a role** 드롭다운 목록에서 사용자 지정 역할이나 핵심 역할을 선택합니다.
    1. **Save**를 선택합니다.

=== "Teams"

    1. [Docker Home](https://app.docker.com)에 로그인합니다.
    1. **Teams**를 선택합니다.
    1. 사용자 지정 역할을 할당할 팀을 찾은 다음 **Actions** 메뉴를 선택합니다.
    1. **Assign role**을 선택합니다.
    1. 사용자 지정 역할을 선택한 다음 **Assign**을 선택합니다.

    역할 열이 새로 할당된 역할로 업데이트됩니다.

## 역할 할당 보기

어떤 사용자와 팀이 역할에 할당되어 있는지 보는 방법은 다음과 같습니다.

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. **Roles**를 선택합니다.
1. 역할 목록에서 **Users** 및 **Teams** 열의 할당 수를 확인합니다.
1. 역할을 선택해 권한과 할당을 자세히 봅니다.

## 사용자 지정 역할 다시 할당하기

=== "Individual users"

    1. [Docker Home](https://app.docker.com)에 로그인합니다.
    1. **Members**를 선택합니다.
    1. 역할을 다시 할당할 구성원을 찾은 다음 **Actions** 메뉴를 선택합니다.
    1. **Change role**을 선택합니다.
    1. **Select a role** 드롭다운 목록에서 새 역할을 선택합니다.
    1. **Save**를 선택합니다.

=== "Bulk users"

    1. [Docker Home](https://app.docker.com)에 로그인합니다.
    1. **Members**를 선택합니다.
    1. 사용자 이름 열의 체크박스를 사용해 역할을 다시 할당할 사용자를 선택합니다.
    1. **Change role**을 선택합니다.
    1. **Select a role** 드롭다운 목록에서 새 역할을 선택합니다.
    1. **Save**를 선택합니다.

=== "Teams"

    1. [Docker Home](https://app.docker.com)에 로그인합니다.
    1. **Teams**를 선택합니다.
    1. 팀을 찾은 다음 **Actions** 메뉴를 선택합니다.
    1. **Change role**을 선택합니다.
    1. 드롭다운 목록에서 역할을 선택한 다음 **Save**를 선택합니다.

## 사용자 지정 역할 삭제하기

!!! important "Important"

    사용자 지정 역할을 삭제하기 전에 해당 역할을 사용하는 모든 사용자와 팀에 다른 역할을 다시 할당하세요.

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. **Roles**를 선택합니다.
1. 목록에서 사용자 지정 역할을 찾은 다음 **Actions** 메뉴를 선택합니다.
1. 역할에 할당된 사용자나 팀이 있으면 다음을 수행합니다.

    - **Members** 페이지에서 이 사용자 지정 역할에 할당된 모든 사용자의 역할을 변경합니다.
    - **Teams** 페이지에서 이 사용자 지정 역할이 있는 모든 팀에 역할을 다시 할당합니다.

1. 할당된 사용자나 팀이 없으면 **Roles**로 돌아갑니다.
1. 사용자 지정 역할을 찾아 **Actions** 메뉴를 선택합니다.
1. **Delete**를 선택합니다.
1. 확인 창에서 **Delete**를 선택해 확인합니다.

## 다음 단계

- [사용자 지정 역할 권한 레퍼런스](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/): 사용자 지정 역할에 부여할 수 있는 권한을 살펴봅니다.
- [핵심 역할과 권한](../core-roles.md): 내장된 Member, Editor, Owner 권한을 비교합니다.
- [조직 구성원 관리](../../../accounts/organization/manage/members.md): 조직에 사용자를 초대하고 관리합니다.
