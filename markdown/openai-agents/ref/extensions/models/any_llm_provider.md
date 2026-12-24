<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/models/any_llm_provider/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Any Llm Provider`

<a id="agents.extensions.models.any_llm_provider"></a>

### `AnyLLMProvider` {#agents.extensions.models.any_llm_provider.AnyLLMProvider}

기반 클래스: `ModelProvider`

any-llm을 통해 모델 호출을 라우팅하는 ModelProvider입니다.

API 키는 일반적으로 `OPENAI_API_KEY` 또는 `OPENROUTER_API_KEY`처럼 any-llm이 기대하는 제공자별 환경 변수에서 가져옵니다. 사용자 정의 연결이나 명시적인 자격 증명이 필요하면 `AnyLLMModel`을 직접 인스턴스화하세요.

소스 코드: [`agents/extensions/models/any_llm_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/any_llm_provider.py#L11-L36)

<a id="agents.models.interface.ModelProvider.aclose"></a>

#### `aclose` {#agents.extensions.models.any_llm_provider.AnyLLMProvider.aclose}

`async`

```python
aclose() -> None
```

제공자가 보유한 모든 리소스를 해제합니다.

지속되는 모델이나 네트워크 연결을 캐시하는 제공자는 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L178-L184)

