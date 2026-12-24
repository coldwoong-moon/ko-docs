<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/list-datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 목록 조회

`GET /v1/datasets`

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서

- **`name`** (`string | null`)

    필터링할 선택적 데이터셋 이름

- **`limit`** (`integer`)

    한 번에 반환할 최대 데이터셋 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `10`

## 응답

### `200`

성공 응답

`application/json`: `ListDatasetsResponseBody`

- **`data`** (`Dataset[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`metadata`** (`object`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`example_count`** (`integer`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
