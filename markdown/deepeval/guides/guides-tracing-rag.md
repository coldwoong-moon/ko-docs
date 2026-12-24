<!-- 원문: https://deepeval.com/guides/guides-tracing-rag | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 애플리케이션 추적하기

**LLM 추적** 은 애플리케이션의 전체 실행 그래프를 그려 모든 단계의 입력, 출력, 지연 시간, 토큰 사용량을 모니터링하는 일입니다. 파이프라인의 함수를 `deepeval`의 `@observe` 데코레이터로 감싸면, 기반 시스템에 지연 시간을 더하지 않고 애플리케이션 실행의 구조화된 트리를 자동으로 기록합니다. 이 안내서는 단일 턴 및 검색 증강 생성(RAG) 애플리케이션의 추적을 다룹니다.

!!! info "Info"
    **추적(trace)** 은 단일 요청의 전체 수명 주기(사용자 입력에서 최종 출력까지)를 나타내고, **스팬(span)** 은 그 추적 안의 단일 함수 호출(데이터베이스 검색이나 LLM 생성 등)을 나타냅니다. 추적은 부모-자식 계층으로 배열된 여러 스팬으로 구성됩니다.

```mermaid
flowchart TD
    T["Trace<br/>(one complete request)"]
    T --> R["Root Span<br/>answer_user_query()<br/>type: agent"]
    R --> S1["Child Span<br/>retrieve_context()<br/>type: retriever"]
    R --> S2["Child Span<br/>generate_response()<br/>type: llm"]

    S1 --> S1a["input: user query<br/>output: [doc1, doc2]<br/>latency: 42ms"]
    S2 --> S2a["model: gpt-4o<br/>input_tokens: 312<br/>output_tokens: 89<br/>latency: 1.2s"]

    style T fill:#4A90D9,color:#fff,stroke:none
    style R fill:#6B7280,color:#fff,stroke:none
    style S1 fill:#10B981,color:#fff,stroke:none
    style S2 fill:#8B5CF6,color:#fff,stroke:none
    style S1a fill:#F3F4F6,color:#374151,stroke:#D1D5DB
    style S2a fill:#F3F4F6,color:#374151,stroke:#D1D5DB
```

## LLM 파이프라인의 흔한 함정

LLM 애플리케이션이 나쁜 응답을 만들 때 최종 출력만으로는 *왜* 실패했는지 거의 알 수 없습니다. 추적이 없으면 애플리케이션이 블랙박스로 동작하여, 중간 단계를 자신 있게 디버깅하거나 평가할 수 없습니다.

### 모놀리식 함수

많은 LLM 애플리케이션은 프롬프트 형식 지정, 벡터 검색, LLM 생성이 명확한 경계 없이 순차적으로 일어나는 모놀리식 함수로 만들어집니다. 이 단계들을 한데 묶으면 중간 상태가 사라집니다.

1. **입력 처리**: 사용자의 원시 쿼리를 검색 쿼리로 변환합니다.
2. **컨텍스트 검색**: 벡터 저장소에서 외부 지식을 가져옵니다.
3. **생성**: LLM이 검색된 컨텍스트를 바탕으로 응답을 만듭니다.

다음은 모놀리식 함수에서 추적이 답하고자 하는 핵심 질문입니다.

- **검색기가 올바른 컨텍스트를 가져오나요?** 검색 단계가 관련 없는 문서를 가져오면 LLM은 올바른 답변을 생성할 수 없습니다.
- **프롬프트 형식이 올바른가요?** 형식이 잘못된 프롬프트 문자열이나 빠진 변수는 모델을 혼란스럽게 합니다.
- **어떤 구성 요소가 지연을 일으키나요?** 느린 응답이 벡터 검색, 외부 API, LLM 생성 자체 중 무엇 때문인지 알아야 합니다.

### 조용한 실패

