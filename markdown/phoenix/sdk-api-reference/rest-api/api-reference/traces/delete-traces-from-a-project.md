<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/traces/delete-traces-from-a-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트에서 트레이스 삭제하기

`DELETE /v1/projects/{project_identifier}/traces`

프로젝트나 그 설정은 삭제하지 않고 프로젝트에서 트레이스를 삭제합니다. 시작 시간이 필수 `[start_time, end_time)` 구간 안에 있는 트레이스만 삭제됩니다. 연결된 스팬은 연쇄 삭제되고, 남은 트레이스가 없는 프로젝트 세션도 삭제됩니다. 시간대 정보가 없는 datetime은 UTC로 해석됩니다. 트레이스는 배치 단위로 삭제되며 배치마다 따로 커밋됩니다. 일부 트레이스를 다른 작업이 계속 사용 중이면 409를 반환합니다. 이때 삭제가 일부 이미 완료되었을 수 있으며, 같은 요청을 다시 실행하여 마칠 수 있습니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

## 쿼리 매개변수

- **`start_time`** (`string<date-time>`, 필수)

    필수인 트레이스 시작 시간의 하한이며 경곗값을 포함합니다(ISO 8601).

- **`end_time`** (`string<date-time>`, 필수)

    필수인 트레이스 시작 시간의 상한이며 경곗값을 제외합니다(ISO 8601).

## 응답

### `204`

일치하는 트레이스를 삭제한 뒤 콘텐츠를 반환하지 않음

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `409`

다른 작업에서 일부 트레이스를 사용 중임, 요청 재시도 필요

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
