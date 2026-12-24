<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/model/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Model`

<a id="agents.voice.model"></a>

### `TTSVoice` {#agents.voice.model.TTSVoice}

`module-attribute`

```python
TTSVoice = Literal['alloy', 'ash', 'ballad', 'coral', 'echo', 'fable', 'onyx', 'nova', 'sage', 'shimmer', 'verse', 'marin', 'cedar'] | TTSCustomVoice
```

내장 TTS 음성과 사용자 정의 음성 ID를 위한 내보낼 수 있는 타입입니다.

### `TTSCustomVoice` {#agents.voice.model.TTSCustomVoice}

기반 클래스: `TypedDict`

사용자 정의 OpenAI TTS 음성 참조입니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L20-L24)

#### `id` {#agents.voice.model.TTSCustomVoice.id}

`instance-attribute`

```python
id: str
```

사용자 정의 음성 ID입니다.

### `TTSModelSettings` {#agents.voice.model.TTSModelSettings}

`dataclass`

TTS 모델의 설정입니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L48-L90)

#### `voice` {#agents.voice.model.TTSModelSettings.voice}

`class-attribute` `instance-attribute`

```python
voice: TTSVoice | None = None
```

TTS 모델에 사용할 음성입니다. 제공하지 않으면 해당 모델의 기본 음성이 사용됩니다. OpenAI Realtime은 fable, onyx, nova를 지원하지 않습니다.

#### `buffer_size` {#agents.voice.model.TTSModelSettings.buffer_size}

`class-attribute` `instance-attribute`

```python
buffer_size: int = 120
```

스트리밍되는 오디오 데이터 청크의 최소 크기입니다.

#### `dtype` {#agents.voice.model.TTSModelSettings.dtype}

`class-attribute` `instance-attribute`

```python
dtype: npt.DTypeLike = np.int16
```

반환될 오디오 데이터의 데이터 타입입니다.

#### `transform_data` {#agents.voice.model.TTSModelSettings.transform_data}

`class-attribute` `instance-attribute`

```python
transform_data: Callable[[npt.NDArray[np.int16 | np.float32]], npt.NDArray[np.int16 | np.float32]] | None = None
```

TTS 모델의 데이터를 변환하는 함수입니다. 결과 오디오 스트림의 데이터가 이미 특정 형상이기를 원하는 경우에 유용합니다.

#### `instructions` {#agents.voice.model.TTSModelSettings.instructions}

`class-attribute` `instance-attribute`

```python
instructions: str = 'You will receive partial sentences. Do not complete the sentence just read out the text.'
```

TTS 모델에 사용할 instructions입니다. 오디오 출력의 어조를 제어하려는 경우에 유용합니다.

#### `text_splitter` {#agents.voice.model.TTSModelSettings.text_splitter}

`class-attribute` `instance-attribute`

```python
text_splitter: Callable[[str], tuple[str, str]] = get_sentence_based_splitter()
```

텍스트를 청크로 나누는 함수입니다. 전체 텍스트가 처리되기를 기다리는 대신 TTS 모델로 보내기 전에 텍스트를 청크로 나누려는 경우에 유용합니다.

#### `speed` {#agents.voice.model.TTSModelSettings.speed}

`class-attribute` `instance-attribute`

```python
speed: float | None = None
```

TTS 모델이 텍스트를 읽는 속도입니다. OpenAI Realtime은 0.25에서 1.5까지 지원합니다. Speech API는 0.25에서 4.0까지 지원합니다.

### `TTSModel` {#agents.voice.model.TTSModel}

기반 클래스: `abc.ABC`

텍스트를 오디오 출력으로 변환할 수 있는 텍스트 음성 변환 모델입니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L93-L112)

#### `model_name` {#agents.voice.model.TTSModel.model_name}

`property` `abstractmethod`

```python
model_name: str
```

TTS 모델의 이름입니다.

#### `run` {#agents.voice.model.TTSModel.run}

`abstractmethod`

```python
run(text: str, settings: TTSModelSettings) -> AsyncIterator[bytes]
```

텍스트 문자열이 주어지면 PCM 형식의 오디오 바이트 스트림을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `text` | `str` | 오디오로 변환할 텍스트입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `AsyncIterator[bytes]` | PCM 형식의 오디오 바이트 비동기 이터레이터입니다. |

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L102-L112)

### `StreamedTranscriptionSession` {#agents.voice.model.StreamedTranscriptionSession}

기반 클래스: `abc.ABC`

오디오 입력의 스트리밍된 전사입니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L115-L129)

#### `transcribe_turns` {#agents.voice.model.StreamedTranscriptionSession.transcribe_turns}

`abstractmethod`

```python
transcribe_turns() -> AsyncIterator[str]
```

텍스트 전사의 스트림을 산출합니다. 각 전사는 대화의 한 턴입니다.

이 메서드는 `close()`가 호출된 후에만 반환되어야 합니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L118-L124)

#### `close` {#agents.voice.model.StreamedTranscriptionSession.close}

`abstractmethod` `async`

```python
close() -> None
```

세션을 닫습니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L126-L129)

### `STTModelSettings` {#agents.voice.model.STTModelSettings}

`dataclass`

음성 텍스트 변환 모델의 설정입니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L132-L155)

#### `prompt` {#agents.voice.model.STTModelSettings.prompt}

`class-attribute` `instance-attribute`

```python
prompt: str | None = None
```

모델이 따를 instructions입니다.

#### `language` {#agents.voice.model.STTModelSettings.language}

`class-attribute` `instance-attribute`

```python
language: str | None = None
```

오디오 입력의 언어입니다.

#### `temperature` {#agents.voice.model.STTModelSettings.temperature}

`class-attribute` `instance-attribute`

```python
temperature: float | None = None
```

모델의 temperature입니다.

#### `turn_detection` {#agents.voice.model.STTModelSettings.turn_detection}

`class-attribute` `instance-attribute`

```python
turn_detection: dict[str, Any] | None = None
```

스트리밍된 오디오 입력을 사용할 때 모델의 턴 감지 설정입니다.

#### `languages` {#agents.voice.model.STTModelSettings.languages}

`class-attribute` `instance-attribute`

```python
languages: list[str] | None = field(default=None, kw_only=True)
```

스트리밍된 오디오 입력을 사용할 때, API가 지원하는 언어 코드로 표현된 오디오 입력의 가능한 언어입니다. `gpt-transcribe`와 `gpt-live-transcribe`에서 지원됩니다. `language`보다 우선합니다.

#### `keywords` {#agents.voice.model.STTModelSettings.keywords}

`class-attribute` `instance-attribute`

```python
keywords: list[str] | None = field(default=None, kw_only=True)
```

스트리밍된 오디오 입력을 사용할 때 오디오 입력의 전사를 안내하는 단어 또는 구문입니다. `gpt-transcribe`와 `gpt-live-transcribe`에서 지원됩니다.

### `STTModel` {#agents.voice.model.STTModel}

기반 클래스: `abc.ABC`

오디오 입력을 텍스트로 변환할 수 있는 음성 텍스트 변환 모델입니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L158-L208)

#### `model_name` {#agents.voice.model.STTModel.model_name}

`property` `abstractmethod`

```python
model_name: str
```

STT 모델의 이름입니다.

#### `transcribe` {#agents.voice.model.STTModel.transcribe}

`abstractmethod` `async`

```python
transcribe(
    input: AudioInput,
    settings: STTModelSettings,
    trace_include_sensitive_data: bool,
    trace_include_sensitive_audio_data: bool,
) -> str
```

오디오 입력이 주어지면 텍스트 전사를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `AudioInput` | 전사할 오디오 입력입니다. | *필수* |
| `settings` | `STTModelSettings` | 전사에 사용할 설정입니다. | *필수* |
| `trace_include_sensitive_data` | `bool` | 트레이스에 민감한 데이터를 포함할지 여부입니다. | *필수* |
| `trace_include_sensitive_audio_data` | `bool` | 트레이스에 민감한 오디오 데이터를 포함할지 여부입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 오디오 입력의 텍스트 전사입니다. |

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L167-L186)

#### `create_session` {#agents.voice.model.STTModel.create_session}

`abstractmethod` `async`

```python
create_session(
    input: StreamedAudioInput,
    settings: STTModelSettings,
    trace_include_sensitive_data: bool,
    trace_include_sensitive_audio_data: bool,
) -> StreamedTranscriptionSession
```

오디오를 넣고 텍스트 전사의 스트림을 받을 수 있는 새 전사 세션을 만듭니다.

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

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L188-L208)

### `VoiceModelProvider` {#agents.voice.model.VoiceModelProvider}

기반 클래스: `abc.ABC`

음성 모델 제공자의 기본 인터페이스입니다.

모델 제공자는 이름이 주어지면 음성 텍스트 변환 모델과 텍스트 음성 변환 모델을 만드는 역할을 합니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L211-L232)

#### `get_stt_model` {#agents.voice.model.VoiceModelProvider.get_stt_model}

`abstractmethod`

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

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L218-L228)

#### `get_tts_model` {#agents.voice.model.VoiceModelProvider.get_tts_model}

`abstractmethod`

```python
get_tts_model(model_name: str | None) -> TTSModel
```

이름으로 텍스트 음성 변환 모델을 가져옵니다.

소스 코드: [`agents/voice/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/model.py#L230-L232)

