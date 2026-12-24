<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/assign-rbac-roles/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RBAC 역할 할당하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

이 주제에서는 역할 선택기, 프로비저닝, HTTP API를 사용하여 사용자와 팀에 고정 역할과 사용자 지정 역할을 할당하는 방법을 알아봅니다.

## UI에서 역할 선택기를 사용하여 고정 역할 할당하기

이 섹션에서는 다음 방법을 설명합니다.

- 조직 관리자로서 사용자, 팀 또는 서비스 계정에 고정 역할을 할당합니다.
- 서버 관리자로서 사용자에게 고정 역할을 할당합니다. 이 방법을 사용하면 조직을 전환할 필요 없이 여러 조직의 사용자에게 고정 역할을 할당할 수 있습니다.

두 경우 모두 할당은 해당 조직 안의 사용자, 팀 또는 서비스 계정에만 적용되며 다른 조직에는 적용되지 않습니다. 예를 들어 **Main** 조직에서 사용자에게 **Data source editor** 역할을 부여하면, 사용자는 **Main** 조직의 데이터 소스를 편집할 수 있지만 다른 조직에서는 편집할 수 없습니다.

**시작하기 전에:**

- [RBAC 도입 전략을 계획합니다](../plan-rbac-rollout-strategy/index.md).
- 사용자, 팀 또는 서비스 계정에 할당할 고정 역할을 파악합니다.

    사용할 수 있는 고정 역할에 대한 자세한 내용은 [RBAC 역할 정의](../rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

- 자신의 사용자 계정에 올바른 권한이 있는지 확인합니다.
    - 조직 안의 사용자, 팀 또는 서비스 계정에 권한을 할당하는 경우 조직 관리자 또는 서버 관리자 권한이 있어야 합니다.
    - 여러 조직에 속한 사용자에게 권한을 할당하는 경우 서버 관리자 권한이 있어야 합니다.
    - 사용자에게 RBAC를 할당하는 조직과 같은 조직에 할당된 `fixed:roles:writer` 고정 역할이 있거나, `users.roles:add` 및 `users.roles:remove` 권한이 있는 사용자 지정 역할이 있는 Grafana 사용자도 고정 역할을 할당할 수 있습니다.
    - 자신의 사용자 계정에 부여하려는 역할이 있어야 합니다. 예를 들어 팀에 `fixed:users:writer` 역할을 부여하려면 자신에게 해당 역할이 있어야 합니다.

**사용자, 팀 또는 서비스 계정에 고정 역할을 할당하려면 다음과 같이 합니다.**

1. Grafana에 로그인합니다.
2. 사용자, 팀 또는 서비스 계정이 있는 조직으로 전환합니다.

    조직 전환에 대한 자세한 내용은 [조직 전환하기](../../../user-management/user-preferences/index.md#switch-organizations)를 참고하세요.

3. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭한 다음 **Users**, **Teams** 또는 **Service accounts**를 클릭합니다.
4. **Role** 열에서 사용자, 팀 또는 서비스 계정에 할당할 고정 역할을 선택합니다.
5. **Update**를 클릭합니다.

**서버 관리자로서 고정 역할을 할당하려면 다음과 같이 합니다.**

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. Organizations 섹션에서 **Change role**을 클릭합니다.
1. 사용자에게 할당할 조직 안의 역할을 선택합니다.
1. **Save**를 클릭합니다.

## HTTP API를 사용하여 고정 역할 또는 사용자 지정 역할 할당하기

이 섹션에서는 다음 방법을 설명합니다.

- 조직 관리자로서 사용자, 팀 또는 서비스 계정에 고정 역할을 할당합니다.

**시작하기 전에:**

- [RBAC 도입 전략을 계획합니다](../plan-rbac-rollout-strategy/index.md).
- 사용자, 팀 또는 서비스 계정에 할당할 고정 역할을 파악합니다.

    사용할 수 있는 고정 역할에 대한 자세한 내용은 [RBAC 역할 정의](../rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

- 자신의 사용자 계정에 올바른 권한이 있는지 확인합니다.
    - 조직 안의 사용자, 팀 또는 서비스 계정에 권한을 할당하는 경우 조직 관리자 또는 서버 관리자 권한이 있어야 합니다.
    - 여러 조직에 속한 사용자에게 권한을 할당하는 경우 서버 관리자 권한이 있어야 합니다.
    - 사용자에게 RBAC를 할당하는 조직과 같은 조직에 할당된 `fixed:roles:writer` 고정 역할이 있거나, `users.roles:add` 및 `users.roles:remove` 권한이 있는 사용자 지정 역할이 있는 Grafana 사용자도 고정 역할을 할당할 수 있습니다.
    - 자신의 사용자 계정에 부여하려는 역할이 있어야 합니다. 예를 들어 팀에 `fixed:users:writer` 역할을 부여하려면 자신에게 해당 역할이 있어야 합니다.

**사용자 또는 서비스 계정에 고정 역할을 할당하려면 다음과 같이 합니다.**

[사용자 역할 할당용 RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#add-a-user-role-assignment)를 참고하세요.

사용자 ID 대신 서비스 계정 ID를 사용할 수 있습니다.

**팀에 고정 역할을 할당하려면 다음과 같이 합니다.**

[팀 역할 할당용 RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#add-a-team-role-assignment)를 참고하세요.

## 프로비저닝을 사용하여 팀에 고정 역할 또는 사용자 지정 역할 할당하기

Grafana 역할 선택기를 사용하는 대신 파일 기반 프로비저닝을 사용하여 팀에 고정 역할을 할당할 수 있습니다. 팀이 많은 경우 프로비저닝을 사용하면 역할 할당을 더 쉽게 수행하고 관리할 수 있습니다.

**시작하기 전에:**

- [역할 프로비저닝](../rbac-grafana-provisioning/index.md)을 참고하세요.
- 고정 역할을 추가하려는 팀이 존재하는지 확인합니다. 팀 만들기에 대한 자세한 내용은 [팀 관리하기](../../../team-management/index.md)를 참고하세요.

**팀에 역할을 할당하려면 다음과 같이 합니다.**

1. YAML 설정 파일을 엽니다.

1. 다음 표를 참고하여 어트리뷰트와 값을 추가합니다.

    | 어트리뷰트 | 설명 |
    | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | `roles` | 만들거나 업데이트할 하나 이상의 사용자 지정 역할을 입력합니다. |
    | `roles > name` | 사용자 지정 역할의 이름을 입력합니다. |
    | `roles > version` | 사용자 지정 역할 버전 번호를 입력합니다. 역할 할당은 역할 버전 번호와 독립적입니다. |
    | `roles > global` | `true`를 입력합니다. 그러지 않으면 `orgId`를 지정할 수 있습니다. |
    | `roles > permissions` | 권한의 `action` 및 `scope` 값을 입력합니다. 권한 작업과 범위에 대한 자세한 내용은 [RBAC 권한, 작업, 범위](../custom-role-actions-scopes/index.md)를 참고하세요. |
    | `teams` | 사용자 지정 역할을 추가할 하나 이상의 팀을 입력합니다. |
    | `teams > orgId` | 팀은 조직에 속하므로 `orgId` 값을 추가해야 합니다. |
    | `teams > name` | 팀의 이름을 입력합니다. |
    | `teams > roles` | 팀에 부여할 하나 이상의 사용자 지정 역할 또는 고정 역할을 입력합니다. |
    | `teams > roles > name` | 역할의 이름을 입력합니다. |
    | `teams > roles > global` | `true`를 입력하거나 팀에 할당할 역할의 `orgId`를 지정합니다. 고정 역할은 전역입니다. |

    사용자 지정 역할 관리에 대한 자세한 내용은 [프로비저닝을 사용하여 사용자 지정 역할 만들기](../manage-rbac-roles/index.md#create-custom-roles-using-provisioning)를 참고하세요.

1. 프로비저닝 설정 파일을 다시 불러옵니다.

    런타임에 프로비저닝 설정을 다시 불러오는 방법에 대한 자세한 내용은 [프로비저닝 설정 다시 불러오기](../../../../developer-resources/api-reference/http-api/api-legacy/admin.md#reload-provisioning-configurations)를 참고하세요.

다음 예제는 `custom:users:writer` 역할을 만들고 `fixed:users:writer` 역할과 함께 `user writers` 및 `user admins` 팀에 할당합니다.

다음 예제는 아래 작업을 수행합니다.

- `custom:users:writer` 역할을 만듭니다.
- `custom:users:writer` 역할과 `fixed:users:writer` 역할을 `user admins` 및 `user writers` 팀에 할당합니다.

```yaml
# config file version
apiVersion: 2

# Roles to insert/update in the database
roles:
  - name: 'custom:users:writer'
    description: 'List/update other users in the organization'
    version: 1
    global: true
    permissions:
      - action: 'org.users:read'
        scope: 'users:*'
      - action: 'org.users:write'
        scope: 'users:*'

# Assignments to teams
teams:
  - name: 'user writers'
    orgId: 1
    roles:
      # Custom role assignment
      - name: 'custom:users:writer'
        global: true
      # Fixed role assignment
      - name: 'fixed:users:writer'
        global: true
  - name: 'user admins'
    orgId: 1
    roles:
      - name: 'custom:users:writer'
        global: true
      - name: 'fixed:users:writer'
        global: true
```

> **참고**: 역할을 할당하기 위해 프로비저닝 설정 파일에 역할을 정의할 필요는 없습니다. 데이터베이스에 역할이 있으면 할당할 수 있습니다.

**팀에서 역할 할당을 제거하려면 다음과 같이 합니다.**

팀에서 할당을 제거하려면 `teams > roles` 섹션에 `state: absent`를 추가하고 설정 파일을 다시 불러옵니다.

다음 예제는 아래 작업을 수행합니다.

- `custom:users:writer` 역할을 만듭니다.
- `custom:users:writer` 역할과 `fixed:users:writer` 역할을 `user admins` 팀에 할당합니다.
- `user writers` 팀에 `custom:users:writer` 및 `fixed:users:writer` 할당이 있으면 해당 할당을 제거합니다.

```yaml
# config file version
apiVersion: 2

# Roles to insert/update in the database
roles:
  - name: 'custom:users:writer'
    description: 'List/update other users in the organization'
    version: 1
    global: true
    permissions:
      - action: 'org.users:read'
        scope: 'users:*'
      - action: 'org.users:write'
        scope: 'users:*'

# Assignments to teams
teams:
  - name: 'user writers'
    orgId: 1
    roles:
      - name: 'fixed:users:writer'
        global: true
        state: 'absent' # Remove assignment
      - name: 'custom:users:writer'
        global: true
        state: 'absent' # Remove assignment
  - name: 'user admins'
    orgId: 1
    roles:
      - name: 'fixed:users:writer'
        global: true
      - name: 'custom:users:writer'
        global: true
```

> **참고**: 역할을 취소하기 위해 프로비저닝 설정 파일에 역할을 정의할 필요는 없습니다. 데이터베이스에 역할이 있으면 취소할 수 있습니다.
