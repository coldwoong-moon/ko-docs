<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/get-a-single-span-by-span_identifier | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# span_identifier로 단일 스팬 조회

`GET /v1/spans/{span_identifier}`

식별자로 단일 스팬을 가져옵니다. 식별자는 전역 ID 또는 OpenTelemetry span_id일 수 있습니다. 스팬 목록 엔드포인트의 요소와 같은 형태로 스팬을 반환합니다.

## 경로 매개변수

- **`span_identifier`** (`string`, 필수)

    스팬 식별자로, 전역 ID 또는 OpenTelemetry span_id입니다.

## 응답

### `200`

성공 응답

`application/json`: `GetSpanResponseBody`

- **`data`** (`Span`, 필수)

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

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

유효성 검사 오류

`application/json`: `HTTPValidationError`

- **`detail`** (`ValidationError[]`)

    - **`loc`** (`(string | integer)[]`, 필수)

    - **`msg`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`input`** (`any`)

    - **`ctx`** (`object`)
