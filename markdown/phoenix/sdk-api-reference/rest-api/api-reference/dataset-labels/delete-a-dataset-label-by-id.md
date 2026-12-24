<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/delete-a-dataset-label-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 데이터셋 레이블 삭제하기

`DELETE /v1/dataset_labels/{label_id}`

데이터셋 레이블을 삭제합니다. 레이블이 적용된 모든 데이터셋에서도 레이블이 제거됩니다.

## 경로 매개변수

- **`label_id`** (`string`, 필수)

    데이터셋 레이블의 ID

## 응답

### `204`

성공 응답

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋 레이블을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 레이블 ID

`text/plain`: `string`
