<!-- 원문: https://deepeval.com/guides/guides-tracing-ai-agents | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 에이전트 추적하기

**에이전트 추적(agentic tracing)** 은 AI 에이전트의 비결정론적 실행 경로를 추적하여 추론 단계, 도구 사용, 하위 에이전트 핸드오프를 모니터링하는 일입니다. 실행 경로가 선형이고 미리 정의된 표준 LLM 애플리케이션과 달리, 에이전트는 이전 행동의 결과를 바탕으로 다음에 *무엇을* 할지 결정하는 동적 루프로 동작합니다. 에이전트를 디버깅하고 평가하려면 전체 실행 트리를 그려, 최종 출력뿐만 아니라 거기에 이르게 한 결정의 정확한 순서를 보아야 합니다.

따라서 추적은 [궤적 기반 평가](../docs/evaluation-trajectory-based-llm-evals.md)의 토대이기도 합니다. LLM 심사자는 계획, 모델 결정, 도구 호출, 핸드오프 등 순서가 있는 추적 전체를 살펴 에이전트가 작업을 효율적으로 완료하고 계획을 따랐는지 판단할 수 있습니다. 이렇게 하면 두 실행이 비슷한 최종 답변을 반환하지만 매우 다른 경로를 택한 경우를 잡아냅니다.

!!! info "Info"
    에이전트의 실행 트리를 정확하게 그리기 위해 `deepeval`은 네 가지 특화된 스팬 타입을 사용합니다. `"agent"`(오케스트레이션 계층), `"llm"`(추론 및 의사 결정), `"tool"`(외부 API 또는 함수 실행), `"retriever"`(모든 컨텍스트 가져오기 단계)입니다.

```mermaid
flowchart TD
    A["🤖 Agent Span<br/>travel_agent()<br/>type: agent<br/>available_tools: search_flights, book_flight"]

    A --> L1["🧠 LLM Span<br/>reason_and_plan() - step 1<br/>type: llm<br/>model: gpt-4o<br/>decision: call search_flights"]
    A --> L2["🧠 LLM Span<br/>reason_and_plan() - step 2<br/>type: llm<br/>model: gpt-4o<br/>decision: call book_flight"]
    A --> L3["🧠 LLM Span<br/>reason_and_plan() - step 3<br/>type: llm<br/>model: gpt-4o<br/>decision: task complete"]

    L1 --> T1["🔧 Tool Span<br/>search_flights()<br/>type: tool<br/>args: JFK to LAX, 2025-01-15<br/>output: flight AA123, price 250"]
    L2 --> T2["🔧 Tool Span<br/>book_flight()<br/>type: tool<br/>args: flight_id AA123<br/>output: status confirmed"]

    style A fill:#8B5CF6,color:#ffffff,stroke:none
    style L1 fill:#3B82F6,color:#ffffff,stroke:none
    style L2 fill:#3B82F6,color:#ffffff,stroke:none
    style L3 fill:#3B82F6,color:#ffffff,stroke:none
    style T1 fill:#F59E0A,color:#ffffff,stroke:none
    style T2 fill:#F59E0A,color:#ffffff,stroke:none
```

## AI 에이전트의 흔한 함정

에이전트가 사용자의 목표를 완수하지 못했을 때 최종 텍스트 응답은 디버깅에 거의 도움이 되지 않습니다. 에이전트는 자율적으로 동작하므로, 실패가 추론 계층(나쁜 계획)에서 일어났는지 행동 계층(나쁜 도구 실행)에서 일어났는지 판단하려면 스팬 수준의 가시성이 필요합니다.

### 조용한 도구 실패

에이전트는 외부 도구(API, 데이터베이스, 계산기)에 크게 의존해 세계와 상호 작용합니다. API가 `200 OK` 상태를 반환하면서도 빈 리스트, 대체 메시지 또는 예상하지 못한 JSON 스키마를 제공하는 경우가 많습니다. 도구가 "충돌"한 것은 아니므로 애플리케이션이 오류를 발생시키지 않지만, 에이전트는 쓸모없는 데이터를 받고 이를 메우려고 환각을 일으키는 경우가 많습니다.

다음은 조용한 도구 실패에 관해 관측 가능성(observability)이 답하고자 하는 핵심 질문입니다.

