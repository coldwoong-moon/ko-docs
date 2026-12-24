<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/preferences/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자 및 조직 환경설정 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

!!! note

    이 HTTP API는 사용 중단되었습니다. 대신 [환경설정 HTTP API](../preferences.md)를 사용하세요. 레거시 엔드포인트가 새 엔드포인트에 어떻게 대응되는지 알아보려면 [레거시 환경설정 API에서 마이그레이션하기](../preferences.md#migrate-from-the-legacy-preferences-api)를 참고하세요.

키는 다음과 같습니다.

- **theme** - `light`, `dark`, 또는 기본 테마를 뜻하는 빈 문자열 중 하나입니다.
- **homeDashboardId** - 사용 중단되었습니다. 대신 `homeDashboardUID`를 사용하세요.
- **homeDashboardUID** - 대시보드의 `:uid` 또는 예약된 값 `global-home`입니다. 이 예약된 값은 다음 수준에 설정된 대시보드 대신 인스턴스의 기본 홈(`home_page`, `default_home_dashboard_path`, 또는 Grafana 홈 페이지)을 표시합니다. 빈 문자열은 환경설정을 지워 다음 수준이 적용되게 합니다. `GET`은 `global-home`을 포함하여 저장된 값을 그대로 반환합니다. Grafana가 모든 수준에서 계산하여 결정한 홈에는 이 값이 포함되지 않습니다.
- **timezone** - 유효한 IANA 시간대 문자열(예: `America/New_York`, `Europe/London`), `utc`, `browser`, 또는 기본값을 뜻하는 빈 문자열입니다.

키를 생략하면 현재 값이 시스템 기본값으로 바뀝니다.

## 현재 사용자 환경설정 조회하기

`GET /api/user/preferences`

**요청 예제**:

```http
GET /api/user/preferences HTTP/1.1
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
    "homeDashboardId": 217,
    "homeDashboardUID": "jcIIG-07z",
    "timezone": "utc",
    "weekStart": "",
    "navbar": {
        "bookmarkUrls": null
    },
    "queryHistory": {
        "homeTab": ""
    }
}
```

## 현재 사용자 환경설정 업데이트하기

`PUT /api/user/preferences`

**요청 예제**:

```http
PUT /api/user/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "theme": "",
  "homeDashboardUID":"jcIIG-07z",
  "timezone":"utc"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: text/plain; charset=utf-8

{"message":"Preferences updated"}
```

## 현재 사용자 환경설정 패치하기

다른 환경설정을 수정하지 않고 하나 이상의 환경설정을 업데이트합니다.

`PATCH /api/user/preferences`

**요청 예제**:

```http
PATCH /api/user/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "theme": "dark"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: text/plain; charset=utf-8

{"message":"Preferences updated"}
```

## 현재 조직 환경설정 조회하기

`GET /api/org/preferences`

**요청 예제**:

```http
GET /api/org/preferences HTTP/1.1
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
    "timezone": "",
    "weekStart": "",
    "navbar": {
        "bookmarkUrls": null
    },
    "queryHistory": {
        "homeTab": ""
    }
}
```

## 현재 조직 환경설정 업데이트하기

`PUT /api/org/preferences`

**요청 예제**:

```http
PUT /api/org/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "theme": "",
  "homeDashboardUID":"jcIIG-07z",
  "timezone":"utc"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: text/plain; charset=utf-8

{"message":"Preferences updated"}
```

## 현재 조직 환경설정 패치하기

다른 환경설정을 수정하지 않고 하나 이상의 환경설정을 업데이트합니다.

`PATCH /api/org/preferences`

**요청 예제**:

```http
PATCH /api/org/preferences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "theme": "dark"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: text/plain; charset=utf-8

{"message":"Preferences updated"}
```
