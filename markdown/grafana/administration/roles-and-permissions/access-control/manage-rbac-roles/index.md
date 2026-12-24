<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/manage-rbac-roles/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RBAC 역할 관리하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

이 섹션에는 역할과 연결된 권한을 보고, 사용자 지정 역할을 만들고, 역할을 업데이트하고 삭제하는 방법에 대한 지침이 있습니다.

## 기본 역할 정의 보기

API를 사용하거나 Admin으로 로그인한 상태에서 브라우저로 엔드포인트 URL에 직접 이동하여 연결된 모든 권한을 포함한 기본 역할의 전체 정의를 가져올 수 있습니다.

### API 사용하기

기본 역할의 정의를 가져오려면 다음과 같이 합니다.

```bash
GET /api/access-control/roles/basic_<role>
```

여기서 `<role>`은 `viewer`, `editor`, `admin`, `grafana_admin` 중 하나입니다.

예를 들어 Viewer 역할 정의를 가져오려면 다음과 같이 합니다.

```bash
curl --location 'https://<your-stack-name>.grafana.net/api/access-control/roles/basic_viewer' \
  --header 'Authorization: Bearer <service-account-token>'
```

### 브라우저 사용하기

브라우저에서 다음 주소로 이동하여 역할 정의를 직접 볼 수도 있습니다.

```
https://<your-stack-name>.grafana.net/api/access-control/roles/basic_viewer
```

이 방법은 Admin 사용자로 로그인했을 때 작동합니다.

