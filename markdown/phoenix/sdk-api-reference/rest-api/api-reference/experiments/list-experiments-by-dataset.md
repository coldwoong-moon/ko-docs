<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/list-experiments-by-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋별 실험 목록 조회

`GET /v1/datasets/{dataset_id}/experiments`

지정한 데이터셋의 실험 목록을 페이지 단위로 가져옵니다.

## 경로 매개변수

- **`dataset_id`** (`string`, 필수)

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(base64로 인코딩된 실험 ID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 실험 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `50`

## 응답

### `200`

페이지로 나눈 데이터셋의 실험 목록

`application/json`: `ListExperimentsResponseBody`

- **`data`** (`Experiment[]`, 필수)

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

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
