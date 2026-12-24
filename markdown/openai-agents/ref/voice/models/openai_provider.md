<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/models/openai_provider/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `OpenAIVoiceModelProvider`

<a id="agents.voice.models.openai_model_provider"></a>

### `OpenAIVoiceModelProvider` {#agents.voice.models.openai_model_provider.OpenAIVoiceModelProvider}

기반 클래스: `VoiceModelProvider`

OpenAI 모델을 사용하는 음성 모델 제공자입니다.

소스 코드: [`agents/voice/models/openai_model_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_model_provider.py#L35-L134)

<a id="agents.voice.models.openai_model_provider.OpenAIVoiceModelProvider.__init__"></a>

#### `__init__`

```python
__init__(
    *,
    api_key: str | None = None,
    base_url: str | None = None,
    openai_client: AsyncOpenAI | None = None,
    organization: str | None = None,
    project: str | None = None,
    agent_registration: OpenAIAgentRegistrationConfig | dict[str, Any] | None = None,
)
```

새 OpenAI 음성 모델 제공자를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `api_key` | `str \| None` | OpenAI 클라이언트에 사용할 API 키입니다. 제공하지 않으면 기본 API 키를 사용합니다. | `None` |
| `base_url` | `str \| None` | OpenAI 클라이언트에 사용할 기본 URL입니다. 제공하지 않으면 기본 base URL을 사용합니다. | `None` |
| `openai_client` | `AsyncOpenAI \| None` | 사용할 선택적 OpenAI 클라이언트입니다. 제공하지 않으면 api_key와 base_url을 사용하여 새 OpenAI 클라이언트를 만듭니다. | `None` |
| `organization` | `str \| None` | OpenAI 클라이언트에 사용할 조직입니다. | `None` |
| `project` | `str \| None` | OpenAI 클라이언트에 사용할 프로젝트입니다. | `None` |
| `agent_registration` | `OpenAIAgentRegistrationConfig \| dict[str, Any] \| None` | 선택적 에이전트 등록 구성입니다. | `None` |

소스 코드: [`agents/voice/models/openai_model_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_model_provider.py#L38-L74)

#### `get_stt_model` {#agents.voice.models.openai_model_provider.OpenAIVoiceModelProvider.get_stt_model}

```python
get_stt_model(model_name: str | None) -> STTModel
```

이름으로 음성 텍스트 변환 모델을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model_name` | `str \| None` | 가져올 모델의 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `STTModel` | 음성 텍스트 변환 모델입니다. |

소스 코드: [`agents/voice/models/openai_model_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_model_provider.py#L114-L123)

#### `get_tts_model` {#agents.voice.models.openai_model_provider.OpenAIVoiceModelProvider.get_tts_model}

```python
get_tts_model(model_name: str | None) -> TTSModel
```

이름으로 텍스트 음성 변환 모델을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model_name` | `str \| None` | 가져올 모델의 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TTSModel` | 텍스트 음성 변환 모델입니다. |

소스 코드: [`agents/voice/models/openai_model_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_model_provider.py#L125-L134)