복잡한 파이프라인에서는 구성 요소가 명확한 시스템 오류를 발생시키지 않고 실패하거나 최적이 아닌 결과를 반환할 수 있습니다. 애플리케이션은 계속 실행되고 마지막 LLM 호출이 이를 메우려 시도하며, 그 결과 환각이 생기는 경우가 많습니다.

1. **컨텍스트 잘림**: 검색된 문서가 컨텍스트 윈도를 초과해 조용히 버려집니다.
2. **빈 검색 결과**: 벡터 데이터베이스가 결과를 하나도 반환하지 않아 LLM이 추측해야 합니다.
3. **잘못된 형식의 JSON**: LLM이 요청받은 JSON 스키마 대신 문자열을 출력합니다.

다음은 조용한 실패에 관해 추적이 답하고자 하는 핵심 질문입니다.

- **데이터베이스가 기대한 데이터를 반환했나요?** 쿼리가 오류를 발생시키는 대신 빈 리스트나 일반적인 대체 메시지를 반환할 수 있습니다.
- **LLM이 인수를 환각했나요?** 모델이 검색된 컨텍스트에 실제로 존재하지 않는 ID나 매개변수를 추측할 수 있습니다.

## 추적 설정하기

개별 함수를 계측하기 전에 전역 추적 관리자를 구성해야 합니다. 이 일회성 설정 단계에서 추적을 수집하고, 샘플링하고, 내보내는 방식을 정합니다.

### LLM 클라이언트 자동 패치하기

추적 관리자의 가장 강력한 기능은 자동 패치입니다. 초기화된 LLM 클라이언트를 구성에 전달하면 `deepeval`이 `chat.completions.create`(OpenAI)나 `messages.create`(Anthropic) 호출을 자동으로 가로챕니다. 직접 계측하지 않아도 모델 이름, 입력 토큰 수, 출력 토큰 수, 원시 메시지가 기록됩니다.

```python title="main.py"
from openai import OpenAI
from deepeval.tracing import trace_manager

client = OpenAI()

trace_manager.configure(
    openai_client=client,
)
```

!!! note "Note"
    지원되지 않는 클라이언트에서는 `update_llm_span()`을 사용해 토큰 수와 모델 이름을 직접 기록하여 비용과 사용량 지표를 남길 수 있습니다.

### Confident AI에 연결하기(선택 사항)

추적을 Confident AI로 내보내고 비동기 평가를 실행하려면 Confident AI API 키를 제공하세요. 키가 없으면 추적은 로컬에서만 수집됩니다. 터미널에서 `deepeval login`을 실행해 인증하거나 `CONFIDENT_API_KEY` 환경 변수를 설정하세요.

```bash
export CONFIDENT_API_KEY="your-confident-api-key"
```

### 환경과 샘플링 구성하기

트래픽이 많은 운영 환경에서는 모든 요청을 추적할 필요가 없을 수 있습니다. `sampling_rate` 매개변수(`0.0`과 `1.0` 사이의 실수)로 추적의 양을 제어하고, `environment` 매개변수(`"development"`, `"staging"` 또는 `"production"`)로 태그를 붙일 수 있습니다.

```python title="main.py"
trace_manager.configure(
    openai_client=client,
    environment="production",
    sampling_rate=0.1 # Only trace 10% of requests
)
```

!!! tip "Tip"
    개발과 테스트에서는 디버깅 중에 추적을 놓치지 않도록 항상 `sampling_rate`를 `1.0`(기본값)으로 두세요.

### 민감한 데이터 마스킹하기

기본적으로 모든 함수 입력과 출력은 그대로 기록됩니다. 애플리케이션이 사용자 이메일, 이름, 금융 데이터 같은 개인 식별 정보(PII)를 처리한다면, 데이터가 직렬화되어 내보내지기 전에 정제하는 마스킹 함수를 제공해야 합니다.

```python title="main.py"
def redact_pii(data):
    if isinstance(data, str) and "@" in data:
        return "[EMAIL REDACTED]"
    return data

trace_manager.configure(
    mask=redact_pii,
)
```

