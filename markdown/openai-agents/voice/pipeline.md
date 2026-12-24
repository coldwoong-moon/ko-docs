<!-- 원문: https://openai.github.io/openai-agents-python/voice/pipeline/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 파이프라인 및 워크플로

[`VoicePipeline`](https://openai.github.io/openai-agents-python/ref/voice/pipeline/#agents.voice.pipeline.VoicePipeline) 클래스는 에이전트 워크플로를 음성 앱으로 쉽게 전환할 수 있게 해줍니다. 실행할 워크플로를 전달하면 파이프라인이 입력 오디오 전사, 오디오 종료 감지, 적절한 시점의 워크플로 호출, 워크플로 출력의 오디오 변환을 처리합니다.

```mermaid
graph LR
    %% Input
    A["🎤 Audio Input"]

    %% Voice Pipeline
    subgraph Voice_Pipeline [Voice Pipeline]
        direction TB
        B["Transcribe (speech-to-text)"]
        C["Your Code"]:::highlight
        D["Text-to-speech"]
        B --> C --> D
    end

    %% Output
    E["🎧 Audio Output"]

    %% Flow
    A --> Voice_Pipeline
    Voice_Pipeline --> E

    %% Custom styling
    classDef highlight fill:#ffcc66,stroke:#333,stroke-width:1px,font-weight:700;

```

## 파이프라인 구성 {#configuring-a-pipeline}

파이프라인을 만들 때 다음 몇 가지 항목을 설정할 수 있습니다.

1. 새 오디오가 전사될 때마다 실행되는 코드인 [`workflow`](https://openai.github.io/openai-agents-python/ref/voice/workflow/#agents.voice.workflow.VoiceWorkflowBase)
2. 사용할 [`speech-to-text`](https://openai.github.io/openai-agents-python/ref/voice/model/#agents.voice.model.STTModel) 및 [`text-to-speech`](https://openai.github.io/openai-agents-python/ref/voice/model/#agents.voice.model.TTSModel) 모델
3. 다음과 같은 항목을 구성할 수 있는 [`config`](https://openai.github.io/openai-agents-python/ref/voice/pipeline_config/#agents.voice.pipeline_config.VoicePipelineConfig)
    - 모델 이름을 모델에 매핑할 수 있는 모델 공급자
    - 트레이싱 비활성화 여부, 오디오 파일 업로드 여부, 워크플로 이름, 트레이스 ID 등을 포함한 트레이싱
    - 프롬프트, 언어, 사용되는 데이터 형식과 같은 TTS 및 STT 모델 설정

### 단일 에이전트 워크플로에 애플리케이션 컨텍스트 전달 {#pass-application-context-to-a-single-agent-workflow}

음성 에이전트, 해당 도구 또는 수명 주기 훅에 애플리케이션 상태나 종속성이 필요한 경우 [`SingleAgentVoiceWorkflow`](https://openai.github.io/openai-agents-python/ref/voice/workflow/#agents.voice.workflow.SingleAgentVoiceWorkflow)에 `context` 값을 전달합니다.

```python
from dataclasses import dataclass

from agents import Agent
from agents.voice import SingleAgentVoiceWorkflow, VoicePipeline


@dataclass
class VoiceContext:
    user_id: str


agent = Agent[VoiceContext](name="Voice assistant")
workflow = SingleAgentVoiceWorkflow(
    agent,
    context=VoiceContext(user_id="user-123"),
)
pipeline = VoicePipeline(workflow=workflow)
```

워크플로는 이후 전사 턴을 포함하여 자신이 시작하는 모든 에이전트 실행에 동일한 컨텍스트 객체를 전달합니다. 도구와 수명 주기 훅은 [`RunContextWrapper.context`](https://openai.github.io/openai-agents-python/ref/run_context/#agents.run_context.RunContextWrapper.context)을 통해 이를 받습니다. 컨텍스트는 애플리케이션 내부에만 유지되며 모델로 전송되지 않습니다. 타입 지정 및 수명 주기 지침은 [컨텍스트 관리](../context.md)를 참고하세요.

### 도구 답변을 직접 음성으로 출력 {#speak-a-direct-tool-answer}

[`SingleAgentVoiceWorkflow`](https://openai.github.io/openai-agents-python/ref/voice/workflow/#agents.voice.workflow.SingleAgentVoiceWorkflow)는 스트리밍된 모델 텍스트를 음성 모델로 전송합니다. `tool_use_behavior="stop_on_first_tool"`로 인해 도구 결과만으로 실행이 종료되면 워크플로는 아무 소리도 내지 않습니다. 모델이 답변을 작성하게 하려면 기본값 `"run_llm_again"`을 유지하세요.

두 번째 모델 호출을 건너뛰려면 [`VoiceWorkflowBase`](https://openai.github.io/openai-agents-python/ref/voice/workflow/#agents.voice.workflow.VoiceWorkflowBase)를 구현하고 사용자에게 들려줄 텍스트를 yield하세요. 도구 결과에는 내부 세부 정보가 포함될 수 있으므로 소리 내어 읽을 결과를 선택하세요.

이 워크플로는 헬프 데스크의 운영 시간에 관한 질문에 답합니다. 실행이 완료될 때까지 기다린 다음 대화 기록을 저장하고 운영 시간만 소리 내어 읽습니다.

```python
from collections.abc import AsyncIterator

from agents import Agent, ModelSettings, Runner
from agents.decorators import tool
from agents.voice import VoicePipeline, VoiceWorkflowBase

HOURS_ANSWER = "The desk closes at six."


@tool
def lookup_hours() -> str:
    """Return the help desk hours."""
    return HOURS_ANSWER


class HoursWorkflow(VoiceWorkflowBase):
    def __init__(self):
        self.agent = Agent(
            name="Help desk",
            tools=[lookup_hours],
            model_settings=ModelSettings(tool_choice="required"),
            tool_use_behavior="stop_on_first_tool",
        )
        self.history = []

    async def run(self, transcription: str) -> AsyncIterator[str]:
        self.history.append({"role": "user", "content": transcription})
        result = await Runner.run(self.agent, self.history)
        self.history = result.to_input_list()
        if result.final_output == HOURS_ANSWER:
            yield result.final_output


pipeline = VoicePipeline(workflow=HoursWorkflow())
```

### OpenAI 음성 모델 구성 {#configure-openai-speech-models}

`openai-agents` 버전 `0.28.0`부터 `VoicePipeline`의 기본 OpenAI 프로바이더는 텍스트 음성 변환에 `gpt-realtime-2.1-mini`를 사용합니다. Realtime API를 사용하려면 `tts_model`을 생략하거나 `"gpt-realtime-2.1-mini"`로 설정하세요. 프로바이더는 텍스트 세그먼트마다 Realtime 연결을 엽니다. 음성으로 나오는 단어는 입력 텍스트와 다를 수 있습니다. 애플리케이션에 정확한 문구가 필요하다면 해당 요구 사항을 충족하는 사용자 지정 [`TTSModel`](https://openai.github.io/openai-agents-python/ref/voice/model/#agents.voice.model.TTSModel)을 전달하세요.

이전 버전을 사용하거나 `tts_model="gpt-4o-mini-tts"`를 명시적으로 설정했다면 [2027년 1월 6일 종료](https://developers.openai.com/api/docs/deprecations) 전에 `0.28.0` 이상으로 업그레이드하고 이전 모델 재정의를 제거하세요. 기본 제공 프로바이더는 `gpt-realtime-2.1-mini`를 제외한 모든 모델 이름에 Speech API를 사용합니다.

기본 OpenAI 음성 모델을 구성하려면 `VoicePipelineConfig`을 통해 [`STTModelSettings`](https://openai.github.io/openai-agents-python/ref/voice/model/#agents.voice.model.STTModelSettings) 및 [`TTSModelSettings`](https://openai.github.io/openai-agents-python/ref/voice/model/#agents.voice.model.TTSModelSettings)을 전달합니다.

```python
from agents.voice import STTModelSettings, TTSModelSettings, VoicePipeline, VoicePipelineConfig

config = VoicePipelineConfig(
    stt_settings=STTModelSettings(
        language="en",
        prompt="A customer support call about product AC-42.",
    ),
    tts_settings=TTSModelSettings(
        voice="marin",
    ),
)
pipeline = VoicePipeline(workflow=workflow, config=config)
```

전체 오디오 입력의 경우 `STTModelSettings.language` 및 `prompt`이 전사 요청에 전달됩니다. [`StreamedAudioInput`](https://openai.github.io/openai-agents-python/ref/voice/input/#agents.voice.input.StreamedAudioInput)의 경우 WebSocket 세션을 구성할 때 OpenAI 전사 세션에도 `language`, `prompt`과 스트리밍 전용 설정인 `languages` 및 `keywords`이 전달됩니다. `gpt-transcribe` 및 `gpt-live-transcribe`는 예상 입력 언어 목록인 `languages`과 오디오에 등장할 수 있는 리터럴 용어 목록인 `keywords`을 사용합니다. `languages`이 설정되면 `language`보다 우선합니다. 그렇지 않으면 이 두 모델은 단일 SDK `language` 값을 요소가 하나인 `languages` 목록으로 받습니다. 다른 전사 모델은 단수형 `language` 필드를 계속 받습니다. API에서 지원하는 언어 코드를 사용하고, 전사 작업을 다시 설명하는 대신 `prompt`을 사용해 녹음 또는 녹음 환경을 설명하세요. 키워드는 전사 힌트이며 필수 출력은 아닙니다. OpenAI [전사 컨텍스트 가이드](https://developers.openai.com/api/docs/guides/transcription#improve-transcription-quality)를 참고하세요.

예상 언어 간에 전환할 수 있는 스트리밍 전사의 경우 스트리밍 전용 필드를 명시적으로 구성합니다.

```python
config = VoicePipelineConfig(
    stt_settings=STTModelSettings(
        languages=["en", "es"],
        keywords=["AC-42", "Agents SDK"],
        prompt="A customer support call about product AC-42.",
    ),
)
```

`TTSModelSettings.dtype`은 `np.int16`, `np.float32`, `"int16"`, `"float32"` 및 `"f4"` 같은 별칭을 포함하여 네이티브 `int16` 또는 `float32`으로 해석되는 NumPy dtype 표기를 허용합니다. 파이프라인이 스트리밍 TTS 오디오를 변환할 때 다른 dtype 및 비네이티브 바이트 순서를 사용하면 [`UserError`](https://openai.github.io/openai-agents-python/ref/exceptions/#agents.exceptions.UserError)가 발생합니다.

기본 Realtime 모델에는 `ash`(기본값), `marin`, `cedar` 같은 음성을 사용하세요. `TTSModelSettings.speed`를 설정한다면 `0.25`부터 `1.5`까지의 값을 선택하세요. 프로바이더는 이 모델에서 `fable`, `onyx`, `nova`를 거부합니다. 모델별 지원 여부는 [음성 옵션](https://developers.openai.com/api/docs/guides/text-to-speech#voice-options)을 참조하세요. OpenAI 사용자 지정 음성을 사용할 수 있는 조직은 사용자 지정 음성 ID를 대신 전달할 수 있습니다.

```python
config = VoicePipelineConfig(
    tts_settings=TTSModelSettings(
        voice={"id": "voice_123abc"},
    ),
)
```

사용자 지정 음성은 자격을 갖춘 고객만 사용할 수 있으며, 사용하기 전에 OpenAI API를 통해 생성해야 합니다. 액세스, 동의 및 생성 요구 사항은 OpenAI [사용자 지정 음성 가이드](https://developers.openai.com/api/docs/guides/text-to-speech#custom-voices)를 참고하세요.

[`OpenAIVoiceModelProvider`](https://openai.github.io/openai-agents-python/ref/voice/models/openai_model_provider/#agents.voice.models.openai_model_provider.OpenAIVoiceModelProvider)은 구성된 `AsyncOpenAI` 클라이언트를 스트리밍되지 않는 전사 요청, TTS 요청 및 스트리밍 STT 연결에 사용합니다. 스트리밍 STT WebSocket 연결은 해당 클라이언트에서 엔드포인트, 인증 및 기본 헤더, 기본 쿼리 매개변수를 가져옵니다. 공급자 소유권 및 우선순위 규칙은 [API 키 및 클라이언트](../config.md#api-keys-and-clients)를 참고하세요.

## 파이프라인 실행 {#running-a-pipeline}

[`run()`](https://openai.github.io/openai-agents-python/ref/voice/pipeline/#agents.voice.pipeline.VoicePipeline.run) 메서드를 통해 파이프라인을 실행할 수 있으며, 다음 두 가지 형식으로 오디오 입력을 전달할 수 있습니다.

1. [`AudioInput`](https://openai.github.io/openai-agents-python/ref/voice/input/#agents.voice.input.AudioInput)은 전체 오디오 입력이 있고 그에 대한 결과만 생성하려는 경우 사용합니다. 화자가 말하기를 마친 시점을 감지할 필요가 없는 경우에 유용합니다. 예를 들어 사전 녹음된 오디오를 사용하거나 사용자가 말하기를 마친 시점이 명확한 푸시 투 토크 앱에서 사용할 수 있습니다.
2. [`StreamedAudioInput`](https://openai.github.io/openai-agents-python/ref/voice/input/#agents.voice.input.StreamedAudioInput)은 사용자가 말하기를 마친 시점을 감지해야 할 수 있는 경우 사용합니다. 오디오 청크가 감지되는 대로 전달할 수 있으며, 음성 파이프라인은 "활동 감지"라는 프로세스를 통해 적절한 시점에 에이전트 워크플로를 자동으로 실행합니다.

## 결과 {#results}

음성 파이프라인 실행 결과는 [`StreamedAudioResult`](https://openai.github.io/openai-agents-python/ref/voice/result/#agents.voice.result.StreamedAudioResult)입니다. 이 객체를 사용하면 이벤트가 발생하는 대로 스트리밍할 수 있습니다. [`VoiceStreamEvent`](https://openai.github.io/openai-agents-python/ref/voice/events/#agents.voice.events.VoiceStreamEvent)에는 다음과 같은 몇 가지 유형이 있습니다.

1. 오디오 청크가 포함된 [`VoiceStreamEventAudio`](https://openai.github.io/openai-agents-python/ref/voice/events/#agents.voice.events.VoiceStreamEventAudio)
2. 턴 시작 또는 종료와 같은 수명 주기 이벤트를 알려주는 [`VoiceStreamEventLifecycle`](https://openai.github.io/openai-agents-python/ref/voice/events/#agents.voice.events.VoiceStreamEventLifecycle)
3. 오류 이벤트인 [`VoiceStreamEventError`](https://openai.github.io/openai-agents-python/ref/voice/events/#agents.voice.events.VoiceStreamEventError)

애플리케이션이 [`StreamedAudioResult.stream()`](https://openai.github.io/openai-agents-python/ref/voice/result/#agents.voice.result.StreamedAudioResult.stream)을 소비하는 동안 파이프라인을 종료시키는 오류가 발생합니다. 그 외에는 정상적으로 실행되었지만 음성 텍스트 변환 세션을 종료하지 못한 경우, 스트림은 무기한 기다리는 대신 해당 종료 오류를 발생시킵니다. 턴이 이미 실패했고 전사 세션 종료도 실패한 경우, 스트림은 원래 턴 오류를 기본 오류로 유지합니다.

```python
result = await pipeline.run(input)

async for event in result.stream():
    if event.type == "voice_stream_event_audio":
        # play audio
        pass
    elif event.type == "voice_stream_event_lifecycle":
        # lifecycle
        pass
    elif event.type == "voice_stream_event_error":
        # error
        pass
```

## 모범 사례 {#best-practices}

### 인터럽션(중단 처리) {#interruptions}

현재 Agents SDK는 [`StreamedAudioInput`](https://openai.github.io/openai-agents-python/ref/voice/input/#agents.voice.input.StreamedAudioInput)에 기본 제공 인터럽션 처리를 제공하지 않습니다. 대신 감지된 각 턴마다 워크플로가 별도로 실행됩니다. 애플리케이션 내에서 인터럽션을 처리하려면 [`VoiceStreamEventLifecycle`](https://openai.github.io/openai-agents-python/ref/voice/events/#agents.voice.events.VoiceStreamEventLifecycle) 이벤트를 수신할 수 있습니다. `turn_started`은 새 턴이 전사되어 처리가 시작됨을 나타냅니다. `turn_ended`은 해당 턴의 모든 오디오가 전달된 후 트리거됩니다. 이러한 이벤트를 사용하여 모델이 턴을 시작할 때 화자의 마이크를 음소거하고, 애플리케이션이 해당 턴과 관련된 모든 오디오 재생을 마친 후 음소거를 해제할 수 있습니다.
