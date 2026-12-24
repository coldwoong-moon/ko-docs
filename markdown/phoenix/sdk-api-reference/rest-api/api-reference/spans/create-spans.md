<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/create-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 스팬 만들기

`POST /v1/projects/{project_identifier}/spans`

프로젝트에 삽입할 스팬을 제출합니다. 잘못되었거나 중복된 스팬이 하나라도 있으면 어떤 스팬도 삽입되지 않습니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 요청 본문

`application/json`: `CreateSpansRequestBody`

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

## 응답

### `202`

성공 응답

`application/json`: `CreateSpansResponseBody`

- **`total_received`** (`integer`, 필수)

    수신한 총 스팬 수

- **`total_queued`** (`integer`, 필수)

    삽입 대기열에 성공적으로 추가된 스팬 수

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `400`

잘못된 요청

`text/plain`: `string`

### `503`

스팬 수집 대기열이 가득 참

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
