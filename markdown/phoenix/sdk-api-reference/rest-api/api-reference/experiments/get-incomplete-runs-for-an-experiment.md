<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/get-incomplete-runs-for-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험의 미완료 실행 조회

`GET /v1/experiments/{experiment_id}/incomplete-runs`

이 실험에서 완료해야 하는 실행을 가져옵니다.

누락된 실행(아직 시도하지 않음)과 실패한 실행(시도했지만 오류가 있음)을 모두 포함하여 미완료 실행을 전부 반환합니다.

인수:
    experiment_id: 실험의 ID
    cursor: 페이지네이션 커서
    limit: 반환할 최대 결과 수

반환값:
    데이터셋 예제별로 묶고 실행해야 하는 반복 번호를 포함한,
    미완료 실행의 페이지로 나눈 목록

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서

- **`limit`** (`integer`)

    반환할, 미완료 실행이 있는 예제의 최대 수

    제약: `exclusiveMinimum: 0`. 기본값: `50`

## 응답

### `200`

미완료 실행을 성공적으로 가져옴

`application/json`: `GetIncompleteExperimentRunsResponseBody`

- **`data`** (`IncompleteExperimentRun[]`, 필수)

    - **`dataset_example`** (`DatasetExample`, 필수)

        데이터셋 예제

        - **`id`** (`string`, 필수)

        - **`node_id`** (`string`, 필수)

        - **`input`** (`object`, 필수)

        - **`output`** (`object`, 필수)

        - **`metadata`** (`object`, 필수)

        - **`updated_at`** (`string<date-time>`, 필수)

        - **`source`** (`DatasetExampleSource | null`)

            - **`span_id`** (`string`, 필수)

            - **`span_node_id`** (`string`, 필수)

    - **`repetition_numbers`** (`integer[]`, 필수)

        실행해야 하는 반복 번호의 목록

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 커서 형식

`text/plain`: `string`
