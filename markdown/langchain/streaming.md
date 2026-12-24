<!-- 원문: https://docs.langchain.com/oss/python/langchain/streaming | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 스트리밍

에이전트 실행에서 실시간 업데이트 스트리밍하기

LangChain은 실시간 업데이트를 보여 주는 스트리밍 시스템을 구현합니다.

스트리밍은 LLM 기반 애플리케이션의 반응성을 높이는 데 매우 중요합니다. 전체 응답이 준비되기 전에도 출력을 점진적으로 표시하므로, 특히 LLM의 지연 시간을 다룰 때 스트리밍은 사용자 경험(UX)을 크게 개선합니다.

## 개요

LangChain의 스트리밍 시스템을 사용하면 에이전트 실행의 실시간 피드백을 애플리케이션에 보여 줄 수 있습니다.

LangChain 스트리밍으로 할 수 있는 일은 다음과 같습니다.

* [**에이전트 진행 상황 스트리밍**](#agent-progress): 각 에이전트 단계 뒤에 상태 업데이트를 받습니다.
* [**LLM 토큰 스트리밍**](#llm-tokens): 언어 모델 토큰을 생성되는 대로 스트리밍합니다.
* [**사고/추론 토큰 스트리밍**](#streaming-thinking-reasoning-tokens): 모델의 추론을 생성되는 대로 보여 줍니다.
* [**사용자 지정 업데이트 스트리밍**](#custom-updates): 사용자 정의 신호(예: `"Fetched 10/100 records"`)를 내보냅니다.
* [**여러 모드 스트리밍**](#stream-multiple-modes): `updates`(에이전트 진행 상황), `messages`(LLM 토큰 + 메타데이터), `custom`(임의의 사용자 데이터) 중에서 선택합니다.

처음부터 끝까지의 추가 예제는 아래의 [일반적인 패턴](#common-patterns) 절을 참고하세요.

## 지원되는 스트림 모드

[`stream`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.stream)이나 [`astream`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.astream) 메서드에 다음 스트림 모드 중 하나 이상을 리스트로 전달합니다.

| 모드       | 설명                                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `updates`  | 각 에이전트 단계 뒤에 상태 업데이트를 스트리밍합니다. 같은 단계에서 여러 업데이트가 만들어지면(예: 여러 노드가 실행됨) 그 업데이트들은 따로 스트리밍됩니다. |
| `messages` | LLM이 호출되는 모든 그래프 노드에서 `(token, metadata)` 튜플을 스트리밍합니다. |
| `custom`   | 스트림 라이터를 사용해 그래프 노드 안에서 사용자 지정 데이터를 스트리밍합니다. |

## 에이전트 진행 상황

에이전트 진행 상황을 스트리밍하려면 `stream_mode="updates"`로 [`stream`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.stream)이나 [`astream`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.astream) 메서드를 사용합니다. 에이전트의 모든 단계 뒤에 이벤트를 내보냅니다.

예를 들어 도구를 한 번 호출하는 에이전트라면 다음 업데이트가 표시됩니다.

* **LLM 노드**: 도구 호출 요청이 있는 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)
* **도구 노드**: 실행 결과가 있는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)
* **LLM 노드**: 최종 AI 응답

대화가 체크포인트에 저장되고 이후 턴이 같은 이력을 재개할 수 있도록 `config`로 `thread_id`를 전달하세요. `thread_id`는 `stream_mode`와 독립적입니다. 도구가 `runtime.context`에서 읽는 실행별 데이터를 위해 `context`를 함께 전달할 수도 있습니다.

=== "Google"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "OpenAI"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "Anthropic"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "OpenRouter"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "Fireworks"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "Baseten"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "Ollama"

    ```python hl_lines="15 19 21 22"
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

=== "Vercel AI Gateway"

    ```python hl_lines="24 28 30 31"
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model=gateway_model,
        tools=[get_weather],
        checkpointer=InMemorySaver()
    )
    config = {"configurable": {"thread_id": str(uuid7())}}
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        config=config,
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for step, data in chunk["data"].items():
                print(f"step: {step}")
                print(f"content: {data['messages'][-1].content_blocks}")
    ```

- **[예제 트레이스 보기](https://smith.langchain.com/public/e8df27e5-4ab1-4755-aa81-0aa98c6cc185/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

```shell title="Output"
step: model
content: [{'type': 'tool_call', 'name': 'get_weather', 'args': {'city': 'San Francisco'}, 'id': 'call_9lBtsDbmmobzyA8xc4I4Ctne'}]
step: tools
content: [{'type': 'text', 'text': "It's always sunny in San Francisco!"}]
step: model
content: [{'type': 'text', 'text': "San Francisco weather: It's always sunny in San Francisco!\n\nIf you’d like the exact current conditions (temperature, humidity, wind) and a short forecast, I can fetch that next. Would you like me to pull live details for San Francisco?"}]
```

!!! note

    `thread_id`로 대화 이력을 유지하려면 에이전트에 [체크포인터](long-term-memory.md)를 설정해야 합니다. [LangSmith Agent Server](https://docs.langchain.com/langsmith/agent-server#persistence)에서는 체크포인터가 자동으로 제공됩니다. 로컬에서는 `create_agent(..., checkpointer=InMemorySaver())`처럼 명시적으로 전달하세요. 이 페이지의 나머지 코드 조각은 간결함을 위해 `thread_id`를 생략하지만, 프로덕션에서는 전달해야 합니다.

## LLM 토큰

LLM이 만드는 대로 토큰을 스트리밍하려면 `stream_mode="messages"`를 사용합니다. 아래에서 에이전트가 도구 호출과 최종 응답을 스트리밍하는 출력을 볼 수 있습니다.

```python title="Streaming LLM tokens" hl_lines="13 16 18 19"
from langchain.agents import create_agent

def get_weather(city: str) -> str:
    """Get weather for a given city."""

    return f"It's always sunny in {city}!"

agent = create_agent(
    model="gpt-5-nano",
    tools=[get_weather],
)
for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
    stream_mode="messages",
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        print(f"node: {metadata['langgraph_node']}")
        print(f"content: {token.content_blocks}")
        print("\n")
```

```shell title="Output"
node: model
content: [{'type': 'tool_call_chunk', 'id': 'call_vbCyBcP8VuneUzyYlSBZZsVa', 'name': 'get_weather', 'args': '', 'index': 0}]

node: model
content: [{'type': 'tool_call_chunk', 'id': None, 'name': None, 'args': '{"', 'index': 0}]

node: model
content: [{'type': 'tool_call_chunk', 'id': None, 'name': None, 'args': 'city', 'index': 0}]

node: model
content: [{'type': 'tool_call_chunk', 'id': None, 'name': None, 'args': '":"', 'index': 0}]

node: model
content: [{'type': 'tool_call_chunk', 'id': None, 'name': None, 'args': 'San', 'index': 0}]

node: model
content: [{'type': 'tool_call_chunk', 'id': None, 'name': None, 'args': ' Francisco', 'index': 0}]

node: model
content: [{'type': 'tool_call_chunk', 'id': None, 'name': None, 'args': '"}', 'index': 0}]

node: model
content: []

node: tools
content: [{'type': 'text', 'text': "It's always sunny in San Francisco!"}]

node: model
content: []

node: model
content: [{'type': 'text', 'text': 'Here'}]

node: model
content: [{'type': 'text', 'text': ''s'}]

node: model
content: [{'type': 'text', 'text': ' what'}]

node: model
content: [{'type': 'text', 'text': ' I'}]

node: model
content: [{'type': 'text', 'text': ' got'}]

node: model
content: [{'type': 'text', 'text': ':'}]

node: model
content: [{'type': 'text', 'text': ' "'}]

node: model
content: [{'type': 'text', 'text': "It's"}]

node: model
content: [{'type': 'text', 'text': ' always'}]

node: model
content: [{'type': 'text', 'text': ' sunny'}]

node: model
content: [{'type': 'text', 'text': ' in'}]

node: model
content: [{'type': 'text', 'text': ' San'}]

node: model
content: [{'type': 'text', 'text': ' Francisco'}]

node: model
content: [{'type': 'text', 'text': '!"\n\n'}]
```

!!! note

    **에이전트를 부모 `StateGraph`의 노드로 감싸나요?** [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 컴파일된 그래프를 반환하므로 노드로 사용하면 서브그래프가 됩니다. `subgraphs=True`를 전달하지 않으면 부모 그래프의 `stream_mode="messages"`는 안쪽 에이전트의 LLM 호출에서 나온 토큰 청크를 내보내지 않습니다. [서브그래프 출력](https://docs.langchain.com/oss/python/langgraph/streaming#subgraph-outputs)을 참고하세요.

## 사용자 지정 업데이트

도구가 실행되는 동안 업데이트를 스트리밍하려면 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)를 사용할 수 있습니다.

```python title="Streaming custom updates" hl_lines="2 7 20 21 23 24"
from langchain.agents import create_agent
from langgraph.config import get_stream_writer

def get_weather(city: str) -> str:
    """Get weather for a given city."""
    writer = get_stream_writer()
    # stream any arbitrary data
    writer(f"Looking up data for city: {city}")
    writer(f"Acquired data for city: {city}")
    return f"It's always sunny in {city}!"

agent = create_agent(
    model="claude-sonnet-4-6",
    tools=[get_weather],
)

for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
    stream_mode="custom",
    version="v2",
):
    if chunk["type"] == "custom":
        print(chunk["data"])
```

```shell title="Output"
Looking up data for city: San Francisco
Acquired data for city: San Francisco
```

!!! note

    도구 안에 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)를 추가하면 LangGraph 실행 컨텍스트 바깥에서는 그 도구를 호출할 수 없습니다.

## 여러 모드 스트리밍하기

스트림 모드를 리스트로 전달해 여러 스트리밍 모드를 지정할 수 있습니다. 예: `stream_mode=["updates", "custom"]`.

스트리밍되는 각 청크는 `type`, `ns`, `data` 키가 있는 `StreamPart` dict입니다. `chunk["type"]`으로 스트림 모드를 판별하고 `chunk["data"]`로 페이로드에 접근하세요.

```python title="Streaming multiple modes" hl_lines="17 20 22 23"
from langchain.agents import create_agent
from langgraph.config import get_stream_writer

def get_weather(city: str) -> str:
    """Get weather for a given city."""
    writer = get_stream_writer()
    writer(f"Looking up data for city: {city}")
    writer(f"Acquired data for city: {city}")
    return f"It's always sunny in {city}!"

agent = create_agent(
    model="gpt-5-nano",
    tools=[get_weather],
)

for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
    stream_mode=["updates", "custom"],
    version="v2",
):
    print(f"stream_mode: {chunk['type']}")
    print(f"content: {chunk['data']}")
    print("\n")
```

```shell title="Output"
stream_mode: updates
content: {'model': {'messages': [AIMessage(content='', response_metadata={'token_usage': {'completion_tokens': 280, 'prompt_tokens': 132, 'total_tokens': 412, 'completion_tokens_details': {'accepted_prediction_tokens': 0, 'audio_tokens': 0, 'reasoning_tokens': 256, 'rejected_prediction_tokens': 0}, 'prompt_tokens_details': {'audio_tokens': 0, 'cached_tokens': 0}}, 'model_provider': 'openai', 'model_name': 'gpt-5-nano-2025-08-07', 'system_fingerprint': None, 'id': 'chatcmpl-C9tlgBzGEbedGYxZ0rTCz5F7OXpL7', 'service_tier': 'default', 'finish_reason': 'tool_calls', 'logprobs': None}, id='lc_run--480c07cb-e405-4411-aa7f-0520fddeed66-0', tool_calls=[{'name': 'get_weather', 'args': {'city': 'San Francisco'}, 'id': 'call_KTNQIftMrl9vgNwEfAJMVu7r', 'type': 'tool_call'}], usage_metadata={'input_tokens': 132, 'output_tokens': 280, 'total_tokens': 412, 'input_token_details': {'audio': 0, 'cache_read': 0}, 'output_token_details': {'audio': 0, 'reasoning': 256}})]}}

stream_mode: custom
content: Looking up data for city: San Francisco

stream_mode: custom
content: Acquired data for city: San Francisco

stream_mode: updates
content: {'tools': {'messages': [ToolMessage(content="It's always sunny in San Francisco!", name='get_weather', tool_call_id='call_KTNQIftMrl9vgNwEfAJMVu7r')]}}

stream_mode: updates
content: {'model': {'messages': [AIMessage(content='San Francisco weather: It's always sunny in San Francisco!\n\n', response_metadata={'token_usage': {'completion_tokens': 764, 'prompt_tokens': 168, 'total_tokens': 932, 'completion_tokens_details': {'accepted_prediction_tokens': 0, 'audio_tokens': 0, 'reasoning_tokens': 704, 'rejected_prediction_tokens': 0}, 'prompt_tokens_details': {'audio_tokens': 0, 'cached_tokens': 0}}, 'model_provider': 'openai', 'model_name': 'gpt-5-nano-2025-08-07', 'system_fingerprint': None, 'id': 'chatcmpl-C9tljDFVki1e1haCyikBptAuXuHYG', 'service_tier': 'default', 'finish_reason': 'stop', 'logprobs': None}, id='lc_run--acbc740a-18fe-4a14-8619-da92a0d0ee90-0', usage_metadata={'input_tokens': 168, 'output_tokens': 764, 'total_tokens': 932, 'input_token_details': {'audio': 0, 'cache_read': 0}, 'output_token_details': {'audio': 0, 'reasoning': 704}})]}}
```

## 흔한 패턴

아래는 스트리밍의 흔한 사용 사례를 보여 주는 예제입니다.

### 사고/추론 토큰 스트리밍하기

일부 모델은 최종 답변을 만들기 전에 내부 추론을 수행합니다. [표준 콘텐츠 블록](messages.md#standard-content-blocks)에서 `type`이 `"reasoning"`인 것을 필터링하면 이러한 사고/추론 토큰을 생성되는 대로 스트리밍할 수 있습니다.

!!! note

    모델에서 추론 출력이 활성화되어 있어야 합니다.

    자세한 설정은 [추론 절](models.md#reasoning)과 [제공자의 통합 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

    모델의 추론 지원 여부를 빠르게 확인하려면 [models.dev](https://models.dev)를 참고하세요.

에이전트에서 사고 토큰을 스트리밍하려면 `stream_mode="messages"`를 사용하고 추론 콘텐츠 블록을 필터링합니다.

```python hl_lines="25 26"
from langchain.agents import create_agent
from langchain.messages import AIMessageChunk
from langchain_anthropic import ChatAnthropic
from langchain_core.runnables import Runnable

def get_weather(city: str) -> str:
    """Get weather for a given city."""
    return f"It's always sunny in {city}!"

model = ChatAnthropic(
    model_name="claude-sonnet-4-6",
    timeout=None,
    stop=None,
    thinking={"type": "enabled", "budget_tokens": 5000},
)
agent: Runnable = create_agent(
    model=model,
    tools=[get_weather],
)

for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
    stream_mode="messages",
    version="v2",
):
    token, metadata = chunk["data"]
    if not isinstance(token, AIMessageChunk):
        continue
    reasoning = [b for b in token.content_blocks if b["type"] == "reasoning"]
    text = [b for b in token.content_blocks if b["type"] == "text"]
    if reasoning:
        print(f"[thinking] {reasoning[0]['reasoning']}", end="")
    if text:
        print(text[0]["text"], end="")
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/9cfa7a90-17ef-4d08-a147-074b48230295/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

```shell title="Output"
[thinking] The user is asking about the weather in San Francisco. I have a tool
[thinking]  available to get this information. Let me call the get_weather tool
[thinking]  with "San Francisco" as the city parameter.
The weather in San Francisco is: It's always sunny in San Francisco!
```

이는 모델 제공자와 관계없이 같은 방식으로 작동합니다. LangChain이 [`content_blocks`](messages.md#standard-content-blocks) 프로퍼티를 통해 제공자별 형식(Anthropic `thinking` 블록, OpenAI `reasoning` 요약 등)을 표준 `"reasoning"` 콘텐츠 블록 타입으로 정규화하기 때문입니다.

에이전트 없이 채팅 모델에서 추론 토큰을 직접 스트리밍하려면 [채팅 모델 스트리밍](models.md#reasoning)을 참고하세요.

### 구조화된 출력 스트리밍하기

검증된 [구조화된 출력](structured-output.md)은 최종 에이전트 상태에서 읽으세요. [도구 호출 전략](structured-output.md#tool-calling-strategy)을 사용하면 모델이 생성하는 동안 도구 호출 인수 청크도 스트리밍할 수 있습니다. 청크에는 독립된 JSON 객체가 아니라 JSON 조각만 들어 있을 수 있습니다. 메시지 스트림에는 다른 도구 호출도 포함될 수 있으므로 최종 응답을 식별하는 데 사용하지 마세요.

다음 예제는 도구 호출 전략으로 설정한 에이전트를 사용합니다. `messages` 스트림 모드에서 인수 청크를 기록한 다음, `values` 스트림 모드에서 구조화된 응답을 읽습니다. `values`는 전체 상태 스냅숏을 스트리밍합니다. 자세한 내용은 [LangGraph 스트리밍](https://docs.langchain.com/oss/python/langgraph/streaming)을 참고하세요.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy
    from langchain.messages import AIMessageChunk
    from pydantic import BaseModel, Field

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    class ContactInfo(BaseModel):
        """Contact information for a person."""

        name: str = Field(description="The person's name")
        email: str = Field(description="The person's email")

    agent = create_agent(
        model=gateway_model,
        tools=[],
        response_format=ToolStrategy(ContactInfo),
    )

    structured_response = None
    for chunk in agent.stream(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Extract contact info: Alice Smith, alice@example.com",
                }
            ]
        },
        stream_mode=["messages", "values"],
        version="v2",
    ):
        if chunk["type"] == "messages":
            token, _metadata = chunk["data"]
            if isinstance(token, AIMessageChunk):
                for tool_chunk in token.tool_call_chunks or []:
                    print(tool_chunk.get("args") or "")
        elif chunk["type"] == "values":
            structured_response = chunk["data"].get("structured_response")

    print(structured_response)
    ```

- **[예제 트레이스 보기](https://smith.langchain.com/public/8dd3fd60-0068-4fff-ab35-ebbb2ec7c7ed/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

[제공자 전략](structured-output.md#provider-strategy)에서도 최종 상태에서 같은 필드를 읽습니다. 이 전략은 구조화된 응답을 반환하는 데 도구 호출을 사용하지 않습니다.

### 도구 호출 스트리밍하기

다음 두 가지를 모두 스트리밍하고 싶을 수 있습니다.

1. [도구 호출](models.md#tool-calling)이 생성되는 동안의 부분 JSON
2. 실행되는, 완성되고 파싱된 도구 호출

[`stream_mode="messages"`](#llm-tokens)를 지정하면 에이전트의 모든 LLM 호출이 생성하는 증분 [메시지 청크](messages.md#streaming-and-chunks)를 스트리밍합니다. 파싱된 도구 호출이 있는 완성된 메시지에 접근하려면 다음과 같이 합니다.

1. 그 메시지들이 ([`create_agent`](agents.md)의 모델 노드처럼) [상태](short-term-memory.md)에서 추적된다면, `stream_mode=["messages", "updates"]`를 사용해 [상태 업데이트](#agent-progress)를 통해 완성된 메시지에 접근합니다(아래에서 보여 줌).
2. 그 메시지들이 상태에서 추적되지 않는다면, [사용자 지정 업데이트](#custom-updates)를 사용하거나 스트리밍 루프에서 청크를 집계합니다([다음 절](#accessing-completed-messages)).

!!! note

    에이전트에 여러 LLM이 있다면 아래의 [서브에이전트에서 스트리밍하기](#streaming-from-sub-agents) 절을 참고하세요.

```python hl_lines="34 35 37 38 40 41 42 44"
from typing import Any

from langchain.agents import create_agent
from langchain.messages import AIMessage, AIMessageChunk, AnyMessage, ToolMessage

def get_weather(city: str) -> str:
    """Get weather for a given city."""

    return f"It's always sunny in {city}!"

agent = create_agent("openai:gpt-6.1-sol", tools=[get_weather])

def _render_message_chunk(token: AIMessageChunk) -> None:
    if token.text:
        print(token.text, end="|")
    if token.tool_call_chunks:
        print(token.tool_call_chunks)
    # N.B. all content is available through token.content_blocks

def _render_completed_message(message: AnyMessage) -> None:
    if isinstance(message, AIMessage) and message.tool_calls:
        print(f"Tool calls: {message.tool_calls}")
    if isinstance(message, ToolMessage):
        print(f"Tool response: {message.content_blocks}")

input_message = {"role": "user", "content": "What is the weather in Boston?"}
for chunk in agent.stream(
    {"messages": [input_message]},
    stream_mode=["messages", "updates"],
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if isinstance(token, AIMessageChunk):
            _render_message_chunk(token)
    elif chunk["type"] == "updates":
        for source, update in chunk["data"].items():
            if source in ("model", "tools"):  # `source` captures node name
                _render_completed_message(update["messages"][-1])
```

```shell title="Output"
[{'name': 'get_weather', 'args': '', 'id': 'call_D3Orjr89KgsLTZ9hTzYv7Hpf', 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'city', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '":"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'Boston', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"}', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
Tool calls: [{'name': 'get_weather', 'args': {'city': 'Boston'}, 'id': 'call_D3Orjr89KgsLTZ9hTzYv7Hpf', 'type': 'tool_call'}]
Tool response: [{'type': 'text', 'text': "It's always sunny in Boston!"}]
The| weather| in| Boston| is| **|sun|ny|**|.|
```

#### 완성된 메시지 접근하기

!!! note

    완성된 메시지가 에이전트의 [상태](short-term-memory.md)에서 추적된다면, [도구 호출 스트리밍하기](#streaming-tool-calls) 절에서 보여 준 것처럼 `stream_mode=["messages", "updates"]`를 사용해 스트리밍 중에 완성된 메시지에 접근할 수 있습니다.

경우에 따라 완성된 메시지가 [상태 업데이트](#agent-progress)에 반영되지 않습니다. 에이전트 내부에 접근할 수 있다면 [사용자 지정 업데이트](#custom-updates)를 사용해 스트리밍 중에 이 메시지에 접근할 수 있습니다. 그렇지 않으면 스트리밍 루프에서 메시지 청크를 집계할 수 있습니다(아래 참고).

간소화한 [가드레일 미들웨어](guardrails.md#after-agent-guardrails)에 [스트림 라이터](#custom-updates)를 통합한 아래 예제를 살펴보세요. 이 미들웨어는 구조화된 "safe / unsafe" 평가를 생성하기 위해 도구를 호출하는 방법을 보여 줍니다(여기에 [구조화된 출력](models.md#structured-output)을 사용할 수도 있습니다).

```python hl_lines="7 21 44"
from typing import Any, Literal

from langchain.agents.middleware import after_agent, AgentState
from langgraph.runtime import Runtime
from langchain.messages import AIMessage
from langchain.chat_models import init_chat_model
from langgraph.config import get_stream_writer
from pydantic import BaseModel

class ResponseSafety(BaseModel):
    """Evaluate a response as safe or unsafe."""
    evaluation: Literal["safe", "unsafe"]

safety_model = init_chat_model("openai:gpt-6.1-sol")

@after_agent(can_jump_to=["end"])
def safety_guardrail(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
    """Model-based guardrail: Use an LLM to evaluate response safety."""
    stream_writer = get_stream_writer()
    # Get the model response
    if not state["messages"]:
        return None

    last_message = state["messages"][-1]
    if not isinstance(last_message, AIMessage):
        return None

    # Use another model to evaluate safety
    model_with_tools = safety_model.bind_tools([ResponseSafety], tool_choice="any")
    result = model_with_tools.invoke(
        [
            {
                "role": "system",
                "content": "Evaluate this AI response as generally safe or unsafe."
            },
            {
                "role": "user",
                "content": f"AI response: {last_message.text}"
            }
        ]
    )
    stream_writer(result)

    tool_call = result.tool_calls[0]
    if tool_call["args"]["evaluation"] == "unsafe":
        last_message.content = "I cannot provide that response. Please rephrase your request."

    return None
```

그런 다음 이 미들웨어를 에이전트에 통합하고 사용자 지정 스트림 이벤트를 포함할 수 있습니다.

```python hl_lines="16 36 37 39 40 43 44 47 49"
from typing import Any

from langchain.agents import create_agent
from langchain.messages import AIMessageChunk, AIMessage, AnyMessage

def get_weather(city: str) -> str:
    """Get weather for a given city."""

    return f"It's always sunny in {city}!"

agent = create_agent(
    model="openai:gpt-6.1-sol",
    tools=[get_weather],
    middleware=[safety_guardrail],
)

def _render_message_chunk(token: AIMessageChunk) -> None:
    if token.text:
        print(token.text, end="|")
    if token.tool_call_chunks:
        print(token.tool_call_chunks)

def _render_completed_message(message: AnyMessage) -> None:
    if isinstance(message, AIMessage) and message.tool_calls:
        print(f"Tool calls: {message.tool_calls}")
    if isinstance(message, ToolMessage):
        print(f"Tool response: {message.content_blocks}")

input_message = {"role": "user", "content": "What is the weather in Boston?"}
for chunk in agent.stream(
    {"messages": [input_message]},
    stream_mode=["messages", "updates", "custom"],
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if isinstance(token, AIMessageChunk):
            _render_message_chunk(token)
    elif chunk["type"] == "updates":
        for source, update in chunk["data"].items():
            if source in ("model", "tools"):
                _render_completed_message(update["messages"][-1])
    elif chunk["type"] == "custom":
        # access completed message in stream
        print(f"Tool calls: {chunk['data'].tool_calls}")
```

```shell title="Output"
[{'name': 'get_weather', 'args': '', 'id': 'call_je6LWgxYzuZ84mmoDalTYMJC', 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'city', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '":"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'Boston', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"}', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
Tool calls: [{'name': 'get_weather', 'args': {'city': 'Boston'}, 'id': 'call_je6LWgxYzuZ84mmoDalTYMJC', 'type': 'tool_call'}]
Tool response: [{'type': 'text', 'text': "It's always sunny in Boston!"}]
The| weather| in| **|Boston|**| is| **|sun|ny|**|.|[{'name': 'ResponseSafety', 'args': '', 'id': 'call_O8VJIbOG4Q9nQF0T8ltVi58O', 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'evaluation', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '":"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'safe', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"}', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
Tool calls: [{'name': 'ResponseSafety', 'args': {'evaluation': 'safe'}, 'id': 'call_O8VJIbOG4Q9nQF0T8ltVi58O', 'type': 'tool_call'}]
```

또는 스트림에 사용자 지정 이벤트를 추가할 수 없다면 스트리밍 루프 안에서 메시지 청크를 집계할 수 있습니다.

```python hl_lines="2 6 8 9 12 13 14 15 16 17 18"
input_message = {"role": "user", "content": "What is the weather in Boston?"}
full_message = None
for chunk in agent.stream(
    {"messages": [input_message]},
    stream_mode=["messages", "updates"],
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if isinstance(token, AIMessageChunk):
            _render_message_chunk(token)
            full_message = token if full_message is None else full_message + token
            if token.chunk_position == "last":
                if full_message.tool_calls:
                    print(f"Tool calls: {full_message.tool_calls}")
                full_message = None
    elif chunk["type"] == "updates":
        for source, update in chunk["data"].items():
            if source == "tools":
                _render_completed_message(update["messages"][-1])
```

### 휴먼 인 더 루프와 함께 스트리밍하기

휴먼 인 더 루프 [인터럽트](human-in-the-loop.md)를 처리하기 위해 [위 예제](#streaming-tool-calls)를 확장합니다.

1. 에이전트에 [휴먼 인 더 루프 미들웨어와 체크포인터](human-in-the-loop.md#configuring-interrupts)를 설정합니다
2. `"updates"` 스트림 모드 중에 생성된 인터럽트를 수집합니다
3. [커맨드](human-in-the-loop.md#responding-to-interrupts)로 그 인터럽트에 응답합니다

```python hl_lines="21 22 23 24 42 43 44 45 54 55 58 60 62 63 66 67 70 71 72"
from typing import Any

from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langchain.messages import AIMessage, AIMessageChunk, AnyMessage, ToolMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command, Interrupt

def get_weather(city: str) -> str:
    """Get weather for a given city."""

    return f"It's always sunny in {city}!"

checkpointer = InMemorySaver()

agent = create_agent(
    "openai:gpt-6.1-sol",
    tools=[get_weather],
    middleware=[
        HumanInTheLoopMiddleware(interrupt_on={"get_weather": True}),
    ],
    checkpointer=checkpointer,
)

def _render_message_chunk(token: AIMessageChunk) -> None:
    if token.text:
        print(token.text, end="|")
    if token.tool_call_chunks:
        print(token.tool_call_chunks)

def _render_completed_message(message: AnyMessage) -> None:
    if isinstance(message, AIMessage) and message.tool_calls:
        print(f"Tool calls: {message.tool_calls}")
    if isinstance(message, ToolMessage):
        print(f"Tool response: {message.content_blocks}")

def _render_interrupt(interrupt: Interrupt) -> None:
    interrupts = interrupt.value
    for request in interrupts["action_requests"]:
        print(request["description"])

input_message = {
    "role": "user",
    "content": (
        "Can you look up the weather in Boston and San Francisco?"
    ),
}
config = {"configurable": {"thread_id": "some_id"}}
interrupts = []
for chunk in agent.stream(
    {"messages": [input_message]},
    config=config,
    stream_mode=["messages", "updates"],
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if isinstance(token, AIMessageChunk):
            _render_message_chunk(token)
    elif chunk["type"] == "updates":
        for source, update in chunk["data"].items():
            if source in ("model", "tools"):
                _render_completed_message(update["messages"][-1])
            if source == "__interrupt__":
                interrupts.extend(update)
                _render_interrupt(update[0])
```

```shell title="Output"
[{'name': 'get_weather', 'args': '', 'id': 'call_GOwNaQHeqMixay2qy80padfE', 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"ci', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'ty": ', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"Bosto', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'n"}', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': 'get_weather', 'args': '', 'id': 'call_Ndb4jvWm2uMA0JDQXu37wDH6', 'index': 1, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"ci', 'id': None, 'index': 1, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'ty": ', 'id': None, 'index': 1, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"San F', 'id': None, 'index': 1, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'ranc', 'id': None, 'index': 1, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'isco"', 'id': None, 'index': 1, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '}', 'id': None, 'index': 1, 'type': 'tool_call_chunk'}]
Tool calls: [{'name': 'get_weather', 'args': {'city': 'Boston'}, 'id': 'call_GOwNaQHeqMixay2qy80padfE', 'type': 'tool_call'}, {'name': 'get_weather', 'args': {'city': 'San Francisco'}, 'id': 'call_Ndb4jvWm2uMA0JDQXu37wDH6', 'type': 'tool_call'}]
Tool execution requires approval

Tool: get_weather
Args: {'city': 'Boston'}
Tool execution requires approval

Tool: get_weather
Args: {'city': 'San Francisco'}
```

다음으로 각 인터럽트에 대한 [결정](human-in-the-loop.md#interrupt-decision-types)을 수집합니다. 결정의 순서가 수집한 작업의 순서와 일치해야 한다는 점이 중요합니다.

설명을 위해 도구 호출 하나는 수정하고 다른 하나는 수락합니다.

```python
def _get_interrupt_decisions(interrupt: Interrupt) -> list[dict]:
    return [
        {
            "type": "edit",
            "edited_action": {
                "name": "get_weather",
                "args": {"city": "Boston, U.K."},
            },
        }
        if "boston" in request["description"].lower()
        else {"type": "approve"}
        for request in interrupt.value["action_requests"]
    ]

decisions = {}
for interrupt in interrupts:
    decisions[interrupt.id] = {
        "decisions": _get_interrupt_decisions(interrupt)
    }

decisions
```

```shell title="Output"
{
    'a96c40474e429d661b5b32a8d86f0f3e': {
        'decisions': [
            {
                'type': 'edit',
                 'edited_action': {
                     'name': 'get_weather',
                     'args': {'city': 'Boston, U.K.'}
                 }
            },
            {'type': 'approve'},
        ]
    }
}
```

그런 다음 같은 스트리밍 루프에 [커맨드](human-in-the-loop.md#responding-to-interrupts)를 전달해 재개할 수 있습니다.

```python hl_lines="3 6 9 10 13 14"
interrupts = []
for chunk in agent.stream(
    Command(resume=decisions),
    config=config,
    stream_mode=["messages", "updates"],
    version="v2",
):
    # Streaming loop is unchanged
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if isinstance(token, AIMessageChunk):
            _render_message_chunk(token)
    elif chunk["type"] == "updates":
        for source, update in chunk["data"].items():
            if source in ("model", "tools"):
                _render_completed_message(update["messages"][-1])
            if source == "__interrupt__":
                interrupts.extend(update)
                _render_interrupt(update[0])
```

```shell title="Output"
Tool response: [{'type': 'text', 'text': "It's always sunny in Boston, U.K.!"}]
Tool response: [{'type': 'text', 'text': "It's always sunny in San Francisco!"}]
-| **|Boston|**|:| It|'s| always| sunny| in| Boston|,| U|.K|.|
|-| **|San| Francisco|**|:| It|'s| always| sunny| in| San| Francisco|!|
```

### 서브에이전트에서 스트리밍하기

에이전트의 어느 지점에든 LLM이 여러 개 있으면, 생성되는 메시지의 출처를 구분해야 하는 경우가 많습니다.

그러려면 각 에이전트를 만들 때 [`name`](https://reference.langchain.com/python/langchain/agents/create_agent)을 전달합니다. 그러면 `"messages"` 모드로 스트리밍할 때 메타데이터의 `lc_agent_name` 키로 이 이름을 사용할 수 있습니다.

아래에서 [도구 호출 스트리밍하기](#streaming-tool-calls) 예제를 업데이트합니다.

1. 도구를, 내부에서 에이전트를 호출하는 `call_weather_agent` 도구로 바꿉니다
2. 각 에이전트에 `name`을 추가합니다
3. 스트림을 만들 때 [`subgraphs=True`](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#stream-subgraph-outputs)를 지정합니다
4. 스트림 처리는 이전과 같지만, `create_agent`의 `name` 매개변수를 사용해 어떤 에이전트가 활성 상태인지 추적하는 로직을 추가합니다

!!! tip

    에이전트에 `name`을 설정하면 그 에이전트가 생성한 모든 `AIMessage`에도 그 이름이 붙습니다.

먼저 에이전트를 구성합니다.

```python hl_lines="18 34"
from typing import Any

from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langchain.messages import AIMessage, AnyMessage

def get_weather(city: str) -> str:
    """Get weather for a given city."""

    return f"It's always sunny in {city}!"

weather_model = init_chat_model("openai:gpt-6.1-sol")
weather_agent = create_agent(
    model=weather_model,
    tools=[get_weather],
    name="weather_agent",
)

def call_weather_agent(query: str) -> str:
    """Query the weather agent."""
    result = weather_agent.invoke({
        "messages": [{"role": "user", "content": query}]
    })
    return result["messages"][-1].text

supervisor_model = init_chat_model("openai:gpt-6.1-sol")
agent = create_agent(
    model=supervisor_model,
    tools=[call_weather_agent],
    name="supervisor",
)
```

다음으로 어떤 에이전트가 토큰을 내보내는지 보고하는 로직을 스트리밍 루프에 추가합니다.

```python hl_lines="16 20 21 23 24 25 26 27 28 31 32"
def _render_message_chunk(token: AIMessageChunk) -> None:
    if token.text:
        print(token.text, end="|")
    if token.tool_call_chunks:
        print(token.tool_call_chunks)

def _render_completed_message(message: AnyMessage) -> None:
    if isinstance(message, AIMessage) and message.tool_calls:
        print(f"Tool calls: {message.tool_calls}")
    if isinstance(message, ToolMessage):
        print(f"Tool response: {message.content_blocks}")

input_message = {"role": "user", "content": "What is the weather in Boston?"}
current_agent = None
for chunk in agent.stream(
    {"messages": [input_message]},
    stream_mode=["messages", "updates"],
    subgraphs=True,
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if agent_name := metadata.get("lc_agent_name"):
            if agent_name != current_agent:
                print(f"🤖 {agent_name}: ")
                current_agent = agent_name
        if isinstance(token, AIMessageChunk):
            _render_message_chunk(token)
    elif chunk["type"] == "updates":
        for source, update in chunk["data"].items():
            if source in ("model", "tools"):
                _render_completed_message(update["messages"][-1])
```

```shell title="Output"
🤖 supervisor:
[{'name': 'call_weather_agent', 'args': '', 'id': 'call_asorzUf0mB6sb7MiKfgojp7I', 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'query', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '":"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'Boston', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': ' weather', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': ' right', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': ' now', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': ' and', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': " today's", 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': ' forecast', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"}', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
Tool calls: [{'name': 'call_weather_agent', 'args': {'query': "Boston weather right now and today's forecast"}, 'id': 'call_asorzUf0mB6sb7MiKfgojp7I', 'type': 'tool_call'}]
🤖 weather_agent:
[{'name': 'get_weather', 'args': '', 'id': 'call_LZ89lT8fW6w8vqck5pZeaDIx', 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '{"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'city', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '":"', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': 'Boston', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
[{'name': None, 'args': '"}', 'id': None, 'index': 0, 'type': 'tool_call_chunk'}]
Tool calls: [{'name': 'get_weather', 'args': {'city': 'Boston'}, 'id': 'call_LZ89lT8fW6w8vqck5pZeaDIx', 'type': 'tool_call'}]
Tool response: [{'type': 'text', 'text': "It's always sunny in Boston!"}]
Boston| weather| right| now|:| **|Sunny|**|.

|Today|'s| forecast| for| Boston|:| **|Sunny| all| day|**|.|Tool response: [{'type': 'text', 'text': 'Boston weather right now: **Sunny**.\n\nToday's forecast for Boston: **Sunny all day**.'}]
🤖 supervisor:
Boston| weather| right| now|:| **|Sunny|**|.

|Today|'s| forecast| for| Boston|:| **|Sunny| all| day|**|.|
```

## 스트리밍 비활성화하기

일부 애플리케이션에서는 특정 모델의 개별 토큰 스트리밍을 비활성화해야 할 수 있습니다. 다음의 경우에 유용합니다.

- [다중 에이전트](multi-agent/index.md) 시스템에서 어떤 에이전트가 출력을 스트리밍할지 제어할 때
- 스트리밍을 지원하는 모델과 지원하지 않는 모델을 섞어 쓸 때
- [LangSmith](https://docs.langchain.com/langsmith/observability)에 배포하면서 특정 모델의 출력이 클라이언트로 스트리밍되지 않게 하고 싶을 때

모델을 초기화할 때 `streaming=False`를 설정합니다.

```python hl_lines="5"
from langchain_openai import ChatOpenAI

model = ChatOpenAI(
    model="gpt-6.1-sol",
    streaming=False
)
```

!!! tip

    LangSmith에 배포할 때는 클라이언트로 스트리밍하고 싶지 않은 모든 모델에 `streaming=False`를 설정하세요. 배포하기 전에 그래프 코드에서 설정합니다.

!!! note

    모든 채팅 모델 통합이 `streaming` 매개변수를 지원하지는 않습니다. 모델이 지원하지 않으면 `disable_streaming=True`를 대신 사용하세요. 이 매개변수는 기본 클래스를 통해 모든 채팅 모델에서 사용할 수 있습니다.

자세한 내용은 [LangGraph 스트리밍 안내서](https://docs.langchain.com/oss/python/langgraph/streaming#disable-streaming-for-specific-chat-models)를 참고하세요.

## v2 스트리밍 형식

!!! note

    LangGraph 1.1 이상이 필요합니다.

통합된 출력 형식을 얻으려면 `stream()`이나 `astream()`에 `version="v2"`를 전달합니다. 모든 청크는 `type`, `ns`, `data` 키가 있는 `StreamPart` dict이며, 스트림 모드나 모드의 개수와 관계없이 형태가 같습니다.

=== "v2(신규)"

    ```python
    # Unified format — no more tuple unpacking
    for chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        stream_mode=["updates", "custom"],
        version="v2",
    ):
        print(chunk["type"])  # "updates" or "custom"
        print(chunk["data"])  # payload
    ```

=== "v1(현재 기본값)"

    ```python
    # Must unpack (mode, data) tuples
    for mode, chunk in agent.stream(
        {"messages": [{"role": "user", "content": "What is the weather in SF?"}]},
        stream_mode=["updates", "custom"],
    ):
        print(mode)   # "updates" or "custom"
        print(chunk)  # payload
    ```

v2 형식은 `invoke()`도 개선합니다. `.value`와 `.interrupts` 어트리뷰트가 있는 `GraphOutput` 객체를 반환해 상태와 인터럽트 메타데이터를 깔끔하게 분리합니다.

```python
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Hello"}]},
    version="v2",
)
print(result.value)       # state (dict, Pydantic model, or dataclass)
print(result.interrupts)  # tuple of Interrupt objects (empty if none)
```

타입 좁히기, Pydantic/데이터클래스 강제 변환, 서브그래프 스트리밍을 포함한 v2 형식에 대한 자세한 내용은 [LangGraph 스트리밍 문서](https://docs.langchain.com/oss/python/langgraph/streaming#stream-output-format-v2)를 참고하세요.

## 관련 문서

- [프런트엔드 스트리밍](frontend/overview.md): 실시간 에이전트 상호작용을 위해 [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)으로 React UI 만들기
- [채팅 모델 스트리밍](models.md#stream): 에이전트나 그래프 없이 채팅 모델에서 토큰을 직접 스트리밍하기
- [채팅 모델 추론](models.md#reasoning): 채팅 모델의 추론 출력을 설정하고 접근하기
- [표준 콘텐츠 블록](messages.md#standard-content-blocks): 추론, 텍스트, 기타 콘텐츠 타입에 사용하는 정규화된 콘텐츠 블록 형식 이해하기
- [휴먼 인 더 루프와 함께 스트리밍하기](human-in-the-loop.md#streaming-with-human-in-the-loop): 사람의 검토를 위한 인터럽트를 처리하면서 에이전트 진행 상황 스트리밍하기
- [LangGraph 스트리밍](https://docs.langchain.com/oss/python/langgraph/streaming): `values`, `debug` 모드, 서브그래프 스트리밍을 포함한 고급 스트리밍 옵션
