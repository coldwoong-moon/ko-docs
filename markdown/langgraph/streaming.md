<!-- 원문: https://docs.langchain.com/oss/python/langgraph/streaming | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 스트리밍

LangGraph는 실시간 업데이트를 보여 주기 위한 스트리밍 시스템을 구현합니다. 스트리밍은 LLM 기반 애플리케이션의 응답성을 높이는 데 매우 중요합니다. 완전한 응답이 준비되기 전에도 출력을 점진적으로 표시하므로, 특히 LLM의 지연 시간을 다룰 때 사용자 경험(UX)을 크게 개선합니다.

## 시작하기

### 기본 사용법

LangGraph 그래프는 스트리밍된 출력을 이터레이터로 산출하는 [`stream`](https://reference.langchain.com/python/langgraph/pregel/#langgraph.pregel.Pregel.stream)(동기)과 [`astream`](https://reference.langchain.com/python/langgraph/pregel/#langgraph.pregel.Pregel.astream)(비동기) 메서드를 제공합니다. 받을 데이터를 제어하려면 하나 이상의 [스트림 모드](#stream-modes)를 전달합니다.

```python hl_lines="3 4"
for chunk in graph.stream(
    {"topic": "ice cream"},
    stream_mode=["updates", "custom"],
    version="v2",
):
    if chunk["type"] == "updates":
        for node_name, state in chunk["data"].items():
            print(f"Node {node_name} updated: {state}")
    elif chunk["type"] == "custom":
        print(f"Status: {chunk['data']['status']}")
```

```shell title="Output"
Status: thinking of a joke...
Node generate_joke updated: {'joke': 'Why did the ice cream go to school? To get a sundae education!'}
```

??? note "전체 예제"

    ```python
    from typing import TypedDict
    from langgraph.graph import StateGraph, START, END
    from langgraph.config import get_stream_writer

    class State(TypedDict):
        topic: str
        joke: str

    def generate_joke(state: State):
        writer = get_stream_writer()
        writer({"status": "thinking of a joke..."})
        return {"joke": f"Why did the {state['topic']} go to school? To get a sundae education!"}

    graph = (
        StateGraph(State)
        .add_node(generate_joke)
        .add_edge(START, "generate_joke")
        .add_edge("generate_joke", END)
        .compile()
    )

    for chunk in graph.stream(
        {"topic": "ice cream"},
        stream_mode=["updates", "custom"],
        version="v2",
    ):
        if chunk["type"] == "updates":
            for node_name, state in chunk["data"].items():
                print(f"Node {node_name} updated: {state}")
        elif chunk["type"] == "custom":
            print(f"Status: {chunk['data']['status']}")
    ```

    ```shell title="Output"
    Status: thinking of a joke...
    Node generate_joke updated: {'joke': 'Why did the ice cream go to school? To get a sundae education!'}
    ```

!!! tip

    [LangSmith](https://smith.langchain.com)로 스트리밍 이벤트를 디버깅하고, LLM 출력을 토큰별로 살펴보고, 지연 시간을 모니터링하세요. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langgraph)을 따르세요.

### 스트림 출력 형식(v2)

!!! note

    LangGraph 1.1 이상이 필요합니다. 이 페이지의 모든 예제는 `version="v2"`를 사용합니다.

`stream()`이나 `astream()`에 `version="v2"`를 전달하면 통일된 출력 형식을 얻습니다. 스트림 모드, 모드 개수, 서브그래프 설정과 관계없이 모든 청크는 일관된 형태의 `StreamPart` 딕셔너리입니다.

```python
{
    "type": "values" | "updates" | "messages" | "custom" | "checkpoints" | "tasks" | "debug",
    "ns": (),           # namespace tuple, populated for subgraph events
    "data": ...,        # the actual payload (type varies by stream mode)
}
```

각 스트림 모드에는 대응하는 `TypedDict`가 있으며, [`ValuesStreamPart`](https://reference.langchain.com/python/langgraph/types/ValuesStreamPart), [`UpdatesStreamPart`](https://reference.langchain.com/python/langgraph/types/UpdatesStreamPart), [`MessagesStreamPart`](https://reference.langchain.com/python/langgraph/types/MessagesStreamPart), [`CustomStreamPart`](https://reference.langchain.com/python/langgraph/types/CustomStreamPart), [`CheckpointStreamPart`](https://reference.langchain.com/python/langgraph/types/CheckpointStreamPart), [`TasksStreamPart`](https://reference.langchain.com/python/langgraph/types/TasksStreamPart), [`DebugStreamPart`](https://reference.langchain.com/python/langgraph/types/DebugStreamPart)입니다. 이 타입들은 `langgraph.types`에서 임포트할 수 있습니다. 유니언 타입 [`StreamPart`](https://reference.langchain.com/python/langgraph/types/StreamPart)는 `part["type"]`에 대한 서로소 유니언이므로, 편집기와 타입 검사기에서 타입 좁히기를 완전히 활용할 수 있습니다.

v1(기본값)에서는 스트리밍 옵션에 따라 출력 형식이 달라집니다(단일 모드는 원시 데이터, 여러 모드는 `(mode, data)` 튜플, 서브그래프는 `(namespace, data)` 튜플을 반환). v2에서는 형식이 항상 같습니다.

=== "v2(신규)"

    ```python
    for chunk in graph.stream(inputs, stream_mode="updates", version="v2"):
        print(chunk["type"])  # "updates"
        print(chunk["ns"])    # ()
        print(chunk["data"])  # {"node_name": {"key": "value"}}
    ```

=== "v1(현재 기본값)"

    ```python
    for chunk in graph.stream(inputs, stream_mode="updates"):
        print(chunk)  # {"node_name": {"key": "value"}}
    ```

v2 형식은 타입 좁히기도 가능하게 합니다. 즉 `chunk["type"]`으로 청크를 필터링해 올바른 페이로드 타입을 얻을 수 있습니다. 각 분기는 `part["data"]`를 해당 모드의 특정 타입으로 좁힙니다.

```python
for part in graph.stream(
    {"topic": "ice cream"},
    stream_mode=["values", "updates", "messages", "custom"],
    version="v2",
):
    if part["type"] == "values":
        # ValuesStreamPart — full state snapshot after each step
        print(f"State: topic={part['data']['topic']}")
    elif part["type"] == "updates":
        # UpdatesStreamPart — only the changed keys from each node
        for node_name, state in part["data"].items():
            print(f"Node `{node_name}` updated: {state}")
    elif part["type"] == "messages":
        # MessagesStreamPart — (message_chunk, metadata) from LLM calls
        msg, metadata = part["data"]
        print(msg.content, end="", flush=True)
    elif part["type"] == "custom":
        # CustomStreamPart — arbitrary data from get_stream_writer()
        print(f"Progress: {part['data']['progress']}%")
```

## 스트림 모드

[`stream`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.stream)이나 [`astream`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.astream) 메서드에 다음 스트림 모드 중 하나 이상을 리스트로 전달합니다.

| 모드 | 타입 | 설명 |
| :--- | :--- | :---------- |
| [values](#graph-state) | [`ValuesStreamPart`](https://reference.langchain.com/python/langgraph/types/ValuesStreamPart) | 각 단계 뒤의 전체 상태. |
| [updates](#graph-state) | [`UpdatesStreamPart`](https://reference.langchain.com/python/langgraph/types/UpdatesStreamPart) | 각 단계 뒤의 상태 업데이트. 같은 단계에서 여러 업데이트가 있으면 따로 스트리밍됩니다. |
| [messages](#llm-tokens) | [`MessagesStreamPart`](https://reference.langchain.com/python/langgraph/types/MessagesStreamPart) | LLM 호출에서 나온 (LLM 토큰, 메타데이터) 2-튜플. |
| [custom](#custom-data) | [`CustomStreamPart`](https://reference.langchain.com/python/langgraph/types/CustomStreamPart) | 노드에서 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)로 내보낸 사용자 지정 데이터. |
| [checkpoints](#checkpoints) | [`CheckpointStreamPart`](https://reference.langchain.com/python/langgraph/types/CheckpointStreamPart) | 체크포인트 이벤트(`get_state()`와 같은 형식). 체크포인터가 필요합니다. |
| [tasks](#tasks) | [`TasksStreamPart`](https://reference.langchain.com/python/langgraph/types/TasksStreamPart) | 결과와 오류가 담긴 태스크 시작/종료 이벤트. 체크포인터가 필요합니다. |
| [debug](#debug) | [`DebugStreamPart`](https://reference.langchain.com/python/langgraph/types/DebugStreamPart) | 사용 가능한 모든 정보. 추가 메타데이터와 함께 `checkpoints`와 `tasks`를 결합합니다. |

<a id="messages"></a>

### 그래프 상태

스트림 모드 `updates`와 `values`를 사용해 그래프가 실행되는 동안 그래프의 상태를 스트리밍합니다.

* `updates`는 그래프의 각 단계 뒤에 상태의 **업데이트**를 스트리밍합니다.
* `values`는 그래프의 각 단계 뒤에 상태의 **전체 값**을 스트리밍합니다.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
  topic: str
  joke: str

def refine_topic(state: State):
    return {"topic": state["topic"] + " and cats"}

def generate_joke(state: State):
    return {"joke": f"This is a joke about {state['topic']}"}

graph = (
  StateGraph(State)
  .add_node(refine_topic)
  .add_node(generate_joke)
  .add_edge(START, "refine_topic")
  .add_edge("refine_topic", "generate_joke")
  .add_edge("generate_joke", END)
  .compile()
)
```

=== "updates"

    각 단계 뒤에 노드가 반환한 **상태 업데이트**만 스트리밍할 때 사용합니다. 스트리밍된 출력에는 업데이트와 함께 노드의 이름이 들어 있습니다.

    ```python hl_lines="3 4"
    for chunk in graph.stream(
        {"topic": "ice cream"},
        stream_mode="updates",
        version="v2",
    ):
        if chunk["type"] == "updates":
            for node_name, state in chunk["data"].items():
                print(f"Node `{node_name}` updated: {state}")
    ```

    ```shell title="Output"
    Node `refine_topic` updated: {'topic': 'ice cream and cats'}
    Node `generate_joke` updated: {'joke': 'This is a joke about ice cream and cats'}
    ```

=== "values"

    각 단계 뒤에 그래프의 **전체 상태**를 스트리밍할 때 사용합니다.

    ```python hl_lines="3 4"
    for chunk in graph.stream(
        {"topic": "ice cream"},
        stream_mode="values",
        version="v2",
    ):
        if chunk["type"] == "values":
            print(f"topic: {chunk['data']['topic']}, joke: {chunk['data'].get('joke', '')}")
    ```

    ```shell title="Output"
    topic: ice cream, joke:
    topic: ice cream and cats, joke:
    topic: ice cream and cats, joke: This is a joke about ice cream and cats
    ```

### LLM 토큰

`messages` 스트리밍 모드를 사용하면 노드, 도구, 서브그래프, 태스크를 포함한 그래프의 모든 부분에서 대규모 언어 모델(LLM)의 출력을 **토큰 단위로** 스트리밍할 수 있습니다.

[`messages` 모드](#stream-modes)의 스트리밍 출력은 `(message_chunk, metadata)` 튜플이며, 각 요소는 다음과 같습니다.

* `message_chunk`: LLM에서 나온 토큰 또는 메시지 조각.
* `metadata`: 그래프 노드와 LLM 호출에 대한 세부 정보를 담은 딕셔너리.

> 사용하는 LLM이 LangChain 통합으로 제공되지 않는다면 `custom` 모드로 출력을 스트리밍할 수 있습니다. 자세한 내용은 [모든 LLM과 사용하기](#use-with-any-llm)를 참고하세요.

!!! warning

    **Python < 3.11의 비동기 코드에는 수동 설정이 필요합니다**
    Python < 3.11에서 비동기 코드를 사용할 때는 스트리밍이 제대로 작동하도록 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)를 `ainvoke()`에 명시적으로 전달해야 합니다. 자세한 내용은 [Python < 3.11에서의 비동기](#async)를 참고하거나 Python 3.11 이상으로 업그레이드하세요.

```python hl_lines="18 36 37"
from dataclasses import dataclass

from langchain.chat_models import init_chat_model
from langgraph.graph import StateGraph, START

@dataclass
class MyState:
    topic: str
    joke: str = ""

model = init_chat_model(model="gpt-5.4-mini")

def call_model(state: MyState):
    """Call the LLM to generate a joke about a topic"""
    # Note that message events are emitted even when the LLM is run using .invoke rather than .stream
    model_response = model.invoke(
        [
            {"role": "user", "content": f"Generate a joke about {state.topic}"}
        ]
    )
    return {"joke": model_response.content}

graph = (
    StateGraph(MyState)
    .add_node(call_model)
    .add_edge(START, "call_model")
    .compile()
)

# The "messages" stream mode streams LLM tokens with metadata
# Use version="v2" for a unified StreamPart format
for chunk in graph.stream(
    {"topic": "ice cream"},
    stream_mode="messages",
    version="v2",
):
    if chunk["type"] == "messages":
        message_chunk, metadata = chunk["data"]
        if message_chunk.content:
            print(message_chunk.content, end="|", flush=True)
```

#### LLM 호출로 필터링하기

LLM 호출에 `tags`를 연결해 스트리밍된 토큰을 LLM 호출별로 필터링할 수 있습니다.

```python hl_lines="14 15"
from langchain.chat_models import init_chat_model

# model_1 is tagged with "joke"
model_1 = init_chat_model(model="gpt-5.4-mini", tags=['joke'])
# model_2 is tagged with "poem"
model_2 = init_chat_model(model="gpt-5.4-mini", tags=['poem'])

graph = ... # define a graph that uses these LLMs

# The stream_mode is set to "messages" to stream LLM tokens
# The metadata contains information about the LLM invocation, including the tags
async for chunk in graph.astream(
    {"topic": "cats"},
    stream_mode="messages",
    version="v2",
):
    if chunk["type"] == "messages":
        msg, metadata = chunk["data"]
        # Filter the streamed tokens by the tags field in the metadata to only include
        # the tokens from the LLM invocation with the "joke" tag
        if metadata["tags"] == ["joke"]:
            print(msg.content, end="|", flush=True)
```

??? note "확장 예제: 태그로 필터링하기"

    ```python
    from typing import TypedDict

    from langchain.chat_models import init_chat_model
    from langgraph.graph import START, StateGraph

    # The joke_model is tagged with "joke"
    joke_model = init_chat_model(model="gpt-5.4-mini", tags=["joke"])
    # The poem_model is tagged with "poem"
    poem_model = init_chat_model(model="gpt-5.4-mini", tags=["poem"])

    class State(TypedDict):
          topic: str
          joke: str
          poem: str

    async def call_model(state, config):
          topic = state["topic"]
          print("Writing joke...")
          # Note: Passing the config through explicitly is required for python < 3.11
          # Since context var support wasn't added before then: https://docs.python.org/3/library/asyncio-task.html#creating-tasks
          # The config is passed through explicitly to ensure the context vars are propagated correctly
          # This is required for Python < 3.11 when using async code. Please see the async section for more details
          joke_response = await joke_model.ainvoke(
                [{"role": "user", "content": f"Write a joke about {topic}"}],
                config,
          )
          print("\n\nWriting poem...")
          poem_response = await poem_model.ainvoke(
                [{"role": "user", "content": f"Write a short poem about {topic}"}],
                config,
          )
          return {"joke": joke_response.content, "poem": poem_response.content}

    graph = (
          StateGraph(State)
          .add_node(call_model)
          .add_edge(START, "call_model")
          .compile()
    )

    # The stream_mode is set to "messages" to stream LLM tokens
    # The metadata contains information about the LLM invocation, including the tags
    async for chunk in graph.astream(
          {"topic": "cats"},
          stream_mode="messages",
          version="v2",
    ):
        if chunk["type"] == "messages":
            msg, metadata = chunk["data"]
            if metadata["tags"] == ["joke"]:
                print(msg.content, end="|", flush=True)
    ```

#### 스트림에서 메시지 제외하기

`nostream` 태그를 사용하면 LLM 출력을 스트림에서 완전히 제외합니다. `nostream` 태그가 붙은 호출도 실행되고 출력을 만들지만, 그 토큰은 `messages` 모드에서 내보내지 않습니다.

다음과 같은 경우에 유용합니다.

- LLM 출력이 내부 처리(예: 구조화된 출력)에 필요하지만 클라이언트로 스트리밍하고 싶지 않은 경우
- 같은 내용을 다른 채널(예: 사용자 지정 UI 메시지)로 스트리밍하고 있어 `messages` 스트림의 중복 출력을 피하고 싶은 경우

```python
from typing import Any, TypedDict

from langchain_anthropic import ChatAnthropic
from langgraph.graph import START, StateGraph

stream_model = ChatAnthropic(model_name="claude-haiku-4-5-20251001")
internal_model = ChatAnthropic(model_name="claude-haiku-4-5-20251001").with_config(
    {"tags": ["nostream"]}
)

class State(TypedDict):
    topic: str
    answer: str
    notes: str

def answer(state: State) -> dict[str, Any]:
    r = stream_model.invoke(
        [{"role": "user", "content": f"Reply briefly about {state['topic']}"}]
    )
    return {"answer": r.content}

def internal_notes(state: State) -> dict[str, Any]:
    # Tokens from this model are omitted from stream_mode="messages" because of nostream
    r = internal_model.invoke(
        [{"role": "user", "content": f"Private notes on {state['topic']}"}]
    )
    return {"notes": r.content}

graph = (
    StateGraph(State)
    .add_node("write_answer", answer)
    .add_node("internal_notes", internal_notes)
    .add_edge(START, "write_answer")
    .add_edge("write_answer", "internal_notes")
    .compile()
)

initial_state: State = {"topic": "AI", "answer": "", "notes": ""}
stream = graph.stream(initial_state, stream_mode="messages", version="v2")
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/3c64eb07-7708-4106-926d-a6df3786c64d/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

#### 노드로 필터링하기

특정 노드의 토큰만 스트리밍하려면 `stream_mode="messages"`를 사용하고, 스트리밍된 메타데이터의 `langgraph_node` 필드로 출력을 필터링합니다.

```python hl_lines="5 6"
# The "messages" stream mode streams LLM tokens with metadata
# Use version="v2" for a unified StreamPart format
for chunk in graph.stream(
    inputs,
    stream_mode="messages",
    version="v2",
):
    if chunk["type"] == "messages":
        msg, metadata = chunk["data"]
        # Filter the streamed tokens by the langgraph_node field in the metadata
        # to only include the tokens from the specified node
        if msg.content and metadata["langgraph_node"] == "some_node_name":
            ...
```

??? note "확장 예제: 특정 노드의 LLM 토큰 스트리밍하기"

    ```python hl_lines="44 45"
    from typing import TypedDict
    from langgraph.graph import START, StateGraph
    from langchain_openai import ChatOpenAI

    model = ChatOpenAI(model="gpt-5.4-mini")

    class State(TypedDict):
          topic: str
          joke: str
          poem: str

    def write_joke(state: State):
          topic = state["topic"]
          joke_response = model.invoke(
                [{"role": "user", "content": f"Write a joke about {topic}"}]
          )
          return {"joke": joke_response.content}

    def write_poem(state: State):
          topic = state["topic"]
          poem_response = model.invoke(
                [{"role": "user", "content": f"Write a short poem about {topic}"}]
          )
          return {"poem": poem_response.content}

    graph = (
          StateGraph(State)
          .add_node(write_joke)
          .add_node(write_poem)
          # write both the joke and the poem concurrently
          .add_edge(START, "write_joke")
          .add_edge(START, "write_poem")
          .compile()
    )

    # The "messages" stream mode streams LLM tokens with metadata
    # Use version="v2" for a unified StreamPart format
    for chunk in graph.stream(
        {"topic": "cats"},
        stream_mode="messages",
        version="v2",
    ):
        if chunk["type"] == "messages":
            msg, metadata = chunk["data"]
            # Filter the streamed tokens by the langgraph_node field in the metadata
            # to only include the tokens from the write_poem node
            if msg.content and metadata["langgraph_node"] == "write_poem":
                print(msg.content, end="|", flush=True)
    ```

### 사용자 지정 데이터

LangGraph 노드나 도구 안에서 **사용자가 정의한 데이터**를 보내려면 다음 단계를 따릅니다.

1. [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)로 스트림 작성기에 접근해 사용자 지정 데이터를 내보냅니다.
2. 스트림에서 사용자 지정 데이터를 받으려면 `.stream()`이나 `.astream()`을 호출할 때 `stream_mode="custom"`을 설정합니다. 여러 모드를 결합할 수 있지만(예: `["updates", "custom"]`), 적어도 하나는 `"custom"`이어야 합니다.

!!! warning

    **Python < 3.11의 비동기 코드에서는 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)를 사용할 수 없습니다**
    Python < 3.11에서 실행되는 비동기 코드에서는 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)가 작동하지 않습니다.
    대신 노드나 도구에 `writer` 매개변수를 추가하고 직접 전달하세요.
    사용 예는 [Python < 3.11에서의 비동기](#async)를 참고하세요.

=== "node"

    ```python
    from typing import TypedDict
    from langgraph.config import get_stream_writer
    from langgraph.graph import StateGraph, START

    class State(TypedDict):
        query: str
        answer: str

    def node(state: State):
        # Get the stream writer to send custom data
        writer = get_stream_writer()
        # Emit a custom key-value pair (e.g., progress update)
        writer({"custom_key": "Generating custom data inside node"})
        return {"answer": "some data"}

    graph = (
        StateGraph(State)
        .add_node(node)
        .add_edge(START, "node")
        .compile()
    )

    inputs = {"query": "example"}

    # Set stream_mode="custom" to receive the custom data in the stream
    for chunk in graph.stream(inputs, stream_mode="custom", version="v2"):
        if chunk["type"] == "custom":
            print(f"Custom event: {chunk['data']['custom_key']}")
    ```

=== "tool"

    ```python hl_lines="8 10"
    from langchain.tools import tool
    from langgraph.config import get_stream_writer

    @tool
    def query_database(query: str) -> str:
        """Query the database."""
        # Access the stream writer to send custom data
        writer = get_stream_writer()
        # Emit a custom key-value pair (e.g., progress update)
        writer({"data": "Retrieved 0/100 records", "type": "progress"})
        # perform query
        # Emit another custom key-value pair
        writer({"data": "Retrieved 100/100 records", "type": "progress"})
        return "some-answer"

    graph = ... # define a graph that uses this tool

    # Set stream_mode="custom" to receive the custom data in the stream
    for chunk in graph.stream(inputs, stream_mode="custom", version="v2"):
        if chunk["type"] == "custom":
            print(f"{chunk['data']['type']}: {chunk['data']['data']}")
    ```

### 서브그래프 출력

스트리밍 출력에 [서브그래프](use-subgraphs.md)의 출력을 포함하려면 부모 그래프의 `.stream()` 메서드에서 `subgraphs=True`를 설정합니다. 그러면 부모 그래프와 모든 서브그래프의 출력이 스트리밍됩니다.

출력은 `(namespace, data)` 튜플로 스트리밍되며, `namespace`는 서브그래프가 호출된 노드까지의 경로를 담은 튜플입니다. 예: `("parent_node:<task_id>", "child_node:<task_id>")`.

=== "v2(LangGraph 1.1 이상)"

    `version="v2"`에서는 서브그래프 이벤트도 같은 `StreamPart` 형식을 사용합니다. `ns` 필드가 출처를 식별합니다.

    ```python hl_lines="3 5"
    for chunk in graph.stream(
        {"foo": "foo"},
        subgraphs=True,
        stream_mode="updates",
        version="v2",
    ):
        print(chunk["type"])  # "updates"
        print(chunk["ns"])    # () for root, ("node_name:<task_id>",) for subgraph
        print(chunk["data"])  # {"node_name": {"key": "value"}}
    ```

=== "v1(기본값)"

    ```python hl_lines="4"
    for chunk in graph.stream(
        {"foo": "foo"},
        # Set subgraphs=True to stream outputs from subgraphs
        subgraphs=True,
        stream_mode="updates",
    ):
        print(chunk)
    ```

!!! note

    이는 `"messages"`를 포함한 모든 `stream_mode`에 적용됩니다. [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 같은 에이전트 빌더는 **컴파일된 그래프**를 반환하므로, 이를 노드로 추가하면 서브그래프가 됩니다. `subgraphs=True` 없이는 부모 그래프의 `stream_mode="messages"`가 내부 에이전트의 LLM 호출에서 나온 토큰 청크를 내보내지 않습니다. `agent.stream(...)`을 직접 호출하면 내보내므로, 이 문제는 그래프로 감싼 뒤에야 드러나는 경우가 많습니다.

    ```python hl_lines="15"
    from langchain.agents import create_agent
    from langgraph.graph import END, START, StateGraph

    graph = (
        StateGraph(State)
        .add_node("agent", create_agent(model, tools, state_schema=State))
        .add_edge(START, "agent")
        .add_edge("agent", END)
        .compile()
    )

    for chunk in graph.stream(
        {"messages": [{"role": "user", "content": "..."}]},
        stream_mode="messages",
        subgraphs=True,
        version="v2",
    ):
        print(chunk["type"])  # "messages"
        print(chunk["ns"])    # () for root, ("agent:<task_id>",) for subgraph
        print(chunk["data"])  # (token, metadata)
    ```

??? note "확장 예제: 서브그래프에서 스트리밍하기"

    ```python hl_lines="40 41"
    from langgraph.graph import START, StateGraph
    from typing import TypedDict

    # Define subgraph
    class SubgraphState(TypedDict):
        foo: str  # note that this key is shared with the parent graph state
        bar: str

    def subgraph_node_1(state: SubgraphState):
        return {"bar": "bar"}

    def subgraph_node_2(state: SubgraphState):
        return {"foo": state["foo"] + state["bar"]}

    subgraph_builder = StateGraph(SubgraphState)
    subgraph_builder.add_node(subgraph_node_1)
    subgraph_builder.add_node(subgraph_node_2)
    subgraph_builder.add_edge(START, "subgraph_node_1")
    subgraph_builder.add_edge("subgraph_node_1", "subgraph_node_2")
    subgraph = subgraph_builder.compile()

    # Define parent graph
    class ParentState(TypedDict):
        foo: str

    def node_1(state: ParentState):
        return {"foo": "hi! " + state["foo"]}

    builder = StateGraph(ParentState)
    builder.add_node("node_1", node_1)
    builder.add_node("node_2", subgraph)
    builder.add_edge(START, "node_1")
    builder.add_edge("node_1", "node_2")
    graph = builder.compile()

    for chunk in graph.stream(
        {"foo": "foo"},
        stream_mode="updates",
        # Set subgraphs=True to stream outputs from subgraphs
        subgraphs=True,
        version="v2",
    ):
        if chunk["type"] == "updates":
            if chunk["ns"]:
                print(f"Subgraph {chunk['ns']}: {chunk['data']}")
            else:
                print(f"Root: {chunk['data']}")
    ```

    ```
    Root: {'node_1': {'foo': 'hi! foo'}}
    Subgraph ('node_2:dfddc4ba-c3c5-6887-5012-a243b5b377c2',): {'subgraph_node_1': {'bar': 'bar'}}
    Subgraph ('node_2:dfddc4ba-c3c5-6887-5012-a243b5b377c2',): {'subgraph_node_2': {'foo': 'hi! foobar'}}
    Root: {'node_2': {'foo': 'hi! foobar'}}
    ```

    노드 업데이트뿐 아니라 어떤 그래프(또는 서브그래프)에서 스트리밍하고 있는지 알려 주는 네임스페이스도 받고 있다는 점에 **유의하세요**.

### 체크포인트

`checkpoints` 스트리밍 모드를 사용하면 그래프가 실행되는 동안 체크포인트 이벤트를 받습니다. 각 체크포인트 이벤트의 형식은 `get_state()`의 출력과 같습니다. [체크포인터](persistence.md)가 필요합니다.

```python hl_lines="18 19"
from langgraph.checkpoint.memory import MemorySaver

graph = (
    StateGraph(State)
    .add_node(refine_topic)
    .add_node(generate_joke)
    .add_edge(START, "refine_topic")
    .add_edge("refine_topic", "generate_joke")
    .add_edge("generate_joke", END)
    .compile(checkpointer=MemorySaver())
)

config = {"configurable": {"thread_id": "1"}}

for chunk in graph.stream(
    {"topic": "ice cream"},
    config=config,
    stream_mode="checkpoints",
    version="v2",
):
    if chunk["type"] == "checkpoints":
        print(chunk["data"])
```

### 태스크

`tasks` 스트리밍 모드를 사용하면 그래프가 실행되는 동안 태스크 시작 및 종료 이벤트를 받습니다. 태스크 이벤트에는 실행 중인 노드, 결과, 오류에 대한 정보가 들어 있습니다. [체크포인터](persistence.md)가 필요합니다.

```python hl_lines="18 19"
from langgraph.checkpoint.memory import MemorySaver

graph = (
    StateGraph(State)
    .add_node(refine_topic)
    .add_node(generate_joke)
    .add_edge(START, "refine_topic")
    .add_edge("refine_topic", "generate_joke")
    .add_edge("generate_joke", END)
    .compile(checkpointer=MemorySaver())
)

config = {"configurable": {"thread_id": "1"}}

for chunk in graph.stream(
    {"topic": "ice cream"},
    config=config,
    stream_mode="tasks",
    version="v2",
):
    if chunk["type"] == "tasks":
        print(chunk["data"])
```

<a id="debug"></a>

### 디버그

`debug` 스트리밍 모드를 사용하면 그래프가 실행되는 내내 가능한 한 많은 정보를 스트리밍합니다. 스트리밍된 출력에는 노드의 이름과 전체 상태가 들어 있습니다.

```python hl_lines="3 4"
for chunk in graph.stream(
    {"topic": "ice cream"},
    stream_mode="debug",
    version="v2",
):
    if chunk["type"] == "debug":
        print(chunk["data"])
```

!!! note

    `debug` 모드는 추가 메타데이터와 함께 `checkpoints`와 `tasks` 이벤트를 결합합니다. 디버그 정보의 일부만 필요하면 `checkpoints`나 `tasks`를 직접 사용하세요.

### 여러 모드 동시에 사용하기

`stream_mode` 매개변수에 리스트를 전달하면 여러 모드를 한꺼번에 스트리밍할 수 있습니다.

`version="v2"`에서는 모든 청크가 `StreamPart` 딕셔너리입니다. `chunk["type"]`으로 모드를 구별합니다.

=== "v2"

    ```python
    for chunk in graph.stream(inputs, stream_mode=["updates", "custom"], version="v2"):
        if chunk["type"] == "updates":
            for node_name, state in chunk["data"].items():
                print(f"Node `{node_name}` updated: {state}")
        elif chunk["type"] == "custom":
            print(f"Custom event: {chunk['data']}")
    ```

=== "v1"

    ```python
    for mode, chunk in graph.stream(inputs, stream_mode=["updates", "custom"]):
        print(chunk)
    ```

## 고급

### 모든 LLM과 사용하기

`stream_mode="custom"`을 사용하면 **어떤 LLM API**에서든 데이터를 스트리밍할 수 있습니다. 그 API가 LangChain 채팅 모델 인터페이스를 구현하지 **않아도** 됩니다.

이를 통해 자체 스트리밍 인터페이스를 제공하는 원시 LLM 클라이언트나 외부 서비스를 통합할 수 있으므로, LangGraph를 사용자 지정 구성에 매우 유연하게 활용할 수 있습니다.

```python hl_lines="6 11 23 24"
from langgraph.config import get_stream_writer

def call_arbitrary_model(state):
    """Example node that calls an arbitrary model and streams the output"""
    # Get the stream writer to send custom data
    writer = get_stream_writer()
    # Assume you have a streaming client that yields chunks
    # Generate LLM tokens using your custom streaming client
    for chunk in your_custom_streaming_client(state["topic"]):
        # Use the writer to send custom data to the stream
        writer({"custom_llm_chunk": chunk})
    return {"result": "completed"}

graph = (
    StateGraph(State)
    .add_node(call_arbitrary_model)
    # Add other nodes and edges as needed
    .compile()
)
# Set stream_mode="custom" to receive the custom data in the stream
for chunk in graph.stream(
    {"topic": "cats"},
    stream_mode="custom",
    version="v2",
):
    if chunk["type"] == "custom":
        # The chunk data will contain the custom data streamed from the llm
        print(chunk["data"])
```

??? note "확장 예제: 임의의 채팅 모델 스트리밍하기"

    ```python
    import operator
    import json

    from typing import TypedDict
    from typing_extensions import Annotated
    from langgraph.graph import StateGraph, START

    from openai import AsyncOpenAI

    openai_client = AsyncOpenAI()
    model_name = "gpt-5.4-mini"

    async def stream_tokens(model_name: str, messages: list[dict]):
        response = await openai_client.chat.completions.create(
            messages=messages, model=model_name, stream=True
        )
        role = None
        async for chunk in response:
            delta = chunk.choices[0].delta

            if delta.role is not None:
                role = delta.role

            if delta.content:
                yield {"role": role, "content": delta.content}

    # this is our tool
    async def get_items(place: str) -> str:
        """Use this tool to list items one might find in a place you're asked about."""
        writer = get_stream_writer()
        response = ""
        async for msg_chunk in stream_tokens(
            model_name,
            [
                {
                    "role": "user",
                    "content": (
                        "Can you tell me what kind of items "
                        f"i might find in the following place: '{place}'. "
                        "List at least 3 such items separating them by a comma. "
                        "And include a brief description of each item."
                    ),
                }
            ],
        ):
            response += msg_chunk["content"]
            writer(msg_chunk)

        return response

    class State(TypedDict):
        messages: Annotated[list[dict], operator.add]

    # this is the tool-calling graph node
    async def call_tool(state: State):
        ai_message = state["messages"][-1]
        tool_call = ai_message["tool_calls"][-1]

        function_name = tool_call["function"]["name"]
        if function_name != "get_items":
            raise ValueError(f"Tool {function_name} not supported")

        function_arguments = tool_call["function"]["arguments"]
        arguments = json.loads(function_arguments)

        function_response = await get_items(**arguments)
        tool_message = {
            "tool_call_id": tool_call["id"],
            "role": "tool",
            "name": function_name,
            "content": function_response,
        }
        return {"messages": [tool_message]}

    graph = (
        StateGraph(State)
        .add_node(call_tool)
        .add_edge(START, "call_tool")
        .compile()
    )
    ```

    도구 호출이 포함된 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)로 그래프를 호출해 보겠습니다.

    ```python
    inputs = {
        "messages": [
            {
                "content": None,
                "role": "assistant",
                "tool_calls": [
                    {
                        "id": "1",
                        "function": {
                            "arguments": '{"place":"bedroom"}',
                            "name": "get_items",
                        },
                        "type": "function",
                    }
                ],
            }
        ]
    }

    async for chunk in graph.astream(
        inputs,
        stream_mode="custom",
        version="v2",
    ):
        if chunk["type"] == "custom":
            print(chunk["data"]["content"], end="|", flush=True)
    ```

### 특정 채팅 모델의 스트리밍 비활성화하기

애플리케이션에서 스트리밍을 지원하는 모델과 지원하지 않는 모델을 섞어 쓴다면, 지원하지 않는 모델의 스트리밍을 명시적으로 비활성화해야 할 수 있습니다.

모델을 초기화할 때 `streaming=False`를 설정합니다.

=== "init_chat_model"

    ```python hl_lines="6"
    from langchain.chat_models import init_chat_model

    model = init_chat_model(
        "claude-sonnet-4-6",
        # Set streaming=False to disable streaming for the chat model
        streaming=False
    )
    ```

=== "채팅 모델 인터페이스"

    ```python
    from langchain_openai import ChatOpenAI

    # Set streaming=False to disable streaming for the chat model
    model = ChatOpenAI(model="gpt-6.1-sol", streaming=False)
    ```

!!! note

    모든 채팅 모델 통합이 `streaming` 매개변수를 지원하지는 않습니다. 모델이 지원하지 않으면 `disable_streaming=True`를 대신 사용하세요. 이 매개변수는 기본 클래스를 통해 모든 채팅 모델에서 사용할 수 있습니다.

### v2로 마이그레이션하기

이 페이지 전체에서 사용한 v2 스트리밍 형식은 통일된 출력 형식을 제공합니다. 주요 차이점과 마이그레이션 방법을 요약하면 다음과 같습니다.

| 상황 | v1(기본값) | v2(`version="v2"`) |
|---|---|---|
| 단일 스트림 모드 | 원시 데이터(딕셔너리) | `type`, `ns`, `data`가 있는 `StreamPart` 딕셔너리 |
| 여러 스트림 모드 | `(mode, data)` 튜플 | 같은 `StreamPart` 딕셔너리, `chunk["type"]`으로 필터링 |
| 서브그래프 스트리밍 | `(namespace, data)` 튜플 | 같은 `StreamPart` 딕셔너리, `chunk["ns"]` 확인 |
| 여러 모드 + 서브그래프 | `(namespace, mode, data)` 3-튜플 | 같은 `StreamPart` 딕셔너리 |
| `invoke()` 반환 타입 | 일반 딕셔너리(상태) | `.value`와 `.interrupts`가 있는 `GraphOutput` |
| 인터럽트 위치(스트림) | 상태 딕셔너리의 `__interrupt__` 키 | `values` 스트림 파트의 `interrupts` 필드 |
| 인터럽트 위치(호출) | 결과 딕셔너리의 `__interrupt__` 키 | `GraphOutput`의 `.interrupts` 어트리뷰트 |
| Pydantic/데이터클래스 출력 | 일반 딕셔너리 반환 | 모델/데이터클래스 인스턴스로 변환 |

#### v2 호출 형식

`invoke()`나 `ainvoke()`에 `version="v2"`를 전달하면 `.value`와 `.interrupts` 어트리뷰트가 있는 [`GraphOutput`](https://reference.langchain.com/python/langgraph/types/GraphOutput) 객체를 반환합니다.

```python
from langgraph.types import GraphOutput

result = graph.invoke(inputs, version="v2")

assert isinstance(result, GraphOutput)
result.value       # your output — dict, Pydantic model, or dataclass
result.interrupts  # tuple[Interrupt, ...], empty if none occurred
```

기본값 `"values"`가 아닌 스트림 모드에서 `invoke(..., stream_mode="updates", version="v2")`는 `list[tuple]` 대신 `list[StreamPart]`를 반환합니다.

!!! warning

    `GraphOutput`에 대한 딕셔너리 방식 접근(`result["key"]`, `"key" in result`, `result["__interrupt__"]`)은 하위 호환성을 위해 여전히 작동하지만 **사용 중단**되었으며 이후 버전에서 제거될 예정입니다. `result.value`와 `result.interrupts`로 마이그레이션하세요.

이 방식은 상태와 인터럽트 메타데이터를 분리합니다. v1에서는 인터럽트가 반환된 딕셔너리의 `__interrupt__` 아래에 들어 있습니다.

=== "v2(신규)"

    ```python
    config = {"configurable": {"thread_id": "thread-1"}}
    result = graph.invoke(inputs, config=config, version="v2")

    if result.interrupts:
        print(result.interrupts[0].value)
        graph.invoke(Command(resume=True), config=config, version="v2")
    ```

=== "v1(현재 기본값)"

    ```python
    config = {"configurable": {"thread_id": "thread-1"}}
    result = graph.invoke(inputs, config=config)

    if "__interrupt__" in result:
        print(result["__interrupt__"][0].value)
        graph.invoke(Command(resume=True), config=config)
    ```

#### Pydantic과 데이터클래스 상태 변환

그래프 상태가 Pydantic 모델이나 데이터클래스이면 v2 `values` 모드가 출력을 올바른 타입으로 자동 변환합니다.

```python
from pydantic import BaseModel
from typing import Annotated
import operator

class MyState(BaseModel):
    value: str
    items: Annotated[list[str], operator.add]

# With version="v2", chunk["data"] is a MyState instance
for chunk in graph.stream(
    {"value": "x", "items": []}, stream_mode="values", version="v2"
):
    print(type(chunk["data"]))  # <class 'MyState'>
```

<a id="async"></a>

### Python < 3.11에서의 비동기

Python 3.11 미만 버전에서는 [asyncio 태스크](https://docs.python.org/3/library/asyncio-task.html#asyncio.create_task)가 `context` 매개변수를 지원하지 않습니다.
이 때문에 LangGraph가 컨텍스트를 자동으로 전파하는 능력이 제한되며, LangGraph의 스트리밍 메커니즘은 크게 두 가지 영향을 받습니다.

1. 콜백이 자동으로 전파되지 않으므로 비동기 LLM 호출(예: `ainvoke()`)에 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)를 **반드시** 명시적으로 전달해야 합니다.
2. 비동기 노드나 도구에서 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)를 사용할 수 **없으며**, `writer` 인수를 직접 전달해야 합니다.

??? note "확장 예제: 수동 설정을 사용한 비동기 LLM 호출"

    ```python hl_lines="16 32 33"
    from typing import TypedDict
    from langgraph.graph import START, StateGraph
    from langchain.chat_models import init_chat_model

    model = init_chat_model(model="gpt-5.4-mini")

    class State(TypedDict):
        topic: str
        joke: str

    # Accept config as an argument in the async node function
    async def call_model(state, config):
        topic = state["topic"]
        print("Generating joke...")
        # Pass config to model.ainvoke() to ensure proper context propagation
        joke_response = await model.ainvoke(
            [{"role": "user", "content": f"Write a joke about {topic}"}],
            config,
        )
        return {"joke": joke_response.content}

    graph = (
        StateGraph(State)
        .add_node(call_model)
        .add_edge(START, "call_model")
        .compile()
    )

    # Set stream_mode="messages" to stream LLM tokens
    async for chunk in graph.astream(
        {"topic": "ice cream"},
        stream_mode="messages",
        version="v2",
    ):
        if chunk["type"] == "messages":
            message_chunk, metadata = chunk["data"]
            if message_chunk.content:
                print(message_chunk.content, end="|", flush=True)
    ```

??? note "확장 예제: 스트림 작성기를 사용한 비동기 사용자 지정 스트리밍"

    ```python hl_lines="10 21"
    from typing import TypedDict
    from langgraph.types import StreamWriter

    class State(TypedDict):
          topic: str
          joke: str

    # Add writer as an argument in the function signature of the async node or tool
    # LangGraph will automatically pass the stream writer to the function
    async def generate_joke(state: State, writer: StreamWriter):
          writer({"custom_key": "Streaming custom data while generating a joke"})
          return {"joke": f"This is a joke about {state['topic']}"}

    graph = (
          StateGraph(State)
          .add_node(generate_joke)
          .add_edge(START, "generate_joke")
          .compile()
    )

    # Set stream_mode="custom" to receive the custom data in the stream
    async for chunk in graph.astream(
          {"topic": "ice cream"},
          stream_mode="custom",
          version="v2",
    ):
          if chunk["type"] == "custom":
              print(chunk["data"])
    ```
