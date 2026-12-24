<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/list-dataset-labels | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 레이블 목록 조회

`GET /v1/dataset_labels`

시스템에 있는 모든 데이터셋 레이블의 목록을 페이지 단위로 가져옵니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(데이터셋 레이블 GlobalID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 데이터셋 레이블 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

성공 응답

`application/json`: `GetDatasetLabelsResponseBody`

- **`data`** (`DatasetLabel[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
