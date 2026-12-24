<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/models/openai_tts/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `OpenAI TTS`

<a id="agents.voice.models.openai_tts"></a>

### `OpenAITTSModel` {#agents.voice.models.openai_tts.OpenAITTSModel}

기반 클래스: `TTSModel`

`gpt-realtime-2.1-mini`의 경우 세그먼트마다 별도의 Realtime WebSocket을 사용하여 음성을 스트리밍합니다. 다른 이름은 Speech API를 사용합니다. Realtime은 생성형이므로 요청한 문구에서 벗어날 수 있습니다.

소스 코드: [`agents/voice/models/openai_tts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_tts.py#L18-L140)

<a id="agents.voice.models.openai_tts.OpenAITTSModel.__init__"></a>

#### `__init__`

```python
__init__(model: str, openai_client: AsyncOpenAI)
```

새 OpenAI 텍스트 음성 변환 모델을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `str` | 사용할 모델의 이름입니다. | *필수* |
| `openai_client` | `AsyncOpenAI` | 사용할 OpenAI 클라이언트입니다. | *필수* |

소스 코드: [`agents/voice/models/openai_tts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_tts.py#L24-L36)

#### `run` {#agents.voice.models.openai_tts.OpenAITTSModel.run}

`async`

```python
run(text: str, settings: TTSModelSettings) -> AsyncIterator[bytes]
```

텍스트 음성 변환 모델을 실행합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `text` | `str` | 음성으로 변환할 텍스트입니다. | *필수* |
| `settings` | `TTSModelSettings` | 텍스트 음성 변환 모델에 사용할 설정입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `AsyncIterator[bytes]` | 오디오 청크의 이터레이터입니다. |

소스 코드: [`agents/voice/models/openai_tts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_tts.py#L42-L71)

