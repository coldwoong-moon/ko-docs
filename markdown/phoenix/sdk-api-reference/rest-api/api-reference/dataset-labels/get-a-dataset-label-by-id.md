<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/get-a-dataset-label-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 데이터셋 레이블 조회

`GET /v1/dataset_labels/{label_id}`

## 경로 매개변수

- **`label_id`** (`string`, 필수)

    데이터셋 레이블의 ID

## 응답

### `200`

성공 응답

`application/json`: `GetDatasetLabelResponseBody`

- **`data`** (`DatasetLabel`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋 레이블을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 레이블 ID

`text/plain`: `string`
