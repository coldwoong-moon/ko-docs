<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/delete-dataset-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 데이터셋 삭제하기

`DELETE /v1/datasets/{id}`

## 경로 매개변수

- **`id`** (`string`, 필수)

    삭제할 데이터셋의 ID입니다.

## 응답

### `204`

성공 응답

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋을 찾을 수 없음

`text/plain`: `string`

### `409`

다른 작업에서 데이터셋을 사용 중임, 삭제 재시도 필요

`text/plain`: `string`

### `422`

잘못된 데이터셋 ID

`text/plain`: `string`
