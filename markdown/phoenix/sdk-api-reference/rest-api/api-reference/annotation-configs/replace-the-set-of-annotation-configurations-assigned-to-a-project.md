<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotation-configs/replace-the-set-of-annotation-configurations-assigned-to-a-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트에 할당된 주석 설정 집합 교체하기

`PUT /v1/projects/{project_identifier}/annotation_configs`

프로젝트에 할당된 주석 설정 집합 전체를 제공한 집합으로 교체합니다. 서버는 원하는 집합을 현재 집합과 비교합니다. 본문에 있지만 할당되지 않은 설정은 추가하고, 할당되어 있지만 본문에 없는 설정은 제거합니다. 빈 배열은 모든 할당을 지웁니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

## 요청 본문

`application/json`: `SetProjectAnnotationConfigsRequestBody`

- **`annotation_config_ids`** (`string[]`, 필수)

    프로젝트에 할당해야 하는 주석 설정 GlobalID의 전체 집합입니다. 이 목록에 없는 설정은 할당이 해제되며, 빈 목록은 모든 할당을 지웁니다.

## 응답

### `200`

결과로 프로젝트에 할당된 주석 설정 집합

`application/json`: `SetProjectAnnotationConfigsResponseBody`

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
