<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/pipeline/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Pipeline`

<a id="agents.voice.pipeline"></a>

### `VoicePipeline` {#agents.voice.pipeline.VoicePipeline}

정해진 방식을 따르는 음성 에이전트 파이프라인입니다. 다음 세 단계로 동작합니다.

1. 오디오 입력을 텍스트로 전사합니다.
2. 제공된 `workflow`를 실행하여 텍스트 응답의 시퀀스를 생성합니다.
3. 텍스트 응답을 스트리밍 오디오 출력으로 변환합니다.

소스 코드: [`agents/voice/pipeline.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/pipeline.py#L24-L269)

<a id="agents.voice.pipeline.VoicePipeline.__init__"></a>

#### `__init__`

```python
__init__(
    *,
    workflow: VoiceWorkflowBase,
    stt_model: STTModel | str | None = None,
    tts_model: TTSModel | str | None = None,
    config: VoicePipelineConfig | dict[str, Any] | None = None,
    max_concurrent_tts_calls: int | None = None,
    max_buffered_audio_bytes: int | None = None,
)
```

새 음성 파이프라인을 만듭니다.

기본적으로 각 실행은 텍스트가 준비되는 즉시 음성 합성을 시작합니다. 바이트 임계값을 설정한 경우 실행이 진행되는 동안 `result.stream()`을 읽으세요. `result.text_generation_task`를 먼저 기다리면 실행이 멈출 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `workflow` | `VoiceWorkflowBase` | 실행할 워크플로입니다. `VoiceWorkflowBase`를 참고하세요. | *필수* |
| `stt_model` | `STTModel \| str \| None` | 사용할 음성 텍스트 변환 모델입니다. 제공하지 않으면 기본 OpenAI 모델이 사용됩니다. | `None` |
| `tts_model` | `TTSModel \| str \| None` | 사용할 텍스트 음성 변환 모델입니다. 제공하지 않으면 기본 OpenAI 모델이 사용됩니다. | `None` |
| `config` | `VoicePipelineConfig \| dict[str, Any] \| None` | 파이프라인 구성입니다. 제공하지 않으면 기본 구성이 사용됩니다. | `None` |
| `max_concurrent_tts_calls` | `int \| None` | 결과마다 동시에 실행되는 텍스트 음성 변환 호출의 최대 개수입니다. 바이트 임계값을 설정하면 기본값은 1이고, 그렇지 않으면 무제한입니다. | `None` |
| `max_buffered_audio_bytes` | `int \| None` | 변환과 모든 변형을 거친 후 읽지 않은 오디오가 이 바이트 수에 도달하면 새 호출을 일시 중지합니다. 이미 실행 중인 호출은 끝날 수 있으므로 버퍼가 이 임계값을 초과할 수 있습니다. 두 제한 모두 설정하는 경우 양의 정수여야 합니다. | `None` |

소스 코드: [`agents/voice/pipeline.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/pipeline.py#L31-L81)

#### `run` {#agents.voice.pipeline.VoicePipeline.run}

`async`

```python
run(audio_input: AudioInput | StreamedAudioInput) -> StreamedAudioResult
```

음성 파이프라인을 실행합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `audio_input` | `AudioInput \| StreamedAudioInput` | 처리할 오디오 입력입니다. 단일 정적 버퍼인 `AudioInput` 인스턴스이거나, 데이터를 추가할 수 있는 오디오 데이터 스트림인 `StreamedAudioInput` 인스턴스일 수 있습니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `StreamedAudioResult` | `StreamedAudioResult` 인스턴스입니다. 이 객체를 사용하여 오디오 이벤트를 스트리밍하고 재생할 수 있습니다. |

소스 코드: [`agents/voice/pipeline.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/pipeline.py#L83-L100)

