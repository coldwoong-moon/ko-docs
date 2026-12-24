<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/models/any_llm_model/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Any Llm Model`

<a id="agents.extensions.models.any_llm_model"></a>

### `InternalChatCompletionMessage` {#agents.extensions.models.any_llm_model.InternalChatCompletionMessage}

기반 클래스: `ChatCompletionMessage`

정규화된 추론 필드를 전달하는 데 사용되는 내부 래퍼입니다.

소스 코드: [`agents/extensions/models/any_llm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/any_llm_model.py#L86-L90)

### `AnyLLMModel` {#agents.extensions.models.any_llm_model.AnyLLMModel}

기반 클래스: `Model`

any-llm을 chat completions 및 지원되는 경우 네이티브 Responses를 위한 어댑터 계층으로 사용합니다.

소스 코드: [`agents/extensions/models/any_llm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/any_llm_model.py#L262-L1611)

#### `get_default_model_settings` {#agents.extensions.models.any_llm_model.AnyLLMModel.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings
```

네임스페이스가 포함된 라우팅 식별자 대신 파싱된 제공자 모델을 사용합니다.

소스 코드: [`agents/extensions/models/any_llm_model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/any_llm_model.py#L279-L285)

