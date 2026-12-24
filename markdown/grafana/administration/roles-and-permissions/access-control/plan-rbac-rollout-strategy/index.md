<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/plan-rbac-rollout-strategy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RBAC 도입 전략 계획하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

RBAC 도입 전략은 사용자와 팀에 RBAC 역할을 할당하기 전에 RBAC를 *어떻게* 구현할지 결정하는 데 도움이 됩니다.

도입 전략은 다음 질문에 답하는 데 도움이 되어야 합니다.

- 사용자에게 기본 역할을 할당해야 하나요, 아니면 고정 역할이나 사용자 지정 역할을 할당해야 하나요?
- 언제 사용자 지정 역할을 만들어야 하나요?
- 고정 역할과 사용자 지정 역할을 어떤 엔터티에 적용해야 하나요? 사용자에게 적용해야 하나요, 팀에 적용해야 하나요? 아니면 기본 역할 권한을 수정해야 하나요?
- 관리하기 쉬운 방식으로 권한을 도입하려면 어떻게 해야 하나요?
- 역할을 할당할 때 어떤 방법을 사용해야 하나요? Grafana UI, 프로비저닝, API 중 무엇을 사용해야 하나요?

## 기본 역할과 고정 역할 정의 검토하기

권한 도입 전략을 결정하는 첫 번째 단계로 기본 역할과 고정 역할의 정의를 숙지할 것을 권장합니다. 모든 사용자와 팀에 고정 역할을 할당하는 것 외에도 기본 역할 권한을 수정하여 Viewer, Editor 또는 Admin이 할 수 있는 일을 변경할 수 있습니다. 이러한 유연성 때문에 고려해야 할 역할 할당 조합이 많습니다. Grafana 사용자와 팀이 많은 경우 사용할 만한 고정 역할의 목록을 만들 것을 권장합니다. 권한이 없는 역할인 `None` 기본 역할은 수정하거나 업데이트할 수 없다는 점에 유의하세요.

기본 역할과 고정 역할에 대해 자세히 알아보려면 다음 문서를 참고하세요.

