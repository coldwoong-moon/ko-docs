<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/delete-a-span-by-span_identifier | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# span_identifier로 스팬 삭제하기

`DELETE /v1/spans/{span_identifier}`

식별자로 단일 스팬을 삭제합니다.

        **중요**: 이 작업은 지정한 스팬 자체만 삭제하며
        그 하위 스팬/자식은 삭제하지 않습니다. 모든 자식 스팬은 트레이스에 남아
        고아가 됩니다(parent_id가 존재하지 않는 스팬을 가리키게 됩니다).

        동작:
        - 대상 스팬만 삭제합니다(모든 하위 스팬을 보존)
        - 트레이스의 마지막 스팬이었다면 트레이스 레코드도 삭제합니다
        - 삭제한 스팬에 부모가 있었다면 그 스팬의 누적 지표(오류 수, 토큰 수)를
          체인의 모든 상위 스팬에서 뺍니다

        **참고**: 이 작업은 되돌릴 수 없으며 고아 스팬을 만들 수 있습니다.

## 경로 매개변수

- **`span_identifier`** (`string`, 필수)

    스팬 식별자로, 전역 ID 또는 OpenTelemetry span_id입니다.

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
