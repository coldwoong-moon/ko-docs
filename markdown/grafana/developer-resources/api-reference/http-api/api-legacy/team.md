<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/team/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 팀 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

이 API를 사용하여 팀과 팀 멤버십을 관리할 수 있습니다.

이 API 엔드포인트에 대한 접근은 다음과 같이 제한됩니다.

- 인증된 모든 사용자는 자신이 구성원인 팀의 세부 정보를 볼 수 있습니다.
- 조직 관리자는 모든 팀과 팀 구성원을 관리할 수 있습니다.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 페이지 매김을 사용한 팀 검색

`GET /api/teams/search?perpage=50&page=1&query=myteam&sort=memberCount-desc`

또는

`GET /api/teams/search?name=myteam`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------- | -------- |
| teams:read | teams:\* |

**요청 예제**:

```http
GET /api/teams/search?perpage=10&page=1&query=mytestteam HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "totalCount": 1,
  "teams": [
    {
      "id": 1,
      "orgId": 1,
      "name": "MyTestTeam",
      "email": "",
      "avatarUrl": "\/avatar\/3f49c15916554246daa714b9bd0ee398",
      "memberCount": 1
    }
  ],
  "page": 1,
  "perPage": 1000
}
```

### query 매개변수 사용하기

`perpage` 매개변수의 기본값은 `1000`이고 `page` 매개변수의 기본값은 `1`입니다.

응답의 `totalCount` 필드는 팀 목록의 페이지 매김에 사용할 수 있습니다. 예를 들어 `totalCount`가 팀 100개이고 `perpage` 매개변수가 10으로 설정되어 있으면 팀 페이지는 10개입니다.

`query` 매개변수는 선택 사항이며, `name` 필드에 쿼리 값이 포함된 결과를 반환합니다. 공백이 있는 쿼리 값은 URL 인코딩해야 합니다. 예: `query=my%20team`.

`sort` 매개변수는 검색 결과의 순서를 정하는 선택적인 쉼표로 구분된 옵션 목록입니다. sort 필터에 허용되는 값은 ` name-asc`, `name-desc`, `email-asc`, `email-desc`, `memberCount-asc`, `memberCount-desc`입니다. `sort`를 지정하지 않으면 기본적으로 팀 목록은 `name` 기준 오름차순으로 정렬됩니다.

### name 매개변수 사용하기

`name` 매개변수는 매개변수가 `name` 필드와 일치하면 단일 팀을 반환합니다.

#### 상태 코드

- **200** - 성공
- **400** - 잘못된 요청
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음(이름으로 검색하는 경우)

## ID로 팀 조회하기

`GET /api/teams/:id`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------- | -------- |
| teams:read | teams:\* |

**요청 예제**:

```http
GET /api/teams/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id": 1,
  "orgId": 1,
  "name": "MyTestTeam",
  "email": "",
  "created": "2017-12-15T10:40:45+01:00",
  "updated": "2017-12-15T10:40:45+01:00"
}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음

## 팀 추가하기

팀 `name`은 고유해야 합니다. `name`은 필수이고 `email`은 선택입니다.

`POST /api/teams`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------ | ----- |
| teams:create | 해당 없음 |

**요청 예제**:

```http
POST /api/teams HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name": "MyTestTeam",
  "email": "email@test.com",
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Team created","teamId":2,"uid":"ceaulqadfoav4e"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **409** - 팀 이름이 이미 사용 중임

## 팀 업데이트하기

팀에서 업데이트할 수 있는 필드는 `name`과 `email` 두 가지입니다.

`PUT /api/teams/:id`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------- | -------- |
| teams:write | teams:\* |

**요청 예제**:

```http
PUT /api/teams/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name": "MyTestTeam",
  "email": "email@test.com"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Team updated"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음
- **409** - 팀 이름이 이미 사용 중임

## ID로 팀 삭제하기

`DELETE /api/teams/:id`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------ | -------- |
| teams:delete | teams:\* |

**요청 예제**:

```http
DELETE /api/teams/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Team deleted"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 삭제하지 못함. ID를 찾을 수 없음

## 팀 구성원 조회하기

`GET /api/teams/:teamId/members`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------- | -------- |
| teams.permissions:read | teams:\* |

**요청 예제**:

