<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/result/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Result`

<a id="agents.voice.result"></a>

### `StreamedAudioResult` {#agents.voice.result.StreamedAudioResult}

`VoicePipeline`의 출력입니다. 이벤트와 오디오 데이터가 생성되는 대로 스트리밍합니다.

소스 코드: [`agents/voice/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/result.py#L77-L592)

<a id="agents.voice.result.StreamedAudioResult.__init__"></a>

#### `__init__`

```python
__init__(
    tts_model: TTSModel,
    tts_settings: TTSModelSettings,
    voice_pipeline_config: VoicePipelineConfig,
)
```

새 `StreamedAudioResult` 인스턴스를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `tts_model` | `TTSModel` | 사용할 TTS 모델입니다. | *필수* |
| `tts_settings` | `TTSModelSettings` | 사용할 TTS 설정입니다. | *필수* |
| `voice_pipeline_config` | `VoicePipelineConfig` | 사용할 음성 파이프라인 구성입니다. | *필수* |

소스 코드: [`agents/voice/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/result.py#L80-L121)

#### `stream` {#agents.voice.result.StreamedAudioResult.stream}

`async`

```python
stream() -> AsyncIterator[VoiceStreamEvent]
```

이벤트와 오디오 데이터가 생성되는 대로 스트리밍합니다.

소스 코드: [`agents/voice/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/result.py#L472-L592)

