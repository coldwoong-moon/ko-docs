<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/apply-a-label-to-a-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋에 레이블 적용하기

`PUT /v1/datasets/{dataset_identifier}/labels/{label_id}`

기존 레이블을 데이터셋에 적용합니다. 이 작업은 멱등입니다. 이미 적용된 레이블을 적용하면 아무 작업도 하지 않고 그 레이블을 반환합니다.

## 경로 매개변수

- **`dataset_identifier`** (`string`, 필수)

    데이터셋 식별자로, 데이터셋 ID(GlobalID) 또는 이름입니다.

- **`label_id`** (`string`, 필수)

    적용할 데이터셋 레이블의 ID

## 응답

### `200`

성공 응답

`application/json`: `AddDatasetLabelToDatasetResponseBody`

- **`data`** (`DatasetLabel`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋 또는 데이터셋 레이블을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 식별자 또는 데이터셋 레이블 ID

`text/plain`: `string`
