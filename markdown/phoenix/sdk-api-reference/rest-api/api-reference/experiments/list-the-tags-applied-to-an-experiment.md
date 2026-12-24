<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/list-the-tags-applied-to-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험에 적용된 태그 목록 조회

`GET /v1/experiments/{experiment_id}/tags`

현재 이 실험을 가리키는 태그를 나열합니다. 태그의 범위는 실험의 데이터셋이므로, 이 실험이 태그를 소유하는 동안에만 여기에 나타납니다.

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

    실험의 ID

## 응답

### `200`

현재 실험에 적용된 태그

`application/json`: `ListExperimentTagsResponseBody`

- **`data`** (`ExperimentTag[]`, 필수)

    - **`id`** (`string`, 필수)

        태그의 노드 ID

    - **`name`** (`string`, 필수)

        태그의 이름

    - **`description`** (`string | null`, 필수)

        태그의 설명

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 실험 ID

`text/plain`: `string`
