<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/upload-dataset-from-json-csv-or-pyarrow | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# JSON, JSONL, CSV, PyArrow에서 데이터셋 업로드하기

`POST /v1/datasets/upload`

## 쿼리 매개변수

- **`sync`** (`boolean`)

    true이면 요청을 동기적으로 처리하고 dataset_id가 포함된 JSON을 반환합니다.

    기본값: `false`

## 요청 본문

`application/json`: `object`

- **`action`** (`string`)

    허용 값: `"create"`, `"append"`, `"update"`

- **`name`** (`string`, 필수)

- **`description`** (`string`)

- **`inputs`** (`object[]`, 필수)

- **`outputs`** (`object[]`)

- **`metadata`** (`object[]`)

- **`splits`** (`(string | string[] | null)[]`)

    예제별 분할: 문자열, 문자열 배열 또는 null

- **`span_ids`** (`(string | null)[]`)

    예제를 스팬에 다시 연결하기 위한 스팬 ID

- **`example_ids`** (`(string | null)[]`)

    예제별 선택적 예제 ID입니다. 제공하면 예제의 안정적인 공개 ID로 사용됩니다.

`multipart/form-data`: `object`

- **`action`** (`string`)

    허용 값: `"create"`, `"append"`, `"update"`

- **`name`** (`string`, 필수)

- **`description`** (`string`)

- **`input_keys[]`** (`string[]`, 필수)

- **`output_keys[]`** (`string[]`, 필수)

- **`metadata_keys[]`** (`string[]`)

- **`split_keys[]`** (`string[]`)

    사용 중단됨: 대신 split_key를 사용하세요. 예제를 분할에 자동 할당하기 위한 열 이름

- **`split_key`** (`string`)

    행별 분할 이름(일반 문자열 또는 JSON 목록)이 들어 있는 단일 열 이름

- **`flatten_keys[]`** (`string[]`)

    객체 값을 선택한 버킷으로 평탄화해야 하는 열 이름

- **`span_id_key`** (`string`)

    예제를 스팬에 다시 연결하기 위한 스팬 ID의 열 이름

- **`example_id_key`** (`string`)

    예제의 안정적인 ID가 들어 있는 열 이름입니다. 제공하면 ID가 일치하는 예제는 콘텐츠가 변경될 때 제자리에서 업데이트됩니다.

- **`file`** (`string<binary>`, 필수)

## 응답

### `200`

성공 응답

`application/json`: `UploadDatasetResponseBody | null`

- **`data`** (`UploadDatasetData`, 필수)

    - **`dataset_id`** (`string`, 필수)

    - **`version_id`** (`string`, 필수)

    - **`num_created_examples`** (`integer`, 필수)

    - **`num_updated_examples`** (`integer`, 필수)

    - **`num_deleted_examples`** (`integer`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `409`

지정한 이름의 데이터셋이 이미 있음(action=create)

`text/plain`: `string`

### `422`

잘못된 요청 본문

`text/plain`: `string`
