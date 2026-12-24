<!-- 원문: https://docs.langchain.com/langsmith/streaming | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스트리밍 API

[LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)를 사용하면 각 단계 뒤의 전체 상태 스냅샷부터 토큰 단위 LLM 출력까지 여러 모드로 [LangSmith Agent Server API](https://docs.langchain.com/langsmith/server-api-ref)의 출력을 스트리밍할 수 있습니다. 스레드 스트리밍은 재개도 지원합니다. 연결이 끊기면 마지막 이벤트 ID로 다시 연결해 중단된 지점부터 이어받을 수 있습니다.

Agent Server, LangGraph, LangChain을 업그레이드한 뒤 스트림이 다르게 보이면 [스트리밍 동작 변경](streaming-behavior-changes.md)을 참고하세요.

!!! note

    LangGraph SDK와 Agent Server는 [LangSmith](observability.md)의 일부입니다.

## 기본 사용법

기본 사용 예제:

=== "Python"

    ```python title="{}" hl_lines="12"
    from langgraph_sdk import get_client
    client = get_client(url=<DEPLOYMENT_URL>, api_key=<API_KEY>)

    # Using the graph deployed with the name "agent"
    assistant_id = "agent"

    # create a thread
    thread = await client.threads.create()
    thread_id = thread["thread_id"]

    # create a streaming run
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input=inputs,
        stream_mode="updates"
    ):
        print(chunk.data)
    ```

=== "cURL"

    스레드를 만듭니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads \
    --header 'Content-Type: application/json' \
    --data '{}'
    ```

    스트리밍 실행을 만듭니다.

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --header 'x-api-key: <API_KEY>'
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": <inputs>,
      \"stream_mode\": \"updates\"
    }"
    ```

??? note "확장 예제: 업데이트 스트리밍하기"

    Agent Server에서 실행할 수 있는 예제 그래프입니다.
    자세한 내용은 [LangSmith 빠른 시작](deployment-quickstart.md)을 참고하세요.

    ```python
    # graph.py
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

    Agent Server가 실행 중이면
    [LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)로 상호작용할 수 있습니다

    === "Python"

        ```python title="{}" hl_lines="12 16"
        from langgraph_sdk import get_client
        client = get_client(url=<DEPLOYMENT_URL>)

        # Using the graph deployed with the name "agent"
        assistant_id = "agent"

        # create a thread
        thread = await client.threads.create()
        thread_id = thread["thread_id"]

        # create a streaming run
        async for chunk in client.runs.stream(  # (1)!
            thread_id,
            assistant_id,
            input={"topic": "ice cream"},
            stream_mode="updates"  # (2)!
        ):
            print(chunk.data)
        ```

        1. `client.runs.stream()` 메서드는 스트리밍된 출력을 내놓는 이터레이터를 반환합니다.

            2. 각 노드 뒤에 그래프 상태의 업데이트만 스트리밍하려면 `stream_mode="updates"`를 설정합니다. 다른 스트림 모드도 사용할 수 있습니다. 자세한 내용은 [지원되는 스트림 모드](#supported-stream-modes)를 참고하세요.

    === "cURL"

        스레드를 만듭니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads \
        --header 'Content-Type: application/json' \
        --data '{}'
        ```

        스트리밍 실행을 만듭니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
        --header 'Content-Type: application/json' \
        --data "{
          \"assistant_id\": \"agent\",
          \"input\": {\"topic\": \"ice cream\"},
          \"stream_mode\": \"updates\"
        }"
        ```

    ```python
    {'run_id': '1f02c2b3-3cef-68de-b720-eec2a4a8e920', 'attempt': 1}
    {'refine_topic': {'topic': 'ice cream and cats'}}
    {'generate_joke': {'joke': 'This is a joke about ice cream and cats'}}
    ```

### 지원되는 스트림 모드

| 모드 | 설명 | LangGraph 라이브러리 메서드 |
|---|---|---|
| [`values`](#stream-graph-state) | 각 [super-step](graph-rebuild.md#define-graphs) 뒤에 전체 그래프 상태를 스트리밍합니다. | [`stream_mode="values"`](https://docs.langchain.com/oss/python/langgraph/streaming#graph-state)를 지정한 `.stream()` / `.astream()` |
| [`updates`](#stream-graph-state) | 그래프의 각 단계 뒤에 상태의 업데이트를 스트리밍합니다. 같은 단계에서 여러 업데이트가 이루어지면(예: 여러 노드가 실행되는 경우) 각 업데이트를 따로 스트리밍합니다. | [`stream_mode="updates"`](https://docs.langchain.com/oss/python/langgraph/streaming#graph-state)를 지정한 `.stream()` / `.astream()` |
| [`messages-tuple`](#messages) | LLM 토큰과, LLM이 호출된 그래프 노드의 메타데이터를 스트리밍합니다(채팅 앱에 유용). | [`stream_mode="messages"`](https://docs.langchain.com/oss/python/langgraph/streaming#messages)를 지정한 `.stream()` / `.astream()` |
| [`debug`](#debug) | 그래프 실행 전반에 걸쳐 가능한 한 많은 정보를 스트리밍합니다. | [`stream_mode="debug"`](https://docs.langchain.com/oss/python/langgraph/streaming#graph-state)를 지정한 `.stream()` / `.astream()` |
| [`custom`](#stream-custom-data) | 그래프 내부에서 사용자 지정 데이터를 스트리밍합니다 | [`stream_mode="custom"`](https://docs.langchain.com/oss/python/langgraph/streaming#custom-data)을 지정한 `.stream()` / `.astream()` |
| [`events`](#stream-events) | 모든 이벤트(그래프 상태 포함)를 스트리밍합니다. 주로 대규모 LCEL 앱을 마이그레이션할 때 유용합니다. | `.astream_events()` |

### 여러 모드 스트리밍하기

`stream_mode` 매개변수에 리스트를 전달해 여러 모드를 한 번에 스트리밍할 수 있습니다.

스트리밍된 출력은 `(mode, chunk)` 튜플이며, `mode`는 스트림 모드의 이름이고 `chunk`는 그 모드가 스트리밍한 데이터입니다.

=== "Python"

    ```python
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input=inputs,
        stream_mode=["updates", "custom"]
    ):
        print(chunk)
    ```

=== "cURL"

    ```bash
    curl --request POST \
     --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
     --header 'Content-Type: application/json' \
     --data "{
       \"assistant_id\": \"agent\",
       \"input\": <inputs>,
       \"stream_mode\": [
         \"updates\"
         \"custom\"
       ]
     }"
    ```

## 그래프 상태 스트리밍하기

그래프가 실행되는 동안 상태를 스트리밍하려면 스트림 모드 `updates`와 `values`를 사용합니다.

* `updates`는 그래프의 각 단계 뒤에 상태의 **업데이트**를 스트리밍합니다.
* `values`는 그래프의 각 단계 뒤에 상태의 **전체 값**을 스트리밍합니다.

??? note "예제 그래프"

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

!!! note

    **상태 저장 실행**
    아래 예제는 스트리밍 실행의 **출력을** [체크포인터](https://docs.langchain.com/oss/python/langgraph/persistence) DB에 **유지**하려 하고 스레드를 이미 만들었다고 가정합니다. 스레드를 만들려면 다음과 같이 합니다.

    === "Python"

        ```python
        from langgraph_sdk import get_client
        client = get_client(url=<DEPLOYMENT_URL>)

        # Using the graph deployed with the name "agent"
        assistant_id = "agent"
        # create a thread
        thread = await client.threads.create()
        thread_id = thread["thread_id"]
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads \
        --header 'Content-Type: application/json' \
        --data '{}'
        ```

    실행의 출력을 유지할 필요가 없다면 스트리밍할 때 `thread_id` 대신 `None`을 전달할 수 있습니다.

### 스트림 모드: `updates`

각 단계 뒤에 노드가 반환한 **상태 업데이트**만 스트리밍하려면 이 모드를 사용합니다. 스트리밍된 출력에는 업데이트와 함께 노드의 이름이 포함됩니다.

=== "Python"

    ```python title="{}" hl_lines="5"
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input={"topic": "ice cream"},
        stream_mode="updates"
    ):
        print(chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"topic\": \"ice cream\"},
      \"stream_mode\": \"updates\"
    }"
    ```

### 스트림 모드: `values`

각 단계 뒤에 그래프의 **전체 상태**를 스트리밍하려면 이 모드를 사용합니다.

=== "Python"

    ```python title="{}" hl_lines="5"
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input={"topic": "ice cream"},
        stream_mode="values"
    ):
        print(chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"topic\": \"ice cream\"},
      \"stream_mode\": \"values\"
    }"
    ```

## 서브그래프

[서브그래프](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)의 출력을 스트리밍된 출력에 포함하려면 부모 그래프의 `.stream()` 메서드에서 `subgraphs=True`를 설정합니다. 그러면 부모 그래프와 모든 서브그래프의 출력이 스트리밍됩니다.

```python title="{}" hl_lines="5"
async for chunk in client.runs.stream(
    thread_id,
    assistant_id,
    input={"foo": "foo"},
    stream_subgraphs=True, # (1)!
    stream_mode="updates",
):
    print(chunk)
