<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/filter-expressions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 필터 표현식

UI와 API에서 Python 스타일의 필터 표현식으로 스팬, 트레이스, 세션을 필터링합니다.

필터는 Phoenix가 데이터베이스 쿼리로 컴파일하는 **Python 불리언 표현식**입니다. 필터 표시줄에
입력해 표를 좁히거나, API에 전달해 결과 집합의 범위를 지정하세요.

Phoenix에는 **스팬**, **트레이스**, **세션**에 하나씩 세 가지 필터 언어가 있습니다. 핵심 구문은
같으며, 트레이스 필터와 세션 필터에는 집계와 컴프리헨션이 추가됩니다.

!!! note

    세션 필터에는 Phoenix **19.18.0+**가 필요합니다.

## 필터를 사용할 수 있는 곳

| 인터페이스 | 스팬 필터 | 트레이스 필터 | 세션 필터 |
| :--- | :--- | :--- | :--- |
| UI 필터 표시줄 | 예: 스팬 표(GraphQL 사용) | 예: 트레이스 표(GraphQL 사용) | 예: 세션 표(GraphQL 사용) |
| GraphQL | `filterCondition` 인수 | `traceFilterCondition` 인수 | `sessionFilterCondition` 인수 |
| Python / TypeScript 클라이언트 | 예: `SpanQuery().where(...)`, `POST /v1/spans`로 전송(Python만) | `traces.get_traces(...)` / `getTraces(...)`의 `filter` 인수 | `sessions.list(...)` / `listSessions(...)`의 `filter` 인수 |
| REST 목록 / 검색 엔드포인트 | 개별 쿼리 매개변수만 가능하며 필터 표현식은 없음 | `GET /v1/projects/{project_identifier}/traces`의 `filter` 쿼리 매개변수 | `GET /v1/projects/{project_identifier}/sessions`의 `filter` 쿼리 매개변수 |
| [프로젝트 평가자](../../evaluation/project-evaluators/overview.md) | 스팬 평가자의 **Span filter** | 트레이스 평가자의 **Trace filter** | 세션 평가자의 **Session filter** |

