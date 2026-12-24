<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/update-an-experiment-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 실험 업데이트하기

`PATCH /v1/experiments/{experiment_id}`

실험의 이름, 설명, 메타데이터 중 일부 또는 전부를 부분 업데이트합니다. 요청 본문에 포함된 필드만 변경되고, 생략한 필드는 그대로 유지됩니다. 임시 실험을 수정하면 마지막 업데이트 타임스탬프가 갱신되어 정리되기까지의 기간이 연장됩니다.

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

## 요청 본문

`application/json`: `UpdateExperimentRequestBody`

실험에서 업데이트할 필드입니다. 변경하지 않으려면 필드를 생략하세요.

- **`name`** (`string | null`)

    실험의 새 이름(null은 거부됨, 이름은 필수)

- **`description`** (`string | null`)

    실험의 새 설명(null은 설명을 지움)

- **`metadata`** (`object | null`)

    실험의 새 메타데이터 객체(기존 메타데이터 전체를 교체함, null은 거부됨)

## 응답

### `200`

실험을 성공적으로 업데이트함

`application/json`: `UpdateExperimentResponseBody`

- **`data`** (`Experiment`, 필수)

    - **`id`** (`string`, 필수)

        실험의 ID

    - **`dataset_id`** (`string`, 필수)

        실험과 연결된 데이터셋의 ID

    - **`dataset_version_id`** (`string`, 필수)

        실험과 연결된 데이터셋 버전의 ID

    - **`name`** (`string`, 필수)

        실험의 이름

    - **`description`** (`string | null`, 필수)

        실험의 설명

    - **`repetitions`** (`integer`, 필수)

        실험을 반복하는 횟수

        제약: `exclusiveMinimum: 0.0`

    - **`metadata`** (`object`, 필수)

        실험의 메타데이터

    - **`project_name`** (`string | null`, 필수)

        실험과 연결된 프로젝트의 이름

    - **`created_at`** (`string<date-time>`, 필수)

        실험의 생성 타임스탬프

    - **`updated_at`** (`string<date-time>`, 필수)

        실험의 마지막 업데이트 타임스탬프

    - **`example_count`** (`integer`, 필수)

        실험의 예제 수

    - **`successful_run_count`** (`integer`, 필수)

        실험에서 성공한 실행 수

    - **`failed_run_count`** (`integer`, 필수)

        실험에서 실패한 실행 수

    - **`missing_run_count`** (`integer`, 필수)

        실험에서 누락된(아직 실행되지 않은) 실행 수

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 실험 ID 또는 요청 본문

`text/plain`: `string`
