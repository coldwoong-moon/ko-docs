<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 어노테이션 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

!!! note

    새 [어노테이션 HTTP API](../annotations.md)는 Grafana Cloud에 점진적으로 출시되고 있으며, 자체 관리형 Grafana에서는 활성화하면 사용할 수 있습니다. 새 API에 대한 자세한 내용과 마이그레이션 방법은 [레거시 어노테이션 API에서 마이그레이션하기](../annotations.md#migrate-from-the-legacy-annotations-api)를 참고하세요.

어노테이션은 Grafana 데이터베이스(SQLite, MySQL 또는 Postgres)에 저장됩니다. 어노테이션은 어노테이션 데이터 소스를 설정하여 어느 대시보드에나 표시할 수 있는 조직 어노테이션일 수 있으며, 이는 태그로 필터링됩니다. 또는 대시보드의 패널에 연결될 수 있으며, 이 경우 해당 패널에만 표시됩니다.

## 요구 사항

Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 어노테이션 찾기

`GET /api/annotations?from=1506676478816&to=1507281278816&tags=tag1&tags=tag2&limit=100`

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `annotations:read` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**요청 예**:

```http
GET /api/annotations?from=1506676478816&to=1507281278816&tags=tag1&tags=tag2&limit=100 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

쿼리 매개변수:

- `from`: 밀리초 단위의 에포크 일시. 선택 사항입니다.
- `to`: 밀리초 단위의 에포크 일시. 선택 사항입니다.
- `limit`: 숫자. 선택 사항이며 기본값은 100입니다. 반환되는 결과의 최대 한도입니다.
- `alertUID`: 문자열. 선택 사항입니다. 지정한 경보 규칙의 어노테이션을 UID로 찾습니다.
- `alertId`: 제거되었습니다. 대신 `alertUID`를 사용하세요. 이 매개변수를 보내면 무시됩니다.
- `dashboardId`: 사용 중단되었습니다. 대신 dashboardUID를 사용하세요.
- `dashboardUID`: 문자열. 선택 사항입니다. 특정 대시보드로 범위가 지정된 어노테이션을 찾습니다. dashboardUID가 있으면 dashboardId는 무시됩니다.
- `panelId`: 숫자. 선택 사항입니다. 특정 패널로 범위가 지정된 어노테이션을 찾습니다.
- `userId`: 숫자. 선택 사항입니다. 특정 사용자가 만든 어노테이션을 찾습니다.
- `type`: 문자열. 선택 사항입니다. `alert`|`annotation` 경보 또는 사용자가 만든 어노테이션을 반환합니다.
- `tags`: 문자열. 선택 사항입니다. 조직 어노테이션을 필터링하는 데 사용합니다. 조직 어노테이션은 대시보드나 패널에 특별히 연결되지 않은, 어노테이션 데이터 소스의 어노테이션입니다. 여러 태그로 "AND" 필터링을 하려면 tags 매개변수를 여러 번 지정하세요. 예: `tags=tag1&tags=tag2`.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json
[
    {
        "id": 1124,
        "dashboardUID": "uGlb_lG7z",
        "panelId": 2,
        "userId": 1,
        "userName": "",
        "time": 1507266395000,
        "timeEnd": 1507266395000,
        "text": "test",
        "tags": [
            "tag1",
            "tag2"
        ],
        "data": {}
    },
    {
        "id": 1123,
        "dashboardUID": "jcIIG-07z",
        "panelId": 2,
        "userId": 1,
        "userName": "",
        "time": 1507265111000,
        "text": "test",
        "tags": [
            "tag1",
            "tag2"
        ],
        "data": {}
    }
]
```

!!! note

    경보 필드인 `alertUID`, `alertId`, `alertName`, `newState`, `prevState`는 어노테이션이 경보에 연결되지 않은 경우 생략됩니다. `alertUID`는 경보 규칙을 식별합니다. `alertId`는 사용 중단되었습니다. 대신 `alertUID`를 사용하세요. 두 필드가 모두 없는 어노테이션은 경보 어노테이션이 아닙니다.

> Grafana v6.4부터 영역 어노테이션은 이제 timeEnd 프로퍼티가 포함된 하나의 엔터티로 반환됩니다.

## 어노테이션 만들기

Grafana 데이터베이스에 어노테이션을 만듭니다. `dashboardUid`와 `panelId` 필드는 선택 사항입니다.
이 필드를 지정하지 않으면 조직 어노테이션이 생성되며, Grafana 어노테이션 데이터 소스를 추가한 모든 대시보드에서
쿼리할 수 있습니다. 영역 어노테이션을 만들 때는 timeEnd 프로퍼티를 포함하세요.

`time`과 `timeEnd`의 형식은 밀리초 단위의 에포크 숫자여야 합니다.

`POST /api/annotations`

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `annotations:create` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**필수 JSON 본문 필드**

- `text`: 어노테이션의 설명입니다.

**요청 예**:

```http
POST /api/annotations HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "dashboardUID":"jcIIG-07z",
  "time":1507037197339,
  "timeEnd":1507180805056,
  "tags":["tag1","tag2"],
  "text":"Annotation Description"
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message":"Annotation added",
    "id": 1,
}
```

> 이 HTTP 요청의 응답은 v6.4 이전 버전에서 조금 다릅니다. 이전 버전에서는 영역을 만들 때 endId도
> 함께 받습니다. 하지만 6.4에서는 영역이 time과 timeEnd 프로퍼티가 있는
> 단일 이벤트로 표현됩니다.

## Graphite 형식으로 어노테이션 만들기

Graphite와 호환되는 이벤트 형식을 사용하여 어노테이션을 만듭니다. `when`과 `data` 필드는 선택 사항입니다. `when`을 지정하지 않으면 현재 시각이 어노테이션의 타임스탬프로 사용됩니다. `tags` 필드는 Graphite `0.10.0` 이전
형식(여러 태그를 공백으로 구분한 문자열)일 수도 있습니다.

`POST /api/annotations/graphite`

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | ------------------------------- |
| `annotations:create` | `annotations:type:organization` |

**요청 예**:

```http
POST /api/annotations/graphite HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "what": "Event - deploy",
  "tags": ["deploy", "production"],
  "when": 1467844481,
  "data": "deploy of main branch happened at Wed Jul 6 22:34:41 UTC 2016"
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message":"Graphite annotation added",
    "id": 1
}
```

## 어노테이션 업데이트하기

`PUT /api/annotations/:id`

지정한 id와 일치하는 어노테이션의 모든 프로퍼티를 업데이트합니다. 특정 프로퍼티만 업데이트하려면 [어노테이션 패치하기](#patch-annotation) 작업을 사용하는 것을 고려하세요.

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `annotations:write` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**요청 예**:

```http
PUT /api/annotations/1141 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
Content-Type: application/json

{
  "time":1507037197339,
  "timeEnd":1507180805056,
  "text":"Annotation Description",
  "tags":["tag3","tag4","tag5"]
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message":"Annotation updated"
}
```

## 어노테이션 패치하기

`PATCH /api/annotations/:id`

지정한 id와 일치하는 어노테이션의 프로퍼티를 하나 이상 업데이트합니다.

이 작업은 현재 `text`, `tags`, `time`, `timeEnd` 프로퍼티의 업데이트를 지원합니다.

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `annotations:write` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**요청 예**:

```http
PATCH /api/annotations/1145 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
Content-Type: application/json

{
  "text":"New Annotation Description",
  "tags":["tag6","tag7","tag8"]
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message":"Annotation patched"
}
```

## ID로 어노테이션 삭제하기

`DELETE /api/annotations/:id`

지정한 id와 일치하는 어노테이션을 삭제합니다.

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `annotations:delete` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**요청 예**:

```http
DELETE /api/annotations/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message":"Annotation deleted"
}
```

## 어노테이션 태그 찾기

`GET /api/annotations/tags`

어노테이션에서 만들어진 모든 이벤트 태그를 찾습니다. 태그는 조직 전체에 적용되므로 목록과 개수에는 조직의 모든 어노테이션이 포함됩니다.

**필요한 권한**

설명은 [소개](#annotations-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------ | ----- |
| `annotations:read` | N/A |

**요청 예**:

```http
GET /api/annotations/tags?tag=out HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

쿼리 매개변수:

- `tag`: 선택 사항입니다. 태그를 필터링하는 데 사용할 수 있는 문자열입니다.
- `limit`: 선택 사항입니다. 숫자이며 기본값은 100입니다. 반환되는 결과의 최대 한도입니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "result": {
        "tags": [
            {
                "tag": "outage",
                "count": 1
            }
        ]
    }
}
```
