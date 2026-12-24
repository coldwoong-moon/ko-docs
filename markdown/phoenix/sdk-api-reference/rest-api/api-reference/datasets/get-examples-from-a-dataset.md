<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/get-examples-from-a-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋의 예제 조회

`GET /v1/datasets/{id}/examples`

## 경로 매개변수

- **`id`** (`string`, 필수)

    데이터셋의 ID

## 쿼리 매개변수

- **`version_id`** (`string | null`)

    데이터셋 버전의 ID(생략하면 최신 버전의 데이터를 반환)

- **`split`** (`string[] | null`)

    필터링할 데이터셋 분할 식별자(GlobalID 또는 이름)의 목록

## 응답

### `200`

성공 응답

`application/json`: `ListDatasetExamplesResponseBody`

- **`data`** (`ListDatasetExamplesData`, 필수)

    - **`dataset_id`** (`string`, 필수)

    - **`version_id`** (`string`, 필수)

    - **`filtered_splits`** (`string[]`)

    - **`examples`** (`DatasetExample[]`, 필수)

        - **`id`** (`string`, 필수)

        - **`node_id`** (`string`, 필수)

        - **`input`** (`object`, 필수)

        - **`output`** (`object`, 필수)

        - **`metadata`** (`object`, 필수)

        - **`updated_at`** (`string<date-time>`, 필수)

        - **`source`** (`DatasetExampleSource | null`)

            - **`span_id`** (`string`, 필수)

            - **`span_node_id`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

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
