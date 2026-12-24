<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/sessions/bulk-delete-sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 일괄 삭제하기

`POST /v1/sessions/delete`

식별자(GlobalID 또는 session_id 문자열)로 여러 세션을 삭제합니다. 단일 요청의 모든 식별자는 같은 타입이어야 합니다. 존재하지 않는 ID는 별도의 알림 없이 건너뜁니다. 연결된 모든 트레이스, 스팬, 주석이 연쇄 삭제됩니다.

## 요청 본문

`application/json`: `DeleteSessionsRequestBody`

- **`session_identifiers`** (`string[]`, 필수)

    삭제할 세션 식별자의 목록입니다. 모든 식별자는 같은 타입이어야 합니다. 즉 모두 GlobalID이거나 모두 사용자가 제공한 session_id 문자열이어야 합니다.

## 응답

### `204`

성공 응답

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
