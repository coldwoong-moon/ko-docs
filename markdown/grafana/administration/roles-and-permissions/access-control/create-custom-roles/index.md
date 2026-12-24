<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/create-custom-roles/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자 지정 RBAC 역할 만들기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

기본 역할과 고정 역할이 권한 요구 사항을 충족하지 않으면 사용자 지정 RBAC 역할을 만드세요. 역할을 맞춤 설정하는 데 사용할 수 있는 작업과 범위의 목록은 [Grafana RBAC 권한 작업과 범위](../custom-role-actions-scopes/index.md)를 참고하세요.

!!! caution

    **사용자 지정 역할을 만들기 전에** 다음을 사용하여 접근 요구 사항을 충족할 수 있는지 고려하세요.

    - **[폴더 권한](../../folder-access-control/index.md)**: 폴더별로 대시보드, 경보 규칙, 기타 리소스에 대한 접근 제어
    - **[고정 역할](../rbac-fixed-basic-role-definitions/index.md)**: 일반적인 접근 패턴을 위해 미리 만들어진 역할

    이러한 옵션이 제공하지 않는 세분화된 제어가 필요한 경우에만 사용자 지정 역할을 사용하세요.

현재 Grafana UI에서는 사용자 지정 역할을 만들고 편집할 수 없습니다. 대신 다음 방법 중 하나를 사용하세요.

