<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/models/openai_stt/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `OpenAI STT`

<a id="agents.voice.models.openai_stt"></a>

### `OpenAISTTTranscriptionSession` {#agents.voice.models.openai_stt.OpenAISTTTranscriptionSession}

기반 클래스: `StreamedTranscriptionSession`

OpenAI의 STT 모델을 위한 전사 세션입니다.

소스 코드: [`agents/voice/models/openai_stt.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_stt.py#L120-L588)

### `OpenAISTTModel` {#agents.voice.models.openai_stt.OpenAISTTModel}

기반 클래스: `STTModel`

OpenAI를 위한 음성 텍스트 변환 모델입니다.

소스 코드: [`agents/voice/models/openai_stt.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_stt.py#L591-L703)

<a id="agents.voice.models.openai_stt.OpenAISTTModel.__init__"></a>

#### `__init__`

```python
__init__(model: str, openai_client: AsyncOpenAI)
```

새 OpenAI 음성 텍스트 변환 모델을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `str` | 사용할 모델의 이름입니다. | *필수* |
| `openai_client` | `AsyncOpenAI` | 사용할 OpenAI 클라이언트입니다. | *필수* |

소스 코드: [`agents/voice/models/openai_stt.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_stt.py#L594-L606)

#### `transcribe` {#agents.voice.models.openai_stt.OpenAISTTModel.transcribe}

`async`

```python
transcribe(
    input: AudioInput,
    settings: STTModelSettings,
    trace_include_sensitive_data: bool,
    trace_include_sensitive_audio_data: bool,
) -> str
```

오디오 입력을 전사합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `AudioInput` | 전사할 오디오 입력입니다. | *필수* |
| `settings` | `STTModelSettings` | 전사에 사용할 설정입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 전사된 텍스트입니다. |

소스 코드: [`agents/voice/models/openai_stt.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_stt.py#L615-L676)

#### `create_session` {#agents.voice.models.openai_stt.OpenAISTTModel.create_session}

`async`

```python
create_session(
    input: StreamedAudioInput,
    settings: STTModelSettings,
    trace_include_sensitive_data: bool,
    trace_include_sensitive_audio_data: bool,
) -> StreamedTranscriptionSession
```

새 전사 세션을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `StreamedAudioInput` | 전사할 오디오 입력입니다. | *필수* |
| `settings` | `STTModelSettings` | 전사에 사용할 설정입니다. | *필수* |
| `trace_include_sensitive_data` | `bool` | 트레이스에 민감한 데이터를 포함할지 여부입니다. | *필수* |
| `trace_include_sensitive_audio_data` | `bool` | 트레이스에 민감한 오디오 데이터를 포함할지 여부입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `StreamedTranscriptionSession` | 새 전사 세션입니다. |

소스 코드: [`agents/voice/models/openai_stt.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/models/openai_stt.py#L678-L703)

