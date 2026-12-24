<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/api-keys/delete-a-user-api-key | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 사용자 API 키 삭제하기

`DELETE /v1/user/api_keys/{api_key_id}`

사용자 API 키를 영구적으로 폐기합니다. 사용자는 자신의 키를 폐기할 수 있고, 관리자는 다른 사용자에게 속한 키를 폐기할 수 있습니다. 키는 즉시 작동을 멈춥니다.

## 경로 매개변수

- **`api_key_id`** (`string`, 필수)

    API 키의 GlobalID입니다.

## 응답

### `204`

삭제에 성공하면 콘텐츠를 반환하지 않음

### `403`

접근 금지

`text/plain`: `string`

### `401`

인증되지 않음

`text/plain`: `string`

### `404`

API 키를 찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
