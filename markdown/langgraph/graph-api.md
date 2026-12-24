<!-- 원문: https://docs.langchain.com/oss/python/langgraph/graph-api | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# Graph API 개요

LangGraph가 에이전트 워크플로를 공유 상태, 노드, 에지로 이루어진 그래프로 모델링하는 방법을 알아봅니다.

Graph API는 에이전트 워크플로를 [상태](#state), [노드](#nodes), [에지](#edges)로 이루어진 그래프로 정의합니다. [`Send`](#send)와 [`Command`](#command)는 그래프가 작업을 실행하는 방식을 제어합니다. `Send`는 팬아웃을 위해 노드를 동적으로 호출하고, `Command`는 (인터럽트 뒤의 재개를 포함해) 다음 노드로 라우팅하면서 상태를 업데이트합니다. 명시적인 공유 상태와 눈에 보이는 제어 흐름이 필요할 때 Graph API를 사용하세요.

만들면서 단계별로 내릴 결정은 [Graph API 구축 체크리스트](use-graph-api.md)를, 차근차근 따라 하는 안내는 [Graph API로 사고하기](thinking-in-graph-api.md)를 참고하세요.

## 그래프

LangGraph는 에이전트 워크플로를 세 부분으로 이루어진 그래프로 모델링합니다.

1. [`State`](#state): 애플리케이션의 공유 스냅숏. 보통 타입이 지정된 스키마입니다.
2. [`Nodes`](#nodes): 상태를 읽고, 작업하고, 업데이트를 반환하는 함수.
3. [`Edges`](#edges): 다음 노드를 결정하는 고정 또는 조건부 전환.

노드와 에지를 조합해 순차 실행, 분기, 루프를 만듭니다. 노드와 에지는 일반 함수이며, LLM을 호출하거나 다른 코드를 실행할 수 있습니다.

요약하면 노드는 작업을 수행하고, 에지는 다음에 무엇을 실행할지 결정합니다.

### 슈퍼스텝

LangGraph는 Google의 [Pregel](https://research.google/pubs/pregel-a-system-for-large-scale-graph-processing/) 시스템 방식의 [메시지 전달](https://en.wikipedia.org/wiki/Message_passing)로 그래프를 실행합니다. 실행은 개별 **슈퍼스텝** 단위로 진행됩니다.

- 병렬로 실행되는 노드는 하나의 슈퍼스텝을 공유합니다.
- 순차적으로 실행되는 노드는 별도의 슈퍼스텝을 사용합니다.
- 노드는 들어오는 에지로 입력을 받으면 활성화됩니다.
- 슈퍼스텝이 끝나면 대기 중인 메시지가 없는 노드는 비활성화됩니다.
- 모든 노드가 비활성이고 전송 중인 메시지가 없으면 실행이 끝납니다.

### StateGraph

[`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)는 주요 그래프 빌더입니다. 상태 스키마를 매개변수로 지정합니다.

### 그래프 컴파일하기

[상태](#state)를 정의하고, [노드](#nodes)와 [에지](#edges)를 추가한 다음 컴파일해 그래프를 만듭니다. 컴파일은 그래프 구조를 검사하며, [체크포인터](persistence.md)와 중단점 같은 런타임 옵션을 붙이는 곳이기도 합니다.

컴파일은 그래프에 `START`에서 시작하는 진입점이 있는지, 모든 에지의 시작과 끝이 존재하는 노드인지 검사합니다. 어떤 에지도 도달하지 않는 노드는 표시하지 않습니다. 노드는 런타임에 [`Send`](#send)로도 호출될 수 있기 때문입니다. 그런 노드는 경고 없이 컴파일되며, 무언가가 그 노드로 보낼 때만 실행됩니다.

그래프를 호출하거나 스트리밍하기 전에 반드시 컴파일해야 합니다. 다음은 처음부터 끝까지의 가장 작은 예제입니다.

```python
from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    text: str

def node_a(state: State):
    return {"text": state["text"] + "a"}

graph = (
    StateGraph(State)
    .add_node("node_a", node_a)
    .add_edge(START, "node_a")
    .add_edge("node_a", END)
    .compile()
)

graph.invoke({"text": ""})
# {'text': 'a'}
```

## 상태

상태(State)는 노드가 읽고 업데이트하는 공유 데이터입니다. LangGraph는 이 데이터를 **채널**에 저장합니다. 채널은 상태 스키마의 이름 붙은 슬롯(상태 객체의 키)입니다. 각 채널은 값을 보관하고 업데이트가 병합되는 방식을 정의합니다. 대부분의 채널은 마지막 쓰기 우선 방식을 사용합니다. [리듀서](#reducers)가 있는 채널은 리스트에 추가하는 것처럼 값을 결합합니다.

상태는 두 부분으로 이루어집니다.

- 그래프의 채널을 선언하는 [스키마](#schema)
- 각 채널에 업데이트가 병합되는 방식을 제어하는 선택적 [리듀서](#reducers)

노드는 부분 업데이트를 반환합니다. LangGraph는 각 채널의 리듀서를 통해 그 업데이트를 적용합니다.

상태는 [`TypedDict`](https://docs.python.org/3/library/typing.html#typing.TypedDict), (기본값이 필요하면) [`dataclass`](https://docs.python.org/3/library/dataclasses.html), 검증이 필요하면 Pydantic [`BaseModel`](graph-api-state.md#use-pydantic-models-for-graph-state)로 정의합니다. 성능을 위해서는 `TypedDict`나 `dataclass`를 우선하세요.

!!! info

    [`create_agent`](https://docs.langchain.com/oss/python/langchain/agents)의 상태 스키마는 `TypedDict`여야 합니다. Pydantic 모델은 지원하지 않습니다.

### 스키마

기본적으로 그래프의 입력 스키마와 출력 스키마는 전체 상태와 같습니다. 일부 키가 내부 전용이면 범위를 좁힐 수 있습니다. [입력 및 출력 스키마 정의하기](graph-api-state.md#define-input-and-output-schemas)를 참고하세요.

#### 여러 스키마

대부분의 그래프는 하나의 상태 스키마를 공유합니다. 다음 중 하나가 필요할 때 여러 스키마를 사용하세요.

- 내부 노드들이 공유하지만 그래프의 입력이나 출력에는 포함되지 않는 비공개 채널
- 전체 내부 상태의 부분 집합인 명시적 입력 및 출력 스키마

노드는 선언된 입력 스키마 바깥의 채널을 포함해 그래프 상태의 모든 채널에 쓸 수 있습니다. 해당 스키마가 정의되어 있으면 노드가 비공개 채널을 도입할 수도 있습니다. 입력 및 출력 스키마는 `invoke`가 받고 반환하는 것을 제한합니다. 기본적으로 [스트리밍](streaming.md)에서 채널을 숨기지는 않습니다. [비공개 채널과 스트리밍](graph-api-state.md#private-channels-and-streaming)을 참고하세요.

예제는 [입력 및 출력 스키마 정의하기](graph-api-state.md#define-input-and-output-schemas)와 [노드 사이에 비공개 상태 전달하기](graph-api-state.md#pass-private-state-between-nodes)를 참고하세요.

### 리듀서

리듀서(reducer)는 노드의 업데이트가 상태에 병합되는 방식을 제어합니다. 키마다 자체 리듀서가 있습니다. 리듀서가 없으면 업데이트가 이전 값을 덮어씁니다.

#### 리듀서 인수

리듀서는 이항 함수입니다.

- **왼쪽**: 상태에 있는 해당 키의 현재 값
- **오른쪽**: 노드가 해당 키에 대해 반환한 업데이트

```python
new_value = reducer(left=current_state[key], right=node_update[key])
```

리듀서를 정의하고 `Annotated`로 상태 키에 연결합니다.

```python
from typing import Annotated

from typing_extensions import TypedDict

def append_strings(left: list[str], right: list[str]) -> list[str]:
    """Combine the existing state value (left) with a node update (right)."""
    return left + right

class State(TypedDict):
    tags: Annotated[list[str], append_strings]
```

왼쪽 값과 오른쪽 값으로 리듀서를 호출하면 값이 어떻게 결합되는지 볼 수 있습니다.

```python
append_strings(left=["draft"], right=["review"])  # returns ["draft", "review"]
```

#### 기본 리듀서

기본 리듀서는 왼쪽 값을 오른쪽 값으로 대체합니다. 노드는 전체 상태가 아니라 부분 업데이트를 반환합니다.

예를 들어 `{"foo": 1, "bar": ["hi"]}`에서 시작한다고 합시다. `{"foo": 2}` 업데이트는 `{"foo": 2, "bar": ["hi"]}`가 됩니다. 이후의 `{"bar": ["bye"]}`는 `{"foo": 2, "bar": ["bye"]}`가 됩니다.

#### 사용자 지정 리듀서

리스트에 추가하는 것처럼 값을 결합하려면 사용자 지정 리듀서를 사용합니다.

```python
import operator
from typing import Annotated

from typing_extensions import TypedDict

class State(TypedDict):
    foo: int
    bar: Annotated[list[str], operator.add]
```

여기서 `foo`는 덮어쓰고, `bar`는 `operator.add`로 추가합니다. `{"foo": 1, "bar": ["hi"]}`에서 `{"bar": ["bye"]}` 업데이트는 `{"foo": 1, "bar": ["hi", "bye"]}`가 됩니다.

#### Overwrite

병합 리듀서를 우회해 값을 대체하려면(비우는 것 포함) [`Overwrite`](https://reference.langchain.com/python/langgraph/types/)를 사용합니다. [Overwrite로 리듀서 우회하기](graph-api-state.md#bypass-reducers-with-overwrite)를 참고하세요.

#### 리듀서 필드 초기화하기

병합 리듀서에서는 빈 값을 반환해도 이전 데이터가 유지됩니다. 시도 사이에 비워야 하는 오류 버퍼나 재시도 카운터에서 중요합니다. [리듀서 필드 초기화하기](graph-api-state.md#resetting-a-reducer-field)와 [Overwrite로 리듀서 우회하기](graph-api-state.md#bypass-reducers-with-overwrite)를 참고하세요.

### 그래프 상태에서 메시지 다루기

#### 메시지를 사용하는 이유

채팅 모델은 메시지 목록을 입력으로 받습니다. LangChain의 [채팅 모델 인터페이스](https://docs.langchain.com/oss/python/langchain/models)는 [`HumanMessage`](https://reference.langchain.com/python/langchain-core/messages/human/HumanMessage)와 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 같은 메시지 객체를 받습니다. [메시지 개념 안내서](https://docs.langchain.com/oss/python/langchain/messages)를 참고하세요.

#### 그래프에서 메시지 사용하기

대화 이력을 상태에 메시지 리스트로 저장하고, 새 메시지는 추가하고 기존 메시지는 ID로 업데이트하는 리듀서를 사용합니다.

`messages` 키에 [`add_messages`](https://reference.langchain.com/python/langgraph/graph/message/add_messages)를 사용하세요. 단순한 `operator.add`는 추가만 하므로 휴먼 인 더 루프 수정 중에 기존 메시지를 제자리에서 업데이트할 수 없습니다.

```python
from typing import Annotated

from langchain.messages import AnyMessage
from langgraph.graph.message import add_messages
from typing_extensions import TypedDict

class GraphState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
```

#### 직렬화

메시지 리듀서는 흔한 전송 형식을 LangChain 메시지 객체로 역직렬화하는 일도 합니다.

```python
# Supported
{"messages": [HumanMessage(content="message")]}

# Also supported
{"messages": [{"type": "human", "content": "message"}]}
```

`state["messages"][-1].content`처럼 점 표기법으로 어트리뷰트에 접근합니다. [LangChain 직렬화](https://docs.langchain.com/oss/python/langchain/messages#serialization)를 참고하세요.

#### MessagesState

`MessagesState`는 [`add_messages`](https://reference.langchain.com/python/langgraph/graph/message/add_messages)를 사용하는 `messages` 키 하나로 이루어진 미리 만들어진 상태입니다. 필드를 추가하려면 서브클래스를 만듭니다.

```python
from langgraph.graph import MessagesState

class State(MessagesState):
    documents: list[str]
```

## 노드

노드(Node)는 그래프의 한 단계를 구현하는 동기 또는 비동기 함수입니다.

노드는 다음을 받을 수 있습니다.

1. `state`: 그래프 [상태](#state)
2. `config`: `thread_id`와 `tags` 같은 값이 있는 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)
3. `runtime`: [런타임 컨텍스트](#runtime-context), `store`, `stream_writer`, `execution_info`와 관련 도우미가 있는 `Runtime` 객체

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)로 노드를 추가합니다.

```python
from dataclasses import dataclass

from langgraph.graph import StateGraph
from langgraph.runtime import Runtime
from typing_extensions import TypedDict

class State(TypedDict):
    input: str
    results: str

@dataclass
class Context:
    user_id: str

builder = StateGraph(State)

def plain_node(state: State):
    return state

def node_with_runtime(state: State, runtime: Runtime[Context]):
    return {"results": f"Hello, {state['input']}!"}

builder.add_node("plain_node", plain_node)
builder.add_node("node_with_runtime", node_with_runtime)
```

내부적으로 LangGraph는 함수를 [`RunnableLambda`](https://reference.langchain.com/python/langchain-core/runnables/base/RunnableLambda)로 감싸 배치, 비동기 지원, [추적](https://docs.langchain.com/langsmith/observability) 기능을 부여합니다.

노드 이름을 생략하면 LangGraph는 함수 이름을 사용합니다.

```python
builder.add_node(my_node)
# Reference the node as "my_node" in edges
```

### 재실행과 멱등성

[체크포인터](persistence.md)가 있으면 LangGraph는 노드 함수 중간이 아니라 [슈퍼스텝](#super-steps) 경계에서 체크포인트를 저장합니다. [인터럽트](interrupts.md)나 [재시도](fault-tolerance.md#retries) 뒤에는 해당 노드가 함수의 처음부터 다시 실행됩니다. 일시 정지 전의 부수 효과도 다시 실행됩니다.

다시 실행해도 안전하도록 노드 로직을 설계하세요. 멱등성 키, 업서트, 쓰기 전 읽기 확인을 우선하세요. 영속 키와 재시도 중의 외부 부수 효과는 [재시도 경계와 멱등성](fault-tolerance.md#retry-boundaries-and-idempotency)을 참고하세요. `interrupt()` 주변의 효과는 [`interrupt` 앞에서 호출하는 부수 효과는 멱등해야 합니다](interrupts.md#side-effects-called-before-interrupt-must-be-idempotent)를 참고하세요.

기존 스레드의 재개를 깨뜨리지 않고 노드와 에지를 추가하거나 제거할 수 있습니다. 재개된 실행은 저장된 상태와 지금 컴파일한 그래프를 사용합니다.

노드가 [태스크](functional-api.md#task)나 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 재개할 때 더 엄격한 [결정성](functional-api.md#determinism) 규칙이 적용됩니다. 완료된 태스크 결과는 체크포인터에서 복원됩니다. 재개 지점 앞의 태스크나 인터럽트 순서를 바꾸면 캐시된 값이 잘못 대응될 수 있습니다. [멱등성](functional-api.md#idempotency)을 참고하세요.

### 작업 단위 선택하기

[노드](#nodes)는 체크포인트와 재시도의 경계입니다. 그래프가 다른 경로를 택할 수 있는 곳이기도 합니다. 파싱, 조회, 고정된 도구 체인 같은 결정적 작업은 그런 경계가 필요하지 않다면 자체 노드가 필요 없습니다.

그 단계가 다음에 일어날 일을 결정하는지, 아니면 이미 결정된 것을 실행하는지 물어보세요. 그런 다음 필요한 복구 동작에 맞는 기본 요소를 고르세요.

| 기본 요소 | 자체 체크포인트 | 재개 또는 재시도 시 | 선택 기준 |
| --- | --- | --- | --- |
| 노드 안의 일반 함수 | 없음. 노드의 [슈퍼스텝](#super-steps) 안에서 실행됩니다. | 노드가 다시 실행될 때마다 다시 실행됩니다. | 단계 뒤에 라우팅 분기가 없고, 노드의 나머지와 함께 반복해도 괜찮을 때. |
| [태스크](functional-api.md#task) | 새 그래프 체크포인트는 없음. 결과는 실행 중인 엔트리포인트나 부모 체크포인트와 함께 저장됩니다. | 감싸는 엔트리포인트나 노드가 처음부터 재생됩니다. 완료된 태스크는 저장된 결과를 반환합니다. | 단계에 부수 효과가 있거나 비용이 커서 재개할 때 반복하면 안 될 때. |
| [서브그래프](use-subgraphs.md) | 상태 저장 모드에서는 있음. 노드가 부모 스레드의 네임스페이스 아래에 체크포인트를 저장합니다. 서브그래프 체크포인트가 필요 없으면 `checkpointer=False`로 컴파일합니다. | 상태 저장 모드에서는 중단되거나 실패한 노드에서 서브그래프 안에서 재개합니다. | 자체 라우팅이나 상태 스키마가 있거나, 둘 이상의 부모 그래프가 재사용할 때. |
| 그래프 노드 | 있음. 실행되는 [슈퍼스텝](#super-steps) 뒤에 체크포인트가 저장됩니다. | 그 노드에서 재개합니다. 앞의 노드는 다시 실행되지 않습니다. | 단계 뒤에 라우팅 분기가 있을 수 있거나, 인터럽트, 재개, [타임 트래블](use-time-travel.md) 경계가 필요할 때. |

재시도 중의 부수 효과는 [재시도 경계와 멱등성](fault-tolerance.md#retry-boundaries-and-idempotency)을, 태스크의 재시도와 타임아웃은 [내결함성](fault-tolerance.md)을 참고하세요.

### 노드에서 태스크 사용하기

한 노드가 독립적으로 체크포인트에 저장되어야 하는 여러 작업을 실행한다면, 작업을 여러 노드로 나누는 대신 각 작업을 [태스크](functional-api.md#task)로 감싸세요. 체크포인터가 있으면 완료된 태스크 결과가 저장되므로, 재개된 스레드는 노드 안에서 끝난 작업을 건너뛸 수 있습니다. 패턴과 예제는 [태스크](functional-api.md#task)와 [흔한 함정](functional-api.md#common-pitfalls)을 참고하세요.

### `START` 노드

[`START`](https://reference.langchain.com/python/langgraph/constants/START)는 사용자 입력을 그래프에 전달하는 가상 진입점입니다. 어떤 노드가 먼저 실행될지 표시하는 데 사용합니다.

```python
from langgraph.graph import START

graph.add_edge(START, "node_a")
```

### `END` 노드

`END`는 종료 에지를 나타냅니다. 경로가 멈춰야 할 때 사용합니다.

```python
from langgraph.graph import END

graph.add_edge("node_a", END)
```

### 노드 캐싱

LangGraph는 입력을 기준으로 노드(와 태스크) 결과를 캐싱할 수 있습니다. 그래프를 컴파일할 때 캐시를 전달하고 노드에 [`CachePolicy`](https://reference.langchain.com/python/langgraph/types/CachePolicy)를 연결합니다.

옵션, 처음부터 끝까지의 예제, 그래프 전체 기본값은 [노드 캐싱 추가하기](graph-api-nodes.md#add-node-caching)를 참고하세요.

## 에지

에지(Edge)는 제어가 다음에 어디로 갈지 결정합니다.

- **일반 에지**: 항상 한 노드에서 다음 노드로 이동합니다
- **조건부 에지**: 함수를 호출해 다음 노드를 결정합니다
- **진입점**: 사용자 입력 뒤의 첫 번째 노드(`START` → 노드)
- **조건부 진입점**: `START`에서 함수로 라우팅합니다

노드에는 나가는 에지가 여러 개 있을 수 있습니다. 그 에지들의 목적지는 다음 슈퍼스텝에서 병렬로 실행됩니다.

!!! warning

    각 노드에는 정적 에지와 동적 라우팅([조건부 에지](#conditional-edges) / [`Command`](https://reference.langchain.com/python/langgraph/types/Command)) 중 하나만 사용하고 함께 쓰지 마세요. 섞어 쓰면 두 경로가 모두 실행될 수 있습니다.

### 일반 에지

노드 A에서 노드 B로 항상 이동하려면 [`add_edge`](https://reference.langchain.com/python/langgraph/pregel/_draw/add_edge)를 사용합니다.

```python
graph.add_edge("node_a", "node_b")
```

### 조건부 에지

하나 이상의 노드로 선택적으로 라우팅하거나 종료하려면 [`add_conditional_edges`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_conditional_edges)를 사용합니다. 출발 노드와, 그 노드가 실행된 뒤 호출할 라우팅 함수를 전달합니다.

```python
graph.add_conditional_edges("node_a", routing_function)
# Or with an explicit map:
graph.add_conditional_edges(
    "node_a",
    routing_function,
    {"path_a": "node_b", "path_b": "node_c"},
)
```

라우팅 함수는 현재 그래프 상태를 받습니다. 기본적으로 반환값은 다음 노드의 이름(또는 이름의 리스트)입니다. 그 노드들은 다음 슈퍼스텝에서 병렬로 실행됩니다. 함수의 출력을 노드 이름에 매핑하는 딕셔너리를 전달할 수도 있습니다.

라우팅 함수는 노드 이름, `END`, 이름의 리스트(팬아웃), 맵리듀스를 위한 [`Send`](https://reference.langchain.com/python/langgraph/types/Send) 객체를 반환할 수 있습니다. [순차 실행, 분기, 루프 만들기](graph-api-control-flow.md)를 참고하세요.

!!! tip

    하나의 함수에서 상태 업데이트와 라우팅을 결합하려면 조건부 에지 대신 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 사용하세요.

### 진입점

진입점은 그래프가 시작될 때 실행되는 첫 번째 노드(또는 노드들)입니다. 가상 [`START`](https://reference.langchain.com/python/langgraph/constants/START) 노드에서 처음 실행할 노드로 에지를 추가합니다.

```python
graph.add_edge(START, "node_a")
```

### 조건부 진입점

조건부 진입점을 사용하면 사용자 지정 로직에 따라 서로 다른 노드에서 시작할 수 있습니다. [`START`](https://reference.langchain.com/python/langgraph/constants/START)에서 [`add_conditional_edges`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_conditional_edges)를 사용합니다.

```python
graph.add_conditional_edges(START, routing_function)
```

선택적으로 라우팅 함수의 출력을 다음 노드의 이름에 매핑하는 딕셔너리를 제공할 수 있습니다.

## `Send`

각기 다른 입력으로 항목마다 한 번씩 같은 노드를 실행해야 하고 항목 수를 런타임에만 알 수 있을 때 [`Send`](https://reference.langchain.com/python/langgraph/types/Send)를 사용합니다. 이런 형태를 흔히 맵리듀스 또는 오케스트레이터-워커라고 합니다. 한 노드가 목록을 만들고, 워커들이 각 항목을 병렬로 처리한 다음, 이후 노드가 결합된 결과를 읽습니다.

일반 에지로는 이렇게 할 수 없습니다. 일반 에지는 다음에 실행할 노드를 고르지만, 선택된 모든 노드는 여전히 공유 그래프 상태를 받으며, 토폴로지는 그래프를 구성할 때 고정됩니다.

조건부 에지에서 하나 이상의 `Send` 객체를 반환합니다. 각 `Send`는 대상 노드의 이름을 지정하고 그 호출의 입력으로 사용자 지정 인수를 전달합니다. LangGraph는 이 호출들을 병렬로 실행합니다. 워커들이 공유 상태 키에 쓰면 [리듀서](#reducers)가 리스트를 이어 붙이는 등의 방식으로 업데이트를 병합합니다.

`Send`의 첫 번째 인수는 대상 노드 이름입니다. 두 번째는 그 호출의 상태(또는 부분 상태)입니다.

```python
from langgraph.types import Send

def continue_to_jokes(state: OverallState):
    return [Send("generate_joke", {"subject": s}) for s in state["subjects"]]

graph.add_conditional_edges("node_a", continue_to_jokes)
```

전체 맵리듀스 예제는 [맵리듀스에 Send 사용하기](graph-api-send-command.md#use-send-for-map-reduce)를 참고하세요.

## `Command`

한 단계에서 상태 업데이트와 다음 실행 대상 선택을 모두 해야 할 때 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 사용합니다. 보통 이 두 가지 일은 분리되어 있습니다. 노드는 상태 업데이트를 반환하고, [에지](#edges)(또는 [조건부 에지](#conditional-edges))가 다음 노드를 결정합니다. 다음 이동이 같은 함수에서 방금 수행한 작업에 달려 있으면 노드에서 `Command`를 반환하세요.

`Command`는 일반 반환과 에지로 처리할 수 없는 두 가지 경우도 다룹니다. [인터럽트](interrupts.md) 뒤에 실행을 재개하는 경우와, [도구](#return-from-tools) 안에서 업데이트하거나 라우팅하는 경우입니다.

라우팅만 필요하면 조건부 에지를 우선하세요. 업데이트와 라우팅이 함께 필요하거나 위의 인터럽트 / 도구 사례에 해당할 때 `Command`를 사용하세요.

`Command`는 다음을 받습니다.

- **`update`**: 상태 업데이트(일반 노드 반환과 같음)
- **`goto`**: 다음 노드(조건부 에지와 같음)
- **`graph`**: [서브그래프](use-subgraphs.md)에서 이동할 때의 부모 그래프 대상
- **`resume`**: [인터럽트](interrupts.md) 뒤에 재개하는 데 사용하는 값

`Command`는 세 곳에서 사용합니다.

- **[노드에서 반환](#return-from-nodes)**: `update`, `goto`, `graph`
- **[`invoke` 또는 `stream`의 입력](#input-to-invoke-or-stream)**: 인터럽트 뒤의 `resume`
- **[도구에서 반환](#return-from-tools)**: 도구 안에서의 업데이트와 라우팅

### 노드에서 반환하기

#### `update`와 `goto`

상태 업데이트와 라우팅을 한 단계로 수행하려면 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환합니다.

```python
def my_node(state: CommandState) -> Command[Literal["my_other_node"]]:
    return Command(
        update={"foo": "bar"},
        goto="my_other_node",
    )
```

`Command[Literal["my_other_node"]]`처럼 반환 타입에 허용되는 목적지를 어노테이션으로 표시합니다. 이는 LangGraph에 어떤 에지를 렌더링할지 알려 줍니다.

업데이트와 라우팅이 모두 필요할 때 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 사용하세요. 라우팅만 필요하면 [조건부 에지](#conditional-edges)를 우선하세요.

!!! warning

    `Command`는 동적 에지를 추가합니다. 같은 노드의 정적 에지는 여전히 실행됩니다. 한 노드에서 `Command` 라우팅과 `add_edge`를 섞지 마세요.

[Command로 제어 흐름과 상태 업데이트 결합하기](graph-api-send-command.md#combine-control-flow-and-state-updates-with-command)를 참고하세요.

#### `graph`

[서브그래프](use-subgraphs.md) 노드에서 `Command.PARENT`를 사용해 부모 그래프의 노드로 이동합니다.

```python
def my_node(state: CommandState) -> Command[Literal["other_subgraph"]]:
    return Command(
        update={"foo": "bar"},
        goto="other_subgraph",  # where `other_subgraph` is a node in the parent graph
        graph=Command.PARENT,
    )
```

서브그래프도 사용하는 부모 키를 업데이트할 때는 부모에서 그 키의 [리듀서](#reducers)를 정의하세요. [부모 그래프의 노드로 이동하기](graph-api-send-command.md#navigate-to-a-node-in-a-parent-graph)를 참고하세요.

### `invoke` 또는 `stream`의 입력

!!! warning

    `Command(resume=...)`는 `invoke()` / `stream()`의 입력으로 쓰도록 만든 유일한 `Command` 패턴입니다(재개하면서 선택적으로 `update=...`를 함께 쓸 수 있음). 대화를 이어 가려고 `Command(update=...)`만 전달하지 마세요. 입력으로 쓴 모든 `Command`는 `START`가 아니라 최신 체크포인트에서 재개하므로, 끝난 스레드가 멈춘 것처럼 보일 수 있습니다. 새 턴을 시작하려면 일반 딕셔너리를 전달하세요.

    ```python hl_lines="2 3 4 7 8 9"
    # Wrong: resumes from the latest checkpoint
    graph.invoke(Command(update={
        "messages": [{"role": "user", "content": "follow up"}]
    }), config)

    # Correct: plain dict restarts from START
    graph.invoke({
        "messages": [{"role": "user", "content": "follow up"}]
    }, config)
    ```

#### `resume`

[인터럽트](interrupts.md) 뒤에는 `Command(resume=...)`를 사용합니다. 그 값이 일시 정지된 `interrupt()` 호출의 반환값이 됩니다.

```python
graph.invoke(Command(resume="yes"), config)
```

전체 패턴은 [인터럽트](interrupts.md)를 참고하세요.

### 도구에서 반환하기

도구에서 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환하면 도구가 끝난 뒤 상태를 업데이트하고 라우팅할 수 있습니다. 도구의 `goto`는 동적 에지를 추가합니다. 호출한 노드의 정적 에지는 여전히 실행되므로 둘을 섞지 마세요.

[도구 안에서 사용하기](graph-api-send-command.md#use-inside-tools)를 참고하세요.

## 그래프 마이그레이션

[체크포인터](persistence.md)가 이미 스레드 상태를 저장하고 있어도 그래프의 노드, 에지, 상태 스키마를 변경할 수 있습니다. 무엇이 안전한지는 스레드가 완료되었는지 일시 정지 중인지에 따라 다릅니다.

**토폴로지(노드와 에지)**

- 완료된 스레드(중단되지 않음): 노드와 에지를 자유롭게 추가, 제거, 이름 변경할 수 있습니다.
- 중단된 스레드: 에지를 변경하고 노드를 추가할 수 있습니다. 스레드가 곧 들어갈 노드의 이름을 바꾸거나 제거하지 마세요. 재개할 때 LangGraph는 이름으로 그 노드를 찾으며, 이름이 없으면 실행이 실패합니다.

**상태 스키마**

- 키 추가나 제거는 하위 및 상위 호환됩니다.
- 키 이름을 바꾸면 기존 스레드에 저장된 그 키의 값이 사라집니다.
- 기존 키의 호환되지 않는 타입 변경(예: 타입을 좁히거나 이전 체크포인트에 없는 필드를 필수로 만드는 것)은 오래된 스레드 상태를 깨뜨릴 수 있습니다.

스키마 호환성을 유지하는 로직 변경(예: 새 도구 집합)은 [비즈니스 호환성](backward-compatibility.md#business-compatibility)을 참고하세요.

## 런타임 컨텍스트

런타임 컨텍스트는 의존성을 그래프 상태에 넣지 않고 노드에 전달합니다(예: 모델 이름이나 데이터베이스 핸들).

```python
from dataclasses import dataclass

from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from typing_extensions import TypedDict

class State(TypedDict):
    input: str
    output: str

@dataclass
class ContextSchema:
    llm_provider: str = "openai"

def get_llm(provider: str) -> str:
    return provider

def node_a(state: State, runtime: Runtime[ContextSchema]):
    llm = get_llm(runtime.context.llm_provider)
    return {"output": llm}

graph = (
    StateGraph(State, context_schema=ContextSchema)
    .add_node("node_a", node_a)
    .add_edge(START, "node_a")
    .add_edge("node_a", END)
    .compile()
)
graph.invoke({"input": "hi"}, context={"llm_provider": "anthropic"})
```

[런타임 설정 추가하기](graph-api-nodes.md#add-runtime-configuration)를 참고하세요.

### 재귀 한도

재귀 한도는 한 번의 실행에서 수행할 수 있는 [슈퍼스텝](#super-steps) 수를 제한합니다. 한도를 초과하면 LangGraph는 `GraphRecursionError`를 발생시킵니다.

버전 1.1.4부터 기본값은 10,007 슈퍼스텝입니다. 1.0.6부터 1.1.3까지의 기본값은 10,000 단계입니다. `LANGGRAPH_DEFAULT_RECURSION_LIMIT` 환경 변수로 재정의하거나, `recursion_limit`를 (`configurable` 아래가 아니라) 최상위 설정 키로 전달하세요.

레시피(오류 잡기, `langgraph_step` 읽기, Python의 `RemainingSteps`)는 [재귀 한도 적용하기](graph-api-control-flow.md#impose-a-recursion-limit)와 [재귀 카운터 접근과 처리](graph-api-control-flow.md#access-and-handle-the-recursion-counter)를 참고하세요.

## 더 알아보기

- [Graph API로 사고하기](thinking-in-graph-api.md)
- [LangGraph 빠른 시작](quickstart.md)
- [Graph API 구축 체크리스트](use-graph-api.md)
- [상태 정의와 업데이트](graph-api-state.md)
- [순차 실행, 분기, 루프 만들기](graph-api-control-flow.md)
- [Send와 Command 사용하기](graph-api-send-command.md)
- [노드 설정](graph-api-nodes.md)
- [그래프 시각화하기](graph-api-visualize.md)
