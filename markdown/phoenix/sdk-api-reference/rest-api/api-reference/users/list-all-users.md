<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/users/list-all-users | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 모든 사용자 목록 조회

`GET /v1/users`

시스템에 있는 모든 사용자의 목록을 페이지 단위로 가져옵니다.

## 쿼리 매개변수

- **`cursor`** (`string`)

    페이지네이션 커서(base64로 인코딩된 사용자 ID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 사용자 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

사용자의 목록입니다.

`application/json`: `GetUsersResponseBody`

- **`data`** (`(LocalUser | OAuth2User | LDAPUser)[]`, 필수)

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

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
