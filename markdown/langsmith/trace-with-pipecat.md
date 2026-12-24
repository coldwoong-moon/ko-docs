<!-- 원문: https://docs.langchain.com/langsmith/trace-with-pipecat | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Pipecat 에이전트 추적하기

!!! note

    이 통합은 [베타](https://docs.langchain.com/langsmith/release-stages)이므로 API가 변경될 수 있습니다.

LangSmith Pipecat 통합으로 [Pipecat](https://pipecat.ai/) 음성 에이전트를 LangSmith에 추적합니다. 상위 수준의 규칙은 [음성 추적 기초](trace-voice-fundamentals.md)를 참고하세요.

!!! note

    Pipecat 통합에는 `langsmith[pipecat]>=0.9.7`이 필요합니다.

통합은 Pipecat이 이미 내보내는 스팬에 연결해 LangSmith의 추적 형식으로 매핑하므로, 각 대화는 파이프라인 단계(STT, LLM, TTS)마다 스팬이 있는 단일 LangSmith 트레이스가 됩니다. STT/LLM/TTS 캐스케이드와 음성 대 음성(실시간) 모델을 모두 다룹니다. 실시간 모델(예: `OpenAIRealtimeLLMService`)에서 사용자의 트랜스크립트를 캡처하려면 호출이 하나 더 필요합니다. [Pipecat을 실시간 모델과 함께 사용하는 경우](#when-using-pipecat-with-a-realtime-model)를 참고하세요.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

파이프라인이 사용하는 Pipecat 서비스 extras와 함께 통합을 설치하세요.

=== "pip"

    ```bash
    pip install "langsmith[pipecat]" "pipecat-ai[openai,local,tracing]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[pipecat]" "pipecat-ai[openai,local,tracing]"
    ```

## 환경 변수 설정하기

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

통합은 환경에서 LangSmith 자격 증명을 읽고 OpenTelemetry를 통해 LangSmith로 내보냅니다.

```bash title=".env"
LANGSMITH_API_KEY=<your-langsmith-api-key>
LANGSMITH_TRACING=true
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="local"
OPENAI_API_KEY=<your-openai-api-key>
```

## 추적 설정하기

`configure_pipecat`을 임포트하고 파이프라인을 구성하기 전에 한 번 호출하세요. `PipelineTask`에서 추적을 활성화하세요.

```python
from langsmith.integrations.pipecat import configure_pipecat
from pipecat.pipeline.task import PipelineParams, PipelineTask

# Install the tracer and the LangSmith span processor.
configure_pipecat()

task = PipelineTask(
    pipeline,
    params=PipelineParams(enable_metrics=True),
    enable_tracing=True,
    enable_turn_tracking=True,
    conversation_id=conversation_id,
)
```

!!! note

    `enable_tracing=True`, `enable_turn_tracking=True`, `enable_metrics=True`를 설정하세요. 추적에는 턴 추적이 필요하며, 메트릭은 각 스팬의 지연 시간과 토큰 데이터를 제공합니다.

### LangGraph 또는 LangChain 에이전트를 LLM으로 사용하기

LLM 단계가 프로세스 내 [LangGraph 또는 LangChain](https://docs.langchain.com/oss/python/langgraph/overview) 에이전트라면 모델과 도구 실행이 별도의 트레이스를 형성하지 않고 Pipecat의 `llm` 스팬 안에 중첩되어야 합니다. 그러려면 다음과 같이 하세요.

- `configure_pipecat(llm_span_kind="chain")`을 전달하세요. 실제로 추론 요청을 나타내지 않는 중첩 `llm` 스팬을 피할 수 있습니다.
- 환경에서 `LANGSMITH_TRACING_MODE=otel`을 설정하세요. 이 설정이 없으면 해당 실행이 LangSmith에 직접 전송되어 중첩되지 않고 별도의 트레이스를 형성합니다.

### 자체 트레이서 프로바이더 사용하기

`configure_pipecat()`은 `TracerProvider`를 만들고, LangSmith 스팬 프로세서를 등록하고, 이를 Pipecat에 연결합니다. 이미 관리하는 `TracerProvider`(예: 다른 OpenTelemetry 백엔드로도 내보내는 프로바이더)로 스팬을 보내려면 `configure_pipecat`을 건너뛰고 프로바이더에 프로세서를 직접 추가하세요.

```python
from langsmith.integrations.pipecat import PipecatLangSmithSpanProcessor

provider.add_span_processor(PipecatLangSmithSpanProcessor())
```

## 대화를 스레드로 묶기

스레드 수준 보기와 토큰 및 비용 집계를 위해 대화의 실행을 LangSmith [스레드](threads.md)로 묶으려면 대화의 스팬이 내보내지기 전에 대화마다 `set_thread_id`를 한 번 호출하세요.

```python
from langsmith.integrations.pipecat import configure_pipecat, set_thread_id

configure_pipecat()
set_thread_id(conversation_id)
```

## Pipecat을 실시간 모델과 함께 사용하는 경우

음성 대 음성(실시간) 모델에는 별도의 음성 텍스트 변환 단계가 없으므로 사용자의 트랜스크립트가 OTel 스팬으로 내보내지지 않습니다. 대신 사용자 컨텍스트 애그리게이터의 `on_user_turn_message_added` 콜백을 통해 전달되며, Pipecat은 최종 사용자 텍스트를 확보하면 이 콜백을 호출합니다. 이를 연결하지 않으면 트레이스에 어시스턴트 쪽만 표시됩니다.

컨텍스트 애그리게이터를 만든 직후 `instrument_user_aggregator`를 한 번 호출하면 SDK가 해당 콜백을 대신 구독하고 각 트랜스크립트를 해당 턴과 짝지어 줍니다. `set_thread_id`에 전달한 ID로 상관관계를 맺으므로 먼저 이를 설정하고 같은 ID를 전달하세요.

!!! note

    `instrument_user_aggregator`에는 `langsmith[pipecat]>=0.10.6`이 필요합니다.

```python
from langsmith.integrations.pipecat import configure_pipecat, set_thread_id
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import LLMContextAggregatorPair
from pipecat.services.openai.realtime.events import (
    AudioConfiguration,
    AudioInput,
    AudioOutput,
    InputAudioTranscription,
    SessionProperties,
)
from pipecat.services.openai.realtime.llm import OpenAIRealtimeLLMService

conversation_id = "..."  # any id that identifies the conversation
span_processor = configure_pipecat()
set_thread_id(conversation_id)

llm = OpenAIRealtimeLLMService(
    api_key=openai_api_key,
    settings=OpenAIRealtimeLLMService.Settings(
        model="gpt-realtime",
        session_properties=SessionProperties(
            # Enable input-audio transcription: OpenAI Realtime sends the model
            # raw audio and, by default, produces no user-side text. Without this
            # the context aggregator never fires, so the user's turns never reach
            # the trace.
            audio=AudioConfiguration(
                input=AudioInput(transcription=InputAudioTranscription()),
                output=AudioOutput(voice="marin"),
            ),
        ),
    ),
)

context = LLMContext(messages=[{"role": "system", "content": "..."}])
context_aggregator = LLMContextAggregatorPair(context, realtime_service_mode=True)
span_processor.instrument_user_aggregator(context_aggregator, conversation_id)  # capture the user transcript
```

OpenAI Realtime에서는 세션에서 입력 오디오 전사(`InputAudioTranscription`)도 활성화하세요. 그렇지 않으면 모델이 원시 오디오를 받고 사용자 쪽 텍스트를 만들지 않으므로 애그리게이터가 호출되지 않습니다. 애그리게이터를 통해 사용자의 텍스트를 자체적으로 제공하는 다른 실시간 서비스(예: Gemini Live)에는 추가 세션 구성 없이 `instrument_user_aggregator` 호출만 필요합니다.

`instrument_user_aggregator`는 실시간 모델에서만 호출하세요. STT/LLM/TTS 캐스케이드에서는 트랜스크립트가 이미 음성 텍스트 변환 단계에서 캡처되므로, 여기서 호출하면 사용자의 턴이 두 번 기록됩니다.

## 대화 오디오 녹음하기

Pipecat의 [`AudioBufferProcessor`](https://docs.pipecat.ai/api-reference/server/utilities/audio/audio-buffer-processor)를 사용해 대화 오디오를 트레이스에 첨부하세요. 실제로 재생된 내용(사용자가 끼어들어 잘린 이후의 내용)을 캡처하도록 `transport.output()` 뒤에 배치하고, 이를 통합에 전달한 다음, 세션이 실행되면 시작하세요.

```python
from pipecat.processors.audio.audio_buffer_processor import AudioBufferProcessor

span_processor = configure_pipecat()

# Stereo: user on the left channel, agent on the right.
audiobuffer = AudioBufferProcessor(num_channels=2, buffer_size=32_000)
span_processor.attach_audio_buffer(audiobuffer, conversation_id=conversation_id)

pipeline = Pipeline([
    transport.input(),
    stt,
    context_aggregator.user(),
    llm,
    tts,
    transport.output(),
    audiobuffer,                     # after output(): records what was heard
    context_aggregator.assistant(),
])

await audiobuffer.start_recording()
```

통합은 대화가 끝날 때 녹음을 대화 루트에 첨부합니다. 기반이 되는 첨부 API는 [트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)를 참고하세요.

## 다음 단계

- **[음성 기초](trace-voice-fundamentals.md)**

    음성 에이전트 추적의 핵심 규칙.

- **[트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)**

    대화 오디오 녹음을 트레이스에 첨부합니다.
