<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/sessions/create-a-session-note | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 메모 만들기

`POST /v1/session_notes`

세션에 메모 주석을 추가합니다. 기본적으로 호출할 때마다 자동 생성된 UUIDv4 식별자로 새 메모를 추가하므로 같은 세션에 여러 메모가 쌓입니다. 호출자는 비어 있지 않은 `identifier`를 제공하여 (session_id, name='note', identifier)를 기준으로 업서트할 수 있습니다. 같은 식별자로 반복 호출하면 기존 메모를 덮어쓰며, 이는 구조화된 주석의 동작 방식과 같습니다.

## 요청 본문

`application/json`: `CreateSessionNoteRequestBody`

- **`data`** (`SessionNoteData`, 필수)

    - **`session_id`** (`string`, 필수)

        세션 ID

        제약: `minLength: 1`

    - **`note`** (`string`, 필수)

        세션에 추가할 메모 텍스트

        제약: `minLength: 1`

    - **`identifier`** (`string`)

        호출자가 제공하는 선택적 식별자입니다. 비어 있지 않으면 (session_id, name='note', identifier)를 기준으로 메모를 업서트하며, 같은 식별자로 반복 호출하면 기존 메모를 덮어씁니다. 생략하거나 비어 있으면 서버가 고유한 'px-session-note:&lt;uuid&gt;' 식별자를 부여하므로 호출할 때마다 새 메모가 추가됩니다.

        기본값: `""`

## 응답

### `200`

세션 메모를 성공적으로 만듦

`application/json`: `CreateSessionNoteResponseBody`

- **`data`** (`InsertedSessionAnnotation`, 필수)

    - **`id`** (`string`, 필수)

        삽입된 세션 주석의 ID

### `403`

접근 금지

`text/plain`: `string`

### `404`

세션을 찾을 수 없음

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
