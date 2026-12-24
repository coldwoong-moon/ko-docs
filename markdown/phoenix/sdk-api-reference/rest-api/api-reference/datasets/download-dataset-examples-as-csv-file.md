<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/download-dataset-examples-as-csv-file | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 예제를 CSV 파일로 다운로드하기

`GET /v1/datasets/{id}/csv`

## 경로 매개변수

- **`id`** (`string`, 필수)

    데이터셋의 ID

## 쿼리 매개변수

- **`version_id`** (`string | null`)

    데이터셋 버전의 ID(생략하면 최신 버전의 데이터를 반환)

## 응답

### `200`

성공 응답

`text/csv`: `string`

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
