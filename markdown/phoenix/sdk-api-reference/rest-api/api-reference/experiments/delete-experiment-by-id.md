<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/delete-experiment-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 실험 삭제하기

`DELETE /v1/experiments/{experiment_id}`

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 쿼리 매개변수

- **`delete_project`** (`boolean`)

    true이면 실험 태스크의 트레이스와 스팬이 들어 있는, 실험과 연결된 프로젝트도 삭제합니다.

    기본값: `false`

## 응답

### `204`

실험을 성공적으로 삭제함

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

`text/plain`: `string`

### `409`

다른 작업에서 실험을 사용 중임, 삭제 재시도 필요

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
