<!-- 원문: https://docs.langchain.com/oss/python/langgraph/errors/INVALID_GRAPH_NODE_RETURN_VALUE | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# INVALID_GRAPH_NODE_RETURN_VALUE

LangGraph [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)가 노드에서 dict가 아닌 반환 타입을 받았습니다. 예를 들면 다음과 같습니다.

```python
from typing import TypedDict

from langgraph.graph import StateGraph

class State(TypedDict):
    some_key: str

def bad_node(state: State):
    # Should return a dict with a value for "some_key", not a list
    return ["whoops"]

builder = StateGraph(State)
builder.add_node(bad_node)
...

graph = builder.compile()
```

위 그래프를 호출하면 다음과 같은 오류가 발생합니다.

```python
graph.invoke({ "some_key": "someval" });
```

```
InvalidUpdateError: Expected dict, got ['whoops']
For troubleshooting, visit: https://docs.langchain.com/oss/python/langgraph/errors/INVALID_GRAPH_NODE_RETURN_VALUE
```

그래프의 노드는 상태에 정의된 키를 하나 이상 담은 dict를 반환해야 합니다.

## 문제 해결

다음 방법이 이 오류를 해결하는 데 도움이 될 수 있습니다.

* 노드에 복잡한 로직이 있다면 모든 코드 경로가 정의된 상태에 맞는 dict를 반환하는지 확인하세요.
