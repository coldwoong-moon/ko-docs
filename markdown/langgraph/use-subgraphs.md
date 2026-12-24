<!-- 원문: https://docs.langchain.com/oss/python/langgraph/use-subgraphs | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브그래프

이 안내서에서는 서브그래프 사용 방법을 설명합니다. 서브그래프(subgraph)는 다른 그래프의 [노드](graph-api.md#nodes)로 사용되는 [그래프](graph-api.md#graphs)입니다.

서브그래프는 다음과 같은 경우에 유용합니다.

- [멀티 에이전트 시스템](https://docs.langchain.com/oss/python/langchain/multi-agent) 구축
- 여러 그래프에서 노드 집합 재사용
- 개발 분담: 여러 팀이 그래프의 서로 다른 부분을 독립적으로 작업하려면 각 부분을 서브그래프로 정의할 수 있습니다. 서브그래프 인터페이스(입력 및 출력 스키마)만 지키면 서브그래프의 세부 사항을 몰라도 부모 그래프를 만들 수 있습니다

## 준비

=== "pip"

    ```bash
    pip install -U langgraph
    ```

=== "uv"

    ```bash
    uv add langgraph
    ```

!!! tip

    **LangGraph 개발을 위한 LangSmith 설정하기**
    [LangSmith](https://smith.langchain.com)에 가입하면 LangGraph 프로젝트의 문제를 빠르게 발견하고 성능을 개선할 수 있습니다. LangSmith를 사용하면 트레이스 데이터로 LangGraph로 만든 LLM 앱을 디버깅, 테스트, 모니터링할 수 있습니다. 자세한 내용은 [LangSmith 시작 방법](https://docs.langchain.com/langsmith/observability)을 참고하세요.

## 서브그래프 통신 정의하기

서브그래프를 추가할 때는 부모 그래프와 서브그래프가 어떻게 통신할지 정의해야 합니다.

| 패턴 | 사용 시점 | 상태 스키마 |
|---------|------------|--------------|
| [노드 안에서 서브그래프 호출](#call-a-subgraph-inside-a-node) | 부모와 서브그래프의 **상태 스키마가 다르거나**(공유 키 없음), 둘 사이에서 상태를 변환해야 할 때 | 부모 상태를 서브그래프 입력으로, 서브그래프 출력을 다시 부모 상태로 매핑하는 래퍼 함수를 작성합니다 |
| [서브그래프를 노드로 추가](#add-a-subgraph-as-a-node) | 부모와 서브그래프가 **상태 키를 공유**할 때. 서브그래프가 부모와 같은 채널에서 읽고 씁니다 | 컴파일된 서브그래프를 `add_node`에 직접 전달합니다. 래퍼 함수가 필요 없습니다 |

<a id="invoke-a-graph-from-a-node"></a>

### 노드 안에서 서브그래프 호출하기

부모 그래프와 서브그래프의 **상태 스키마가 다르면**(공유 키 없음) 노드 함수 안에서 서브그래프를 호출합니다. [멀티 에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent) 시스템에서 각 에이전트의 메시지 이력을 비공개로 유지하고 싶을 때 흔히 사용합니다.

노드 함수는 서브그래프를 호출하기 전에 부모 상태를 서브그래프 상태로 변환하고, 반환하기 전에 결과를 다시 부모 상태로 변환합니다.

```python hl_lines="24"
from typing_extensions import TypedDict
from langgraph.graph.state import StateGraph, START

class SubgraphState(TypedDict):
    bar: str

# Subgraph

def subgraph_node_1(state: SubgraphState):
    return {"bar": "hi! " + state["bar"]}

subgraph_builder = StateGraph(SubgraphState)
subgraph_builder.add_node(subgraph_node_1)
subgraph_builder.add_edge(START, "subgraph_node_1")
subgraph = subgraph_builder.compile()

# Parent graph

class State(TypedDict):
    foo: str

def call_subgraph(state: State):
    # Transform the state to the subgraph state
    subgraph_output = subgraph.invoke({"bar": state["foo"]})
    # Transform response back to the parent state
    return {"foo": subgraph_output["bar"]}

builder = StateGraph(State)
builder.add_node("node_1", call_subgraph)
builder.add_edge(START, "node_1")
graph = builder.compile()
```

??? note "전체 예제: 서로 다른 상태 스키마"

    ```python
    from typing_extensions import TypedDict
    from langgraph.graph.state import StateGraph, START

    # Define subgraph
    class SubgraphState(TypedDict):
        # note that none of these keys are shared with the parent graph state
        bar: str
        baz: str

    def subgraph_node_1(state: SubgraphState):
        return {"baz": "baz"}

    def subgraph_node_2(state: SubgraphState):
        return {"bar": state["bar"] + state["baz"]}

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

    def node_2(state: ParentState):
        # Transform the state to the subgraph state
        response = subgraph.invoke({"bar": state["foo"]})
        # Transform response back to the parent state
        return {"foo": response["bar"]}

    builder = StateGraph(ParentState)
    builder.add_node("node_1", node_1)
    builder.add_node("node_2", node_2)
    builder.add_edge(START, "node_1")
    builder.add_edge("node_1", "node_2")
    graph = builder.compile()

    for chunk in graph.stream({"foo": "foo"}, subgraphs=True, version="v2"):
        if chunk["type"] == "updates":
            print(chunk["ns"], chunk["data"])
    ```

    ```
    () {'node_1': {'foo': 'hi! foo'}}
    ('node_2:577b710b-64ae-31fb-9455-6a4d4cc2b0b9',) {'subgraph_node_1': {'baz': 'baz'}}
    ('node_2:577b710b-64ae-31fb-9455-6a4d4cc2b0b9',) {'subgraph_node_2': {'bar': 'hi! foobaz'}}
    () {'node_2': {'foo': 'hi! foobaz'}}
    ```

??? note "전체 예제: 서로 다른 상태 스키마(두 단계의 서브그래프)"

    부모 -> 자식 -> 손자의 두 단계 서브그래프가 있는 예제입니다.

    ```python
    # Grandchild graph
    from typing_extensions import TypedDict
    from langgraph.graph.state import StateGraph, START, END

    class GrandChildState(TypedDict):
        my_grandchild_key: str

    def grandchild_1(state: GrandChildState) -> GrandChildState:
        # NOTE: child or parent keys will not be accessible here
        return {"my_grandchild_key": state["my_grandchild_key"] + ", how are you"}

    grandchild = StateGraph(GrandChildState)
    grandchild.add_node("grandchild_1", grandchild_1)

    grandchild.add_edge(START, "grandchild_1")
    grandchild.add_edge("grandchild_1", END)

    grandchild_graph = grandchild.compile()

    # Child graph
    class ChildState(TypedDict):
        my_child_key: str

    def call_grandchild_graph(state: ChildState) -> ChildState:
        # NOTE: parent or grandchild keys won't be accessible here
        grandchild_graph_input = {"my_grandchild_key": state["my_child_key"]}
        grandchild_graph_output = grandchild_graph.invoke(grandchild_graph_input)
        return {"my_child_key": grandchild_graph_output["my_grandchild_key"] + " today?"}

    child = StateGraph(ChildState)
    # We're passing a function here instead of just compiled graph (`grandchild_graph`)
    child.add_node("child_1", call_grandchild_graph)
    child.add_edge(START, "child_1")
    child.add_edge("child_1", END)
    child_graph = child.compile()

    # Parent graph
    class ParentState(TypedDict):
        my_key: str

    def parent_1(state: ParentState) -> ParentState:
        # NOTE: child or grandchild keys won't be accessible here
        return {"my_key": "hi " + state["my_key"]}

    def parent_2(state: ParentState) -> ParentState:
        return {"my_key": state["my_key"] + " bye!"}

    def call_child_graph(state: ParentState) -> ParentState:
        child_graph_input = {"my_child_key": state["my_key"]}
        child_graph_output = child_graph.invoke(child_graph_input)
        return {"my_key": child_graph_output["my_child_key"]}

    parent = StateGraph(ParentState)
    parent.add_node("parent_1", parent_1)
    # We're passing a function here instead of just a compiled graph (`child_graph`)
    parent.add_node("child", call_child_graph)
    parent.add_node("parent_2", parent_2)

    parent.add_edge(START, "parent_1")
    parent.add_edge("parent_1", "child")
    parent.add_edge("child", "parent_2")
    parent.add_edge("parent_2", END)

    parent_graph = parent.compile()

    for chunk in parent_graph.stream({"my_key": "Bob"}, subgraphs=True, version="v2"):
        if chunk["type"] == "updates":
            print(chunk["ns"], chunk["data"])
    ```

    ```
    () {'parent_1': {'my_key': 'hi Bob'}}
    ('child:2e26e9ce-602f-862c-aa66-1ea5a4655e3b', 'child_1:781bb3b1-3971-84ce-810b-acf819a03f9c') {'grandchild_1': {'my_grandchild_key': 'hi Bob, how are you'}}
    ('child:2e26e9ce-602f-862c-aa66-1ea5a4655e3b',) {'child_1': {'my_child_key': 'hi Bob, how are you today?'}}
    () {'child': {'my_key': 'hi Bob, how are you today?'}}
    () {'parent_2': {'my_key': 'hi Bob, how are you today? bye!'}}
    ```

<a id="add-a-graph-as-a-node"></a>

### 서브그래프를 노드로 추가하기

부모 그래프와 서브그래프가 **상태 키를 공유**하면 컴파일된 서브그래프를 `add_node`에 직접 전달할 수 있습니다. 서브그래프가 부모의 상태 채널에서 자동으로 읽고 쓰므로 래퍼 함수가 필요 없습니다. 예를 들어 [멀티 에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent) 시스템에서는 에이전트들이 공유 [messages](graph-api.md#why-use-messages) 키를 통해 통신하는 경우가 많습니다.

![SQL 에이전트 그래프](../../langgraph/img/subgraph.png.webp)

서브그래프가 부모 그래프와 상태 키를 공유한다면 다음 단계에 따라 그래프에 추가할 수 있습니다.

1. 서브그래프 워크플로(아래 예제의 `subgraph_builder`)를 정의하고 컴파일합니다
2. 부모 그래프 워크플로를 정의할 때 컴파일된 서브그래프를 [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node) 메서드에 전달합니다

```python hl_lines="20"
from typing_extensions import TypedDict
from langgraph.graph.state import StateGraph, START

class State(TypedDict):
    foo: str

# Subgraph

def subgraph_node_1(state: State):
    return {"foo": "hi! " + state["foo"]}

subgraph_builder = StateGraph(State)
subgraph_builder.add_node(subgraph_node_1)
subgraph_builder.add_edge(START, "subgraph_node_1")
subgraph = subgraph_builder.compile()

# Parent graph

builder = StateGraph(State)
builder.add_node("node_1", subgraph)
builder.add_edge(START, "node_1")
graph = builder.compile()
```

??? note "전체 예제: 공유 상태 스키마"

    ```python
    from typing_extensions import TypedDict
    from langgraph.graph.state import StateGraph, START

    # Define subgraph
    class SubgraphState(TypedDict):
        foo: str  # shared with parent graph state
        bar: str  # private to SubgraphState

    def subgraph_node_1(state: SubgraphState):
        return {"bar": "bar"}

    def subgraph_node_2(state: SubgraphState):
        # note that this node is using a state key ('bar') that is only available in the subgraph
        # and is sending update on the shared state key ('foo')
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

    for chunk in graph.stream({"foo": "foo"}, version="v2"):
        if chunk["type"] == "updates":
            print(chunk["data"])
    ```

    ```
    {'node_1': {'foo': 'hi! foo'}}
    {'node_2': {'foo': 'hi! foobar'}}
    ```

## 서브그래프 지속성

서브그래프를 사용할 때는 호출 사이에 내부 데이터를 어떻게 할지 결정해야 합니다. 전문 서브에이전트에 위임하는 고객 지원 봇을 생각해 보세요. "청구 전문가" 서브에이전트가 고객의 이전 질문을 기억해야 할까요, 아니면 호출될 때마다 새로 시작해야 할까요?

`.compile()`의 `checkpointer` 매개변수가 서브그래프 지속성을 제어합니다.

| 모드 | `checkpointer=` | 동작 |
|------|-----------------|----------|
| [호출별](#per-invocation-default) | `None`(기본값) | 호출할 때마다 새로 시작하며, 한 번의 호출 안에서 [인터럽트](interrupts.md)와 [지속 실행](persistence.md)을 지원하기 위해 부모의 체크포인터를 상속합니다. |
| [스레드별](#per-thread) | `True` | 같은 스레드의 호출에 걸쳐 상태가 누적됩니다. 각 호출은 이전 호출이 끝난 곳에서 이어집니다. |
| [무상태](#stateless) | `False` | 체크포인트를 전혀 저장하지 않으며 일반 함수 호출처럼 실행됩니다. 인터럽트와 지속 실행을 사용할 수 없습니다. |

서브에이전트가 독립적인 요청을 처리하는 [멀티 에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent) 시스템을 포함해 대부분의 애플리케이션에는 호출별 모드가 알맞습니다. 서브에이전트에 여러 턴의 대화 메모리가 필요할 때(예: 여러 번의 대화를 거치며 컨텍스트를 쌓는 리서치 어시스턴트) 스레드별 모드를 사용하세요.

!!! note

    서브그래프 지속성 기능(인터럽트, 상태 검사, 스레드별 메모리)이 작동하려면 부모 그래프를 체크포인터와 함께 컴파일해야 합니다. [지속성](persistence.md)을 참고하세요.

!!! info

    아래 예제는 에이전트를 만드는 일반적인 방법인 LangChain의 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용합니다. `create_agent`는 내부적으로 [LangGraph 그래프](graph-api.md)를 만들므로 모든 서브그래프 지속성 개념이 그대로 적용됩니다. LangGraph `StateGraph`로 직접 만드는 경우에도 같은 패턴과 설정 옵션이 적용됩니다. 자세한 내용은 [Graph API](graph-api.md)를 참고하세요.

### 상태 저장

상태 저장(stateful) 서브그래프는 부모 그래프의 체크포인터를 상속하므로 [인터럽트](interrupts.md), [지속성](persistence.md), 상태 검사를 사용할 수 있습니다. 두 가지 상태 저장 모드는 상태를 얼마나 오래 유지하는지가 다릅니다.

#### 호출별(기본값)

!!! tip

    서브에이전트를 도구로 호출하는 [멀티 에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent) 시스템을 포함해 대부분의 애플리케이션에 권장하는 모드입니다. 각 호출을 격리하면서 [인터럽트](interrupts.md), [지속성](persistence.md), 병렬 호출을 지원합니다.

서브그래프의 각 호출이 독립적이고 서브에이전트가 이전 호출의 내용을 기억할 필요가 없을 때 호출별 지속성을 사용합니다. 가장 흔한 패턴이며, 특히 서브에이전트가 "이 고객의 주문 조회"나 "이 문서 요약" 같은 일회성 요청을 처리하는 [멀티 에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent) 시스템에 알맞습니다.

`checkpointer`를 생략하거나 `None`으로 설정합니다. 호출할 때마다 새로 시작하지만, 한 번의 호출 안에서는 서브그래프가 부모의 체크포인터를 상속하므로 `interrupt()`로 일시 정지하고 재개할 수 있습니다.

다음 예제는 바깥 에이전트의 도구로 감싼 두 서브에이전트(과일 전문가, 채소 전문가)를 사용합니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import Command, interrupt

@tool
def fruit_info(fruit_name: str) -> str:
    """Look up fruit info."""
    return f"Info about {fruit_name}"

@tool
def veggie_info(veggie_name: str) -> str:
    """Look up veggie info."""
    return f"Info about {veggie_name}"

# Subagents - no checkpointer setting (inherits parent)
fruit_agent = create_agent(
    model="gpt-5.4-mini",
    tools=[fruit_info],
    system_prompt="You are a fruit expert. Use the fruit_info tool. Respond in one sentence.",
)

veggie_agent = create_agent(
    model="gpt-5.4-mini",
    tools=[veggie_info],
    system_prompt="You are a veggie expert. Use the veggie_info tool. Respond in one sentence.",
)

# Wrap subagents as tools for the outer agent
@tool
def ask_fruit_expert(question: str) -> str:
    """Ask the fruit expert. Use for ALL fruit questions."""
    response = fruit_agent.invoke(
        {"messages": [{"role": "user", "content": question}]},
    )
    return response["messages"][-1].content

@tool
def ask_veggie_expert(question: str) -> str:
    """Ask the veggie expert. Use for ALL veggie questions."""
    response = veggie_agent.invoke(
        {"messages": [{"role": "user", "content": question}]},
    )
    return response["messages"][-1].content

# Outer agent with checkpointer
agent = create_agent(
    model="gpt-5.4-mini",
    tools=[ask_fruit_expert, ask_veggie_expert],
    system_prompt=(
        "You have two experts: ask_fruit_expert and ask_veggie_expert. "
        "ALWAYS delegate questions to the appropriate expert."
    ),
    checkpointer=MemorySaver(),
)
```

=== "인터럽트"

    각 호출은 `interrupt()`를 사용해 일시 정지하고 재개할 수 있습니다. 진행하기 전에 사용자 승인을 요구하려면 도구 함수에 `interrupt()`를 추가합니다.

    ```python hl_lines="4"
    @tool
    def fruit_info(fruit_name: str) -> str:
        """Look up fruit info."""
        interrupt("continue?")
        return f"Info about {fruit_name}"
    ```

    ```python
    from langgraph.types import Command

    config = {"configurable": {"thread_id": "1"}}

    # Invoke - the subagent's tool calls interrupt()
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Tell me about apples"}]},
        config=config,
        version="v2",
    )
    # response.interrupts contains pending interrupts

    # Resume - approve the interrupt
    response = agent.invoke(Command(resume=True), config=config, version="v2")
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/d465600d-8cac-4db1-9287-8b5a53a4ee25/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

=== "여러 턴"

    각 호출은 새로운 서브에이전트 상태로 시작합니다. 서브에이전트는 이전 호출을 기억하지 않습니다.

    ```python
    config = {"configurable": {"thread_id": "1"}}

    # First call
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Tell me about apples"}]},
        config=config,
    )
    # Subagent message count: 4

    # Second call - subagent starts fresh, no memory of apples
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Now tell me about bananas"}]},
        config=config,
    )
    # Subagent message count: 4 (still fresh!)
    ```

=== "여러 서브그래프 호출"

    각 호출이 자체 체크포인트 네임스페이스를 가지므로 같은 서브그래프를 여러 번 호출해도 충돌 없이 작동합니다.

    ```python
    config = {"configurable": {"thread_id": "1"}}

    # LLM calls ask_fruit_expert for both apples and bananas
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Tell me about apples and bananas"}]},
        config=config,
    )
    # Subagent message count: 4 (apples - fresh)
    # Subagent message count: 4 (bananas - fresh)
    ```

#### 스레드별

서브에이전트가 이전 상호작용을 기억해야 할 때 스레드별 지속성을 사용합니다. 여러 번의 대화를 거치며 컨텍스트를 쌓는 리서치 어시스턴트나, 이미 수정한 파일을 추적하는 코딩 어시스턴트가 그 예입니다. 서브에이전트의 대화 이력과 데이터는 같은 스레드의 호출에 걸쳐 누적됩니다. 각 호출은 이전 호출이 끝난 곳에서 이어집니다.

이 동작을 활성화하려면 `checkpointer=True`로 컴파일합니다.

!!! warning

    스레드별 서브그래프는 병렬 도구 호출을 지원하지 않습니다. LLM이 스레드별 서브에이전트를 도구로 사용할 수 있으면 그 도구를 병렬로 여러 번 호출하려 할 수 있습니다(예: 과일 전문가에게 사과와 바나나를 동시에 묻기). 그러면 두 호출이 같은 네임스페이스에 쓰기 때문에 체크포인트 충돌이 발생합니다.

    아래 예제는 이를 막기 위해 LangChain의 `ToolCallLimitMiddleware`를 사용합니다. LangGraph `StateGraph`만으로 만드는 경우에는 병렬 도구 호출을 직접 막아야 합니다. 예를 들어 병렬 도구 호출을 비활성화하도록 모델을 설정하거나, 같은 서브그래프가 병렬로 여러 번 호출되지 않게 하는 로직을 추가합니다.

다음 예제는 `checkpointer=True`로 컴파일한 과일 전문가 서브에이전트를 사용합니다.

```python hl_lines="17 36 37 38"
from langchain.agents import create_agent
from langchain.agents.middleware import ToolCallLimitMiddleware
from langchain.tools import tool
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import Command, interrupt

@tool
def fruit_info(fruit_name: str) -> str:
    """Look up fruit info."""
    return f"Info about {fruit_name}"

# Subagent with checkpointer=True for persistent state
fruit_agent = create_agent(
    model="gpt-5.4-mini",
    tools=[fruit_info],
    system_prompt="You are a fruit expert. Use the fruit_info tool. Respond in one sentence.",
    checkpointer=True,
)

# Wrap subagent as a tool for the outer agent
@tool
def ask_fruit_expert(question: str) -> str:
    """Ask the fruit expert. Use for ALL fruit questions."""
    response = fruit_agent.invoke(
        {"messages": [{"role": "user", "content": question}]},
    )
    return response["messages"][-1].content

# Outer agent with checkpointer
# Use ToolCallLimitMiddleware to prevent parallel calls to per-thread subagents,
# which would cause checkpoint conflicts.
agent = create_agent(
    model="gpt-5.4-mini",
    tools=[ask_fruit_expert],
    system_prompt="You have a fruit expert. ALWAYS delegate fruit questions to ask_fruit_expert.",
    middleware=[
        ToolCallLimitMiddleware(tool_name="ask_fruit_expert", run_limit=1),
    ],
    checkpointer=MemorySaver(),
)
```

=== "인터럽트"

    스레드별 서브에이전트도 호출별과 마찬가지로 `interrupt()`를 지원합니다. 사용자 승인을 요구하려면 도구 함수에 `interrupt()`를 추가합니다.

    ```python hl_lines="4"
    @tool
    def fruit_info(fruit_name: str) -> str:
        """Look up fruit info."""
        interrupt("continue?")
        return f"Info about {fruit_name}"
    ```

    ```python
    from langgraph.types import Command

    config = {"configurable": {"thread_id": "1"}}

    # Invoke - the subagent's tool calls interrupt()
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Tell me about apples"}]},
        config=config,
        version="v2",
    )
    # response.interrupts contains pending interrupts

    # Resume - approve the interrupt
    response = agent.invoke(Command(resume=True), config=config, version="v2")
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/d465600d-8cac-4db1-9287-8b5a53a4ee25/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

=== "여러 턴"

    상태가 호출에 걸쳐 누적되므로 서브에이전트가 과거 대화를 기억합니다.

    ```python
    config = {"configurable": {"thread_id": "1"}}

    # First call
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Tell me about apples"}]},
        config=config,
    )
    # Subagent message count: 4

    # Second call - subagent REMEMBERS apples conversation
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Now tell me about bananas"}]},
        config=config,
    )
    # Subagent message count: 8 (accumulated!)
    ```

=== "여러 서브그래프 호출"

    **서로 다른** 스레드별 서브그래프가 여러 개 있으면(예: 과일 전문가와 채소 전문가), 체크포인트가 서로 덮어쓰지 않도록 각각 자체 저장 공간이 필요합니다. 이를 **네임스페이스 격리**라고 합니다.

    [노드 안에서 서브그래프를 호출](#call-a-subgraph-inside-a-node)하면 LangGraph는 호출 순서(첫 번째 호출, 두 번째 호출 등)에 따라 네임스페이스를 할당합니다. 따라서 호출 순서를 바꾸면 어떤 서브그래프가 어떤 상태를 불러올지 뒤섞일 수 있습니다. 이를 피하려면 각 서브에이전트를 고유한 노드 이름을 가진 자체 `StateGraph`로 감싸세요. 그러면 각 서브그래프가 안정적이고 고유한 네임스페이스를 갖습니다.

    ```python hl_lines="8"
    from langgraph.graph import MessagesState, StateGraph

    def create_sub_agent(model, *, name, **kwargs):
        """Wrap an agent with a unique node name for namespace isolation."""
        agent = create_agent(model=model, name=name, **kwargs)
        return (
            StateGraph(MessagesState)
            .add_node(name, agent)  # unique name → stable namespace
            .add_edge("__start__", name)
            .compile()
        )

    fruit_agent = create_sub_agent(
        "gpt-5.4-mini", name="fruit_agent",
        tools=[fruit_info], system_prompt="...", checkpointer=True,
    )
    veggie_agent = create_sub_agent(
        "gpt-5.4-mini", name="veggie_agent",
        tools=[veggie_info], system_prompt="...", checkpointer=True,
    )

    config = {"configurable": {"thread_id": "1"}}

    # First call - LLM calls both fruit and veggie experts
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Tell me about cherries and broccoli"}]},
        config=config,
    )
    # Fruit subagent message count: 4
    # Veggie subagent message count: 4

    # Second call - both agents accumulate independently
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Now tell me about oranges and carrots"}]},
        config=config,
    )
    # Fruit subagent message count: 8 (remembers cherries!)
    # Veggie subagent message count: 8 (remembers broccoli!)
    ```

    [노드로 추가된](#add-a-subgraph-as-a-node) 서브그래프는 이미 이름 기반 네임스페이스를 자동으로 받으므로 이 래퍼가 필요 없습니다.

### 무상태

체크포인트 저장 부담 없이 서브에이전트를 일반 함수 호출처럼 실행하고 싶을 때 사용합니다. 서브그래프는 일시 정지/재개할 수 없고 [지속 실행](persistence.md)의 이점을 얻지 못합니다. `checkpointer=False`로 컴파일합니다.

!!! warning

    체크포인트를 저장하지 않으면 서브그래프에 지속 실행이 없습니다. 실행 도중 프로세스가 비정상 종료되면 서브그래프는 복구할 수 없으며 처음부터 다시 실행해야 합니다.

```python hl_lines="2"
subgraph_builder = StateGraph(...)
subgraph = subgraph_builder.compile(checkpointer=False)
```

### 체크포인터 레퍼런스

`.compile()`의 `checkpointer` 매개변수로 서브그래프 지속성을 제어합니다.

```python
subgraph = builder.compile(checkpointer=False)  # or True / None
```

| 기능 | 호출별(기본값) | 스레드별 | 무상태 |
|---|---|---|---|
| `checkpointer=` | `None` | `True` | `False` |
| 인터럽트(HITL) | ✅ | ✅ | ❌ |
| 여러 턴의 메모리 | ❌ | ✅ | ❌ |
| 여러 호출(다른 서브그래프) | ✅ | <abbr title="같은 노드에서 여러 스레드별 서브그래프를 호출하면 네임스페이스 충돌이 발생할 수 있습니다. 우회 방법이 있습니다.">⚠️</abbr> | ✅ |
| 여러 호출(같은 서브그래프) | ✅ | ❌ | ✅ |
| 상태 검사 | <abbr title="호출별 지속성에서의 상태 검사는 (중단된 동안) 현재 호출에 대해서만 가능합니다. 각 호출은 새로 시작하므로 호출이 완료된 뒤에는 검사할 누적 상태가 없습니다.">⚠️</abbr> | ✅ | ❌ |

- **인터럽트(HITL)**: 서브그래프가 [interrupt()](interrupts.md)로 실행을 일시 정지하고 사용자 입력을 기다렸다가 멈춘 곳에서 재개할 수 있습니다.
- **여러 턴의 메모리**: 서브그래프가 같은 [스레드](checkpointers.md#threads) 안의 여러 호출에 걸쳐 상태를 유지합니다. 각 호출은 새로 시작하지 않고 이전 호출이 끝난 곳에서 이어집니다.
- **여러 호출(다른 서브그래프)**: 하나의 노드 안에서 서로 다른 서브그래프 인스턴스 여러 개를 체크포인트 네임스페이스 충돌 없이 호출할 수 있습니다.
- **여러 호출(같은 서브그래프)**: 하나의 노드 안에서 같은 서브그래프 인스턴스를 여러 번 호출할 수 있습니다. 상태 저장 지속성에서는 이 호출들이 같은 체크포인트 네임스페이스에 쓰면서 충돌하므로, 대신 호출별 지속성을 사용하세요.
- **상태 검사**: 디버깅과 모니터링을 위해 `get_state(config, subgraphs=True)`로 서브그래프의 상태를 볼 수 있습니다.

## 서브그래프 상태 보기

[지속성](persistence.md)을 활성화하면 subgraphs 옵션을 사용해 서브그래프 상태를 살펴볼 수 있습니다. [무상태](#stateless) 모드(`checkpointer=False`)에서는 서브그래프 체크포인트가 저장되지 않으므로 서브그래프 상태를 볼 수 없습니다.

!!! note

    서브그래프 상태를 보려면 LangGraph가 서브그래프를 **정적으로 발견**할 수 있어야 합니다. 즉 [노드로 추가](#add-a-subgraph-as-a-node)되었거나 [노드 안에서 호출](#call-a-subgraph-inside-a-node)되어야 합니다. 서브그래프가 [도구](https://docs.langchain.com/oss/python/langchain/tools) 함수 안이나 다른 간접 경로(예: [서브에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents) 패턴)에서 호출되면 작동하지 않습니다. 인터럽트는 중첩 여부와 관계없이 최상위 그래프로 전파됩니다.

=== "호출별"

    **현재 호출에 대해서만** 서브그래프 상태를 반환합니다. 각 호출은 새로 시작합니다.

    ```python hl_lines="32"
    from langgraph.graph import START, StateGraph
    from langgraph.checkpoint.memory import MemorySaver
    from langgraph.types import interrupt, Command
    from typing_extensions import TypedDict

    class State(TypedDict):
        foo: str

    # Subgraph
    def subgraph_node_1(state: State):
        value = interrupt("Provide value:")
        return {"foo": state["foo"] + value}

    subgraph_builder = StateGraph(State)
    subgraph_builder.add_node(subgraph_node_1)
    subgraph_builder.add_edge(START, "subgraph_node_1")
    subgraph = subgraph_builder.compile()  # inherits parent checkpointer

    # Parent graph
    builder = StateGraph(State)
    builder.add_node("node_1", subgraph)
    builder.add_edge(START, "node_1")

    checkpointer = MemorySaver()
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "1"}}

    graph.invoke({"foo": ""}, config)

    # View subgraph state for the current invocation
    subgraph_state = graph.get_state(config, subgraphs=True).tasks[0].state

    # Resume the subgraph
    graph.invoke(Command(resume="bar"), config)
    ```

=== "스레드별"

    이 스레드의 모든 호출에 걸쳐 **누적된** 서브그래프 상태를 반환합니다.

    ```python hl_lines="7 23"
    from langgraph.graph import START, StateGraph, MessagesState
    from langgraph.checkpoint.memory import MemorySaver

    # Subgraph with its own persistent state
    subgraph_builder = StateGraph(MessagesState)
    # ... add nodes and edges
    subgraph = subgraph_builder.compile(checkpointer=True)

    # Parent graph
    builder = StateGraph(MessagesState)
    builder.add_node("agent", subgraph)
    builder.add_edge(START, "agent")

    checkpointer = MemorySaver()
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "1"}}

    graph.invoke({"messages": [{"role": "user", "content": "hi"}]}, config)
    graph.invoke({"messages": [{"role": "user", "content": "what did I say?"}]}, config)

    # View accumulated subgraph state (includes messages from both invocations)
    subgraph_state = graph.get_state(config, subgraphs=True).tasks[0].state
    ```

## 서브그래프 출력 스트리밍하기

스트리밍 출력에 서브그래프의 출력을 포함하려면 부모 그래프의 `stream` 메서드에서 `subgraphs` 옵션을 설정합니다. 그러면 부모 그래프와 모든 서브그래프의 출력이 스트리밍됩니다.

=== "v2(LangGraph 1.1 이상)"

    `version="v2"`에서는 서브그래프 이벤트도 같은 `StreamPart` 형식을 사용합니다. `ns` 필드가 출처 그래프를 식별합니다.

    ```python hl_lines="3 5"
    for chunk in graph.stream(
        {"foo": "foo"},
        subgraphs=True,
        stream_mode="updates",
        version="v2",
    ):
        print(chunk["type"])  # "updates"
        print(chunk["ns"])    # () for root, ("node_2:<task_id>",) for subgraph
        print(chunk["data"])  # {"node_name": {"key": "value"}}
    ```

=== "v1(기본값)"

    ```python hl_lines="3"
    for chunk in graph.stream(
        {"foo": "foo"},
        subgraphs=True,
        stream_mode="updates",
    ):
        print(chunk)
    ```

??? note "서브그래프에서 스트리밍하기"

    ```python hl_lines="41 42"
    from typing_extensions import TypedDict
    from langgraph.graph.state import StateGraph, START

    # Define subgraph
    class SubgraphState(TypedDict):
        foo: str
        bar: str

    def subgraph_node_1(state: SubgraphState):
        return {"bar": "bar"}

    def subgraph_node_2(state: SubgraphState):
        # note that this node is using a state key ('bar') that is only available in the subgraph
        # and is sending update on the shared state key ('foo')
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
        subgraphs=True,
        version="v2",
    ):
        if chunk["type"] == "updates":
            print(chunk["ns"], chunk["data"])
    ```

    ```
    () {'node_1': {'foo': 'hi! foo'}}
    ('node_2:e58e5673-a661-ebb0-70d4-e298a7fc28b7',) {'subgraph_node_1': {'bar': 'bar'}}
    ('node_2:e58e5673-a661-ebb0-70d4-e298a7fc28b7',) {'subgraph_node_2': {'foo': 'hi! foobar'}}
    () {'node_2': {'foo': 'hi! foobar'}}
    ```
