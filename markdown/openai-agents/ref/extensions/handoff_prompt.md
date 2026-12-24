<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/handoff_prompt/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Handoff prompt`

<a id="agents.extensions.handoff_prompt"></a>

### `RECOMMENDED_PROMPT_PREFIX` {#agents.extensions.handoff_prompt.RECOMMENDED_PROMPT_PREFIX}

`module-attribute`

```python
RECOMMENDED_PROMPT_PREFIX = '# System context\nYou are part of a multi-agent system called the Agents SDK, designed to make agent coordination and execution easy. Agents uses two primary abstraction: **Agents** and **Handoffs**. An agent encompasses instructions and tools and can hand off a conversation to another agent when appropriate. Handoffs are achieved by calling a handoff function, generally named `transfer_to_<agent_name>`. Transfers between agents are handled seamlessly in the background; do not mention or draw attention to these transfers in your conversation with the user.\n'
```

### `prompt_with_handoff_instructions` {#agents.extensions.handoff_prompt.prompt_with_handoff_instructions}

```python
prompt_with_handoff_instructions(prompt: str) -> str
```

핸드오프를 사용하는 에이전트를 위해 프롬프트에 권장 instructions를 추가합니다.

소스 코드: [`agents/extensions/handoff_prompt.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/handoff_prompt.py#L15-L19)

