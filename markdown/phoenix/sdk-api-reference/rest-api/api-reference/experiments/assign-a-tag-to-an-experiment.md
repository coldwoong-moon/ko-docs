<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/assign-a-tag-to-an-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험에 태그 할당하기

`POST /v1/experiments/{experiment_id}/tags`

실험에 태그를 할당합니다. 태그의 범위는 실험의 데이터셋이며 각 태그 이름은 하나의 실험을 가리키므로, 같은 데이터셋의 다른 실험이 소유한 태그를 할당하면 태그가 원자적으로 이 실험으로 옮겨집니다. 실험이 이미 소유한 태그를 다시 할당하는 것은 멱등이며 설명을 교체합니다. 예약된 'baseline' 태그를 할당하면 이 실험이 데이터셋의 기준선이 됩니다. 임시 실험은 기준선이 될 수 없습니다.

## 경로 매개변수

- **`experiment_id`** (`string`, 필수)

    실험의 ID

## 요청 본문

`application/json`: `SetExperimentTagRequestBody`

- **`name`** (`string`, 필수)

    할당할 태그의 이름입니다. 예: 'baseline'. 같은 데이터셋의 다른 실험이 이미 이 태그를 소유하고 있으면 태그가 이 실험으로 옮겨집니다.

    제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

- **`description`** (`string | null`)

    태그에 대한 선택적 설명(기존 설명을 교체함)

## 응답

### `200`

현재 실험에 적용된 상태의 태그

`application/json`: `SetExperimentTagResponseBody`

- **`data`** (`ExperimentTag`, 필수)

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

잘못된 실험 ID 또는 요청 본문, 또는 기준선 태그를 지정할 수 없는 임시 실험

`text/plain`: `string`