- **도구가 기대한 스키마를 반환했나요?** 날씨 API가 응답 형식을 바꾸면 에이전트가 데이터를 잘못 해석할 수 있습니다.
- **에이전트가 정확한 인수를 전달했나요?** 모델이 도구를 호출할 때 `flight_id`를 환각하거나 날짜 형식을 잘못 지정할 수 있습니다.

### 추론 루프

에이전트는 목표가 달성될 때까지 `while` 루프로 실행되므로, 혼란에 빠진 에이전트는 큰 위험 요소가 될 수 있습니다. 에이전트가 혼란스러운 도구 출력을 받으면 정확히 같은 도구를 정확히 같은 인수로 계속 반복해서 호출하기로 결정해, 토큰 한도를 소진하고 지연 시간을 크게 늘릴 수 있습니다.

다음은 추론 루프에 관해 관측 가능성이 답하고자 하는 핵심 질문입니다.

- **에이전트가 LLM 추론 호출을 몇 번 했나요?** 단순한 작업에 추론 단계가 15번이나 필요해서는 안 됩니다.
- **에이전트가 끝없이 루프를 도나요?** 에이전트가 대안을 시도하지 않고 실패한 같은 도구 호출을 재시도하며 멈춰 있는지 볼 수 있어야 합니다.

## 에이전트 계측하기

에이전트를 추적하려면 시스템의 여러 계층에 `@observe` 데코레이터를 붙이고 해당하는 `type`을 지정합니다. `deepeval`은 호출 스택을 바탕으로 부모-자식 관계를 자동으로 추론하여 실행 트리를 만들어 줍니다.

### 에이전트 스팬

추론 루프를 오케스트레이션하는 루트 함수에는 `type="agent"`로 데코레이터를 붙여야 합니다. 이 스팬은 고유한 선택적 매개변수 두 개를 받습니다. `available_tools`(에이전트가 사용할 수 있는 도구의 리스트)와 `agent_handoffs`(위임할 수 있는 다른 에이전트의 리스트)입니다.

```python
from deepeval.tracing import observe

@observe(
    type="agent",
    available_tools=[...],
    agent_handoffs=["hotel_booking_agent"]
)
def travel_agent(user_request: str) -> str:
    # Orchestration logic goes here...
    pass
```

### 도구 스팬

API, 데이터베이스 쿼리, 계산기처럼 에이전트가 호출할 수 있는 모든 외부 함수에는 `type="tool"`로 데코레이터를 붙여야 합니다. 선택적으로 `description`을 제공할 수 있으며, 이는 스팬과 함께 기록되고 부모 LLM 스팬의 `tools_called` 어트리뷰트로 자동 전파됩니다.

```python title="agent.py"
from deepeval.tracing import observe

@observe(type="tool", description="Search for available flights between two cities")
def search_flights(origin: str, destination: str, date: str) -> list:
    return [{"flight_id": "123", "price": 450}]

@observe(type="tool", description="Book a selected flight by its ID")
def book_flight(flight_id: str) -> dict:
    return {"status": "confirmed", "booking_ref": "AB123"}
```

!!! tip "Tip"
    `deepeval`은 `type="tool"` 자식 스팬에서 부모 LLM 스팬의 `tools_called`를 자동으로 추론합니다. 직접 설정할 필요가 없습니다. 도구 함수에 데코레이터를 붙이기만 하면 연결은 자동으로 이루어집니다.

### LLM 스팬

에이전트가 다음에 무엇을 할지 *결정하는* 곳인, LLM에 실제 추론 호출을 하는 함수에는 `type="llm"`으로 데코레이터를 붙여야 합니다. `trace_manager.configure(openai_client=client)`로 자동 패치를 구성했다면 모델 이름과 토큰 수가 자동으로 기록됩니다.

```python title="agent.py"
from deepeval.tracing import observe

@observe(type="llm")
def reason_and_plan(messages: list) -> str:
    response = client.chat.completions.create(model="gpt-4o", messages=messages)
    return response.choices[0].message.content
```

## 전체 단일 에이전트 예제

