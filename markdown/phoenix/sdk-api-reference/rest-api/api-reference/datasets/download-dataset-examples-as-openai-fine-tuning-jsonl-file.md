<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/download-dataset-examples-as-openai-fine-tuning-jsonl-file | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 예제를 OpenAI 파인튜닝 JSONL 파일로 다운로드하기

`GET /v1/datasets/{id}/jsonl/openai_ft`

## 경로 매개변수

- **`id`** (`string`, 필수)

    데이터셋의 ID

## 쿼리 매개변수

- **`version_id`** (`string | null`)

    데이터셋 버전의 ID(생략하면 최신 버전의 데이터를 반환)

## 응답

### `200`

성공 응답

`text/plain`: `string`

### `403`

접근 금지

`text/plain`: `string`

### `422`

잘못된 데이터셋 또는 버전 ID

`text/plain`: `string`
