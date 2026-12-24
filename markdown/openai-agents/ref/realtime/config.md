<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/config/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 실시간 구성

## 실행 구성

<a id="agents.realtime.config.RealtimeRunConfig"></a>

기반 클래스: `TypedDict`

실시간 에이전트 세션을 실행하기 위한 구성입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L282-L314)

### `model_settings` {#agents.realtime.config.RealtimeRunConfig.model_settings}

`instance-attribute`

```python
model_settings: NotRequired[RealtimeSessionModelSettings]
```

실시간 모델 세션의 설정입니다.

### `output_guardrails` {#agents.realtime.config.RealtimeRunConfig.output_guardrails}

`instance-attribute`

```python
output_guardrails: NotRequired[list[OutputGuardrail[Any]]]
```

에이전트의 응답에 대해 실행할 출력 가드레일의 리스트입니다.

### `guardrails_settings` {#agents.realtime.config.RealtimeRunConfig.guardrails_settings}

`instance-attribute`

```python
guardrails_settings: NotRequired[RealtimeGuardrailsSettings]
```

가드레일 실행 설정입니다.

### `tracing_disabled` {#agents.realtime.config.RealtimeRunConfig.tracing_disabled}

`instance-attribute`

```python
tracing_disabled: NotRequired[bool]
```

이 실행에 대해 추적이 비활성화되는지 여부입니다.

### `async_tool_calls` {#agents.realtime.config.RealtimeRunConfig.async_tool_calls}

`instance-attribute`

```python
async_tool_calls: NotRequired[bool]
```

함수 도구 호출을 비동기적으로 실행할지 여부입니다. 기본값은 True입니다.

### `tool_execution` {#agents.realtime.config.RealtimeRunConfig.tool_execution}

`instance-attribute`

```python
tool_execution: NotRequired[RealtimeToolExecutionConfig]
```

로컬 실시간 도구 호출을 위한 SDK 측 실행 설정입니다.

### `tool_error_formatter` {#agents.realtime.config.RealtimeRunConfig.tool_error_formatter}

`instance-attribute`

```python
tool_error_formatter: NotRequired[ToolErrorFormatter]
```

모델에 반환되는 도구 승인 거부 메시지의 형식을 지정하는 선택적 콜백입니다.

Realtime은 명시적인 거부 메시지가 설정되지 않은 경우에만 ``kind="approval_rejected"``로 이를 호출합니다. 명시적인 ``rejection_message``가 우선합니다. ``None``을 반환하거나 예외를 발생시키면 SDK 기본 거부 메시지가 유지됩니다.

이 콜백은 함수 도구 예외나 알 수 없는 도구 오류의 형식을 지정하지 않습니다. 일반 ``Runner``는 ``RunConfig.tool_error_formatter``를 통해 더 폭넓은 형식 지정을 지원합니다. Realtime에서 함수별 오류 메시지를 사용하려면 ``@tool``에 ``failure_error_function``을 설정하세요. 모델이 볼 수 있도록 애플리케이션이 승인한 세부 정보만 반환하세요.

## 모델 설정

<a id="agents.realtime.config.RealtimeSessionModelSettings"></a>

기반 클래스: `TypedDict`

실시간 모델 세션의 모델 설정입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L180-L245)

### `model_name` {#agents.realtime.config.RealtimeSessionModelSettings.model_name}

`instance-attribute`

```python
model_name: NotRequired[RealtimeModelName]
```

사용할 실시간 모델의 이름입니다.

### `instructions` {#agents.realtime.config.RealtimeSessionModelSettings.instructions}

`instance-attribute`

```python
instructions: NotRequired[str]
```

모델의 시스템 instructions입니다.

### `prompt` {#agents.realtime.config.RealtimeSessionModelSettings.prompt}

`instance-attribute`

```python
prompt: NotRequired[Prompt]
```

모델에 사용할 프롬프트입니다.

### `modalities` {#agents.realtime.config.RealtimeSessionModelSettings.modalities}

`instance-attribute`

```python
modalities: NotRequired[list[Literal['text', 'audio']]]
```

모델이 지원해야 하는 모달리티입니다.

### `output_modalities` {#agents.realtime.config.RealtimeSessionModelSettings.output_modalities}

