<!-- 원문: https://docs.langchain.com/oss/python/langgraph/errors/MISSING_CHECKPOINTER | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# MISSING_CHECKPOINTER

체크포인터를 제공하지 않고 LangGraph의 내장 지속성을 사용하려고 했습니다.

[`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)의 `compile()` 메서드나 [`@entrypoint`](https://reference.langchain.com/python/langgraph/func/entrypoint)에 `checkpointer`가 없을 때 발생합니다.

## 문제 해결

다음 방법이 이 오류를 해결하는 데 도움이 될 수 있습니다.

- 체크포인터를 초기화해 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)의 `compile()` 메서드나 [`@entrypoint`](https://reference.langchain.com/python/langgraph/func/entrypoint)에 전달합니다.

```python
from langgraph.checkpoint.memory import InMemorySaver
checkpointer = InMemorySaver()

# Graph API
from langgraph.graph import StateGraph
graph = StateGraph(...).compile(checkpointer=checkpointer)

# Functional API
from langgraph.func import entrypoint
@entrypoint(checkpointer=checkpointer)
def workflow(messages: list[str]) -> str:
    ...
```

- 체크포인터를 직접 구현하거나 설정할 필요가 없도록 LangGraph API를 사용합니다. API가 모든 지속성 인프라를 대신 처리합니다.

## 관련 문서

- [지속성](../persistence.md)에 대해 더 읽어 보세요.
