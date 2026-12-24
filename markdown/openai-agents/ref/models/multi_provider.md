<!-- 원문: https://openai.github.io/openai-agents-python/ref/models/multi_provider/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Multi Provider`

<a id="agents.models.multi_provider"></a>

### `MultiProviderMap` {#agents.models.multi_provider.MultiProviderMap}

모델 이름 접두사에서 ModelProvider로의 맵입니다.

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L18-L59)

#### `has_prefix` {#agents.models.multi_provider.MultiProviderMap.has_prefix}

```python
has_prefix(prefix: str) -> bool
```

주어진 접두사가 매핑에 있으면 True를 반환합니다.

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L24-L26)

#### `get_mapping` {#agents.models.multi_provider.MultiProviderMap.get_mapping}

```python
get_mapping() -> dict[str, ModelProvider]
```

현재 접두사 -> ModelProvider 매핑의 사본을 반환합니다.

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L28-L30)

#### `set_mapping` {#agents.models.multi_provider.MultiProviderMap.set_mapping}

```python
set_mapping(mapping: dict[str, ModelProvider])
```

현재 매핑을 새 매핑으로 덮어씁니다.

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L32-L34)

#### `get_provider` {#agents.models.multi_provider.MultiProviderMap.get_provider}

```python
get_provider(prefix: str) -> ModelProvider | None
```

주어진 접두사의 ModelProvider를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `prefix` | `str` | 모델 이름의 접두사입니다(예: "openai" 또는 "my_prefix"). | *필수* |

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L36-L42)

#### `add_provider` {#agents.models.multi_provider.MultiProviderMap.add_provider}

```python
add_provider(prefix: str, provider: ModelProvider)
```

새 접두사 -> ModelProvider 매핑을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `prefix` | `str` | 모델 이름의 접두사입니다(예: "openai" 또는 "my_prefix"). | *필수* |
| `provider` | `ModelProvider` | 주어진 접두사에 사용할 ModelProvider입니다. | *필수* |

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L44-L51)

#### `remove_provider` {#agents.models.multi_provider.MultiProviderMap.remove_provider}

```python
remove_provider(prefix: str)
```

주어진 접두사의 매핑을 제거합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `prefix` | `str` | 모델 이름의 접두사입니다(예: "openai" 또는 "my_prefix"). | *필수* |

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L53-L59)

### `MultiProvider` {#agents.models.multi_provider.MultiProvider}

기반 클래스: `ModelProvider`

이 ModelProvider는 모델 이름의 접두사를 기준으로 Model에 매핑합니다. 기본 매핑은 다음과 같습니다.

- "openai/" 접두사 또는 접두사 없음 -> OpenAIProvider. 예: "openai/gpt-6.2-sol", "gpt-6.2-sol"
- "litellm/" 접두사 -> LitellmProvider. 예: "litellm/openai/gpt-6.2-sol"
- "any-llm/" 접두사 -> AnyLLMProvider. 예: "any-llm/openrouter/openai/gpt-6.2-sol"

이 매핑을 재정의할 수 있습니다. 일부 OpenAI 호환 백엔드는 ``openai/gpt-6.2-sol`` 같은 모델 ID를 문자 그대로 기대합니다. 기본적으로 SDK는 이 ID를 ``gpt-6.2-sol``로 OpenAI 제공자에 라우팅합니다. 전체 ID를 구성된 엔드포인트로 보내려면 ``openai_prefix_mode="model_id"``를 설정하세요.

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L62-L278)

<a id="agents.models.multi_provider.MultiProvider.__init__"></a>

#### `__init__`

```python
__init__(
    *,
    provider_map: MultiProviderMap | None = None,
    openai_api_key: str | None = None,
    openai_base_url: str | None = None,
    openai_client: AsyncOpenAI | None = None,
    openai_organization: str | None = None,
    openai_project: str | None = None,
    openai_use_responses: bool | None = None,
    openai_use_responses_websocket: bool | None = None,
    openai_strict_feature_validation: bool = False,
    openai_websocket_base_url: str | None = None,
    openai_prefix_mode: MultiProviderOpenAIPrefixMode = 'alias',
    unknown_prefix_mode: MultiProviderUnknownPrefixMode = 'error',
    openai_agent_registration: OpenAIAgentRegistrationConfig | dict[str, Any] | None = None,
    openai_responses_websocket_options: OpenAIResponsesWebSocketOptions | None = None,
    openai_buffer_streamed_tool_calls: bool = False,
)
```

