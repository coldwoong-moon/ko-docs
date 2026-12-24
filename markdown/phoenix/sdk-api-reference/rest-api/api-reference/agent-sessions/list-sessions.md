<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/list-sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 목록 조회

`GET /v1/agent_sessions`

현재 사용자의 저장된 세션을 최근에 활동한 순서로 나열합니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    불투명한 페이지네이션 커서입니다.

- **`limit`** (`integer`)

    제약: `maximum: 100`, `exclusiveMinimum: 0`. 기본값: `20`

## 응답

### `200`

성공 응답

`application/json`: `ListAgentSessionsResponseBody`

- **`data`** (`AgentSessionSummary[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`title`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`is_ephemeral`** (`boolean`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `401`

인증되지 않음

`text/plain`: `string`

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
