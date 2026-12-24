<!-- 원문: https://docs.langchain.com/oss/python/migrate/event-streaming | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 이벤트 스트리밍에서 stream()으로 옮기기

이벤트 스트리밍(버전 v3의 stream_events와 astream_events, SDK의 client.threads.stream)을 stream()과 스트림 모드로 바꿉니다.

??? note "코드를 이벤트 스트리밍에서 스트림 모드를 사용하는 stream()으로 옮깁니다."

    이 코드베이스를 이벤트 스트리밍(`version="v3"`를 사용하는 `stream_events()`와 `astream_events()`)에서 스트림 모드와 `version="v2"`를 사용하는 `stream()`과 `astream()`으로 옮겨(`tools` 스트림 모드에는 `langgraph>=1.2.25`가 필요).

    https://docs.langchain.com/oss/python/migrate/event-streaming.md 의 전체 안내서를 가져와 읽고 기준 정보로 삼아.

    주요 변경 사항은 다음과 같다.

    1. `stream.values`와 `stream.output`: `stream(inputs, stream_mode="values", version="v2")`. 각 파트의 `data`가 전체 상태이고 마지막 파트가 최종 상태다.
    2. `stream.messages`와 `message.text`: `stream_mode="messages"`를 사용한 다음 `token, metadata = part["data"]`. 이 모드는 각 도구의 `ToolMessage`도 내보내므로 `AIMessageChunk` 토큰만 남겨. `token.text`를 읽어. `message.reasoning`은 `token.content_blocks`의 `reasoning` 블록을 읽어. `message.tool_calls`는 `token.tool_call_chunks`를 읽어. `message.usage`는 `token.usage_metadata`를 읽어.
    3. `stream.output`, `stream.interrupted`, `stream.interrupts`: `invoke(inputs, config, version="v2")`는 `.value`와 `.interrupts`가 있는 `GraphOutput`을 반환한다. 같은 스레드에서 `Command(resume=...)`로 재개해. `values`를 스트리밍할 때 대기 중인 인터럽트는 `part["interrupts"]`에 있다.
    4. `stream.tool_calls`와 `stream.interleave("messages", "tool_calls")`: `stream_mode=["messages", "tools"]`를 사용하고 `part["type"]`으로 분기하는 루프 하나로 처리해. `tools` 파트는 `tool-started`(`tool_name`, `input`), `tool-output-delta`(`delta`), `tool-finished`(`output`), `tool-error`(`message`) 이벤트를 담으며, 각각 `tool_call_id`가 있다.
    5. `stream.subagents`와 `stream.subgraphs`: `subgraphs=True`를 추가해. 서브에이전트의 파트는 `part["ns"]`에 `tools:` 세그먼트가 있다. 그 `messages` 메타데이터에는 `lc_agent_name`에 서브에이전트 이름이, Deep Agents의 경우 `lc_subagent_tool_call_id`에 `task` 도구 호출의 ID가 있다.
    6. 스트림 트랜스포머(`transformers=`, `AgentMiddleware.transformers`, `StreamTransformer`, `StreamChannel`)와 `stream.extensions`: 데이터를 만드는 도구, 노드, 미들웨어 훅에서 `get_stream_writer()`로 데이터를 쓰고 `stream_mode="custom"`으로 읽어.
    7. 프로토콜 이벤트를 위해 실행 객체를 순회하는 코드: 스트림 모드의 리스트를 전달해. 모든 파트에 `type`, `ns`, `data`가 있다.
    8. `astream_events(..., version="v3")`: `async for`와 함께 `astream(..., version="v2")`.
    9. SDK의 `client.threads.stream(...)`: `client.runs.stream(thread_id, assistant_id, input=..., stream_mode=[...])`. 메시지에는 `"messages-tuple"`을 사용하고 그 `tool` 메시지는 건너뛰어. 상태와 인터럽트(`__interrupt__` 키)에는 `"values"`를, 서브그래프에는 `stream_subgraphs=True`를, 인터럽트에 응답할 때는 `command={"resume": ...}`를 사용해. 배포의 `tools` 이벤트는 `on_tool_start`, `on_tool_event`, `on_tool_end`, `on_tool_error`이며 각각 `toolCallId`와 `name`이 있다. `client.runs.join_stream(thread_id, run_id)`로 실행에 다시 참여해. `client.threads.join_stream(thread_id)`로 스레드의 모든 실행을 따라가.

    코드베이스에서 `stream_events(`, `astream_events(`, `version="v3"`, `.interleave(`, `.subagents`, `.subgraphs`, `.tool_calls`, `.extensions`, `StreamTransformer`, `StreamChannel`, `transformers=`, `threads.stream(`을 검색해 변경을 적용해. 채팅 모델에서 직접 호출하는 `stream_events()`와 `astream_events()`는 사용 중단되지 않았으므로 그대로 둬. 스트리밍된 출력을 `PIIMiddleware`가 가리는 것에 의존하는 코드를 표시해. `stream()`에서는 `langchain>=1.7.0`에서만 모델 응답과 도구 결과를 가리며, 도구 호출 인수나 추론은 절대 가리지 않는다. 자동으로 마이그레이션할 수 없는 다른 것도 모두 표시해.

