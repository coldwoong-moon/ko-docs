<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/experiments/create-or-update-evaluation-for-an-experiment-run | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험 실행에 대한 평가 만들기 또는 업데이트하기

`POST /v1/experiment_evaluations`

## 요청 본문

`application/json`: `UpsertExperimentEvaluationRequestBody`

- **`experiment_run_id`** (`string`, 필수)

    평가 중인 실험 실행의 ID

- **`name`** (`string`, 필수)

    평가의 이름

- **`annotator_kind`** (`string`, 필수)

    평가에 사용된 주석자의 종류

    허용 값: `"LLM"`, `"CODE"`, `"HUMAN"`, `"DECISION"`, `"AGENT"`

- **`start_time`** (`string<date-time>`, 필수)

    ISO 형식의 평가 시작 시간

- **`end_time`** (`string<date-time>`, 필수)

    ISO 형식의 평가 종료 시간

- **`result`** (`ExperimentEvaluationResult | null`)

    평가의 결과입니다. result와 error 중 하나를 제공해야 합니다.

    - **`label`** (`string | null`)

        평가가 할당한 레이블

    - **`score`** (`number | null`)

        평가가 할당한 점수

    - **`explanation`** (`string | null`)

        평가 결과에 대한 설명

- **`error`** (`string | null`)

    평가에서 오류가 발생한 경우의 오류 메시지입니다. result와 error 중 하나를 제공해야 합니다.

- **`metadata`** (`object | null`)

    평가의 메타데이터

- **`trace_id`** (`string | null`)

    추적을 위한 선택적 트레이스 ID

## 응답

### `200`

성공 응답

`application/json`: `UpsertExperimentEvaluationResponseBody`

- **`data`** (`UpsertExperimentEvaluationResponseBodyData`, 필수)

    - **`id`** (`string`, 필수)

        업서트된 실험 평가의 ID

### `403`

접근 금지

`text/plain`: `string`

### `404`

실험 실행을 찾을 수 없음

`text/plain`: `string`

### `422`

유효성 검사 오류

`application/json`: `HTTPValidationError`

- **`detail`** (`ValidationError[]`)

    - **`loc`** (`(string | integer)[]`, 필수)

    - **`msg`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`input`** (`any`)

    - **`ctx`** (`object`)