- [기본 역할 정의](../rbac-fixed-basic-role-definitions/index.md#basic-role-assignments)
- [고정 역할 정의](../rbac-fixed-basic-role-definitions/index.md#fixed-role-definitions)

## 사용자와 팀 고려 사항

RBAC는 다양한 권한 할당 조합을 사용할 수 있는 유연하고 강력한 기능입니다. 사용자와 팀에 권한을 할당할 때 다음 지침을 고려하세요.

- 소수의 사용자가 리소스에 접근해야 하는 일회성 상황이거나 임시 접근 권한을 할당하려는 경우 **사용자에게 역할을 할당**합니다. 사용자가 많으면 Grafana 사용이 확장됨에 따라 이 방법을 관리하기 어려울 수 있습니다. 예를 들어 IT 부서의 구성원이 Grafana Enterprise 라이선스를 관리하려면 `fixed:licensing:reader` 및 `fixed:licensing:writer` 역할이 필요할 수 있습니다.

- 조직 구조에 맞는 사용자 하위 집합이 있고 팀의 모든 구성원이 같은 접근 수준을 갖게 하려는 경우 **팀에 역할을 할당**합니다. 예를 들어 특정 엔지니어링 팀의 모든 구성원이 보고서를 관리하려면 `fixed:reports:reader` 및 `fixed:reports:writer` 역할이 필요할 수 있습니다.

    팀에 추가 사용자를 할당하면 시스템이 해당 사용자에게 자동으로 권한을 할당합니다.

### 인증 공급자 고려 사항

현재 인증 공급자를 활용하여 Grafana에서 사용자와 팀 권한을 관리할 수 있습니다. 사용자와 팀을 SAML 및 LDAP 그룹에 매핑하면 해당 할당을 Grafana와 동기화할 수 있습니다.

예를 들면 다음과 같습니다.

1. SAML, LDAP 또는 Oauth 역할을 Grafana 기본 역할(뷰어, 편집자 또는 관리자)에 매핑합니다.

2. Grafana Enterprise 팀 동기화 기능을 사용하여 SAML, LDAP 또는 OAuth 공급자의 팀을 Grafana와 동기화합니다. 팀 동기화에 대한 자세한 내용은 [팀 동기화](../../../../setup-grafana/configure-access/configure-team-sync.md)를 참고하세요.

3. Grafana 안에서 사용자와 팀에 RBAC 권한을 할당합니다.

## 기본 역할을 수정하거나 사용자 지정 역할을 만드는 경우

기본 역할을 수정할지 사용자 지정 역할을 만들지 결정할 때 다음 지침을 고려하세요.

- 뷰어, 편집자, 관리자가 할 수 있는 일에 대한 Grafana의 정의가 자신의 정의와 일치하지 않는 경우 **기본 역할을 수정**합니다. 모든 기본 역할에서 권한을 추가하거나 제거할 수 있습니다.

    !!! note

        기본 역할에 대한 변경 사항은 Grafana 인스턴스의 모든 [조직](../../../organization-management/index.md)에 대한 역할 정의에 영향을 줍니다. 예를 들어 뷰어 기본 역할에 `fixed:users:writer` 역할의 권한을 추가하면 Grafana 인스턴스의 모든 조직에 있는 모든 뷰어가 해당 조직 안에서 사용자를 만들 수 있습니다.

    !!! note

        `No Basic Role` 권한은 수정할 수 없습니다.

- 고정 역할 정의가 권한 요구 사항을 충족하지 않는 경우 **사용자 지정 역할을 만듭니다**. 예를 들어 `fixed:dashboards:writer` 역할은 사용자가 대시보드를 삭제할 수 있게 합니다. 일부 사용자나 팀이 대시보드를 만들고 업데이트할 수 있지만 삭제할 수는 없게 하려면 `dashboards:delete` 권한이 없는 `custom:dashboards:creator` 같은 이름의 사용자 지정 역할을 만들 수 있습니다.

## RBAC 역할을 할당하는 방법

다음 방법 중 하나를 사용하여 사용자와 팀에 RBAC 역할을 할당하세요.

- **Grafana UI:** 사용자와 팀에 제한된 수의 RBAC 역할을 할당하려는 경우 Grafana UI를 사용합니다. UI에는 역할을 선택하는 데 사용할 수 있는 역할 선택기가 있습니다.
- **Grafana HTTP API:** 역할 할당을 자동화하려면 Grafana HTTP API를 사용합니다.
- **Terraform:** 프로비저닝에 Terraform을 사용하는 경우 Terraform을 사용하여 사용자와 팀의 역할 할당을 수행하고 관리합니다.
- **Grafana 프로비저닝:** Grafana 프로비저닝은 역할을 할당하고 제거하고 삭제하는 강력한 방법을 제공합니다. 단일 YAML 파일에 여러 역할 할당 및 제거 항목을 포함할 수 있습니다.

## 권한 시나리오

현재 Grafana 구현을 바탕으로 다음과 같은 권한 도입 시나리오를 정리했습니다.

!!! note

    공유하고 싶은 사용 사례가 있으면 이 문서 페이지에 자유롭게 기여해 주세요. 여러분의 의견을 기다립니다!

### 내부 뷰어 직원에게는 Explore 사용을 허용하고 외부 뷰어 계약직에게는 Explore 사용을 금지하기

1. Grafana에서 이름이 `Internal employees`인 팀을 만듭니다.
1. `Internal employees` 팀에 `fixed:datasources:explorer` 역할을 할당합니다.
1. 내부 직원을 `Internal employees` 팀에 추가하거나 [Team Sync](../../../../setup-grafana/configure-access/configure-team-sync.md)를 사용하여 SAML, LDAP 또는 OAuth 팀에서 매핑합니다.
1. 내부 직원과 계약직 모두에게 뷰어 역할을 할당합니다.

### 뷰어, 편집자 또는 관리자 권한 제한하기

1. 기본 역할과 연결된 권한 목록을 검토합니다.
1. [기본 역할의 권한을 변경합니다](../manage-rbac-roles/index.md#update-basic-role-permissions).

### 한 팀의 구성원만 경보를 관리하도록 허용하기

1. `Alert Managers` 팀을 만들고 해당하는 모든 Alerting 고정 역할을 이 팀에 할당합니다.
1. `Alert Managers` 팀에 사용자를 추가합니다.
1. Viewer, Editor, Admin 기본 역할에서 작업이 `alert.`로 시작하는 모든 권한을 제거합니다.

### 둘 이상의 지역에 있는 사용자에게 대시보드 제공하기

1. 각 지역에 대한 폴더를 만듭니다. 예를 들어 `US` 폴더와 `EU` 폴더를 만듭니다.
1. 각 폴더에 대시보드를 추가합니다.
1. 폴더 권한을 사용하여 미국 기반 사용자를 `US` 폴더의 Editor로 추가하고 EU 기반 사용자를 `EU` 폴더의 Editor로 할당합니다.

### 사용자에게 특정 역할 집합 할당하기

1. 조직 역할에서 `No Basic Role`을 선택하여 사용자를 만듭니다.
1. 요구 사항에 맞는 고정 역할 집합을 사용자에게 할당합니다.

### 특정 폴더의 경보에 접근하는 사용자 지정 역할 만들기

Grafana에서 경보 규칙을 보려면 사용자에게 경보 규칙이 저장된 폴더에 대한 읽기 접근 권한, 폴더의 경보를 읽을 권한, 규칙이 사용하는 모든 데이터 소스를 쿼리할 권한이 있어야 합니다.

이 예제의 API 명령은 다음을 기반으로 합니다.

- ID가 `92`인 `Test-Folder`
- 데이터 소스 두 개: UID가 `_oAfGYUnk`인 `DS1`과 UID가 `YYcBGYUnk`인 `DS2`
- `Test-Folder`에 저장되고 두 데이터 소스를 쿼리하는 경보 규칙

다음 요청은 경보 규칙에 접근할 권한이 포함된 사용자 지정 역할을 만듭니다.

```
curl --location --request POST '<grafana_url>/api/access-control/roles/' \
--header 'Authorization: Bearer glsa_EXAMPLE_TOKEN' \
--header 'Content-Type: application/json' \
--data-raw '{
    "version": 1,
    "name": "custom:alerts.reader.in.folder.123",
    "displayName": "Read-only access to alerts in folder Test-Folder",
    "description": "Let user query DS1 and DS2, and read alerts in folder Test-Folders",
    "group":"Custom",
    "global": false,
    "permissions": [
        {
            "action": "folders:read",
            "scope": "folders:uid:YEcBGYU22"
        },
        {
            "action": "alert.rules:read",
            "scope": "folders:uid:YEcBGYU22"
        },
        {
            "action": "datasources:query",
            "scope": "datasources:uid:_oAfGYUnk"
        },
        {
            "action": "datasources:query",
            "scope": "datasources:uid:YYcBGYUnk"
        }
    ]
}'
```

### 편집자가 사용자 지정 역할을 만들 수 있게 하기

기본적으로 Grafana Server Admin만 사용자 지정 역할을 만들고 관리할 수 있습니다. `Editors`도 같은 작업을 할 수 있게 하려면 [`Editor` 기본 역할 권한을 업데이트](../manage-rbac-roles/index.md#update-basic-role-permissions)하세요. 방법은 두 가지입니다.

- 프로비저닝 또는 [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#update-a-role)를 사용하여 `basic:editor` 역할에 다음 권한을 추가합니다.

    | 작업 | 범위 |
    | -------------- | --------------------------- |
    | `roles:read` | `roles:*` |
    | `roles:write` | `permissions:type:delegate` |
    | `roles:delete` | `permissions:type:delegate` |

    예를 들어 다음은 역할을 가져와 `jq`로 수정하고 업데이트하는 간단한 bash 스크립트입니다.

    ```bash
    # Fetch the role, modify it to add the desired permissions and increment its version
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' \
      -X GET '<grafana_url>/api/access-control/roles/basic_editor' | \
      jq 'del(.created)| del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
      jq '.permissions += [{"action": "roles:read", "scope": "roles:*"}, {"action": "roles:write", "scope": "permissions:type:delegate"}, {"action": "roles:delete", "scope": "permissions:type:delegate"}]' > /tmp/basic_editor.json

    # Update the role
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' -H 'Content-Type: application/json' \
      -X PUT-d @/tmp/basic_editor.json '<grafana_url>/api/access-control/roles/basic_editor'
    ```

- 또는 프로비저닝 파일의 `role > from` 목록을 사용하여 `basic:editor` 역할에 `fixed:roles:writer` 역할 권한을 추가합니다.

    ```yaml
    apiVersion: 2

    roles:
      - name: 'basic:editor'
        global: true
        version: 3
        from:
          - name: 'basic:editor'
            global: true
          - name: 'fixed:roles:writer'
            global: true
    ```

> **참고:** 역할을 수정할 수 있는 모든 사용자나 서비스 계정은 자신에게 부여된 권한으로만 역할을 만들고 업데이트하고 삭제할 수 있습니다. 예를 들어 `Editor` 역할의 사용자는 자신이 가진 권한 또는 그 일부로만 역할을 만들고 관리할 수 있습니다.

### 뷰어가 보고서를 만들 수 있게 하기

`Viewers`가 보고서를 만들 수 있게 하려면 [`Viewer` 기본 역할 권한을 업데이트](../manage-rbac-roles/index.md#update-basic-role-permissions)하세요. 방법은 두 가지입니다.

- 프로비저닝 또는 [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#update-a-role)를 사용하여 `basic:viewer` 역할에 다음 권한을 추가합니다.

    | 작업 | 범위 |
    | ---------------- | ------------------------------- |
    | `reports:create` | n/a |
    | `reports:write` | `reports:*` <br> `reports:id:*` |
    | `reports:read` | `reports:*` |
    | `reports:send` | `reports:*` |

    예를 들어 다음은 역할을 가져와 `jq`로 수정하고 업데이트하는 간단한 bash 스크립트입니다.

    ```bash
    # Fetch the role, modify it to add the desired permissions and increment its version
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' \
      -X GET '<grafana_url>/api/access-control/roles/basic_viewer' | \
      jq 'del(.created)| del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
      jq '.permissions += [{"action": "reports:create"}, {"action": "reports:read", "scope": "reports:*"}, {"action": "reports:write", "scope": "reports:*"}, {"action": "reports:send", "scope": "reports:*"}]' > /tmp/basic_viewer.json

    # Update the role
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' -H 'Content-Type: application/json' \
      -X PUT-d @/tmp/basic_viewer.json '<grafana_url>/api/access-control/roles/basic_viewer'
    ```

- 또는 프로비저닝 파일의 `role > from` 목록을 사용하여 `basic:viewer` 역할에 `fixed:reports:writer` 역할 권한을 추가합니다.

    ```yaml
    apiVersion: 2

    roles:
      - name: 'basic:viewer'
        global: true
        version: 3
        from:
          - name: 'basic:viewer'
            global: true
          - name: 'fixed:reports:writer'
            global: true
    ```

> **참고:** `fixed:reports:writer` 역할은 보고서 만들기 외에도 더 많은 권한을 할당합니다. 고정 역할 권한 할당에 대한 자세한 내용은 [고정 역할 정의](../rbac-fixed-basic-role-definitions/index.md#fixed-role-definitions)를 참고하세요.

### Grafana Admin이 사용자를 만들고 초대하지 못하게 하기

Grafana Admin이 사용자를 만들고 조직에 초대하지 못하게 하려면 [기본 역할 권한을 업데이트](../manage-rbac-roles/index.md#update-basic-role-permissions)해야 합니다.
제거할 권한은 다음과 같습니다.

| 작업 | 범위 |
| --------------- | --------- |
| `users:create` | |
| `org.users:add` | `users:*` |

방법은 두 가지입니다.

- [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#update-a-role)를 사용합니다.

    예를 들어 다음은 역할을 가져와 `jq`로 수정하고 업데이트하는 간단한 bash 스크립트입니다.

    ```bash
    # Fetch the role, modify it to remove the undesired permissions and increment its version
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' \
      -X GET '<grafana_url>/api/access-control/roles/basic_grafana_admin' | \
      jq 'del(.created)| del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
      jq 'del(.permissions[] | select (.action == "users:create")) | del(.permissions[] | select (.action == "org.users:add" and .scope == "users:*"))' > /tmp/basic_grafana_admin.json

    # Update the role
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' -H 'Content-Type: application/json' \
      -X PUT-d @/tmp/basic_grafana_admin.json '<grafana_url>/api/access-control/roles/basic_grafana_admin'
    ```

- 또는 프로비저닝 파일의 `role > from` 목록과 `permission > state` 옵션을 사용합니다.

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
          - action: 'users:create'
            state: 'absent'
          - action: 'org.users:add'
            scope: 'users:*'
            state: 'absent'
    ```

### Viewer가 앱 플러그인에 접근하지 못하게 하기

기본적으로 Viewer, Editor, Admin은 조직 역할이 접근을 허용하는 모든 앱 플러그인에 접근할 수 있습니다.
이 기본 동작을 변경하여 Viewer가 앱 플러그인에 접근하지 못하게 하려면 [기본 역할의 권한을 업데이트](../manage-rbac-roles/index.md#update-basic-role-permissions)해야 합니다.

이 예제에서는 앱 플러그인 세 개가 설치되고 활성화되어 있습니다.

| 이름 | ID | 필요한 조직 역할 |
| ------------------ | --------------------------- | ----------------- |
| On Call | grafana-oncall-app | Viewer |
| Kentik Connect Pro | kentik-connect-app | Viewer |
| Enterprise logs | grafana-enterprise-logs-app | Admin |

따라서 기본적으로 Viewer는 On Call과 Kentik Connect Pro 앱 플러그인을 모두 볼 수 있습니다.
On Call 앱 플러그인에 대한 접근 권한을 취소하려면 다음과 같이 해야 합니다.

1. 모든 애플리케이션 플러그인에 접근할 권한을 제거합니다.

| 작업 | 범위 |
    | -------------------- | ----------- |
| `plugins.app:access` | `plugins:*` |
1. Kentik Connect Pro 앱 플러그인에만 접근할 권한을 부여합니다.
| 작업 | 범위 |
    | -------------------- | ------------------------------- |
| `plugins.app:access` | `plugins:id:kentik-connect-app` |

방법은 다음 두 가지입니다.

- [RBAC HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#update-a-role)를 사용합니다.

    예를 들어 다음은 역할을 가져와 `jq`로 수정하고 업데이트하는 간단한 bash 스크립트입니다.

    ```bash
    # Fetch the role, modify it to remove the undesired permissions, add the new permission and increment its version
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' \
      -X GET '<grafana_url>/api/access-control/roles/basic_viewer' | \
      jq 'del(.created)| del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
      jq 'del(.permissions[] | select (.action == "plugins.app:access" and .scope == "plugins:*"))' | \
      jq '.permissions += [{"action": "plugins.app:access", "scope": "plugins:id:kentik-connect-app"}]' > /tmp/basic_viewer.json

    # Update the role
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' -H 'Content-Type: application/json' \
      -X PUT -d @/tmp/basic_viewer.json '<grafana_url>/api/access-control/roles/basic_viewer'
    ```

    이 요청에 사용되는 토큰은 [서비스 계정 토큰](../../../service-accounts/index.md)입니다.

- 또는 프로비저닝 파일의 `role > from` 목록과 `permission > state` 옵션을 사용합니다.

    ```yaml
    ---
    apiVersion: 2

    roles:
      - name: 'basic:viewer'
        version: 8
        global: true
        from:
          - name: 'basic:viewer'
            global: true
        permissions:
          - action: 'plugins.app:access'
            scope: 'plugins:*'
            state: 'absent'
          - action: 'plugins.app:access'
            scope: 'plugins:id:kentik-connect-app'
            state: 'present'
    ```

    앱에 대한 접근 권한을 제거하는 것이 목표라면 역할에서 해당 권한을 제거하고 역할을 업데이트해야 합니다. 예를 들면 다음과 같습니다.

    ```bash
    # Fetch the role, modify it to remove permissions to kentik-connect-app and increment role version
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' \
      -X GET '<grafana_url>/api/access-control/roles/basic_viewer' | \
      jq 'del(.created)| del(.updated) | del(.permissions[].created) | del(.permissions[].updated) | .version += 1' | \
      jq 'del(.permissions[] | select (.action == "plugins.app:access" and .scope == "plugins:id:kentik-connect-app"))'

    # Update the role
    curl -H 'Authorization: Bearer glsa_EXAMPLE_TOKEN' -H 'Content-Type: application/json' \
      -X PUT -d @/tmp/basic_viewer.json '<grafana_url>/api/access-control/roles/basic_viewer'
    ```

### 팀을 통해 사용자 권한 관리하기

사용자가 속한 팀에 따라 접근 권한을 부여하려는 시나리오에서는 사용자 역할을 `No Basic Role`로 설정하고 대신 팀 할당으로 역할을 할당할 것을 권장합니다.

1. Grafana에서 다음 설정이 활성화되어 있는지 확인합니다.

    ```
    [users]
    # Set to true to automatically assign new users to the default organization (id 1)
    auto_assign_org = true

    # Set this value to automatically add new users to the provided organization (if auto_assign_org above is set to true)
    auto_assign_org_id = <org_id>

    # Default role new users will be automatically assigned (if auto_assign_org above is set to true)
    auto_assign_org_role = None
    ```

1. Grafana 인스턴스를 다시 시작합니다.
1. 원하는 이름으로 팀을 만듭니다.
1. 팀에 고정 역할을 할당합니다.
1. 팀에 사용자를 추가합니다.

사용자는 기본 조직에 자동으로 추가되지만 팀에 할당될 때까지 권한이 없습니다.

### 서비스 계정의 범위 줄이기

서비스 계정을 사용하면 M2M 통신을 효율적으로 지원할 수 있습니다. 하지만 범위를 적절히 지정하지 않으면 보안 위협이 될 수 있습니다. 서비스 계정의 범위를 제한하려면 먼저 `None` 기본 역할로 서비스 계정을 만든 다음 해당 계정에 필요한 권한을 할당하면 됩니다.

1. [서비스 계정](../../../service-accounts/index.md)을 참고하여 새 서비스 계정을 추가합니다.
1. 기본 역할을 `None`으로 설정합니다.
1. 서비스 계정에 필요한 고정 역할을 설정합니다.

이렇게 하면 서비스 계정에 필요한 권한이 줄어들고 침해 위험이 최소화됩니다.
