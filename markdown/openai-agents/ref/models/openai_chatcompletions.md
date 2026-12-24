<!-- 원문: https://openai.github.io/openai-agents-python/ref/models/openai_chatcompletions/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `OpenAI Chat Completions model`

<a id="agents.models.openai_chatcompletions"></a>

### `OpenAIChatCompletionsModel` {#agents.models.openai_chatcompletions.OpenAIChatCompletionsModel}

기반 클래스: `Model`

Chat Completions API를 Agents SDK에 맞게 조정합니다.

제공자가 텍스트, 거부, 도구 호출을 반환하지 않을 때 ``content_filter``와 ``content_filter:<reason>``을 거부로 취급하려면 이 모델에 ``recognize_extended_content_filter=True``를 설정하세요. 이는 메시지나 델타가 누락된 경우를 포함하며, 비스트리밍, 스트리밍, 버퍼링된 스트리밍에 적용됩니다. ``OTHER`` 같은 알려진 차단 코드는 거부에 나타납니다. 다른 접미사는 생략됩니다.

기본적으로 어댑터는 메시지가 있지만 비어 있거나 스트림이 텍스트, 거부, 도구 호출을 생성하지 않는 경우에만 접미사 없는 ``content_filter``에 대해 거부를 합성합니다. 비스트리밍에서 메시지가 누락된 경우에는 빈 출력을 유지합니다.

소스 코드: [`agents/models/openai_chatcompletions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_chatcompletions.py#L56-L867)

<a id="agents.models.interface.Model.get_default_model_settings"></a>

#### `get_default_model_settings` {#agents.models.openai_chatcompletions.OpenAIChatCompletionsModel.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings | None
```

이 모델의 기본값을 반환하거나, 에이전트의 암시적 기본값을 유지하려면 None을 반환합니다.

기본 구현은 문자열 ``model`` 이름을 노출하는 어댑터를 인식합니다. 네임스페이스가 포함된 식별자를 사용하는 어댑터는 표준 모델 이름을 사용하여 이를 재정의할 수 있습니다. 명시적인 에이전트 설정과 명시적인 모델 선택이 이 훅보다 우선합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L47-L57)

<a id="agents.models.interface.Model.close"></a>

#### `close` {#agents.models.openai_chatcompletions.OpenAIChatCompletionsModel.close}

`async`

```python
close() -> None
```

모델이 보유한 모든 리소스를 해제합니다.

지속 연결을 유지하는 모델은 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L74-L80)

#### `stream_response` {#agents.models.openai_chatcompletions.OpenAIChatCompletionsModel.stream_response}

`async`

```python
stream_response(
    system_instructions: str | None,
    input: str | list[TResponseInputItem],
    model_settings: ModelSettings,
    tools: list[Tool],
    output_schema: AgentOutputSchemaBase | None,
    handoffs: list[Handoff],
    tracing: ModelTracing,
    previous_response_id: str | None = None,
    conversation_id: str | None = None,
    prompt: ResponsePromptParam | None = None,
) -> AsyncIterator[TResponseStreamEvent]
```

생성되는 대로 부분 메시지와 사용량 정보를 산출합니다.

소스 코드: [`agents/models/openai_chatcompletions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_chatcompletions.py#L476-L583)

