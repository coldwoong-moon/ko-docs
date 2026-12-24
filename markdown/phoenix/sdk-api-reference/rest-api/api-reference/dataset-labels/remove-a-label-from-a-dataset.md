<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/remove-a-label-from-a-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋에서 레이블 제거하기

`DELETE /v1/datasets/{dataset_identifier}/labels/{label_id}`

레이블 자체는 삭제하지 않고 데이터셋에서 레이블을 제거합니다. 이 작업은 멱등입니다. 적용되지 않은 레이블을 제거하면 아무 작업도 하지 않습니다.

## 경로 매개변수

- **`dataset_identifier`** (`string`, 필수)

    데이터셋 식별자로, 데이터셋 ID(GlobalID) 또는 이름입니다.

- **`label_id`** (`string`, 필수)

    제거할 데이터셋 레이블의 ID

## 응답

### `204`

성공 응답

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 식별자 또는 데이터셋 레이블 ID

`text/plain`: `string`
