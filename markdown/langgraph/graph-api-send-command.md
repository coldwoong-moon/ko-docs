<!-- 원문: https://docs.langchain.com/oss/python/langgraph/graph-api-send-command | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# Send와 Command 사용하기

LangGraph에서 Send로 맵리듀스 워크플로를 만들고, Command로 상태 업데이트와 라우팅을 결합합니다.

[`Send`](https://reference.langchain.com/python/langgraph/types/Send)는 항목 수를 런타임에만 알 수 있을 때(맵리듀스) 항목마다 사용자 지정 입력으로 같은 노드를 한 번씩 실행합니다. [`Command`](https://reference.langchain.com/python/langgraph/types/Command)는 한 번의 반환으로 상태를 업데이트하고 다음 노드를 선택합니다. 일반적인 순차 실행, 분기, 루프는 [제어 흐름](graph-api-control-flow.md)을 참고하세요. 개념은 Graph API 개요의 [Send](graph-api.md#send)와 [Command](graph-api.md#command)를 참고하세요.

## 맵리듀스에 Send 사용하기

[조건부 에지](graph-api.md#conditional-edges)에서 하나 이상의 `Send` 객체를 반환합니다. 각 `Send`는 대상 노드의 이름을 지정하고 그 호출의 입력을 전달합니다. LangGraph는 이 호출들을 병렬로 실행합니다. 워커들이 같은 상태 키에 쓴다면 업데이트가 병합되도록 [리듀서](graph-api.md#reducers)를 사용하세요(예: 리스트 이어 붙이기).

아래 워커는 전체 그래프 상태를 받지 않습니다. `Send`가 그 실행의 입력으로 `{ "subject": ... }`를 전달하므로, 전체 상태에는 `subject`가 없어도 워커 스키마에는 `subject`가 있습니다.

```python
import operator
from typing_extensions import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.types import Send

class OverallState(TypedDict):
    topic: str
    subjects: list[str]
    jokes: Annotated[list[str], operator.add]
    best_selected_joke: str

class JokeState(TypedDict):
    subject: str

def generate_topics(state: OverallState):
    return {"subjects": ["lions", "elephants", "penguins"]}

def generate_joke(state: JokeState):
    joke_map = {
        "lions": "Why don't lions like fast food? Because they can't catch it!",
        "elephants": "Why don't elephants use computers? They're afraid of the mouse!",
        "penguins": "Why don't penguins like talking to strangers at parties? Because they find it hard to break the ice.",
    }
    return {"jokes": [joke_map[state["subject"]]]}

def continue_to_jokes(state: OverallState):
    return [Send("generate_joke", {"subject": s}) for s in state["subjects"]]

def best_joke(state: OverallState):
    return {"best_selected_joke": "penguins"}

builder = StateGraph(OverallState)
builder.add_node("generate_topics", generate_topics)
builder.add_node("generate_joke", generate_joke)
builder.add_node("best_joke", best_joke)
builder.add_edge(START, "generate_topics")
builder.add_conditional_edges("generate_topics", continue_to_jokes, ["generate_joke"])
builder.add_edge("generate_joke", "best_joke")
builder.add_edge("best_joke", END)
graph = builder.compile()
```

```python
from IPython.display import Image, display

display(Image(graph.get_graph().draw_mermaid_png()))
```

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> topics[generate_topics]
    topics -.-> joke1[generate_joke]
    topics -.-> joke2[generate_joke]
    topics -.-> joke3[generate_joke]
    joke1 --> best[best_joke]
    joke2 --> best
    joke3 --> best
    best --> endNode([END])

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class topics,joke1,joke2,joke3,best process
    class startNode,endNode terminal
```

점선 에지는 `Send` 팬아웃입니다. 주제마다 `generate_joke`가 한 번씩 호출됩니다.

노드 업데이트를 스트리밍합니다(이 예제에는 채팅 모델이 없으므로 순회할 메시지 토큰이 없습니다).

```python
for chunk in graph.stream({"topic": "animals"}, stream_mode="updates"):
    print(chunk)
```

```
{'generate_topics': {'subjects': ['lions', 'elephants', 'penguins']}}
{'generate_joke': {'jokes': ["Why don't lions like fast food? Because they can't catch it!"]}}
{'generate_joke': {'jokes': ["Why don't elephants use computers? They're afraid of the mouse!"]}}
{'generate_joke': {'jokes': ["Why don't penguins like talking to strangers at parties? Because they find it hard to break the ice."]}}
{'best_joke': {'best_selected_joke': 'penguins'}}
```

## Command로 제어 흐름과 상태 업데이트 결합하기

한 단계에서 상태 업데이트와 다음 실행 대상 선택을 모두 해야 할 때 노드에서 [Command](https://reference.langchain.com/python/langgraph/types/Command)를 반환합니다. 라우팅만 필요하면 [조건부 에지](graph-api.md#conditional-edges)를 우선하세요.

`Command` 반환의 형태는 다음과 같습니다(전체 그래프는 아래 참고).

```python
def my_node(state: State) -> Command[Literal["my_other_node"]]:
    return Command(
        # state update
        update={"foo": "bar"},
        # control flow
        goto="my_other_node",
    )
```

처음부터 끝까지의 예제는 세 노드를 사용합니다. A를 거쳐 B 또는 C로 갑니다. 노드 A가 상태를 업데이트하고 `Command`로 다음 노드를 고르므로, 그래프에는 A, B, C 사이의 조건부 에지가 없습니다.

```python
import random
from typing_extensions import Literal, TypedDict

from langgraph.graph import START, StateGraph
from langgraph.types import Command

class State(TypedDict):
    foo: str

def node_a(state: State) -> Command[Literal["node_b", "node_c"]]:
    print("Called A")
    value = random.choice(["b", "c"])
    goto = "node_b" if value == "b" else "node_c"

    return Command(
        update={"foo": value},
        goto=goto,
    )

def node_b(state: State):
    print("Called B")
    return {"foo": state["foo"] + "b"}

def node_c(state: State):
    print("Called C")
    return {"foo": state["foo"] + "c"}
```

[`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)를 구성합니다. 제어 흐름이 `node_a` 안에 있으므로 A, B, C 사이에 [조건부 에지](graph-api.md#conditional-edges)가 없습니다.

```python
builder = StateGraph(State)
builder.add_edge(START, "node_a")
builder.add_node(node_a)
builder.add_node(node_b)
builder.add_node(node_c)
# No edges between nodes A, B, and C

graph = builder.compile()
```

!!! warning

    `Command[Literal["node_b", "node_c"]]`처럼 반환 타입을 가능한 목적지와 함께 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)로 어노테이션하세요. 이 선언은 그래프 렌더링에 필요하며, `node_a`가 `node_b`와 `node_c`로 이동할 수 있음을 LangGraph에 알려 줍니다.

```python
from IPython.display import Image, display

display(Image(graph.get_graph().draw_mermaid_png()))
```

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> a[node_a]
    a -.-> b[node_b]
    a -.-> c[node_c]
    b --> endNode([END])
    c --> endNode

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class a,b,c process
    class startNode,endNode terminal
```

점선 에지는 `node_a`에서 나가는 `Command` 경로입니다. 반복해서 호출하면 노드 A의 무작위 선택에 따라 서로 다른 경로(A → B 또는 A → C)로 갑니다.

```python
graph.invoke({"foo": ""})
```

```
Called A
Called C
```

### 부모 그래프의 노드로 이동하기

[서브그래프](use-subgraphs.md) 안의 노드에서 `graph=Command.PARENT`를 사용해 부모 그래프의 노드로 라우팅합니다.

```python
def my_node(state: State) -> Command[Literal["other_subgraph"]]:
    return Command(
        update={"foo": "bar"},
        goto="other_subgraph",  # node in the parent graph
        graph=Command.PARENT,
    )
```

아래 예제는 노드 A를 단일 노드 서브그래프로 바꾸고, B와 C가 그대로 있는 부모 그래프에 추가합니다.

!!! warning

    **`Command.PARENT`를 사용한 상태 업데이트**
    서브그래프 노드가 부모와 서브그래프의 [상태 스키마](graph-api.md#schema)에 모두 있는 키를 업데이트할 때는 부모에서 그 키의 [리듀서](graph-api.md#reducers)를 정의하세요. 아래 예제를 참고하세요.

```python hl_lines="10 22 32 37"
import operator
import random
from typing_extensions import Annotated, TypedDict

from langgraph.graph import START, StateGraph
from langgraph.types import Command

class State(TypedDict):
    foo: Annotated[str, operator.add]

def node_a(state: State) -> Command:
    print("Called A")
    value = random.choice(["a", "b"])
    goto = "node_b" if value == "a" else "node_c"

    return Command(
        update={"foo": value},
        goto=goto,
        # Closest parent graph relative to this subgraph
        graph=Command.PARENT,
    )

subgraph = StateGraph(State).add_node(node_a).add_edge(START, "node_a").compile()

def node_b(state: State):
    print("Called B")
    # Reducer appends; do not manually concatenate onto state["foo"]
    return {"foo": "b"}

def node_c(state: State):
    print("Called C")
    return {"foo": "c"}

builder = StateGraph(State)
builder.add_edge(START, "subgraph")
builder.add_node("subgraph", subgraph)
builder.add_node(node_b)
builder.add_node(node_c)

graph = builder.compile()
```

```python
graph.invoke({"foo": ""})
```

```
Called A
Called C
```

### 도구 안에서 사용하기

턴 도중에 그래프 상태에 쓰려면(예: 고객 조회 결과) 도구에서 `Command(update=...)`를 반환합니다. 아래 코드 조각은 `get_user_info` / `getUserInfo`와 `messages`라는 이름의 메시지 이력 키가 있다고 가정합니다. 앱에서 임포트와 도우미를 완성하세요.

```python hl_lines="10"
from langchain.messages import ToolMessage
from langchain.tools import tool, ToolRuntime
from langgraph.types import Command

@tool
def lookup_user_info(runtime: ToolRuntime):
    """Look up user information to better assist with questions."""
    user = runtime.server_info.user if runtime.server_info else None
    user_info = get_user_info(user.identity if user is not None else None)
    return Command(
        update={
            "user_info": user_info,
            "messages": [
                ToolMessage(
                    "Successfully looked up user information",
                    tool_call_id=runtime.tool_call_id,
                )
            ],
        }
    )
```

!!! warning

    도구에서 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환할 때는 `Command.update`에 `messages`(또는 메시지 이력을 담은 상태 키)를 포함해야 하며, 그 리스트에는 `ToolMessage`가 들어 있어야 합니다. LLM 제공자는 도구 호출이 있는 AI 메시지 뒤에 도구 결과 메시지가 이어질 것을 요구합니다.

[`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환하는 도구에는 그 객체를 그래프 상태로 전파해 주는 미리 만들어진 [`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode)를 우선 사용하세요. 사용자 지정 도구 호출 노드에서는 도구가 반환한 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 직접 전파해야 합니다.

## 인터럽트 뒤에 재개하기

`invoke` / `stream`의 입력으로 `Command`를 사용하는 것은 [인터럽트](interrupts.md) 뒤에 재개할 때뿐입니다(`resume=...`, 재개하면서 선택적으로 `update`). 대화를 이어 가려고 `Command(update=...)`만 전달하지 마세요. 입력으로 쓴 모든 `Command`는 `START`가 아니라 최신 체크포인트에서 재개합니다. 새 턴을 시작하려면 일반 상태 업데이트를 전달하세요.

전체 안티패턴 예제는 [invoke 또는 stream의 입력](graph-api.md#input-to-invoke-or-stream)을, 인터럽트 패턴은 [인터럽트](interrupts.md)를 참고하세요.

## 함께 보기

- Graph API 개요의 [Send](graph-api.md#send)와 [Command](graph-api.md#command)
- [인터럽트](interrupts.md)
- [제어 흐름](graph-api-control-flow.md)
- [서브그래프 사용하기](use-subgraphs.md)
- [노드 설정](graph-api-nodes.md)
