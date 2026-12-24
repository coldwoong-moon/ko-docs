<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/datasource_permissions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 권한 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

> 데이터 소스 권한은 Grafana Enterprise에서만 사용할 수 있습니다. [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에 대해 더 읽어 보세요.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

이 API를 사용하여 데이터 소스의 권한을 나열하고 추가하고 제거할 수 있습니다.

권한은 사용자, 팀, 서비스 계정 또는 기본 역할(Admin, Editor, Viewer)에 설정할 수 있습니다.

### 선택적 `ds_type` 쿼리 매개변수 {#ds-type}

이 API의 모든 엔드포인트는 선택적 쿼리 매개변수 `ds_type`을 받습니다. 이 값을 데이터 소스 **플러그인 유형**(예: `prometheus` 또는 `loki`)으로 설정합니다. 조직에서 둘 이상의 데이터 소스가 같은 UID를 공유할 때 `ds_type`을 사용하면 Grafana가 올바른 인스턴스를 찾을 수 있습니다.

## 데이터 소스의 권한 조회하기

`GET /api/access-control/datasources/:uid`

주어진 `uid`를 가진 데이터 소스의 기존 권한을 모두 가져옵니다.

UID를 구별해야 할 때는 `?ds_type=<TYPE>`을 덧붙입니다. [선택적 `ds_type` 쿼리 매개변수](#ds-type)를 참고하세요.

**필요한 권한**

설명은 [소개](#data-source-permissions-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| datasources.permissions:read | datasources:\*<br>datasources:uid:\*<br>datasources:uid:my_datasource(단일 데이터 소스) |

### 예제

**요청 예제:**

```http
GET /api/access-control/datasources/my_datasource HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**요청 예제(UID가 고유하지 않을 때 `ds_type` 사용):**

```http
GET /api/access-control/datasources/my_datasource?ds_type=prometheus HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 551

[
    {
        "id": 1,
        "roleName": "fixed:datasources:reader",
        "isManaged": false,
        "isInherited": false,
        "isServiceAccount": false,
        "userId": 1,
        "userLogin": "admin_user",
        "userAvatarUrl": "/avatar/admin_user",
        "actions": [
            "datasources:read",
            "datasources:query",
            "datasources:read",
            "datasources:query",
            "datasources:write",
            "datasources:delete"
        ],
        "permission": "Edit"
    },
    {
        "id": 2,
        "roleName": "managed:teams:1:permissions",
        "isManaged": true,
        "isInherited": false,
        "isServiceAccount": false,
        "team": "A team",
        "teamId": 1,
        "teamAvatarUrl": "/avatar/523d70c8551046f441727d690431858c",
        "actions": [
            "datasources:read",
            "datasources:query"
        ],
        "permission": "Query"
    },
    {
        "id": 3,
        "roleName": "basic:admin",
        "isManaged": false,
        "isInherited": false,
        "isServiceAccount": false,
        "builtInRole": "Admin",
        "actions": [
            "datasources:query",
            "datasources:read",
            "datasources:write",
            "datasources:delete"
        ],
        "permission": "Edit"
    },
]
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 접근 거부됨
- **500** - 내부 오류

## 사용자의 데이터 소스 접근 권한 추가 또는 취소하기

`POST /api/access-control/datasources/:uid/users/:id`

주어진 `uid`를 가진 데이터 소스에 대한 사용자 권한을 설정합니다.

UID를 구별해야 할 때는 `?ds_type=<TYPE>`을 덧붙입니다. [선택적 `ds_type` 쿼리 매개변수](#ds-type)를 참고하세요.

권한을 추가하려면 `permission` 필드를 `Query`, `Edit`, `Admin` 중 하나로 설정합니다.
권한을 제거하려면 `permission` 필드를 빈 문자열로 설정합니다.

**필요한 권한**

설명은 [소개](#data-source-permissions-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| datasources.permissions:write | datasources:\*<br>datasources:uid:\*<br>datasources:uid:my_datasource(단일 데이터 소스) |

### 예제

**요청 예제:**

```http
POST /api/access-control/datasources/my_datasource/users/1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "permission": "Query",
}
```

`Query` 권한을 부여하면 사용자는 데이터 소스에 대한 읽기 권한도 가집니다.

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message": "Permission updated"}
```

**요청 예제:**

```http
POST /api/access-control/datasources/my_datasource/users/1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "permission": "",
}
```

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message": "Permission removed"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 권한을 추가할 수 없음. 자세한 내용은 응답 본문을 참고하세요.
- **401** - 인증되지 않음
- **403** - 접근 거부됨

## 팀의 데이터 소스 접근 권한 추가 또는 취소하기

`POST /api/access-control/datasources/:uid/teams/:id`

주어진 `uid`를 가진 데이터 소스에 대한 팀 권한을 설정합니다.

UID를 구별해야 할 때는 `?ds_type=<TYPE>`을 덧붙입니다. [선택적 `ds_type` 쿼리 매개변수](#ds-type)를 참고하세요.

권한을 추가하려면 `permission` 필드를 `Query`, `Edit`, `Admin` 중 하나로 설정합니다.
권한을 제거하려면 `permission` 필드를 빈 문자열로 설정합니다.

`Query`, `Edit`, `Admin` 권한을 추가하면 사용자는 암묵적으로 `Read` 권한을 가집니다.

**필요한 권한**

설명은 [소개](#data-source-permissions-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| datasources.permissions:write | datasources:\*<br>datasources:uid:\*<br>datasources:uid:my_datasource(단일 데이터 소스) |

### 예제

**요청 예제:**

```http
POST /api/access-control/datasources/my_datasource/teams/1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "permission": "Edit",
}
```

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message": "Permission updated"}
```

**요청 예제:**

```http
POST /api/access-control/datasources/my_datasource/teams/1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "permission": "",
}
```

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message": "Permission removed"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 권한을 추가할 수 없음. 자세한 내용은 응답 본문을 참고하세요.
- **401** - 인증되지 않음
- **403** - 접근 거부됨

## 기본 역할의 데이터 소스 접근 권한 추가 또는 취소하기

`POST /api/access-control/datasources/:uid/builtInRoles/:builtinRoleName`

지정한 기본 역할을 가진 모든 사용자에게 주어진 `uid`를 가진 데이터 소스에 대한 권한을 설정합니다.

UID를 구별해야 할 때는 `?ds_type=<TYPE>`을 덧붙입니다. [선택적 `ds_type` 쿼리 매개변수](#ds-type)를 참고하세요.

`Admin`, `Editor`, `Viewer` 기본 역할에 권한을 설정할 수 있습니다.

권한을 추가하려면 `permission` 필드를 `Query`, `Edit`, `Admin` 중 하나로 설정합니다.
권한을 제거하려면 `permission` 필드를 빈 문자열로 설정합니다.

**필요한 권한**

설명은 [소개](#data-source-permissions-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| datasources.permissions:write | datasources:\*<br>datasources:uid:\*<br>datasources:uid:my_datasource(단일 데이터 소스) |

### 예제

**요청 예제:**

```http
POST /api/access-control/datasources/my_datasource/builtInRoles/Admin
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "permission": "Edit",
}
```

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message": "Permission updated"}
```

**요청 예제:**

```http
POST /api/access-control/datasources/my_datasource/builtInRoles/Viewer
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "permission": "",
}
```

**응답 예제:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message": "Permission removed"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 권한을 추가할 수 없음. 자세한 내용은 응답 본문을 참고하세요.
- **401** - 인증되지 않음
- **403** - 접근 거부됨