```

1. 서브그래프의 출력을 스트리밍하려면 `stream_subgraphs=True`를 설정합니다.

??? note "확장 예제: 서브그래프에서 스트리밍하기"

    Agent Server에서 실행할 수 있는 예제 그래프입니다.
    자세한 내용은 [LangSmith 빠른 시작](deployment-quickstart.md)을 참고하세요.

    ```python
    # graph.py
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
    ```

    Agent Server가 실행 중이면
    [LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)로 상호작용할 수 있습니다

    === "Python"

        ```python title="{}" hl_lines="15"
        from langgraph_sdk import get_client
        client = get_client(url=<DEPLOYMENT_URL>)

        # Using the graph deployed with the name "agent"
        assistant_id = "agent"

        # create a thread
        thread = await client.threads.create()
        thread_id = thread["thread_id"]

        async for chunk in client.runs.stream(
            thread_id,
            assistant_id,
            input={"foo": "foo"},
            stream_subgraphs=True, # (1)!
            stream_mode="updates",
        ):
            print(chunk)
        ```

        1. 서브그래프의 출력을 스트리밍하려면 `stream_subgraphs=True`를 설정합니다.

    === "cURL"

        스레드를 만듭니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads \
        --header 'Content-Type: application/json' \
        --data '{}'
        ```

        스트리밍 실행을 만듭니다.

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
        --header 'Content-Type: application/json' \
        --data "{
          \"assistant_id\": \"agent\",
          \"input\": {\"foo\": \"foo\"},
          \"stream_subgraphs\": true,
          \"stream_mode\": [
            \"updates\"
          ]
        }"
        ```

    노드 업데이트뿐 아니라 어떤 그래프(또는 서브그래프)에서 스트리밍하는지 알려 주는 네임스페이스도 받는다는 점에 **유의하세요**.

<a id="debug"></a>

## 디버깅

그래프 실행 전반에 걸쳐 가능한 한 많은 정보를 스트리밍하려면 `debug` 스트리밍 모드를 사용합니다. 스트리밍된 출력에는 노드의 이름과 전체 상태가 포함됩니다.

=== "Python"

    ```python title="{}" hl_lines="5"
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input={"topic": "ice cream"},
        stream_mode="debug"
    ):
        print(chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"topic\": \"ice cream\"},
      \"stream_mode\": \"debug\"
    }"
    ```

<a id="messages"></a>

## LLM 토큰

노드, 도구, 서브그래프, 태스크를 포함해 그래프의 어느 부분에서든 대규모 언어 모델(LLM) 출력을 **토큰 단위로** 스트리밍하려면 `messages-tuple` 스트리밍 모드를 사용합니다.

[`messages-tuple` 모드](#supported-stream-modes)에서 스트리밍된 출력은 `(message_chunk, metadata)` 튜플이며 각각은 다음과 같습니다.

* `message_chunk`: LLM의 토큰 또는 메시지 조각.
* `metadata`: 그래프 노드와 LLM 호출에 대한 세부 정보가 담긴 딕셔너리.

??? note "예제 그래프"

    ```python title="{}" hl_lines="15"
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
        model_response = model.invoke( # (1)!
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
    ```

    1. LLM을 `stream`이 아니라 `invoke`로 실행해도 메시지 이벤트가 발생한다는 점에 유의하세요.

=== "Python"

    ```python title="{}" hl_lines="5"
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input={"topic": "ice cream"},
        stream_mode="messages-tuple",
    ):
        if chunk.event != "messages":
            continue

        message_chunk, metadata = chunk.data  # (1)!
        if message_chunk["content"]:
            print(message_chunk["content"], end="|", flush=True)
    ```

    1. "messages-tuple" 스트림 모드는 `(message_chunk, metadata)` 튜플의 이터레이터를 반환합니다. `message_chunk`는 LLM이 스트리밍한 토큰이고 `metadata`는 LLM이 호출된 그래프 노드에 대한 정보와 기타 정보가 담긴 딕셔너리입니다.

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"topic\": \"ice cream\"},
      \"stream_mode\": \"messages-tuple\"
    }"
    ```

