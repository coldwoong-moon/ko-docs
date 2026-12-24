<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/api-keys/create-an-api-key-for-the-authenticated-user | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 인증된 사용자의 API 키 만들기

`POST /v1/user/api_keys`

현재 인증된 사용자의 개인 API 키를 만듭니다. 키는 사용자의 역할을 상속하므로 사용자가 이미 가진 것보다 더 많은 접근 권한을 부여하지 않습니다. 만들려면 액세스 토큰 세션이 필요하며, API 키로는 대체 키를 발급할 수 없습니다. 응답에는 키 자체가 포함되며, 이 키는 한 번만 표시되고 이후에는 다시 가져올 수 없습니다.

## 요청 본문

`application/json`: `CreateApiKeyRequestBody`

- **`data`** (`ApiKeyData`, 필수)

    - **`name`** (`string`, 필수)

        사람이 읽을 수 있는 API 키의 이름입니다.

    - **`description`** (`string | null`)

        API 키의 용도에 대한 선택적 설명입니다.

    - **`expires_at`** (`string<date-time> | null`)

        API 키가 만료되는 시점입니다. 생략하면 키가 만료되지 않습니다.

## 응답

### `201`

키 자체를 포함한 새로 만든 API 키입니다.

`application/json`: `CreateApiKeyResponseBody`

- **`data`** (`CreatedApiKey`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`expires_at`** (`string<date-time> | null`)

    - **`key`** (`string`, 필수)

        API 키입니다. 이 값은 이때만 반환되며, 목록 엔드포인트에서 복구할 수 없습니다.

### `403`

접근 금지

`text/plain`: `string`

### `401`

인증되지 않음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`

### `507`

저장 공간 부족

`text/plain`: `string`
