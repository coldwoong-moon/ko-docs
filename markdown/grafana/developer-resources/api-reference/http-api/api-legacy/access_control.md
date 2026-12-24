<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/access_control/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RBAC API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

이 API를 사용하여 역할을 생성, 업데이트, 삭제, 조회하고 나열합니다.

어떤 기본 역할이나 고정 역할에 필요한 권한이 있는지 확인하려면 [RBAC 역할 정의](../../../../administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

## 요구 사항

역할 기반 접근 제어 API는 Grafana Cloud 또는 Grafana Enterprise에서만 사용할 수 있습니다. [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에 대해 더 읽어 보세요.

## 상태 조회하기

`GET /api/access-control/status`

역할 기반 접근 제어가 활성화되어 있는지 확인할 수 있는 표시를 반환합니다.

#### 필요한 권한

| 액션 | 범위 |
| -------------------- | ---------------------- |
| status:accesscontrol | services:accesscontrol |

#### 요청 예제

```http
GET /api/access-control/status
Accept: application/json
Content-Type: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
  "enabled": true
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------------------- |
| 200 | 역할 기반 접근 제어가 활성화되어 있는지 여부를 나타내는 플래그를 반환했습니다. |
| 403 | 접근 거부됨 |
| 404 | 찾을 수 없음. 역할 기반 접근 제어를 전혀 사용할 수 없음을 나타냅니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 사용자 지정 역할 생성 및 관리하기

### 모든 역할 조회하기

`GET /api/access-control/roles`

기존 역할을 모두 가져옵니다. 응답에는 사용자가 로그인한 조직의 모든 전역 역할과 조직 로컬 역할이 포함됩니다.

쿼리 매개변수는 다음과 같습니다.

- `includeHidden`: 선택. `hidden`인 역할을 포함하려면 `true`로 설정합니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------- | -------- |
| roles:read | roles:\* |

#### 요청 예제

```http
GET /api/access-control/roles
Accept: application/json
Content-Type: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

[
    {
        "version": 3,
        "uid": "XvHQJq57z",
        "name": "fixed:reports:reader",
        "displayName": "Report reader",
        "description": "Read all reports and shared report settings.",
        "group": "Reports",
        "updated": "2021-11-19T10:48:00+01:00",
        "created": "2021-11-19T10:48:00+01:00",
        "global": false
    },
    {
        "version": 5,
        "uid": "vi9mlLjGz",
        "name": "fixed:datasources.permissions:writer",
        "description: "Create, read or delete data source permissions.",
        "global": true,
        "updated": "2021-05-13T22:41:49+02:00",
        "created": "2021-05-13T16:24:26+02:00"
    }
]
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 전역 역할과 조직 로컬 역할이 반환됩니다. |
| 403 | 접근 거부됨 |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 역할 조회하기

`GET /api/access-control/roles/:uid`

주어진 UID에 해당하는 역할을 가져옵니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------- | -------- |
| roles:read | roles:\* |

#### 요청 예제

```http
GET /api/access-control/roles/PYnDO3rMk
Accept: application/json
Content-Type: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "version": 4,
    "uid": "6dNwJq57z",
    "name": "fixed:reports:writer",
    "displayName": "Report writer",
    "description": "Create, read, update, or delete all reports and shared report settings.",
    "group": "Reports",
    "permissions": [
        {
            "action": "reports:delete",
            "scope": "reports:*",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        },
        {
            "action": "reports:read",
            "scope": "reports:*",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        },
        {
            "action": "reports:send",
            "scope": "reports:*",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        },
        {
            "action": "reports:create",
            "scope": "",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        },
        {
            "action": "reports:write",
            "scope": "reports:*",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        },
        {
            "action": "reports.settings:read",
            "scope": "",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        },
        {
            "action": "reports.settings:write",
            "scope": "",
            "updated": "2021-11-19T10:48:00+01:00",
            "created": "2021-11-19T10:48:00+01:00"
        }
    ],
    "updated": "2021-11-19T10:48:00+01:00",
    "created": "2021-11-19T10:48:00+01:00",
    "global": false
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 새 사용자 지정 역할 생성하기

`POST /api/access-control/roles`

새 사용자 지정 역할을 생성하고 주어진 권한을 그 역할에 매핑합니다. [고정 역할](../../../../administration/roles-and-permissions/access-control/index.md#fixed-roles)과 같은 접두사를 가진 역할은 생성할 수 없습니다.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 사용자 지정 역할만 생성할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 사용자 지정 역할을 생성할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ----------- | ------------------------- |
| roles:write | permissions:type:delegate |

#### 요청 예제

```http
POST /api/access-control/roles
Accept: application/json
Content-Type: application/json

{
    "uid": "jZrmlLCGka",
    "name": "custom:delete:roles",
    "displayName": "custom delete roles",
    "description": "My custom role which gives users permissions to delete roles",
    "group":"My Group",
    "displayName": "My Custom Role",
    "global": false,
    "permissions": [
        {
            "action": "roles:delete",
            "scope": "permissions:type:delegate"
        }
    ]
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ----------- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| uid | string | 아니요 | 역할의 UID입니다. 없으면 UID가 자동으로 생성되어 응답으로 반환됩니다. 자세한 내용은 [사용자 지정 역할](../../../../administration/roles-and-permissions/access-control/index.md#custom-roles)을 참고하세요. |
| global | boolean | 아니요 | 역할이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID가 사용됩니다. |
| version | number | 아니요 | **사용 중단됨.** 생성 시에는 무시되며, 서버는 새 역할에 항상 버전 1을 할당합니다. 응답은 할당된 버전을 반환합니다. |
| name | string | 예 | 역할의 이름입니다. 자세한 내용은 [사용자 지정 역할](../../../../administration/roles-and-permissions/access-control/index.md#custom-roles)을 참고하세요. |
| description | string | 아니요 | 역할의 설명입니다. |
| displayName | string | 아니요 | UI에 표시되는 역할의 표시 이름입니다. |
| group | string | 아니요 | 역할이 속한 그룹 이름입니다. |
| hidden | boolean | 아니요 | 역할을 숨길지 여부를 지정합니다. `true`로 설정하면 역할이 역할 선택기에 표시되지 않습니다. 명시적으로 지정하지 않는 한 API 엔드포인트에서도 나열되지 않습니다. |
| permissions | Permission | 아니요 | 없으면 역할이 권한 없이 생성됩니다. |

**권한**

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ---------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| action | string | 예 | 사용 가능한 액션의 전체 목록은 [사용자 지정 역할 액션과 범위](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)를 참고하세요. |
| scope | string | 아니요 | 없으면 권한에 범위가 매핑되지 않습니다. 사용 가능한 범위의 전체 목록은 [사용자 지정 역할 액션과 범위](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)를 참고하세요. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "version": 2,
    "uid": "jZrmlLCGka",
    "name": "custom:delete:create:roles",
    "displayName": "custom delete create roles",
    "description": "My custom role which gives users permissions to delete and create roles",
    "group":"My Group",
    "displayName": "My Custom Role",
    "global": false,
    "permissions": [
        {
            "action": "roles:delete",
            "scope": "permissions:type:delegate",
            "updated": "2021-05-13T23:19:46+02:00",
            "created": "2021-05-13T23:19:46+02:00"
        }
    ],
    "updated": "2021-05-13T23:20:51.416518+02:00",
    "created": "2021-05-13T23:19:46+02:00"
}
```

#### 역할 생성 검증 오류

권한 검증은 권한 검증이 활성화된 경우에만(`rbac.permission_validation_enabled = true`) 수행됩니다.

> Grafana 10.2부터 기본적으로 활성화되어 있습니다.

##### 유효하지 않은 액션

다음 예제는 유효하지 않은 액션이 있는 요청을 보여 줍니다. `serviceaccounts.permissions:reader` 액션은 유효한 액션이 아닙니다. 유효한 액션은 `serviceaccounts.permissions:read`입니다.

```http
POST /api/access-control/roles HTTP/1.1
Content-Type: application/json
{
	"Name": "Read Service Account with id 6",
	"Permissions": [
			{
			"action": "serviceaccounts.permissions:reader",
			"scope": "serviceaccounts:uid:6"
		}
	]
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json
{
	"extra": {
		"validationError": "the provided action was not found in the list of valid actions: serviceaccounts.permissions:reader"
	},
	"message": "Permission contains an invalid action",
	"messageId": "accesscontrol.permission-invalid-action",
	"statusCode": 400,
	"traceID": ""
}
```

##### 유효하지 않은 범위

다음 예제는 유효하지 않은 범위가 있는 요청을 보여 줍니다. `serviceaccounts:serviceaccount6` 범위는 `serviceaccounts.permissions:read` 액션에 유효한 범위가 아닙니다. 이 액션에 유효한 범위는 `*`, `serviceaccounts:*`, `serviceaccounts:id:*`입니다.

```http
POST /api/access-control/roles HTTP/1.1
Content-Type: application/json
{
	"Name": "Read Service Account with id 6",
	"Permissions": [
			{
			"action": "serviceaccounts.permissions:read",
			"scope": "serviceaccounts:serviceaccount6"
		}
	]
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json
{
	"extra": {
		"validationError": "unknown scope: serviceaccounts:serviceaccount6 for action: serviceaccounts.permissions:read provided, expected prefixes are [* serviceaccounts:* serviceaccounts:id:*]"
	},
	"message": "Invalid scope",
	"messageId": "accesscontrol.permission-invalid-scope",
	"statusCode": 400,
	"traceID": ""
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ---------------------------------------------------------------------------------- |
| 200 | 역할이 업데이트되었습니다. |
| 400 | 잘못된 요청(유효하지 않은 json, 누락된 content-type, 누락되었거나 유효하지 않은 필드 등). |
| 403 | 접근 거부됨(지정한 권한 중 하나가 요청자에게 할당되어 있지 않음) |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 역할 업데이트하기

`PUT /api/access-control/roles/:uid`

주어진 UID를 가진 역할과 그 권한을 업데이트합니다. 이 작업은 멱등이며 역할의 모든 권한이 요청 내용에 따라 교체됩니다. 낙관적 잠금을 위해 역할의 현재 `version`(마지막 GET 또는 목록 응답의 값)을 보내세요. 역할이 다른 곳에서 업데이트되었다면 요청이 실패합니다. 서버는 업데이트할 때마다 저장된 버전을 자동으로 증가시킵니다.

`custom` 역할과 `basic` 역할의 권한은 업데이트할 수 있습니다. 하지만 `fixed` 역할은 업데이트할 수 없습니다.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 사용자 지정 역할만 업데이트할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 사용자 지정 역할을 업데이트할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ----------- | ------------------------- |
| roles:write | permissions:type:delegate |

#### 요청 예제

```http
PUT /api/access-control/roles/jZrmlLCGka
Accept: application/json
Content-Type: application/json

{
    "version": 3,
    "name": "custom:delete:write:roles",
    "displayName": "custom delete write roles",
    "description": "My custom role which gives users permissions to delete and write roles",
    "group":"My Group",
    "displayName": "My Custom Role",
    "global": false,
    "permissions": [
        {
            "action": "roles:delete",
            "scope": "permissions:type:delegate"
        },
        {
            "action": "roles:write",
            "scope": "permissions:type:delegate"
        }
    ]
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ----------- | ------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| version | number | 예 | 역할의 현재 버전입니다(마지막 GET 또는 목록의 값). 낙관적 잠금에 필요하며, 저장된 버전이 더 크면 요청이 실패합니다. 값을 설정하기 위한 입력으로는 **사용 중단됨**. 서버가 업데이트 시 저장된 버전을 자동으로 증가시킵니다. |
| name | string | 예 | 역할의 이름입니다. |
| description | string | 아니요 | 역할의 설명입니다. |
| displayName | string | 아니요 | UI에 표시되는 역할의 표시 이름입니다. |
| group | string | 아니요 | 역할이 속한 그룹 이름입니다. |
| hidden | boolean | 아니요 | 역할을 숨길지 여부를 지정합니다. `true`로 설정하면 역할이 역할 선택기에 표시되지 않습니다. 명시적으로 지정하지 않는 한 API 엔드포인트에서도 나열되지 않습니다. |
| permissions | Permission 목록 | 아니요 | 업데이트 후 역할이 가질 전체 권한 목록입니다. |

**권한**

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ---------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| action | string | 예 | 사용 가능한 액션의 전체 목록은 [사용자 지정 역할 액션과 범위](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)를 참고하세요. |
| scope | string | 아니요 | 없으면 권한에 범위가 매핑되지 않습니다. 사용 가능한 범위의 전체 목록은 [사용자 지정 역할 액션과 범위](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)를 참고하세요. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "version":3,
    "uid":"jZrmlLCGka",
    "name":"custom:delete:write:roles",
    "displayName":"custom delete write roles",
    "description":"My custom role which gives users permissions to delete and write roles",
    "group":"My Group",
    "displayName": "My Custom Role",
    "permissions":[
        {
            "action":"roles:delete",
            "scope":"permissions:type:delegate",
            "updated":"2021-08-06T18:27:40+02:00",
            "created":"2021-08-06T18:27:40+02:00"
        },
        {
            "action":"roles:write",
            "scope":"permissions:type:delegate",
            "updated":"2021-08-06T18:27:41+02:00",
            "created":"2021-08-06T18:27:41+02:00"
        }
    ],
    "updated":"2021-08-06T18:27:41+02:00",
    "created":"2021-08-06T18:27:40+02:00",
    "global":false
}
```

#### 역할 업데이트 검증 오류

권한 검증은 권한 검증이 활성화된 경우에만(`rbac.permission_validation_enabled = true`) 수행됩니다.

> Grafana 10.2부터 기본적으로 활성화되어 있습니다.

자세한 내용은 [역할 생성 검증 오류](#create-role-validation-errors)를 참고하세요.

#### 상태 코드

| 코드 | 설명 |
| ---- | ---------------------------------------------------------------------------------- |
| 200 | 역할이 업데이트되었습니다. |
| 400 | 잘못된 요청(유효하지 않은 json, 누락된 content-type, 누락되었거나 유효하지 않은 필드 등). |
| 403 | 접근 거부됨(지정한 권한 중 하나가 요청자에게 할당되어 있지 않음) |
| 404 | 업데이트할 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 사용자 지정 역할 삭제하기

`DELETE /api/access-control/roles/:uid?force=false`

주어진 UID를 가진 역할과 그 권한을 삭제합니다. 역할이 할당되어 있으면 `force` 쿼리 매개변수를 `true`로 설정하지 않는 한 삭제 작업이 실패하며, 그렇게 설정하면 모든 할당도 함께 삭제됩니다.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 사용자 지정 역할만 삭제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 사용자 지정 역할을 삭제할 수 없습니다.

| 액션 | 범위 |
| ------------ | ------------------------- |
| roles:delete | permissions:type:delegate |

#### 요청 예제

```http
DELETE /api/access-control/roles/jZrmlLCGka?force=true&global=false
Accept: application/json
```

#### 쿼리 매개변수

| 매개변수 | 타입 | 필수 | 설명 |
| ------ | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| force | boolean | 아니요 | `true`로 설정하면 역할이 모든 할당과 함께 삭제됩니다. |
| global | boolean | 아니요 | 역할이 전역인지 여부를 나타내는 플래그입니다. false로 설정하면 요청에서 인증된 사용자의 기본 조직 ID가 사용됩니다. 자세한 내용은 [RBAC 정보](../../../../administration/roles-and-permissions/access-control/index.md)를 참고하세요. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role deleted"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ---------------------------------------------------------------------------------- |
| 200 | 역할이 삭제되었습니다. |
| 400 | 잘못된 요청(유효하지 않은 json, 누락된 content-type, 누락되었거나 유효하지 않은 필드 등). |
| 403 | 접근 거부됨 |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 사용자 역할 할당 생성 및 제거하기

### 사용자에게 할당된 역할 나열하기

`GET /api/access-control/users/:userId/roles`

주어진 사용자에게 직접 할당된 역할을 나열합니다. 이 목록에는 기본 역할(Viewer, Editor, Admin 또는 Grafana Admin)이 포함되지 않으며, 팀에서 상속된 역할도 포함되지 않습니다.

쿼리 매개변수는 다음과 같습니다.

- `includeHidden`: 선택. `hidden`인 역할을 포함하려면 `true`로 설정합니다.
- `includeMapped`: 선택. 그룹 어트리뷰트 동기화 기능으로 매핑된 역할을 포함하려면 `true`로 설정합니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------------- | -------------------- |
| users.roles:read | users:id:`<user ID>` |

#### 요청 예제

```http
GET /api/access-control/users/1/roles
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

[
    {
        "version": 4,
        "uid": "6dNwJq57z",
        "name": "fixed:reports:writer",
        "displayName": "Report writer",
        "description": "Create, read, update, or delete all reports and shared report settings.",
        "group": "Reports",
        "updated": "2021-11-19T10:48:00+01:00",
        "created": "2021-11-19T10:48:00+01:00",
        "global": false
    }
]
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 할당된 역할 집합이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 자신의 권한 나열하기

`GET /api/access-control/user/permissions`

로그인한 사용자에게 부여된 권한을 나열합니다.

#### 필요한 권한

필요한 권한이 없습니다.

#### 쿼리 매개변수

| 매개변수 | 타입 | 필수 | 설명 |
| ----------- | ------- | -------- | -------------------------------------- |
| reloadcache | boolean | 아니요 | 권한 캐시를 다시 로드하는 플래그입니다. |

#### 요청 예제

```http
GET /api/access-control/user/permissions
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
  "dashboards:read": ["dashboards:uid:70KrY6IVz"],
  "dashboards:write": ["dashboards:uid:70KrY6IVz"],
  "datasources.id:read": ["datasources:*"],
  "datasources:read": ["datasources:*"],
  "datasources:explore": [""],
  "datasources:query": ["datasources:uid:grafana"],
  "datasources:read": ["datasources:uid:grafana"],
  "orgs:read": [""]
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 할당된 권한 집합이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 사용자에게 할당된 권한 나열하기

`GET /api/access-control/users/:userId/permissions`

주어진 사용자에게 부여된 권한을 나열합니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------------------- | -------------------- |
| users.permissions:read | users:id:`<user ID>` |

#### 요청 예제

```http
GET /api/access-control/users/1/permissions
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

[
    {
        "action": "ldap.status:read",
        "scope": ""
    },
    {
        "action": "ldap.user:read",
        "scope": ""
    }
]
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 할당된 권한 집합이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 사용자 역할 할당 추가하기

`POST /api/access-control/users/:userId/roles`

특정 사용자에게 역할을 할당합니다.

일괄 업데이트에는
[사용자 역할 할당 설정하기](#set-user-role-assignments)를 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 할당할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| --------------- | ------------------------- |
| users.roles:add | permissions:type:delegate |

#### 요청 예제

```http
POST /api/access-control/users/1/roles
Accept: application/json
Content-Type: application/json

{
    "global": false,
    "roleUid": "XvHQJq57z"
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ---------- | --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| roleUid | string | 예 | 역할의 UID입니다. |
| global | boolean | 아니요 | 할당이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID를 사용하여 조직 로컬 할당을 생성합니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role added to the user."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 사용자에게 할당되었습니다. |
| 403 | 접근 거부됨. |
| 404 | 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 사용자 역할 할당 제거하기

`DELETE /api/access-control/users/:userId/roles/:roleUID`

사용자에게서 역할을 취소합니다.

일괄 업데이트에는
[사용자 역할 할당 설정하기](#set-user-role-assignments)를 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당 해제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 할당 해제할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ------------------ | ------------------------- |
| users.roles:remove | permissions:type:delegate |

#### 쿼리 매개변수

| 매개변수 | 타입 | 필수 | 설명 |
| ------ | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| global | boolean | 아니요 | 할당이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID를 사용하여 할당을 제거합니다. |

#### 요청 예제

```http
DELETE /api/access-control/users/1/roles/AFUXBHKnk
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role removed from user."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할의 할당이 해제되었습니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 사용자 역할 할당 설정하기

`PUT /api/access-control/users/:userId/roles`

제공된 UID 집합과 일치하도록 사용자의 역할 할당을 업데이트합니다.
요청에 없는 할당된 역할은 제거되고,
집합에는 있지만 아직 사용자에게 할당되지 않은 역할은 추가됩니다.

단일 역할을 추가하거나 제거하려면 대신
[사용자 역할 할당 추가하기](#add-a-user-role-assignment) 또는
[사용자 역할 할당 제거하기](#remove-a-user-role-assignment)를
사용하는 것을 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당하거나 할당 해제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 할당하거나 할당 해제할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ------------------ | ------------------------- |
| users.roles:add | permissions:type:delegate |
| users.roles:remove | permissions:type:delegate |

#### 요청 예제

```http
PUT /api/access-control/users/1/roles
Accept: application/json
Content-Type: application/json

{
    "global": false,
    "roleUids": [
        "ZiHQJq5nk",
        "GzNQ1357k"
    ]
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| global | boolean | 아니요 | 할당이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID가 사용됩니다. |
| roleUids | list | 예 | 역할 UID 목록입니다. |
| includeHidden | boolean | 아니요 | 숨겨진 역할 할당을 업데이트할지 여부를 지정합니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "User roles have been updated."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 할당되었습니다. |
| 403 | 접근 거부됨. |
| 404 | 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 서비스 계정 역할 할당 생성 및 제거하기

### 서비스 계정에 할당된 역할 나열하기

`GET /api/access-control/users/:serviceAccountId/roles`

주어진 서비스 계정에 직접 할당된 역할을 나열합니다. 이 목록에는 기본 역할(Viewer, Editor, Admin 또는 Grafana Admin)이 포함되지 않습니다.

쿼리 매개변수는 다음과 같습니다.

- `includeHidden`: 선택. `hidden`인 역할을 포함하려면 `true`로 설정합니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------------- | ------------------------------- |
| users.roles:read | users:id:`<service account ID>` |

#### 요청 예제

```http
GET /api/access-control/users/1/roles
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

[
    {
        "version": 4,
        "uid": "6dNwJq57z",
        "name": "fixed:reports:writer",
        "displayName": "Report writer",
        "description": "Create, read, update, or delete all reports and shared report settings.",
        "group": "Reports",
        "updated": "2021-11-19T10:48:00+01:00",
        "created": "2021-11-19T10:48:00+01:00",
        "global": false
    }
]
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 할당된 역할 집합이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 서비스 계정에 할당된 권한 나열하기

`GET /api/access-control/users/:serviceAccountId/permissions`

주어진 서비스 계정이 가진 권한을 나열합니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------------------- | ------------------------------- |
| users.permissions:read | users:id:`<service account ID>` |

#### 요청 예제

```http
GET /api/access-control/users/1/permissions
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

[
    {
        "action": "ldap.status:read",
        "scope": ""
    },
    {
        "action": "ldap.user:read",
        "scope": ""
    }
]
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 할당된 권한 집합이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 서비스 계정 역할 할당 추가하기

`POST /api/access-control/users/:serviceAccountId/roles`

특정 서비스 계정에 역할을 할당합니다.

일괄 업데이트에는
[서비스 계정 역할 할당 설정하기](#set-service-account-role-assignments)를 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 할당할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| --------------- | ------------------------- |
| users.roles:add | permissions:type:delegate |

#### 요청 예제

```http
POST /api/access-control/users/1/roles
Accept: application/json
Content-Type: application/json

{
    "global": false,
    "roleUid": "XvHQJq57z"
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ---------- | --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| roleUid | string | 예 | 역할의 UID입니다. |
| global | boolean | 아니요 | 할당이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID를 사용하여 조직 로컬 할당을 생성합니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role added to the user."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 사용자에게 할당되었습니다. |
| 403 | 접근 거부됨. |
| 404 | 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 서비스 계정 역할 할당 제거하기

`DELETE /api/access-control/users/:serviceAccountId/roles/:roleUID`

서비스 계정에서 역할을 취소합니다.

일괄 업데이트에는
[서비스 계정 역할 할당 설정하기](#set-service-account-role-assignments)를 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당 해제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 할당 해제할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ------------------ | ------------------------- |
| users.roles:remove | permissions:type:delegate |

#### 쿼리 매개변수

| 매개변수 | 타입 | 필수 | 설명 |
| ------ | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| global | boolean | 아니요 | 할당이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID를 사용하여 할당을 제거합니다. |

#### 요청 예제

```http
DELETE /api/access-control/users/1/roles/AFUXBHKnk
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role removed from user."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할의 할당이 해제되었습니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 서비스 계정 역할 할당 설정하기

`PUT /api/access-control/users/:serviceAccountId/roles`

제공된 UID 집합과 일치하도록 서비스 계정의 역할 할당을 업데이트합니다.
요청에 없는 할당된 역할은 제거되고,
집합에는 있지만 아직 서비스 계정에 할당되지 않은 역할은 추가됩니다.

단일 역할을 추가하거나 제거하려면 대신
[서비스 계정 역할 할당 추가하기](#add-a-service-account-role-assignment) 또는
[서비스 계정 역할 할당 제거하기](#remove-a-service-account-role-assignment)를
사용하는 것을 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당하거나 할당 해제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 할당하거나 할당 해제할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ------------------ | ------------------------- |
| users.roles:add | permissions:type:delegate |
| users.roles:remove | permissions:type:delegate |

#### 요청 예제

```http
PUT /api/access-control/users/1/roles
Accept: application/json
Content-Type: application/json

{
    "global": false,
    "roleUids": [
        "ZiHQJq5nk",
        "GzNQ1357k"
    ]
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| global | boolean | 아니요 | 할당이 전역인지 여부를 나타내는 플래그입니다. `false`로 설정하면 요청에서 인증된 사용자의 기본 조직 ID가 사용됩니다. |
| roleUids | list | 예 | 역할 UID 목록입니다. |
| includeHidden | boolean | 아니요 | 숨겨진 역할 할당을 업데이트할지 여부를 지정합니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "User roles have been updated."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 할당되었습니다. |
| 403 | 접근 거부됨. |
| 404 | 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 팀 역할 할당 생성 및 제거하기

### 팀에 할당된 역할 나열하기

`GET /api/access-control/teams/:teamId/roles`

주어진 팀에 직접 할당된 역할을 나열합니다.

쿼리 매개변수는 다음과 같습니다.

- `includeHidden`: 선택. `hidden`인 역할을 포함하려면 `true`로 설정합니다.

#### 필요한 권한

| 액션 | 범위 |
| ---------------- | -------------------- |
| teams.roles:read | teams:id:`<team ID>` |

#### 요청 예제

```http
GET /api/access-control/teams/1/roles
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

[
    {
        "version": 4,
        "uid": "j08ZBi-nk",
        "name": "fixed:licensing:reader",
        "displayName": "Licensing reader",
        "description": "Read licensing information and licensing reports.",
        "group": "Licenses",
        "updated": "2022-02-03T14:19:50+01:00",
        "created": "0001-01-01T00:00:00Z",
        "global": false
    }
]
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 할당된 역할 집합이 반환됩니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 팀 역할 할당 추가하기

`POST /api/access-control/teams/:teamId/roles`

특정 팀에 역할을 할당합니다.

일괄 업데이트에는 [팀 역할 할당 설정하기](#set-team-role-assignments)를 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이러한 권한이 포함된 역할을 할당할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| --------------- | ------------------------- |
| teams.roles:add | permissions:type:delegate |

#### 요청 예제

```http
POST /api/access-control/teams/1/roles
Accept: application/json
Content-Type: application/json

{
    "roleUid": "XvHQJq57z"
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ---------- | --------- | -------- | ---------------- |
| roleUid | string | 예 | 역할의 UID입니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role added to the team."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 팀에 할당되었습니다. |
| 403 | 접근 거부됨. |
| 404 | 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 팀 역할 할당 제거하기

`DELETE /api/access-control/teams/:teams/roles/:roleUID`

팀에서 역할을 취소합니다.

일괄 업데이트에는 [팀 역할 할당 설정하기](#set-team-role-assignments)를 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당 해제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이러한 권한이 포함된 역할을 할당할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.```

| 액션 | 범위 |
| ------------------ | ------------------------- |
| teams.roles:remove | permissions:type:delegate |

#### 요청 예제

```http
DELETE /api/access-control/teams/1/roles/AFUXBHKnk
Accept: application/json
```

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Role removed from team."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할의 할당이 해제되었습니다. |
| 403 | 접근 거부됨. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

### 팀 역할 할당 설정하기

`PUT /api/access-control/teams/:teamId/roles`

제공된 UID 집합과 일치하도록 팀의 역할 할당을 업데이트합니다.
요청에 없는 할당된 역할은 제거되고,
집합에는 있지만 아직 사용자에게 할당되지 않은 역할은 추가됩니다.

단일 역할을 추가하거나 제거하려면 대신
[팀 역할 할당 추가하기](#add-a-team-role-assignment) 또는
[팀 역할 할당 제거하기](#remove-a-team-role-assignment)를
사용하는 것을 고려하세요.

#### 필요한 권한

`permissions:type:delegate` 범위는 사용자가 자신이 가진 권한과 같거나 그 부분집합인 권한을 가진 역할만 할당하거나 할당 해제할 수 있도록 보장합니다.
예를 들어 사용자 생성에 필요한 권한이 없는 사용자는 이를 허용하는 역할을 팀에 할당하거나 할당 해제할 수 없습니다. 이는 권한 상승을 막기 위한 것입니다.

| 액션 | 범위 |
| ------------------ | ------------------------- |
| teams.roles:add | permissions:type:delegate |
| teams.roles:remove | permissions:type:delegate |

#### 요청 예제

```http
PUT /api/access-control/teams/1/roles
Accept: application/json
Content-Type: application/json

{
    "roleUids": [
        "ZiHQJq5nk",
        "GzNQ1357k"
    ]
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ------------- | --------- | -------- | -------------------------------------------------------------- |
| roleUids | list | 예 | 역할 UID 목록입니다. |
| includeHidden | boolean | 아니요 | 숨겨진 역할 할당을 업데이트할지 여부를 지정합니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Team roles have been updated."
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------- |
| 200 | 역할이 할당되었습니다. |
| 403 | 접근 거부됨. |
| 404 | 역할을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 기본 역할을 기본값으로 재설정하기

`POST /api/access-control/roles/hard-reset`

`permissions:type:escalate` 범위는 사용자가 기본 역할의 권한을 재설정할 수 있게 합니다.
그 결과 기본 역할이 호출자의 권한을 넘어서는 권한을 가질 수 있습니다.

기본 역할의 권한을 기본값으로 재설정합니다.

#### 필요한 권한

| 액션 | 범위 |
| ----------- | ------------------------- |
| roles:write | permissions:type:escalate |

#### 요청 예제

```http
POST /api/access-control/roles/hard-reset
Accept: application/json
Content-Type: application/json

{
    "BasicRoles": true
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 필수 | 설명 |
| ---------- | --------- | -------- | ---------------------------------------- |
| BasicRoles | boolean | 아니요 | 기본 역할의 권한을 재설정하는 옵션입니다. |

#### 응답 예제

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
    "message": "Reset performed"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | --------------------------- |
| 200 | 재설정이 수행됨 |
| 500 | 기본 역할을 재설정하지 못함 |
