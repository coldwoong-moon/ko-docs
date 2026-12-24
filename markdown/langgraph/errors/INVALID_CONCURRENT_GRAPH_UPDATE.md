<!-- 원문: https://docs.langchain.com/oss/python/langgraph/errors/INVALID_CONCURRENT_GRAPH_UPDATE | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# INVALID_CONCURRENT_GRAPH_UPDATE

LangGraph [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)가 동시 업데이트를 지원하지 않는 상태 프로퍼티에 대해 여러 노드로부터 동시 업데이트를 받았습니다.

이런 일이 발생하는 한 가지 경우는 그래프에서 [팬아웃](../graph-api-send-command.md#use-send-for-map-reduce)이나 다른 병렬 실행을 사용하면서 다음과 같이 그래프를 정의했을 때입니다.

```python hl_lines="6"
from typing import TypedDict

from langgraph.graph import START, StateGraph

class State(TypedDict):
    some_key: str

def node(state: State):
    return {"some_key": "some_string_value"}

def other_node(state: State):
    return {"some_key": "some_string_value"}

builder = StateGraph(State)
builder.add_node(node)
builder.add_node(other_node)
builder.add_edge(START, "node")
builder.add_edge(START, "other_node")
graph = builder.compile()
```

위 그래프의 노드가 `{ "some_key": "some_string_value" }`를 반환하면 `"some_key"`의 상태 값을 `"some_string_value"`로 덮어씁니다.
하지만 한 단계 안의 팬아웃 등에서 여러 노드가 `"some_key"`의 값을 반환하면, 내부 상태를 어떻게 업데이트할지 불확실하므로 그래프가 이 오류를 던집니다.

이를 해결하려면 여러 값을 결합하는 리듀서를 정의하세요.

```python hl_lines="5 6 9 10 13"
import operator
from typing import Annotated

class State(TypedDict):
    # The operator.add reducer fn makes this append-only
    some_key: Annotated[list, operator.add]

def node(state: State):
    # operator.add concatenates lists, so each update is a list
    return {"some_key": ["some_string_value"]}

def other_node(state: State):
    return {"some_key": ["some_string_value"]}
```

이렇게 하면 병렬로 실행되는 여러 노드가 반환한 같은 키를 처리하는 로직을 정의할 수 있습니다.

## 문제 해결

다음 방법이 이 오류를 해결하는 데 도움이 될 수 있습니다.

* 그래프가 노드를 병렬로 실행한다면 관련 상태 키를 리듀서와 함께 정의했는지 확인하세요.