REST 목록 엔드포인트의 스팬 필터 표현식은
[#15099](https://github.com/Arize-ai/phoenix/issues/15099)에서 추적하고 있습니다.

API에서 프로젝트 평가자의 필터는 `filter_condition`입니다. 트레이스 평가자나 세션 평가자는
[평가 지연](../../evaluation/project-evaluators/overview.md#evaluation-delay) 뒤에 필터를 적용하므로, `num_spans` 같은 집계에는 그때까지 받은 모든 스팬이 포함됩니다.

!!! info

    **Experiment Compare** 보기에는 스팬, 트레이스, 세션 필터 언어와 별개로
    실험 실행을 필터링하는 자체 필터 언어가 있습니다.

## 스팬 필터

스팬 필터는 `span_kind`, `latency_ms`, `input.value` 같은 내장 필드로 개별 스팬을
일치시킵니다.

```python
span_kind == 'RETRIEVER'
latency_ms > 100
0.5 < latency_ms < 1000
span_kind in ['LLM', 'RETRIEVER']
span_kind == 'LLM' and 'programming' in input.value
```

이름으로 스팬 **어트리뷰트**에 접근합니다. 내장 필드가 아닌 식별자는 모두 어트리뷰트 경로로
처리되며, `metadata[...]`는 `metadata` 어트리뷰트의 줄임 표기입니다.

```python
attributes['llm.model_name'] == 'gpt-4o'
llm.model_name == 'gpt-4o'
metadata['topic'] == 'programming'
'programming' in metadata['topic']
```

레이블, 점수, 설명으로 **주석**을 필터링합니다. 필드에 대한 `is None`은 주석이 없는 스팬과,
점수가 없는 레이블처럼 주석의 해당 필드에 값이 없는 스팬에 일치합니다.
주석이 없는 스팬만 일치시키려면 조회 앞에 `not`을 사용하세요.

```python
annotations['correctness'].label == 'incorrect'
annotations['hallucination'].score > 0.5
evals['correctness'].label == 'incorrect'
annotations['correctness'].label is None
not annotations['correctness']
```

루트 스팬을 일치시키려면 `parent_span is None`을 사용하세요. 기록된 상위 스팬이 끝내 수신되지
않은 스팬도 포함됩니다. 상위 ID가 아예 없는 스팬만 일치시키려면 `parent_id is None`을 사용하세요.

```python
parent_span is None
parent_span is not None
```

스팬 관련 참고 사항:

- **트레이스 수준 주석:** `trace_annotations["name"]`은 상위 *트레이스*의 주석으로 스팬을
    필터링하며, `annotations`와 같은 `.score` / `.label` / `.explanation` / 존재 여부 구문을
    사용합니다.
- **열거형 값:** `span_kind`나 `status_code`와 비교하는 문자열 리터럴은 자동으로 대문자로
    바뀝니다. `span_kind == 'llm'`과 `span_kind == 'LLM'`은 같은 스팬에 일치합니다.
- **알 수 없는 이름:** 내장 필드가 아닌 이름은 어트리뷰트 경로로 읽으므로, 오타가 있으면
    오류가 발생하지 않고 존재하지 않는 어트리뷰트로 필터링해 아무것도 일치하지 않습니다.

같은 표현식을 스팬 필터 표시줄과 Python 클라이언트의
[`SpanQuery().where(...)`](importing-and-exporting-traces/extract-data-from-spans.md#running-span-queries)
내보내기 경로에서 실행할 수 있습니다.

## 트레이스 필터

트레이스 필터는 `latency_ms` 같은 필드와 스팬에서 집계한 값으로 트레이스 전체를
일치시킵니다. 일치하는 데이터가 없는 집계는 null이 아니라 `0`입니다.

```python
latency_ms > 1000
num_spans > 10 and error_count > 0
token_count_prompt + token_count_completion > 5000
total_cost > 0.25
```

토큰 집계에는 `token_count_prompt`, `token_count_completion`, `token_count_total`이 있습니다. 비용
집계에는 `prompt_cost`, `completion_cost`, `total_cost`가 있습니다. 종류별로 스팬을 세려면
`tool_span_count`와 `llm_span_count`를 사용하세요.

트레이스의 루트 스팬에서 `input`, `output`, 어트리뷰트, `user.id`, `metadata[...]`를 읽습니다.

```python
'refund' in input
output is not None
attributes['llm.model_name'] == 'gpt-4o'
user.id == 'u1'
metadata['topic'] == 'support'
```

`trace_annotations["name"]`을 사용해 이름으로 트레이스 **주석**을 필터링합니다. `.score`,
`.label`, `.explanation`을 노출하며, 이러한 필드가 없는 조회는 주석이 존재하는지
확인합니다.

```python
trace_annotations['quality'].score < 0.5
```

다른 주석 조회를 사용하면 유효성 검사 오류가 트레이스 주석에는 `trace_annotations[...]`를,
스팬 주석에는 `span_annotations` 컬렉션을 안내합니다.

**컴프리헨션**은 트레이스의 스팬, 트레이스 주석, 스팬 주석, 스팬 비용 세부 정보에 대해
조건을 확인하고 집계합니다.

```python
any(span.status_code == 'ERROR' for span in spans)
any(annotation.label == 'incorrect' for annotation in trace_annotations)
any(annotation.score < 0.5 for annotation in span_annotations)
sum(detail.cost for detail in span_cost_details if detail.is_prompt) > 0.10
```

스팬은 `children`과 `parent_span`을 노출하므로 상위-하위 관계로 필터링할 수 있습니다.

```python
any(any(child.status_code == 'ERROR' for child in span.children) for span in spans)
any(span.parent_span.span_kind == 'LLM' and span.span_kind == 'TOOL' for span in spans)
```

트레이스 관련 참고 사항:

- **엄격한 이름:** 어트리뷰트 경로로 폴백하는 스팬 필터와 달리, 알 수 없는 이름은
    "did you mean" 제안과 함께 거부됩니다.
- **루프 변수만 사용:** 컴프리헨션 안에서는 트레이스 수준의 이름을 그대로 쓰지 말고 루프 변수의
    필드(`span.latency_ms`)를 참조하세요.
- 사용할 수 있는 집계, 컬렉션, 요소 필드 이름은 프로젝트마다 다릅니다.
    [필드 이름 찾기](#finding-field-names)를 참고하세요.

## 세션 필터

세션은 한 대화의 트레이스를 묶습니다. 세션 필터는 세션 전체의 **집계 속성**을 테스트하고
**세션 안의 트레이스와 스팬을 검사할** 수 있습니다.

!!! tip

    세션의 각 트레이스는 보통 대화의 한 **턴**, 즉 사용자 메시지와 애플리케이션의 응답에
    해당합니다. 필터를 턴의 관점에서 읽으면 도움이 됩니다. `num_traces > 5`는
    "다섯 턴 초과"를 뜻하고, `for trace in traces`는 모든 턴에 대해 질문합니다.

집계는 세션의 트레이스와 스팬을 합산합니다. 일치하는 데이터가 없는 집계는 null이 아니라
`0`입니다. `0`인 집계로 나누면 오류가 발생하지 않고 아무것도 일치하지 않습니다.

```python
num_traces > 5 and total_cost > 0.50
num_traces_with_error / num_traces > 0.2
duration_ms > 60000
```

세션 수준의 **주석**과 세션의 **루트 스팬** 어트리뷰트 및 입출력을 읽습니다. `first_input`과
`last_output`은 세션의 첫 입력과 최종 출력을 문자열로 나타내며 `==`, `in`, `is None`을
사용합니다. `any_input`과 `any_output`은 세션의 *모든* 입력과 출력에 걸쳐 포함 여부를
테스트하며 `in` / `not in`만 지원합니다.

```python
session_annotations['Quality'].score <= 0.5
session_annotations['Quality'].score is None
attributes['llm.model_name'] == 'gpt-4o'
user.id == 'u1'
'refund' in any_input
'refund' in first_input
last_output is not None
```

**컴프리헨션**은 Python 컴프리헨션 구문을 사용해 세션의 구성 요소에 대해 조건을 확인하고
집계합니다. `any`와 `all`은 예/아니요 질문을 하고, `len`, `sum`, `max`, `min`은 숫자로 축약합니다.

```python
any(span.status_code == 'ERROR' for span in spans)
all(trace.latency_ms < 30000 for trace in traces)
len([span for span in spans if span.span_kind == 'TOOL']) > 3
sum(detail.tokens for detail in span_cost_details if detail.token_type == 'input') > 0
any(a.label == 'correct' for a in span_annotations)
```

`traces` 요소는 자체 `spans`를 노출하므로 한 단계의 중첩으로 턴별 질문을 할 수
있습니다.

```python
any(len([span for span in trace.spans if span.span_kind == 'TOOL']) > 5 for trace in traces)
```

세션 관련 참고 사항:

- **엄격한 이름:** 어트리뷰트 경로로 폴백하는 스팬 필터와 달리, 알 수 없는 이름은
    "did you mean" 제안과 함께 거부됩니다.
- **루프 변수만 사용:** 컴프리헨션 안에서는 세션 수준의 이름을 그대로 쓰지 말고 루프 변수의
    필드(`span.latency_ms`)를 참조하세요.
- 사용할 수 있는 집계, 컬렉션, 요소 필드 이름은 프로젝트마다 다릅니다.
    [필드 이름 찾기](#finding-field-names)를 참고하세요.

## 프로젝트 평가자 결과

[프로젝트 평가자](../../evaluation/project-evaluators/overview.md)는 각 결과를 평가자의 이름을 가진 주석으로
저장합니다. 평가자의 대상에 해당하는 주석 조회로 필터링하세요.

| 평가자 대상 | 필터 탭 | 예 |
| :--- | :--- | :--- |
| 스팬 | **Spans** | `annotations['correctness'].label == 'incorrect'` |
| 트레이스 | **Traces** | `trace_annotations['task-completed'].label == 'false'` |
| 세션 | **Sessions** | `session_annotations['user-friction'].label == 'friction'` |

필터나 샘플링으로 건너뛰는 등의 이유로 평가자가 평가하지 않은 스팬을 찾으려면
`not annotations['correctness']`를 사용하세요.

## 필드 이름 찾기

필드 이름은 프로젝트마다 다릅니다. 어트리뷰트 키와 주석 이름은 데이터에서 나옵니다. 사용할 수
있는 이름을 찾으려면 다음과 같이 하세요.

- **필터 표시줄**에서 입력을 시작하면 프로젝트에서 사용할 수 있는 이름의 자동 완성이
    종류별(필드, 집계, 컬렉션, 어트리뷰트, 주석)로 묶여 표시됩니다.
- 트레이스와 세션의 경우 **`traceFilterVocabulary`**와
    **`sessionFilterVocabulary`** GraphQL 필드를 쿼리해 유효한 이름을 프로그램에서 열거하세요. 스팬
    필터에는 이에 해당하는 엔드포인트가 없으므로 필터 표시줄의 자동 완성을 사용하세요.

## 구문 규칙

별도의 언급이 없으면 이 규칙은 스팬, 트레이스, 세션 필터에 적용됩니다.

- **연산자.** `==` `!=` `<` `<=` `>` `>=`로 비교하고(`0.5 < latency_ms < 1000` 같은
    연쇄 비교 지원), `and` / `or` / `not`으로 조건을 결합하고, `in` / `not in`으로 포함 여부를
    테스트하고, `is None` / `is not None`으로 누락된 값을 확인하고, 숫자 필드에 `+` `-` `*` `/` `%`로
    산술 연산을 합니다(예: `num_traces_with_error / num_traces`,
    `total_cost - prompt_cost`). 전체 표현식은 단순한 값이 아니라 조건이어야 합니다.
- **주석.** 트레이스 필터에서는 `trace_annotations["name"]`을, 세션 필터에서는
    `session_annotations["name"]`을 사용하세요. 스팬 필터는 `annotations["name"]`과
    레거시 별칭인 `evals["name"]`을 사용하며, 상위 트레이스의 주석에 대한
    `trace_annotations["name"]`도 받습니다. 각 조회는 `.score`, `.label`, `.explanation`을 노출하며,
    이러한 필드가 없는 조회는 존재 여부 확인입니다.
- **`in` / `not in`은 대소문자를 무시합니다.** 텍스트에 대한 포함 확인은 대소문자를 구분하지 않습니다.
    `'refund' in first_input`은 `REFUND please`에 일치합니다. 동등 비교(`==` / `!=`)와 리터럴 목록에
    대한 포함 확인(`span_kind in ['LLM']`)은 정확히 일치해야 합니다.
- **누락된 값은 아무것도 일치하지 않습니다.** 값이 없으면 `!=`를 포함해 그 값에 대한 모든 비교가
    거짓입니다. 누락된 값을 일치시키려면 `is None` / `is not None`을 사용하세요(아래 참고 사항 참고).
- **날짜/시간 리터럴에는 시간대 오프셋이 필요합니다.** `start_time > '2026-07-01T00:00:00+00:00'`처럼
    작성하거나 끝에 `Z`를 붙이세요. 오프셋이 없는 리터럴은 모호하므로 거부됩니다.
- **함수 호출.** `float()`과 `str()`은 타입을 알 수 없는 어트리뷰트를 변환합니다. 스팬 필터는
    `int()`도 받으며, `float()`처럼 동작하고 소수점 이하를 버리지 않습니다. 트레이스 및 세션
    컴프리헨션은 축약 함수 `any` / `all` / `len` / `max` / `min` / `sum`을 받습니다. 그 밖의 모든
    함수 및 메서드 호출(예: `name.startswith(...)`, `len(span_id)`)은 거부되며,
    `**`, `//`, 비트 연산자 `&` `|` `^`도 거부됩니다. 문자열은 암시적으로 숫자로
    변환되지 않습니다.

예를 들면 다음과 같습니다.

```python
start_time > '2024-01-01T00:00:00Z'
float(attributes['retry_count']) > 1
```

!!! note

    **누락된 값은 Python과 다르게 동작합니다.** Python에서 `None != 'premium'`은 `True`로
    평가됩니다. 필터에서 `user.tier` 어트리뷰트가 없는 스팬은 다음 표현식 중 *어느 것에도* 일치하지 않습니다.

    ```python
    attributes['user.tier'] == 'premium'
    attributes['user.tier'] != 'premium'
    ```

    값이 누락된 행도 일치시키려면 명시적으로 작성하세요.
    `attributes['user.tier'] != 'premium' or attributes['user.tier'] is None`.

## 다음 단계

- [프로젝트 평가자](../../evaluation/project-evaluators/overview.md): 필터는 평가자가 어떤 스팬, 트레이스, 세션을 평가할지 설정합니다.
- [스팬 쿼리하기](importing-and-exporting-traces/extract-data-from-spans.md): 코드에서 같은 필터를 사용합니다.
