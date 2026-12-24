<!-- 원문: https://docs.langchain.com/oss/python/langgraph/errors/GRAPH_RECURSION_LIMIT | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# GRAPH_RECURSION_LIMIT

LangGraph [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)가 중지 조건에 도달하기 전에 최대 단계 수에 도달했습니다.
이는 보통 아래 예제와 같은 코드로 인한 무한 루프 때문입니다.

```python
from typing import TypedDict

from langgraph.graph import StateGraph

class State(TypedDict):
    some_key: str

builder = StateGraph(State)
builder.add_node("a", ...)
builder.add_node("b", ...)
builder.add_edge("a", "b")
builder.add_edge("b", "a")
...

graph = builder.compile()
```

하지만 복잡한 그래프는 자연스럽게 기본 한도에 도달할 수도 있습니다.

## 문제 해결

* 그래프가 여러 번 반복될 것으로 예상하지 않는다면 순환이 있을 가능성이 높습니다. 로직에 무한 루프가 있는지 확인하세요.

* 그래프가 복잡하다면 그래프를 호출할 때 다음과 같이 `config` 객체에 더 큰 `recursion_limit` 값을 전달할 수 있습니다.

```python
graph.invoke({...}, {"recursion_limit": 1000})
```
