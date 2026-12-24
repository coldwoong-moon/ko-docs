<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/create-run-for-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험의 실행 만들기

`POST /v1/experiments/{experiment_id}/runs`

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 요청 본문

`application/json`: `CreateExperimentRunRequestBody`

- **`dataset_example_id`** (`string`, 필수)

    실험 실행에 사용된 데이터셋 예제의 ID

- **`output`** (`any`, 필수)

    실험 태스크의 출력

- **`repetition_number`** (`integer`, 필수)

    실험 실행의 반복 번호

    제약: `exclusiveMinimum: 0.0`

- **`start_time`** (`string<date-time>`, 필수)

    실험 실행의 시작 시간

- **`end_time`** (`string<date-time>`, 필수)

    실험 실행의 종료 시간

- **`trace_id`** (`string | null`)

    해당하는 트레이스의 ID(있는 경우)

- **`error`** (`string | null`)

    실험 실행에서 오류가 발생한 경우의 선택적 오류 메시지

## 응답

### `200`

실험 실행을 성공적으로 만듦

`application/json`: `CreateExperimentRunResponseBody`

- **`data`** (`CreateExperimentRunResponseBodyData`, 필수)

    - **`id`** (`string`, 필수)

        새로 만든 실험 실행의 ID

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험 또는 데이터셋 예제를 찾을 수 없음

`text/plain`: `string`

### `409`

성공한 결과가 있는 실험 실행이 이미 있어 업데이트할 수 없음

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
