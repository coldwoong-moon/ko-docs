<!-- 원문: https://docs.langchain.com/oss/python/langgraph/graph-api-nodes | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 노드 설정

LangGraph 노드에 런타임 설정, 재시도 정책, 타임아웃, 오류 처리, 기본값, 캐싱을 추가합니다.

[노드](graph-api.md#nodes)는 Graph API 그래프의 단계입니다. 이 페이지에서는 노드를 추가할 때 런타임 설정, 재시도, 타임아웃, 오류 핸들러, 기본값, 캐싱을 붙이는 방법을 다룹니다. 노드를 순차 실행, 분기, 루프로 연결하는 방법은 [제어 흐름](graph-api-control-flow.md)을, 재시도, 타임아웃, 오류의 전체 수명 주기는 [내결함성](fault-tolerance.md)을 참고하세요.

## 런타임 설정 추가하기

값을 그래프 상태에 넣지 않고 실행에 전달합니다(예: 사용할 LLM이나 시스템 프롬프트).

런타임 설정을 추가하려면 다음과 같이 합니다.

1. 설정의 스키마를 지정합니다
2. 노드나 조건부 에지의 함수 시그니처에 설정을 추가합니다
3. 설정을 그래프에 전달합니다

다음은 간단한 예제입니다.

```python hl_lines="13 14 16 21 29 30"
from langgraph.graph import END, StateGraph, START
from langgraph.runtime import Runtime
from typing_extensions import TypedDict

# 1. Specify config schema
class ContextSchema(TypedDict):
    my_runtime_value: str

# 2. Define a graph that accesses the config in a node
class State(TypedDict):
    my_state_value: int

def node(state: State, runtime: Runtime[ContextSchema]):
    if runtime.context["my_runtime_value"] == "a":
        return {"my_state_value": 1}
    elif runtime.context["my_runtime_value"] == "b":
        return {"my_state_value": 2}
    else:
        raise ValueError("Unknown values.")

builder = StateGraph(State, context_schema=ContextSchema)
builder.add_node(node)
builder.add_edge(START, "node")
builder.add_edge("node", END)

graph = builder.compile()

# 3. Pass in configuration at runtime:
print(graph.invoke({}, context={"my_runtime_value": "a"}))
print(graph.invoke({}, context={"my_runtime_value": "b"}))
```

```
{'my_state_value': 1}
{'my_state_value': 2}
```

??? note "확장 예제: 런타임에 LLM 지정하기"

    호출 시점에 OpenAI 또는 Anthropic을 선택합니다. 이 예제는 실제 제공자를 호출하므로 API 키가 필요합니다.

    ```python
    from dataclasses import dataclass

    from langchain.chat_models import init_chat_model
    from langgraph.graph import MessagesState, END, StateGraph, START
    from langgraph.runtime import Runtime

    @dataclass
    class ContextSchema:
        model_provider: str = "anthropic"

    MODELS = {
        "anthropic": init_chat_model("claude-haiku-4-5-20251001"),
        "openai": init_chat_model("gpt-5.4-mini"),
    }

    def call_model(state: MessagesState, runtime: Runtime[ContextSchema]):
        model = MODELS[runtime.context.model_provider]
        response = model.invoke(state["messages"])
        return {"messages": [response]}

    builder = StateGraph(MessagesState, context_schema=ContextSchema)
    builder.add_node("model", call_model)
    builder.add_edge(START, "model")
    builder.add_edge("model", END)

    graph = builder.compile()

    # Usage
    input_message = {"role": "user", "content": "hi"}
    # With no configuration, uses default (Anthropic)
    response_1 = graph.invoke({"messages": [input_message]}, context=ContextSchema())["messages"][-1]
    # Or, can set OpenAI
    response_2 = graph.invoke({"messages": [input_message]}, context={"model_provider": "openai"})["messages"][-1]

    print(response_1.response_metadata["model_name"])
    print(response_2.response_metadata["model_name"])
    ```

    ```
    claude-haiku-4-5-20251001
    gpt-5.4-mini
    ```

??? note "확장 예제: 런타임에 모델과 시스템 메시지 지정하기"

    호출 시점에 모델 제공자와 시스템 메시지를 모두 설정합니다. 이 예제는 실제 제공자를 호출하므로 API 키가 필요합니다.

    ```python
    from dataclasses import dataclass
    from langchain.chat_models import init_chat_model
    from langchain.messages import SystemMessage
    from langgraph.graph import END, MessagesState, StateGraph, START
    from langgraph.runtime import Runtime

    @dataclass
    class ContextSchema:
        model_provider: str = "anthropic"
        system_message: str | None = None

    MODELS = {
        "anthropic": init_chat_model("claude-haiku-4-5-20251001"),
        "openai": init_chat_model("gpt-5.4-mini"),
    }

    def call_model(state: MessagesState, runtime: Runtime[ContextSchema]):
        model = MODELS[runtime.context.model_provider]
        messages = state["messages"]
        if (system_message := runtime.context.system_message):
            messages = [SystemMessage(system_message)] + messages
        response = model.invoke(messages)
        return {"messages": [response]}

    builder = StateGraph(MessagesState, context_schema=ContextSchema)
    builder.add_node("model", call_model)
    builder.add_edge(START, "model")
    builder.add_edge("model", END)

    graph = builder.compile()

    # Usage
    input_message = {"role": "user", "content": "hi"}
    response = graph.invoke({"messages": [input_message]}, context={"model_provider": "openai", "system_message": "Respond in Italian."})
    for message in response["messages"]:
        message.pretty_print()
    ```

    ```
    ================================ Human Message ================================

    hi
    ================================== Ai Message ==================================

    Ciao! Come posso aiutarti oggi?
    ```

## 재시도 정책 추가하기

일시적으로 실패할 수 있는 API, 데이터베이스, LLM을 호출하는 노드에 재시도 정책을 붙입니다.

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `retry_policy`를 전달합니다. 값은 `RetryPolicy` 네임드 튜플입니다. 이 예제는 기본값을 사용합니다.

```python
from langgraph.types import RetryPolicy

builder.add_node(
    "node_name",
    node_function,
    retry_policy=RetryPolicy(),
)
```

기본적으로 `retry_on`은 `default_retry_on`을 사용하며, 다음을 제외한 모든 예외를 재시도합니다.

* `ValueError`
* `TypeError`
* `ArithmeticError`
* `ImportError`
* `LookupError`
* `NameError`
* `SyntaxError`
* `RuntimeError`
* `ReferenceError`
* `StopIteration`
* `StopAsyncIteration`
* `OSError`

`requests`와 `httpx` 같은 널리 쓰이는 HTTP 라이브러리의 예외는 5xx 상태 코드에서만 재시도합니다. 전체 기본 목록과 매개변수는 [내결함성](fault-tolerance.md#retries)을 참고하세요.

??? note "확장 예제: 재시도 정책 사용자 지정하기"

    이 코드 조각들은 서로 다른 재시도 정책을 붙이는 방법을 보여 줍니다. 데이터베이스 테이블을 만들거나 그래프를 호출하지는 않습니다.

    모델 노드와 SQL 노드에 서로 다른 재시도 정책을 전달합니다.

    ```python
    import sqlite3
    from langchain.chat_models import init_chat_model
    from langgraph.graph import END, MessagesState, StateGraph, START
    from langgraph.types import RetryPolicy
    from langchain.messages import AIMessage

    con = sqlite3.connect(":memory:")
    model = init_chat_model("claude-haiku-4-5-20251001")

    def query_database(state: MessagesState):
        cursor = con.cursor()
        cursor.execute("SELECT * FROM Artist LIMIT 10;")
        query_result = str(cursor.fetchall())
        return {"messages": [AIMessage(content=query_result)]}

    def call_model(state: MessagesState):
        response = model.invoke(state["messages"])
        return {"messages": [response]}

    # Define a new graph
    builder = StateGraph(MessagesState)
    builder.add_node(
        "query_database",
        query_database,
        retry_policy=RetryPolicy(retry_on=sqlite3.OperationalError),
    )
    builder.add_node("model", call_model, retry_policy=RetryPolicy(max_attempts=5))
    builder.add_edge(START, "model")
    builder.add_edge("model", "query_database")
    builder.add_edge("query_database", END)
    graph = builder.compile()
    ```

## 노드 타임아웃 설정하기

!!! note

    `langgraph>=1.2`가 필요합니다.

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `timeout`을 전달해 비동기 노드의 시도 한 번이 실행될 수 있는 시간을 제한합니다. 숫자(초), `datetime.timedelta`, 또는 실행 제한과 유휴 제한을 따로 지정하는 [`TimeoutPolicy`](https://reference.langchain.com/python/langgraph/types/TimeoutPolicy)를 사용합니다.

```python
import asyncio
from typing_extensions import TypedDict

from langgraph.errors import NodeTimeoutError
from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    value: str

async def call_model(state: State) -> State:
    await asyncio.sleep(2)
    return {"value": "done"}

builder = StateGraph(State)
builder.add_node("model", call_model, timeout=1.0)
# Or: timeout=TimeoutPolicy(run_timeout=120, idle_timeout=30)
builder.add_edge(START, "model")
builder.add_edge("model", END)
graph = builder.compile()

async def main():
    try:
        await graph.ainvoke({"value": "start"})
    except NodeTimeoutError:
        print("Node timed out")

asyncio.run(main())
```

노드 타임아웃은 **비동기** 노드에만 적용됩니다. 동기 Python 실행은 프로세스 안에서 안전하게 취소할 수 없으므로 동기 노드에 `timeout`을 설정하면 컴파일 시점에 실패합니다. 실행 제한과 유휴 제한을 따로 두려면 [`TimeoutPolicy`](https://reference.langchain.com/python/langgraph/types/TimeoutPolicy)를 전달하세요.

노드가 타임아웃을 초과하면 LangGraph는 [`NodeTimeoutError`](https://reference.langchain.com/python/langgraph/errors/NodeTimeoutError)를 발생시킵니다. 이 예외는 내장 `TimeoutError`(`OSError`의 서브클래스)를 상속하지 **않으므로**, `retry_policy`가 설정되어 있으면 기본 재시도 정책이 이를 재시도 가능으로 취급합니다. 타임아웃은 각 시도에 독립적으로 적용되므로 재시도할 때마다 타이머가 초기화됩니다. 타임아웃된 시도는 버퍼에 있는 쓰기를 커밋하지 않습니다.

전체 타임아웃 수명 주기, 유휴 타임아웃 갱신 원인, `runtime.heartbeat()`는 [내결함성](fault-tolerance.md#timeouts)을 참고하세요.

## 노드 오류 처리하기

!!! note

    `langgraph>=1.2`가 필요합니다.

노드가 실패하고 모든 재시도를 소진한 뒤 함수를 실행하려면 [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `error_handler`를 전달합니다. 핸들러는 현재 상태와 타입이 지정된 [`NodeError`](https://reference.langchain.com/python/langgraph/errors/NodeError)를 받으며 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)로 복구 분기로 라우팅할 수 있습니다.

```python
from langgraph.errors import NodeError
from langgraph.types import Command, RetryPolicy

def payment_error_handler(state: State, error: NodeError) -> Command:
    return Command(
        update={"status": f"compensated: {error.error}"},
        goto="finalize",
    )

builder.add_node(
    "charge_payment",
    charge_payment,
    retry_policy=RetryPolicy(max_attempts=3, retry_on=ConnectionError),
    error_handler=payment_error_handler,
)
```

실행할 수 있는 전체 예제, 보상 패턴, `Command` 라우팅은 [내결함성](fault-tolerance.md#error-handling)을 참고하세요.

## 그래프 전체 노드 기본값 설정하기

!!! note

    `langgraph>=1.2`가 필요합니다.

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)를 호출할 때마다 반복하는 대신, [`set_node_defaults`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/set_node_defaults)로 그래프의 모든 노드에 대해 `retry_policy`, `timeout`, `cache_policy`, `error_handler`를 한 번에 설정합니다. 노드별 값이 항상 우선하며, 기본값은 [`StateGraph.compile`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/compile) 시점에 적용됩니다.

```python
from langgraph.types import RetryPolicy, TimeoutPolicy

graph = (
    StateGraph(State)
    .set_node_defaults(
        retry_policy=RetryPolicy(max_attempts=3),
        timeout=TimeoutPolicy(run_timeout=30),
        error_handler=fallback_handler,
    )
    .add_node("a", node_a)
    .add_node("b", node_b, retry_policy=RetryPolicy(max_attempts=5))  # overrides default
    .add_edge(START, "a")
    .compile()
)
```

`retry_policy`와 `timeout` 기본값은 오류 핸들러 노드를 포함한 모든 노드에 적용됩니다. `cache_policy`와 `error_handler` 기본값은 일반 노드에만 적용됩니다. 핸들러가 자기 자신을 잡는 일은 없으며, 핸들러 결과를 캐싱하는 것은 안전하지 않습니다. 기본값은 서브그래프에 상속되지 않습니다.

전체 우선순위 규칙과 적용 범위 표는 [내결함성](fault-tolerance.md#graph-defaults)을 참고하세요.

## 노드 안에서 실행 정보에 접근하기

`runtime.execution_info`로 실행 식별 정보와 재시도 정보에 접근합니다. `config`에서 직접 읽지 않아도 스레드, 실행, 체크포인트 식별자와 재시도 상태를 확인할 수 있습니다.

| 어트리뷰트 | 타입 | 설명 |
| --------- | ---- | ----------- |
| `thread_id` | `str \| None` | 현재 실행의 스레드 ID. 체크포인터가 없으면 `None`입니다. |
| `run_id` | `str \| None` | 현재 실행의 실행 ID. 설정에 제공하지 않으면 `None`입니다. |
| `checkpoint_id` | `str` | 현재 실행의 체크포인트 ID. |
| `checkpoint_ns` | `str` | 현재 실행의 체크포인트 네임스페이스. |
| `task_id` | `str` | 현재 실행의 태스크 ID. |
| `node_attempt` | `int` | 현재 실행 시도 번호(1부터 시작). 첫 시도는 `1`, 첫 재시도는 `2` 등입니다. |
| `node_first_attempt_time` | `float \| None` | 첫 시도가 시작된 시각의 Unix 타임스탬프(초). 재시도 중에도 변하지 않습니다. |

#### 스레드 ID와 실행 ID에 접근하기

`execution_info`를 사용해 노드 안에서 스레드 ID, 실행 ID, 기타 식별 필드에 접근합니다.

```python hl_lines="12"
from langgraph.graph import StateGraph, START, END
from langgraph.runtime import Runtime
from typing_extensions import TypedDict

class State(TypedDict):
    result: str

def my_node(state: State, runtime: Runtime):
    info = runtime.execution_info
    if info is None:
        return {"result": "done"}
    print(f"Thread: {info.thread_id}, Run: {info.run_id}")
    return {"result": "done"}

builder = StateGraph(State)
builder.add_node("my_node", my_node)
builder.add_edge(START, "my_node")
builder.add_edge("my_node", END)
graph = builder.compile()
```

#### 재시도 상태에 따라 동작 조정하기

노드에 재시도 정책이 있으면 `execution_info`로 현재 시도 번호를 확인하고 첫 시도가 실패한 뒤 대체 방법으로 전환할 수 있습니다.

```python hl_lines="11"
from langgraph.graph import StateGraph, START, END
from langgraph.runtime import Runtime
from langgraph.types import RetryPolicy
from typing_extensions import TypedDict

class State(TypedDict):
    result: str

def my_node(state: State, runtime: Runtime):
    info = runtime.execution_info
    if info is not None and info.node_attempt > 1:
        # use a fallback on retries
        return {"result": call_fallback_api()}
    return {"result": call_primary_api()}

builder = StateGraph(State)
builder.add_node("my_node", my_node, retry_policy=RetryPolicy(max_attempts=3))
builder.add_edge(START, "my_node")
builder.add_edge("my_node", END)
graph = builder.compile()
```

`execution_info`는 노드 태스크가 준비되면 설정됩니다. 재시도 정책이 없어도 `node_attempt`의 기본값은 `1`이고, `node_first_attempt_time`은 노드가 실행을 시작할 때 설정됩니다.

## 노드 안에서 서버 정보에 접근하기

그래프가 LangSmith Agent Server에서 실행되면 `runtime.server_info`로 서버 관련 메타데이터에 접근할 수 있습니다. 설정 메타데이터나 configurable 키를 직접 읽지 않아도 어시스턴트 ID, 그래프 ID, 인증된 사용자를 확인할 수 있습니다.

| 어트리뷰트 | 타입 | 설명 |
| --------- | ---- | ----------- |
| `assistant_id` | `str` | 현재 배포의 어시스턴트 ID. |
| `graph_id` | `str` | 현재 배포의 그래프 ID. |
| `user` | `BaseUser \| None` | [사용자 지정 인증](https://docs.langchain.com/langsmith/custom-auth)이 설정된 경우의 인증된 사용자. |

```python hl_lines="11"
from langgraph.graph import StateGraph, START, END
from langgraph.runtime import Runtime
from typing_extensions import TypedDict

class State(TypedDict):
    result: str

def my_node(state: State, runtime: Runtime):
    server = runtime.server_info
    if server is not None:
        print(f"Assistant: {server.assistant_id}, Graph: {server.graph_id}")
        if server.user is not None:
            print(f"User: {server.user.identity}")
    return {"result": "done"}

builder = StateGraph(State)
builder.add_node("my_node", my_node)
builder.add_edge(START, "my_node")
builder.add_edge("my_node", END)
graph = builder.compile()
```

그래프가 Agent Server에서 실행되지 않으면(예: 로컬 개발이나 테스트 중) `server_info`는 `None`입니다.

!!! note

    `langgraph>=1.1.5`가 필요합니다.

## 노드 안에서 드레인 상태에 접근하기

[정상 종료](fault-tolerance.md#graceful-shutdown)가 요청되면 `runtime.drain_requested`는 `True`입니다. 노드 안에서 이 값을 읽어 다음 슈퍼스텝 경계 전에 비용이 큰 작업을 건너뜁니다.

```python hl_lines="4"
from langgraph.runtime import Runtime

def my_node(state: State, runtime: Runtime) -> State:
    if runtime.drain_requested:
        return {"status": "skipped", "reason": runtime.drain_reason}
    return {"status": do_work()}
```

| 프로퍼티 | 타입 | 설명 |
| -------- | ---- | ----------- |
| `drain_requested` | `bool` | 이 실행에 대해 `RunControl.request_drain()`이 호출되었으면 `True`. |
| `drain_reason` | `str \| None` | `request_drain()`에 전달된 이유 문자열. 드레인이 요청되지 않았으면 `None`. |

!!! note

    `langgraph>=1.2`가 필요합니다. 전체 `RunControl` API는 [정상 종료](fault-tolerance.md#graceful-shutdown)를 참고하세요.

## 노드 캐싱 추가하기

단계의 비용이 크고 같은 입력에 대한 결과를 재사용하고 싶을 때 노드 캐싱을 사용합니다.

캐싱을 활성화하려면 다음과 같이 합니다.

1. 그래프를 컴파일할 때 캐시를 전달합니다(예: `InMemoryCache`). Python에서는 `SqliteCache`도 사용할 수 있습니다.
2. 노드에 [`CachePolicy`](https://reference.langchain.com/python/langgraph/types/CachePolicy)를 붙입니다.

[`CachePolicy`](https://reference.langchain.com/python/langgraph/types/CachePolicy) 옵션은 다음과 같습니다.

- **`key_func`**: 노드 입력에서 캐시 키를 만드는 함수. 기본값은 입력의 해시(pickle 사용)입니다.
- **`ttl`**: 유효 시간(초). 생략하면 캐시 항목이 만료되지 않습니다.

```python hl_lines="28 30"
import time

from typing_extensions import TypedDict

from langgraph.cache.memory import InMemoryCache
from langgraph.graph import END, START, StateGraph
from langgraph.types import CachePolicy

class State(TypedDict):
    x: int
    result: int

def expensive_node(state: State) -> dict[str, int]:
    # Expensive computation
    time.sleep(2)
    return {"result": state["x"] * 2}

builder = StateGraph(State)
builder.add_node("expensive_node", expensive_node, cache_policy=CachePolicy(ttl=3))
builder.add_edge(START, "expensive_node")
builder.add_edge("expensive_node", END)

graph = builder.compile(cache=InMemoryCache())

print(graph.invoke({"x": 5}, stream_mode="updates"))
# [{'expensive_node': {'result': 10}}]
print(graph.invoke({"x": 5}, stream_mode="updates"))
# [{'expensive_node': {'result': 10}, '__metadata__': {'cached': True}}]
```

첫 번째 실행은 모의 작업 때문에 약 2초가 걸립니다. 두 번째 실행은 캐시에서 반환합니다.

[`set_node_defaults`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/set_node_defaults)로 그래프에 `cache_policy`(와 다른 노드 옵션)를 한 번에 설정할 수도 있습니다. [그래프 전체 노드 기본값 설정하기](#set-graph-wide-node-defaults)를 참고하세요.

## 함께 보기

- [Graph API](graph-api.md#nodes)
- [제어 흐름](graph-api-control-flow.md)
- [내결함성](fault-tolerance.md)
- [상태 정의와 업데이트](graph-api-state.md)
