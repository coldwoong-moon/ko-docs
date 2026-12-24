<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/api-keys/list-system-api-keys | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 시스템 API 키 목록 조회

`GET /v1/system/api_keys`

모든 시스템 API 키를 가져옵니다. 시스템 키는 사람이 아니라 시스템 사용자에게 속하므로 이 엔드포인트는 관리자로 제한됩니다. 키 자체는 복구할 수 없으며 응답에 절대 포함되지 않습니다.

## 응답

### `200`

시스템 API 키입니다.

`application/json`: `GetApiKeysResponseBody`

- **`data`** (`ApiKey[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`expires_at`** (`string<date-time> | null`)

### `403`

접근 금지

`text/plain`: `string`

### `401`

인증되지 않음

`text/plain`: `string`
