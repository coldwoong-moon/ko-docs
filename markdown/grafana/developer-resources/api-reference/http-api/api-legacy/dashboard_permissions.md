<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/dashboard_permissions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 권한 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

이 API를 사용하여 대시보드의 권한을 업데이트하거나 가져올 수 있습니다.

`dashboardId=-1`인 권한은 Viewer 및 Editor 역할을 가진 사용자의 기본 권한입니다. 권한은 사용자, 팀 또는 역할(Viewer 또는 Editor)에 설정할 수 있습니다. Admin에는 권한을 설정할 수 없으며, Admin은 항상 모든 것에 접근할 수 있습니다.

permission 필드의 권한 수준은 다음과 같습니다.

- 1 = 보기(View)
- 2 = 편집(Edit)
- 4 = 관리(Admin)

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 대시보드의 권한 가져오기

`GET /api/dashboards/uid/:uid/permissions`

지정한 `uid`를 가진 대시보드의 기존 권한을 모두 가져옵니다.

**필요한 권한**

설명은 [소개](#dashboard-permission-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `dashboards.permissions:read` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**요청 예**:

```http
GET /api/dashboards/uid/dHEquNzGz/permissions HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 551

[
  {
    "id": 1,
    "dashboardId": -1,
    "created": "2017-06-20T02:00:00+02:00",
    "updated": "2017-06-20T02:00:00+02:00",
    "userId": 0,
    "userLogin": "",
    "userEmail": "",
    "teamId": 0,
    "team": "",
    "role": "Viewer",
    "permission": 1,
    "permissionName": "View",
    "uid": "dHEquNzGz",
    "title": "",
    "slug": "",
    "isFolder": false,
    "url": ""
  },
  {
    "id": 2,
    "dashboardId": -1,
    "created": "2017-06-20T02:00:00+02:00",
    "updated": "2017-06-20T02:00:00+02:00",
    "userId": 0,
    "userLogin": "",
    "userEmail": "",
    "teamId": 0,
    "team": "",
    "role": "Editor",
    "permission": 2,
    "permissionName": "Edit",
    "uid": "dHEquNzGz",
    "title": "",
    "slug": "",
    "isFolder": false,
    "url": ""
  }
]
```

상태 코드:

- **200** - 정상
- **401** - 인증되지 않음
- **403** - 접근 거부됨
- **404** - 대시보드를 찾을 수 없음

## 대시보드의 권한 업데이트하기

`POST /api/dashboards/uid/:uid/permissions`

대시보드의 권한을 업데이트합니다. 이 작업은 요청에 포함되지 않은 기존 권한을 제거합니다.

**필요한 권한**

설명은 [소개](#dashboard-permission-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `dashboards.permissions:write` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

**요청 예**:

```http
POST /api/dashboards/uid/dHEquNzGz/permissions
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "items": [
    {
      "role": "Viewer",
      "permission": 1
    },
    {
      "role": "Editor",
      "permission": 2
    },
    {
      "teamId": 1,
      "permission": 1
    },
    {
      "userId": 11,
      "permission": 4
    }
  ]
}
```

JSON 본문 스키마:

- **items** - 추가하거나 업데이트할 권한 항목입니다. 목록에서 생략된 항목은 제거됩니다.

**응답 예**:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 35

{"message":"Dashboard permissions updated"}
```

상태 코드:

- **200** - 정상
- **401** - 인증되지 않음
- **403** - 접근 거부됨
- **404** - 대시보드를 찾을 수 없음
