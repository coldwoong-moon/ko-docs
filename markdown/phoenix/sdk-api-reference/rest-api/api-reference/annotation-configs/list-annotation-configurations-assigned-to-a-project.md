<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotation-configs/list-annotation-configurations-assigned-to-a-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트에 할당된 주석 설정 목록 조회

`GET /v1/projects/{project_identifier}/annotation_configs`

프로젝트 ID 또는 프로젝트 이름으로 식별한 프로젝트에 할당된 주석 설정의 목록을 페이지 단위로 가져옵니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(base64로 인코딩된 주석 설정 ID)

- **`limit`** (`integer`)

    반환할 최대 설정 수

    제약: `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

페이지네이션 정보를 포함한 프로젝트의 주석 설정 목록

`application/json`: `GetProjectAnnotationConfigsResponseBody`

- **`data`** (`(CategoricalAnnotationConfig | ContinuousAnnotationConfig | FreeformAnnotationConfig)[]`, 필수)

    `CategoricalAnnotationConfig`

    - **`name`** (`string`, 필수)

    - **`type`** (`"CATEGORICAL"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection`, 필수)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`values`** (`CategoricalAnnotationValue[]`, 필수)

        - **`label`** (`string`, 필수)

        - **`score`** (`number | null`)

    - **`id`** (`string`, 필수)

    `ContinuousAnnotationConfig`

    - **`name`** (`string`, 필수)

    - **`type`** (`"CONTINUOUS"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection`, 필수)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`lower_bound`** (`number | null`)

    - **`upper_bound`** (`number | null`)

    - **`id`** (`string`, 필수)

    `FreeformAnnotationConfig`

    - **`name`** (`string`, 필수)

    - **`type`** (`"FREEFORM"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection | null`)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`threshold`** (`number | null`)

    - **`lower_bound`** (`number | null`)

    - **`upper_bound`** (`number | null`)

    - **`id`** (`string`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