마스크 함수는 모든 스팬 입력과 출력이 애플리케이션을 떠나기 전에 적용됩니다. 원시 값을 받아 정제된 버전을 반환해야 합니다.

## LLM 파이프라인 계측하기

`deepeval` 추적 시스템의 핵심은 `@observe` 데코레이터입니다. 이 데코레이터를 함수에 적용하면 `deepeval`이 자동으로 함수 호출을 가로채, 인수를 스팬 `input`으로 기록하고, 반환 값을 스팬 `output`으로 기록하고, 정확한 실행 지연 시간을 계산합니다.

더 중요한 점은 `deepeval`이 기본적으로 호출 스택을 이해한다는 것입니다. 데코레이터가 붙은 함수가 다른 데코레이터가 붙은 함수를 호출하면, 직접 스레드를 연결하거나 전역 변수를 사용하지 않아도 자동으로 부모-자식 스팬 계층으로 중첩됩니다.

표준 검색 증강 생성(RAG) 파이프라인을 계측하는 방법은 다음과 같습니다.

```python title="rag_pipeline.py"
from deepeval.tracing import observe

@observe(type="retriever")
def retrieve_context(query: str) -> list:
    # Simulated vector database search
    return ["DeepEval traces parent-child execution automatically."]

@observe(type="llm")
def generate_response(query: str, context: list) -> str:
    # Simulated LLM generation (auto-patched)
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": f"Context: {context} Query: {query}"}]
    )
    return response.choices[0].message.content

@observe # Root span (no type required)
def answer_user_query(user_query: str) -> str:
    context = retrieve_context(user_query)
    return generate_response(user_query, context)
```

`answer_user_query()`가 실행되면 `deepeval`이 루트 추적을 만듭니다. 그 추적 안에서 `retriever` 스팬이 먼저 실행되고 이어서 `llm` 스팬이 실행됩니다.

!!! tip "Tip"
    항상 `type` 매개변수(`llm`, `retriever`, `tool` 또는 `agent`)를 명시적으로 정의하세요. 타입이 지정된 스팬은 구성 요소에 특화된 평가 지표(`llm` 스팬의 `FaithfulnessMetric`과 `AnswerRelevancyMetric`, `retriever` 스팬의 컨텍스트 지표)를 사용할 수 있게 하고, 추적을 내보낼 때 모델, 토큰 비용, 검색 설정 같은 타입별 필드를 담습니다.

## 동적 컨텍스트 추적하기

`@observe`는 명시적인 함수 입력과 출력을 처리하지만, 복잡한 애플리케이션은 평가에 중요하면서도 함수가 정식으로 반환하지 않는 내부 변수를 생성하는 경우가 많습니다.

예를 들어 검색기 함수가 문서를 가져오지만, 환각을 평가하려면 생성 함수에 바로 그 문서가 필요할 수 있습니다. 이런 동적 컨텍스트는 `update_current_span()`을 사용해 직접 추적해야 합니다.

```python title="rag_pipeline.py"
from deepeval.tracing import observe, update_current_span

@observe(type="retriever")
def retrieve_context(query: str) -> list:
    results = vector_store.search(query, k=3)
    documents = [res.text for res in results]

    # Attach the retrieved documents directly to the current span
    update_current_span(
        retrieval_context=documents,
        metadata={"chunk_size": 512, "embedder": "text-embedding-3-small"}
    )

    return documents
```

데코레이터가 붙은 함수 *안에서* `update_current_span()`을 호출하면 활성 스팬에 데이터를 직접 주입합니다.

### `update_current_span()` 매개변수