`instance-attribute`

```python
output_modalities: NotRequired[list[Literal['text', 'audio']]]
```

모델이 지원해야 하는 출력 모달리티입니다.

### `audio` {#agents.realtime.config.RealtimeSessionModelSettings.audio}

`instance-attribute`

```python
audio: NotRequired[RealtimeAudioConfig]
```

세션의 오디오 구성입니다.

### `voice` {#agents.realtime.config.RealtimeSessionModelSettings.voice}

`instance-attribute`

```python
voice: NotRequired[RealtimeVoice]
```

오디오 출력에 사용할 음성입니다.

### `speed` {#agents.realtime.config.RealtimeSessionModelSettings.speed}

`instance-attribute`

```python
speed: NotRequired[float]
```

모델 응답의 속도입니다.

### `max_output_tokens` {#agents.realtime.config.RealtimeSessionModelSettings.max_output_tokens}

`instance-attribute`

```python
max_output_tokens: NotRequired[int | Literal['inf']]
```

도구 호출을 포함하여 단일 어시스턴트 응답의 최대 출력 토큰 수입니다.

출력 토큰을 제한하려면 1에서 4096 사이의 정수를 제공하고, 주어진 모델에서 사용할 수 있는 최대 토큰을 사용하려면 ``"inf"``를 제공하세요. 서버 측 기본값은 ``"inf"``입니다.

### `input_audio_format` {#agents.realtime.config.RealtimeSessionModelSettings.input_audio_format}

`instance-attribute`

```python
input_audio_format: NotRequired[RealtimeAudioFormat | OpenAIRealtimeAudioFormats]
```

입력 오디오 스트림의 형식입니다.

### `output_audio_format` {#agents.realtime.config.RealtimeSessionModelSettings.output_audio_format}

`instance-attribute`

```python
output_audio_format: NotRequired[RealtimeAudioFormat | OpenAIRealtimeAudioFormats]
```

출력 오디오 스트림의 형식입니다.

### `input_audio_transcription` {#agents.realtime.config.RealtimeSessionModelSettings.input_audio_transcription}

`instance-attribute`

```python
input_audio_transcription: NotRequired[RealtimeInputAudioTranscriptionConfig]
```

입력 오디오를 전사하기 위한 구성입니다.

### `input_audio_noise_reduction` {#agents.realtime.config.RealtimeSessionModelSettings.input_audio_noise_reduction}

`instance-attribute`

```python
input_audio_noise_reduction: NotRequired[RealtimeInputAudioNoiseReductionConfig | None]
```

입력 오디오의 노이즈 감소 구성입니다.

### `turn_detection` {#agents.realtime.config.RealtimeSessionModelSettings.turn_detection}

`instance-attribute`

```python
turn_detection: NotRequired[RealtimeTurnDetectionConfig | None]
```

대화 턴을 감지하기 위한 구성이며, 감지를 비활성화하려면 ``None``입니다.

### `tool_choice` {#agents.realtime.config.RealtimeSessionModelSettings.tool_choice}

`instance-attribute`

```python
tool_choice: NotRequired[ToolChoice]
```

모델이 호출할 도구를 선택하는 방식입니다.

### `parallel_tool_calls` {#agents.realtime.config.RealtimeSessionModelSettings.parallel_tool_calls}

`instance-attribute`

```python
parallel_tool_calls: NotRequired[bool]
```

모델이 병렬 도구 호출을 할 수 있는지 여부입니다.

### `reasoning` {#agents.realtime.config.RealtimeSessionModelSettings.reasoning}

`instance-attribute`

```python
reasoning: NotRequired[RealtimeReasoningConfig]
```

실시간 모델 응답의 추론 구성입니다.

### `tools` {#agents.realtime.config.RealtimeSessionModelSettings.tools}

`instance-attribute`

```python
tools: NotRequired[list[Tool]]
```

모델이 사용할 수 있는 도구의 리스트입니다.

### `handoffs` {#agents.realtime.config.RealtimeSessionModelSettings.handoffs}

`instance-attribute`

```python
handoffs: NotRequired[list[Handoff]]
```

핸드오프 구성의 리스트입니다.

