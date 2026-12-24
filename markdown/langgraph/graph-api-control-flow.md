<!-- 원문: https://docs.langchain.com/oss/python/langgraph/graph-api-control-flow | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 순차 실행, 분기, 루프 만들기

LangGraph Graph API로 순차 실행, 병렬 분기, 조건부 에지, 루프를 구성합니다.

Graph API로 [순차 실행](#create-a-sequence-of-steps), [병렬 분기](#create-branches), [조건부 에지](#conditional-branching), [루프](#create-and-control-loops)를 구성합니다. 맵리듀스 팬아웃과 노드에서 에지를 반환하는 방법은 [Send와 Command 사용하기](graph-api-send-command.md)를, 노드 수준의 재시도, 타임아웃, 캐싱은 [노드 설정](graph-api-nodes.md)을 참고하세요.

## 순차 단계 만들기

!!! info

    **사전 지식**
    이 안내서는 [상태 정의와 업데이트](graph-api-state.md)를 알고 있다고 가정합니다.

이 절에서는 순차 그래프를 만드는 방법을 보여 줍니다. Python에는 같은 패턴을 위한 `add_sequence` 단축 메서드도 있습니다.

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> s1[step_1]
    s1 --> s2[step_2]
    s2 --> s3[step_3]

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class s1,s2,s3 process
    class startNode terminal
```

[StateGraph](graph-api.md#stategraph)에서 [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)와 [`add_edge`](https://reference.langchain.com/python/langgraph/pregel/_draw/add_edge)로 순차적인 노드를 추가합니다.

```python
from langgraph.graph import START, StateGraph

builder = StateGraph(State)

# Add nodes
builder.add_node(step_1)
builder.add_node(step_2)
builder.add_node(step_3)

# Add edges
builder.add_edge(START, "step_1")
builder.add_edge("step_1", "step_2")
builder.add_edge("step_2", "step_3")
```

또는 내장 단축 메서드 `.add_sequence`를 사용합니다.

```python
builder = StateGraph(State).add_sequence([step_1, step_2, step_3])
builder.add_edge(START, "step_1")
```

??? note "애플리케이션 단계를 LangGraph의 순차 노드로 나누는 이유"

    LangGraph는 그래프 아래에 지속성 계층을 추가할 수 있습니다. 상태는 노드 사이에서 체크포인트로 저장되므로 노드가 다음을 좌우합니다.

    * 상태 업데이트가 [체크포인트로 저장](persistence.md)되는 방식
    * [휴먼 인 더 루프](interrupts.md) 워크플로에서 중단된 실행이 재개되는 방식
    * [타임 트래블](use-time-travel.md)로 실행을 되감고 분기하는 방식

    또한 단계가 [스트리밍](streaming.md)되는 방식과, 앱이 [Studio](https://docs.langchain.com/langsmith/studio)에서 시각화되고 디버깅되는 방식도 결정합니다.

다음 처음부터 끝까지의 예제는 세 단계로 이루어진 순차 그래프를 만듭니다.

1. 상태의 키에 값을 채웁니다
2. 같은 값을 업데이트합니다
3. 다른 값을 채웁니다

먼저 [상태](graph-api.md#state)를 정의합니다. 업데이트가 병합되는 방식은 [리듀서로 상태 업데이트 처리하기](graph-api-state.md#process-state-updates-with-reducers)를 참고하세요.

이 예제는 두 가지 값을 추적합니다.

```python
from typing_extensions import TypedDict

class State(TypedDict):
    value_1: str
    value_2: int
```

[노드](graph-api.md#nodes)는 그래프 상태를 읽고 업데이트를 반환하는 Python 함수입니다. 첫 번째 인수는 항상 상태입니다.

```python
def step_1(state: State):
    return {"value_1": "a"}

def step_2(state: State):
    current_value_1 = state["value_1"]
    return {"value_1": f"{current_value_1} b"}

def step_3(state: State):
    return {"value_2": 10}
```

!!! note

    각 노드 업데이트에는 변경하는 키만 적으면 됩니다.

    기본적으로 이는 그 키의 이전 값을 **덮어씁니다**. 업데이트를 추가하거나 결합해야 하면 [리듀서](graph-api.md#reducers)를 사용하세요. [리듀서로 상태 업데이트 처리하기](graph-api-state.md#process-state-updates-with-reducers)를 참고하세요.

다음으로 그 상태로 [StateGraph](graph-api.md#stategraph)를 정의하고 노드를 연결합니다.

[`add_node`](graph-api.md#nodes)와 [`add_edge`](graph-api.md#edges)로 그래프를 채우고 제어 흐름을 정의합니다.

```python
from langgraph.graph import START, StateGraph

builder = StateGraph(State)

# Add nodes
builder.add_node(step_1)
builder.add_node(step_2)
builder.add_node(step_3)

# Add edges
builder.add_edge(START, "step_1")
builder.add_edge("step_1", "step_2")
builder.add_edge("step_2", "step_3")
```

!!! tip

    **사용자 지정 이름 지정하기**
    [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)의 첫 번째 인수로 명시적인 이름을 전달합니다.

    ```python
    builder.add_node("my_node", step_1)
    ```

다음 사항에 유의하세요.

* [`add_edge`](https://reference.langchain.com/python/langgraph/pregel/_draw/add_edge)는 노드 이름을 받습니다. 함수만 전달한 경우 기본 이름은 `node.__name__`입니다.
* 그래프에는 진입점이 필요합니다. [START 노드](graph-api.md#start-node)에서 에지를 추가하세요.
* 실행할 노드가 더 이상 없으면 그래프가 멈춥니다.

그런 다음 그래프를 [컴파일](graph-api.md#compiling-your-graph)합니다. 컴파일은 `START`의 진입점이 있는지, 에지가 존재하는 노드를 가리키는지 등 기본적인 구조 검사를 수행합니다. 어떤 에지도 도달하지 않는 노드는 표시하지 않습니다. 앱에 지속성이 필요하면 여기서 [체크포인터](persistence.md)를 전달합니다.

```python
graph = builder.compile()
```

그래프를 호출합니다.

```python
graph.invoke({"value_1": "c"})
```

```
{'value_1': 'a b', 'value_2': 10}
```

다음 사항에 유의하세요.

* 이 호출은 상태 키 하나의 값을 전달합니다. 노드는 입력에 없던 키에도 쓸 수 있습니다.
* 첫 번째 노드는 전달된 값을 덮어씁니다.
* 두 번째 노드는 그 값을 업데이트합니다.
* 세 번째 노드는 다른 키를 채웁니다.

!!! tip

    **내장 단축 메서드**
    `langgraph>=0.2.46`에는 순차 노드를 추가하는 내장 단축 메서드 `add_sequence`가 있습니다. 다음과 같이 같은 그래프를 컴파일할 수 있습니다.

    ```python hl_lines="1"
    builder = StateGraph(State).add_sequence([step_1, step_2, step_3])
    builder.add_edge(START, "step_1")

    graph = builder.compile()

    graph.invoke({"value_1": "c"})
    ```

## 분기 만들기

노드를 병렬로 실행하면 그래프 실행이 빨라집니다. LangGraph는 표준 에지와 [conditional_edges](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_conditional_edges)로 팬아웃하고 팬인합니다. 다음 예제는 분기하는 데이터 흐름을 만듭니다. 동적 대상으로의 맵리듀스 팬아웃은 [Send와 Command 사용하기](graph-api-send-command.md)를 참고하세요.

### 그래프 노드를 병렬로 실행하기

이 예제는 `Node A`에서 `B`와 `C`로 팬아웃한 다음 `D`로 팬인합니다. 상태에 [리듀서](graph-api.md#reducers)를 사용하므로 그 키의 값이 덮어쓰이지 않고 누적됩니다. 리스트에서는 새 리스트를 기존 리스트에 이어 붙인다는 뜻입니다. [리듀서로 상태 업데이트 처리하기](graph-api-state.md#process-state-updates-with-reducers)를 참고하세요.

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> a[a]
    a --> b[b]
    a --> c[c]
    b --> d[d]
    c --> d
    d --> endNode([END])

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class a,b,c,d process
    class startNode,endNode terminal
```

```python
import operator
from typing import Annotated

from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    # The operator.add reducer fn makes this append-only
    aggregate: Annotated[list, operator.add]

def a(state: State):
    print(f'Adding "A" to {state["aggregate"]}')
    return {"aggregate": ["A"]}

def b(state: State):
    print(f'Adding "B" to {state["aggregate"]}')
    return {"aggregate": ["B"]}

def c(state: State):
    print(f'Adding "C" to {state["aggregate"]}')
    return {"aggregate": ["C"]}

def d(state: State):
    print(f'Adding "D" to {state["aggregate"]}')
    return {"aggregate": ["D"]}

builder = StateGraph(State)
builder.add_node(a)
builder.add_node(b)
builder.add_node(c)
builder.add_node(d)
builder.add_edge(START, "a")
builder.add_edge("a", "b")
builder.add_edge("a", "c")
builder.add_edge("b", "d")
builder.add_edge("c", "d")
builder.add_edge("d", END)
graph = builder.compile()
```

리듀서 덕분에 각 노드에서 추가한 값이 누적되는 것을 볼 수 있습니다.

```python
graph.invoke({"aggregate": []}, {"configurable": {"thread_id": "foo"}})
```

```
Adding "A" to []
Adding "B" to ['A']
Adding "C" to ['A']
Adding "D" to ['A', 'B', 'C']
```

!!! note

    위 예제에서 노드 `"b"`와 `"c"`는 같은 [슈퍼스텝](graph-api.md#super-steps)에서 동시에 실행됩니다. 같은 단계에 있으므로 노드 `"d"`는 `"b"`와 `"c"`가 모두 끝난 뒤에 실행됩니다.

    병렬 슈퍼스텝의 업데이트는 순서가 일관되지 않을 수 있다는 점이 중요합니다. 병렬 슈퍼스텝의 업데이트에 일관되고 미리 정해진 순서가 필요하다면, 정렬에 사용할 값과 함께 출력을 상태의 별도 필드에 기록하세요.

??? note "예외 처리"

    LangGraph는 노드를 [슈퍼스텝](graph-api.md#super-steps) 단위로 실행합니다. 한 슈퍼스텝의 병렬 분기는 동시에 실행되지만 슈퍼스텝은 **트랜잭션 방식**입니다. 분기 하나라도 예외를 발생시키면 그 슈퍼스텝의 업데이트는 **하나도** 상태에 적용되지 않습니다.

    [체크포인터](persistence.md)가 있으면 완료된 슈퍼스텝에서 성공한 노드의 결과가 저장되며, 실행이 재개될 때 반복되지 않습니다.

    불안정한 API 호출처럼 실패하기 쉬운 작업에는 다음 중 하나를 사용하세요.

    1. 노드 안의 일반적인 `try` / `except`(또는 이에 해당하는 구문).
    2. 노드의 **[`RetryPolicy`](https://reference.langchain.com/python/langgraph/types/#langgraph.types.RetryPolicy)**. LangGraph가 선택한 예외를 재시도합니다. 실패한 분기만 재시도하므로 성공한 다른 분기는 다시 실행되지 않습니다.

    이 둘을 함께 사용하면 병렬 실행을 유지하면서 실패 처리 방식을 제어할 수 있습니다. 전체 안내는 [내결함성](fault-tolerance.md)을 참고하세요.

!!! tip

    **최대 동시성 설정하기**
    그래프를 호출할 때 `max_concurrency`를 (`configurable` 아래가 아니라) 최상위 설정 키로 전달합니다. [RunnableConfig](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig)를 참고하세요.

    ```python
    graph.invoke({"value_1": "c"}, {"max_concurrency": 10})
    ```

### 노드 실행 지연하기

노드 실행을 지연(defer)하면 다른 대기 중인 태스크가 모두 완료될 때까지 노드 실행이 미뤄집니다. 분기의 길이가 서로 다를 때 중요하며, 맵리듀스 워크플로에서 흔합니다.

위의 병렬 예제는 각 경로가 한 단계일 때 팬아웃하고 팬인합니다. `"b"` 분기에 `"b_2"` 노드를 추가해 경로의 길이를 다르게 만듭니다. 노드 `d`는 `defer`를 사용해 더 긴 분기를 기다립니다.

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> a[a]
    a --> b[b]
    a --> c[c]
    b --> b2[b_2]
    b2 --> d[d]
    c --> d
    d --> endNode([END])

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class a,b,b2,c,d process
    class startNode,endNode terminal
```

```python hl_lines="44"
import operator
from typing import Annotated

from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    # The operator.add reducer fn makes this append-only
    aggregate: Annotated[list, operator.add]

def a(state: State):
    print(f'Adding "A" to {state["aggregate"]}')
    return {"aggregate": ["A"]}

def b(state: State):
    print(f'Adding "B" to {state["aggregate"]}')
    return {"aggregate": ["B"]}

def b_2(state: State):
    print(f'Adding "B_2" to {state["aggregate"]}')
    return {"aggregate": ["B_2"]}

def c(state: State):
    print(f'Adding "C" to {state["aggregate"]}')
    return {"aggregate": ["C"]}

def d(state: State):
    print(f'Adding "D" to {state["aggregate"]}')
    return {"aggregate": ["D"]}

builder = StateGraph(State)
builder.add_node(a)
builder.add_node(b)
builder.add_node(b_2)
builder.add_node(c)
builder.add_node(d, defer=True)
builder.add_edge(START, "a")
builder.add_edge("a", "b")
builder.add_edge("a", "c")
builder.add_edge("b", "b_2")
builder.add_edge("b_2", "d")
builder.add_edge("c", "d")
builder.add_edge("d", END)
graph = builder.compile()
```

```python
graph.invoke({"aggregate": []})
```

```
Adding "A" to []
Adding "B" to ['A']
Adding "C" to ['A']
Adding "B_2" to ['A', 'B', 'C']
Adding "D" to ['A', 'B', 'C', 'B_2']
```

노드 `"b"`와 `"c"`는 같은 슈퍼스텝에서 동시에 실행됩니다. 노드 `d`의 `defer=True`는 대기 중인 태스크가 모두 끝날 때까지 실행을 막으므로, `"d"`는 `"b"` 분기 전체를 기다립니다.

모든 분기가 항상 실행된다면 `defer=True` 대신 리스트 형태의 에지로 기다릴 수 있습니다. `add_edge`는 시작 노드의 리스트도 받습니다. 이것은 개별 `add_edge` 호출의 단축 표기가 아니며, 두 형태는 다르게 동작합니다.

```python
builder.add_edge(["b_2", "c"], "d")  # d runs once, after both b_2 and c complete
```

- **시작 노드의 리스트**는 나열한 노드가 모두 완료된 뒤 `d`를 한 번 실행합니다. 그중 하나라도 실행되지 않으면(예: 조건부 에지가 그 분기를 선택하지 않음) `d`는 실행되지 않으며 오류도 발생하지 않습니다. 완료된 분기의 상태 업데이트는 그래프 상태에 남지만 `d`가 소비하지는 않습니다.
- **개별 에지**는 들어오는 분기 중 하나라도 완료되는 슈퍼스텝마다 `d`를 한 번씩 실행합니다. 분기 길이가 같으면 한 번만 실행되고, 길이가 다르면 `d`가 두 번 이상 실행됩니다.
- **`defer=True`를 사용한 개별 에지**(위 예제의 패턴)는 팬아웃이 분기를 전부 선택했든 일부만 선택했든, 선택된 모든 분기가 완료된 뒤 `d`를 한 번 실행합니다.

`defer=True`는 해당 노드로 들어오는 분기뿐 아니라 그래프 어디에도 대기 중인 태스크가 없을 때까지 노드를 미룹니다. 그 노드로 보낸 [`Send`](graph-api-send-command.md)는 여전히 별도로 노드를 호출합니다.

### 조건부 분기

상태에 따라 런타임에 서로 다른 노드로 라우팅합니다. 노드 `a`가 상태를 업데이트한 다음 조건부 에지가 `b` 또는 `c`를 선택합니다.

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> a[a]
    a -.-> b[b]
    a -.-> c[c]
    b --> endNode([END])
    c --> endNode

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class a,b,c process
    class startNode,endNode terminal
```

점선 에지는 조건부 경로입니다.

상태에 따라 런타임에 팬아웃을 달리해야 하면 [`add_conditional_edges`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_conditional_edges)를 사용해 그래프 상태로 하나 이상의 경로를 선택할 수 있습니다. 다음 예제에서는 노드 `a`가 다음 노드를 결정하는 상태 업데이트를 생성합니다.

```python hl_lines="17 45"
import operator
from typing import Annotated, Literal, Sequence

from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    aggregate: Annotated[list, operator.add]
    # Branching key set by node a
    which: str

def a(state: State):
    print(f'Adding "A" to {state["aggregate"]}')
    return {"aggregate": ["A"], "which": "c"}

def b(state: State):
    print(f'Adding "B" to {state["aggregate"]}')
    return {"aggregate": ["B"]}

def c(state: State):
    print(f'Adding "C" to {state["aggregate"]}')
    return {"aggregate": ["C"]}

builder = StateGraph(State)
builder.add_node(a)
builder.add_node(b)
builder.add_node(c)
builder.add_edge(START, "a")
builder.add_edge("b", END)
builder.add_edge("c", END)

def conditional_edge(state: State) -> Literal["b", "c"]:
    # Fill in arbitrary logic here that uses the state
    # to determine the next node
    return state["which"]

builder.add_conditional_edges("a", conditional_edge)

graph = builder.compile()
```

```python
result = graph.invoke({"aggregate": []})
print(result)
```

```
Adding "A" to []
Adding "C" to ['A']
{'aggregate': ['A', 'C'], 'which': 'c'}
```

!!! tip

    조건부 에지는 여러 목적지 노드로 라우팅할 수 있습니다. 예를 들면 다음과 같습니다.

    ```python
    def route_bc_or_cd(state: State) -> Sequence[str]:
        if state["which"] == "cd":
            return ["c", "d"]
        return ["b", "c"]
    ```

## 루프 만들고 제어하기

루프에는 멈출 방법이 필요합니다. 일반적인 패턴은 종료 조건이 충족되면 [END](graph-api.md#end-node)로 라우팅하는 [조건부 에지](graph-api.md#conditional-edges)입니다.

호출하거나 스트리밍할 때 재귀 한도를 설정할 수도 있습니다. 이 한도는 LangGraph가 오류를 발생시키기 전에 허용되는 [슈퍼스텝](graph-api.md#super-steps) 수입니다. [재귀 한도 개념](graph-api.md#recursion-limit)을 참고하세요.

다음 예제는 간단한 반복 그래프를 사용합니다. 노드 `a`는 (`a`로 되돌아오는) `b`로 계속 진행하거나 종료합니다.

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    startNode([START]) --> a[a]
    a -.-> b[b]
    a -.-> endNode([END])
    b --> a

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
    class a,b process
    class startNode,endNode terminal
```

점선 에지는 조건부 경로입니다.

!!! tip

    한도에 도달한 뒤 `GraphRecursionError`를 잡으려면 [재귀 한도 적용하기](#impose-a-recursion-limit)를, 한도에 도달하기 전에 완료 경로로 라우팅하려면 [RemainingSteps로 재귀 처리하기](#handle-recursion-with-remainingsteps)를 참고하세요.

종료 조건을 담은 조건부 에지를 추가합니다.

```python
builder = StateGraph(State)
builder.add_node(a)
builder.add_node(b)

def route(state: State) -> Literal["b", END]:
    if termination_condition(state):
        return END
    else:
        return "b"

builder.add_edge(START, "a")
builder.add_conditional_edges("a", route)
builder.add_edge("b", "a")
graph = builder.compile()
```

재귀 한도를 제어하려면 설정에 `"recursion_limit"`를 지정합니다. 한도를 넘으면 `GraphRecursionError`가 발생하며, 이를 잡아 처리할 수 있습니다.

```python
from langgraph.errors import GraphRecursionError

try:
    graph.invoke(inputs, {"recursion_limit": 3})
except GraphRecursionError:
    print("Recursion Error")
```

간단한 루프가 있는 그래프를 정의합니다. 조건부 에지가 종료 조건을 구현합니다.

```python
import operator
from typing import Annotated, Literal

from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    # The operator.add reducer fn makes this append-only
    aggregate: Annotated[list, operator.add]

def a(state: State):
    print(f'Node A sees {state["aggregate"]}')
    return {"aggregate": ["A"]}

def b(state: State):
    print(f'Node B sees {state["aggregate"]}')
    return {"aggregate": ["B"]}

# Define nodes
builder = StateGraph(State)
builder.add_node(a)
builder.add_node(b)

# Define edges
def route(state: State) -> Literal["b", END]:
    if len(state["aggregate"]) < 7:
        return "b"
    else:
        return END

builder.add_edge(START, "a")
builder.add_conditional_edges("a", route)
builder.add_edge("b", "a")
graph = builder.compile()
```

이 아키텍처는 노드 `"a"`가 도구를 호출하는 모델이고 노드 `"b"`가 도구를 나타내는 [ReAct 에이전트](workflows-agents.md)와 비슷합니다.

`route` 조건부 에지는 `"aggregate"` 리스트가 임계 길이를 넘으면 실행을 끝냅니다.

그래프를 호출하면 그 조건이 충족될 때까지 노드 `"a"`와 `"b"`를 번갈아 실행합니다.

```python
graph.invoke({"aggregate": []})
```

```
Node A sees []
Node B sees ['A']
Node A sees ['A', 'B']
Node B sees ['A', 'B', 'A']
Node A sees ['A', 'B', 'A', 'B']
Node B sees ['A', 'B', 'A', 'B', 'A']
Node A sees ['A', 'B', 'A', 'B', 'A', 'B']
```

### 재귀 한도 적용하기

종료 조건이 보장되지 않으면 그래프의 [재귀 한도](graph-api.md#recursion-limit)를 설정합니다. LangGraph는 그만큼의 [슈퍼스텝](graph-api.md#super-steps) 뒤에 `GraphRecursionError`를 발생시킵니다. 예외를 잡아 처리하세요.

```python
from langgraph.errors import GraphRecursionError

try:
    graph.invoke({"aggregate": []}, {"recursion_limit": 4})
except GraphRecursionError:
    print("Recursion Error")
```

```
Node A sees []
Node B sees ['A']
Node A sees ['A', 'B']
Node B sees ['A', 'B', 'A']
Node A sees ['A', 'B', 'A', 'B']
Recursion Error
```

??? note "확장 예제: 분기가 있는 루프"

    더 복잡한 루프는 한 단계를 두 노드로 팬아웃합니다.

    ```mermaid
    %%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
    flowchart LR
        startNode([START]) --> a[a]
        a -.-> b[b]
        a -.-> endNode([END])
        b --> c[c]
        b --> d[d]
        c --> a
        d --> a

        classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
        classDef terminal fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#030710
        class a,b,c,d process
        class startNode,endNode terminal
    ```

    점선 에지는 `a`에서 나가는 조건부 경로입니다.

    ```python
    import operator
    from typing import Annotated, Literal

    from typing_extensions import TypedDict

    from langgraph.graph import END, START, StateGraph

    class State(TypedDict):
        aggregate: Annotated[list, operator.add]

    def a(state: State):
        print(f'Node A sees {state["aggregate"]}')
        return {"aggregate": ["A"]}

    def b(state: State):
        print(f'Node B sees {state["aggregate"]}')
        return {"aggregate": ["B"]}

    def c(state: State):
        print(f'Node C sees {state["aggregate"]}')
        return {"aggregate": ["C"]}

    def d(state: State):
        print(f'Node D sees {state["aggregate"]}')
        return {"aggregate": ["D"]}

    builder = StateGraph(State)
    builder.add_node(a)
    builder.add_node(b)
    builder.add_node(c)
    builder.add_node(d)

    def route(state: State) -> Literal["b", END]:
        if len(state["aggregate"]) < 7:
            return "b"
        else:
            return END

    builder.add_edge(START, "a")
    builder.add_conditional_edges("a", route)
    builder.add_edge("b", "c")
    builder.add_edge("b", "d")
    builder.add_edge(["c", "d"], "a")
    graph = builder.compile()
    ```

    이 그래프는 [슈퍼스텝](graph-api.md#super-steps)의 루프입니다. 노드 A, 이어서 B, 그다음 동시에 실행되는 C와 D를 거쳐 다시 A로 돌아갑니다. 리스트 형태의 에지는 `"a"`로 돌아가기 전에 `"c"`와 `"d"`를 모두 기다립니다. 리스트 형태의 에지가 같은 노드로 들어오는 개별 에지와 어떻게 다른지는 [노드 실행 지연하기](#defer-node-execution)를 참고하세요.

    재귀 한도 없이 호출하면 종료 조건에 도달하기 전에 두 바퀴를 온전히 완료합니다.

    ```python
    result = graph.invoke({"aggregate": []})
    ```

    ```
    Node A sees []
    Node B sees ['A']
    Node D sees ['A', 'B']
    Node C sees ['A', 'B']
    Node A sees ['A', 'B', 'C', 'D']
    Node B sees ['A', 'B', 'C', 'D', 'A']
    Node D sees ['A', 'B', 'C', 'D', 'A', 'B']
    Node C sees ['A', 'B', 'C', 'D', 'A', 'B']
    Node A sees ['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D']
    ```

    재귀 한도를 4로 설정하면 한 바퀴가 슈퍼스텝 4개이므로 한 바퀴만 완료됩니다.

    ```python
    from langgraph.errors import GraphRecursionError

    try:
        result = graph.invoke({"aggregate": []}, {"recursion_limit": 4})
    except GraphRecursionError:
        print("Recursion Error")
    ```

    ```
    Node A sees []
    Node B sees ['A']
    Node C sees ['A', 'B']
    Node D sees ['A', 'B']
    Node A sees ['A', 'B', 'C', 'D']
    Recursion Error
    ```

### 재귀 카운터 접근과 처리

노드는 실행 메타데이터에서 현재 단계를 읽을 수 있습니다. 한도에 도달하기 전에 대응하는 데 사용하세요.

```python
from langchain_core.runnables import RunnableConfig

def my_node(state: dict, config: RunnableConfig) -> dict:
    current_step = config["metadata"]["langgraph_step"]
    print(f"Currently on step: {current_step}")
    return state
```

#### RemainingSteps로 재귀 처리하기

`RemainingSteps`는 재귀 한도까지 남은 단계 수를 나타내는 Python 전용 관리 값입니다. LangGraph가 `GraphRecursionError`를 발생시키기 전에 완료 경로로 라우팅하는 데 사용합니다.

```python
import operator
from typing import Annotated, Literal

from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.managed.is_last_step import RemainingSteps

class State(TypedDict):
    messages: Annotated[list, operator.add]
    remaining_steps: RemainingSteps

def reasoning_node(state: State) -> dict:
    remaining = state["remaining_steps"]
    if remaining <= 2:
        return {"messages": ["Approaching limit, wrapping up..."]}
    return {"messages": ["thinking..."]}

def route_decision(state: State) -> Literal["reasoning_node", "fallback_node"]:
    if state["remaining_steps"] <= 2:
        return "fallback_node"
    return "reasoning_node"

def fallback_node(state: State) -> dict:
    return {"messages": ["Reached complexity limit, providing best effort answer"]}

builder = StateGraph(State)
builder.add_node("reasoning_node", reasoning_node)
builder.add_node("fallback_node", fallback_node)
builder.add_edge(START, "reasoning_node")
builder.add_conditional_edges("reasoning_node", route_decision)
builder.add_edge("fallback_node", END)
graph = builder.compile()

result = graph.invoke({"messages": []}, {"recursion_limit": 10})
```

`RemainingSteps`로 그래프 안에서 한도를 처리하거나, 그래프 바깥에서 `GraphRecursionError`를 잡습니다.

| 접근법 | 감지 시점 | 처리 | 제어 흐름 |
| --- | --- | --- | --- |
| 선제적(`RemainingSteps`) | 한도 도달 전 | 그래프 안에서 조건부 라우팅으로 처리 | 그래프가 완료 경로로 계속 진행 |
| 반응적(`GraphRecursionError`) | 한도 도달 후 | 그래프 바깥의 `try` / `except`에서 처리 | 그래프 실행이 멈춤 |

관련 메타데이터 키로는 `langgraph_node`, `langgraph_triggers`, `langgraph_path`, `langgraph_checkpoint_ns`가 있습니다.

## 비동기

비동기는 [IO 바운드](https://en.wikipedia.org/wiki/I/O_bound) 작업을 동시에 실행할 수 있을 때 도움이 됩니다. 동기 그래프를 비동기로 바꾸려면 다음과 같이 합니다.

1. `def` 대신 `async def`로 노드를 정의합니다.
2. 그 노드 안의 비동기 호출에 `await`를 사용합니다.
3. `.ainvoke`나 `.astream`으로 호출합니다.

많은 LangChain 객체는 동기 메서드의 비동기 버전을 가진 [Runnable](https://reference.langchain.com/python/langchain-core/runnables/base/Runnable) 프로토콜을 구현합니다. 비동기 스트리밍 예제는 [스트리밍 안내서](streaming.md)를 참고하세요.

## 함께 보기

- [Graph API 개요](graph-api.md)
- [Send와 Command 사용하기](graph-api-send-command.md)
- [노드 설정](graph-api-nodes.md)
- [그래프 시각화하기](graph-api-visualize.md)
- [스트리밍](streaming.md)
