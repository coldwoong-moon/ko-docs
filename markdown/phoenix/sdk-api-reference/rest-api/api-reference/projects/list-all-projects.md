<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/projects/list-all-projects | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 모든 프로젝트 목록 조회

`GET /v1/projects`

시스템에 있는 모든 프로젝트의 목록을 페이지 단위로 가져옵니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(프로젝트 ID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 프로젝트 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `100`

- **`include_experiment_projects`** (`boolean`)

    응답에 실험 프로젝트를 포함합니다. 실험 프로젝트는 실험을 실행할 때 만들어집니다.

    기본값: `false`

- **`include_dataset_evaluator_projects`** (`boolean`)

    응답에 데이터셋 평가자 프로젝트를 포함합니다. 데이터셋 평가자 프로젝트는 저장된 평가자로 실험을 실행할 때 만들어집니다.

    기본값: `false`

- **`include_project_evaluator_trace_projects`** (`boolean`)

    응답에 프로젝트 평가자 트레이스 프로젝트를 포함합니다. 이 프로젝트는 온라인 평가자의 실행 트레이스를 담으며 각 평가자와 함께 만들어집니다.

    기본값: `false`

- **`name_contains`** (`string | null`)

    이름에 이 부분 문자열이 포함된 프로젝트만 반환합니다(대소문자 구분 안 함).

## 응답

### `200`

페이지네이션 정보를 포함한 프로젝트 목록

`application/json`: `GetProjectsResponseBody`

- **`data`** (`Project[]`, 필수)

    - **`name`** (`string`, 필수)

        제약: `minLength: 1`

    - **`description`** (`string | null`)

    - **`id`** (`string`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
