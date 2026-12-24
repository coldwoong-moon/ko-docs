<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/list-dataset-versions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 버전 목록 조회

`GET /v1/datasets/{id}/versions`

## 경로 매개변수

- **`id`** (`string`, 필수)

    데이터셋의 ID

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서

- **`limit`** (`integer`)

    한 번에 반환할 최대 데이터셋 버전 수

    제약: `exclusiveMinimum: 0`. 기본값: `10`

## 응답

### `200`

성공 응답

`application/json`: `ListDatasetVersionsResponseBody`

- **`data`** (`DatasetVersion[]`, 필수)

    - **`version_id`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`metadata`** (`object`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
