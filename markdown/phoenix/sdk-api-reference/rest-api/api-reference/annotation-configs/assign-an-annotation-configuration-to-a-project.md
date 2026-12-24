<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotation-configs/assign-an-annotation-configuration-to-a-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트에 주석 설정 할당하기

`PUT /v1/projects/{project_identifier}/annotation_configs/{config_identifier}`

프로젝트에 주석 설정을 할당합니다. 이 작업은 멱등입니다. 이미 할당된 설정을 다시 할당하면 아무 작업도 하지 않고 그 설정을 반환합니다. 프로젝트와 설정은 모두 ID나 이름으로 식별합니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

- **`config_identifier`** (`string`, 필수)

    주석 설정 식별자로, ID 또는 이름입니다.

## 응답

### `200`

프로젝트에 할당된 주석 설정

`application/json`: `AssignAnnotationConfigToProjectResponseBody`

- **`data`** (`CategoricalAnnotationConfig | ContinuousAnnotationConfig | FreeformAnnotationConfig`, 필수)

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

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