다음은 위 섹션들의 모든 스팬 타입을 결합해 완전히 계측한 여행 에이전트입니다.
```python title="agent.py"
from deepeval.tracing import observe, update_current_trace, update_current_span
from deepeval.test_case import ToolCall

@observe(type="tool", description="Search for available flights")
def search_flights(origin: str, destination: str, date: str) -> list:
    # Your API call here
    return [{"flight_id": "AA123", "price": 450}]

@observe(type="tool", description="Book a flight by ID")
def book_flight(flight_id: str) -> dict:
    # Your booking API call here
    return {"status": "confirmed", "ref": "XKCD99"}

@observe(type="llm")
def reason_and_plan(messages: list) -> str:
    response = client.chat.completions.create(model="gpt-4o", messages=messages)
    return response.choices[0].message.content

@observe(
    type="agent",
    available_tools=["search_flights", "book_flight"],
)
def travel_agent(user_request: str) -> str:
    update_current_trace(
        tags=["travel-booking"],
        metadata={"agent_version": "v3.1"}
    )
    messages = [{"role": "user", "content": user_request}]
    while True:
        decision = reason_and_plan(messages)
        if "search_flights" in decision:
            results = search_flights("JFK", "LAX", "2025-01-15")
            messages.append({"role": "tool", "content": str(results)})
        elif "book_flight" in decision:
            confirmation = book_flight("AA123")
            messages.append({"role": "tool", "content": str(confirmation)})
        else:
            return decision
```

`travel_agent()`가 실행되면 `deepeval`이 전체 실행 트리를 만듭니다. 루트에 `agent` 스팬이 있고, 각 `reason_and_plan()` 호출은 `llm` 자식 스팬으로, 각 도구 호출은 `tool` 손자 스팬으로 놓입니다.

## 로컬에서 원시 에이전트 추적에 접근하기

Confident AI를 사용하지 않더라도 에이전트 추적은 메모리에 기록되며 일반 Python 딕셔너리로 접근할 수 있습니다. 모든 추론 단계, 도구 인수, 도구 출력으로 이루어진 전체 실행 트리가 단일 추적 딕셔너리 안에 중첩되어 있어 살펴보거나, 로깅하거나, 자체 저장소로 전달할 수 있으므로 에이전트에 특히 유용합니다.
```python title="agent.py"
from deepeval.tracing import trace_manager

# Run your agent
travel_agent("Book me a flight from JFK to LAX on January 15th")

# Retrieve all captured traces as dictionaries
traces = trace_manager.get_all_traces_dict()

for trace in traces:
    print(f"Agent input: {trace.get('input')}")
    print(f"Agent output: {trace.get('output')}")

    # Inspect every span in the execution tree
    for span_type in ["agentSpans", "llmSpans", "toolSpans"]:
        for span in trace.get(span_type, []):
            print(f"  [{span_type}] {span.get('name')}: {span.get('input')} → {span.get('output')}")
```

원시 딕셔너리의 `"llmSpans"`와 `"toolSpans"`를 순회하면 UI도 플랫폼도 없이 순전히 코드만으로 각 도구가 정확히 어떤 인수를 받고 무엇을 반환했는지 확인할 수 있습니다.

!!! tip "Tip"
    오래 실행되는 스크립트에서는 이전 실행의 추적이 메모리에 쌓이지 않도록 테스트 실행 사이에 `trace_manager.clear_traces()`를 사용하세요.

## 멀티 에이전트 시스템

복잡한 시스템을 구축할 때 개발자는 주 코디네이터 에이전트가 특화된 하위 에이전트에 작업을 위임하는 멀티 에이전트 아키텍처를 자주 사용합니다. `deepeval`은 이러한 위임을 기본적으로 추적합니다. `@observe`는 `ContextVar`를 사용해 호출 스택을 추적하므로, 한 에이전트 함수가 다른 에이전트 함수를 호출하면 스팬이 자동으로 올바르게 중첩됩니다.

`agent_handoffs` 매개변수를 사용해 이러한 관계를 미리 선언할 수 있습니다.

```python title="multi_agent.py"
from deepeval.tracing import observe

@observe(
    type="agent",
    available_tools=[...],
    agent_handoffs=[]
)
def hotel_agent(user_request: str) -> str:
    # Sub-agent logic
    pass

@observe(
    type="agent",
    available_tools=[...],
    agent_handoffs=["hotel_agent"]
)
def travel_coordinator(user_request: str) -> str:
    # Coordinator logic
    flight_result = search_flights("JFK", "LAX", "2024-12-01")

    # Sub-agent handoff — automatically becomes a child span
    hotel_result = hotel_agent("Need a hotel in LAX for Dec 1st")

    return f"Flight: {flight_result}, Hotel: {hotel_result}"
```

