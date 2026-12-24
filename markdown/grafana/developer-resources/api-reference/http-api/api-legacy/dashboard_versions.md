<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/dashboard_versions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 버전

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

!!! note

    이 HTTP API는 사용 중단되었습니다. 대신 [리소스 이력 HTTP API](../resource-history.md)를 사용하세요. 대시보드의 버전을 나열하려면 [리소스 이력 목록 조회하기](../resource-history.md#list-resource-history)를 참고하세요. 특정 버전을 가져오려면 [특정 버전 조회하기](../resource-history.md#retrieve-a-specific-version)를 참고하세요. 레거시 엔드포인트와 필드가 새 엔드포인트와 필드에 어떻게 대응되는지 알아보려면 [레거시 대시보드 버전 API에서 마이그레이션하기](../resource-history.md#migrate-from-the-legacy-dashboard-versions-api)를 참고하세요.

## 대시보드 UID로 모든 대시보드 버전 조회하기

쿼리 매개변수는 다음과 같습니다.

- **limit** - 반환할 최대 결과 수입니다. 설정하지 않거나 유효하지 않은 값을 전달하면 기본값은 1000입니다.
- **start** - 쿼리를 반환할 때 시작할 버전입니다.

`GET /api/dashboards/uid/:uid/versions`

주어진 `uid`를 가진 대시보드의 기존 대시보드 버전을 모두 가져옵니다.

**모든 대시보드 버전을 가져오는 요청 예제**:

```http
GET /api/dashboards/uid/QA7wKklGz/versions?limit=2?start=0 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 428

{
  "continueToken": "",
  "versions": [
    {
      "id": 2,
      "dashboardId": 1,
      "uid": "QA7wKklGz",
      "parentVersion": 1,
      "restoredFrom": 0,
      "version": 2,
      "created": "2017-06-08T17:24:33-04:00",
      "createdBy": "admin",
      "message": "Updated panel title"
    },
    {
      "id": 1,
      "dashboardId": 1,
      "uid": "QA7wKklGz",
      "parentVersion": 0,
      "restoredFrom": 0,
      "version": 1,
      "created": "2017-06-08T17:23:33-04:00",
      "createdBy": "admin",
      "message": "Initial save"
    }
  ]
}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 오류
- **401** - 인증되지 않음
- **404** - 대시보드 버전을 찾을 수 없음

## 대시보드 UID로 대시보드 버전 조회하기

`GET /api/dashboards/uid/:uid/versions/:version`

주어진 UID를 가진 대시보드에서 주어진 버전의 대시보드 버전을 가져옵니다.

**대시보드 버전을 가져오는 요청 예제**:

```http
GET /api/dashboards/uid/QA7wKklGz/versions/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 1300

{
  "id": 1,
  "dashboardId": 1,
  "uid": "QA7wKklGz",
  "parentVersion": 0,
  "restoredFrom": 0,
  "version": 1,
  "created": "2017-04-26T17:18:38-04:00",
  "message": "Initial save",
  "data": {
    "annotations": {
      "list": [

      ]
    },
    "editable": true,
    "gnetId": null,
    "graphTooltip": 0,
    "id": 1,
    "links": [

    ],
    "rows": [
      {
        "collapse": false,
        "height": "250px",
        "panels": [

        ],
        "repeat": null,
        "repeatIteration": null,
        "repeatRowId": null,
        "showTitle": false,
        "title": "Dashboard Row",
        "titleSize": "h6"
      }
    ],
    "schemaVersion": 14,
      "tags": [

    ],
    "templating": {
      "list": [

      ]
    },
    "time": {
      "from": "now-6h",
      "to": "now"
    },
    "timepicker": {},
    "timezone": "browser",
    "title": "test",
    "version": 1
  },
  "createdBy": "admin"
}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **404** - 대시보드 버전을 찾을 수 없음
