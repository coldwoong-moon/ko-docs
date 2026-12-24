<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/traces/delete-a-trace-by-identifier | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 식별자로 트레이스 삭제하기

`DELETE /v1/traces/{trace_identifier}`

식별자로 트레이스 전체를 삭제합니다. 식별자는 다음 중 하나일 수 있습니다.
1. Relay 노드 ID(base64로 인코딩됨)
2. OpenTelemetry trace_id(16진수 문자열)

트레이스의 모든 스팬과 연결된 데이터가 영구적으로 제거됩니다.

## 경로 매개변수

- **`trace_identifier`** (`string`, 필수)

    트레이스 식별자로, Relay GlobalID 또는 OpenTelemetry trace_id입니다.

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
