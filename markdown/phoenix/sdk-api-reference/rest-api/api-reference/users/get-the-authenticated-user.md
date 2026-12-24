<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/users/get-the-authenticated-user | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 인증된 사용자 조회

`GET /v1/user`

현재 인증된 사용자의 프로필을 반환합니다. 인증이 비활성화되어 있으면 익명 사용자 표현을 반환합니다.

## 응답

### `200`

인증된 사용자의 프로필입니다.

`application/json`: `GetViewerResponseBody`

- **`data`** (`LocalUser | OAuth2User | LDAPUser | AnonymousUser`, 필수)

    `LocalUser`

    - **`id`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`email`** (`string`, 필수)

    - **`username`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"SYSTEM"`, `"ADMIN"`, `"MEMBER"`, `"VIEWER"`

    - **`auth_method`** (`"LOCAL"`, 필수)

    - **`password_needs_reset`** (`boolean`, 필수)

    `OAuth2User`

    - **`id`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`email`** (`string`, 필수)

    - **`username`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"SYSTEM"`, `"ADMIN"`, `"MEMBER"`, `"VIEWER"`

    - **`auth_method`** (`"OAUTH2"`, 필수)

    - **`oauth2_client_id`** (`string`)

    - **`oauth2_user_id`** (`string`)

    - **`profile_picture_url`** (`string`)

    `LDAPUser`

    - **`id`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`email`** (`string`, 필수)

    - **`username`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"SYSTEM"`, `"ADMIN"`, `"MEMBER"`, `"VIEWER"`

    - **`auth_method`** (`"LDAP"`, 필수)

    `AnonymousUser`

    - **`auth_method`** (`"ANONYMOUS"`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `401`

사용자를 찾을 수 없음

`text/plain`: `string`
