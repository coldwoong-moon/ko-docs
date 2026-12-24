<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/preferences/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 환경설정 HTTP API

!!! note

    Grafana 13.2 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 더 알아보려면 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [환경설정 API](api-legacy/preferences.md)는 계속 사용할 수 있으며, 중단을 피할 수 있도록 제거는 충분히 미리 공지됩니다. 두 API가 어떻게 대응되는지와 마이그레이션 방법을 더 알아보려면 [레거시 환경설정 API에서 마이그레이션하기](#migrate-from-the-legacy-preferences-api)를 참고하세요.

    **이 문서에는 API의 최신 버전이 포함되어 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [preferences.grafana.app/v1](https://play.grafana.org/swagger?api=preferences.grafana.app-v1)을 참고하세요.**

이 API를 사용하여 테마, 시간대, 홈 대시보드, 언어 같은 사용자, 팀, 조직 환경설정을 읽고 변경합니다.

## 요구 사항

접근 권한은 역할 기반 접근 제어 액션이 아니라 환경설정의 소유자에 따라 달라집니다. 자신의 환경설정은 읽고 변경할 수 있습니다. 팀 구성원은 팀 환경설정을 읽을 수 있고, 팀을 편집할 수 있는 사용자는 이를 변경할 수 있습니다. 조직의 모든 사용자는 조직 환경설정을 읽을 수 있고, Admin 역할을 가진 사용자는 이를 변경할 수 있습니다. 조직 관리자는 다른 사용자의 환경설정을 읽거나 변경할 수 없습니다. 자세한 내용은 [조직 환경설정](../../../administration/organization-preferences/index.md)을 참고하세요.

## 엔드포인트

다음 표는 주요 엔드포인트를 나열합니다. Swagger 문서에는 변경 사항을 감시하기 위한 매개변수도 포함되어 있습니다.

**기본 경로:** `/apis/preferences.grafana.app/v1/namespaces/{namespace}/`

`{namespace}`를 자신의 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용할지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ------------------------------------------------- | -------------------- |
| GET | [병합된 환경설정 조회하기](#get-merged-preferences) | `preferences/merged` |
| GET | [환경설정 목록 조회하기](#list-preferences) | `preferences` |
| GET | [환경설정 조회하기](#get-preferences) | `preferences/{name}` |
| POST | [환경설정 생성하기](#create-preferences) | `preferences` |
| PUT | [환경설정 업데이트하기](#update-preferences) | `preferences/{name}` |
| PATCH | [환경설정 패치하기](#patch-preferences) | `preferences/{name}` |
| DELETE | [환경설정 삭제하기](#delete-preferences) | `preferences/{name}` |

## 환경설정 이름과 우선순위

각 환경설정 객체는 사용자, 팀 또는 조직 전체에 속합니다. 이름인 `metadata.name`이 소유자를 식별합니다.

| 소유자 | 이름 | 예 |
| ------------ | ----------------- | --------------- |
| 사용자 | `user-{user_uid}` | `user-a1b2c3d4` |
| 팀 | `team-{team_uid}` | `team-ef5gh6ij` |
| 조직 | `namespace` | `namespace` |

`{user_uid}`와 `{team_uid}`는 숫자 ID나 로그인 이름이 아니라 UID입니다. 자신의 사용자 UID를 얻으려면 `GET /api/user`가 반환하는 `uid` 필드를 사용하세요.

Grafana는 환경설정을 적용할 때 각 필드에 대해 다음 순서로 처음 설정된 값을 사용합니다.

1. 사용자 환경설정.
1. 사용자가 속한 팀의 환경설정(팀 UID 순서). Grafana는 처음 25개 팀만 고려합니다.
1. 조직 환경설정.
1. Grafana 구성의 기본값.

그 결과를 얻으려면 [병합된 환경설정 조회하기](#get-merged-preferences)를 사용하세요.

## 환경설정 필드

환경설정 객체의 `spec`에는 다음 필드가 있습니다. 모든 필드는 선택 사항입니다. 설정되지 않은 필드는 [환경설정 이름과 우선순위](#preference-names-and-precedence)에서 설명한 대로 다음 수준으로 대체됩니다.

- **theme** – 인터페이스 테마입니다. 예: `light`, `dark`, `system`. 빈 문자열은 기본값을 사용합니다.
- **timezone** – `America/New_York`이나 `Europe/London` 같은 유효한 IANA 시간대, `utc`, `browser`, 또는 빈 문자열입니다.
- **weekStart** – 한 주의 첫 번째 요일이며 소문자로 씁니다. 예: `monday`.
- **language** – 인터페이스 언어입니다. 예: `en-US`.
- **homeDashboardUID** – 홈 대시보드의 UID입니다. 예약된 값 `global-home`은 더 낮은 수준에 설정된 홈 대시보드 대신 인스턴스의 기본 홈 페이지를 사용합니다. 빈 문자열은 환경설정을 지웁니다.
- **navbar.bookmarkUrls** – 탐색 메뉴에 북마크된 URL입니다.
- **queryHistory.homeTab** – Explore 쿼리 기록의 기본 탭입니다. `query`, `starred`, 또는 빈 문자열입니다.
- **homeURL** – 읽기 전용입니다. Grafana 구성의 `home_page` 설정에 있는 홈 URL입니다. API로 설정할 수 없습니다.

## 병합된 환경설정 조회하기

`GET /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/merged`

사용자, 팀, 조직 환경설정을 구성된 기본값과 결합한 뒤 자신에게 적용되는 환경설정을 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**: 없음. 응답에는 자신에게 적용되는 환경설정만 포함됩니다.

### 요청 예제

다음 예제는 병합된 환경설정을 조회하는 요청을 보여 줍니다.

```http
GET /apis/preferences.grafana.app/v1/namespaces/default/preferences/merged HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Preferences",
  "apiVersion": "preferences.grafana.app/v1",
  "metadata": {
    "resourceVersion": "1762327800000",
    "creationTimestamp": "2026-11-05T07:30:00Z",
    "annotations": {
      "preferences.grafana.app/source": "user-a1b2c3d4,namespace"
    }
  },
  "spec": {
    "theme": "dark",
    "timezone": "utc",
    "weekStart": "monday",
    "language": "en-US",
    "homeDashboardUID": "jcIIG-07z"
  }
}
```

`preferences.grafana.app/source` 어노테이션은 결합된 환경설정 객체를 우선순위가 높은 것부터 낮은 것 순으로 나열합니다. 그중 하나라도 변경되면 `resourceVersion`이 바뀝니다.

## 환경설정 목록 조회하기

`GET /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences`

자신에게 적용되는 환경설정 객체를 반환합니다. 여기에는 사용자 환경설정, 처음 25개 팀의 환경설정, 조직 환경설정이 포함됩니다. 존재하지 않는 객체는 포함되지 않습니다. 서비스 계정은 조직 환경설정만 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`fieldSelector`**(선택): 단일 환경설정 객체를 가져오려면 `metadata.name=<NAME>`을 사용합니다. 다른 필드 선택자는 지원되지 않습니다.

이 API는 `continue`를 사용한 페이지 매김이나 `labelSelector`를 사용한 필터링을 지원하지 않습니다.

**필요한 권한**: 없음. 응답에는 읽을 수 있는 환경설정만 포함됩니다.

### 요청 예제

다음 예제는 환경설정 목록을 조회하는 요청을 보여 줍니다.

```http
GET /apis/preferences.grafana.app/v1/namespaces/default/preferences HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "PreferencesList",
  "apiVersion": "preferences.grafana.app/v1",
  "metadata": {},
  "items": [
    {
      "kind": "Preferences",
      "apiVersion": "preferences.grafana.app/v1",
      "metadata": {
        "name": "user-a1b2c3d4",
        "namespace": "default",
        "resourceVersion": "1762327800000",
        "creationTimestamp": "2026-11-05T07:30:00Z"
      },
      "spec": {
        "theme": "dark",
        "homeDashboardUID": "jcIIG-07z"
      }
    },
    {
      "kind": "Preferences",
      "apiVersion": "preferences.grafana.app/v1",
      "metadata": {
        "name": "namespace",
        "namespace": "default",
        "resourceVersion": "1762320000000",
        "creationTimestamp": "2026-11-05T05:20:00Z"
      },
      "spec": {
        "timezone": "utc",
        "weekStart": "monday"
      }
    }
  ]
}
```

## 환경설정 조회하기

`GET /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/{name}`

주어진 이름을 가진 환경설정 객체를 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: `user-{user_uid}`, `team-{team_uid}`, 또는 `namespace`입니다.

**필요한 권한**: 소유자에 대한 읽기 권한. [요구 사항](#requirements)을 참고하세요.

### 요청 예제

다음 예제는 환경설정을 조회하는 요청을 보여 줍니다.

```http
GET /apis/preferences.grafana.app/v1/namespaces/default/preferences/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Preferences",
  "apiVersion": "preferences.grafana.app/v1",
  "metadata": {
    "name": "user-a1b2c3d4",
    "namespace": "default",
    "resourceVersion": "1762327800000",
    "creationTimestamp": "2026-11-05T07:30:00Z"
  },
  "spec": {
    "theme": "dark",
    "homeDashboardUID": "jcIIG-07z"
  }
}
```

## 환경설정 생성하기

`POST /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences`

사용자, 팀 또는 조직의 환경설정을 생성합니다. 객체가 아직 없으면 생성해 주는 [환경설정 업데이트하기](#update-preferences)를 사용할 수도 있습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**: 명시적 권한이 있는 접근 정책 토큰만 `POST`로 환경설정을 생성할 수 있습니다. 사용자와 서비스 계정의 요청은 `403`을 반환합니다. 대신 [환경설정 업데이트하기](#update-preferences) 또는 [환경설정 패치하기](#patch-preferences)를 사용하세요.

### 요청 예제

다음 예제는 환경설정을 생성하는 요청을 보여 줍니다.

```http
POST /apis/preferences.grafana.app/v1/namespaces/default/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "team-ef5gh6ij"
  },
  "spec": {
    "theme": "light",
    "homeDashboardUID": "jcIIG-07z"
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – 필수. `user-{user_uid}`, `team-{team_uid}`, 또는 `namespace`입니다.
- **spec** – 환경설정입니다. 자세한 내용은 [환경설정 필드](#preferences-fields)를 참고하세요.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201
Content-Type: application/json

{
  "kind": "Preferences",
  "apiVersion": "preferences.grafana.app/v1",
  "metadata": {
    "name": "team-ef5gh6ij",
    "namespace": "default",
    "resourceVersion": "1762328000000",
    "creationTimestamp": "2026-11-05T07:33:20Z"
  },
  "spec": {
    "theme": "light",
    "homeDashboardUID": "jcIIG-07z"
  }
}
```

## 환경설정 업데이트하기

`PUT /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/{name}`

주어진 이름을 가진 환경설정을 교체합니다. 소유자의 환경설정이 아직 없으면 Grafana가 생성합니다. 생략한 필드는 지워지므로 다음 수준으로 대체됩니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: `user-{user_uid}`, `team-{team_uid}`, 또는 `namespace`입니다.

**필요한 권한**: 소유자에 대한 쓰기 권한. [요구 사항](#requirements)을 참고하세요.

### 요청 예제

다음 예제는 환경설정을 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/preferences.grafana.app/v1/namespaces/default/preferences/namespace HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "namespace"
  },
  "spec": {
    "theme": "",
    "timezone": "utc",
    "weekStart": "monday",
    "homeDashboardUID": "jcIIG-07z"
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – 필수. 경로의 `name`과 일치해야 합니다.
- **metadata.resourceVersion** – 선택. 업데이트하려는 리소스 버전입니다. 읽은 이후 환경설정이 변경되었다면 요청은 `409`로 실패합니다.
- **spec** – 전체 환경설정입니다. 자세한 내용은 [환경설정 필드](#preferences-fields)를 참고하세요.

응답에는 업데이트된 환경설정이 포함됩니다.

### 응답 예제

응답에는 업데이트된 환경설정이 포함됩니다. 예제는 [환경설정 조회하기](#get-preferences)의 응답을 참고하세요.

## 환경설정 패치하기

`PATCH /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/{name}`

다른 환경설정을 변경하지 않고 하나 이상의 환경설정을 업데이트합니다. 소유자의 환경설정이 아직 없으면 Grafana가 생성합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: `user-{user_uid}`, `team-{team_uid}`, 또는 `namespace`입니다.

**필요한 권한**: 소유자에 대한 쓰기 권한. [요구 사항](#requirements)을 참고하세요.

### 요청 예제

다음 예제는 환경설정을 패치하는 요청을 보여 줍니다.

```http
PATCH /apis/preferences.grafana.app/v1/namespaces/default/preferences/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Content-Type: application/merge-patch+json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "spec": {
    "theme": "dark"
  }
}
```

### 응답 예제

응답에는 업데이트된 환경설정이 포함됩니다. 예제는 [환경설정 조회하기](#get-preferences)의 응답을 참고하세요.

## 환경설정 삭제하기

`DELETE /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/{name}`

주어진 이름을 가진 환경설정을 삭제합니다. 그 후에는 모든 필드가 다음 수준으로 대체됩니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: `user-{user_uid}`, `team-{team_uid}`, 또는 `namespace`입니다.

**필요한 권한**: 소유자에 대한 쓰기 권한. [요구 사항](#requirements)을 참고하세요.

### 요청 예제

다음 예제는 환경설정을 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/preferences.grafana.app/v1/namespaces/default/preferences/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

응답에는 삭제를 확인하는 `Status` 객체가 포함됩니다.

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `200` | 성공. | [병합된 환경설정 조회하기](#get-merged-preferences), [목록 조회](#list-preferences), [환경설정 조회하기](#get-preferences), [업데이트](#update-preferences), [패치](#patch-preferences), [삭제](#delete-preferences) |
| `201` | 생성됨. | [생성](#create-preferences), [업데이트](#update-preferences), [패치](#patch-preferences) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [생성](#create-preferences), [업데이트](#update-preferences), [패치](#patch-preferences) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | [병합된 환경설정 조회하기](#get-merged-preferences), [목록 조회](#list-preferences), [환경설정 조회하기](#get-preferences), [업데이트](#update-preferences), [패치](#patch-preferences), [삭제](#delete-preferences) |
| `403` | 접근 거부됨. 경로에 `{name}`이 포함되지 않으므로 사용자와 서비스 계정의 요청은 `POST`로 환경설정을 생성할 수 없습니다. 대신 [환경설정 업데이트하기](#update-preferences) 또는 [환경설정 패치하기](#patch-preferences)를 사용하세요. | [생성](#create-preferences) |
| `404` | 이 소유자에 대해 저장된 환경설정이 없음. | [환경설정 조회하기](#get-preferences), [삭제](#delete-preferences) |
| `409` | 충돌(이 소유자의 환경설정이 이미 존재함). | [생성](#create-preferences) |
| `409` | 충돌(읽은 이후 환경설정이 변경됨). | [업데이트](#update-preferences), [패치](#patch-preferences) |
| `422` | 유효하지 않은 환경설정. 예를 들어 알 수 없는 테마나 시간대, 또는 `homeURL` 값입니다. | [생성](#create-preferences), [업데이트](#update-preferences), [패치](#patch-preferences) |

## 레거시 환경설정 API에서 마이그레이션하기

레거시 API에는 현재 사용자, 현재 조직, 팀을 위한 별도의 엔드포인트가 있습니다. 새 API는 하나의 리소스를 사용하며, 이름으로 소유자를 선택합니다.

| 레거시 엔드포인트 | 새 엔드포인트 |
| ------------------------------------ | ------------------------------------------------------------------------------------------- |
| `GET /api/user/preferences` | `GET /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/user-{user_uid}` |
| `PUT /api/user/preferences` | `PUT /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/user-{user_uid}` |
| `PATCH /api/user/preferences` | `PATCH /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/user-{user_uid}` |
| `GET /api/org/preferences` | `GET /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/namespace` |
| `PUT /api/org/preferences` | `PUT /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/namespace` |
| `PATCH /api/org/preferences` | `PATCH /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/namespace` |
| `GET /api/teams/:teamId/preferences` | `GET /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/team-{team_uid}` |
| `PUT /api/teams/:teamId/preferences` | `PUT /apis/preferences.grafana.app/v1/namespaces/{namespace}/preferences/team-{team_uid}` |

마이그레이션할 때 다음 차이점을 고려하세요.

- **팀 환경설정:** 레거시 [팀 환경설정 엔드포인트](api-legacy/team.md)는 숫자로 된 팀 ID를 사용합니다. 새 API는 팀 UID를 사용합니다.
- **홈 대시보드:** `homeDashboardId`는 사용할 수 없습니다. `homeDashboardUID`를 사용하세요.
- **유효 환경설정:** 레거시 API에는 [병합된 환경설정 조회하기](#get-merged-preferences)에 대응하는 기능이 없습니다.
- **응답:** 업데이트는 `{"message":"Preferences updated"}` 메시지 대신 저장된 환경설정 객체를 반환합니다.
