<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/users/delete-a-user-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 사용자 삭제하기

`DELETE /v1/users/{user_id}`

고유한 GlobalID로 기존 사용자를 삭제합니다.

## 경로 매개변수

- **`user_id`** (`string`, 필수)

    사용자의 GlobalID입니다(예: 'VXNlcjox').

## 응답

### `204`

삭제에 성공하면 콘텐츠를 반환하지 않음

### `403`

기본 관리자 또는 시스템 사용자는 삭제할 수 없음

`text/plain`: `string`

### `404`

사용자를 찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