| 매개변수 | 타입 | 목적 |
| --- | --- | --- |
| `input` | `Any` | 자동으로 기록된 함수 입력을 재정의 |
| `output` | `Any` | 자동으로 기록된 함수 출력을 재정의 |
| `retrieval_context` | `List[str]` | 벡터 저장소에서 검색된 청크. RAG 지표에 필수 |
| `context` | `List[str]` | 스팬의 정답 컨텍스트 |
| `expected_output` | `str` | 이상적인 출력. 정확성 지표의 정답으로 사용 |
| `tools_called` | `List[ToolCall]` | 이 스팬 동안 LLM이 호출한 도구 |
| `expected_tools` | `List[ToolCall]` | LLM이 호출*했어야 하는* 도구. 도구 정확성 지표에 사용 |
| `metadata` | `Dict[str, Any]` | 필터링과 디버깅을 위한 자유 형식 키-값 쌍 |
| `name` | `str` | 스팬 이름을 재정의(기본값은 함수 이름) |

이 매개변수를 사용하면 어떤 추적 안에서든 스팬에 어트리뷰트를 직접 설정할 수 있습니다. 애플리케이션의 특수한 함수 안에서 데이터를 기록하는 데 특히 유용합니다.

### 추적 수준 메타데이터

활성 스팬만이 아니라 전체 실행 그래프에 메타데이터를 덧붙이려면 `update_current_trace()`를 사용할 수도 있습니다. 사용자 세션, 애플리케이션 버전, A/B 테스트 플래그를 추적하는 데 매우 유용합니다.

```python title="rag_pipeline.py"
from deepeval.tracing import observe, update_current_trace

@observe
def answer_user_query(user_query: str, user_plan: str) -> str:
    update_current_trace(
        tags=["rag-v2"],
        metadata={"user_plan": user_plan}
    )
    context = retrieve_context(user_query)
    return generate_response(user_query, context)
```

### `update_current_trace()` 매개변수

`update_current_trace()` 함수를 사용하면 애플리케이션의 최상위 실행에 적용되는 추적 수준에서 어트리뷰트를 설정할 수 있습니다.

| 매개변수 | 타입 | 목적 |
| --- | --- | --- |
| `name` | `Optional[str]` | 추적 이름을 재정의 |
| `tags` | `Optional[List[str]]` | 추적을 분류하고 필터링하기 위한 태그 |
| `metadata` | `Optional[Dict[str, Any]]` | 디버깅과 필터링을 위한 자유 형식 키-값 쌍 |
| `thread_id` | `Optional[str]` | 관련된 추적(예: 대화 스레드)을 묶기 위한 식별자 |
| `input` | `Optional[Any]` | 추적 입력을 재정의 |
| `output` | `Optional[Any]` | 추적 출력을 재정의 |
| `retrieval_context` | `Optional[List[str]]` | 검색된 청크(RAG 평가 지표에 사용) |
| `context` | `Optional[List[str]]` | 정답 참조 컨텍스트 |
| `expected_output` | `Optional[str]` | 정확성 평가를 위한 이상적인 출력 |
| `tools_called` | `Optional[List[ToolCall]]` | 실행 중에 실제로 호출된 도구 |
| `expected_tools` | `Optional[List[ToolCall]]` | 호출될 것으로 기대하는 도구(도구 정확성 평가용) |
| `test_case` | `Optional[LLMTestCase]` | 테스트 케이스에서 여러 필드를 한꺼번에 할당 |

## 추적으로 파이프라인 평가하기

`deepeval`의 추적을 다른 추적 및 계측 프레임워크와 구분 짓는 것은 추적이 단순한 로그가 아니라는 점입니다. 추적은 연구로 뒷받침되는 실제 평가 지표를 파이프라인의 구성 요소에 직접 실행하기 위한 데이터 원천입니다. 대부분의 추적 도구는 가시성에서 멈춥니다. `deepeval`은 더 나아가, 실행 그래프가 기록되면 그것을 평가할 수 있습니다.

### 구성 요소 수준 평가