새 OpenAI 제공자를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `provider_map` | `MultiProviderMap \| None` | 접두사를 ModelProvider에 매핑하는 MultiProviderMap입니다. 제공하지 않으면 기본 매핑을 사용합니다. 기본 매핑은 이 클래스의 문서를 참고하세요. | `None` |
| `openai_api_key` | `str \| None` | OpenAI 제공자에 사용할 API 키입니다. 제공하지 않으면 기본 API 키를 사용합니다. | `None` |
| `openai_base_url` | `str \| None` | OpenAI 제공자에 사용할 기본 URL입니다. 제공하지 않으면 기본 base URL을 사용합니다. | `None` |
| `openai_client` | `AsyncOpenAI \| None` | 사용할 선택적 OpenAI 클라이언트입니다. 제공하지 않으면 api_key와 base_url을 사용하여 새 OpenAI 클라이언트를 만듭니다. | `None` |
| `openai_organization` | `str \| None` | OpenAI 제공자에 사용할 조직입니다. | `None` |
| `openai_project` | `str \| None` | OpenAI 제공자에 사용할 프로젝트입니다. | `None` |
| `openai_use_responses` | `bool \| None` | OpenAI responses API를 사용할지 여부입니다. | `None` |
| `openai_use_responses_websocket` | `bool \| None` | OpenAI responses API에 WebSocket 전송을 사용할지 여부입니다. | `None` |
| `openai_strict_feature_validation` | `bool` | 호출자가 previous_response_id, conversation_id, prompt 또는 텍스트 전용이 아닌 도구 출력 같은 지원되지 않는 기능을 전달할 때 OpenAI Chat Completions 모델이 UserError를 발생시켜야 하는지 여부입니다. 기본값은 False이며, 기본 호환성 동작을 유지합니다. | `False` |
| `openai_websocket_base_url` | `str \| None` | OpenAI 제공자에 사용할 WebSocket 기본 URL입니다. 제공하지 않으면 제공자는 `OPENAI_WEBSOCKET_BASE_URL`이 설정된 경우 이를 사용합니다. | `None` |
| `openai_prefix_mode` | `MultiProviderOpenAIPrefixMode` | ``openai/...`` 모델 문자열을 해석하는 방식을 제어합니다. ``"alias"``는 기존 동작을 유지하며 OpenAI 제공자를 호출하기 전에 ``openai/`` 접두사를 제거합니다. ``"model_id"``는 전체 문자열을 유지하며, 네임스페이스가 포함된 모델 ID를 문자 그대로 기대하는 OpenAI 호환 엔드포인트에 유용합니다. | `'alias'` |
| `unknown_prefix_mode` | `MultiProviderUnknownPrefixMode` | 명시적인 제공자 맵과 내장 폴백에 없는 접두사를 처리하는 방식을 제어합니다. ``"error"``는 기존의 빠른 실패 동작을 유지하며 ``UserError``를 발생시킵니다. ``"model_id"``는 전체 문자열을 OpenAI 제공자에 그대로 전달하므로, OpenAI 호환 엔드포인트가 ``openrouter/openai/gpt-6.2-sol``처럼 네임스페이스가 포함된 모델 ID를 받을 수 있습니다. | `'error'` |
| `openai_agent_registration` | `OpenAIAgentRegistrationConfig \| dict[str, Any] \| None` | OpenAI 제공자를 위한 선택적 에이전트 등록 구성입니다. | `None` |
| `openai_responses_websocket_options` | `OpenAIResponsesWebSocketOptions \| None` | OpenAI Responses WebSocket 전송을 위한 선택적 저수준 WebSocket keepalive 옵션입니다. | `None` |
| `openai_buffer_streamed_tool_calls` | `bool` | OpenAI Chat Completions 모델이 스트리밍된 함수 도구 호출 델타를 버퍼링하고 제공자 스트림이 끝난 후에만 SDK로 내보내야 하는지 여부입니다. | `False` |

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L75-L152)

#### `get_model` {#agents.models.multi_provider.MultiProvider.get_model}

```python
get_model(model_name: str | None) -> Model
```

모델 이름을 기준으로 Model을 반환합니다. 모델 이름에는 "/"로 끝나는 접두사가 있을 수 있으며, 이 접두사는 ModelProvider를 조회하는 데 사용됩니다. 접두사가 없으면 OpenAI 제공자를 사용합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model_name` | `str \| None` | 가져올 모델의 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Model` | Model입니다. |

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L226-L251)

#### `aclose` {#agents.models.multi_provider.MultiProvider.aclose}

`async`

```python
aclose() -> None
```

하위 제공자가 보유한 캐시된 리소스를 닫습니다.

소스 코드: [`agents/models/multi_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/multi_provider.py#L253-L278)

