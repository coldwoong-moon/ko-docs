<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/models/litellm_model/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `LiteLLM Model`

<a id="agents.extensions.models.litellm_model"></a>

### `InternalChatCompletionMessage` {#agents.extensions.models.litellm_model.InternalChatCompletionMessage}

기반 클래스: `ChatCompletionMessage`

원래 모델을 수정하지 않고 reasoning_content와 thinking_blocks를 전달하기 위한 내부 서브클래스입니다.

소스 코드: [`agents/extensions/models/litellm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_model.py#L134-L140)

### `InternalToolCall` {#agents.extensions.models.litellm_model.InternalToolCall}

기반 클래스: `ChatCompletionMessageFunctionToolCall`

원래 모델을 수정하지 않고 제공자별 메타데이터(예: Gemini thought signature)를 전달하기 위한 내부 서브클래스입니다.

소스 코드: [`agents/extensions/models/litellm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_model.py#L143-L149)

### `LitellmModel` {#agents.extensions.models.litellm_model.LitellmModel}

기반 클래스: `Model`

이 클래스를 사용하면 LiteLLM을 통해 모든 모델을 사용할 수 있습니다. LiteLLM을 사용하면 OpenAPI, Anthropic, Gemini, Mistral 및 기타 여러 모델에 접근할 수 있습니다. 지원되는 모델은 다음을 참고하세요: [litellm 모델](https://docs.litellm.ai/docs/providers).

소스 코드: [`agents/extensions/models/litellm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_model.py#L152-L938)

<a id="agents.models.interface.Model.close"></a>

#### `close` {#agents.extensions.models.litellm_model.LitellmModel.close}

`async`

```python
close() -> None
```

모델이 보유한 모든 리소스를 해제합니다.

지속 연결을 유지하는 모델은 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L74-L80)

#### `get_default_model_settings` {#agents.extensions.models.litellm_model.LitellmModel.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings
```

지원되는 라우팅 네임스페이스에 담긴 OpenAI 모델 ID를 인식합니다.

소스 코드: [`agents/extensions/models/litellm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_model.py#L170-L173)

### `LitellmConverter` {#agents.extensions.models.litellm_model.LitellmConverter}

소스 코드: [`agents/extensions/models/litellm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_model.py#L941-L1069)

#### `convert_message_to_openai` {#agents.extensions.models.litellm_model.LitellmConverter.convert_message_to_openai}

`classmethod`

```python
convert_message_to_openai(
    message: litellm.types.utils.Message,
    model: str | None = None,
) -> ChatCompletionMessage
```

LiteLLM 메시지를 OpenAI ChatCompletionMessage 형식으로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `message` | `litellm.types.utils.Message` | 변환할 LiteLLM 메시지입니다. | *필수* |
| `model` | `str \| None` | 변환 대상 모델입니다. 제공자별 변환을 처리하는 데 사용됩니다. | `None` |

소스 코드: [`agents/extensions/models/litellm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_model.py#L942-L1008)

