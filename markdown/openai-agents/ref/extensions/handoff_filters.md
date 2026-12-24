<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/handoff_filters/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Handoff filters`

<a id="agents.extensions.handoff_filters"></a>

편의를 위한 일반적인 핸드오프 입력 필터를 담고 있습니다.

### `remove_all_tools` {#agents.extensions.handoff_filters.remove_all_tools}

```python
remove_all_tools(handoff_input_data: HandoffInputData) -> HandoffInputData
```

파일 검색, 웹 검색, 함수 호출+출력 등 모든 도구 항목을 필터링하여 제거합니다.

소스 코드: [`agents/extensions/handoff_filters.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/handoff_filters.py#L33-L56)

<a id="agents.handoffs.history.nest_handoff_history"></a>

### `nest_handoff_history` {#agents.extensions.handoff_filters.nest_handoff_history}

```python
nest_handoff_history(
    handoff_input_data: HandoffInputData,
    *,
    history_mapper: HandoffHistoryMapper | None = None,
) -> HandoffInputData
```

민감한 데이터를 제거하지 않고 다음 에이전트를 위해 이전 대화록을 요약합니다.

대화록은 ``input_history``, ``pre_handoff_items``, ``new_items``로 만들어집니다. 기존 ``input_items`` 재정의는 무시됩니다. 따라서 이 소스 필드의 도구 인수와 출력이 생성된 요약 텍스트에 남을 수 있습니다.

이 함수를 호출하기 전에 세 가지 소스 필드를 모두 정제하거나, 중첩된 결과를 전달하기 전에 반환된 ``input_history``를 정제하세요. 반환된 기록을 정제하면 원래 ``new_items``를 세션 기록에 계속 사용할 수 있습니다. ``input_items``만 필터링해서는 민감한 콘텐츠가 중첩된 기록에 들어가는 것을 막을 수 없습니다.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L83-L104)

<a id="agents.handoffs.history.default_handoff_history_mapper"></a>

### `default_handoff_history_mapper` {#agents.extensions.handoff_filters.default_handoff_history_mapper}

```python
default_handoff_history_mapper(
    transcript: list[TResponseInputItem],
) -> list[TResponseInputItem]
```

대화록을 요약하는 단일 어시스턴트 메시지를 반환합니다.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L321-L327)