### `tracing` {#agents.realtime.config.RealtimeSessionModelSettings.tracing}

`instance-attribute`

```python
tracing: NotRequired[RealtimeModelTracingConfig | None]
```

요청 추적의 구성입니다.

## 오디오 구성

<a id="agents.realtime.config.RealtimeInputAudioTranscriptionConfig"></a>

기반 클래스: `TypedDict`

실시간 세션의 오디오 전사 구성입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L76-L107)

### `language` {#agents.realtime.config.RealtimeInputAudioTranscriptionConfig.language}

`instance-attribute`

```python
language: NotRequired[str]
```

전사의 언어 코드입니다.

### `model` {#agents.realtime.config.RealtimeInputAudioTranscriptionConfig.model}

`instance-attribute`

```python
model: NotRequired[Literal['gpt-transcribe', 'gpt-live-transcribe', 'gpt-4o-transcribe', 'gpt-4o-mini-transcribe', 'gpt-4o-mini-transcribe-2025-12-15', 'gpt-4o-transcribe-diarize', 'gpt-realtime-whisper', 'whisper-1'] | str]
```

사용할 전사 모델입니다.

### `prompt` {#agents.realtime.config.RealtimeInputAudioTranscriptionConfig.prompt}

`instance-attribute`

```python
prompt: NotRequired[str]
```

전사를 안내하는 선택적 프롬프트입니다.

### `keywords` {#agents.realtime.config.RealtimeInputAudioTranscriptionConfig.keywords}

`instance-attribute`

```python
keywords: NotRequired[list[str]]
```

오디오에 나타날 수 있는 문자 그대로의 용어입니다.

### `languages` {#agents.realtime.config.RealtimeInputAudioTranscriptionConfig.languages}

`instance-attribute`

```python
languages: NotRequired[list[str]]
```

전사에서 예상되는 입력 언어입니다.

### `delay` {#agents.realtime.config.RealtimeInputAudioTranscriptionConfig.delay}

`instance-attribute`

```python
delay: NotRequired[Literal['minimal', 'low', 'medium', 'high', 'xhigh']]
```

스트리밍 전사의 지연 시간과 정확도 간의 절충입니다.

<a id="agents.realtime.config.RealtimeInputAudioNoiseReductionConfig"></a>

기반 클래스: `TypedDict`

입력 오디오의 노이즈 감소 구성입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L110-L114)

### `type` {#agents.realtime.config.RealtimeInputAudioNoiseReductionConfig.type}

`instance-attribute`

```python
type: NotRequired[Literal['near_field', 'far_field']]
```

입력 오디오에 적용할 노이즈 감소 모드입니다.

<a id="agents.realtime.config.RealtimeTurnDetectionConfig"></a>

기반 클래스: `TypedDict`

턴 감지 구성입니다. 필요한 경우 추가 공급업체 키를 허용합니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L117-L145)

### `type` {#agents.realtime.config.RealtimeTurnDetectionConfig.type}

`instance-attribute`

```python
type: NotRequired[Literal['semantic_vad', 'server_vad']]
```

사용할 음성 활동 감지의 유형입니다.

### `create_response` {#agents.realtime.config.RealtimeTurnDetectionConfig.create_response}

`instance-attribute`

```python
create_response: NotRequired[bool]
```

턴이 감지되면 응답을 만들지 여부입니다.

### `eagerness` {#agents.realtime.config.RealtimeTurnDetectionConfig.eagerness}

`instance-attribute`

```python
eagerness: NotRequired[Literal['auto', 'low', 'medium', 'high']]
```

턴 경계를 얼마나 적극적으로 감지할지입니다.

### `interrupt_response` {#agents.realtime.config.RealtimeTurnDetectionConfig.interrupt_response}

`instance-attribute`

```python
interrupt_response: NotRequired[bool]
```

어시스턴트의 응답을 중단하는 것을 허용할지 여부입니다.

### `prefix_padding_ms` {#agents.realtime.config.RealtimeTurnDetectionConfig.prefix_padding_ms}

`instance-attribute`

```python
prefix_padding_ms: NotRequired[int]
```

턴 감지 전의 패딩 시간(밀리초)입니다.

### `silence_duration_ms` {#agents.realtime.config.RealtimeTurnDetectionConfig.silence_duration_ms}