### LLM 토큰 필터링하기

* LLM 호출별로 스트리밍된 토큰을 필터링하려면 [LLM 호출에 `tags`를 연결](https://docs.langchain.com/oss/python/langgraph/streaming#filter-by-llm-invocation)합니다.
* 특정 노드의 토큰만 스트리밍하려면 `stream_mode="messages"`를 사용하고 스트리밍된 메타데이터의 [`langgraph_node` 필드로 출력을 필터링](https://docs.langchain.com/oss/python/langgraph/streaming#filter-by-node)합니다.

## 사용자 지정 데이터 스트리밍하기

**사용자가 정의한 사용자 지정 데이터**를 보내려면 다음과 같이 합니다.

=== "Python"

    ```python title="{}" hl_lines="5"
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input={"query": "example"},
        stream_mode="custom"
    ):
        print(chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"query\": \"example\"},
      \"stream_mode\": \"custom\"
    }"
    ```

## 이벤트 스트리밍하기

그래프의 상태를 포함해 모든 이벤트를 스트리밍하려면 다음과 같이 합니다.

=== "Python"

    ```python title="{}" hl_lines="5"
    async for chunk in client.runs.stream(
        thread_id,
        assistant_id,
        input={"topic": "ice cream"},
        stream_mode="events"
    ):
        print(chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
    --header 'Content-Type: application/json' \
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": {\"topic\": \"ice cream\"},
      \"stream_mode\": \"events\"
    }"
    ```

## 상태 비저장 실행

스트리밍 실행의 **출력을** [체크포인터](https://docs.langchain.com/oss/python/langgraph/persistence) DB에 **유지**하지 않으려면 스레드를 만들지 않고 상태 비저장 실행을 만들 수 있습니다.

=== "Python"

    ```python title="{}" hl_lines="5"
    from langgraph_sdk import get_client
    client = get_client(url=<DEPLOYMENT_URL>, api_key=<API_KEY>)

    async for chunk in client.runs.stream(
        None,  # (1)!
        assistant_id,
        input=inputs,
        stream_mode="updates"
    ):
        print(chunk.data)
    ```

    1. `thread_id` UUID 대신 `None`을 전달합니다.

=== "cURL"

    ```bash
    curl --request POST \
    --url <DEPLOYMENT_URL>/runs/stream \
    --header 'Content-Type: application/json' \
    --header 'x-api-key: <API_KEY>'
    --data "{
      \"assistant_id\": \"agent\",
      \"input\": <inputs>,
      \"stream_mode\": \"updates\"
    }"
    ```

## 참여해 스트리밍하기

LangSmith에서는 활성 [백그라운드 실행](background-run.md)에 참여해 출력을 스트리밍할 수 있습니다. 이를 위해 [LangGraph SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk)의 `client.runs.join_stream` 메서드를 사용합니다.

=== "Python"

    ```python title="{}" hl_lines="4 6"
    from langgraph_sdk import get_client
    client = get_client(url=<DEPLOYMENT_URL>, api_key=<API_KEY>)

    async for chunk in client.runs.join_stream(
        thread_id,
        run_id,  # (1)!
    ):
        print(chunk)
    ```

    1. 참여하려는 기존 실행의 `run_id`입니다.

=== "cURL"

    ```bash
    curl --request GET \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>/stream \
    --header 'Content-Type: application/json' \
    --header 'x-api-key: <API_KEY>'
    ```

!!! warning

    **버퍼링되지 않는 출력**
    `.join_stream`을 사용하면 출력이 버퍼링되지 않으므로 참여하기 전에 생성된 출력은 받지 못합니다.

## 스레드 스트리밍하기

스레드 스트리밍은 스레드에 대해 오래 유지되는 연결을 열고 그 스레드에서 수행되는 **모든 실행**의 출력을 스트리밍합니다. 이를 통해 단일 연결에서 스레드의 모든 활동을 모니터링할 수 있습니다. 예를 들어 후속 메시지, [휴먼 인 더 루프](add-human-in-the-loop.md) 재개, [백그라운드 실행](background-run.md)을 통해 시간이 지나면서 여러 실행이 트리거될 수 있는 채팅 UI에서 유용합니다. ID로 특정 기존 실행에 참여하려면 [참여해 스트리밍하기](#join-and-stream)를 참고하세요.

### 스레드 스트리밍과 실행 스트리밍 비교하기

| | 스레드 스트리밍 | 실행 스트리밍 |
|---|---|---|
| **SDK 메서드** | `client.threads.join_stream()` | `client.runs.stream()` |
| **REST 엔드포인트** | `GET /threads/{thread_id}/stream` | `POST /threads/{thread_id}/runs/stream` |
| **범위** | 스레드의 모든 실행 | 단일 실행 |
| **연결 수명** | 무기한 열려 있음 | 실행이 완료되면 닫힘 |
| **실행 생성 여부** | 아니요 | 예 |
| **사용 사례** | 진행 중인 스레드 활동 모니터링 | 단일 상호작용 실행과 스트리밍 |

### 기본 사용법

=== "Python"

    ```python title="{}" hl_lines="7"
    from langgraph_sdk import get_client
    client = get_client(url=<DEPLOYMENT_URL>, api_key=<API_KEY>)

    thread = await client.threads.create()
    thread_id = thread["thread_id"]

    async for chunk in client.threads.join_stream(thread_id):
        print(chunk)
    ```

=== "cURL"

    ```bash
    curl --request GET \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/stream \
    --header 'x-api-key: <API_KEY>'
    ```

### 스레드 스트림 모드

스레드 스트리밍은 어떤 이벤트를 반환할지 제어하는 세 가지 스트림 모드를 지원합니다. `stream_mode` 매개변수로 하나 이상의 모드를 전달합니다.

| 모드 | 설명 |
|------|-------------|
| `run_modes`(기본값) | 모든 실행 이벤트를 스트리밍하며 `client.runs.stream()` 출력과 같습니다. |
| `lifecycle` | 실행 시작과 종료 이벤트만 스트리밍합니다. 전체 출력 없이 실행 상태를 가볍게 모니터링할 때 사용합니다. |
| `state_update` | 상태 업데이트 이벤트만 스트리밍하며, 각 실행이 완료된 뒤의 스레드 상태를 제공합니다. |

=== "Python"

    ```python title="{}" hl_lines="3"
    async for chunk in client.threads.join_stream(
        thread_id,
        stream_mode=["lifecycle", "state_update"],
    ):
        print(chunk.event, chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request GET \
    --url '<DEPLOYMENT_URL>/threads/<THREAD_ID>/stream?stream_modes=lifecycle&stream_modes=state_update' \
    --header 'x-api-key: <API_KEY>'
    ```

### 마지막 이벤트부터 재개하기

스레드 스트림은 `Last-Event-ID` 헤더를 통한 재개를 지원합니다. 연결이 끊기면 마지막으로 받은 이벤트의 ID를 전달해 이벤트를 놓치지 않고 재개하세요. 처음부터 다시 재생하려면 `"-"`를 전달합니다.

=== "Python"

    ```python title="{}" hl_lines="3"
    async for chunk in client.threads.join_stream(
        thread_id,
        last_event_id="<LAST_EVENT_ID>",
    ):
        print(chunk)
    ```

=== "cURL"

    ```bash
    curl --request GET \
    --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/stream \
    --header 'x-api-key: <API_KEY>' \
    --header 'Last-Event-ID: <LAST_EVENT_ID>'
    ```

## API 레퍼런스

API 사용법과 구현은 [API 레퍼런스](https://docs.langchain.com/langsmith/server-api-ref)를 참고하세요.