`hotel_agent`는 `travel_coordinator`의 자식 스팬으로 기록되므로, 어떤 하위 에이전트가 전체 작업의 어느 부분을 처리했는지 추적에 정확히 나타납니다.

!!! note "Note"
    `agent_handoffs` 매개변수는 아키텍처 안에서 어떤 핸드오프가 *가능한지* 에 대한 정적 선언입니다. 런타임에 실제로 일어나는 핸드오프는 스팬 트리 자체가 동적으로 기록합니다.

## 평가를 위해 도구 사용 추적하기

에이전트의 추론을 평가하려면 에이전트가 *실제로 한 일* 을 *했어야 하는 일* 과 비교해야 합니다.

`deepeval`은 앞부분을 자동으로 처리합니다. `type="tool"` 스팬이 `type="llm"` 스팬 안에서 실행될 때마다 `deepeval`이 연결을 추론하고 LLM 스팬의 `tools_called` 어트리뷰트를 자동으로 채웁니다.

평가를 위한 정답을 제공하려면 `expected_tools`를 제공해야 합니다. LLM 추론 함수 안에서 `update_current_span()`을 호출하면 됩니다.

```python title="agent.py"
from deepeval.tracing import observe, update_current_span
from deepeval.test_case import ToolCall

@observe(type="llm")
def reason_and_plan(messages: list, expected_tool_calls: list = None) -> str:
    response = client.chat.completions.create(model="gpt-4o", messages=messages)

    # Provide ground truth for component-level evaluation
    if expected_tool_calls:
        update_current_span(expected_tools=expected_tool_calls)

    return response.choices[0].message.content
```

`expected_tools`를 제공하면 `ToolCorrectnessMetric` 같은 지표가 에이전트의 도구 선택 과정에 대한 정확한 정밀도와 재현율 점수를 계산할 수 있습니다.

## 평가 연결하기

에이전트 아키텍처는 서로 보완하는 세 가지 평가 범위를 지원합니다.

- **종단 간 블랙박스 평가** 는 애플리케이션의 관찰 가능한 입력과 최종 출력에만 점수를 매깁니다.
- **궤적 기반 평가** 는 계획, 모델 결정, 도구 호출, 핸드오프를 포함해 순서가 있는 추적 전체를 한 단위로 점수를 매깁니다.
- **구성 요소 수준 평가** 는 LLM의 도구 선택 같은 단계나 스팬 하나에 점수를 매깁니다.

결과와 경로가 모두 중요하면 세 가지를 전부 사용하세요. 궤적 지표는 완전한 추적을 사용하고, 구성 요소 지표는 살펴보는 특정 스팬에 연결됩니다.

### 개발 중에 로컬에서 평가하기

개발 중에는 `metrics` 매개변수를 사용해 구성 요소 지표를 `@observe`에 직접 연결하세요. 이 지표들은 함수가 완료될 때 동기로 실행되어, Confident AI에 연결하지 않아도 터미널에서 스팬별 결과를 즉시 제공합니다.
```python title="agent.py"
from deepeval.tracing import observe
from deepeval.metrics import ToolCorrectnessMetric

tool_correctness = ToolCorrectnessMetric(threshold=0.8)

# Component-level: evaluate tool selection on each reasoning step
@observe(type="llm", metrics=[tool_correctness])
def reason_and_plan(messages: list) -> str:
    response = client.chat.completions.create(model="gpt-4o", messages=messages)
    return response.choices[0].message.content
```

로컬 궤적 평가에는 추적 수준 지표를 `evals_iterator()`에 전달하고, 추적이 설정된 에이전트를 골든마다 한 번씩 호출하세요.

```python title="evaluate_agent.py"
from deepeval.metrics import (
    TaskCompletionMetric,
    StepEfficiencyMetric,
    PlanAdherenceMetric,
)

metrics = [
    TaskCompletionMetric(),
    StepEfficiencyMetric(),
    PlanAdherenceMetric(),
]

for golden in dataset.evals_iterator(metrics=metrics):
    travel_agent(golden.input)
```