`instance-attribute`

```python
silence_duration_ms: NotRequired[int]
```

턴 감지를 트리거하는 무음 지속 시간(밀리초)입니다.

### `threshold` {#agents.realtime.config.RealtimeTurnDetectionConfig.threshold}

`instance-attribute`

```python
threshold: NotRequired[float]
```

음성 활동 감지의 임계값입니다.

### `idle_timeout_ms` {#agents.realtime.config.RealtimeTurnDetectionConfig.idle_timeout_ms}

`instance-attribute`

```python
idle_timeout_ms: NotRequired[int]
```

사용자가 이 시간 동안 유휴 상태이면 server-vad가 응답을 트리거하는 임계값입니다.

### `model_version` {#agents.realtime.config.RealtimeTurnDetectionConfig.model_version}

`instance-attribute`

```python
model_version: NotRequired[str]
```

선택적 백엔드별 VAD 모델 식별자입니다.

## 가드레일 설정

<a id="agents.realtime.config.RealtimeGuardrailsSettings"></a>

기반 클래스: `TypedDict`

실시간 세션의 출력 가드레일 설정입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L248-L256)

### `debounce_text_length` {#agents.realtime.config.RealtimeGuardrailsSettings.debounce_text_length}

`instance-attribute`

```python
debounce_text_length: NotRequired[int]
```

출력 텍스트 또는 전사 델타에 대해 가드레일을 실행하기 전에 누적할 최소 문자 수입니다. 기본값은 100입니다. 가드레일은 누적된 텍스트가 이 임계값의 1배, 2배, 3배 등에 도달할 때마다 실행됩니다.

## 모델 구성

<a id="agents.realtime.model.RealtimeModelConfig"></a>

기반 클래스: `TypedDict`

실시간 모델에 연결하기 위한 옵션입니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L138-L179)

### `api_key` {#agents.realtime.model.RealtimeModelConfig.api_key}

`instance-attribute`

```python
api_key: NotRequired[str | Callable[[], MaybeAwaitable[str]]]
```

연결할 때 사용할 API 키(또는 키를 반환하는 함수)입니다. 설정하지 않으면 모델은 합리적인 기본값을 사용하려고 시도합니다. 예를 들어 OpenAI Realtime 모델은 `OPENAI_API_KEY` 환경 변수를 사용하려고 시도합니다.

### `url` {#agents.realtime.model.RealtimeModelConfig.url}

`instance-attribute`

```python
url: NotRequired[str]
```

연결할 때 사용할 URL입니다. 설정하지 않으면 모델은 합리적인 기본값을 사용합니다. 예를 들어 OpenAI Realtime 모델은 기본 OpenAI WebSocket URL을 사용합니다.

### `headers` {#agents.realtime.model.RealtimeModelConfig.headers}

`instance-attribute`

```python
headers: NotRequired[dict[str, str]]
```

연결할 때 사용할 헤더입니다. 설정하지 않으면 모델은 합리적인 기본값을 사용합니다. 이를 설정하면 authorization 헤더가 내부적으로 설정되지 않는다는 점에 유의하세요. 예를 들어 Azure OpenAI Realtime WebSocket 연결에는 {"api-key": "your api key here"}를 사용합니다.

### `initial_model_settings` {#agents.realtime.model.RealtimeModelConfig.initial_model_settings}

`instance-attribute`

```python
initial_model_settings: NotRequired[RealtimeSessionModelSettings]
```

연결할 때 사용할 초기 모델 설정입니다.

### `playback_tracker` {#agents.realtime.model.RealtimeModelConfig.playback_tracker}

`instance-attribute`

```python
playback_tracker: NotRequired[RealtimePlaybackTracker]
```

오디오 재생 진행 상황을 추적할 때 사용할 재생 추적기입니다. 설정하지 않으면 모델은 오디오가 실시간 속도로 즉시 재생된다고 가정하는 기본 구현을 사용합니다.

