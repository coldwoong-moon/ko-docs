<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/traces/create-trace-annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 트레이스 주석 만들기

`POST /v1/trace_annotations`

## 쿼리 매개변수

- **`sync`** (`boolean`)

    true이면 요청을 동기적으로 처리합니다.

    기본값: `false`

## 요청 본문

`application/json`: `AnnotateTracesRequestBody`

- **`data`** (`TraceAnnotationData[]`, 필수)

    업서트할 트레이스 주석

    - **`name`** (`string`, 필수)

        주석의 이름

    - **`annotator_kind`** (`string`, 필수)

        주석에 사용된 주석자의 종류

        허용 값: `"LLM"`, `"CODE"`, `"HUMAN"`, `"DECISION"`, `"AGENT"`

    - **`result`** (`AnnotationResult | null`)

        주석의 결과

        - **`label`** (`string | null`)

            주석이 할당한 레이블

        - **`score`** (`number | null`)

            주석이 할당한 점수

        - **`explanation`** (`string | null`)

            주석 결과에 대한 설명

    - **`metadata`** (`object | null`)

        주석의 메타데이터

    - **`identifier`** (`string`)

        주석의 식별자입니다. 제공하면 주석이 이미 있는 경우 업데이트합니다.

        기본값: `""`

    - **`trace_id`** (`string`, 필수)

        OpenTelemetry 트레이스 ID(0x 접두사가 없는 16진수 형식)

## 응답

### `200`

성공 응답

`application/json`: `AnnotateTracesResponseBody`

- **`data`** (`InsertedTraceAnnotation[]`, 필수)

    - **`id`** (`string`, 필수)

        삽입된 트레이스 주석의 ID

### `403`

접근 금지

`text/plain`: `string`

### `404`

트레이스를 찾을 수 없음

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
