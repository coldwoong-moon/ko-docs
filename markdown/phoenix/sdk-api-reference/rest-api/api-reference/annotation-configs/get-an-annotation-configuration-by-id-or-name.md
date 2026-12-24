<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotation-configs/get-an-annotation-configuration-by-id-or-name | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID 또는 이름으로 주석 설정 조회

`GET /v1/annotation_configs/{config_identifier}`

## 경로 매개변수

- **`config_identifier`** (`string`, 필수)

    주석 설정의 ID 또는 이름

## 응답

### `200`

성공 응답

`application/json`: `GetAnnotationConfigResponseBody`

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

### `422`

유효성 검사 오류

`application/json`: `HTTPValidationError`

- **`detail`** (`ValidationError[]`)

    - **`loc`** (`(string | integer)[]`, 필수)

    - **`msg`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`input`** (`any`)

    - **`ctx`** (`object`)
