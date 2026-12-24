<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/users/create-a-new-user | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 새 사용자 만들기

`POST /v1/users`

지정한 설정으로 새 사용자를 만듭니다.

## 요청 본문

`application/json`: `CreateUserRequestBody`

- **`user`** (`LocalUserData | OAuth2UserData | LDAPUserData`, 필수)

    `LocalUserData`

    - **`email`** (`string`, 필수)

    - **`username`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"SYSTEM"`, `"ADMIN"`, `"MEMBER"`, `"VIEWER"`

    - **`auth_method`** (`"LOCAL"`, 필수)

    - **`password`** (`string`)

    `OAuth2UserData`

    - **`email`** (`string`, 필수)

    - **`username`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"SYSTEM"`, `"ADMIN"`, `"MEMBER"`, `"VIEWER"`

    - **`auth_method`** (`"OAUTH2"`, 필수)

    - **`oauth2_client_id`** (`string`)

    - **`oauth2_user_id`** (`string`)

    `LDAPUserData`

    - **`email`** (`string`, 필수)

    - **`username`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"SYSTEM"`, `"ADMIN"`, `"MEMBER"`, `"VIEWER"`

    - **`auth_method`** (`"LDAP"`, 필수)

- **`send_welcome_email`** (`boolean`)

    기본값: `true`

## 응답

### `201`

새로 만든 사용자입니다.

`application/json`: `CreateUserResponseBody`

- **`data`** (`LocalUser | OAuth2User | LDAPUser`, 필수)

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

### `403`

접근 금지

`text/plain`: `string`

### `400`

역할을 찾을 수 없음

`text/plain`: `string`

### `409`

사용자 이름 또는 이메일이 이미 있음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
