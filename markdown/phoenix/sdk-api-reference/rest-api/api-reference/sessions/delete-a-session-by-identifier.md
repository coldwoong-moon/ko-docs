<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/sessions/delete-a-session-by-identifier | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 식별자로 세션 삭제하기

`DELETE /v1/sessions/{session_identifier}`

식별자로 세션을 삭제합니다. 식별자는 다음 중 하나일 수 있습니다.
1. 전역 ID(base64로 인코딩됨)
2. 사용자가 제공한 session_id 문자열

세션과 연결된 모든 트레이스, 스팬, 주석이 연쇄 삭제로 영구 제거됩니다.

## 경로 매개변수

- **`session_identifier`** (`string`, 필수)

    세션 식별자로, GlobalID 또는 사용자가 제공한 session_id 문자열입니다.

## 응답

### `204`

성공 응답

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
