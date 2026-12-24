<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/projects/delete-a-project-by-id-or-name | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID 또는 이름으로 프로젝트 삭제하기

`DELETE /v1/projects/{project_identifier}`

기존 프로젝트와 연결된 모든 데이터를 삭제합니다. 프로젝트 식별자는 프로젝트 ID 또는 프로젝트 이름입니다. 기본 프로젝트는 삭제할 수 없습니다. 참고: 프로젝트 이름을 식별자로 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 응답

### `204`

삭제에 성공하면 콘텐츠를 반환하지 않음

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `409`

다른 작업에서 프로젝트를 사용 중이거나(삭제 재시도 필요), 프로젝트에 평가자의 트레이스가 있음(대신 평가자 삭제 필요)

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
