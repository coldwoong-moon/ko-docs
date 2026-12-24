<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/query_history/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 쿼리 기록 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    **이 API는 마이그레이션되지 않습니다**. 자세한 내용과 대안은 [API 사용 중단 참고 사항](../apis-migration.md#deprecation-notes)을 참고하세요.

!!! note

    새 [쿼리 HTTP API](../queries.md)는 이 API와 관련이 있지만 완전한 대체 API는 아닙니다. 쿼리를 서버에 저장하고 공유하고 관리할 수 있지만, 실행한 쿼리를 기록하거나 별표 표시를 지원하지는 않습니다. 쿼리 HTTP API는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다. 두 API가 어떻게 대응되는지 알아보려면 [레거시 쿼리 기록 API와의 차이점](../queries.md#differences-from-the-legacy-query-history-api)을 참고하세요.

이 API를 사용하여 쿼리 기록에 쿼리를 추가할 수 있습니다. 사용자가 로그인되어 있고 구성 파일에서 쿼리 기록 기능이 활성화되어 있어야 합니다.

## 쿼리 기록에 쿼리 추가하기

`POST /api/query-history`

쿼리 기록에 쿼리를 추가합니다.

**요청 예제:**

```http
POST /api/query-history HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
{
  "datasourceUid": "PE1C5CBDA0504A6A3",
  "queries": [
    {
        "refId": "A",
        "key": "Q-87fed8e3-62ba-4eb2-8d2a-4129979bb4de-0",
        "scenarioId": "csv_content",
        "datasource": {
            "type": "testdata",
            "uid": "PD8C576611E62080A"
        }
    }
]
}
```

JSON 본문 스키마는 다음과 같습니다.

- **datasourceUid** – 데이터 소스 uid입니다.
- **queries** – 하나 이상의 쿼리에 대한 JSON입니다.

**응답 예제:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "result": {
    "uid": "Ahg678z",
    "datasourceUid": "PE1C5CBDA0504A6A3",
    "createdBy": 1,
    "createdAt": 1643630762,
    "starred": false,
    "comment": "",
    "queries": [
      {
        "refId": "A",
        "key": "Q-87fed8e3-62ba-4eb2-8d2a-4129979bb4de-0",
        "scenarioId": "csv_content",
        "datasource": {
            "type": "testdata",
            "uid": "PD8C576611E62080A"
        }
      }
    ]
  }
}
```

상태 코드는 다음과 같습니다.

- **200** – 성공
- **400** - 오류(유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드)
- **401** – 인증되지 않음
- **500** – 내부 오류

## 쿼리 기록 검색

`GET /api/query-history`

쿼리 기록에서 검색 조건과 일치하는 쿼리 목록을 반환합니다. 쿼리 기록 검색은 페이지 매김을 지원합니다. 반환되는 최대 쿼리 수를 제어하려면 `limit` 매개변수를 사용하세요. 기본 제한은 100입니다. `page` 쿼리 매개변수를 사용하여 첫 페이지가 아닌 다른 페이지의 쿼리를 가져올 수도 있습니다.

쿼리 매개변수는 다음과 같습니다.

- **datasourceUid** - 선택한 데이터 소스로 쿼리 기록을 필터링합니다. 여러 데이터 소스로 "AND" 필터링을 수행하려면 `datasourceUid=uid1&datasourceUid=uid2` 형식으로 데이터 소스 매개변수를 지정합니다.
- **searchString** – 내용을 기준으로 쿼리 기록을 필터링합니다.
- **sort** - 정렬 순서를 지정합니다. `time-asc` 또는 `time-desc`로 정렬할 수 있습니다. 기본값은 `time-desc`입니다.
- **onlyStarred** - 별표 표시된 쿼리를 검색합니다. 기본값은 `false`입니다.
- **page** - 검색은 페이지 매김을 지원합니다. 반환할 페이지 번호를 지정합니다. 페이지당 쿼리 수를 지정하려면 limit 매개변수를 사용하세요.
- **limit** - 페이지당 반환되는 쿼리 기록 항목 수를 제한합니다. 기본값은 페이지당 쿼리 100개입니다.
- **from/to** - 쿼리 기록 검색의 시간 범위를 지정합니다. 시간은 밀리초 단위의 epoch 타임스탬프이거나 Grafana 시간 단위를 사용하는 상대 시간일 수 있습니다. 예를 들면 now-5m입니다.

**쿼리 기록 검색 요청 예제**:

```http
GET /api/query-history?datasourceUid="PE1C5CBDA0504A6A3"&datasourceUid="FG1C1CBDA0504A6EL"&searchString="ALERTS"&sort="time-asc" HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**쿼리 기록 검색 응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json
{
  "result": {
    "totalCount": 150,
    "page": 1,
    "perPage": 100
    "queryHistory":[{
    "uid": "Ahg678z",
    "datasourceUid": "PE1C5CBDA0504A6A3",
    "createdBy": 1,
    "createdAt": 1643630762,
    "starred": false,
    "comment": "",
    "queries": [
      {
        "refId": "A",
        "key": "Q-87fed8e3-62ba-4eb2-8d2a-4129979bb4de-0",
        "scenarioId": "csv_content",
        "datasource": {
            "type": "testdata",
            "uid": "PE1C5CBDA0504A6A3"
        }
      }
    ]
  }]
}
```

상태 코드는 다음과 같습니다.

- **200** – 성공
- **401** – 인증되지 않음
- **500** – 내부 오류

## UID로 쿼리 기록에서 쿼리 삭제하기

`DELETE /api/query-history/:uid`

쿼리 기록에서 지정한 uid와 일치하는 쿼리를 삭제합니다. 사용자가 로그인되어 있고 구성 파일에서 쿼리 기록 기능이 활성화되어 있어야 합니다.

**요청 예제**:

```http
DELETE /api/query-history/P8zM2I1nz HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message": "Query deleted",
    "id": 28
}
```

상태 코드는 다음과 같습니다.

- **200** – 성공
- **401** – 인증되지 않음
- **500** – 내부 오류

## UID로 쿼리 기록의 쿼리 댓글 업데이트하기

`PATCH /api/query-history/:uid`

쿼리 기록에 저장된 특정 uid를 가진 쿼리의 댓글을 업데이트합니다.

쿼리 매개변수는 다음과 같습니다.

- **comment** – 지정한 쿼리에 추가할 새 댓글입니다.

**요청 예제**:

```http
PATCH /api/query-history/P8zM2I1nz HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
{
  "comment": "Debugging query",
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json
{
  "result": {
    "uid": "P8zM2I1nz",
    "datasourceUid": "PE1C5CBDA0504A6A3",
    "createdBy": 1,
    "createdAt": 1643630762,
    "starred": false,
    "comment": "Debugging query",
    "queries": [
      {
        "refId": "A",
        "key": "Q-87fed8e3-62ba-4eb2-8d2a-4129979bb4de-0",
        "scenarioId": "csv_content",
        "datasource": {
            "type": "testdata",
            "uid": "PD8C576611E62080A"
        }
      }
    ]
  }
}
```

상태 코드는 다음과 같습니다.

- **200** – 성공
- **400** - 오류(유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드)
- **401** – 인증되지 않음
- **500** – 내부 오류

## 쿼리 기록의 쿼리에 별표 표시하기

`POST /api/query-history/star/:uid`

쿼리 기록의 쿼리에 별표를 표시합니다.

**요청 예제:**

```http
POST /api/query-history/star/P8zM2I1nz HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "result": {
    "uid": "P8zM2I1nz",
    "datasourceUid": "PE1C5CBDA0504A6A3",
    "createdBy": 1,
    "createdAt": 1643630762,
    "starred": false,
    "comment": "Debugging query",
    "queries": [
      {
        "refId": "A",
        "key": "Q-87fed8e3-62ba-4eb2-8d2a-4129979bb4de-0",
        "scenarioId": "csv_content",
        "datasource": {
            "type": "testdata",
            "uid": "PD8C576611E62080A"
        }
      }
    ]
  }
}
```

상태 코드는 다음과 같습니다.

- **200** – 성공
- **401** – 인증되지 않음
- **500** – 내부 오류

## 쿼리 기록의 쿼리에서 별표 제거하기

`DELETE /api/query-history/star/:uid`

쿼리 기록의 쿼리에서 별표를 제거합니다.

**요청 예제:**

```http
DELETE /api/query-history/star/P8zM2I1nz  HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "result": {
    "uid": "P8zM2I1nz",
    "datasourceUid": "PE1C5CBDA0504A6A3",
    "createdBy": 1,
    "createdAt": 1643630762,
    "starred": false,
    "comment": "Debugging query",
    "queries": [
      {
        "refId": "A",
        "key": "Q-87fed8e3-62ba-4eb2-8d2a-4129979bb4de-0",
        "scenarioId": "csv_content",
        "datasource": {
            "type": "testdata",
            "uid": "PD8C576611E62080A"
        }
      }
    ]
  }
}
```

상태 코드는 다음과 같습니다.

- **200** – 성공
- **401** – 인증되지 않음
- **500** – 내부 오류