- [RBAC HTTP API](#create-custom-roles-using-the-http-api)
- [Terraform](#create-custom-roles-using-terraform)
- YAML 파일을 사용하는 [Grafana 프로비저닝](#create-custom-roles-using-file-based-provisioning)

## 시작하기 전에

시작하기 전에 다음 사항에 유의하세요.

- [RBAC 도입 전략을 계획합니다](../plan-rbac-rollout-strategy/index.md).
- 사용자 지정 역할에 추가할 권한을 결정합니다. 작업과 범위의 목록을 보려면 [RBAC 권한, 작업, 범위](../custom-role-actions-scopes/index.md)를 참고하세요.
- 사용자 지정 역할을 만들 권한이 있는지 확인합니다.
    - 기본적으로 Grafana Admin 역할에는 사용자 지정 역할을 만들 권한이 있습니다.
    - Grafana Admin은 관련 권한이 있는 사용자 지정 역할을 만들고 `permissions:type:delegate` 범위를 추가하여 사용자 지정 역할 권한을 다른 사용자에게 위임할 수 있습니다.

## HTTP API를 사용하여 사용자 지정 역할 만들기

다음 예제는 Grafana HTTP API를 사용하여 사용자 지정 역할을 만드는 방법을 보여 줍니다. HTTP API에 대한 자세한 내용은 [새 사용자 지정 역할 만들기](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#create-a-new-custom-role)를 참고하세요.

!!! note

    사용자 지정 역할을 만들 때는 자신이 이미 가진 권한만 부여할 수 있습니다. 예를 들어 `users:create` 권한만 있으면 다른 권한을 포함하는 역할을 만들 수 없습니다.

다음 예제는 `custom:users:admin` 역할을 만들고 `users:create` 작업을 할당합니다.

**요청 예제**

```
curl --location --request POST '<grafana_url>/api/access-control/roles/' \
--header 'Authorization: Basic YWRtaW46cGFzc3dvcmQ=' \
--header 'Content-Type: application/json' \
--data-raw '{
    "version": 1,
    "uid": "jZrmlLCkGksdka",
    "name": "custom:users:admin",
    "displayName": "custom users admin",
    "description": "My custom role which gives users permissions to create users",
    "global": true,
    "permissions": [
        {
            "action": "users:create"
        }
    ]
}'
```

**응답 예제**

```
{
    "version": 1,
    "uid": "jZrmlLCkGksdka",
    "name": "custom:users:admin",
    "displayName": "custom users admin",
    "description": "My custom role which gives users permissions to create users",
    "global": true,
    "permissions": [
        {
            "action": "users:create",
            "updated": "2021-05-17T22:07:31.569936+02:00",
            "created": "2021-05-17T22:07:31.569935+02:00"
        }
    ],
    "updated": "2021-05-17T22:07:31.564403+02:00",
    "created": "2021-05-17T22:07:31.564403+02:00"
}
```

자세한 내용은 [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#create-a-new-custom-role)를 참고하세요.

## Terraform을 사용하여 사용자 지정 역할 만들기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 사용자 지정 역할과 역할 할당을 관리할 수 있습니다. RBAC를 코드로 관리하려는 Grafana Cloud 사용자에게 권장되는 방법입니다. 자세한 내용은 [Terraform으로 RBAC 프로비저닝하기](../rbac-terraform-provisioning/index.md)를 참고하세요.

다음 예제는 사용자 지정 역할을 만들어 팀에 할당합니다.

```terraform
resource "grafana_role" "custom_folder_manager" {
  name        = "custom:folders:manager"
  description = "Custom role for reading and creating folders"
  uid         = "custom-folders-manager"
  version     = 1
  global      = true

  permissions {
    action = "folders:read"
    scope  = "folders:*"
  }

  permissions {
    action = "folders:create"
    scope  = "folders:uid:general" # Allows creating folders at the root level
  }
}

resource "grafana_role_assignment" "custom_folder_manager_assignment" {
  role_uid = grafana_role.custom_folder_manager.uid
  teams    = ["<TEAM_UID>"]
}
```

자세한 내용은 Terraform Registry의 [`grafana_role`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/role) 및 [`grafana_role_assignment`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/role_assignment) 문서를 참고하세요.

## 파일 기반 프로비저닝을 사용하여 사용자 지정 역할 만들기

자체 관리형 인스턴스에서는 [파일 기반 프로비저닝](../rbac-grafana-provisioning/index.md)을 사용하여 사용자 지정 역할을 만들 수 있습니다.

1. YAML 설정 파일을 열고 `roles` 섹션을 찾습니다.

1. 다음 표를 참고하여 어트리뷰트와 값을 추가합니다.

| 어트리뷰트 | 설명 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name` | 관리자가 역할의 목적을 이해하는 데 도움이 되는, 사람이 읽기 쉬운 역할 식별자입니다. `name`은 필수이며 190자를 초과할 수 없습니다. ASCII 문자를 사용할 것을 권장합니다. 역할 이름은 조직 안에서 고유해야 합니다. |
| `uid` | 역할과 연결된 고유 식별자입니다. UID를 사용하여 역할을 변경하거나 삭제할 수 있습니다. UID를 직접 생성하거나 Grafana가 생성하게 할 수 있습니다. 같은 Grafana 인스턴스 안에서 같은 UID를 사용할 수 없습니다. |
| `orgId` | 역할이 속한 조직을 식별합니다. `orgId`를 지정하지 않으면 [기본 조직 ID](../../../../setup-grafana/configure-grafana/index.md#auto_assign_org_id)가 사용됩니다. |
| `global` | 전역 역할은 특정 조직과 연결되지 않으므로 모든 조직에서 재사용할 수 있습니다. 이 설정은 `orgId`를 재정의합니다. |
| `displayName` | UI에 표시되는 사람이 읽기 쉬운 텍스트입니다. 역할 표시 이름은 ASCII 기반 문자 190자를 초과할 수 없습니다. 고정 역할의 경우 표시 이름이 지정된 대로 표시됩니다. 표시 이름을 설정하지 않으면 표시 이름에서 `':'`(쌍점)이 `' '`(공백)으로 바뀝니다. |
| `description` | 역할이 제공하는 권한을 설명하는 사람이 읽기 쉬운 텍스트입니다. |
| `group` | 역할 선택기에서 역할을 구성합니다. |
| `version` | 역할의 현재 버전을 정의하는 양의 정수이며, 더 새로운 변경 사항을 덮어쓰지 않도록 합니다. |
| `hidden` | 숨겨진 역할은 역할 선택기에 나타나지 않습니다. |
| `state` | 역할의 상태입니다. 기본값은 `present`이지만 `absent`로 설정하면 역할이 제거됩니다. |
| `force` | 상태 `absent`와 함께 사용하여 역할과 모든 할당을 강제로 제거할 수 있습니다. |
| `from` | 권한을 복사할 역할의 선택적 목록입니다. |
| `permissions` | 사용자에게 Grafana 리소스에 대한 접근 권한을 제공합니다. 권한 목록은 [RBAC 권한 작업과 범위](../rbac-fixed-basic-role-definitions/index.md)를 참고하세요. 어떤 권한을 할당할지 모르는 경우 권한이 없는 역할을 자리 표시자로 만들고 할당할 수 있습니다. `from` 어트리뷰트를 사용하면 권한 목록에 `state`를 추가하여 추가 권한이나 제거할 권한을 지정할 수 있습니다. |

1. 프로비저닝 설정 파일을 다시 불러옵니다.

    런타임에 프로비저닝 설정을 다시 불러오는 방법에 대한 자세한 내용은 [프로비저닝 설정 다시 불러오기](../../../../developer-resources/api-reference/http-api/api-legacy/admin.md#reload-provisioning-configurations)를 참고하세요.

다음 예제는 로컬 역할을 만듭니다.

```yaml
# config file version
apiVersion: 2

roles:
  - name: custom:users:writer
    description: 'List, create, or update other users.'
    version: 1
    orgId: 1
    permissions:
      - action: 'users:read'
        scope: 'global.users:*'
      - action: 'users:write'
        scope: 'global.users:*'
      - action: 'users:create'
```

다음 예제는 숨겨진 전역 역할을 만듭니다. `global: true` 옵션은 전역 역할을 만들고, `hidden: true` 옵션은 역할 선택기에서 역할을 숨깁니다.

```yaml
# config file version
apiVersion: 2

roles:
  - name: custom:users:writer
    description: 'List, create, or update other users.'
    version: 1
    global: true
    hidden: true
    permissions:
      - action: 'users:read'
        scope: 'global.users:*'
      - action: 'users:write'
        scope: 'global.users:*'
      - action: 'users:create'
```

다음 예제는 다른 고정 역할을 기반으로 전역 역할을 만듭니다. `from` 옵션에는 권한을 복사할 역할이 포함됩니다.
권한의 `state: absent` 옵션을 사용하여 복사에서 제외할 권한을 지정할 수 있습니다.

```yaml
# config file version
apiVersion: 2

roles:
  - name: custom:org.users:writer
    description: 'List and remove other users from the organization.'
    version: 1
    global: true
    from:
      - name: 'fixed:org.users:reader'
        global: true
      - name: 'fixed:org.users:writer'
        global: true
    permissions:
      - action: 'org.users:write'
        scope: 'users:*'
        state: 'absent'
      - action: 'org.users:add'
        scope: 'users:*'
        state: 'absent'
```

## Grafana 프로비저닝을 사용하여 사용자 지정 역할 삭제하기

더 이상 필요하지 않은 사용자 지정 역할을 삭제하세요. 사용자 지정 역할을 삭제하면 할당된 사용자와 팀에서 해당 역할이 제거됩니다.

**시작하기 전에:**

- 삭제할 하나 이상의 역할을 파악합니다.
- YAML 설정 파일에 접근할 수 있는지 확인합니다.

**사용자 지정 역할을 삭제하려면 다음과 같이 합니다.**

1. YAML 설정 파일을 열고 `roles` 섹션을 찾습니다.

1. 다음 표를 참고하여 어트리뷰트와 값을 추가합니다.

    | 어트리뷰트 | 설명 |
    | --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
    | `name` | 삭제할 사용자 지정 역할의 이름입니다. 역할 이름 대신 `uid`를 지정할 수 있습니다. 역할 `name` 또는 `uid`는 필수입니다. |
    | `orgId` | 역할이 속한 조직을 식별합니다. |
    | `state` | 역할의 상태이며, 제거를 트리거하려면 `absent`로 설정합니다. |
    | `force` | `true`로 설정하면 기존 할당이 있어도 역할이 제거됩니다. |

1. 프로비저닝 설정 파일을 다시 불러옵니다.

    런타임에 프로비저닝 설정을 다시 불러오는 방법에 대한 자세한 내용은 [프로비저닝 설정 다시 불러오기](../../../../developer-resources/api-reference/http-api/api-legacy/admin.md#reload-provisioning-configurations)를 참고하세요.

다음 예제는 사용자 지정 역할을 삭제합니다.

```yaml
# config file version
apiVersion: 2

roles:
  - name: 'custom:reports:editor'
    orgId: 1
    state: 'absent'
    force: true
```

API를 사용하여 사용자 지정 역할을 삭제할 수도 있습니다. 자세한 내용은 [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#delete-a-custom-role)를 참고하세요.
