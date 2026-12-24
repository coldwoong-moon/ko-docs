<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/folder_dashboard_search/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 폴더/대시보드 검색 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 폴더와 대시보드 검색하기

`GET /api/search/`

> 참고: [역할 기반 접근 제어](../../../../administration/roles-and-permissions/access-control/index.md)를 사용하는 경우 검색 결과에는 접근 권한이 있는 대시보드와 폴더만 포함됩니다.

쿼리 매개변수:

- **query** – 검색 쿼리
- **tag** – 검색할 태그 목록
- **type** – 검색할 유형. `dash-folder` 또는 `dash-db`
- **dashboardIds** – 검색할 대시보드 ID 목록
- **dashboardUID** - 검색할 대시보드 UID 목록. Grafana v9.1부터 사용 중단되었으므로 대신 dashboardUIDs를 사용하세요.
- **dashboardUIDs** – 검색할 대시보드 UID 목록
- **folderUIDs** – 검색 범위로 지정할 폴더 UID 목록
- **starred** – 별표 표시한 대시보드만 반환할지를 나타내는 플래그
- **limit** – 반환되는 결과 수를 제한합니다(최댓값은 5000, 기본값은 1000). 잘못된 값(예: 문자열이나 특수 문자)을 제공하면 매개변수는 기본값 1000이 됩니다.
- **page** – limit을 넘는 결과에 접근하려면 이 매개변수를 사용합니다. 번호는 1부터 시작합니다. limit 매개변수가 페이지 크기 역할을 합니다.

**루트 수준의 폴더와 대시보드를 가져오는 요청 예**:

```http
GET /api/search?query=&starred=false HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**루트 수준의 폴더와 대시보드를 가져오는 응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id": 163,
    "uid": "000000163",
    "orgId": 1,
    "title": "Folder",
    "url": "/dashboards/f/000000163/folder",
    "type": "dash-folder",
    "tags": [],
    "isStarred": false,
    "uri":"db/folder" // deprecated in Grafana v5.0
  },
  {
    "id":1,
    "uid": "cIBgcSjkk",
    "orgId": 1,
    "title":"Production Overview",
    "url": "/d/cIBgcSjkk/production-overview",
    "type":"dash-db",
    "tags":[prod],
    "isStarred":true,
    "uri":"db/production-overview" // deprecated in Grafana v5.0
  }
]
```

**대시보드를 검색하는 요청 예**:

```http
GET /api/search?query=Production%20Overview&starred=true&tag=prod HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**대시보드를 검색하는 응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id":1,
    "uid": "cIBgcSjkk",
    "orgId": 1,
    "title":"Production Overview",
    "url": "/d/cIBgcSjkk/production-overview",
    "type":"dash-db",
    "tags":[prod],
    "isStarred":true,
    "folderId": 2,
    "folderUid": "000000163",
    "folderTitle": "Folder",
    "folderUrl": "/dashboards/f/000000163/folder",
    "uri":"db/production-overview" // deprecated in Grafana v5.0
  }
]
```
