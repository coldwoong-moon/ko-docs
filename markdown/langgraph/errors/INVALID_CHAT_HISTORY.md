<!-- 원문: https://docs.langchain.com/oss/python/langgraph/errors/INVALID_CHAT_HISTORY | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# INVALID_CHAT_HISTORY

이 오류는 미리 만들어진 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에서 `call_model` 그래프 노드가 잘못된 형식의 메시지 리스트를 받을 때 발생합니다. 구체적으로는 `tool_calls`가 있는 `AIMessages`(LLM이 도구 호출을 요청)에 대응하는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)(LLM에 돌려줄 도구 호출 결과)가 없을 때 형식이 잘못된 것입니다.

이 오류가 나타나는 이유는 몇 가지가 있을 수 있습니다.

1. 그래프를 호출할 때 잘못된 형식의 메시지 리스트를 직접 전달했습니다. 예: `graph.invoke({'messages': [AIMessage(..., tool_calls=[...])]})`
2. 그래프가 `tools` 노드에서 업데이트(즉 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)의 리스트)를 받기 전에 중단되었고, None이나 ToolMessage가 아닌 입력으로 그래프를 호출했습니다. 예: `graph.invoke({'messages': [HumanMessage(...)]}, config)`.
    이 인터럽트는 다음 중 하나의 방식으로 발생했을 수 있습니다.

    * `create_agent`에서 `interrupt_before = ['tools']`를 직접 설정했습니다
    * 도구 중 하나가 [`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode)(`"tools"`)에서 처리되지 않은 오류를 발생시켰습니다

## 문제 해결

이 문제를 해결하려면 다음 중 하나를 수행하세요.

1. 잘못된 형식의 메시지 리스트로 그래프를 호출하지 않습니다
2. (수동이든 오류 때문이든) 인터럽트가 발생한 경우에는 다음과 같이 할 수 있습니다.

* 기존 도구 호출과 일치하는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 객체를 제공하고 `graph.invoke({'messages': [ToolMessage(...)]})`를 호출합니다.
    **참고**: 이렇게 하면 메시지가 이력에 추가되고 그래프가 START 노드부터 실행됩니다.

    * 상태를 직접 업데이트하고 인터럽트에서 그래프를 재개합니다.

        1. `graph.get_state(config)`로 그래프 상태에서 가장 최근 메시지 리스트를 가져옵니다
        2. 응답되지 않은 도구 호출을 AIMessage에서 제거하도록 메시지 리스트를 수정하거나

응답되지 않은 도구 호출과 일치하는 `tool_call_ids`를 가진 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 객체를 추가합니다 3. 수정한 메시지 리스트로 `graph.update_state(config, {'messages': ...})`를 호출합니다 4. 그래프를 재개합니다. 예: `graph.invoke(None, config)` 호출