!!! note "Note"
    `metrics` 매개변수는 LLM-as-a-judge 평가를 동기로 실행하며 에이전트의 실행에 지연 시간을 더합니다. 개발 및 테스트 중에만 사용하세요.

### 구성 요소 수준(LLM 스팬 하나)

분리된 추론 단계를 평가하려면 `type="llm"` 스팬에 지표를 연결하세요. 이렇게 하면 에이전트가 결국 어떻게든 올바른 최종 답변에 도달하더라도, 잘못된 도구를 선택하거나 인수를 환각할 때 잡아낼 수 있습니다.

### 궤적 기반(순서가 있는 추적 전체)

루트 `type="agent"` 추적을 순서가 있는 완전한 궤적으로 평가하세요. `TaskCompletionMetric`은 단계와 그 결과를 살펴 작업이 달성되었는지 판단하고, `StepEfficiencyMetric`은 순서가 있는 그 단계들이 필요하고 효율적이었는지 확인합니다. `PlanAdherenceMetric`은 추가로 실행된 경로를 에이전트의 계획과 비교할 수 있습니다.

로컬 데이터셋 평가에서는 궤적 지표가 완전한 추적을 받도록 위의 `evals_iterator()` 패턴을 사용하세요.

### 종단 간 블랙박스(입력과 출력)

종단 간 평가는 의도적으로 내부 스팬을 무시하고 입력과 최종 출력에만 점수를 매깁니다. 에이전트가 답변에 어떻게 도달했는지에 의존하지 않는 출력 품질 기준에 사용하세요. 블랙박스 워크플로는 [종단 간 평가](../docs/evaluation-end-to-end-llm-evals.md)를 참고하세요.

지표를 매핑하는 방법을 요약하면 다음과 같습니다.

| 범위 | 지표가 보는 것 | 예시 지표 |
| --- | --- | --- |
| **종단 간 블랙박스** | 애플리케이션 입력과 최종 출력 | `AnswerRelevancyMetric`, 사용자 지정 `GEval` |
| **궤적 기반** | 순서가 있는 추적 전체 | `TaskCompletionMetric`, `StepEfficiencyMetric`, `PlanAdherenceMetric` |
| **구성 요소 수준** | LLM 스팬 하나와 그 도구 호출 또는 인수 | `ToolCorrectnessMetric`, `ArgumentCorrectnessMetric` |

세 범위를 모두 같은 실행에서 활성화할 수 있습니다. 한 번의 실행에서 각 LLM 스팬에는 `ToolCorrectnessMetric`을, 완전한 추적에는 궤적 지표를, 블랙박스 결과에는 출력 품질 지표를 사용할 수 있습니다. 에이전트가 3단계에서 도구를 잘못 선택하고도 5단계까지 회복해 작업을 완료할 수 있으므로 이는 중요합니다. 결합된 관점만이 결과와 택한 경로를 모두 설명합니다.

!!! tip "Tip"
    이 지표들의 공식과 사용 사례에 대한 포괄적인 설명은 [AI 에이전트 평가 지표 안내서](guides-ai-agent-evaluation-metrics.md)를 읽어 보세요.

## 프레임워크 통합

LlamaIndex, LangGraph, CrewAI, Pydantic AI, OpenAI Agents SDK 같은 기존 프레임워크로 에이전트를 만들고 있다면, deepeval은 파이프라인을 에이전트, LLM, 도구 스팬으로 자동 계측하는 네이티브 통합을 제공합니다. `@observe` 데코레이터를 직접 붙일 필요가 없습니다.

<!-- -->

=== "LlamaIndex"

    에이전트를 만들기 전에 `instrument_llama_index`를 한 번 호출하세요. deepeval이 LlamaIndex의 이벤트 시스템에 연결되어 모든 LLM 추론 단계와 도구 실행을 구조화된 스팬으로 자동 기록합니다.

    ```python title="main.py"
    import asyncio
    import llama_index.core.instrumentation as instrument

    from llama_index.llms.openai import OpenAI
    from llama_index.core.agent import FunctionAgent

    from deepeval.integrations.llama_index import instrument_llama_index

    # One-line setup: auto-instruments all agent, LLM, and tool spans
    instrument_llama_index(instrument.get_dispatcher())

    def get_weather(city: str) -> str:
        """Get the current weather in a city."""
        return f"It's always sunny in {city}!"

    agent = FunctionAgent(
        tools=[get_weather],
        llm=OpenAI(model="gpt-4o-mini"),
        system_prompt="You are a helpful assistant.",
    )

    async def run():
        return await agent.run("What's the weather in Paris?")

    asyncio.run(run())
    ```

