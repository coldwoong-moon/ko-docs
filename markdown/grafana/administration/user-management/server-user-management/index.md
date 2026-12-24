<!-- 원문: https://grafana.com/docs/grafana/latest/administration/user-management/server-user-management/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 서버 사용자 관리

*사용자*는 Grafana에 로그인할 수 있는 모든 개인으로 정의됩니다. 각 사용자는 *권한*을 포함하는 *역할*과 연결됩니다. 권한은 사용자가 시스템에서 수행할 수 있는 작업을 결정합니다.

Grafana에서 [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한이 있으면 Server Admin 섹션에서 Grafana 인스턴스의 모든 사용자를 관리할 수 있습니다.

- [Grafana 서버 관리자 권한 할당 또는 제거하기](assign-remove-server-admin-privileges/index.md)
- [조직에 사용자 추가 또는 제거하기](add-remove-user-to-org/index.md)
- [사용자의 조직 권한 변경하기](change-user-org-permissions/index.md)

[조직 관리자](../../roles-and-permissions/index.md#organization-roles) 권한은 있지만 [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한은 *없는* 경우 [조직의 사용자 관리하기](../manage-org-users/index.md)를 참고하세요.

사용자 역할과 권한에 대한 자세한 내용은 [역할과 권한](../../roles-and-permissions/index.md)을 참고하세요. 일반적인 사용자 관리에 대한 자세한 내용은 [사용자 관리](../index.md)를 참고하세요.

## 사용자 목록 보기

Grafana 서버에 계정이 있는 사용자 목록을 볼 수 있습니다. 각 사용자에게 어떤 역할을 할당했는지 알고 싶을 때 이 작업이 유용할 수 있습니다.

### 시작하기 전에

- Grafana 서버 관리자 권한이 있는지 확인합니다

**사용자 목록을 보려면 다음과 같이 합니다.**

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.

!!! note

    [조직 관리자](../../roles-and-permissions/index.md#organization-roles) 권한은 있지만 [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한은 *없는* 경우에도 [특정 조직의 사용자 목록을 볼](../manage-org-users/index.md#view-a-list-of-organization-users) 수 있습니다.

## 사용자 세부 정보 보기

사용자와 관련된 로그인, 조직, 권한 설정을 보려면 사용자 세부 정보를 확인하세요.

### 시작하기 전에

- Grafana 서버 관리자 권한이 있는지 확인합니다

**사용자 세부 정보를 보려면 다음과 같이 합니다.**

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.

사용자 계정에는 다음 섹션이 있습니다.

#### 사용자 정보

이 섹션에는 사용자가 업데이트할 수 있는 기본 사용자 정보가 있습니다.

#### 권한

이 항목은 사용자 계정에 Grafana 관리자 플래그가 적용되었는지 나타냅니다. 플래그가 **Yes**로 설정되어 있으면 해당 사용자는 Grafana 서버 관리자입니다.

#### 조직

이 섹션에는 사용자가 속한 조직과 할당된 역할이 나열됩니다.

#### 세션

이 섹션에는 최근 사용자 세션과 사용자가 로그인한 시간, 사용한 시스템에 대한 정보가 있습니다. 필요하면 강제로 로그아웃시킬 수 있습니다.

## 사용자 계정 편집하기

사용자 로그인 자격 증명을 수정하거나 사용자를 삭제, 비활성화 또는 활성화하려면 사용자 계정을 편집하세요.

### 시작하기 전에

- Grafana 서버 관리자 권한이 있는지 확인합니다

**사용자 계정을 편집하려면 다음과 같이 합니다.**

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. 필요에 따라 다음 작업을 수행합니다.

| 작업 | 설명 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 이름, 이메일 또는 사용자 이름 업데이트 | **사용자에게 이러한 변경 사항이 통지되나요?**. 변경한 뒤 **Save**를 클릭합니다. |
| 사용자의 비밀번호 변경 | 새 비밀번호는 네 자 이상이어야 합니다. 변경한 뒤 **Save**를 클릭합니다. |
| 사용자 삭제 | 이 작업은 Grafana 서버에서 사용자를 영구적으로 제거합니다. 변경한 뒤에는 사용자가 더 이상 로그인할 수 없습니다. |
| 사용자 계정 비활성화 | 이 작업은 사용자가 이 계정으로 로그인하지 못하게 하지만 계정을 삭제하지는 않습니다. 동료가 안식 휴가를 떠나는 경우 계정을 비활성화할 수 있습니다. |
| 사용자 계정 활성화 | 이 작업은 사용자 계정을 활성화합니다. |

## 사용자 추가하기

개인에게 Grafana 접근 권한을 수동으로 제공하려면 사용자를 추가하세요.

이 방법으로 사용자를 만들 때는 사용자의 비밀번호를 만들어야 합니다. 사용자는 이메일 알림을 받지 않습니다. 사용자를 Grafana에 초대하고 직접 비밀번호를 만들게 하려면 [사용자를 조직에 초대](../manage-org-users/index.md#invite-a-user-to-join-an-organization)하세요.

Oauth, SAML, LDAP 또는 Auth 프록시를 사용하여 고급 인증을 설정하면 사용자가 자동으로 만들어집니다.

### 시작하기 전에

- Grafana 서버 관리자 권한이 있는지 확인합니다.

**사용자를 추가하려면 다음과 같이 합니다.**

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. **New user**를 클릭합니다.
1. 필드를 채우고 **Create user**를 클릭합니다.

사용자를 만들면 시스템이 기본 조직의 뷰어 권한을 사용자에게 할당하며, 이는 변경할 수 있습니다. 이제 [사용자를 두 번째 조직에 추가](add-remove-user-to-org/index.md)할 수 있습니다.

!!! note

    [조직 관리자](../../roles-and-permissions/index.md#organization-roles) 권한은 있지만 [서버 관리자](../../roles-and-permissions/index.md#grafana-server-administrators) 권한은 *없는* 경우에도 [사용자를 조직에 초대](../manage-org-users/index.md#invite-a-user-to-join-an-organization)하여 사용자를 추가할 수 있습니다.

## 사용자를 Grafana에서 강제로 로그아웃시키기

사용자 계정이 침해되었거나 더 이상 Grafana 서버에 접근할 권한이 없다고 의심되면 사용자를 Grafana에서 강제로 로그아웃시킬 수 있습니다.

강제 로그아웃 작업은 Grafana에 로그인된 기기 하나 또는 모든 기기에 적용할 수 있습니다.

### 시작하기 전에

- Grafana 서버 관리자 권한이 있는지 확인합니다

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. Sessions 섹션까지 아래로 스크롤합니다.
1. 다음 작업 중 하나를 수행합니다.
    - Grafana에서 로그아웃시키려는 세션 항목 옆의 **Force logout**을 클릭합니다.
    - **Force logout from all devices**를 클릭합니다.
1. 로그아웃을 확인합니다.
