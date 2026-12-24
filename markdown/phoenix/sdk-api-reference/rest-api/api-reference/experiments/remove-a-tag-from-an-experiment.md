<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/remove-a-tag-from-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험에서 태그 제거하기

`DELETE /v1/experiments/{experiment_id}/tags/{tag_identifier}`

노드 ID 또는 이름으로 식별한 태그를 소유한 실험에서 제거합니다. 이 작업은 멱등이며 다른 실험의 태그를 빼앗지 않습니다. 실험이 현재 태그를 소유하고 있지 않으면 요청은 아무 작업도 하지 않습니다.

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

    실험의 ID

- **`tag_identifier`** (`string`, 필수)

    제거할 태그의 노드 ID 또는 이름

## 응답

### `204`

태그 제거에 성공하면 콘텐츠를 반환하지 않음

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 실험 ID 또는 태그 식별자

`text/plain`: `string`
