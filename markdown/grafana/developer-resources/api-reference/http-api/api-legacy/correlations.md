<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/correlations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 상관관계 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

이 API를 사용하여 데이터 소스 간의 상관관계를 정의할 수 있습니다.

## 상관관계 만들기

`POST /api/datasources/uid/:sourceUID/correlations`

두 데이터 소스 간의 상관관계를 만듭니다. 원본 데이터 소스는 경로의 `sourceUID`로 식별하고, 대상 데이터 소스는 본문에 지정합니다.

**요청 예:**

```http
POST /api/datasources/uid/uyBf2637k/correlations HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
{
	"targetUID": "PDDA8E780A17E7EF1",
	"label": "My Label",
	"description": "Logs to Traces",
  "type": "query",
  "config": {
    "field": "message",
    "target": {},
  }
}
```

JSON 본문 스키마:

- **targetUID** – 대상 데이터 소스 UID입니다.
- **label** – 상관관계의 레이블입니다.
- **description** – 상관관계의 설명입니다.

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "message": "Correlation created",
  "result": {
    "description": "Logs to Traces",
    "label": "My Label",
    "sourceUID": "uyBf2637k",
    "targetUID": "PDDA8E780A17E7EF1",
    "uid": "50xhMlg9k",
    "type": "query",
    "config": {
      "field": "message",
      "target": {},
    }
  }
}
```

상태 코드:

- **200** – 정상
- **400** - 오류(잘못된 JSON, 누락되거나 잘못된 필드)
- **401** – 인증되지 않음
- **403** – 금지됨. 원본 데이터 소스가 읽기 전용입니다.
- **404** – 찾을 수 없음. 원본 또는 대상 데이터 소스를 찾을 수 없습니다.
- **500** – 내부 오류

## 상관관계 삭제하기

`DELETE /api/datasources/uid/:sourceUID/correlations/:correlationUID`

상관관계를 삭제합니다.

**요청 예:**

```http
DELETE /api/datasources/uid/uyBf2637k/correlations/J6gn7d31L HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "message": "Correlation deleted"
}
```

상태 코드:

- **200** – 정상
- **401** – 인증되지 않음
- **403** – 금지됨. 데이터 소스가 읽기 전용입니다.
- **404** – 상관관계를 찾을 수 없음
- **500** – 내부 오류

## 상관관계 업데이트하기

`PATCH /api/datasources/uid/:sourceUID/correlations/:correlationUID`

상관관계를 업데이트합니다.

**요청 예:**

```http
POST /api/datasources/uid/uyBf2637k/correlations/J6gn7d31L HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
{
	"label": "My Label",
	"description": "Logs to Traces",
}
```

JSON 본문 스키마:

- **label** – 상관관계의 레이블입니다.
- **description** – 상관관계의 설명입니다.

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "message": "Correlation updated",
  "result": {
    "description": "Logs to Traces",
    "label": "My Label",
    "sourceUID": "uyBf2637k",
    "targetUID": "PDDA8E780A17E7EF1",
    "uid": "J6gn7d31L",
    "type": "query",
    "config": {
			"field": "message",
			"target": {}
		}
  }
}
```

상태 코드:

- **200** – 정상
- **400** – 잘못된 요청
- **401** – 인증되지 않음
- **403** – 금지됨. 원본 데이터 소스가 읽기 전용입니다.
- **404** – 찾을 수 없음. 원본 또는 대상 데이터 소스를 찾을 수 없습니다.
- **500** – 내부 오류

## 단일 상관관계 가져오기

`GET /api/datasources/uid/:sourceUID/correlations/:correlationUID`

단일 상관관계를 가져옵니다.

**요청 예:**

```http
GET /api/datasources/uid/uyBf2637k/correlations/J6gn7d31L HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json
{
  "description": "Logs to Traces",
  "label": "My Label",
  "sourceUID": "uyBf2637k",
  "targetUID": "PDDA8E780A17E7EF1",
  "uid": "J6gn7d31L",
  "provisioned": false,
  "type": "query",
  "config": {
    "field": "message",
    "target": {},
  }
}
```

상태 코드:

- **200** – 정상
- **401** – 인증되지 않음
- **404** – 찾을 수 없음. 원본 데이터 소스 또는 상관관계를 찾을 수 없습니다.
- **500** – 내부 오류

## 지정한 데이터 소스에서 시작하는 모든 상관관계 가져오기

`GET /api/datasources/uid/:sourceUID/correlations`

경로에 지정한 `sourceUID`로 식별되는 데이터 소스에서 시작하는 모든 상관관계를 가져옵니다.

**요청 예:**

```http
GET /api/datasources/uid/uyBf2637k/correlations HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json
[
  {
    "description": "Logs to Traces",
    "label": "My Label",
    "sourceUID": "uyBf2637k",
    "targetUID": "PDDA8E780A17E7EF1",
    "uid": "J6gn7d31L",
    "provisioned": false,
    "type": "query",
    "config": {
      "field": "message",
      "target": {},
    }
  },
  {
    "description": "Logs to Metrics",
    "label": "Another Label",
    "sourceUID": "uyBf2637k",
    "targetUID": "P15396BDD62B2BE29",
    "uid": "uWCpURgVk",
    "provisioned": false,
    "type": "query",
    "config": {
      "field": "message",
      "target": {},
    }
  }
]
```

상태 코드:

- **200** – 정상
- **401** – 인증되지 않음
- **404** – 찾을 수 없음. 원본 데이터 소스를 찾을 수 없거나 지정한 데이터 소스에서 시작하는 상관관계가 없습니다.
- **500** – 내부 오류

## 모든 상관관계 가져오기

`GET /api/datasources/correlations`

모든 상관관계를 가져옵니다.

쿼리 매개변수:

- **page** - 선택 사항입니다. 반환할 페이지 번호를 지정합니다. 페이지당 상관관계 수를 지정하려면 limit 매개변수를 사용합니다. 기본값은 1페이지입니다.
- **limit** - 선택 사항입니다. 페이지당 반환되는 상관관계 수를 제한합니다. 기본값은 페이지당 100개입니다. 최대 한도는 한 페이지에 1000개입니다.
- **sourceUID** - 선택 사항입니다. 필터링 기준으로 사용할 원본 데이터 소스 UID를 지정합니다. 여러 데이터 소스로 필터링하려면 반복해서 지정할 수 있습니다.

**요청 예:**

```http
GET /api/datasources/correlations HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json
[
  {
    "description": "Prometheus to Loki",
    "label": "My Label",
    "sourceUID": "uyBf2637k",
    "targetUID": "PDDA8E780A17E7EF1",
    "uid": "J6gn7d31L",
    "provisioned": false,
    "type": "query",
    "config": {
      "field": "message",
      "target": {},
    }
  },
  {
    "description": "Loki to Tempo",
    "label": "Another Label",
    "sourceUID": "PDDA8E780A17E7EF1",
    "targetUID": "P15396BDD62B2BE29",
    "uid": "uWCpURgVk",
    "provisioned": false,
    "type": "query",
    "config": {
      "field": "message",
      "target": {},
    }
  }
]
```

상태 코드:

- **200** – 정상
- **401** – 인증되지 않음
- **404** – 찾을 수 없음. 상관관계가 없습니다.
- **500** – 내부 오류
