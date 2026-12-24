<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/list-spans-with-simple-filters-no-dsl | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 간단한 필터로 스팬 목록 조회(DSL 없음)

`GET /v1/projects/{project_identifier}/spans`

시간 범위로 필터링한 프로젝트 내 스팬을 반환합니다. 커서 기반 페이지네이션을 지원합니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서: 같은 정렬을 사용한 이전 응답의 next_cursor

- **`limit`** (`integer`)

    반환할 최대 스팬 수

    제약: `maximum: 1000`, `exclusiveMinimum: 0`. 기본값: `100`

- **`sort`** (`string`)

    정렬 필드입니다. 'id'는 삽입 순서로 정렬하고, 그 밖의 모든 필드는 값이 같으면 id로 순서를 정합니다.

    허용 값: `"id"`, `"start_time"`, `"end_time"`, `"latency_ms"`, `"name"`, `"cumulative_llm_token_count_total"`, `"status_code"`. 기본값: `"id"`

- **`order`** (`string`)

    정렬 방향

    허용 값: `"asc"`, `"desc"`. 기본값: `"desc"`

- **`start_time`** (`string<date-time> | null`)

    경곗값을 포함하는 시간 하한

- **`end_time`** (`string<date-time> | null`)

    경곗값을 제외하는 시간 상한

- **`trace_id`** (`string[] | null`)

    하나 이상의 트레이스 ID로 필터링

- **`span_id`** (`string[] | null`)

    하나 이상의 스팬 ID로 필터링

- **`parent_id`** (`string | null`)

    부모 스팬 ID로 필터링합니다. 루트 스팬만 가져오려면 "null"을 사용하세요.

- **`name`** (`string[] | null`)

    스팬 이름으로 필터링

- **`span_kind`** (`string[] | null`)

    스팬 종류로 필터링합니다. 값: LLM, CHAIN, TOOL, RETRIEVER, EMBEDDING, AGENT, RERANKER, GUARDRAIL, EVALUATOR, DECISION, UNKNOWN

- **`status_code`** (`string[] | null`)

    상태 코드로 필터링합니다. 값: OK, ERROR, UNSET

- **`attribute`** (`string[] | null`)

    `key:value`로 스팬을 필터링합니다. 키는 점 표기 경로입니다(예: `user.id`, `metadata.tier`). 값은 JSON으로 파싱합니다. `k:12345`는 int, `k:true`는 bool이고, 그 밖에는 문자열입니다(`k:user-42`). 숫자나 불리언처럼 보이는 문자열과 일치시키려면 JSON 방식으로 따옴표를 붙이세요: `user.id:"12345"`(URL 인코딩하면 `%2212345%22`). 첫 번째 `:`에서만 분리하므로 값에 콜론이 포함될 수 있습니다(`session.id:sess:abc:123`, ISO 타임스탬프). 필터를 AND로 결합하려면 매개변수를 반복하세요. 값이 목록인 어트리뷰트(예: `tag.tags`)는 여기서 일치시킬 수 없습니다. 형식이 잘못된 입력(콜론 누락, 빈 키/값, 목록/딕셔너리/null 값)에는 422를 반환합니다.

## 응답

### `200`

성공 응답

`application/json`: `SpansResponseBody`

- **`data`** (`Span[]`, 필수)

    - **`id`** (`string`)

        OpenTelemetry 스팬 ID와 구별되는 스팬 전역 ID

        기본값: `""`

    - **`name`** (`string`, 필수)

        스팬 작업의 이름

    - **`context`** (`SpanContext`, 필수)

        trace_id와 span_id를 포함하는 스팬 컨텍스트

        - **`trace_id`** (`string`, 필수)

            OpenTelemetry 트레이스 ID

        - **`span_id`** (`string`, 필수)

            OpenTelemetry 스팬 ID

    - **`span_kind`** (`string`, 필수)

        스팬이 캡슐화하는 작업의 유형

    - **`parent_id`** (`string | null`)

        부모 스팬의 OpenTelemetry 스팬 ID

    - **`start_time`** (`string<date-time>`, 필수)

        스팬의 시작 시간(시간대 정보가 있어야 함)

    - **`end_time`** (`string<date-time>`, 필수)

        스팬의 종료 시간(시간대 정보가 있어야 함)

    - **`status_code`** (`string`, 필수)

        스팬의 상태 코드

    - **`status_message`** (`string`)

        상태 메시지

        기본값: `""`

    - **`attributes`** (`object`)

        스팬 어트리뷰트

    - **`events`** (`SpanEvent[]`)

        스팬 이벤트

        - **`name`** (`string`, 필수)

            이벤트의 이름

        - **`timestamp`** (`string<date-time>`, 필수)

            이벤트가 발생한 시점(시간대 정보가 있어야 함)

        - **`attributes`** (`object`)

            이벤트 어트리뷰트

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
