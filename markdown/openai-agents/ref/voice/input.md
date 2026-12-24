<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/input/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Input`

<a id="agents.voice.input"></a>

### `AudioInput` {#agents.voice.input.AudioInput}

`dataclass`

VoicePipeline의 입력으로 사용할 정적 오디오입니다.

소스 코드: [`agents/voice/input.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/input.py#L80-L112)

#### `buffer` {#agents.voice.input.AudioInput.buffer}

`instance-attribute`

```python
buffer: npt.NDArray[np.int16 | np.float32]
```

에이전트를 위한 오디오 데이터를 담은 버퍼입니다. int16 또는 float32의 numpy 배열이어야 합니다.

#### `frame_rate` {#agents.voice.input.AudioInput.frame_rate}

`class-attribute` `instance-attribute`

```python
frame_rate: int = DEFAULT_SAMPLE_RATE
```

오디오 데이터의 샘플 레이트입니다. 기본값은 24000입니다.

#### `sample_width` {#agents.voice.input.AudioInput.sample_width}

`class-attribute` `instance-attribute`

```python
sample_width: int = 2
```

오디오 데이터의 샘플 폭입니다. 기본값은 2입니다.

#### `channels` {#agents.voice.input.AudioInput.channels}

`class-attribute` `instance-attribute`

```python
channels: int = 1
```

오디오 데이터의 채널 수입니다. 기본값은 1입니다.

#### `to_audio_file` {#agents.voice.input.AudioInput.to_audio_file}

```python
to_audio_file() -> tuple[str, io.BytesIO, str]
```

(filename, bytes, content_type) 튜플을 반환합니다.

소스 코드: [`agents/voice/input.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/input.py#L98-L100)

#### `to_base64` {#agents.voice.input.AudioInput.to_base64}

```python
to_base64() -> str
```

오디오 데이터를 base64로 인코딩된 문자열로 반환합니다.

소스 코드: [`agents/voice/input.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/input.py#L102-L112)

### `StreamedAudioInput` {#agents.voice.input.StreamedAudioInput}

오디오 데이터의 스트림으로 표현되는 오디오 입력입니다. 이를 `VoicePipeline`에 전달한 다음 `add_audio` 메서드를 사용하여 오디오 데이터를 큐에 넣을 수 있습니다.

소스 코드: [`agents/voice/input.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/input.py#L115-L130)

#### `add_audio` {#agents.voice.input.StreamedAudioInput.add_audio}

`async`

```python
add_audio(audio: npt.NDArray[np.int16 | np.float32] | None) -> None
```

스트림에 오디오 데이터를 더 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `audio` | `npt.NDArray[np.int16 \| np.float32] \| None` | 추가할 오디오 데이터입니다. int16 또는 float32의 numpy 배열이거나 None이어야 합니다. None을 전달하면 스트림의 끝을 나타냅니다. | *필수* |

소스 코드: [`agents/voice/input.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/input.py#L123-L130)

