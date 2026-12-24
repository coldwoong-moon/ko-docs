<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/user/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

사용자 API는 모든 Grafana 인스턴스에서 전체 조직의 사용자를 나열하는, 인스턴스 전체를 대상으로 하는 특별한 엔드포인트입니다.

**인스턴스 전체 대상 엔드포인트는 Grafana Cloud에서 작동하지 않습니다**. [사용자의 팀 가져오기](#get-teams-for-user) 엔드포인트는 `org.users:read` 권한으로 현재 조직을 읽을 수 있습니다.

## 권한

인스턴스 전체 대상 API 엔드포인트를 사용하려면 Grafana 서버 관리자 권한이 있어야 합니다.

Grafana OSS에서는 기본 `admin` 사용자에게 이 API 엔드포인트를 사용할 권한이 있습니다. Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

Grafana Cloud 스택은 멀티테넌트이므로 **어떤 Grafana Cloud 계정도 인스턴스 전체 대상 엔드포인트를 호출할 수 없습니다**. 이 수준의 접근은 Grafana 플랫폼 운영자에게만 허용됩니다. Grafana Cloud 사용자라면 현재 조직의 팀 구성원 정보는 [조직 HTTP API](org.md) 또는 [사용자의 팀 가져오기](#get-teams-for-user)를 참고하세요.

## 인증

**인스턴스 전체 대상 엔드포인트를 사용하려면 기본 인증이 필요하며**, 서비스 계정 토큰으로는 인증할 수 없습니다. 서비스 계정은 하나의 조직과 하나의 조직 역할로 제한되며, [Grafana 서버 관리자 권한](../../../../administration/roles-and-permissions/index.md#grafana-server-administrators)을 부여할 수 없습니다.

또는 서비스 계정 토큰으로 [조직 HTTP API](org.md#current-organization-api)를 사용하여 특정 조직의 사용자를 관리할 수 있습니다.

## 사용자 검색하기

`GET /api/users?perpage=10&page=1&sort=login-asc,email-asc`

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------- | --------------- |
| users:read | global.users:\* |

**요청 예**:

```http
GET /api/users HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

`perpage` 매개변수의 기본값은 `1000`이고 `page` 매개변수의 기본값은 `1`입니다. 기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

`sort` 매개변수는 검색 결과의 정렬 옵션을 쉼표로 구분한 선택적 목록입니다. sort 필터에 허용되는 값은 `login-asc`, `login-desc`, `email-asc`, `email-desc`, `name-asc`, `name-desc`, `lastSeenAtAge-asc`, `lastSeenAtAge-desc`입니다. 기본적으로 `sort`를 지정하지 않으면 사용자 목록은 `login`, `email`의 오름차순으로 정렬됩니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id": 1,
    "name": "Admin",
    "login": "admin",
    "email": "admin@mygraf.com",
    "isAdmin": true,
    "isDisabled": false,
    "lastSeenAt": "2020-04-10T20:29:27+03:00",
    "lastSeenAtAge": "2m",
    "authLabels": ["OAuth"]
  },
  {
    "id": 2,
    "name": "User",
    "login": "user",
    "email": "user@mygraf.com",
    "isAdmin": false,
    "isDisabled": false,
    "lastSeenAt": "2020-01-24T12:38:47+02:00",
    "lastSeenAtAge": "2M",
    "authLabels": []
  }
]
```

## 페이징으로 사용자 검색하기

`GET /api/users/search?perpage=10&page=1&query=mygraf&sort=login-asc,email-asc`

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------- | --------------- |
| users:read | global.users:\* |

**요청 예**:

```http
GET /api/users/search?perpage=10&page=1&query=mygraf HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

`perpage` 매개변수의 기본값은 `1000`이고 `page` 매개변수의 기본값은 `1`입니다. 응답의 `totalCount` 필드는 사용자 목록의 페이지를 나누는 데 사용할 수 있습니다. 예를 들어 `totalCount`가 사용자 100명이고 `perpage` 매개변수가 10으로 설정되어 있으면 사용자 페이지는 10개입니다. `query` 매개변수는 선택 사항이며, `name`, `login`, `email` 필드 중 하나에 쿼리 값이 포함된 결과를 반환합니다. 공백이 있는 쿼리 값은 URL 인코딩해야 합니다. 예: `query=Jane%20Doe`.

`sort` 매개변수는 검색 결과의 정렬 옵션을 쉼표로 구분한 선택적 목록입니다. sort 필터에 허용되는 값은 `login-asc`, `login-desc`, `email-asc`, `email-desc`, `name-asc`, `name-desc`, `lastSeenAtAge-asc`, `lastSeenAtAge-desc`입니다. 기본적으로 `sort`를 지정하지 않으면 사용자 목록은 `login`, `email`의 오름차순으로 정렬됩니다.

기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json
{
  "totalCount": 2,
  "users": [
    {
      "id": 1,
      "name": "Admin",
      "login": "admin",
      "email": "admin@mygraf.com",
      "isAdmin": true,
      "isDisabled": false,
      "lastSeenAt": "2020-04-10T20:29:27+03:00",
      "lastSeenAtAge': "2m",
      "authLabels": ["OAuth"]
    },
    {
      "id": 2,
      "name": "User",
      "login": "user",
      "email": "user@mygraf.com",
      "isAdmin": false,
      "isDisabled": false,
      "lastSeenAt": "2020-01-24T12:38:47+02:00",
      "lastSeenAtAge": "2M",
      "authLabels": []
    }
  ],
  "page": 1,
  "perPage": 10
}
```

## ID로 단일 사용자 가져오기

`GET /api/users/:id`

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------- | --------------- |
| users:read | global.users:\* |

**요청 예**:

```http
GET /api/users/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id": "1",
  "email": "user@mygraf.com",
  "name": "admin",
  "login": "admin",
  "theme": "light",
  "orgId": 1,
  "isGrafanaAdmin": true,
  "isDisabled": true,
  "isExternal": false,
  "authLabels": [],
  "updatedAt": "2019-09-09T11:31:26+01:00",
  "createdAt": "2019-09-09T11:31:26+01:00",
  "avatarUrl": ""
}
```

## 사용자 이름(로그인) 또는 이메일로 단일 사용자 가져오기

`GET /api/users/lookup?loginOrEmail=user@mygraf.com`

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------- | --------------- |
| users:read | global.users:\* |

**이메일을 옵션으로 사용하는 요청 예**:

```http
GET /api/users/lookup?loginOrEmail=user@mygraf.com HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

**사용자 이름을 옵션으로 사용하는 요청 예**:

```http
GET /api/users/lookup?loginOrEmail=admin HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id": 1,
  "email": "user@mygraf.com",
  "name": "admin",
  "login": "admin",
  "theme": "light",
  "orgId": 1,
  "isGrafanaAdmin": true,
  "isDisabled": false,
  "isExternal": false,
  "authLabels": null,
  "updatedAt": "2019-09-25T14:44:37+01:00",
  "createdAt": "2019-09-25T14:44:37+01:00",
  "avatarUrl":""
}
```

## 사용자 업데이트

`PUT /api/users/:id`

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ----------- | --------------- |
| users:write | global.users:\* |

**요청 예**:

```http
PUT /api/users/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=

{
  "email":"user@mygraf.com",
  "name":"User2",
  "login":"user",
  "theme":"light"
}
```

기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"User updated"}
```

## 사용자의 조직 가져오기

`GET /api/users/:id/orgs`

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------- | --------------- |
| users:read | global.users:\* |

**요청 예**:

```http
GET /api/users/1/orgs HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "orgId":1,
    "name":"Main Org.",
    "role":"Admin"
  }
]
```

## 사용자의 팀 가져오기

`GET /api/users/:id/teams`

현재 조직에서 사용자가 속한 팀 정보를 반환합니다. `:id` 매개변수에는 사용자 ID 또는 UID를 지정할 수 있습니다.

**필요한 권한**

설명은 [소개](#user-api)의 참고 사항을 보세요.

현재 조직의 `org.users:read` 또는 대상 사용자로 범위가 지정된 `users:read` 중 하나가 필요합니다.
결과는 보유한 `teams:read` 권한에 따라 필터링됩니다.

| 작업(Action) | 범위(Scope) |
| -------------- | --------------------------------------------- |
| org.users:read | 범위 없음. users:read의 대안 |
| users:read | global.users:\* 또는 global.users:id:&lt;id&gt; |
| teams:read | teams:\* 또는 teams:id:&lt;id&gt; |

**요청 예**:

```http
GET /api/users/1/teams HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

이 예제는 기본 인증을 사용합니다. 조직을 읽을 수 있는 사용자는 인증된 세션이나 필요한 권한이 있는 서비스 계정 토큰을 사용할 수도 있습니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id":1,
    "orgId":1,
    "name":"team1",
    "email":"",
    "avatarUrl":"/avatar/3fcfe295eae3bcb67a49349377428a66",
    "memberCount":1
  }
]
```

## 현재 사용자

`GET /api/user`

**요청 예**:

```http
GET /api/user HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

기본 인증이 필요합니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id":1,
  "email":"admin@mygraf.com",
  "name":"Admin",
  "login":"admin",
  "theme":"light",
  "orgId":1,
  "isGrafanaAdmin":true,
  "isDisabled":false
  "isExternal": false,
  "authLabels": [],
  "updatedAt": "2019-09-09T11:31:26+01:00",
  "createdAt": "2019-09-09T11:31:26+01:00",
  "avatarUrl": ""
}
```

## 비밀번호 변경

`PUT /api/user/password`

사용자의 비밀번호를 변경합니다. 기본 인증이 필요합니다.

**요청 예**:

```http
PUT /api/user/password HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=

{
  "oldPassword": "old_password",
  "newPassword": "new_password"
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"User password changed"}
```

**스크립트로 비밀번호 변경하기**

스크립트로 비밀번호를 변경해야 하는 경우, 다음은 기본 인증과 curl을 사용하여 Admin 비밀번호를 변경하는 예입니다.

```bash
curl -X PUT -H "Content-Type: application/json" -d '{
  "oldPassword": "oldpass",
  "newPassword": "newpass",
  "confirmNew": "newpass"
}' http://admin:oldpass@<your_grafana_host>:3000/api/user/password
```

## 지정한 사용자의 사용자 컨텍스트 전환하기

`POST /api/users/:userId/using/:organizationId`

사용자 컨텍스트를 지정한 조직으로 전환합니다. 기본 인증이 필요하며 인증된 사용자가 Grafana 관리자여야 합니다.

**요청 예**:

```http
POST /api/users/7/using/2 HTTP/1.1
Authorization: Basic YWRtaW46YWRtaW4=
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Active organization changed"}
```

## 로그인한 사용자의 사용자 컨텍스트 전환하기

`POST /api/user/using/:organizationId`

사용자 컨텍스트를 지정한 조직으로 전환합니다.

**요청 예**:

```http
POST /api/user/using/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Active organization changed"}
```

## 현재 사용자의 조직

`GET /api/user/orgs`

현재 사용자의 모든 조직 목록을 반환합니다. 기본 인증이 필요합니다.

**요청 예**:

```http
GET /api/user/orgs HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "orgId":1,
    "name":"Main Org.",
    "role":"Admin"
  }
]
```

## 현재 사용자가 속한 팀

`GET /api/user/teams`

현재 사용자가 구성원으로 속한 모든 팀의 목록을 반환합니다.

**요청 예**:

```http
GET /api/user/teams HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id": 1,
    "orgId": 1,
    "name": "MyTestTeam",
    "email": "",
    "avatarUrl": "\/avatar\/3f49c15916554246daa714b9bd0ee398",
    "memberCount": 1
  }
]
```

## 대시보드에 별표 표시하기

`POST /api/user/stars/dashboard/uid/:uid`

현재 사용자에 대해 지정한 대시보드에 별표를 표시합니다.

**요청 예**:

```http
POST /api/user/stars/dashboard/uid/BqokFhx7z HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Dashboard starred!"}
```

## 대시보드의 별표 해제하기

`DELETE /api/user/stars/dashboard/uid/:uid`

현재 사용자에 대해 지정한 대시보드의 별표 표시를 삭제합니다.

**요청 예**:

```http
DELETE /api/user/stars/dashboard/uid/BqokFhx7z HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Dashboard unstarred"}
```

## 현재 사용자의 인증 토큰

`GET /api/user/auth-tokens`

현재 사용자가 로그인해 있는 모든 인증 토큰(기기)의 목록을 반환합니다.

**요청 예**:

```http
GET /api/user/auth-tokens HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id": 361,
    "isActive": true,
    "clientIp": "127.0.0.1",
    "browser": "Chrome",
    "browserVersion": "72.0",
    "os": "Linux",
    "osVersion": "",
    "device": "Other",
    "createdAt": "2019-03-05T21:22:54+01:00",
    "seenAt": "2019-03-06T19:41:06+01:00"
  },
  {
    "id": 364,
    "isActive": false,
    "clientIp": "127.0.0.1",
    "browser": "Mobile Safari",
    "browserVersion": "11.0",
    "os": "iOS",
    "osVersion": "11.0",
    "device": "iPhone",
    "createdAt": "2019-03-06T19:41:19+01:00",
    "seenAt": "2019-03-06T19:41:21+01:00"
  }
]
```

## 현재 사용자의 인증 토큰 폐기하기

`POST /api/user/revoke-auth-token`

현재 사용자의 지정한 인증 토큰(기기)을 폐기합니다. 발급된 인증 토큰(기기)의 사용자는 더 이상 로그인 상태가 아니며
다음 활동 시 다시 인증해야 합니다.

**요청 예**:

```http
POST /api/user/revoke-auth-token HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "authTokenId": 364
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "message": "User auth token revoked"
}
```
