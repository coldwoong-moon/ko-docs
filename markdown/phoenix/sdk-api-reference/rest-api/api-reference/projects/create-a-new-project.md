<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/projects/create-a-new-project | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 새 프로젝트 만들기

`POST /v1/projects`

지정한 설정으로 새 프로젝트를 만듭니다.

## 요청 본문

`application/json`: `CreateProjectRequestBody`

- **`name`** (`string`, 필수)

    제약: `minLength: 1`

- **`description`** (`string | null`)

## 응답

### `200`

새로 만든 프로젝트

`application/json`: `CreateProjectResponseBody`

- **`data`** (`Project`, 필수)

    - **`name`** (`string`, 필수)

        제약: `minLength: 1`

    - **`description`** (`string | null`)

    - **`id`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `409`

충돌

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