파이프라인의 최종 출력만 평가하는 대신, `deepeval` 지표를 특정 스팬에 직접 연결해 구성 요소를 따로 평가할 수 있습니다. 로컬 개발 중에는 인스턴스로 만든 지표를 `@observe` 데코레이터의 `metrics` 매개변수에 전달합니다. 함수 실행이 끝나면 `deepeval`이 스팬 데이터를 가로채 지정한 지표를 로컬에서 즉시 실행하므로 별도의 평가 단계가 필요 없습니다.

```python title="rag_pipeline.py"
from deepeval.tracing import observe
from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric

relevancy_metric = AnswerRelevancyMetric(threshold=0.7)
faithfulness_metric = FaithfulnessMetric(threshold=0.8)

@observe(type="llm", metrics=[relevancy_metric, faithfulness_metric])
def generate_response(query: str, context: list) -> str:
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": f"Context: {context} Query: {query}"}]
    )
    return response.choices[0].message.content
```

이제 `EvaluationDataset`의 `evals_iterator`를 사용해 함수를 호출하여, 미리 정의한 입력에 대해 구성 요소 평가를 실행하세요

```python
from deepeval.dataset import EvaluationDataset, Golden

dataset = EvaluationDataset(goldens=[
    Golden(input="..."),
    ...
])

for golden in dataset.evals_iterator():
    generate_response(golden.input)
```

`generate_response()`가 실행되면 `deepeval`이 함수의 `input`(쿼리), `output`(응답), 스팬에 연결된 `retrieval_context`를 자동으로 추출해 두 지표에 모두 넣어 줍니다. 지표가 임곗값에 미달하면 코드를 푸시하기도 전에 로컬 추적 출력에 즉시 강조 표시됩니다.

!!! note "Note"
    `metrics` 매개변수로 지표를 실행하는 것은 블로킹 작업입니다. 지표가 LLM 심사자를 사용해 로컬에서 스팬을 평가하므로 평가가 완료될 때까지 실행이 멈춥니다. 개발 및 테스트 환경에서만 사용하도록 만들어졌습니다.

### 종단 간 평가

구성 요소 수준 지표는 개별 스팬을 따로 평가하지만, 사용자의 원래 질문을 고려했을 때 최종 답변이 정확했는지처럼 전체 요청을 처음부터 끝까지 평가해야 할 때도 있습니다. 대신 루트 스팬에 지표를 연결하면 됩니다.

```python title="rag_pipeline.py"
from deepeval.tracing import observe

@observe
def answer_user_query(user_query: str) -> str:
    context = retrieve_context(user_query)
    return generate_response(user_query, context)
```

이제 `EvaluationDataset`의 `evals_iterator`를 지표와 함께 사용해 함수를 호출하여 종단 간 평가를 실행하세요

```python
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import GEval
from deepeval.test_case import SingleTurnParams

correctness_metric = GEval(
    name="Correctness",
    criteria="Determine whether the actual output is factually correct based on the expected output.",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
    threshold=0.7,
)

dataset = EvaluationDataset(goldens=[
    Golden(input="..."),
    ...
])

for golden in dataset.evals_iterator(metrics=[correctness_metric]):
    generate_response(golden.input)
```

!!! tip "Tip"
    파이프라인이 *어디에서* 실패하는지 진단하려면 (`retriever`와 `llm` 스팬에) 구성 요소 수준 지표를 사용하세요. 파이프라인이 사용자에게 성공적인지 측정하려면 종단 간 지표를 사용하세요. 둘은 함께 사용할 때 가장 유용합니다.

## 로컬에서 원시 추적에 접근하기

Confident AI 없이 `deepeval`을 사용하더라도 추적은 메모리에 수집되며 일반 Python 딕셔너리로 사용할 수 있습니다. 이를 통해 외부 의존성 없이 추적을 자체 저장소에 기록하거나, 자체 분석 시스템으로 보내거나, 프로그래밍 방식으로 살펴볼 수 있습니다.

데코레이터가 붙은 함수를 호출한 뒤 `trace_manager`를 사용해 기록된 모든 추적을 가져오세요.