재생 추적기는 중단을 처리하는 데 유용합니다. 모델은 실시간 재생 속도보다 훨씬 빠르게 오디오를 생성합니다. 따라서 중단이 발생하면 사용자에게 오디오가 얼마나 재생되었는지 모델이 아는 것이 유용합니다. 지연 시간이 짧은 시나리오에서는 오디오가 실시간 속도로 즉시 재생된다고 가정해도 괜찮습니다. 그러나 전화 통화나 기타 원격 상호작용 같은 시나리오에서는 오디오가 사용자에게 재생되는 시점을 모델에 알려 주는 재생 추적기를 설정할 수 있습니다.

### `call_id` {#agents.realtime.model.RealtimeModelConfig.call_id}

`instance-attribute`

```python
call_id: NotRequired[str]
```

새 세션을 만드는 대신 기존 실시간 통화에 연결합니다.

제공하면 전송은 모델 이름 대신 `call_id` 쿼리 문자열 매개변수를 사용하여 연결합니다. 이 저장소에서 이 흐름에 대해 제공되는 예제는 Realtime Calls API를 통한 SIP입니다.

## 추적 구성

<a id="agents.realtime.config.RealtimeModelTracingConfig"></a>

기반 클래스: `TypedDict`

실시간 모델 세션의 추적 구성입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L269-L279)

### `workflow_name` {#agents.realtime.config.RealtimeModelTracingConfig.workflow_name}

`instance-attribute`

```python
workflow_name: NotRequired[str]
```

추적에 사용할 워크플로 이름입니다.

### `group_id` {#agents.realtime.config.RealtimeModelTracingConfig.group_id}

`instance-attribute`

```python
group_id: NotRequired[str]
```

여러 트레이스를 함께 연결하기 위해 추적에 사용할 그룹 식별자입니다.

### `metadata` {#agents.realtime.config.RealtimeModelTracingConfig.metadata}

`instance-attribute`

```python
metadata: NotRequired[dict[str, Any]]
```

트레이스에 포함할 추가 메타데이터입니다.

## 사용자 입력 타입

<a id="agents.realtime.config.RealtimeUserInput"></a>

문자열 또는 구조화된 메시지일 수 있는 사용자 입력입니다.

<a id="agents.realtime.config.RealtimeUserInputText"></a>

기반 클래스: `TypedDict`

사용자의 텍스트 입력입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L319-L326)

### `type` {#agents.realtime.config.RealtimeUserInputText.type}

`instance-attribute`

```python
type: Literal['input_text']
```

텍스트 입력의 타입 식별자입니다.

### `text` {#agents.realtime.config.RealtimeUserInputText.text}

`instance-attribute`

```python
text: str
```

사용자의 텍스트 콘텐츠입니다.

<a id="agents.realtime.config.RealtimeUserInputMessage"></a>

기반 클래스: `TypedDict`

사용자의 메시지 입력입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L337-L347)

### `type` {#agents.realtime.config.RealtimeUserInputMessage.type}

`instance-attribute`

```python
type: Literal['message']
```

메시지 입력의 타입 식별자입니다.

### `role` {#agents.realtime.config.RealtimeUserInputMessage.role}

`instance-attribute`

```python
role: Literal['user']
```

사용자 메시지의 역할 식별자입니다.

### `content` {#agents.realtime.config.RealtimeUserInputMessage.content}

`instance-attribute`

```python
content: list[RealtimeUserInputText | RealtimeUserInputImage]
```

메시지에 있는 콘텐츠 항목(텍스트 및 이미지)의 리스트입니다.

## 클라이언트 메시지

<a id="agents.realtime.config.RealtimeClientMessage"></a>

기반 클래스: `TypedDict`

모델로 보낼 원시 메시지입니다.

소스 코드: [`agents/realtime/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/config.py#L66-L73)

### `type` {#agents.realtime.config.RealtimeClientMessage.type}

`instance-attribute`

```python
type: str
```

메시지의 타입입니다.

### `other_data` {#agents.realtime.config.RealtimeClientMessage.other_data}

`instance-attribute`

```python
other_data: NotRequired[dict[str, Any]]
```

메시지 본문에 병합됩니다.

## 타입 별칭

<a id="agents.realtime.config.RealtimeModelName"></a>

실시간 모델의 이름입니다.

<a id="agents.realtime.config.RealtimeAudioFormat"></a>

실시간 오디오 스트림의 오디오 형식입니다.

