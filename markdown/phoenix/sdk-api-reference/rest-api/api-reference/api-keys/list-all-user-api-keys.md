<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/api-keys/list-all-user-api-keys | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 모든 사용자 API 키 목록 조회

`GET /v1/users/api_keys`

조직 전체에서 사람 사용자에게 속한 API 키를 가져옵니다. 시스템 API 키는 제외됩니다. 관리자로 제한됩니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(UserApiKey GlobalID)입니다.

- **`limit`** (`integer`)

    반환할 최대 API 키 수입니다(최대 1000).

    제약: `maximum: 1000`, `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

페이지로 나눈 사용자 API 키와 그 소유자의 목록입니다.

`application/json`: `GetAllUserApiKeysResponseBody`

- **`data`** (`UserApiKey[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`expires_at`** (`string<date-time> | null`)

    - **`user`** (`ApiKeyUser`, 필수)

        - **`id`** (`string`, 필수)

        - **`username`** (`string`, 필수)

        - **`email`** (`string | null`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `401`

인증되지 않음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
