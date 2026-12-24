<!-- 원문: https://grafana.com/docs/grafana/latest/administration/user-management/server-user-management/add-remove-user-to-org/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 조직에 사용자를 추가하거나 제거하기

서버 관리자는 조직에 사용자를 추가하고 제거할 수 있습니다. 조직 관리자로서 이 작업을 수행하려면 [조직의 사용자 관리하기](https://grafana.com/docs/grafana/latest/administration/user-management/manage-org-users/)를 참고하세요.

## 조직에 사용자 추가하기

사용자가 대시보드, 데이터 소스, 재생 목록 같은 조직 리소스에 접근할 수 있게 하려면 조직에 사용자를 추가하세요. 사용자는 하나 이상의 조직에 속해야 합니다.

조직마다 Admin 역할을 지정해야 합니다. 조직에 추가하는 첫 번째 사용자는 기본적으로 Admin이 됩니다. 사용자에게 Admin 역할을 할당한 후에는 다른 사용자를 Admin, Editor 또는 Viewer로 조직에 추가할 수 있습니다.

### 시작하기 전에

- [조직 만들기](../../../organization-management/index.md#create-an-organization)
- Grafana에 [사용자 추가하기](#add-a-user)
- [Grafana 서버 관리자 권한](../assign-remove-server-admin-privileges/index.md)이 있는지 확인합니다

**조직에 사용자를 추가하는 방법**:

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. Organizations 섹션에서 **Add user to organization**을 클릭합니다.
1. 조직과 역할을 선택합니다.

    사용자 권한에 대한 자세한 내용은 [조직 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-roles)을 참고하세요.

1. **Add to organization**을 클릭합니다.

다음에 로그인하면 사용자는 사용자 프로필 메뉴의 Switch Organizations 옵션을 사용하여 새 조직으로 이동할 수 있습니다.

!!! note

    [조직 관리자](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-roles) 권한이 있고 [서버 관리자](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#grafana-server-administrators) 권한은 *없는* 경우에도 [조직에 참여하도록 사용자를 초대](https://grafana.com/docs/grafana/latest/administration/user-management/manage-org-users/#invite-a-user-to-join-an-organization)할 수 있습니다.

## 조직에서 사용자 제거하기

사용자가 더 이상 해당 조직의 대시보드, 데이터 소스 또는 경보에 접근할 필요가 없으면 조직에서 사용자를 제거하세요.

### 시작하기 전에

- Grafana 서버 관리자 권한이 있는지 확인합니다

**조직에서 사용자를 제거하는 방법**:

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. Organization 섹션에서 사용자를 제거할 조직 옆의 **Remove from organization**을 클릭합니다.
1. **Confirm removal**을 클릭합니다.

> **참고:** [조직 관리자](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-roles) 권한이 있고 [서버 관리자](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#grafana-server-administrators) 권한은 *없는* 경우에도 조직 설정의 Users 섹션에서 [조직의 사용자를 제거](https://grafana.com/docs/grafana/latest/administration/user-management/manage-org-users/#remove-a-user-from-an-organization)할 수 있습니다.
