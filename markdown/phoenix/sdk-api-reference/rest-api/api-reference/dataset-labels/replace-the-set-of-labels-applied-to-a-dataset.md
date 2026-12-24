<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/replace-the-set-of-labels-applied-to-a-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋에 적용된 레이블 집합 교체하기

`PUT /v1/datasets/{dataset_identifier}/labels`

데이터셋에 적용된 레이블 집합 전체를 교체합니다. 요청에 있지만 현재 적용되지 않은 레이블은 추가하고, 현재 적용되어 있지만 요청에 없는 레이블은 제거합니다. 빈 목록은 모든 레이블을 제거합니다.

## 경로 매개변수

- **`dataset_identifier`** (`string`, 필수)

    데이터셋 식별자로, 데이터셋 ID(GlobalID) 또는 이름입니다.

## 요청 본문

`application/json`: `SetDatasetLabelsRequestBody`

- **`dataset_label_ids`** (`string[]`)

    데이터셋에 적용할 데이터셋 레이블 GlobalID의 전체 집합입니다. 이 목록에 없는 레이블은 데이터셋에서 제거되며, 빈 목록은 모든 레이블을 제거합니다.

## 응답

### `200`

성공 응답

`application/json`: `SetDatasetLabelsForDatasetResponseBody`

- **`data`** (`DatasetLabel[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋 또는 하나 이상의 데이터셋 레이블을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 식별자 또는 요청 본문

`text/plain`: `string`
