<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-datasets/linking-examples-to-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 예제를 원본 스팬에 연결하기(REST)

예제 메타데이터나 원본 스팬 링크를 통해 Phoenix의 REST API로 데이터셋 예제를 출처인 스팬과 트레이스에 다시 연결한 다음, 그 스팬에 평가를 기록합니다.

Phoenix로 트레이스에서 데이터셋을 만들면 각 예제에는 보통 출처인 **스팬**(그리고 트레이스)에
대한 참조가 있습니다. REST API로 예제에서 그 참조를 읽고, 트레이스와 세션을 확인하고,
평가를 스팬에 다시 기록해 관측 가능성 루프를 완성할 수
있습니다.

예제가 원본 스팬을 참조하는 방법은 두 가지이며 읽는 방법이 서로 다릅니다.

- **`metadata`**: 일반적인 경우입니다. 대부분의 데이터셋 구축 흐름(UI의 *From Spans* 작업,
    오류 및 트레이스 분석 도구, 자체 스크립트)은 예제의 `metadata` 안에 자신이 선택한
    키(`trace_id`, `span_id`, `root_span_id`, …)로 스팬 ID와 트레이스 ID를 기록합니다.
    이 ID로 예제를 *필터링할 수 있게* 만드는 유일한 방법이기도 합니다.