그래프와 에이전트의 이벤트 스트리밍, 즉 `version="v3"`를 사용하는 `stream_events()`와 `astream_events()`는 사용 중단되었으며 향후 릴리스에서 제거됩니다. 여기에는 `stream.values`, `stream.messages`, `stream.tool_calls`, `stream.subagents`, `stream.interleave()`, `stream.output` 같은 프로젝션이 있는 반환된 실행 객체와 스트림 트랜스포머가 포함됩니다. 채팅 모델에서 직접 `version="v3"`로 `stream_events()`나 `astream_events()`를 호출하는 것은 사용 중단되지 않았습니다. 스트림 모드와 함께 `stream()`과 `astream()`을 사용하는 코드는 이벤트 스트리밍이 제거된 뒤에도 계속 작동합니다. 이 API들에는 스트리밍 수정 사항과, [도구 진행 상황](#stream-tool-calls)을 위한 `tools` 같은 새 스트림 모드도 추가됩니다. 이 안내서에서는 각 이벤트 스트리밍 API를 LangGraph 그래프, LangChain 에이전트, Deep Agents에서의 대체 수단에 매핑합니다. 스트림 모드의 작동 방식은 [스트리밍](https://docs.langchain.com/oss/python/langgraph/streaming)을 참고하세요. 마이그레이션하는 동안 사용 중단된 API의 전체 레퍼런스가 필요하면 [함께 보기](#see-also)의 이벤트 스트리밍 페이지를 참고하세요.

## `stream()`에서 파트 읽기

`version="v2"`를 사용하면 `stream()`은 이벤트마다 파트를 하나씩 내보냅니다. 각 파트는 `type`(스트림 모드), `ns`(네임스페이스이며 루트 그래프에서는 비어 있음), `data`가 있는 딕셔너리입니다. 이벤트 스트리밍은 데이터 종류마다 자체 프로젝션을 제공했습니다. `stream()`에서는 필요한 스트림 모드를 요청하고 루프 하나에서 `part["type"]`으로 분기하세요. 전체 형식은 [스트림 출력 형식](https://docs.langchain.com/oss/python/langgraph/streaming#stream-output-format-v2)을 참고하세요.

이 페이지의 예제는 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)나 [`create_deep_agent`](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)로 만든 `agent`, 채팅 `model`, 체크포인터가 있는 컴파일된 `graph`, `{"messages": [{"role": "user", "content": "..."}]}` 같은 `inputs`가 있다고 가정합니다.

| 이벤트 스트리밍 | `stream()` |
| --- | --- |
| `stream.values` | `stream_mode="values"` |
| `stream.output` | 마지막 `values` 파트 또는 `invoke(..., version="v2")`의 `.value` |
| `stream.messages`, `message.text` | `stream_mode="messages"`, `token.text` |
| `stream.interrupted`, `stream.interrupts` | `invoke(..., version="v2")`의 `.interrupts` 또는 `values` 파트의 `part["interrupts"]` |
| `stream.tool_calls`, `stream.interleave(...)` | `stream_mode=["messages", "tools"]` |
| `stream.subagents`, `stream.subgraphs` | `subgraphs=True`와 `part["ns"]` |
| `transformers=`, `stream.extensions` | `get_stream_writer()`와 `stream_mode="custom"` |
| 실행 객체 순회 | 스트림 모드의 리스트 |
| `astream_events(..., version="v3")` | `astream(..., version="v2")` |
| SDK의 `client.threads.stream` | `client.runs.stream` |

## 상태 스트리밍하기

변경 전은 다음과 같습니다.

```python
stream = agent.stream_events(inputs, version="v3")
for snapshot in stream.values:
    print(snapshot["messages"][-1].text)
final_state = stream.output
```

변경 후는 다음과 같습니다.

```python
final_state = None
for part in agent.stream(inputs, stream_mode="values", version="v2"):
    final_state = part["data"]
    print(final_state["messages"][-1].text)
```

각 `values` 파트는 한 단계 이후의 전체 상태를 담으므로 마지막 파트가 최종 상태입니다. 최종 상태만 필요하면 `invoke(inputs, version="v2")`를 호출하고 `.value`를 읽으세요.

## 메시지 스트리밍하기

변경 전은 다음과 같습니다.

```python
stream = agent.stream_events(inputs, version="v3")
for message in stream.messages:
    for delta in message.text:
        print(delta, end="", flush=True)
```

변경 후는 다음과 같습니다.

```python
from langchain.messages import AIMessageChunk

for part in agent.stream(inputs, stream_mode="messages", version="v2"):
    token, metadata = part["data"]
    if isinstance(token, AIMessageChunk):
        print(token.text, end="", flush=True)
```

`messages` 스트림 모드는 모든 모델 호출의 각 청크에 대해 `(token, metadata)` 쌍을 내보냅니다. `stream.messages`가 제외했던, 각 도구가 반환하는 `ToolMessage`도 내보내므로 예제에서는 `AIMessageChunk` 토큰만 남깁니다. 한 모델 호출의 청크들은 `id`를 공유하며, 마지막 청크에는 `chunk_position="last"`가 있습니다.

메시지 스트림의 다른 부분은 각 토큰의 필드에 매핑됩니다.

- **`message.reasoning`**: `token.content_blocks`의 `reasoning` 블록. [표준 콘텐츠 블록](../messages.md#standard-content-blocks)을 참고하세요.
- **`message.tool_calls`**: `token.tool_call_chunks`.
- **`message.usage`**: `token.usage_metadata`.
- **`message.output`**: 한 호출의 청크들의 합(`full = token if full is None else full + token`) 또는 `values`나 `updates` 스트림 모드의 완성된 메시지.

`metadata["langgraph_node"]`는 모델을 호출한 노드의 이름입니다. 자세한 내용은 [LLM 토큰](https://docs.langchain.com/oss/python/langgraph/streaming#llm-tokens)을 참고하세요.

## 인터럽트와 출력 처리하기

변경 전은 다음과 같습니다.

```python
from langgraph.types import Command

config = {"configurable": {"thread_id": "1"}}

stream = graph.stream_events(inputs, config, version="v3")
for message in stream.messages:
    print(message.text)

if stream.interrupted:
    print(stream.interrupts)
    stream = graph.stream_events(
        Command(resume={"decisions": [{"type": "approve"}]}),
        config,
        version="v3",
    )

final_state = stream.output
```

변경 후는 다음과 같습니다.

```python
from langgraph.types import Command

config = {"configurable": {"thread_id": "1"}}

result = graph.invoke(inputs, config, version="v2")
if result.interrupts:
    for pending in result.interrupts:
        print(pending.id, pending.value)
    result = graph.invoke(
        Command(resume={"decisions": [{"type": "approve"}]}),
        config,
        version="v2",
    )

final_state = result.value
```

`version="v2"`를 사용하면 `invoke()`가 [`GraphOutput`](https://reference.langchain.com/python/langgraph/types/GraphOutput)을 반환합니다. `.value`는 `stream.output` 대신 사용하는 상태이고, `.interrupts`는 `stream.interrupts` 대신 대기 중인 인터럽트를 담습니다. `.interrupts`가 비어 있으면 실행이 중단되지 않은 것입니다. 실행이 진행되는 동안 스트리밍하려면 `stream_mode="values"`를 사용하세요. 그래프가 일시 정지하는 파트의 `part["interrupts"]`에 대기 중인 인터럽트가 나열됩니다. 이전과 마찬가지로 같은 스레드에서 `Command(resume=...)`로 재개하세요. 자세한 내용은 [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts)를 참고하세요.

## 도구 호출 스트리밍하기

변경 전은 다음과 같습니다.

```python
stream = agent.stream_events(inputs, version="v3")
for name, item in stream.interleave("messages", "tool_calls"):
    if name == "messages":
        print(item.text)
    elif name == "tool_calls":
        print(f"{item.tool_name}({item.input})")
```

변경 후는 다음과 같습니다.

```python
from langchain.messages import AIMessageChunk

for part in agent.stream(inputs, stream_mode=["messages", "tools"], version="v2"):
    if part["type"] == "messages":
        token, metadata = part["data"]
        if isinstance(token, AIMessageChunk):
            print(token.text, end="", flush=True)
    elif part["type"] == "tools":
        event = part["data"]
        if event["event"] == "tool-started":
            print(f"\n{event['tool_name']}({event.get('input')})")
        elif event["event"] == "tool-output-delta":
            print(f"partial output: {event['delta']}")
        elif event["event"] == "tool-finished":
            print(f"output: {event['output']}")
        elif event["event"] == "tool-error":
            print(f"error: {event['message']}")
```

!!! note

    `tools` 스트림 모드에는 `langgraph>=1.2.25`가 필요합니다.

`stream.interleave()` 대신 한 번의 호출에서 여러 스트림 모드를 요청하고 `part["type"]`으로 분기하세요. 비동기 코드에서는 `astream()`을 순회하는 `async for` 루프 하나가 `asyncio.gather`로 실행하던 소비자들을 대체합니다. 각 `tools` 파트는 도구 호출에 대한 이벤트를 하나씩 담습니다.

| `stream.tool_calls` | `tools` 이벤트 |
| --- | --- |
| `call.tool_call_id` | 모든 이벤트의 `tool_call_id` |
| `call.tool_name`, `call.input` | `tool-started`의 `tool_name`과 `input` |
| `call.output_deltas` | 각 `tool-output-delta`의 `delta` |
| `call.output` | `tool-finished`의 `output`(에이전트에서는 `ToolMessage`) |
| `call.error` | `tool-error`의 `message` |

도구는 여전히 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime)의 `runtime.emit_output_delta(...)`로 부분 출력을 보냅니다.

## 서브에이전트와 서브그래프 스트리밍하기

변경 전은 다음과 같습니다.

```python
stream = agent.stream_events(
    {"messages": [{"role": "user", "content": "Write me a haiku about the sea"}]},
    version="v3",
)
for subagent in stream.subagents:
    print(subagent.name, subagent.cause)
    for message in subagent.messages:
        print(message.text)
```

Deep Agents 서브에이전트를 사용한 변경 후는 다음과 같습니다.

```python
from langchain.messages import AIMessageChunk

for part in agent.stream(
    {"messages": [{"role": "user", "content": "Write me a haiku about the sea"}]},
    stream_mode=["messages", "tools"],
    subgraphs=True,
    version="v2",
):
    if part["type"] == "tools":
        event = part["data"]
        if event["event"] == "tool-started" and event["tool_name"] == "task":
            task = event["input"]
            print(f"\nStarted {task['subagent_type']}: {task['description']}")
    elif any(segment.startswith("tools:") for segment in part["ns"]):
        token, metadata = part["data"]
        if isinstance(token, AIMessageChunk):
            print(token.text, end="", flush=True)
```

`subgraphs=True`를 사용하면 서브에이전트나 서브그래프의 파트가 `part["ns"]`에 네임스페이스를 담습니다. 서브에이전트는 도구 호출 안에서 실행되므로 네임스페이스에 `tools:`로 시작하는 세그먼트가 있습니다. 콜론 뒤의 ID는 도구 호출이 아니라 도구를 실행한 태스크를 식별합니다. 서브그래프의 세그먼트는 그것을 실행하는 노드의 이름으로 시작합니다.

| `stream.subagents` | `subgraphs=True`를 사용한 `stream()` |
| --- | --- |
| `subagent.name` | 서브에이전트의 `messages` 파트에 있는 `metadata["lc_agent_name"]` |
| `subagent.cause` | Deep Agents 서브에이전트의 `metadata["lc_subagent_tool_call_id"]` |
| `subagent.path` | `part["ns"]` |
| `subagent.messages` | `part["ns"]`에 `tools:` 세그먼트가 있는 `messages` 파트 |
| `subagent.status` | 서브에이전트를 시작한 도구 호출의 `tool-finished` 또는 `tool-error` 이벤트 |

!!! note

    `lc_subagent_tool_call_id` 메타데이터 키에는 `deepagents>=0.7.33`이 필요합니다.

Deep Agents 에이전트에서 `task` 도구 호출의 `input`은 `subagent_type`에 서브에이전트의 이름을, `description`에 작업을 담습니다. 도구가 호출하는 `create_agent` 서브에이전트의 경우 `lc_agent_name`에는 `create_agent`에 전달한 `name`이 있습니다. 자세한 내용은 [서브그래프 출력](https://docs.langchain.com/oss/python/langgraph/streaming#subgraph-outputs)과 [Deep Agents 스트리밍](https://docs.langchain.com/oss/python/deepagents/streaming)을 참고하세요.

## 스트림 트랜스포머 대체하기

변경 전은 다음과 같습니다.

```python
stream = agent.stream_events(
    inputs,
    version="v3",
    transformers=[ToolActivityTransformer],
)
for activity in stream.extensions["tool_activity"]:
    print(activity)
```

변경 후는 다음과 같습니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.config import get_stream_writer

@tool
def search(query: str) -> str:
    """Search for information."""
    writer = get_stream_writer()
    writer({"tool": "search", "status": "searching", "query": query})
    return f"Results for {query}"

agent = create_agent(model=model, tools=[search])

for part in agent.stream(inputs, stream_mode="custom", version="v2"):
    print(part["data"])
```

스트림 트랜스포머는 프로토콜 이벤트를 `stream.extensions`의 프로젝션으로 바꾸었습니다. `stream()`에서는 데이터가 만들어지는 곳에서 데이터를 쓰세요. 도구, 노드, 미들웨어 훅에서 [`get_stream_writer`](https://reference.langchain.com/python/langgraph/config/get_stream_writer)를 호출하고 `stream_mode="custom"`으로 읽습니다. 다른 스트림 모드의 이벤트 형태만 바꾸던 트랜스포머는 해당 모드를 순회하는 루프 안의 코드가 됩니다. `create_agent(transformers=...)`에 전달하거나 미들웨어에 등록한 트랜스포머는 이벤트 스트리밍에서만 실행됩니다. 자세한 내용은 [사용자 지정 데이터](https://docs.langchain.com/oss/python/langgraph/streaming#custom-data)를 참고하세요.

!!! warning

    `PIIMiddleware`가 등록하는 스트림 트랜스포머는 이벤트 스트리밍 출력만 가립니다. `langchain>=1.7.0`에서는 `PIIMiddleware`가 `stream()`이 내보내기 전에 모델 응답(`apply_to_output=True`)과 도구 결과(`apply_to_tool_results=True`)도 가리지만, 트랜스포머가 가리는 도구 호출 인수나 추론은 가리지 않습니다. 이전 버전에서는 미들웨어가 상태에서 가리기 전에 스트림 모드가 모델 출력과 도구 결과를 생성되는 대로 전달하므로, 읽는 사람이 PII를 보면 안 된다면 스트리밍된 토큰 대신 최종 상태의 메시지를 보내세요.

## 배포에서 스트리밍하기

LangGraph SDK의 `client.threads.stream`은 배포를 위한 이벤트 스트리밍이며, 마찬가지로 사용 중단되었습니다. `stream()`처럼 스트림 모드를 받는 `client.runs.stream`으로 옮기세요.

변경 전은 다음과 같습니다.

```python
async with client.threads.stream(assistant_id="agent") as thread:
    await thread.run.start(input=inputs)
    async for message in thread.messages:
        async for token in message.text:
            print(token, end="", flush=True)
    final_state = await thread.output
```

변경 후는 다음과 같습니다.

```python
thread = await client.threads.create()

async for chunk in client.runs.stream(
    thread["thread_id"],
    "agent",
    input=inputs,
    stream_mode=["messages-tuple", "values"],
):
    if chunk.event == "messages":
        message_chunk, metadata = chunk.data
        if message_chunk["type"] != "tool":
            print(message_chunk["content"], end="", flush=True)
    elif chunk.event == "values":
        final_state = chunk.data
```

`messages-tuple`은 `thread.messages`가 제외했던 도구 결과도 `tool` 메시지로 전달하므로, 루프에서 이를 건너뜁니다.

| `client.threads.stream` | `client.runs.stream` |
| --- | --- |
| `thread.run.start(input=...)` | `client.runs.stream(thread_id, assistant_id, input=...)` |
| `thread.messages` | `stream_mode="messages-tuple"`, 이름이 `messages`인 이벤트 |
| `thread.values`, `thread.output` | `stream_mode="values"`, 마지막 `values` 이벤트 |
| `thread.tool_calls` | `stream_mode="tools"`, 이름이 `tools`인 이벤트 |
| `thread.subgraphs` | `stream_subgraphs=True`이며 서브그래프의 이벤트 이름은 `<mode>\|<namespace>`가 됨 |
| `thread.interrupted`, `thread.interrupts` | `values` 이벤트의 `__interrupt__` 키 |
| `thread.run.respond(...)` | `client.runs.stream(thread_id, assistant_id, command={"resume": ...})` |
| 실행의 스트림에 다시 참여하기 | `client.runs.join_stream(thread_id, run_id)` |
| 스레드의 모든 실행 따라가기 | `client.threads.join_stream(thread_id)` |

배포의 `tools` 이벤트는 `stream()`의 것과 다릅니다. 각 이벤트의 데이터에는 `event`, `toolCallId`, `name`이 있습니다. `event`는 `on_tool_start`(`input` 포함), `on_tool_event`(`data`에 부분 출력 포함), `on_tool_end`(`output` 포함), `on_tool_error` 중 하나입니다.

!!! note

    배포에서 `stream_mode="tools"`를 사용하려면 Agent Server 0.19.0 이상(`langgraph-api>=0.19.0`)과 `langgraph>=1.2.19`가 필요합니다.

자세한 내용은 [스트리밍 API](https://docs.langchain.com/langsmith/streaming)를 참고하세요.

## 함께 보기

- [스트리밍](https://docs.langchain.com/oss/python/langgraph/streaming)
- [에이전트 스트리밍](../streaming.md)
- [Deep Agents 스트리밍](https://docs.langchain.com/oss/python/deepagents/streaming)
- [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts)
- [스트리밍 API](https://docs.langchain.com/langsmith/streaming)
- [LangGraph 이벤트 스트리밍](https://docs.langchain.com/oss/python/langgraph/event-streaming)(사용 중단)
- [LangChain 이벤트 스트리밍](https://docs.langchain.com/oss/python/langchain/event-streaming)(사용 중단)
- [Deep Agents 이벤트 스트리밍](https://docs.langchain.com/oss/python/deepagents/event-streaming)(사용 중단)
- [이벤트 스트리밍 API](https://docs.langchain.com/langsmith/event-streaming)(사용 중단)
