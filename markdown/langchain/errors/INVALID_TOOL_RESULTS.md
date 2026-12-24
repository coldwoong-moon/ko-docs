<!-- 원문: https://docs.langchain.com/oss/python/langchain/errors/INVALID_TOOL_RESULTS | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# INVALID_TOOL_RESULTS

!!! note

    현재 `langchainjs`(JavaScript/TypeScript)에서만 사용됩니다.

이 오류는 도구 호출 작업 중에 일치하지 않거나, 부족하거나, 지나치게 많은 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 객체를 모델에 전달하면 발생합니다.

이 오류는 기본적인 요구 사항에서 비롯됩니다. `tool_calls`가 있는 어시스턴트 메시지 다음에는 각 `tool_call_id`에 응답하는 도구 메시지가 와야 합니다.

모델이 도구 호출이 있는 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)를 반환하면, 각 도구 호출마다 `tool_call_id` 값이 일치하는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)를 정확히 하나씩 제공해야 합니다.

## 일반적인 원인

* **부족한 응답**: 모델이 도구 실행을 두 번 요청했는데 응답 메시지를 하나만 제공하면 모델이 불완전한 메시지 체인을 거부합니다
* **중복된 응답**: 같은 도구 호출 ID에 여러 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 객체를 제공하면 거부되며, 일치하지 않는 ID가 있어도 마찬가지입니다
* **고아 도구 메시지**: 도구 호출이 담긴 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)가 앞에 없는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)를 보내면 프로토콜 요구 사항에 위배됩니다

문제가 되는 패턴의 예는 다음과 같습니다.

```python
# Model requests two tool calls
response_message.tool_calls  # Returns 2 calls

# But only one ToolMessage provided
chat_history.append(ToolMessage(
    content=str(tool_response),
    tool_call_id=tool_call.get("id")
))

model_with_tools.invoke(chat_history)
```

## 문제 해결

이 오류를 해결하려면 다음과 같이 합니다.

* **일치하는 쌍의 수 세기**: 앞에 있는 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)의 도구 호출마다 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)가 하나씩 있는지 확인합니다
* **ID 확인하기**: 각 `ToolMessage.tool_call_id`가 실제 도구 호출 식별자와 일치하는지 확인합니다
