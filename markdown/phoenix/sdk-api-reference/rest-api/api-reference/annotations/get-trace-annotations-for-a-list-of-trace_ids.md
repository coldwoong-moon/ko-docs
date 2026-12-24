<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotations/get-trace-annotations-for-a-list-of-trace_ids | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# trace_ids 및/또는 identifier로 필터링한 트레이스 주석 조회

`GET /v1/projects/{project_identifier}/trace_annotations`

`trace_ids`, `identifier` 또는 둘 다로 필터링한 프로젝트의 트레이스 주석을 반환합니다. `trace_ids`와 `identifier` 중 하나 이상을 제공해야 합니다. 둘 다 제공하면 결과는 두 필터의 AND 교집합입니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 식별자로 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 쿼리 매개변수

- **`trace_ids`** (`string[] | null`)

    주석을 가져올 트레이스 ID의 선택적 목록입니다. 생략하면 `identifier`를 제공해야 합니다.

- **`identifier`** (`string[] | null`)

    필터링할 주석 식별자의 선택적 목록입니다. 각 값은 비어 있지 않아야 합니다. 생략하면 `trace_ids`를 제공해야 합니다. `trace_ids`와 함께 사용하면 결과는 두 필터의 AND 교집합입니다.

- **`include_annotation_names`** (`string[] | null`)

    포함할 주석 이름의 선택적 목록입니다. 제공하면 이 이름을 가진 주석만 반환됩니다(허용 목록). 생략하면 응답에 이름과 관계없이 일치하는 모든 행이 포함됩니다(기본적으로 제외되는 주석 이름은 없습니다).

- **`exclude_annotation_names`** (`string[] | null`)

    결과에서 제외할 주석 이름의 선택적 목록입니다.

- **`cursor`** (`string | null`)

    페이지네이션 커서

- **`limit`** (`integer`)

    단일 요청에서 반환할 최대 주석 수

    제약: `maximum: 10000`, `exclusiveMinimum: 0`. 기본값: `10`

## 응답

### `200`

성공 응답

`application/json`: `TraceAnnotationsResponseBody`

- **`data`** (`TraceAnnotation[]`, 필수)

    - **`id`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`source`** (`string`, 필수)

        허용 값: `"API"`, `"APP"`

    - **`user_id`** (`string | null`, 필수)

    - **`name`** (`string`, 필수)

        주석의 이름

    - **`annotator_kind`** (`string`, 필수)

        주석에 사용된 주석자의 종류

        허용 값: `"LLM"`, `"CODE"`, `"HUMAN"`, `"DECISION"`, `"AGENT"`

    - **`result`** (`AnnotationResult | null`)

        주석의 결과

        - **`label`** (`string | null`)

            주석이 할당한 레이블

        - **`score`** (`number | null`)

            주석이 할당한 점수

        - **`explanation`** (`string | null`)

            주석 결과에 대한 설명

    - **`metadata`** (`object | null`)

        주석의 메타데이터

    - **`identifier`** (`string`)

        주석의 식별자입니다. 제공하면 주석이 이미 있는 경우 업데이트합니다.

        기본값: `""`

    - **`trace_id`** (`string`, 필수)

        OpenTelemetry 트레이스 ID(0x 접두사가 없는 16진수 형식)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

프로젝트 또는 트레이스를 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 매개변수

`text/plain`: `string`
