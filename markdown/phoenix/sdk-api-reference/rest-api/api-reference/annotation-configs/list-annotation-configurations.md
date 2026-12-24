<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotation-configs/list-annotation-configurations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 주석 설정 목록 조회

`GET /v1/annotation_configs`

시스템에 있는 모든 주석 설정의 목록을 페이지 단위로 가져옵니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(base64로 인코딩된 주석 설정 ID)

- **`limit`** (`integer`)

    반환할 최대 설정 수

    제약: `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

페이지네이션 정보를 포함한 주석 설정 목록

`application/json`: `GetAnnotationConfigsResponseBody`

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

### `422`

유효성 검사 오류

`application/json`: `HTTPValidationError`

- **`detail`** (`ValidationError[]`)

    - **`loc`** (`(string | integer)[]`, 필수)

    - **`msg`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`input`** (`any`)

    - **`ctx`** (`object`)
