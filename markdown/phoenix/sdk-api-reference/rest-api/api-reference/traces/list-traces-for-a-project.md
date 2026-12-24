<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/traces/list-traces-for-a-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트의 트레이스 목록 조회

`GET /v1/projects/{project_identifier}/traces`

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

## 쿼리 매개변수

- **`start_time`** (`string<date-time> | null`)

    경곗값을 포함하는 트레이스 시작 시간의 하한(ISO 8601)

- **`end_time`** (`string<date-time> | null`)

    경곗값을 제외하는 트레이스 시작 시간의 상한(ISO 8601)

- **`sort`** (`string`)

    정렬 필드

    허용 값: `"start_time"`, `"latency_ms"`. 기본값: `"start_time"`

- **`order`** (`string`)

    정렬 방향

    허용 값: `"asc"`, `"desc"`. 기본값: `"desc"`

- **`limit`** (`integer`)

    반환할 최대 트레이스 수

    제약: `maximum: 1000`, `exclusiveMinimum: 0`. 기본값: `100`

- **`cursor`** (`string | null`)

    이전 요청이 반환한 페이지네이션 커서

- **`include_spans`** (`boolean`)

    true이면 각 트레이스의 전체 스팬 세부 정보를 포함합니다. 특히 페이지 크기가 크면 응답 크기와 쿼리 지연 시간이 크게 늘어납니다. 가능하면 개별 트레이스의 스팬을 필요할 때 가져오는 방식을 권장합니다.

    기본값: `false`

- **`session_identifier`** (`string[] | null`)

    트레이스를 필터링할 세션 식별자의 목록입니다. 각 값은 session_id 문자열 또는 세션 GlobalID일 수 있습니다. 지정한 세션에 속한 트레이스만 반환됩니다.

- **`error`** (`boolean | null`, **사용 중단**)

    사용 중단됨: `filter=error_count > 0` 또는 `filter=error_count == 0`을 사용하세요. 트레이스 오류 상태로 필터링합니다. true이면 `status_code == ERROR`인 스팬이 하나 이상 있는 트레이스만 반환합니다. false이면 오류가 발생한 스팬이 없는 트레이스만 반환합니다. 생략하면 트레이스를 오류 상태로 필터링하지 않습니다.

- **`min_latency_ms`** (`number | null`, **사용 중단**)

    밀리초 단위 트레이스 지연 시간의 하한이며 경곗값을 포함합니다. 사용 중단됨: `filter=latency_ms >= N`을 사용하세요.

    제약: `minimum: 0`

- **`max_latency_ms`** (`number | null`, **사용 중단**)

    밀리초 단위 트레이스 지연 시간의 상한이며 경곗값을 포함합니다. 사용 중단됨: `filter=latency_ms <= N`을 사용하세요.

    제약: `minimum: 0`

- **`filter`** (`string | null`)

    트레이스 필터 표현식이며, https://arize.com/docs/phoenix/tracing/how-to-tracing/filter-expressions 문서에 설명되어 있습니다. 다른 필터와 AND로 결합됩니다. 빈 표현식은 필터링하지 않습니다. 잘못된 표현식은 400을 반환합니다.

## 응답

### `200`

성공 응답

`application/json`: `GetTracesResponseBody`

- **`data`** (`TraceData[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`trace_id`** (`string`, 필수)

    - **`project_id`** (`string`, 필수)

    - **`start_time`** (`string<date-time>`, 필수)

    - **`end_time`** (`string<date-time>`, 필수)

    - **`token_count_prompt`** (`integer`)

        트레이스의 모든 스팬에 걸친 누적 프롬프트 토큰 수입니다.

        기본값: `0`

    - **`token_count_completion`** (`integer`)

        트레이스의 모든 스팬에 걸친 누적 완성 토큰 수입니다.

        기본값: `0`

    - **`token_count_total`** (`integer`)

        트레이스의 모든 스팬에 걸친 누적 총 토큰 수입니다(프롬프트 + 완성).

        기본값: `0`

    - **`spans`** (`TraceSpanData[] | null`)

        - **`id`** (`string`, 필수)

        - **`span_id`** (`string`, 필수)

        - **`parent_id`** (`string | null`, 필수)

        - **`name`** (`string`, 필수)

        - **`span_kind`** (`string`, 필수)

        - **`status_code`** (`string`, 필수)

        - **`start_time`** (`string<date-time>`, 필수)

        - **`end_time`** (`string<date-time>`, 필수)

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
