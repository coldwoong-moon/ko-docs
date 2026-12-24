<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/create-experiment-on-a-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋에 실험 만들기

`POST /v1/datasets/{dataset_id}/experiments`

## 경로 매개변수

- **`dataset_id`** (`string`, 필수)

## 요청 본문

`application/json`: `CreateExperimentRequestBody`

만들 실험의 세부 정보

- **`name`** (`string | null`)

    실험의 이름(생략하면 임의의 이름이 생성됨)

- **`description`** (`string | null`)

    실험에 대한 선택적 설명

- **`metadata`** (`object | null`)

    실험의 메타데이터

- **`version_id`** (`string | null`)

    실험을 실행할 데이터셋 버전의 ID(생략하면 최신 버전을 사용)

- **`splits`** (`string[] | null`)

    필터링할 데이터셋 분할 식별자(GlobalID 또는 이름)의 목록

- **`repetitions`** (`integer`)

    각 예제에 대해 실험을 반복할 횟수

    기본값: `1`

## 응답

### `200`

실험을 성공적으로 가져옴

`application/json`: `CreateExperimentResponseBody`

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

데이터셋 또는 DatasetVersion을 찾을 수 없음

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
