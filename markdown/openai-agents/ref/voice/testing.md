<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/testing/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Testing`

<a id="agents.voice.testing"></a>

음성 파이프라인 테스트를 위한 결정론적 음성 및 워크플로 구성 요소입니다.

### `VoiceScriptError` {#agents.voice.testing.VoiceScriptError}

기반 클래스: `Exception`

유효하지 않거나 완전히 소비되지 않은 Voice 스크립트의 기본 예외입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L22-L23)

### `UnexpectedVoiceCall` {#agents.voice.testing.UnexpectedVoiceCall}

기반 클래스: `VoiceScriptError`

스크립트가 모두 소진된 후 Voice 구성 요소가 호출될 때 발생합니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L26-L31)

### `UnconsumedVoiceSteps` {#agents.voice.testing.UnconsumedVoiceSteps}

기반 클래스: `VoiceScriptError`

구성된 모든 Voice 단계를 소비하기 전에 테스트가 끝날 때 발생합니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L34-L39)

### `STTCall` {#agents.voice.testing.STTCall}

`dataclass`

기록된 정적 전사 호출입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L42-L49)

### `STTSessionCall` {#agents.voice.testing.STTSessionCall}

`dataclass`

기록된 스트리밍 전사 세션 생성 호출입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L52-L59)

### `TTSCall` {#agents.voice.testing.TTSCall}

`dataclass`

기록된 텍스트 음성 변환 호출입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L62-L67)

### `TTSResult` {#agents.voice.testing.TTSResult}

`dataclass`

한 번의 텍스트 음성 변환 호출이 반환하는 PCM 바이트 청크입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L70-L74)

### `ScriptedTranscriptionSession` {#agents.voice.testing.ScriptedTranscriptionSession}

기반 클래스: `StreamedTranscriptionSession`

구성된 전사 턴의 닫을 수 있는 스트림입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L115-L150)

#### `assert_complete` {#agents.voice.testing.ScriptedTranscriptionSession.assert_complete}

```python
assert_complete() -> None
```

구성된 전사 턴이 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L144-L150)

### `ScriptedSTTModel` {#agents.voice.testing.ScriptedSTTModel}

기반 클래스: `STTModel`

정적 및 스트리밍 오디오 테스트를 위한 결정론적 음성 텍스트 변환 모델입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L153-L267)

#### `calls` {#agents.voice.testing.ScriptedSTTModel.calls}

`property`

```python
calls: tuple[STTCall, ...]
```

기록된 정적 전사 호출의 분리된 스냅샷을 반환합니다.

#### `session_calls` {#agents.voice.testing.ScriptedSTTModel.session_calls}

`property`

```python
session_calls: tuple[STTSessionCall, ...]
```

기록된 스트리밍 세션 호출의 분리된 스냅샷을 반환합니다.

#### `created_sessions` {#agents.voice.testing.ScriptedSTTModel.created_sessions}

`property`

```python
created_sessions: tuple[ScriptedTranscriptionSession, ...]
```

만들어진 세션을 라이브 객체의 동일성을 유지하면서 반환합니다.

#### `assert_complete` {#agents.voice.testing.ScriptedSTTModel.assert_complete}

```python
assert_complete() -> None
```

정적 전사 또는 세션이 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L258-L267)

### `ScriptedTTSModel` {#agents.voice.testing.ScriptedTTSModel}

기반 클래스: `TTSModel`

구성된 PCM 바이트 청크를 산출하는 결정론적 텍스트 음성 변환 모델입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L270-L320)

#### `calls` {#agents.voice.testing.ScriptedTTSModel.calls}

`property`

```python
calls: tuple[TTSCall, ...]
```

기록된 텍스트 음성 변환 호출의 분리된 스냅샷을 반환합니다.

#### `assert_complete` {#agents.voice.testing.ScriptedTTSModel.assert_complete}

```python
assert_complete() -> None
```

구성된 TTS 결과가 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L306-L312)

### `ScriptedVoiceWorkflow` {#agents.voice.testing.ScriptedVoiceWorkflow}

기반 클래스: `VoiceWorkflowBase`

턴마다 구성된 텍스트 조각을 산출하는 결정론적 Voice 워크플로입니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L323-L396)

#### `transcriptions` {#agents.voice.testing.ScriptedVoiceWorkflow.transcriptions}

`property`

```python
transcriptions: tuple[str, ...]
```

기록된 워크플로 전사를 반환합니다.

#### `assert_complete` {#agents.voice.testing.ScriptedVoiceWorkflow.assert_complete}

```python
assert_complete() -> None
```

시작 단계 또는 구성된 워크플로 턴이 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L378-L396)

### `pcm16_samples` {#agents.voice.testing.pcm16_samples}

```python
pcm16_samples(samples: Iterable[int]) -> bytes
```

정수 샘플을 네이티브 리틀 엔디언 PCM16 바이트로 인코딩합니다.

소스 코드: [`agents/voice/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/testing.py#L403-L405)

