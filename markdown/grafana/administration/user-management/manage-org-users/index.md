<!-- 원문: https://grafana.com/docs/grafana/latest/administration/user-management/manage-org-users/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 조직의 사용자 관리하기

조직 관리자는 사용자를 조직에 초대할 수 있습니다. 조직 사용자는 **Admin**, **Editor** 또는 **Viewer**인 역할에 따라 조직 리소스에 접근할 수 있습니다. 각 역할과 연결된 권한은 사용자가 시스템에서 수행할 수 있는 작업을 결정합니다.

조직 사용자 권한에 대한 자세한 내용은 [조직 사용자와 권한](../../roles-and-permissions/index.md#organization-users-and-permissions)을 참고하세요.

!!! note

    조직 수준에서 추가된 사용자는 기본적으로 모든 스택과 서비스에 접근할 수 있으며, Single Sign-On(SSO) 또는 역할 기반 접근 제어(RBAC)를 구현하지 않는 한 스택별로 필터링할 수 없습니다.

## 조직 사용자 목록 보기

Grafana 조직에 계정이 있는 사용자 목록을 볼 수 있습니다. 필요하면 검색 필드를 사용하여 목록을 필터링할 수 있습니다.

### 시작하기 전에

- 조직 관리자 권한이 있는지 확인합니다.

**조직 사용자 목록을 보려면 다음과 같이 합니다.**

1. 조직 관리자로 Grafana에 로그인합니다.
1. **Administration > Users and access > Users**로 이동합니다.

!!! note

    [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한이 있으면 Grafana의 Server Admin 섹션에서 [전역 사용자 목록을 볼](../server-user-management/index.md#view-a-list-of-users) 수도 있습니다.

## 사용자의 조직 권한 변경하기

조직 리소스에 대한 사용자의 접근을 확대하거나 제한하려면 사용자 권한을 업데이트하세요. 조직 권한에 대한 자세한 내용은 [조직 역할](../../roles-and-permissions/index.md#organization-roles)을 참고하세요.

!!! note

    조직 역할은 사용자가 로그인할 때 인증 공급자에서 동기화됩니다. 인증 공급자에서의 역할과 관계없이 인증 공급자의 조직 역할이 동기화되지 않게 하려면 Grafana 설정의 `skip_org_role_sync` 설정을 참고하세요. 자세한 내용은 [skip org role sync](../../../setup-grafana/configure-grafana/index.md#authgrafana_com-skip_org_role_sync)를 참고하세요.

### 시작하기 전에

- 조직 관리자 권한이 있는지 확인합니다.

**사용자의 조직 역할을 변경하려면 다음과 같이 합니다.**

1. 조직 관리자로 Grafana에 로그인합니다.
1. **Administration > Users and access > Users**로 이동합니다.
1. 역할을 변경할 사용자 계정을 찾습니다.

    필요하면 검색 필드를 사용하여 목록을 필터링합니다.

1. 목록에서 사용자를 찾고 **Role** 열에서 사용자 역할을 클릭합니다.
1. 할당할 역할을 선택합니다.
1. **Update**를 클릭합니다.

!!! note

    [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한이 있으면 Server Admin 섹션에서 [사용자의 조직 권한을 변경](../server-user-management/change-user-org-permissions/index.md)할 수도 있습니다.

## 사용자를 조직에 초대하기

사용자를 조직에 초대할 때 **Admin**, **Editor** 또는 **Viewer** 역할을 할당하거나 **No basic role**을 선택합니다. 조직 역할은 조직이 소유한 대시보드와 데이터 소스 같은 리소스에 대한 사용자 접근을 제어합니다. 사용자는 초대를 수락하라는 이메일을 받습니다.

- 사용자가 이미 Grafana에 접근할 수 있고 사용자 이름을 알고 있으면 사용자 이름을 입력하여 초대합니다.
- 사용자가 Grafana를 처음 사용하는 경우 이메일 주소를 사용하여 초대합니다. 시스템은 사용자가 처음 로그인할 때 사용자 계정을 자동으로 만듭니다.

!!! note

    [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한이 있으면 수동으로 [사용자를 조직에 추가](../server-user-management/add-remove-user-to-org/index.md)할 수도 있습니다.

### 시작하기 전에

- 조직 관리자 권한이 있는지 확인합니다.
- 사용자가 이미 Grafana에 접근할 수 있으면 사용자 이름을 알아 둡니다.
- 사용자에게 할당할 권한을 결정합니다. 조직 권한에 대한 자세한 내용은 [조직 역할](../../roles-and-permissions/index.md#organization-roles)을 참고하세요.

**조직에 기존 사용자 계정을 초대하거나 추가하려면 다음과 같이 합니다.**

1. 조직 관리자로 Grafana에 로그인합니다.
1. 사용자를 초대할 조직으로 전환하려면 프로필 위에 마우스를 올리고 **Switch organization**을 클릭한 다음 조직을 선택합니다.

    > **참고**: 이미 적절한 조직에 있어 조직을 전환할 필요가 없을 수도 있습니다.

1. **Administration > Users and access > Users**로 이동합니다.
1. **Organization users**를 클릭합니다.
1. **Invite**를 클릭합니다.
1. 다음 정보를 입력합니다.

    | 필드 | 설명 |
    | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
    | Email or username | 사용자가 Grafana에 로그인할 때 사용할 이메일 또는 사용자 이름입니다. |
    | Name | 사용자의 이름입니다. |
    | Role | 이 사용자에게 할당할 조직 역할을 클릭합니다. 조직 역할에 대한 자세한 내용은 [조직 역할](../../roles-and-permissions/index.md#organization-roles)을 참고하세요. |
    | Send invite email | 조직에서 설정한 경우 켭니다. 시스템은 사용자에게 Grafana에 로그인하고 조직에 참여하도록 초대하는 이메일을 보냅니다. 이메일을 사용하지 않는 경우 끕니다. 사용자는 입력한 이메일이나 사용자 이름으로 Grafana에 로그인할 수 있습니다. |

1. **Submit**을 클릭합니다.

초대받은 사람이 아직 사용자가 아니면 시스템이 추가합니다.

## 대기 중인 초대 관리하기

보낸 초대를 주기적으로 검토하여 아직 초대를 수락하지 않은 사용자 목록을 확인하거나 대기 중인 초대를 취소하세요.

!!! note

    **Pending Invites** 버튼은 응답하지 않은 초대가 있는 경우에만 표시됩니다.

### 시작하기 전에

- 조직 관리자 권한이 있는지 확인합니다.

**대기 중인 초대를 관리하려면 다음과 같이 합니다.**

1. 조직 관리자로 Grafana에 로그인합니다.
1. **Administration > Users and access > Users**로 이동합니다.
1. **Pending Invites**를 클릭합니다.

    **Pending Invites** 버튼은 수락되지 않은 초대가 있을 때만 나타납니다.

초대를 취소하려면 초대 옆의 빨간색 **X**를 클릭합니다.

초대 링크를 복사하여 사용자에게 직접 보내려면 Copy Invite를 클릭합니다. 그런 다음 초대 링크를 메시지에 붙여넣을 수 있습니다.

## 조직에서 사용자 제거하기

사용자가 조직이 소유한 대시보드나 데이터 소스에 더 이상 접근할 필요가 없으면 조직에서 사용자를 제거할 수 있습니다. 사용자가 퇴사했거나 내부적으로 다른 조직으로 이동한 경우 조직에 더 이상 접근할 필요가 없을 수 있습니다.

이 작업은 Grafana 서버에서 사용자 계정을 제거하지 않습니다.

### 시작하기 전에

- 조직 관리자 권한이 있는지 확인합니다.

**조직에서 사용자를 제거하는 방법**:

1. 조직 관리자로 Grafana에 로그인합니다.
1. **Administration > Users and access > Users**로 이동합니다.
1. 조직에서 제거할 사용자 계정을 찾습니다.

    필요하면 검색 필드를 사용하여 목록을 필터링합니다.

1. 빨간색 **X**를 클릭하여 조직에서 사용자를 제거합니다.

> **참고:** [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한이 있으면 Server Admin 섹션의 Users 페이지에서 [조직에서 사용자를 제거](../server-user-management/add-remove-user-to-org/index.md#remove-a-user-from-an-organization)할 수도 있습니다.
