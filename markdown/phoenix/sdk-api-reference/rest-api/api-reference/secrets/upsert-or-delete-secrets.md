<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/secrets/upsert-or-delete-secrets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 비밀 업서트하기 또는 삭제하기

`PUT /v1/secrets`

여러 비밀을 원자적으로 한꺼번에 업서트하거나 삭제합니다. `value`가 null이 아닌 항목은 만들거나 업데이트하고, `value: null`인 항목은 삭제합니다. `value` 필드는 모든 항목에 필수이며, 생략하면 422를 반환합니다. 같은 키가 두 번 이상 나타나면 마지막 항목이 우선합니다. 존재하지 않는 키를 삭제하면 별도의 알림 없이 성공합니다. 비밀 값은 응답에 절대 반환되지 않습니다.

## 요청 본문

`application/json`: `UpsertOrDeleteSecretsRequest`

PUT /secrets 엔드포인트의 요청 본문입니다.

- **`secrets`** (`SecretKeyValue[]`, 필수)

    - **`key`** (`string`, 필수)

    - **`value`** (`string | null`, 필수)

        비밀을 만들거나 업데이트하려면 문자열을, 삭제하려면 명시적으로 null을 제공하세요. 이 필드는 필수이며, 생략하면 422를 반환합니다.

## 응답

### `200`

성공 응답

`application/json`: `ResponseBody_UpsertOrDeleteSecretsResult_`

- **`data`** (`UpsertOrDeleteSecretsResult`, 필수)

    업서트된 키와 삭제된 키를 나열하는 결과 페이로드입니다.

    - **`upserted_keys`** (`string[]`, 필수)

    - **`deleted_keys`** (`string[]`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`

### `507`

저장 공간 부족

`text/plain`: `string`
