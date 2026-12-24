<!-- 원문: https://docs.langchain.com/oss/python/langgraph/graph-api-state | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 상태 정의와 업데이트

LangGraph Graph API에서 그래프 상태 스키마, 리듀서, 메시지, 비공개 상태를 정의합니다.

[상태](graph-api.md#state)는 노드가 읽고 쓰는 공유 스키마입니다. [리듀서](graph-api.md#reducers)는 각 업데이트가 현재 값에 병합되는 방식을 제어합니다. 이 페이지에서는 다음을 다룹니다.

1. 상태를 사용해 그래프의 [스키마](graph-api.md#schema)를 정의하는 방법
2. 리듀서를 사용해 상태 업데이트가 처리되는 방식을 제어하는 방법

## 상태 정의하기

LangGraph의 [상태](graph-api.md#state)는 `TypedDict`, `Pydantic` 모델, 데이터클래스가 될 수 있습니다. 아래 예제는 `TypedDict`를 사용합니다. 대부분의 그래프에는 이 형태를 우선하고, 입력에 대한 런타임 검증이 필요하면 [그래프 상태에 Pydantic 모델 사용하기](#use-pydantic-models-for-graph-state)를 참고하세요.

기본적으로 그래프는 입력과 출력에 같은 스키마를 사용하며, 상태가 그 스키마를 결정합니다. 입력 스키마와 출력 스키마를 따로 두려면 [입력 및 출력 스키마 정의하기](#define-input-and-output-schemas)를 참고하세요.

[messages](graph-api.md#working-with-messages-in-graph-state) 필드로 시작합니다. 이 형태는 많은 LLM 애플리케이션에 알맞습니다. 자세한 내용은 [그래프 상태에서 메시지 다루기](graph-api.md#working-with-messages-in-graph-state)를 참고하세요.

```python
from langchain.messages import AnyMessage
from typing_extensions import TypedDict

class State(TypedDict):
    messages: list[AnyMessage]
    extra_field: int
```

이 상태는 [메시지](https://docs.langchain.com/oss/python/langchain/messages) 객체의 리스트와 추가 정수 필드를 추적합니다. 아직 리듀서가 없으므로 `messages`를 업데이트하는 노드는 전체 리스트를 반환해야 합니다.

체크포인터가 있으면 상태 필드는 기본적으로 같은 스레드의 실행에 걸쳐 유지됩니다. 다른 수명이 필요하면 `langgraph.channels`의 채널 타입으로 필드에 어노테이션을 붙입니다.

- `Annotated[str, UntrackedValue]`는 현재 실행의 단계들 사이에서 값을 유지하지만 체크포인트에는 저장하지 않습니다. 체크포인트에서 재개할 때 다시 만들어야 합니다.
- `Annotated[str, EphemeralValue]`는 다음 단계까지 값을 유지하고, 그 단계가 필드에 쓰지 않으면 값을 비웁니다. 이 비우기는 체크포인터 유무와 관계없이 일어납니다. 값이 있는 동안에는 체크포인트가 그 값을 저장하고 복원할 수 있습니다.

## 상태 업데이트하기

[노드](graph-api.md#nodes) 하나로 그래프를 만듭니다. 노드는 그래프 상태를 읽고 업데이트를 반환하는 Python 함수입니다. 첫 번째 인수는 항상 상태입니다.

```python
from langchain.messages import AIMessage

def node(state: State):
    messages = state["messages"]
    new_message = AIMessage("Hello!")
    return {"messages": messages + [new_message], "extra_field": 10}
```

이 노드는 반환값에서 이어 붙이는 방식으로 메시지를 추가하고(아직 리듀서 없음) `extra_field`를 설정합니다.

!!! warning

    노드는 상태를 직접 변경하지 말고 상태에 대한 업데이트를 반환해야 합니다.

이 노드로 간단한 그래프를 정의합니다. [`StateGraph`](graph-api.md#stategraph)로 이 상태에서 작동하는 그래프를 만들고 [`add_node`](graph-api.md#nodes)로 그래프를 채웁니다.

```python
from langgraph.graph import StateGraph

builder = StateGraph(State)
builder.add_node(node)
builder.set_entry_point("node")
graph = builder.compile()
```

LangGraph는 그래프를 시각화하는 내장 유틸리티를 제공합니다. 자세한 내용은 [그래프 시각화하기](graph-api-visualize.md)를 참고하세요.

```python
from IPython.display import Image, display

display(Image(graph.get_graph().draw_mermaid_png()))
```

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> n[node]

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class n process
    class startNode terminal
```

이 그래프는 노드 하나를 실행합니다. 호출해 보겠습니다.

```python
from langchain.messages import HumanMessage

result = graph.invoke({"messages": [HumanMessage("Hi")]})
result
```

```
{'messages': [HumanMessage(content='Hi'), AIMessage(content='Hello!')], 'extra_field': 10}
```

다음 사항에 유의하세요.

* 호출은 상태의 키 하나를 업데이트하면서 시작했습니다.
* 호출 결과에는 전체 상태가 들어 있습니다.

보기 좋은 출력으로 [메시지](https://docs.langchain.com/oss/python/langchain/messages) 내용을 살펴봅니다.

```python
for message in result["messages"]:
    message.pretty_print()
```

```
================================ Human Message ================================

Hi
================================== Ai Message ==================================

Hello!
```

## 리듀서로 상태 업데이트 처리하기

상태의 각 키에는 노드의 업데이트가 적용되는 방식을 제어하는 자체 [리듀서](graph-api.md#reducers) 함수를 둘 수 있습니다. 리듀서를 지정하지 않으면 그 키의 업데이트가 이전 값을 대체합니다.

`TypedDict` 상태 스키마에서는 필드에 리듀서 함수로 어노테이션을 붙여 리듀서를 정의합니다.

앞의 예제에서 노드는 이어 붙인 전체 리스트를 반환해 `"messages"`를 업데이트했습니다. 업데이트가 자동으로 추가되도록 리듀서를 추가합니다.

```python hl_lines="10"
from typing_extensions import Annotated

def add(left, right):
    """Can also import `add` from the `operator` built-in."""
    return left + right

class State(TypedDict):
    messages: Annotated[list[AnyMessage], add]
    extra_field: int
```

그러면 노드는 새 메시지만 반환하면 됩니다.

```python hl_lines="3"
def node(state: State):
    new_message = AIMessage("Hello!")
    return {"messages": [new_message], "extra_field": 10}
```

```python
from langgraph.graph import START

graph = StateGraph(State).add_node(node).add_edge(START, "node").compile()

result = graph.invoke({"messages": [HumanMessage("Hi")]})

for message in result["messages"]:
    message.pretty_print()
```

```
================================ Human Message ================================

Hi
================================== Ai Message ==================================

Hello!
```

### MessagesState

실제로 메시지 리스트에는 단순히 이어 붙이는 것 이상이 필요합니다.

* 상태에 있는 기존 메시지를 ID로 업데이트합니다.
* `{"role": "user", "content": "..."}` 같은 단축 [메시지 형식](graph-api.md#serialization)을 받습니다.

LangGraph에는 이런 경우를 처리하는 내장 리듀서 [`add_messages`](https://reference.langchain.com/python/langgraph/graph/message/add_messages)가 있습니다.

```python hl_lines="5"
from langgraph.graph.message import add_messages

class State(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    extra_field: int

def node(state: State):
    new_message = AIMessage("Hello!")
    return {"messages": [new_message], "extra_field": 10}

graph = StateGraph(State).add_node(node).set_entry_point("node").compile()
```

```python hl_lines="1"
input_message = {"role": "user", "content": "Hi"}

result = graph.invoke({"messages": [input_message]})

for message in result["messages"]:
    message.pretty_print()
```

```
================================ Human Message ================================

Hi
================================== Ai Message ==================================

Hello!
```

이 형태는 [채팅 모델](https://docs.langchain.com/oss/python/langchain/models)을 사용하는 애플리케이션에 알맞습니다. 편의를 위해 미리 만들어진 `MessagesState`의 서브클래스를 만들 수 있습니다.

```python
from langgraph.graph import MessagesState

class State(MessagesState):
    extra_field: int
```

## 리듀서 필드 초기화하기

리듀서에서 흔히 혼동하는 점은, 병합 리듀서에서는 빈 값을 반환해도 필드가 비워지지 않는다는 것입니다. 리듀서는 오른쪽 인수를 왼쪽 인수에 병합하므로, 빈 업데이트가 병합되고 이전에 누적된 값은 유지됩니다.

이 패턴은 재시도 사이에 비워야 하는 오류 버퍼나 재시도 카운터에서 중요합니다.

```python
from operator import add
from typing import Annotated

from typing_extensions import TypedDict

class State(TypedDict):
    errors: Annotated[list[str], add]

# node A returns {"errors": ["bad sql"]}
# node B returns {"errors": []}
# state["errors"] is still ["bad sql"]; the empty list is merged in, not cleared
```

병합 리듀서를 유지하면서 필드를 비우려면 업데이트를 [`Overwrite`](https://reference.langchain.com/python/langgraph/types/)로 감쌉니다.

```python
from operator import add
from typing import Annotated

from langgraph.types import Overwrite
from typing_extensions import TypedDict

class State(TypedDict):
    errors: Annotated[list[str], add]

def clear_errors(state: State):
    # Bypass the merging reducer and clear the field
    return {"errors": Overwrite([])}
```

자세한 내용은 [Overwrite로 리듀서 우회하기](#bypass-reducers-with-overwrite)를 참고하세요.

## `Overwrite`로 리듀서 우회하기

경우에 따라 리듀서를 우회해 상태 값을 직접 덮어쓰고 싶을 수 있습니다. 노드가 `Overwrite`로 감싼 값을 반환하면 리듀서를 거치지 않고 채널이 그 값으로 직접 설정됩니다.

누적된 상태를 기존 값과 병합하지 않고 초기화하거나 대체하고 싶을 때 유용합니다.

LangGraph는 이를 위해 [`Overwrite`](https://reference.langchain.com/python/langgraph/types/) 타입을 제공합니다.

```python
import operator

from langgraph.graph import END, START, StateGraph
from langgraph.types import Overwrite
from typing_extensions import Annotated, TypedDict

class State(TypedDict):
    messages: Annotated[list, operator.add]

def add_message(state: State):
    return {"messages": ["first message"]}

def replace_messages(state: State):
    # Bypass the reducer and replace the entire messages list
    return {"messages": Overwrite(["replacement message"])}

builder = StateGraph(State)
builder.add_node("add_message", add_message)
builder.add_node("replace_messages", replace_messages)
builder.add_edge(START, "add_message")
builder.add_edge("add_message", "replace_messages")
builder.add_edge("replace_messages", END)

graph = builder.compile()

result = graph.invoke({"messages": ["initial"]})
print(result["messages"])
```

```
['replacement message']
```

특별한 키 `"__overwrite__"`를 사용하는 JSON 형식을 쓸 수도 있습니다.

```python
def replace_messages(state: State):
    return {"messages": {"__overwrite__": ["replacement message"]}}
```

!!! warning

    노드들이 병렬로 실행될 때 한 슈퍼스텝에서 같은 상태 키에 `Overwrite`를 사용할 수 있는 노드는 하나뿐입니다. 같은 슈퍼스텝에서 여러 노드가 같은 키를 덮어쓰려 하면 `InvalidUpdateError`가 발생합니다. `Overwrite`는 그 슈퍼스텝에서 다른 노드가 같은 키에 쓴 일반 업데이트도 버립니다. 그 키에는 `Overwrite` 값만 남습니다.

## 입력 및 출력 스키마 정의하기

기본적으로 `StateGraph`는 하나의 스키마로 작동하며 모든 노드가 그 스키마로 통신합니다. 입력 스키마와 출력 스키마를 따로 정의할 수도 있습니다.

별도의 스키마를 지정해도 노드 사이의 통신에는 여전히 내부 스키마가 사용됩니다. 입력 스키마는 제공된 입력을 검증합니다. 출력 스키마는 내부 데이터를 필터링해 `invoke`가 출력 스키마의 필드만 반환하게 합니다.

별도의 입력 및 출력 스키마를 정의합니다.

```python
from langgraph.graph import END, START, StateGraph
from typing_extensions import TypedDict

# Define the schema for the input
class InputState(TypedDict):
    question: str

# Define the schema for the output
class OutputState(TypedDict):
    answer: str

# Define the overall schema, combining both input and output
class OverallState(InputState, OutputState):
    pass

# Define the node that processes the input and generates an answer
def answer_node(state: InputState):
    # Example answer and an extra key
    return {"answer": "bye", "question": state["question"]}

# Build the graph with input and output schemas specified
builder = StateGraph(OverallState, input_schema=InputState, output_schema=OutputState)
builder.add_node(answer_node)  # Add the answer node
builder.add_edge(START, "answer_node")  # Define the starting edge
builder.add_edge("answer_node", END)  # Define the ending edge
graph = builder.compile()  # Compile the graph

# Invoke the graph with an input and print the result
print(graph.invoke({"question": "hi"}))
```

```
{'answer': 'bye'}
```

invoke의 출력에는 출력 스키마만 포함되는 것을 확인할 수 있습니다.

## 노드 사이에 비공개 상태 전달하기

노드에 그래프의 주요 입력이나 출력 스키마에 나타나지 않아야 하는 중간 데이터가 필요할 때가 있습니다. 필요한 노드만 읽을 수 있도록 그 데이터를 비공개로 유지하세요.

다음 순차 그래프에는 세 개의 노드가 있습니다. 비공개 데이터는 처음 두 단계 사이에서 전달됩니다. 세 번째 단계는 공개된 전체 상태만 봅니다.

```python
from langgraph.graph import END, START, StateGraph
from typing_extensions import TypedDict

# The overall state of the graph (this is the public state shared across nodes)
class OverallState(TypedDict):
    a: str

# Output from node_1 contains private data that is not part of the overall state
class Node1Output(TypedDict):
    private_data: str

# The private data is only shared between node_1 and node_2
def node_1(state: OverallState) -> Node1Output:
    output = {"private_data": "set by node_1"}
    print(f"Entered node `node_1`:\n\tInput: {state}.\n\tReturned: {output}")
    return output

# Node 2 input only requests the private data available after node_1
class Node2Input(TypedDict):
    private_data: str

def node_2(state: Node2Input) -> OverallState:
    output = {"a": "set by node_2"}
    print(f"Entered node `node_2`:\n\tInput: {state}.\n\tReturned: {output}")
    return output

# Node 3 only has access to the overall state (no access to private data from node_1)
def node_3(state: OverallState) -> OverallState:
    output = {"a": "set by node_3"}
    print(f"Entered node `node_3`:\n\tInput: {state}.\n\tReturned: {output}")
    return output

# Connect nodes in a sequence
# node_2 accepts private data from node_1, whereas
# node_3 does not see the private data.
builder = StateGraph(OverallState).add_sequence([node_1, node_2, node_3])
builder.add_edge(START, "node_1")
graph = builder.compile()

# Invoke the graph with the initial state
response = graph.invoke(
    {
        "a": "set at start",
    }
)

print()
print(f"Output of graph invocation: {response}")
```

```
Entered node `node_1`:
    Input: {'a': 'set at start'}.
    Returned: {'private_data': 'set by node_1'}
Entered node `node_2`:
    Input: {'private_data': 'set by node_1'}.
    Returned: {'a': 'set by node_2'}
Entered node `node_3`:
    Input: {'a': 'set by node_2'}.
    Returned: {'a': 'set by node_3'}

Output of graph invocation: {'a': 'set by node_3'}
```

## 비공개 채널과 스트리밍

입력, 출력, 비공개 스키마는 각 노드가 읽는 것과 `invoke`가 반환하는 것을 제한합니다. [스트리밍](streaming.md)에서 채널을 숨기지는 **않습니다**.

값 스트리밍(Python의 `stream_mode="values"`, JavaScript의 `streamMode: "values"`)은 기본적으로 비공개 채널을 포함한 **모든** 상태 채널을 내보냅니다. 값 스트리밍은 출력 스키마가 아니라 전체 상태를 사용합니다. 비공개 채널은 `invoke` 출력에는 없지만 스트림에는 보일 수 있습니다.

이 예제는 별도의 입력, 출력, 전체, 비공개 스키마를 사용합니다. `invoke`는 출력 스키마만 반환합니다.

```python
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

class InputState(TypedDict):
    user_input: str

class OutputState(TypedDict):
    graph_output: str

class OverallState(TypedDict):
    foo: str
    user_input: str
    graph_output: str

class PrivateState(TypedDict):
    bar: str

def node_1(state: InputState) -> OverallState:
    # Write to OverallState
    return {"foo": state["user_input"] + " name"}

def node_2(state: OverallState) -> PrivateState:
    # Read from OverallState, write to PrivateState
    return {"bar": state["foo"] + " is"}

def node_3(state: PrivateState) -> OutputState:
    # Read from PrivateState, write to OutputState
    return {"graph_output": state["bar"] + " Lance"}

builder = StateGraph(OverallState, input_schema=InputState, output_schema=OutputState)
builder.add_node("node_1", node_1)
builder.add_node("node_2", node_2)
builder.add_node("node_3", node_3)
builder.add_edge(START, "node_1")
builder.add_edge("node_1", "node_2")
builder.add_edge("node_2", "node_3")
builder.add_edge("node_3", END)

graph = builder.compile()
graph.invoke({"user_input": "My"})
# {'graph_output': 'My name is Lance'}
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/41f85ed0-ee89-4948-9681-6f6dbc843829/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

`stream_mode="values"`로 스트리밍하면 비공개 `bar` 채널이 여전히 포함됩니다.

```python
for chunk in graph.stream({"user_input": "My"}, stream_mode="values", version="v2"):
    print(chunk["data"])
# {'user_input': 'My'}
# {'foo': 'My name', 'user_input': 'My'}
# {'foo': 'My name', 'user_input': 'My', 'bar': 'My name is'}        # <-- private channel
# {'foo': 'My name', 'user_input': 'My', 'graph_output': 'My name is Lance', 'bar': 'My name is'}
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/2dc9199f-8d0b-464e-9b16-8b9553d1ffd3/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

스트리밍되는 값을 특정 채널(예: 출력 스키마)로 제한하려면 `graph.stream`에 `output_keys`를 전달합니다.

```python hl_lines="4"
for chunk in graph.stream(
    {"user_input": "My"},
    stream_mode="values",
    output_keys=["graph_output"],
    version="v2",
):
    print(chunk["data"])
# {'graph_output': 'My name is Lance'}
```

(누적된 전체 상태가 아니라) 각 단계에서 노드가 만든 채널만 필요하면 `stream_mode="updates"`를 대신 사용하세요. [스트리밍](streaming.md)을 참고하세요.

## 그래프 상태에 pydantic 모델 사용하기

[StateGraph](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)는 노드가 접근하고 업데이트할 수 있는 상태의 형태를 지정하는 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema) 인수를 받습니다.

이 페이지의 예제 대부분은 `state_schema`에 Python 고유의 `TypedDict`나 [`dataclass`](https://docs.python.org/3/library/dataclasses.html)를 사용합니다. [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema)는 어떤 [타입](https://docs.python.org/3/library/stdtypes.html#type-objects)이든 될 수 있습니다.

**입력**에 대한 런타임 검증이 필요하면 [`state_schema`](https://reference.langchain.com/python/langchain/middleware/#langchain.agents.middleware.AgentMiddleware.state_schema)에 [Pydantic BaseModel](https://docs.pydantic.dev/latest/api/base_model/)을 사용하세요.

!!! note

    **알려진 제한 사항**

    * 그래프의 출력은 Pydantic 모델의 인스턴스가 **아닙니다**.
    * 런타임 검증은 그래프의 첫 번째 노드에 대한 입력에서만 이루어지며, 이후 노드나 출력에서는 이루어지지 않습니다.
    * Pydantic의 검증 오류 트레이스에는 어느 노드에서 오류가 발생했는지 표시되지 않습니다.
    * Pydantic의 재귀 검증은 느릴 수 있습니다. 성능에 민감한 애플리케이션에서는 `dataclass`를 우선하세요.

```python
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel

# The overall state of the graph (this is the public state shared across nodes)
class OverallState(BaseModel):
    a: str

def node(state: OverallState):
    return {"a": "goodbye"}

# Build the state graph
builder = StateGraph(OverallState)
builder.add_node(node)  # node_1 is the first node
builder.add_edge(START, "node")  # Start the graph with node_1
builder.add_edge("node", END)  # End the graph after node_1
graph = builder.compile()

# Test the graph with a valid input
graph.invoke({"a": "hello"})
```

**유효하지 않은** 입력으로 그래프를 호출합니다.

```python
try:
    graph.invoke({"a": 123})  # Should be a string
except Exception as e:
    print("An exception was raised because `a` is an integer rather than a string.")
    print(e)
```

```
An exception was raised because `a` is an integer rather than a string.
1 validation error for OverallState
a
  Input should be a valid string [type=string_type, input_value=123, input_type=int]
    For further information visit https://errors.pydantic.dev/2.9/v/string_type
```

Pydantic 모델 상태의 추가 기능은 다음과 같습니다.

??? note "직렬화 동작"

    Pydantic 모델을 상태 스키마로 사용할 때 직렬화는 특히 다음 경우에 중요합니다.

    * Pydantic 객체를 입력으로 전달할 때
    * 그래프에서 출력을 받을 때
    * 중첩된 Pydantic 모델을 다룰 때

    다음 예제는 이런 동작을 보여 줍니다.

    ```python
    from langgraph.graph import END, START, StateGraph
    from pydantic import BaseModel

    class NestedModel(BaseModel):
        value: str

    class ComplexState(BaseModel):
        text: str
        count: int
        nested: NestedModel

    def process_node(state: ComplexState):
        # Node receives a validated Pydantic object
        print(f"Input state type: {type(state)}")
        print(f"Nested type: {type(state.nested)}")
        # Return a dictionary update
        return {"text": state.text + " processed", "count": state.count + 1}

    # Build the graph
    builder = StateGraph(ComplexState)
    builder.add_node("process", process_node)
    builder.add_edge(START, "process")
    builder.add_edge("process", END)
    graph = builder.compile()

    # Create a Pydantic instance for input
    input_state = ComplexState(text="hello", count=0, nested=NestedModel(value="test"))
    print(f"Input object type: {type(input_state)}")

    # Invoke graph with a Pydantic instance
    result = graph.invoke(input_state)
    print(f"Output type: {type(result)}")
    print(f"Output content: {result}")

    # Convert back to Pydantic model if needed
    output_model = ComplexState(**result)
    print(f"Converted back to Pydantic: {type(output_model)}")
    ```

??? note "런타임 타입 변환"

    Pydantic은 특정 데이터 타입에 대해 런타임 타입 변환을 수행합니다. 도움이 될 수 있지만, 고려하지 않으면 예상하지 못한 값이 나올 수도 있습니다.

    ```python
    from langgraph.graph import END, START, StateGraph
    from pydantic import BaseModel

    class CoercionExample(BaseModel):
        # Pydantic will coerce string numbers to integers
        number: int
        # Pydantic will parse string booleans to bool
        flag: bool

    def inspect_node(state: CoercionExample):
        print(f"number: {state.number} (type: {type(state.number)})")
        print(f"flag: {state.flag} (type: {type(state.flag)})")
        return {}

    builder = StateGraph(CoercionExample)
    builder.add_node("inspect", inspect_node)
    builder.add_edge(START, "inspect")
    builder.add_edge("inspect", END)
    graph = builder.compile()

    # Demonstrate coercion with string inputs that will be converted
    result = graph.invoke({"number": "42", "flag": "true"})

    # This would fail with a validation error
    try:
        graph.invoke({"number": "not-a-number", "flag": "true"})
    except Exception as e:
        print(f"\nExpected validation error: {e}")
    ```

??? note "메시지 모델 다루기"

    상태 스키마에서 LangChain 메시지 타입을 다룰 때는 직렬화가 중요합니다. 메시지 객체가 네트워크로 전송될 때 제대로 직렬화되고 역직렬화되도록 (`BaseMessage`가 아니라) `AnyMessage`를 사용하세요.

    ```python
    from typing import List

    from langchain.messages import AIMessage, AnyMessage, HumanMessage
    from langgraph.graph import END, START, StateGraph
    from pydantic import BaseModel

    class ChatState(BaseModel):
        messages: List[AnyMessage]
        context: str

    def add_message(state: ChatState):
        return {"messages": state.messages + [AIMessage(content="Hello there!")]}

    builder = StateGraph(ChatState)
    builder.add_node("add_message", add_message)
    builder.add_edge(START, "add_message")
    builder.add_edge("add_message", END)
    graph = builder.compile()

    # Create input with a message
    initial_state = ChatState(
        messages=[HumanMessage(content="Hi")], context="Customer support chat"
    )

    result = graph.invoke(initial_state)
    print(f"Output: {result}")

    # Convert back to Pydantic model to see message types
    output_model = ChatState(**result)
    for i, msg in enumerate(output_model.messages):
        print(f"Message {i}: {type(msg).__name__} - {msg.content}")
    ```

## 함께 보기

* [Graph API 개요](graph-api.md#state)
* [그래프 상태에서 메시지 다루기](graph-api.md#working-with-messages-in-graph-state)
* [스트리밍](streaming.md)
* [Graph API 사용하기](use-graph-api.md)
