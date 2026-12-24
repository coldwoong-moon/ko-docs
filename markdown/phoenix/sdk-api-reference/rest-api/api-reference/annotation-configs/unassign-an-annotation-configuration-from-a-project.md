<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotation-configs/unassign-an-annotation-configuration-from-a-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트에서 주석 설정 할당 해제하기

`DELETE /v1/projects/{project_identifier}/annotation_configs/{config_identifier}`

프로젝트에서 주석 설정의 할당을 해제합니다. 이 작업은 멱등입니다. 현재 할당되지 않은 설정의 할당을 해제하면 아무 작업도 하지 않습니다. 원본 주석 설정은 삭제되지 않습니다. 프로젝트와 설정은 모두 ID나 이름으로 식별합니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다.

- **`config_identifier`** (`string`, 필수)

    주석 설정 식별자로, ID 또는 이름입니다.

## 응답

### `204`

할당 해제에 성공하면 콘텐츠를 반환하지 않음

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
