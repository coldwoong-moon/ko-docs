<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/sessions/get-session-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID 또는 session_id로 세션 조회

`GET /v1/sessions/{session_identifier}`

## 경로 매개변수

- **`session_identifier`** (`string`, 필수)

    세션 식별자로, GlobalID 또는 사용자가 제공한 session_id 문자열입니다.

## 응답

### `200`

성공 응답

`application/json`: `GetSessionResponseBody`

- **`data`** (`SessionData`, 필수)

    - **`id`** (`string`, 필수)

    - **`session_id`** (`string`, 필수)

    - **`project_id`** (`string`, 필수)

    - **`start_time`** (`string<date-time>`, 필수)

    - **`end_time`** (`string<date-time>`, 필수)

    - **`traces`** (`SessionTraceData[]`, 필수)

        - **`id`** (`string`, 필수)

        - **`trace_id`** (`string`, 필수)

        - **`start_time`** (`string<date-time>`, 필수)

        - **`end_time`** (`string<date-time>`, 필수)

    - **`token_count_prompt`** (`integer`)

        세션의 모든 스팬에 걸친 누적 프롬프트 토큰 수입니다.

        기본값: `0`

    - **`token_count_completion`** (`integer`)

        세션의 모든 스팬에 걸친 누적 완성 토큰 수입니다.

        기본값: `0`

    - **`token_count_total`** (`integer`)

        세션의 모든 스팬에 걸친 누적 총 토큰 수입니다(프롬프트 + 완성).

        기본값: `0`

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
