<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/traces/create-a-trace-note | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 트레이스 메모 만들기

`POST /v1/trace_notes`

트레이스에 메모 주석을 추가합니다. 기본적으로 호출할 때마다 자동 생성된 UUIDv4 식별자로 새 메모를 추가하므로 같은 트레이스에 여러 메모가 쌓입니다. 호출자는 비어 있지 않은 `identifier`를 제공하여 (trace_id, name='note', identifier)를 기준으로 업서트할 수 있습니다. 같은 식별자로 반복 호출하면 기존 메모를 덮어쓰며, 이는 구조화된 주석의 동작 방식과 같습니다.

## 요청 본문

`application/json`: `CreateTraceNoteRequestBody`

- **`data`** (`TraceNoteData`, 필수)

    - **`trace_id`** (`string`, 필수)

        OpenTelemetry 트레이스 ID(0x 접두사가 없는 16진수 형식)

        제약: `minLength: 1`

    - **`note`** (`string`, 필수)

        트레이스에 추가할 메모 텍스트

        제약: `minLength: 1`

    - **`identifier`** (`string`)

        호출자가 제공하는 선택적 식별자입니다. 비어 있지 않으면 (trace_id, name='note', identifier)를 기준으로 메모를 업서트하며, 같은 식별자로 반복 호출하면 기존 메모를 덮어씁니다. 생략하거나 비어 있으면 서버가 고유한 'px-trace-note:&lt;uuid&gt;' 식별자를 부여하므로 호출할 때마다 새 메모가 추가됩니다.

        기본값: `""`

## 응답

### `200`

트레이스 메모를 성공적으로 만듦

`application/json`: `CreateTraceNoteResponseBody`

- **`data`** (`InsertedTraceAnnotation`, 필수)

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
