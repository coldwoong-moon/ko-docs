<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/snapshot/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 스냅샷 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 새 스냅샷 생성하기

`POST /api/snapshots`

**요청 예제**:

```http
    POST /api/snapshots HTTP/1.1
    Accept: application/json
    Content-Type: application/json
    Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

    {
      "dashboard": {
        "editable":false,
        "nav":[
        {
          "enable":false,
        "type":"timepicker"
        }
        ],
        "rows": [
          {

          }
        ],
        "style":"dark",
        "tags":[],
        "templating":{
          "list":[
          ]
        },
        "time":{
        },
        "timezone":"browser",
        "title":"Home",
        "version":5
        },
      "expires": 3600
    }
```

JSON 본문 스키마는 다음과 같습니다.

- **dashboard** – 필수. 전체 대시보드 모델입니다.
- **name** – 선택. 스냅샷 이름입니다.
- **expires** - 선택. 스냅샷이 만료되기까지의 시간(초)입니다. 3600은 1시간, 86400은 1일입니다. 기본값은 만료되지 않는 것입니다.
- **external** - 선택. 스냅샷을 로컬이 아니라 외부 서버에 저장합니다. 기본값은 `false`입니다.
- **key** - 선택. 고유 키를 정의합니다. **external**이 `true`이면 필수입니다.
- **deleteKey** - 선택. 스냅샷을 삭제하는 데 사용하는 고유 키입니다. 생성자만 스냅샷을 삭제할 수 있도록 **key**와는 다릅니다. **external**이 `true`이면 필수입니다.

!!! note

    API를 사용하여 스냅샷을 생성할 때는 스냅샷 데이터를 포함한 전체 대시보드 페이로드를 제공해야 합니다. 이 엔드포인트는 Grafana UI를 위해 설계되었습니다.

**응답 예제**:

```http
    HTTP/1.1 200
    Content-Type: application/json
    {
      "deleteKey":"XXXXXXX",
      "deleteUrl":"myurl/api/snapshots-delete/XXXXXXX",
      "key":"YYYYYYY",
      "url":"myurl/dashboard/snapshot/YYYYYYY",
      "id": 1
    }
```

키는 다음과 같습니다.

- **deleteKey** – 스냅샷을 삭제하기 위해 생성된 키
- **key** – 대시보드를 공유하기 위해 생성된 키

## 스냅샷 목록 조회하기

`GET /api/dashboard/snapshots`

쿼리 매개변수는 다음과 같습니다.

- **query** – 검색 쿼리입니다.
- **limit** – 반환되는 결과 수를 제한합니다. 설정하지 않거나 유효하지 않은 값을 제공하면 기본값은 1000입니다.

**요청 예제**:

```http
GET /api/dashboard/snapshots HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id":8,
    "name":"Home",
    "key":"YYYYYYY",
    "orgId":1,
    "userId":1,
    "external":false,
    "externalUrl":"",
    "expires":"2200-13-32T25:23:23+02:00",
    "created":"2200-13-32T28:24:23+02:00",
    "updated":"2200-13-32T28:24:23+02:00"
  }
]
```

## 키로 스냅샷 조회하기

`GET /api/snapshots/:key`

**요청 예제**:

```http
GET /api/snapshots/YYYYYYY HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "meta":{
    "isSnapshot":true,
    "type":"snapshot",
    "canSave":false,
    "canEdit":false,
    "canStar":false,
    "slug":"",
    "expires":"2200-13-32T25:23:23+02:00",
    "created":"2200-13-32T28:24:23+02:00"
  },
  "dashboard": {
    "editable":false,
    "nav": [
      {
        "enable":false,
        "type":"timepicker"
      }
    ],
    "rows": [
      {

      }
    ],
    "style":"dark",
    "tags":[],
    "templating":{
      "list":[
      ]
    },
    "time":{
    },
    "timezone":"browser",
    "title":"Home",
    "version":5
  }
}
```

## 키로 스냅샷 삭제하기

`DELETE /api/snapshots/:key`

**요청 예제**:

```http
DELETE /api/snapshots/YYYYYYY HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Snapshot deleted. It might take an hour before it's cleared from any CDN caches.", "id": 1}
```

## deleteKey로 스냅샷 삭제하기

이 API 호출은 스냅샷의 비밀 삭제 키를 사용하여 인증 없이 사용할 수 있습니다.

`GET /api/snapshots-delete/:deleteKey`

**요청 예제**:

```http
GET /api/snapshots-delete/XXXXXXX HTTP/1.1
Accept: application/json
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Snapshot deleted. It might take an hour before it's cleared from any CDN caches.", "id": 1}
```
