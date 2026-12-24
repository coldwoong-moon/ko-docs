<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/sessions/list-project-sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트의 세션 목록 조회

`GET /v1/projects/{project_identifier}/sessions`

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(세션 ID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 세션 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `100`

- **`order`** (`string`)

    ID 기준 정렬 순서로, 'asc'(오름차순) 또는 'desc'(내림차순)입니다.

    허용 값: `"asc"`, `"desc"`. 기본값: `"asc"`

- **`filter`** (`string | null`)

    세션 필터 표현식이며, https://arize.com/docs/phoenix/tracing/how-to-tracing/filter-expressions 문서에 설명되어 있습니다. 빈 표현식은 필터링하지 않습니다. 잘못된 표현식은 400을 반환합니다.

## 응답

### `200`

성공 응답

`application/json`: `GetSessionsResponseBody`

- **`data`** (`SessionData[]`, 필수)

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

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `400`

잘못된 요청

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
