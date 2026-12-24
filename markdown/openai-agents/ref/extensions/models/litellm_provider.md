<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/models/litellm_provider/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `LiteLLM Provider`

<a id="agents.extensions.models.litellm_provider"></a>

### `LitellmProvider` {#agents.extensions.models.litellm_provider.LitellmProvider}

기반 클래스: `ModelProvider`

LiteLLM을 사용하여 모든 모델 제공자로 라우팅하는 ModelProvider입니다. 다음과 같이 사용할 수 있습니다.
```python
Runner.run(agent, input, run_config=RunConfig(model_provider=LitellmProvider()))
```
지원되는 모델은 다음을 참고하세요: [litellm 모델](https://docs.litellm.ai/docs/providers).

참고: API 키는 환경 변수로 설정해야 합니다. 추가 구성(예: Azure API 기본 URL 또는 버전)이 필요한 모델을 사용하는 경우, 이 역시 LiteLLM이 기대하는 환경 변수로 설정해야 합니다. 더 고급 요구 사항이 있으면 이 클래스를 복사하여 붙여 넣고 필요에 맞게 수정할 것을 권장합니다.

소스 코드: [`agents/extensions/models/litellm_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/models/litellm_provider.py#L9-L23)

<a id="agents.models.interface.ModelProvider.aclose"></a>

#### `aclose` {#agents.extensions.models.litellm_provider.LitellmProvider.aclose}

`async`

```python
aclose() -> None
```

제공자가 보유한 모든 리소스를 해제합니다.

지속되는 모델이나 네트워크 연결을 캐시하는 제공자는 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L178-L184)