- **`source`**: 명시적인 스팬 링크로 예제가 만들어졌을 때만 Phoenix가 채우는
    일급 객체(`span_id` + `span_node_id`)입니다
    ([스팬 링크로 예제 만들기](#create-examples-with-a-span-link) 참고).

!!! info

    어느 방법도 예제 엔드포인트에서 `trace_id`나 `session_id`를 필터링할 수 있는 최상위 필드로
    노출하지 않습니다. 데이터셋이 `metadata`에 저장한 `trace_id`를 읽거나 스팬에서 도출해야
    합니다([트레이스와 세션 확인하기](#resolve-the-trace-and-session) 참고).

아래 예제는 Phoenix의 REST API에 대한 `curl` 요청입니다. 두 가지는 설정에 따라 다릅니다.

- **Base URL** 모든 요청은 Phoenix 서버가 실행 중인 주소로 시작합니다.
    자신의 머신에서 Phoenix를 실행할 때 기본값은 `http://localhost:6006`입니다. Phoenix가
    다른 곳에서 호스팅되면 해당 호스트와 포트로 바꾸세요. Phoenix가 서빙되는 방식과
    이 URL을 찾는 방법은 [셀프 호스팅](https://arize.com/docs/phoenix/self-hosting)을 참고하세요.
- **인증** 로컬 Phoenix에는 기본적으로 인증이 없으므로 이 예제는 자격 증명을 보내지
    않습니다. Phoenix에 인증이 필요하면 [API 키를 만들고](../../settings/api-keys.md)
    모든 요청에 `api_key` 헤더로 전달하세요: `-H 'api_key: <your-api-key>'`.

## 예제에서 연결 정보 읽기

`GET /v1/datasets/{id}/examples`는 모든 예제를 `input`, `output`, `metadata`,
그리고 있는 경우 `source` 객체와 함께 반환합니다.

```bash
curl 'http://localhost:6006/v1/datasets/<dataset_id>/examples' \
  -H 'accept: application/json'
```

**대부분의 데이터셋은 `metadata`에 연결 정보를 담습니다.** 예를 들어 오류 트레이스 분석으로
만든 데이터셋은 자체 키로 ID를 저장합니다.

```json
{
  "id": "RGF0YXNldEV4YW1wbGU6Mjk=",
  "input": { "user_message": "find me a toy for a toddler" },
  "output": { "expected_behavior": "…" },
  "metadata": {
    "trace_id": "502470b1b7580b8df6e0d2f302348247",
    "root_span_id": "49b2b80dd2fbc9d2",
    "error_span_ids": ["a5e5366a5604abb6"]
  }
}
```

정확한 키는 데이터셋을 만든 주체에 따라 다릅니다. 예제 하나를 살펴보고 찾은 키를
사용하세요. `metadata`는 있는 그대로 반환되므로 거기에 저장된 ID는 필터링할 수 있는 링크
역할도 합니다. 클라이언트 측에서 일치시키거나, 저장된 `trace_id`로 스팬 목록을 미리
필터링할 수 있습니다([아래](#resolve-the-trace-and-session) 참고).

**명시적인 스팬 링크로 예제가 만들어졌다면 `source` 객체도 반환됩니다.**

```json
"source": {
  "span_id": "67f6740bbe1ddc3f",
  "span_node_id": "U3Bhbjox"
}
```

- **`source.span_id`**는 [OpenTelemetry 스팬 ID](https://opentelemetry.io/docs/concepts/signals/traces/#span-context)로,
    Phoenix(그리고 같은 트레이스를 보내는 다른 모든 OTel 백엔드)의 스팬으로 돌아가는
    조인 키입니다.
- **`source.span_node_id`**는 GraphQL API가 사용하는 스팬의 Phoenix 전역 ID입니다.

저장된 스팬 링크가 없는 예제는 `source`를 생략하거나 `null`로 반환합니다. 이 경우
`metadata`를 사용하세요.

## 트레이스와 세션 확인하기

이제 (`metadata`나 `source`에서 얻은) 스팬 ID 또는 트레이스 ID가 있습니다. `trace_id`,
`session.id`, 어트리뷰트를 포함한 전체 스팬을 읽으려면 `GET /v1/projects/{project}/spans`로
프로젝트의 스팬을 나열하세요.

**`trace_id`가 있으면**(보통 `metadata`에 있음) 이것으로 필터링합니다. 해당 트레이스의
스팬만 담긴 작고 직접적인 결과가 반환됩니다.

```bash
curl 'http://localhost:6006/v1/projects/<project-name-or-id>/spans?trace_id=502470b1b7580b8df6e0d2f302348247' \
  -H 'accept: application/json'
```

반환된 각 스팬에는 `context.trace_id`, `context.span_id`, 그리고 `attributes`(설정된 경우
OpenInference `session.id`가 있는 곳)가 있습니다. 정확한 스팬을 찾으려면 스팬 ID를
`context.span_id`와 대조하세요.

!!! warning

    이 엔드포인트는 **프로젝트 범위**이지만, 예제의 `metadata`와 `source`는 `span_id`/`trace_id`만
    기록하고 스팬이 어느 프로젝트에 있는지는 기록하지 **않습니다**. 잘못된 프로젝트를 조회하면
    오류가 아니라 스팬이 없는 `200 OK`가 반환됩니다. 트레이스가 캡처된 프로젝트를 사용하세요.
    프로젝트를 모르면 `GET /v1/projects`로 프로젝트를 나열하고 트레이스가 나올 때까지 하나씩
    검색하세요.

**`span_id`만 있으면**(예: `source`에서 얻은 경우), 이 엔드포인트는 `trace_id`, 시간 범위,
이름, 스팬 종류, 어트리뷰트로 필터링하지만 단일 `span_id`로는 필터링하지 **않는다는** 점에
유의하세요. 트레이스 ID가 없으면 프로젝트의 스팬을 페이지별로 넘기면서(응답에
`next_cursor`가 포함됨) 직접 `context.span_id`를 대조해야 하므로, 먼저 시간 범위로 좁히세요.
모든 필터와 커서 기반 페이지 매김은
[스팬 나열](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/list-spans-with-simple-filters-no-dsl)
레퍼런스를 참고하세요.

!!! tip

    REST만 사용하는 워크플로에서 예제를 **`trace_id`나 `session_id`로 조회할 수 있게** 하려면,
    (위의 데이터셋처럼) 생성 시점에 각 예제의 `metadata`에 그 ID를 저장하세요. `metadata`는
    있는 그대로 반환되므로 두 번째 조회 없이 필터링할 수 있는 링크가 됩니다. GraphQL API도
    `DatasetExample → span → context.traceId`와 `session.id` 어트리뷰트를 직접 노출합니다.

## 스팬에 평가 기록하기

(`metadata`, `source` 또는 스팬 목록에서) 스팬의 OpenTelemetry `span_id`를 얻은 뒤에는
`POST /v1/span_annotations`로 평가 결과를 첨부합니다. 자동화된 평가에는 `annotator_kind`를
`LLM`이나 `CODE`로 설정하세요(수동 검토에는 `HUMAN`을 사용합니다).

```bash
curl -X 'POST' \
  'http://localhost:6006/v1/span_annotations?sync=false' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "data": [
      {
        "span_id": "49b2b80dd2fbc9d2",
        "name": "correctness",
        "annotator_kind": "LLM",
        "result": {
          "label": "correct",
          "score": 1,
          "explanation": "The answer matches the reference output."
        }
      }
    ]
  }'
```

`identifier`를 전달하면 반복 호출에서 주석을 업서트하므로 중복을 만들지 않고 평가자를 다시
실행할 수 있습니다. 전체 주석 페이로드와 클라이언트/SDK 예제는
[클라이언트로 주석 달기](../../tracing/how-to-tracing/feedback-and-annotations/capture-feedback.md)를 참고하세요.

## 스팬 링크로 예제 만들기

REST로 데이터셋을 만들고 있으며 (`metadata`에 ID를 저장하는 대신) 일급 `source` 링크를
원하면, **업로드** 엔드포인트에 `inputs`/`outputs`와 나란한 `span_ids` 배열을 전달하세요.
Phoenix가 각 예제에 링크를 저장하므로 이후에 읽을 때 `source` 객체가
반환됩니다.

```bash
curl -X 'POST' \
  'http://localhost:6006/v1/datasets/upload?sync=true' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "action": "create",
    "name": "qa-from-traces",
    "inputs":  [{"question": "What is Phoenix?"}],
    "outputs": [{"answer": "An open-source observability tool."}],
    "metadata": [{}],
    "span_ids": ["67f6740bbe1ddc3f"]
  }'
```

`span_ids` 항목은 [OpenTelemetry 스팬 ID](https://opentelemetry.io/docs/concepts/signals/traces/#span-context)
(16진수, `0x` 접두사 없음)로, 추적 UI의 스팬에서 보는 것과 같은 ID입니다. 원본 스팬이 없는
예제에는 `null`을 사용하세요. UI, CSV, pandas DataFrame 등 데이터셋을 만드는 다른 방법은
[데이터셋 만들기](creating-datasets.md)를 참고하세요.
이 문서의 [스팬에서 만들기](creating-datasets.md#from-spans)
흐름도 `source` 링크를 생성합니다. 전체 요청 스키마는
[데이터셋 업로드](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/upload-dataset-from-json-csv-or-pyarrow)
레퍼런스를 참고하세요.

## 다음 단계

- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전으로 관리하고, 테스트하고, 개선합니다.
- [데이터셋에서 예제 가져오기](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/get-examples-from-a-dataset): 예제 엔드포인트와 `source` 필드에 대한 REST 레퍼런스입니다.
- [스팬 주석 만들기](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/create-span-annotations): 스팬에 평가를 기록하기 위한 REST 레퍼런스입니다.
