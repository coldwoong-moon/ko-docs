<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/dashboard_public/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 공유 대시보드 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

!!! note

    이것은 레거시 API입니다. 대시보드를 만들고, 읽고, 업데이트하고, 삭제하려면 [대시보드 HTTP API](../dashboard.md)를 사용하세요. 이 API는 클래식 대시보드 JSON 모델(`v1`)과 대시보드 스키마 v2(`v2`)를 모두 지원합니다. 자세한 내용은 [API 버전](../dashboard.md#api-versions)을 참고하세요.

## 요구 사항

Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 공유 대시보드 만들기

`POST /api/dashboards/uid/:uid/public-dashboards/`

새 공유 대시보드를 만듭니다.

**필요한 권한**

설명은 [소개](#shared-dashboards-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------------- | -------------------------------- |
| `dashboards.public:write` | `dashboards:uid:<dashboard UID>` |

**새 공유 대시보드 요청 예**:

```http
POST /api/dashboards/uid/xCpsVuc4z/public-dashboards/ HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
    "uid": "cd56d9fd-f3d4-486d-afba-a21760e2acbe",
    "accessToken": "5c948bf96e6a4b13bd91975f9a2028b7",
    "timeSelectionEnabled": false,
    "isEnabled": true,
    "annotationsEnabled": false,
    "share": "public"
}
```

JSON 본문 스키마:

- **uid** – 선택 사항입니다. 공유 대시보드를 만들 때 사용하는 고유 식별자입니다. null이면 새 uid를 생성합니다.
- **accessToken** – 선택 사항입니다. 고유한 액세스 토큰입니다. null이면 새 액세스 토큰을 생성합니다.
- **timeSelectionEnabled** – 선택 사항입니다. 공유 대시보드에서 시간 선택기를 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.
- **isEnabled** – 선택 사항입니다. 공유 대시보드를 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.
- **annotationsEnabled** – 선택 사항입니다. 어노테이션을 표시하려면 `true`로 설정합니다. 기본값은 `false`입니다.
- **share** – 선택 사항입니다. 공유 모드를 설정합니다. 기본값은 `public`입니다.

**응답 예**:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 78

{
    "uid": "cd56d9fd-f3d4-486d-afba-a21760e2acbe",
    "dashboardUid": "xCpsVuc4z",
    "accessToken": "5c948bf96e6a4b13bd91975f9a2028b7",
    "createdBy": 1,
    "updatedBy": 1,
    "createdAt": "2023-09-05T15:48:21-03:00",
    "updatedAt": "2023-09-05T15:48:21-03:00",
    "timeSelectionEnabled": false,
    "isEnabled": false,
    "annotationsEnabled": false,
    "share": "public"
}
```

상태 코드:

- **200** – 생성됨
- **400** – 오류(예: 잘못된 JSON, 누락되거나 잘못된 필드, 대시보드가 이미 공유됨)
- **401** – 인증되지 않음
- **403** – 접근 거부됨
- **404** – 대시보드를 찾을 수 없음

오류 응답 본문에는 다음 프로퍼티가 있습니다.

```http
HTTP/1.1 400 Bad request
Content-Type: application/json; charset=UTF-8
Content-Length: 107

{
    "statusCode": 400,
    "messageId": "publicdashboards.dashboardIsPublic",
    "message": "Dashboard is already public"
}
```

## 공유 대시보드 업데이트하기

`PATCH /api/dashboards/uid/:uid/public-dashboards/:publicDashboardUid`

지정한 고유 식별자(uid)의 공유 대시보드를 업데이트합니다.

**필요한 권한**

설명은 [소개](#shared-dashboard-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------------- | -------------------------------- |
| `dashboards.public:write` | `dashboards:uid:<dashboard UID>` |

**공유 대시보드를 업데이트하는 요청 예**:

```http
PATCH /api/dashboards/uid/xCpsVuc4z/public-dashboards/cd56d9fd-f3d4-486d-afba-a21760e2acbe HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
    "timeSelectionEnabled": false,
    "isEnabled": true,
    "annotationsEnabled": false,
    "share": "public"
}
```

JSON 본문 스키마:

- **timeSelectionEnabled** – 선택 사항입니다. 공유 대시보드에서 시간 선택기를 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.
- **isEnabled** – 선택 사항입니다. 공유 대시보드를 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.
- **annotationsEnabled** – 선택 사항입니다. 어노테이션을 표시하려면 `true`로 설정합니다. 기본값은 `false`입니다.
- **share** – 선택 사항입니다. 공유 모드를 설정합니다. 기본값은 `public`입니다.

**응답 예**:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 78

{
    "uid": "cd56d9fd-f3d4-486d-afba-a21760e2acbe",
    "dashboardUid": "xCpsVuc4z",
    "accessToken": "5c948bf96e6a4b13bd91975f9a2028b7",
    "createdBy": 1,
    "updatedBy": 1,
    "createdAt": "2023-09-05T15:48:21-03:00",
    "updatedAt": "2023-09-05T15:48:21-03:00",
    "timeSelectionEnabled": false,
    "isEnabled": false,
    "annotationsEnabled": false,
    "share": "public"
}
```

상태 코드:

- **200** – 업데이트됨
- **400** – 오류(예: 잘못된 JSON, 누락되거나 잘못된 필드)
- **401** – 인증되지 않음
- **403** – 접근 거부됨
- **404** – 대시보드를 찾을 수 없음

오류 응답 본문에는 다음 프로퍼티가 있습니다.

```http
HTTP/1.1 400 Bad request
Content-Type: application/json; charset=UTF-8
Content-Length: 107

{
    "statusCode": 400,
    "messageId": "publicdashboards.dashboardIsPublic",
    "message": "Dashboard is already public"
}
```

## 대시보드 uid로 공유 대시보드 가져오기

`GET /api/dashboards/uid/:uid/public-dashboards/`

지정한 대시보드 고유 식별자(uid)의 공유 대시보드를 반환합니다.

**필요한 권한**

설명은 [소개](#shared-dashboard-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ----------------- | -------------------------------- |
| `dashboards:read` | `dashboards:uid:<dashboard UID>` |

**요청 예**:

```http
GET /api/dashboards/uid/xCpsVuc4z/public-dashboards/ HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "uid": "e71950f3-e7dd-4d1e-aa8a-a857bc5e7d64",
    "dashboardUid": "xCpsVuc4z",
    "accessToken": "dab10f3a4fbb4342a602b03079c7ed64",
    "createdBy": 1,
    "updatedBy": 1,
    "createdAt": "2023-09-05T15:48:21-03:00",
    "updatedAt": "2023-09-05T15:48:21-03:00",
    "timeSelectionEnabled": false,
    "isEnabled": false,
    "annotationsEnabled": false,
    "share": "public"
}
```

상태 코드:

- **200** – 찾음
- **401** – 인증되지 않음
- **403** – 접근 거부됨
- **404** – 대시보드를 찾을 수 없음

## 대시보드 uid와 공유 대시보드 uid로 공유 대시보드 삭제하기

`DELETE /api/dashboards/uid/:uid/public-dashboards/:publicDashboardUid`

지정한 고유 식별자(uid)의 공유 대시보드를 삭제합니다.

**필요한 권한**

설명은 [소개](#shared-dashboard-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------------- | -------------------------------- |
| `dashboards.public:write` | `dashboards:uid:<dashboard UID>` |

**요청 예**:

```http
DELETE /api/dashboards/uid/xCpsVuc4z/public-dashboards/cd56d9fd-f3d4-486d-afba-a21760e2acbe HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

상태 코드:

- **200** – 삭제됨
- **401** – 인증되지 않음
- **403** – 접근 거부됨

## 페이지를 나누어 모든 공유 대시보드 목록 가져오기

`GET /api/dashboards/public-dashboards`

**필요한 권한**

설명은 [소개](#shared-dashboard-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ----------------- | -------------------------------- |
| `dashboards:read` | `dashboards:uid:<dashboard UID>` |

**요청 예**:

```http
GET /api/dashboards/public-dashboards?perpage=2&page=3 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "publicDashboards": [
        {
            "uid": "e9f29a3c-fcc3-4fc5-a690-ae39c97d24ba",
            "accessToken": "6c13ec1997ba48c5af8c9c5079049692",
            "title": "Datasource Shared Queries",
            "dashboardUid": "d2f21d0a-76c7-47ec-b5f3-9dda16e5a996",
            "isEnabled": true
        },
        {
            "uid": "a174f604-6fe7-47de-97b4-48b7e401b540",
            "accessToken": "d1fcff345c0f45e8a78c096c9696034a",
            "title": "Datasource with template variables",
            "dashboardUid": "51DiOw0Vz",
            "isEnabled": true
        }
    ],
    "totalCount": 30,
    "page": 3,
    "perPage": 2
}
```