자세한 내용은 [역할 가져오기](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#get-a-role)를 참고하세요.

기본 역할과 고정 역할 할당은 [RBAC 역할 정의](../rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

## 역할 권한 업데이트하기

기본 역할의 기본 권한이 요구 사항을 충족하지 않으면 변경할 수 있습니다.

기본 역할은 변경할 수 있습니다. 사용자 지정 역할을 만들지 않고도 `Viewer`, `Editor`, `Admin`, `Grafana Admin` 역할의 개별 권한을 추가하거나 제거할 수 있습니다. 각 권한은 `action`과 `scope`의 조합입니다. 예를 들어 `basic:viewer` 역할에서 관련 권한을 제거하여 모든 뷰어의 특정 앱 플러그인 접근을 제거할 수 있습니다.

기본 역할 권한을 변경하기 전에 어떤 역할을 수정할지, 변경이 사용자와 팀에 어떤 영향을 미치는지 결정하세요. 계획에 대한 안내는 [RBAC 도입 전략 계획하기](../plan-rbac-rollout-strategy/index.md)를 참고하세요.

!!! caution

    기본 역할에 대한 변경 사항은 Grafana 인스턴스의 모든 [조직](../../../organization-management/index.md)에 적용됩니다. 예를 들어 `Viewer` 기본 역할에 `fixed:users:writer` 역할의 권한을 추가하면 인스턴스의 모든 조직에 있는 모든 뷰어가 사용자를 만들 수 있습니다.

    기본 역할 변경은 단일 Grafana 인스턴스로 범위가 한정됩니다. Grafana Cloud에서는 각 스택이 별도의 인스턴스이므로 스택마다 개별적으로 변경 사항을 적용해야 합니다.

!!! note

    모든 뷰어, 편집자 또는 관리자가 아니라 특정 사용자나 팀의 접근만 변경하면 되는 경우 기본 역할을 그대로 두세요. 대신 `No Basic Role` 조직 역할을 할당하고 해당 사용자나 팀에 고정 역할 또는 사용자 지정 역할을 부여하세요. 자세한 내용은 [RBAC 역할 할당하기](../assign-rbac-roles/index.md)를 참고하세요.

[설정 파일을 통해](#update-basic-role-permissions-in-the-configuration-file) 또는 [RBAC API를 사용하여](#update-basic-role-permissions-using-the-rbac-api) 기본 역할의 권한을 변경할 수 있습니다.

### 설정 파일에서 기본 역할 권한 업데이트하기

시작하기 전에 기본 역할에 추가하거나 제거할 권한을 결정하세요. 기본 역할과 연결된 권한에 대한 자세한 내용은 [RBAC 역할 정의](../rbac-fixed-basic-role-definitions/index.md#basic-role-assignments)를 참고하세요.

!!! note

    `None` 권한은 수정할 수 없습니다.

기본 역할의 권한을 변경하려면 다음과 같이 합니다.

1. YAML 설정 파일을 열고 `roles` 섹션을 찾습니다.

1. 다음 표를 참고하여 어트리뷰트와 값을 추가합니다.

    | 어트리뷰트 | 설명 |
    | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | `name` | 업데이트할 기본 역할의 이름입니다. 역할 이름 대신 `uid`를 지정할 수 있습니다. 역할 `name` 또는 `uid`는 필수입니다. |
    | `orgId` | 역할이 속한 조직을 식별합니다. 전역 역할임을 지정하려면 대신 `global`을 사용할 수 있습니다. |
    | `version` | 역할의 버전을 식별하며, 더 새로운 변경 사항을 덮어쓰지 않도록 합니다. |
    | `overrideRole` | true로 설정하면 데이터베이스의 버전과 관계없이 역할이 업데이트됩니다. `overrideRole`을 `true`로 설정하면 `version`을 지정할 필요가 없습니다. |
    | `from` | 권한을 복사할 역할의 목록입니다. |
    | `permissions > state` | 권한의 상태입니다. `absent`로 설정하면 복사 목록에서 확실히 제외됩니다. |

1. 프로비저닝 설정 파일을 다시 불러옵니다. 런타임에 프로비저닝 설정을 다시 불러오는 방법에 대한 자세한 내용은 [프로비저닝 설정 다시 불러오기](../../../../developer-resources/api-reference/http-api/api-legacy/admin.md#reload-provisioning-configurations)를 참고하세요.

#### 예제: Grafana Admin 역할 수정하기

다음 예제는 `Grafana Admin` 기본 역할 권한을 수정합니다.

새 설정에서는 다음과 같습니다.

- 팀에 대한 역할을 나열, 부여, 취소하는 권한이 제거됩니다.
- Grafana 폴더를 읽고 쓰는 권한이 추가됩니다.

```yaml
# config file version
apiVersion: 2

roles:
  - name: 'basic:grafana_admin'
    global: true
    version: 3
    from:
      - name: 'basic:grafana_admin'
        global: true
    permissions:
      # Permissions to remove
      - action: 'teams.roles:read'
        scope: 'teams:*'
        state: 'absent'
      - action: 'teams.roles:remove'
        scope: 'permissions:type:delegate'
        state: 'absent'
      - action: 'teams.roles:add'
        scope: 'permissions:type:delegate'
        state: 'absent'
      # Permissions to add
      - action: 'folders:read'
        scope: 'folder:*'
      - action: 'folders:write'
        scope: 'folder:*'
```

!!! note

    `from` 섹션에 여러 `fixed`, `basic` 또는 `custom` 역할을 추가할 수 있습니다. 해당 역할의 권한이 복사되어 기본 역할에 추가됩니다.
    변경 사항이 반영되도록 역할 버전을 반드시 **늘리세요**.

### RBAC API를 사용하여 기본 역할 권한 업데이트하기

스크립트나 CI 파이프라인 등에서 프로그래밍 방식으로 기본 역할 권한을 변경하려면 RBAC HTTP API를 사용하세요. API는 두 엔드포인트를 사용합니다.

- `GET /api/access-control/roles/{roleUID}`는 기본 역할과 모든 권한을 반환합니다. [역할 가져오기](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#get-a-role)를 참고하세요.
- `PUT /api/access-control/roles/{roleUID}`는 역할의 권한을 전송한 집합으로 교체합니다. [역할 업데이트하기](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#update-a-role)를 참고하세요.

기본 역할 UID는 `basic_<role>` 패턴을 따르며, 여기서 `<role>`은 `viewer`, `editor`, `admin` 또는 `grafana_admin`입니다.

`PUT`은 전체 권한 집합을 교체하므로 먼저 현재 역할을 가져와 권한을 수정하고 `version`을 늘린 다음 결과를 다시 전송하세요. 각 요청은 `Role writer` 역할이 있는 [서비스 계정 토큰](../../../service-accounts/index.md) 또는 `Grafana Admin`으로 기본 인증을 사용하여 인증합니다.

!!! note

    전역 기본 역할을 업데이트할 때 요청 본문에 `global: true`를 전송하고 `version`을 현재 버전보다 높은 값으로 설정하세요. Grafana는 버전을 올리지 않는 업데이트를 거부합니다.

#### 예제: API를 사용하여 Grafana Admin 역할 수정하기

다음 예제는 API를 사용하여 [설정 파일 예제](#example-modify-the-grafana-admin-role)와 같은 변경을 수행합니다. 팀에 대한 역할을 나열, 부여, 취소하는 권한을 제거하고 Grafana 폴더를 읽고 쓰는 권한을 추가합니다.

이 스크립트는 `basic:grafana_admin` 역할을 가져오고, `jq`로 권한을 제거하고 추가하고, 버전을 늘리고, 역할을 업데이트합니다.

```bash
# Fetch the role, modify its permissions, and increment its version
curl -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" \
  -X GET '<GRAFANA_URL>/api/access-control/roles/basic_grafana_admin' | \
  jq 'del(.created) | del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
  jq 'del(.permissions[] | select(.action == "teams.roles:read")) | del(.permissions[] | select(.action == "teams.roles:add")) | del(.permissions[] | select(.action == "teams.roles:remove"))' | \
  jq '.permissions += [{"action": "folders:read", "scope": "folders:*"}, {"action": "folders:write", "scope": "folders:*"}]' > basic_grafana_admin.json

# Update the role with the modified permissions
curl -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" -H "Content-Type: application/json" \
  -X PUT -d @basic_grafana_admin.json \
  '<GRAFANA_URL>/api/access-control/roles/basic_grafana_admin'
```

다음 자리 표시자를 바꾸세요.

- *`<SERVICE_ACCOUNT_TOKEN>`*: 역할을 읽고 쓸 권한이 있는 서비스 계정 토큰입니다. 예를 들면 `glsa_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`입니다. 대신 기본 인증을 사용하려면 `Authorization` 헤더를 `-u admin:<PASSWORD>`로 바꾸세요.
- *`<GRAFANA_URL>`*: Grafana 인스턴스의 기본 URL입니다. 예를 들어 Grafana Cloud에서는 `https://<YOUR_STACK_NAME>.grafana.net`, 로컬 인스턴스에서는 `http://localhost:3000`입니다.

`jq` 필터는 먼저 읽기 전용인 `created` 및 `updated` 타임스탬프를 제거하고 역할의 `version`을 늘린 다음, 원하지 않는 권한을 제거하고, 마지막으로 새 권한을 추가합니다. `PUT` 요청은 결과로 얻은 역할 정의를 Grafana로 다시 전송합니다.

#### 예제: Viewer의 Grafana Assistant 접근 제거하기

기본적으로 뷰어는 Grafana Assistant를 포함하여 조직 역할이 허용하는 모든 앱 플러그인에 접근할 수 있습니다. 뷰어가 Grafana Assistant에 접근하지 못하게 하려면 `basic:viewer` 역할에서 다음 권한을 제거하세요.

| 작업 | 범위 |
| ------------------------------------ | ---------------------------------- |
| `grafana-assistant-app.chats:access` | |
| `plugins.app:access` | `plugins:id:grafana-assistant-app` |

설정 파일 또는 API로 이러한 권한을 제거할 수 있습니다.

프로비저닝 파일의 `role > from` 목록과 `permission > state` 옵션을 사용하여 권한을 제거합니다.

```yaml
apiVersion: 2

roles:
  - name: 'basic:viewer'
    global: true
    version: 9
    from:
      - name: 'basic:viewer'
        global: true
    permissions:
      - action: 'grafana-assistant-app.chats:access'
        state: 'absent'
      - action: 'plugins.app:access'
        scope: 'plugins:id:grafana-assistant-app'
        state: 'absent'
```

또는 RBAC HTTP API를 사용합니다. 다음 스크립트는 `basic:viewer` 역할을 가져오고, Grafana Assistant 권한 두 개를 제거하고, 버전을 늘리고, 역할을 업데이트합니다.

```bash
# Fetch the role, remove the Grafana Assistant permissions, and increment its version
curl -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" \
  -X GET '<GRAFANA_URL>/api/access-control/roles/basic_viewer' | \
  jq 'del(.created) | del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
  jq 'del(.permissions[] | select(.action == "grafana-assistant-app.chats:access")) | del(.permissions[] | select(.action == "plugins.app:access" and .scope == "plugins:id:grafana-assistant-app"))' > basic_viewer.json

# Update the role with the modified permissions
curl -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" -H "Content-Type: application/json" \
  -X PUT -d @basic_viewer.json \
  '<GRAFANA_URL>/api/access-control/roles/basic_viewer'
```

다음 자리 표시자를 바꾸세요.

- *`<SERVICE_ACCOUNT_TOKEN>`*: 역할을 읽고 쓸 권한이 있는 서비스 계정 토큰입니다.
- *`<GRAFANA_URL>`*: Grafana 인스턴스의 기본 URL입니다.

다른 앱 플러그인의 ID를 찾으려면 [앱 플러그인용 RBAC](../rbac-for-app-plugins/index.md)를 참고하세요. 해당 페이지에서는 기본 역할을 변경하지 않고 특정 사용자와 팀에 세분화된 앱 플러그인 접근 권한을 부여하는 방법도 설명합니다.

## 기본 역할을 기본값으로 재설정하기

기본 역할 권한을 기본값으로 재설정하는 방법은 두 가지입니다.

### 설정 옵션 사용하기

> **참고**: Grafana Enterprise 9.4부터 사용할 수 있습니다.

> 경고: 이 옵션을 true로 두면 부팅할 때마다 권한이 재설정됩니다.

[`reset_basic_roles`](../configure-rbac/index.md#configure-rbac-in-grafana) 옵션을 사용하여 Grafana 인스턴스가 부팅될 때 기본 역할 권한을 기본값으로 재설정합니다.

1. 설정 파일을 열고 rbac 섹션을 다음과 같이 업데이트합니다.

```bash
[rbac]
reset_basic_roles = true
```

### HTTP 엔드포인트 사용하기

설정 옵션의 대안으로 HTTP 엔드포인트를 사용할 수 있습니다.

1. YAML 설정 파일을 열고 `roles` 섹션을 찾습니다.

1. `Grafana Admin`에 `action: "roles:write", scope: "permissions:type:escalate` 권한을 부여합니다. 기본 역할 권한 재설정을 통해 사용자가 이전보다 더 많은 권한을 얻을 수 있으므로, 이 권한은 기본적으로 어떤 기본 역할에도 부여되지 않습니다.

    ```yaml
    apiVersion: 2
    roles:
      - name: 'basic:grafana_admin'
        global: true
        version: 3
        from:
          - name: 'basic:grafana_admin'
            global: true
        permissions:
          # Permission allowing to reset basic roles
          - action: 'roles:write'
            scope: 'permissions:type:escalate'
    ```

1. `Grafana Admin`으로서 API 엔드포인트를 호출하여 기본 역할을 기본값으로 재설정합니다. 자세한 내용은 [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#reset-basic-roles-to-their-default)를 참고하세요.