```python title="rag_pipeline.py"
from deepeval.tracing import trace_manager

# Run your pipeline as normal
answer_user_query("What are the visa requirements for Japan?")

# Retrieve all traces captured in this process as dictionaries
traces = trace_manager.get_all_traces_dict()

for trace in traces:
    print(trace)
```

반환된 리스트의 각 딕셔너리는 완전한 추적 하나를 나타내며, 중첩된 모든 스팬과 그 입력, 출력, 지연 시간 값, 타입, 그리고 `update_current_span()`이나 `update_current_trace()`로 연결한 메타데이터를 포함합니다. 구조는 Confident AI로 보내는 것을 정확히 반영하므로, 자체 데이터 저장소에 인덱싱하거나, 로깅 파이프라인으로 전달하거나, 사용자 지정 대시보드를 만드는 데 사용할 수 있습니다.

!!! tip "Tip"
    `trace_manager.get_all_traces_dict()`는 프로세스가 시작된 뒤 수집된 모든 추적을 반환합니다. 추적을 Confident AI로 보내지 않는 오래 실행되는 서버에서는 메모리를 비우기 위해 주기적으로 `trace_manager.clear_traces()`를 호출하세요.

## 프레임워크 통합

이미 **LlamaIndex** 나 **LangChain** 으로 RAG 파이프라인을 만들고 있다면, deepeval은 설정 코드 몇 줄만으로 검색기 스팬, LLM 스팬, 검색 컨텍스트를 기록하며 애플리케이션을 자동으로 계측하는 네이티브 통합을 제공합니다. `@observe` 데코레이터를 직접 붙일 필요가 없습니다.

<!-- -->

=== "LlamaIndex"

    인덱스를 만들기 전에 `instrument_llama_index`를 한 번 호출하세요. 그러면 deepeval이 LlamaIndex의 내부 이벤트 시스템에 연결되어 모든 LLM 호출과 함께 모든 검색 작업을 자동으로 기록합니다(검색된 노드는 검색기 스팬에 `retrieval_context`로 저장됩니다).

    ```python title="main.py"
    import llama_index.core.instrumentation as instrument

    from llama_index.core import VectorStoreIndex, SimpleDirectoryReader

    from deepeval.integrations.llama_index import instrument_llama_index

    # One-line setup: auto-instruments all retrieval and LLM spans
    instrument_llama_index(instrument.get_dispatcher())

    documents = SimpleDirectoryReader("data/").load_data()
    index = VectorStoreIndex.from_documents(documents)
    query_engine = index.as_query_engine()

    # Retrieval context is automatically captured in the retriever span
    response = query_engine.query("What are the visa requirements for Japan?")
    print(response)
    ```

=== "LangChain"

    체인을 호출할 때 `config`에 `CallbackHandler` 인스턴스를 전달하세요. deepeval이 검색기의 시작 및 종료 이벤트를 가로채, 쿼리와 검색된 문서가 담긴 `RetrieverSpan`을 자동으로 만듭니다.

    ```python title="main.py"
    from langchain.chat_models import init_chat_model
    from langchain_openai import OpenAIEmbeddings
    from langchain_community.vectorstores import Chroma
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.output_parsers import StrOutputParser
    from langchain_core.runnables import RunnablePassthrough

    from deepeval.integrations.langchain import CallbackHandler

    vectorstore = Chroma.from_texts(
        ["Japan requires a valid passport and tourist visa for many nationalities."],
        OpenAIEmbeddings(),
    )
    retriever = vectorstore.as_retriever()

    prompt = ChatPromptTemplate.from_template(
        "Answer the question based on the following context:\n{context}\n\nQuestion: {question}"
    )

    chain = (
        {"context": retriever, "question": RunnablePassthrough()}
        | prompt
        | init_chat_model("openai:gpt-4o-mini")
        | StrOutputParser()
    )

    # Pass CallbackHandler as config — retriever spans are captured automatically
    result = chain.invoke(
        "What are the visa requirements for Japan?",
        config={"callbacks": [CallbackHandler()]},
    )
    print(result)
    ```

