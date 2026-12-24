<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/get-incomplete-evaluations-for-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험의 미완료 평가 조회

`GET /v1/experiments/{experiment_id}/incomplete-evaluations`

미완료 평가가 있는 실험 실행을 가져옵니다.

다음에 해당하는 실행을 반환합니다.
- 누락된 평가(평가자가 실행되지 않음)
- 실패한 평가(평가자가 실행되었지만 오류가 있음)

인수:
    experiment_id: 실험의 ID
    evaluation_name: 확인할 평가 이름의 목록(필수, 하나 이상)
    cursor: 페이지네이션 커서
    limit: 반환할 최대 결과 수

반환값:
    미완료 평가가 있는 실행의 페이지로 나눈 목록

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 쿼리 매개변수

- **`evaluation_name`** (`string[]`)

    확인할 평가 이름

    기본값: `[]`

- **`cursor`** (`string | null`)

    페이지네이션 커서

- **`limit`** (`integer`)

    반환할, 미완료 평가가 있는 실행의 최대 수

    제약: `exclusiveMinimum: 0`. 기본값: `50`

## 응답

### `200`

미완료 평가를 성공적으로 가져옴

`application/json`: `GetIncompleteEvaluationsResponseBody`

- **`data`** (`IncompleteExperimentEvaluation[]`, 필수)

    - **`experiment_run`** (`ExperimentRun`, 필수)

        실험 실행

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

        - **`id`** (`string`, 필수)

            실험 실행의 ID

        - **`experiment_id`** (`string`, 필수)

            실험의 ID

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

    - **`evaluation_names`** (`string[]`, 필수)

        미완료(누락 또는 실패) 상태인 평가 이름의 목록

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `400`

평가자 이름이 제공되지 않음

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 커서 형식

`text/plain`: `string`
