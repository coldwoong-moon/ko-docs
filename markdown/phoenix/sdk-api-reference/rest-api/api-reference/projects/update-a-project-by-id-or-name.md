<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/projects/update-a-project-by-id-or-name | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID 또는 이름으로 프로젝트 업데이트하기

`PUT /v1/projects/{project_identifier}`

새 설정으로 기존 프로젝트를 업데이트합니다. 프로젝트 이름은 변경할 수 없습니다. 프로젝트 식별자는 프로젝트 ID 또는 프로젝트 이름입니다. 참고: 프로젝트 이름을 식별자로 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 요청 본문

`application/json`: `UpdateProjectRequestBody`

- **`description`** (`string | null`)

## 응답

### `200`

업데이트된 프로젝트

`application/json`: `UpdateProjectResponseBody`

- **`data`** (`Project`, 필수)

    - **`name`** (`string`, 필수)

        제약: `minLength: 1`

    - **`description`** (`string | null`)

    - **`id`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