=== "LangGraph"

    도구 실행을 위해 `ToolNode`로 `StateGraph`를 연결한 다음, 호출할 때 `config`에 `CallbackHandler`를 전달하세요. deepeval이 체인, LLM, 도구 이벤트를 가로채 전체 에이전트 스팬 트리를 자동으로 만듭니다.

    ```python title="main.py"
    from langchain.chat_models import init_chat_model
    from langgraph.graph import StateGraph, MessagesState, START, END
    from langgraph.prebuilt import ToolNode, tools_condition

    from deepeval.integrations.langchain import CallbackHandler

    def get_weather(city: str) -> str:
        """Returns the weather in a city."""
        return f"It's always sunny in {city}!"

    llm = init_chat_model("openai:gpt-4o-mini").bind_tools([get_weather])

    def chatbot(state: MessagesState):
        return {"messages": [llm.invoke(state["messages"])]}

    graph = (
        StateGraph(MessagesState)
        .add_node(chatbot)
        .add_node("tools", ToolNode([get_weather]))
        .add_edge(START, "chatbot")
        .add_conditional_edges("chatbot", tools_condition)
        .add_edge("tools", "chatbot")
        .compile()
    )

    # Pass CallbackHandler as config — all node, LLM, and tool spans are captured automatically
    result = graph.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in Paris?"}]},
        config={"callbacks": [CallbackHandler()]},
    )
    print(result)
    ```

=== "CrewAI"

    crew를 정의하기 전에 `instrument_crewai`를 한 번 호출하세요. deepeval이 crew 오케스트레이션, 에이전트 실행, LLM 호출, 도구 호출을 중첩된 스팬 트리로 기록하는 CrewAI 이벤트 리스너를 등록합니다.

    ```python title="main.py"
    from crewai import Task, Crew, Agent
    from crewai.tools import tool

    from deepeval.integrations.crewai import instrument_crewai

    # One-line setup: auto-instruments all CrewAI spans
    instrument_crewai()

    @tool
    def get_weather(city: str) -> str:
        """Fetch weather data for a given city."""
        return f"It's always sunny in {city}!"

    agent = Agent(
        role="Weather Reporter",
        goal="Provide accurate weather information.",
        backstory="An experienced meteorologist.",
        tools=[get_weather],
    )

    task = Task(
        description="Get the current weather for {city}.",
        expected_output="A brief weather report.",
        agent=agent,
    )

    crew = Crew(agents=[agent], tasks=[task])

    # All execution spans are captured automatically
    crew.kickoff({"city": "Paris"})
    ```

=== "Pydantic AI"

    에이전트의 `instrument` 매개변수에 `ConfidentInstrumentationSettings` 인스턴스를 전달하세요. 에이전트를 실행할 때마다 deepeval이 OpenTelemetry를 통해 모든 스팬을 Confident AI로 자동으로 내보냅니다.

    ```python title="main.py"
    from pydantic_ai import Agent

    from deepeval.integrations.pydantic_ai import ConfidentInstrumentationSettings

    agent = Agent(
        "openai:gpt-4o-mini",
        instructions="You are a helpful travel assistant.",
        instrument=ConfidentInstrumentationSettings(),
    )

    # All agent, LLM, and tool spans are exported automatically
    result = agent.run_sync("Book me a flight from JFK to LAX.")
    print(result.output)
    ```

=== "OpenAI Agents"

    `DeepEvalTracingProcessor`를 전역으로 한 번 등록하세요. 그러면 deepeval이 OpenAI Agents SDK가 내보내는 모든 추적을 가로채, 에이전트 실행, LLM 호출, 함수 도구 호출을 deepeval 스팬으로 매핑합니다.

    ```python title="main.py"
    from agents import Runner, add_trace_processor

    from deepeval.openai_agents import Agent, DeepEvalTracingProcessor

    # One-line setup: register the tracing processor globally
    add_trace_processor(DeepEvalTracingProcessor())

    travel_agent = Agent(
        name="Travel Agent",
        instructions="You are a helpful travel assistant.",
    )

    # All agent spans are captured automatically
    result = Runner.run_sync(travel_agent, "Book me a flight from JFK to LAX.")
    print(result.final_output)
    ```

