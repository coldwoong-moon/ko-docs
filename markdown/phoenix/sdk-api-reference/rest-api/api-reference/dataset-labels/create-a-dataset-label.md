<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/create-a-dataset-label | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 레이블 만들기

`POST /v1/dataset_labels`

## 요청 본문

`application/json`: `CreateDatasetLabelRequestBody`

- **`name`** (`string`, 필수)

    데이터셋 레이블의 이름

    제약: `minLength: 1`

- **`color`** (`string`, 필수)

    레이블을 표시하는 데 사용하는 소문자 16진수 색상 코드(예: '#00cc88')

    제약: `pattern: ^#([0-9a-f]{6})$`

- **`description`** (`string | null`)

    데이터셋 레이블에 대한 선택적 설명

## 응답

### `201`

성공 응답

`application/json`: `CreateDatasetLabelResponseBody`

- **`data`** (`DatasetLabel`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `409`

같은 이름의 데이터셋 레이블이 이미 있음

`text/plain`: `string`

### `422`

잘못된 요청 본문

`text/plain`: `string`
