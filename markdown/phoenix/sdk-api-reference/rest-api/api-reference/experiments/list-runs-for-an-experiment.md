<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/list-runs-for-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험의 실행 목록 조회

`GET /v1/experiments/{experiment_id}/runs`

실험의 실행 목록을 페이지 단위로 가져옵니다.

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(base64로 인코딩된 실험 실행 ID)

- **`limit`** (`integer | null`)

    한 번에 반환할 최대 실험 실행 수입니다. 지정하지 않으면 모든 결과를 반환합니다.

    제약: `exclusiveMinimum: 0`

## 응답

### `200`

실험 실행을 성공적으로 가져옴

`application/json`: `ListExperimentRunsResponseBody`

- **`data`** (`ExperimentRun[]`, 필수)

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