<!-- -->

!!! note "Note"
    여기에 나온 통합은 최소한의 추적 예제입니다. 특정 스팬에 평가 지표를 연결하고 구성 요소 수준 평가를 실행하는 것을 포함한 전체 옵션은 [LlamaIndex 통합 문서](https://deepeval.com/integrations/llamaindex)와 [LangChain 통합 문서](https://deepeval.com/integrations/langchain)를 참고하세요.

## 운영 환경에서 실패하는 추적 잡아내기

운영 환경에서는 목표가 로컬 디버깅에서 **실패하는 추적을 잡아내는 것** 으로 바뀝니다. 애플리케이션 실행을 멈추고 최종 사용자에게 지연 시간을 더하는 로컬 LLM 심사자(지표)를 실행할 여유가 없으며, 데이터셋은 실제 사용자가 보내는 모든 쿼리를 다루지 못합니다.

[Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 운영 추적을 드러내고, 실패 유형별로 묶고, 다음 평가를 위한 골든으로 바꿔 줍니다.

!!! note "Note"
    추적은 백그라운드 스레드에서 배치로 내보내며, 대기 중인 것은 프로세스가 종료될 때 전송됩니다. 그 시점을 제어하거나 성공했는지 알아야 한다면 종료 지점에서 `deepeval.flush_traces()`(또는 `await deepeval.a_flush_traces()`)를 호출하세요. 오래 실행되는 서버(FastAPI, Django)에서는 필요하지 않습니다.

### 실패하는 추적을 골든으로 바꾸기

실패하는 추적을 열어 관련 없는 청크를 반환한 검색기이든, 연결된 `retrieval_context`를 무시한 생성기이든 어떤 스팬이 고장 났는지 확인하세요. 추적의 입력과 컨텍스트는 이를 골든으로 바꾸는 데 필요한 것이며, 그러면 다음 개발 실행이 운영 환경에서 실패한 쿼리를 테스트합니다.

[Confident AI의 실패하는 RAG 추적](https://www.confident-ai.com/docs/llm-tracing/evaluations): 실패하는 운영 추적의 검색기 스팬과 생성기 스팬을 살펴보세요.

## 맺음말

이 안내서에서는 단일 턴 및 RAG 애플리케이션을 계측해 실행 그래프에 대한 완전한 가시성을 얻는 방법을 배웠습니다.

- **`trace_manager.configure()`** 는 전역 추적 설정, LLM 클라이언트 자동 패치, 환경 샘플링을 처리합니다.
- **`@observe`** 는 입력, 출력, 지연 시간을 추적하면서 부모-자식 스팬 트리를 자동으로 구성합니다.
- **`update_current_span()`** 을 사용하면 `retrieval_context` 같은 동적 변수를 활성 스팬에 직접 주입할 수 있습니다.
- **`metrics=[...]`** 를 `@observe`에 사용하면 개발 중에 연구로 뒷받침되는 평가 지표를 개별 스팬에 실행하며, 별도의 평가 파이프라인이 필요 없습니다.
- **`trace_manager.get_all_traces_dict()`** 는 Confident AI 없이도 기록된 모든 추적에 대한 원시 접근을 Python 딕셔너리로 제공합니다.

!!! info "개발과 운영 비교"
    - **개발**: `sampling_rate=1.0`을 유지하고, 구성 요소를 로컬에서 평가하도록 `metrics`를 `@observe`에 직접 연결하고, 외부 의존성 없이 원시 추적을 살펴보거나 로깅하려면 `get_all_traces_dict()`를 사용하세요.
    - **운영**: `sampling_rate`를 조정하고, Confident AI가 잡아낸 실패하는 추적을 다음 평가를 위한 골든으로 바꾸세요.

## 자주 묻는 질문

??? question "LLM 추적이란 무엇인가요?"
    LLM 추적은 모든 검색기 호출, LLM 호출, 도구 호출 등 애플리케이션의 전체 실행 그래프를 그려 모든 단계의 입력, 출력, 지연 시간, 토큰 사용량을 모니터링하는 일입니다. DeepEval에서는 함수에 `@observe` 데코레이터를 붙여 추적합니다.

??? question "추적과 스팬의 차이는 무엇인가요?"
    추적은 사용자 입력에서 최종 출력까지 단일 요청의 전체 수명 주기입니다. 스팬은 검색 단계나 LLM 생성처럼 그 추적 안의 함수 호출 하나입니다. 추적은 부모-자식 계층으로 배열된 여러 스팬으로 구성됩니다.

??? question "RAG에는 어떤 스팬 타입을 사용해야 하나요?"
    벡터 검색과 컨텍스트 가져오기에는 `type="retriever"`, 생성기에는 `type="llm"`, 최상위 오케스트레이션 함수에는 `type="agent"`를 사용하세요. DeepEval이 호출 스택에서 부모-자식 관계를 추론합니다.

??? question "스팬에 `retrieval_context`를 어떻게 연결하나요?"
    검색기 함수 안에서 `update_current_span(retrieval_context=...)`를 호출하세요. 이렇게 하면 동적 컨텍스트가 활성 스팬에 주입되어 `FaithfulnessMetric`과 `ContextualRelevancyMetric` 같은 RAG 지표가 점수를 매길 수 있습니다.

??? question "개발 중에 개별 스팬에 지표를 실행할 수 있나요?"
    네. `@observe`에 `metrics=[...]`를 직접 전달하세요. 예를 들어 생성기 스팬에 `FaithfulnessMetric`을 연결하면, DeepEval이 별도의 평가 파이프라인 없이 그 스팬을 로컬에서 평가합니다.

??? question "추적을 사용하려면 Confident AI가 필요한가요?"
    아니요. 추적은 완전히 오프라인으로 동작합니다. `trace_manager.get_all_traces_dict()`를 통해 기록된 추적을 로컬에서 살펴볼 수 있습니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 실패하는 운영 추적을 잡아내 골든으로 바꾸는 데만 필요하며, 추적 기본 요소에는 필요하지 않습니다.

??? question "`sampling_rate`는 운영 환경 추적에 어떤 영향을 주나요?"
    `trace_manager.configure()`의 `sampling_rate`는 추적의 몇 퍼센트를 내보낼지 제어합니다. 개발에서는 모든 추적을 기록하도록 `1.0`을 사용하고, 운영 환경에서는 관측 비용과 커버리지의 균형을 맞추기 위해 낮추세요(예: `0.1`).

## 다음 단계와 추가 자료

이미 운영 중이라면, [Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 운영 추적을 드러내고, 알맞은 주석 작성자에게 전달하고, 개발 데이터셋을 위한 골든으로 바꿔 줍니다. 다음으로 할 일은 다음과 같습니다.

1. **운영 추적 연결하기**: 터미널에서 `deepeval login`을 실행해 추적을 Confident AI로 보내기 시작하세요
2. **멀티턴 추적 살펴보기**: [멀티턴 추적 안내서](guides-tracing-multi-turn.md)에서 추적을 이어 붙이는 방법을 알아보세요
3. **에이전트 추적 살펴보기**: [AI 에이전트 추적 안내서](guides-tracing-ai-agents.md)에서 복잡한 도구 실행을 추적하는 방법을 알아보세요
4. **커뮤니티 참여하기**: 질문이 있으신가요? [DeepEval Discord](https://discord.com/invite/a3K9c8GRGt)에 참여하세요. 기꺼이 도와드리겠습니다!

**축하합니다 🎉!** 이제 어떤 표준 LLM 애플리케이션이든 운영 수준의 추적으로 계측하는 데 필요한 지식을 갖추었습니다.
