<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/dataset-labels/update-a-dataset-label-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ID로 데이터셋 레이블 업데이트하기

`PATCH /v1/dataset_labels/{label_id}`

데이터셋 레이블의 이름, 색상, 설명 중 일부 또는 전부를 부분 업데이트합니다. 요청 본문에 포함된 필드만 변경되고, 생략한 필드는 그대로 유지됩니다.

## 경로 매개변수

- **`label_id`** (`string`, 필수)

    데이터셋 레이블의 ID

## 요청 본문

`application/json`: `UpdateDatasetLabelRequestBody`

데이터셋 레이블에서 업데이트할 필드입니다. 변경하지 않으려면 필드를 생략하세요.

- **`name`** (`string | null`)

    레이블의 새 이름(null은 거부됨, 이름은 필수)

    제약: `minLength: 1`

- **`color`** (`string | null`)

    레이블의 새 소문자 16진수 색상 코드(null은 거부됨)

    제약: `pattern: ^#([0-9a-f]{6})$`

- **`description`** (`string | null`)

    레이블의 새 설명(null은 설명을 지움)

## 응답

### `200`

성공 응답

`application/json`: `UpdateDatasetLabelResponseBody`

- **`data`** (`DatasetLabel`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

    - **`description`** (`string | null`, 필수)

    - **`color`** (`string`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋 레이블을 찾을 수 없음

`text/plain`: `string`

### `409`

같은 이름의 데이터셋 레이블이 이미 있음

`text/plain`: `string`

### `422`

잘못된 데이터셋 레이블 ID 또는 요청 본문

`text/plain`: `string`
