<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/org/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 조직 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

조직 HTTP API는 `/api/org`(현재 조직)와 `/api/orgs`(관리자용 조직)의 두 리소스로 나뉩니다.
둘 사이의 큰 차이점 하나는 관리자용 전체 조직 API가 기본 인증으로만 작동한다는 것입니다. 자세한 내용은 [관리자용 조직 API](#admin-organizations-api)를 참고하세요.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

### 현재 조직 엔드포인트

| 메서드 | 요약 | URI |
| ------ | --------------------------------------------------------------------------------------------------------------- | ---------------------- |
| GET | [현재 조직 조회하기](#get-current-organization) | /api/org/ |
| GET | [현재 조직의 모든 사용자 조회하기](#get-all-users-within-the-current-organization) | /api/org/users |
| GET | [현재 조직의 모든 사용자 조회하기(lookup)](#get-all-users-within-the-current-organization-lookup) | /api/org/users/lookup |
| PATCH | [주어진 사용자 업데이트하기](#updates-the-given-user) | /api/org/users/:userId |
| DELETE | [현재 조직의 사용자 삭제하기](#delete-user-in-current-organization) | /api/org/users/:userId |
| PUT | [현재 조직 업데이트하기](#update-current-organization) | /api/org |
| POST | [현재 조직에 새 사용자 추가하기](#add-a-new-user-to-the-current-organization) | /api/org/users |

### 관리자용 조직 엔드포인트

| 메서드 | 요약 | URI |
| ------ | ------------------------------------------------------------- | ------------------------------ |
| GET | [ID로 조직 조회하기](#get-organization-by-id) | /api/orgs/:orgId |
| GET | [이름으로 조직 조회하기](#get-organization-by-name) | /api/orgs/name/:orgName |
| POST | [조직 생성하기](#create-organization) | /api/orgs |
| GET | [모든 조직 검색하기](#search-all-organizations) | /api/orgs |
| PUT | [조직 업데이트하기](#update-organization) | /api/orgs/:orgId |
| DELETE | [조직 삭제하기](#delete-organization) | /api/orgs/:orgId |
| GET | [조직의 사용자 조회하기](#get-users-in-organization) | /api/orgs/:orgId/users |
| POST | [조직에 사용자 추가하기](#add-user-in-organization) | /api/orgs/:orgId/users |
| PATCH | [조직의 사용자 업데이트하기](#update-users-in-organization) | /api/orgs/:orgId/users/:userId |
| DELETE | [조직의 사용자 삭제하기](#delete-user-in-organization) | /api/orgs/:orgId/users/:userId |

## 현재 조직 API

### 현재 조직 조회하기

`GET /api/org/`

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------- | ----- |
| orgs:read | 해당 없음 |

**요청 예제**:

```http
GET /api/org/ HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id":1,
  "name":"Main Org."
}
```

### 현재 조직의 모든 사용자 조회하기

`GET /api/org/users`

현재 조직에 속한 모든 조직 사용자를 반환합니다.
조직 관리자 역할을 가진 사용자가 접근할 수 있습니다.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | -------- |
| org.users:read | users:\* |

**요청 예제**:

```http
GET /api/org/users HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "orgId": 1,
    "userId": 1,
    "email": "admin@localhost",
    "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56",
    "login": "admin",
    "role": "Admin",
    "lastSeenAt": "2019-08-09T11:02:49+02:00",
    "lastSeenAtAge": "< 1m"
  }
]
```

### 현재 조직의 모든 사용자 조회하기(lookup)

`GET /api/org/users/lookup`

현재 조직에 속한 모든 조직 사용자를 반환하지만 정보가 덜 자세합니다.
조직 관리자 역할을 가진 사용자, 어느 폴더에서든 관리자인 사용자, 어느 팀에서든 관리자인 사용자가 접근할 수 있습니다.
주로 팀 구성원을 추가하거나 폴더/대시보드 권한을 편집할 때
사용자 목록을 제공하기 위해 Grafana UI가 사용합니다.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | -------- |
| org.users:read | users:\* |

**요청 예제**:

```http
GET /api/org/users/lookup HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "userId": 1,
    "login": "admin",
    "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
  }
]
```

### 주어진 사용자 업데이트하기

`PATCH /api/org/users/:userId`

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------- | -------- |
| org.users:write | users:\* |

**요청 예제**:

```http
PATCH /api/org/users/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "role": "Viewer",
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Organization user updated"}
```

### 현재 조직의 사용자 삭제하기

`DELETE /api/org/users/:userId`

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------- | -------- |
| org.users:remove | users:\* |

**요청 예제**:

```http
DELETE /api/org/users/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"User removed from organization"}
```

### 현재 조직 업데이트하기

`PUT /api/org`

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------- | ----- |
| orgs:write | 해당 없음 |

**요청 예제**:

```http
PUT /api/org HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name":"Main Org."
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Organization updated"}
```

### 현재 조직에 새 사용자 추가하기

`POST /api/org/users`

현재 조직에 전역 사용자를 추가합니다.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------- | -------- |
| org.users:add | users:\* |

**요청 예제**:

```http
POST /api/org/users HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "role": "Admin",
  "loginOrEmail": "admin"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"User added to organization","userId":1}
```

## 관리자용 조직 API

!!! caution

    관리자용 조직 HTTP API에는 서비스 계정 토큰으로 인증할 수 없습니다.
    서비스 계정은 하나의 조직과 조직 역할로 제한됩니다.
    서비스 계정에는 [Grafana 서버 관리자 권한](../../../../administration/roles-and-permissions/index.md#grafana-server-administrators)을 부여할 수 없습니다.

    이 API 엔드포인트를 사용하려면 기본 인증을 사용해야 하며, Grafana 사용자에게 Grafana 서버 관리자 권한이 있어야 합니다.

    Grafana에 기본으로 프로비저닝되는 `admin` 사용자는 이 API 엔드포인트를 사용할 권한이 있습니다.

### ID로 조직 조회하기

`GET /api/orgs/:orgId`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------- | ----- |
| orgs:read | 해당 없음 |

**요청 예제**:

```http
GET /api/orgs/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id":1,
  "name":"Main Org.",
  "address":{
    "address1":"",
    "address2":"",
    "city":"",
    "zipCode":"",
    "state":"",
    "country":""
  }
}
```

### 이름으로 조직 조회하기

`GET /api/orgs/name/:orgName`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 | 참고 |
| --------- | ----- | ------------------------------ |
| orgs:read | 해당 없음 | 전역으로 할당해야 합니다. |

**요청 예제**:

```http
GET /api/orgs/name/Main%20Org%2E HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id":1,
  "name":"Main Org.",
  "address":{
    "address1":"",
    "address2":"",
    "city":"",
    "zipCode":"",
    "state":"",
    "country":""
  }
}
```

### 조직 생성하기

`POST /api/orgs`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 | 참고 |
| ----------- | ----- | ------------------------------ |
| orgs:create | 해당 없음 | 전역으로 할당해야 합니다. |

**요청 예제**:

```http
POST /api/orgs HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "name":"New Org."
}
```

참고: 이 api는 다음 두 가지 방법으로 작동합니다.

1. GF_USERS_ALLOW_ORG_CREATE=true를 설정해야 합니다.
2. ini 파일에서 구성 값 users.allow_org_create를 true로 설정합니다.

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "orgId":"1",
  "message":"Organization created"
}
```

### 모든 조직 검색하기

`GET /api/orgs?perpage=10&page=1`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 | 참고 |
| --------- | ----- | ------------------------------ |
| orgs:read | 해당 없음 | 전역으로 할당해야 합니다. |

**요청 예제**:

```http
GET /api/orgs HTTP/1.1
Accept: application/json
Content-Type: application/json
```

참고: 이 api는 http://admin:admin@localhost:3000/api/orgs 와 같이
요청 HTTP URL에 관리자 이름과 비밀번호를 전달할 때만 작동합니다.

`perpage` 매개변수의 기본값은 `1000`이고 `page` 매개변수의 기본값은 `0`입니다.

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id":1,
    "name":"Main Org."
  }
]
```

### 조직 업데이트하기

`PUT /api/orgs/:orgId`

조직을 업데이트합니다. *Address 1*, *Address 2*, *City* 필드는 아직 구현되지 않았습니다.
기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------- | ----- |
| orgs:write | 해당 없음 |

**요청 예제**:

```http
PUT /api/orgs/1 HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "name":"Main Org 2."
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Organization updated"}
```

### 조직 삭제하기

`DELETE /api/orgs/:orgId`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------- | ----- |
| orgs:delete | 해당 없음 |

**요청 예제**:

```http
DELETE /api/orgs/1 HTTP/1.1
Accept: application/json
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Organization deleted"}
```

### 조직의 사용자 조회하기

`GET /api/orgs/:orgId/users`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | -------- |
| org.users:read | users:\* |

**요청 예제**:

```http
GET /api/orgs/1/users HTTP/1.1
Accept: application/json
Content-Type: application/json
```

참고: 이 api는 http://admin:admin@localhost:3000/api/orgs/1/users 와 같이
요청 HTTP URL에 관리자 이름과 비밀번호를 전달할 때만 작동합니다.

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json
[
  {
    "orgId":1,
    "userId":1,
    "email":"admin@mygraf.com",
    "login":"admin",
    "role":"Admin"
  }
]
```

### 조직에 사용자 추가하기

`POST /api/orgs/:orgId/users`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------- | -------- |
| org.users:add | users:\* |

**요청 예제**:

```http
POST /api/orgs/1/users HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "loginOrEmail":"user",
  "role":"Viewer"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"User added to organization", "userId": 1}
```

### 조직의 사용자 업데이트하기

`PATCH /api/orgs/:orgId/users/:userId`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------- | -------- |
| org.users:write | users:\* |

**요청 예제**:

```http
PATCH /api/orgs/1/users/2 HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "role":"Admin"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Organization user updated"}
```

### 조직의 사용자 삭제하기

`DELETE /api/orgs/:orgId/users/:userId`

기본 인증(사용자 이름과 비밀번호)으로만 작동합니다. [소개](#admin-organizations-api)를 참고하세요.

**필요한 권한**

설명은 [소개](#organization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------- | -------- |
| org.users:remove | users:\* |

**요청 예제**:

```http
DELETE /api/orgs/1/users/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"User removed from organization"}
```
