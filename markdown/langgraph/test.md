<!-- 원문: https://docs.langchain.com/oss/python/langgraph/test | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트

LangGraph 에이전트의 프로토타입을 만든 뒤에는 테스트를 추가하는 것이 자연스러운 다음 단계입니다. 이 안내서에서는 단위 테스트를 작성할 때 쓸 수 있는 유용한 패턴을 다룹니다.

이 안내서는 LangGraph 전용이며 사용자 지정 구조를 가진 그래프와 관련된 상황을 다룹니다. 이제 막 시작했다면 LangChain에 내장된 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용하는 [테스트](https://docs.langchain.com/oss/python/langchain/test)를 대신 확인하세요.

## 사전 준비

먼저 [`pytest`](https://docs.pytest.org/)가 설치되어 있는지 확인하세요.

```bash
$ pip install -U pytest
```

## 시작하기

많은 LangGraph 에이전트는 상태에 의존하므로, 그래프를 사용하는 각 테스트 전에 그래프를 만들고 테스트 안에서 새 체크포인터 인스턴스로 컴파일하는 패턴이 유용합니다.

아래 예제는 `node1`과 `node2`를 차례로 거치는 단순한 선형 그래프에서 이 방법이 어떻게 작동하는지 보여 줍니다. 각 노드는 하나의 상태 키 `my_key`를 업데이트합니다.

```python
import pytest

from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

def create_graph() -> StateGraph:
    class MyState(TypedDict):
        my_key: str

    graph = StateGraph(MyState)
    graph.add_node("node1", lambda state: {"my_key": "hello from node1"})
    graph.add_node("node2", lambda state: {"my_key": "hello from node2"})
    graph.add_edge(START, "node1")
    graph.add_edge("node1", "node2")
    graph.add_edge("node2", END)
    return graph

def test_basic_agent_execution() -> None:
    checkpointer = MemorySaver()
    graph = create_graph()
    compiled_graph = graph.compile(checkpointer=checkpointer)
    result = compiled_graph.invoke(
        {"my_key": "initial_value"},
        config={"configurable": {"thread_id": "1"}}
    )
    assert result["my_key"] == "hello from node2"
```

## 개별 노드와 에지 테스트하기

컴파일된 LangGraph 에이전트는 각 노드에 대한 참조를 `graph.nodes`로 노출합니다. 이를 활용해 에이전트의 개별 노드를 테스트할 수 있습니다. 이 방법은 그래프를 컴파일할 때 전달한 체크포인터를 거치지 않는다는 점에 유의하세요.

```python
import pytest

from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

def create_graph() -> StateGraph:
    class MyState(TypedDict):
        my_key: str

    graph = StateGraph(MyState)
    graph.add_node("node1", lambda state: {"my_key": "hello from node1"})
    graph.add_node("node2", lambda state: {"my_key": "hello from node2"})
    graph.add_edge(START, "node1")
    graph.add_edge("node1", "node2")
    graph.add_edge("node2", END)
    return graph

def test_individual_node_execution() -> None:
    # Will be ignored in this example
    checkpointer = MemorySaver()
    graph = create_graph()
    compiled_graph = graph.compile(checkpointer=checkpointer)
    # Only invoke node 1
    result = compiled_graph.nodes["node1"].invoke(
        {"my_key": "initial_value"},
    )
    assert result["my_key"] == "hello from node1"
```

## 부분 실행

더 큰 그래프로 이루어진 에이전트에서는 전체 흐름을 처음부터 끝까지 테스트하기보다 에이전트 안의 일부 실행 경로만 테스트하고 싶을 수 있습니다. 경우에 따라서는 [이런 부분을 서브그래프로 재구성](use-subgraphs.md)하는 것이 의미상 알맞을 수 있으며, 그러면 평소처럼 독립적으로 호출할 수 있습니다.

하지만 에이전트 그래프의 전체 구조를 바꾸고 싶지 않다면, LangGraph의 지속성 메커니즘을 사용해 원하는 구간이 시작되기 직전에 에이전트가 멈춰 있고 구간이 끝나면 다시 멈추는 상태를 흉내 낼 수 있습니다. 단계는 다음과 같습니다.

1. 체크포인터를 지정해 에이전트를 컴파일합니다(테스트에는 인메모리 체크포인터 [`InMemorySaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.memory.InMemorySaver)로 충분합니다).
2. 테스트를 시작하려는 노드 *앞의* 노드 이름을 [`as_node`](use-time-travel.md#from-a-specific-node) 매개변수로 설정해 에이전트의 [`update_state`](use-time-travel.md) 메서드를 호출합니다.
3. 상태를 업데이트할 때 사용한 것과 같은 `thread_id`와, 멈추려는 노드 이름으로 설정한 `interrupt_after` 매개변수로 에이전트를 호출합니다.

다음은 선형 그래프에서 두 번째와 세 번째 노드만 실행하는 예제입니다.

```python
import pytest

from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

def create_graph() -> StateGraph:
    class MyState(TypedDict):
        my_key: str

    graph = StateGraph(MyState)
    graph.add_node("node1", lambda state: {"my_key": "hello from node1"})
    graph.add_node("node2", lambda state: {"my_key": "hello from node2"})
    graph.add_node("node3", lambda state: {"my_key": "hello from node3"})
    graph.add_node("node4", lambda state: {"my_key": "hello from node4"})
    graph.add_edge(START, "node1")
    graph.add_edge("node1", "node2")
    graph.add_edge("node2", "node3")
    graph.add_edge("node3", "node4")
    graph.add_edge("node4", END)
    return graph

def test_partial_execution_from_node2_to_node3() -> None:
    checkpointer = MemorySaver()
    graph = create_graph()
    compiled_graph = graph.compile(checkpointer=checkpointer)
    compiled_graph.update_state(
        config={
          "configurable": {
            "thread_id": "1"
          }
        },
        # The state passed into node 2 - simulating the state at
        # the end of node 1
        values={"my_key": "initial_value"},
        # Update saved state as if it came from node 1
        # Execution will resume at node 2
        as_node="node1",
    )
    result = compiled_graph.invoke(
        # Resume execution by passing None
        None,
        config={"configurable": {"thread_id": "1"}},
        # Stop after node 3 so that node 4 doesn't run
        interrupt_after="node3",
    )
    assert result["my_key"] == "hello from node3"
```
