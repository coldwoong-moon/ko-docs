<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/events/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Events`

<a id="agents.voice.events"></a>

### `VoiceStreamEvent` {#agents.voice.events.VoiceStreamEvent}

`module-attribute`

```python
VoiceStreamEvent: TypeAlias = VoiceStreamEventAudio | VoiceStreamEventLifecycle | VoiceStreamEventError
```

`StreamedAudioResult.stream()`을 통해 스트리밍되는 `VoicePipeline`의 이벤트입니다.

### `VoiceStreamEventAudio` {#agents.voice.events.VoiceStreamEventAudio}

`dataclass`

VoicePipeline의 스트리밍 이벤트입니다.

소스 코드: [`agents/voice/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/events.py#L9-L17)

#### `data` {#agents.voice.events.VoiceStreamEventAudio.data}

`instance-attribute`

```python
data: npt.NDArray[np.int16 | np.float32] | None
```

오디오 데이터입니다.

#### `type` {#agents.voice.events.VoiceStreamEventAudio.type}

`class-attribute` `instance-attribute`

```python
type: Literal['voice_stream_event_audio'] = 'voice_stream_event_audio'
```

이벤트의 타입입니다.

### `VoiceStreamEventLifecycle` {#agents.voice.events.VoiceStreamEventLifecycle}

`dataclass`

VoicePipeline의 스트리밍 이벤트입니다.

소스 코드: [`agents/voice/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/events.py#L20-L28)

#### `event` {#agents.voice.events.VoiceStreamEventLifecycle.event}

`instance-attribute`

```python
event: Literal['turn_started', 'turn_ended', 'session_ended']
```

발생한 이벤트입니다.

#### `type` {#agents.voice.events.VoiceStreamEventLifecycle.type}

`class-attribute` `instance-attribute`

```python
type: Literal['voice_stream_event_lifecycle'] = 'voice_stream_event_lifecycle'
```

이벤트의 타입입니다.

### `VoiceStreamEventError` {#agents.voice.events.VoiceStreamEventError}

`dataclass`

VoicePipeline의 스트리밍 이벤트입니다.

소스 코드: [`agents/voice/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/events.py#L31-L39)

#### `error` {#agents.voice.events.VoiceStreamEventError.error}

`instance-attribute`

```python
error: Exception
```

발생한 오류입니다.

#### `type` {#agents.voice.events.VoiceStreamEventError.type}

`class-attribute` `instance-attribute`

```python
type: Literal['voice_stream_event_error'] = 'voice_stream_event_error'
```

이벤트의 타입입니다.