```http
GET /api/teams/1/members HTTP/1.1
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
    "teamId": 1,
    "userId": 3,
    "email": "user1@example.com",
    "login": "user1",
    "avatarUrl": "\/avatar\/1b3c32f6386b0185c40d359cdc733a79"
  },
  {
    "orgId": 1,
    "teamId": 1,
    "userId": 2,
    "email": "user2@example.com",
    "login": "user2",
    "avatarUrl": "\/avatar\/cad3c68da76e45d10269e8ef02f8e73e"
  }
]
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨

## 팀 구성원 추가하기

`POST /api/teams/:teamId/members`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------- | -------- |
| teams.permissions:write | teams:\* |

**요청 예제**:

```http
POST /api/teams/1/members HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "userId": 2
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Member added to Team"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 사용자가 이미 이 팀에 추가되어 있음
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음

## 팀에서 구성원 제거하기

`DELETE /api/teams/:teamId/members/:userId`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------- | -------- |
| teams.permissions:write | teams:\* |

**요청 예제**:

```http
DELETE /api/teams/2/members/3 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Team Member removed"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음/팀 구성원을 찾을 수 없음

## 팀 구성원 일괄 업데이트하기

사용자 이메일을 사용하여 팀 구성원과 관리자를 일괄 업데이트할 수 있게 합니다.
지정한 팀의 현재 구성원과 관리자를 모두 재정의합니다.

`PUT /api/teams/:teamId/members

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------- | -------- |
| teams.permissions:write | teams:\* |

**요청 예제**:

```http
PUT /api/teams/1/members HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "members": ["user1@example.com", "user2@example.com"]
  "admins": ["user3@example.com"]
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Team memberships have been updated"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음/팀 구성원을 찾을 수 없음
- **500** - 내부 오류

## 팀 환경설정 조회하기

!!! note

    이 엔드포인트는 사용 중단되었습니다. 대신 `team-<TEAM_UID>` 이름으로 [환경설정 HTTP API](../preferences.md)를 사용하세요. 레거시 엔드포인트가 새 엔드포인트에 어떻게 대응되는지 알아보려면 [레거시 환경설정 API에서 마이그레이션하기](../preferences.md#migrate-from-the-legacy-preferences-api)를 참고하세요.

`GET /api/teams/:teamId/preferences`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------- | -------- |
| teams:read | teams:\* |

**요청 예제**:

```http
GET /api/teams/2/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "theme": "",
  "homeDashboardId": 0,
  "homeDashboardUID": "",
  "timezone": ""
}
```

## 팀 환경설정 업데이트하기

!!! note

    이 엔드포인트는 사용 중단되었습니다. 대신 `team-<TEAM_UID>` 이름으로 [환경설정 HTTP API](../preferences.md)를 사용하세요. 레거시 엔드포인트가 새 엔드포인트에 어떻게 대응되는지 알아보려면 [레거시 환경설정 API에서 마이그레이션하기](../preferences.md#migrate-from-the-legacy-preferences-api)를 참고하세요.

`PUT /api/teams/:teamId/preferences`

**필요한 권한**

설명은 [소개](#team-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------- | -------- |
| teams:write | teams:\* |

**요청 예제**:

```http
PUT /api/teams/2/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "theme": "dark",
  "homeDashboardId": 39,
  "homeDashboardUID": "jcIIG-07z",
  "timezone": "utc"
}
```

JSON 본문 스키마는 다음과 같습니다.

- **theme** - `light`, `dark`, 또는 기본 테마를 뜻하는 빈 문자열 중 하나입니다.
- **homeDashboardId** - 사용 중단되었습니다. 대신 `homeDashboardUID`를 사용하세요.
- **homeDashboardUID** - 대시보드의 `:uid` 또는 예약된 값 `global-home`입니다. 이 예약된 값은 조직의 대시보드 대신 인스턴스의 기본 홈을 표시합니다. 빈 문자열은 환경설정을 지워 조직의 대시보드가 적용되게 합니다.
- **timezone** - `utc`, `browser`, 또는 기본값을 뜻하는 빈 문자열 중 하나입니다.

키를 생략하면 현재 값이 시스템 기본값으로 바뀝니다.

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: text/plain; charset=utf-8

{
  "message":"Preferences updated"
}
```