<!-- -->

!!! note "Note"
    여기에 나온 통합은 최소한의 추적 예제입니다. 특정 스팬에 평가 지표를 연결하고 구성 요소 수준 평가를 실행하는 것을 포함한 전체 옵션은 [LlamaIndex](https://deepeval.com/integrations/llamaindex), [LangGraph](https://deepeval.com/integrations/langgraph), [CrewAI](https://deepeval.com/integrations/crewai), [Pydantic AI](https://deepeval.com/integrations/pydanticai), [OpenAI Agents](https://deepeval.com/integrations/openai-agents)의 전용 통합 문서를 참고하세요.

## 운영 환경에서 실패하는 에이전트 추적 잡아내기

자율 에이전트가 실제로 운영되기 시작하면, 실제 사용자는 데이터셋이 전혀 다루지 않은 궤적으로 에이전트를 이끌 것이며, 표준 텍스트 로그는 어떤 것이 왜 실패했는지 알려 주지 않습니다. 필요한 것은 실패하는 추적 자체, 즉 고장 난 실행의 전체 실행 트리입니다. 그래야 다음 개발 실행의 테스트 케이스가 될 수 있습니다.

[Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패하는 에이전트 추적을 드러내고, 실패 유형별로 묶고, 다음 평가를 위한 골든으로 바꿔 줍니다.

### 실패하는 추적을 골든으로 바꾸기

실패하는 추적을 열어, 폭주하는 루프이든 조용한 도구 실패이든 잘못된 하위 에이전트 핸드오프이든 궤적이 어디에서 잘못되었는지 확인하세요. 각 도구 스팬에는 전달된 정확한 인수와 반환된 출력이 있으며, 이는 추적을 골든으로 바꾸고 개발 환경에서 `evals_iterator()`로 실패를 재현하는 데 필요한 것입니다.

[Confident AI의 실패하는 에이전트 추적](https://www.confident-ai.com/docs/llm-tracing/evaluations): 지표 점수가 연결된, 실패하는 에이전트 실행을 단계별로 따라가 보세요.

## 맺음말

이 안내서에서는 복잡한 AI 에이전트를 계측해 비결정론적 실행 경로, 추론 단계, 도구 사용을 기록하는 방법을 배웠습니다.

  - **`type="agent"`** 는 오케스트레이터를 정의하고 `available_tools`와 `agent_handoffs`를 추적합니다.
  - **`type="llm"`** 은 추론 및 의사 결정 단계를 기록합니다.
  - **`type="tool"`** 은 외부 실행을 기록하며, 부모의 `tools_called` 어트리뷰트로 자동 전파됩니다.
  - **`expected_tools`** 는 에이전트의 도구 선택 과정을 정확하게 평가하는 데 필요한 정답을 제공합니다.
  - **궤적 기반 평가** 는 `TaskCompletionMetric`, `StepEfficiencyMetric`, `PlanAdherenceMetric` 같은 지표로 순서가 있는 추적 전체에 점수를 매깁니다.
  - **LLM `@observe` 스팬의 `metrics=[...]`** 는 개발 중에 `ToolCorrectnessMetric` 같은 구성 요소 지표를 로컬에서 실행합니다.
  - **`trace_manager.get_all_traces_dict()`** 는 모든 추론 단계, 도구 인수, 도구 출력으로 이루어진 전체 실행 트리에 대한 원시 접근을 Python 딕셔너리로 제공하여, 로컬에서 살펴보고 로깅할 수 있게 합니다.

!!! info "개발과 운영 비교"
    - **개발**: 구성 요소 확인을 위해 LLM 스팬에 `metrics=[tool_correctness]`를 연결하고, 순서가 있는 추적 전체에 점수를 매기려면 궤적 지표를 `evals_iterator()`에 전달하세요. 외부 의존성 없이 실행 트리를 살펴보려면 `trace_manager.get_all_traces_dict()`를 사용하세요.
    - **운영**: 추적을 Confident AI로 내보내고, 실패하는 궤적을 잡아내고, 다음 개발 실행을 위한 골든으로 바꾸세요.

## 자주 묻는 질문

??? question "에이전트 추적이란 무엇인가요?"
    에이전트 추적은 모든 추론 단계, 도구 호출, 핸드오프 등 AI 에이전트의 비결정론적 실행 경로를 구조화된 트리로 기록하는 일입니다. DeepEval에서는 코드에 `@observe` 데코레이터를 붙이면 되며, 실행 트리가 자동으로 만들어집니다.

??? question "에이전트 추적은 RAG 추적과 어떻게 다른가요?"
    RAG 추적은 일반적으로 선형 파이프라인(검색 → 생성)을 기록합니다. 에이전트 추적은 에이전트가 반복적으로 도구를 호출하고 계획을 다시 세우는 동적 루프를 기록하여, 요청마다 여러 LLM 스팬과 도구 스팬이 있는 트리를 만듭니다.

??? question "AI 에이전트에는 어떤 스팬 타입을 사용해야 하나요?"
    오케스트레이터에는 `type="agent"`, 추론 및 의사 결정에는 `type="llm"`, 외부 함수나 API 실행에는 `type="tool"`, 컨텍스트를 가져오는 모든 단계에는 `type="retriever"`를 사용하세요. DeepEval이 호출 스택에서 부모-자식 트리를 자동으로 만듭니다.

??? question "DeepEval에서 도구 호출을 어떻게 추적하나요?"
    각 도구 함수에 `@observe(type="tool")` 데코레이터를 붙이세요. DeepEval이 인수, 반환 값, 지연 시간을 기록하고, 에이전트 지표가 읽을 수 있도록 호출을 부모 스팬의 `tools_called` 어트리뷰트로 자동 전파합니다.

??? question "개발 중에 개별 에이전트 스팬에 지표를 실행할 수 있나요?"
    네. `@observe`에 `metrics=[...]`를 직접 전달하세요. 예를 들어 구성 요소 수준에서 도구 선택을 평가하려면 LLM 스팬에 `ToolCorrectnessMetric`을 연결하고, 완전한 추적의 궤적 기반 평가에는 `TaskCompletionMetric`, `StepEfficiencyMetric` 또는 `PlanAdherenceMetric`을 `evals_iterator()`에 전달하세요.

??? question "추론 루프나 폭주하는 에이전트를 어떻게 감지하나요?"
    같은 추적 안에서 동일한 인수로 반복되는 도구 호출이나, 단순한 작업인데 비정상적으로 많은 LLM 추론 스팬을 찾아보세요. 로컬에서는 원시 추적 딕셔너리를 살펴보세요. 운영 환경에서는 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 이런 실패하는 추적을 드러내므로 골든으로 바꿀 수 있습니다.

## 다음 단계와 추가 자료

이제 에이전트가 완전히 계측되었으니, 시간에 따른 자율 성능을 측정하는 견고한 평가 파이프라인을 구축할 수 있습니다.

1.  **완전한 궤적 평가하기**: [궤적 기반 평가 안내서](../docs/evaluation-trajectory-based-llm-evals.md)를 따라 순서가 있는 에이전트 추적에 점수를 매기세요.
2.  **에이전트 지표 검토하기**: [AI 에이전트 평가 지표 안내서](guides-ai-agent-evaluation-metrics.md)에서 궤적 지표와 구성 요소 지표의 정확한 공식을 이해하세요
3.  **평가 워크플로 읽기**: [AI 에이전트 평가 안내서](guides-ai-agent-evaluation.md)에서 이 지표들이 더 넓은 테스트 수명 주기에 어떻게 들어맞는지 확인하세요
4.  **골든 데이터셋 선별하기**: [평가 데이터셋](../docs/evaluation-datasets.md)을 사용해 실패하는 에이전트 추적을 운영 환경에서 개발 테스트 벤치로 내보내세요
5.  **커뮤니티 참여하기**: 질문이 있으신가요? [DeepEval Discord](https://discord.com/invite/a3K9c8GRGt)에 참여하세요. 기꺼이 도와드리겠습니다\!

**축하합니다 🎉!** 이제 단일 루프 스크립트부터 복잡한 멀티 에이전트 시스템까지 어떤 AI 에이전트든 완전한 스팬 수준의 관측 가능성을 갖추어 계측하는 데 필요한 지식을 갖추었습니다.
