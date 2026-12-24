<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/pipeline_config/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Pipeline Config`

<a id="agents.voice.pipeline_config"></a>

### `VoicePipelineConfig` {#agents.voice.pipeline_config.VoicePipelineConfig}

`dataclass`

`VoicePipeline`의 구성입니다.

소스 코드: [`agents/voice/pipeline_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/pipeline_config.py#L31-L120)

#### `model_provider` {#agents.voice.pipeline_config.VoicePipelineConfig.model_provider}

`class-attribute` `instance-attribute`

```python
model_provider: VoiceModelProvider = field(default_factory=OpenAIVoiceModelProvider)
```

파이프라인에 사용할 음성 모델 제공자입니다. 기본값은 OpenAI입니다.

#### `tracing_disabled` {#agents.voice.pipeline_config.VoicePipelineConfig.tracing_disabled}

`class-attribute` `instance-attribute`

```python
tracing_disabled: bool = False
```

호출자의 트레이스가 활성 상태인 경우를 포함하여 파이프라인의 추적을 비활성화할지 여부입니다. 기본값은 `False`입니다. 호출자의 트레이스와 스팬은 파이프라인 외부에서 활성 상태로 유지됩니다.

#### `tracing` {#agents.voice.pipeline_config.VoicePipelineConfig.tracing}

`class-attribute` `instance-attribute`

```python
tracing: TracingConfig | None = None
```

이 파이프라인의 추적 구성입니다.

#### `trace_include_sensitive_data` {#agents.voice.pipeline_config.VoicePipelineConfig.trace_include_sensitive_data}

`class-attribute` `instance-attribute`

```python
trace_include_sensitive_data: bool = True
```

트레이스에 민감한 데이터를 포함할지 여부입니다. 기본값은 `True`입니다. 이는 음성 파이프라인에만 해당하며, 워크플로 내부에서 일어나는 일에는 해당하지 않습니다.

#### `trace_include_sensitive_audio_data` {#agents.voice.pipeline_config.VoicePipelineConfig.trace_include_sensitive_audio_data}

`class-attribute` `instance-attribute`

```python
trace_include_sensitive_audio_data: bool = True
```

트레이스에 오디오 데이터를 포함할지 여부입니다. 기본값은 `True`입니다.

#### `workflow_name` {#agents.voice.pipeline_config.VoicePipelineConfig.workflow_name}

`class-attribute` `instance-attribute`

```python
workflow_name: str = 'Voice Agent'
```

추적에 사용할 워크플로의 이름입니다. 기본값은 `Voice Agent`입니다.

#### `group_id` {#agents.voice.pipeline_config.VoicePipelineConfig.group_id}

`class-attribute` `instance-attribute`

```python
group_id: str = field(default_factory=gen_group_id)
```

동일한 대화 또는 프로세스의 여러 트레이스를 연결하기 위해 추적에 사용할 그룹화 식별자입니다. 제공하지 않으면 무작위 그룹 ID를 만듭니다.

#### `trace_metadata` {#agents.voice.pipeline_config.VoicePipelineConfig.trace_metadata}

`class-attribute` `instance-attribute`

```python
trace_metadata: dict[str, Any] | None = None
```

트레이스에 포함할 추가 메타데이터의 선택적 딕셔너리입니다.

#### `stt_settings` {#agents.voice.pipeline_config.VoicePipelineConfig.stt_settings}

`class-attribute` `instance-attribute`

```python
stt_settings: STTModelSettings = field(default_factory=STTModelSettings)
```

STT 모델에 사용할 설정입니다.

#### `tts_settings` {#agents.voice.pipeline_config.VoicePipelineConfig.tts_settings}

`class-attribute` `instance-attribute`

```python
tts_settings: TTSModelSettings = field(default_factory=TTSModelSettings)
```

TTS 모델에 사용할 설정입니다.

