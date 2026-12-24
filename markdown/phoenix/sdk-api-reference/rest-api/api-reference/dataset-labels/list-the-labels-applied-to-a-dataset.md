<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/list-the-labels-applied-to-a-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋에 적용된 레이블 목록 조회

`GET /v1/datasets/{dataset_identifier}/labels`

## 경로 매개변수

- **`dataset_identifier`** (`string`, 필수)

    데이터셋 식별자로, 데이터셋 ID(GlobalID) 또는 이름입니다.

## 응답

### `200`

성공 응답

`application/json`: `ListDatasetLabelsForDatasetResponseBody`

- **`data`** (`DatasetLabel[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 식별자

`text/plain`: `string`
