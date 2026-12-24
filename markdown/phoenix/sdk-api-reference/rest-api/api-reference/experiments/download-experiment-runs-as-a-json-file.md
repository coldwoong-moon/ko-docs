<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/download-experiment-runs-as-a-json-file | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험 실행을 JSON 파일로 다운로드하기

`GET /v1/experiments/{experiment_id}/json`

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 응답

### `200`

성공 응답

`text/plain`: `string`

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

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
