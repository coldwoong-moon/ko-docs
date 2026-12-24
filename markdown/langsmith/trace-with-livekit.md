<!-- 원문: https://docs.langchain.com/langsmith/trace-with-livekit | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LiveKit 에이전트 추적하기

!!! note

    이 통합은 [베타](https://docs.langchain.com/langsmith/release-stages)이므로 API가 변경될 수 있습니다.

LangSmith LiveKit 통합을 사용해 트랜스크립트와 오디오 녹음을 포함한 [LiveKit Agents](https://docs.livekit.io/agents/) 음성 에이전트를 추적합니다. 상위 수준의 규칙은 [음성 추적 기초](trace-voice-fundamentals.md)를 참고하세요.

!!! note

    이 설정에는 `langsmith[livekit]>=0.11.2`와 `livekit-agents>=1.6`이 필요합니다. LiveKit Agents 1.7 이상에는 `langsmith[livekit]>=0.12.4`가 필요합니다.

각 대화는 파이프라인 이벤트, 지연 시간, 토큰 메트릭이 포함된 하나의 LangSmith 트레이스로 나타납니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

에이전트가 사용하는 LiveKit 플러그인과 함께 통합을 설치하세요.

=== "pip"

    ```bash
    pip install "langsmith[livekit]" "livekit-agents[openai,silero,turn-detector]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[livekit]" "livekit-agents[openai,silero,turn-detector]"
    ```

## 환경 변수 설정하기

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

통합은 환경에서 LangSmith 자격 증명을 읽고 OpenTelemetry를 통해 LangSmith로 내보냅니다.

```bash title=".env"
LANGSMITH_API_KEY=<your-langsmith-api-key>
LANGSMITH_TRACING=true
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="local"
LIVEKIT_URL=<your-livekit-url>
LIVEKIT_API_KEY=<your-livekit-api-key>
LIVEKIT_API_SECRET=<your-livekit-api-secret>
OPENAI_API_KEY=<your-openai-api-key>
```

## 추적 설정하기

`AgentServer`를 만들기 전에 `configure_livekit`을 한 번 호출하세요.

```python
from langsmith.integrations.livekit import configure_livekit
from livekit import agents
from livekit.agents import Agent, AgentServer, AgentSession

# Enable tracing before creating agents.
configure_livekit()

server = AgentServer()

@server.rtc_session()
async def my_agent(ctx: agents.JobContext):
    session = AgentSession(
        stt="openai/gpt-4o-mini-transcribe",
        llm="openai/gpt-6-luna",
        tts="openai/tts-1:alloy",
    )
    await session.start(
        room=ctx.room,
        agent=Agent(instructions="You are a helpful assistant."),
        record={"audio": True},
    )
```

`configure_livekit()`은 기본적으로 LiveKit 세션 녹음을 사용합니다. `record={"audio": True}` 옵션은 LiveKit에 녹음을 만들도록 지시합니다.

이 설정은 STT/LLM/TTS 캐스케이드와 음성 대 음성(실시간) 모델 모두에서 동작합니다. 실시간 모델에서 사용자의 트랜스크립트를 캡처하려면 호출이 하나 더 필요합니다. 자세한 내용은 [실시간 모델 사용하기](#use-a-realtime-model)를 참고하세요.

### 자체 트레이서 프로바이더 사용하기

에이전트가 이미 OpenTelemetry `TracerProvider`를 관리한다면 해당 프로바이더에 LangSmith 프로세서를 추가하고 LiveKit에 등록하세요.

```python
from langsmith.integrations.livekit import LiveKitLangSmithSpanProcessor
from livekit.agents import telemetry
from opentelemetry.sdk.trace import TracerProvider

provider = TracerProvider()  # your own provider
processor = LiveKitLangSmithSpanProcessor()
provider.add_span_processor(processor)
telemetry.set_tracer_provider(provider)
```

## 대화를 스레드로 묶기

대화의 실행을 LangSmith [스레드](threads.md)로 묶으려면 세션 핸들러 안에서 `set_thread_id`를 호출하세요. 활성 세션마다 고유한 ID를 사용하세요.

```python
from langsmith.integrations.livekit import configure_livekit, set_thread_id

configure_livekit()

@server.rtc_session()
async def my_agent(ctx: agents.JobContext):
    thread_id = ctx.job.id  # or any id that identifies the conversation
    set_thread_id(thread_id)
    ...
```

## 실시간 모델 사용하기

음성 대 음성(실시간) 모델에서는 `AgentSession`을 만든 후 `instrument_session`을 호출해 사용자의 트랜스크립트를 캡처하세요. `set_thread_id`와 `instrument_session`에 같은 스레드 ID를 전달하세요.

```python
from langsmith.integrations.livekit import configure_livekit, set_thread_id
from livekit.plugins import openai as lk_openai

processor = configure_livekit()

@server.rtc_session()
async def my_agent(ctx: agents.JobContext):
    thread_id = ctx.job.id  # or any id that identifies the conversation
    set_thread_id(thread_id)

    session = AgentSession(llm=lk_openai.realtime.RealtimeModel(voice="marin"))
    processor.instrument_session(session, thread_id)  # capture the user transcript

    await session.start(
        room=ctx.room,
        agent=Agent(instructions="You are a helpful assistant."),
        record={"audio": True},
    )
```

`instrument_session`은 실시간 모델에서만 호출하세요. STT/LLM/TTS 캐스케이드는 이미 사용자의 트랜스크립트를 캡처하므로, 여기서 호출하면 각 사용자 턴이 두 번 기록됩니다.

## 대화 오디오 녹음하기

기본적으로 통합은 LiveKit의 세션 녹음을 사용합니다. 외부 스토리지에 녹음할 때는 대신 Egress 모드를 사용하세요.

### LiveKit의 세션 녹음으로 녹음하기

LiveKit의 세션 녹음을 켜세요.

```python
from langsmith.integrations.livekit import configure_livekit
from livekit import agents
from livekit.agents import Agent, AgentServer, AgentSession

configure_livekit()

server = AgentServer()

@server.rtc_session()
async def my_agent(ctx: agents.JobContext):
    session = AgentSession(...)
    await session.start(
        room=ctx.room,
        agent=Agent(instructions="You are a helpful assistant."),
        record={"audio": True},
    )
```

기본적으로 LiveKit 통합은 녹음이 있으면 LiveKit에서 녹음을 캡처합니다.

!!! note

    콘솔 모드에서는 명령줄에 `--record`도 전달하세요(`python agent.py console --record`). 이 옵션이 없으면 LiveKit이 녹음기를 만들지만 시작하지 않으므로 첨부할 파일이 없습니다. 녹음에는 클라이언트에 재생된 내용이 반영되므로, 사용자가 말을 끊고 끼어든 경우(barge-in) 잘린 상태로 나타납니다.

### Egress로 녹음하기

자체 객체 스토리지에 녹음을 저장하거나 비디오가 필요하면 [LiveKit Egress](https://docs.livekit.io/home/egress/overview/)를 사용하세요. Egress 녹음을 전달하려면 스레드 ID가 필요합니다. 통합을 Egress용으로 구성한 다음 Egress 파일을 사용할 수 있게 되면 `complete_recording`을 호출하세요.

```python
import asyncio
import os
import time

from langsmith.integrations.livekit import configure_livekit, set_thread_id
from livekit import agents, api
from livekit.agents import Agent, AgentServer, AgentSession

RECORDING_BUCKET = os.environ["RECORDING_BUCKET"]

processor = configure_livekit(
    recording_mode="egress",
    recording_timeout_seconds=180,
)
server = AgentServer()

async def wait_for_egress(
    lkapi: api.LiveKitAPI,
    egress_id: str,
    timeout_seconds: float = 120,
) -> api.EgressInfo:
    deadline = time.monotonic() + timeout_seconds
    failed_statuses = {
        api.EgressStatus.EGRESS_FAILED,
        api.EgressStatus.EGRESS_ABORTED,
        api.EgressStatus.EGRESS_LIMIT_REACHED,
    }
    while time.monotonic() < deadline:
        response = await lkapi.egress.list_egress(
            api.ListEgressRequest(egress_id=egress_id)
        )
        if response.items:
            info = response.items[0]
            if info.status == api.EgressStatus.EGRESS_COMPLETE:
                return info
            if info.status in failed_statuses:
                raise RuntimeError(f"Egress failed with status {info.status}")
        await asyncio.sleep(1)
    raise TimeoutError(f"Egress {egress_id} did not complete in time")

@server.rtc_session()
async def my_agent(ctx: agents.JobContext):
    thread_id = ctx.job.id  # unique per session; ctx.room.name is "console" in console mode
    set_thread_id(thread_id)  # routes the Egress recording to this trace
    key = f"recordings/{thread_id}.ogg"

    # Start an audio-only room-composite egress to your storage.
    lkapi = api.LiveKitAPI()  # reads LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET
    egress = await lkapi.egress.start_room_composite_egress(
        api.RoomCompositeEgressRequest(
            room_name=ctx.room.name,
            audio_only=True,
            file_outputs=[
                api.EncodedFileOutput(
                    file_type=api.EncodedFileType.OGG,
                    filepath=key,
                    s3=api.S3Upload(
                        bucket=RECORDING_BUCKET,
                        region=os.environ["AWS_REGION"],
                        access_key=os.environ["AWS_ACCESS_KEY_ID"],
                        secret=os.environ["AWS_SECRET_ACCESS_KEY"],
                    ),
                )
            ],
        )
    )

    async def attach_recording():
        try:
            info = await wait_for_egress(lkapi, egress.egress_id)  # poll until EGRESS_COMPLETE
            audio = download_from_storage(RECORDING_BUCKET, key)  # your storage client
            processor.complete_recording(
                thread_id,
                data=audio,
                # EgressInfo.started_at is a Unix timestamp in nanoseconds. This is
                # when the egress worker began recording, which is what aligns the
                # audio start with the trace.
                started_at=info.started_at / 1e9,
            )
        except Exception:
            processor.complete_recording(thread_id, data=None)

    ctx.add_shutdown_callback(attach_recording)

    session = AgentSession(...)
    await session.start(room=ctx.room, agent=Agent(instructions="..."))
```

`download_from_storage`는 스토리지 클라이언트의 다운로드 작업을 나타냅니다. 기본 첨부 파일 이름과 MIME 유형은 `recording.ogg`와 `audio/ogg`입니다. Egress 출력이 다른 형식을 사용한다면 `complete_recording`에서 `name` 또는 `mime_type`을 설정하세요.

!!! note

    실패했을 때도 `data=None`으로 호출하는 것을 포함해 항상 `complete_recording`을 호출하세요. 그렇지 않으면 통합이 `recording_timeout_seconds`(기본값 30초) 동안 기다린 후 오디오 없이 트레이스를 내보냅니다. `complete_recording`으로 Egress 녹음을 캡처하려면 `thread_id`를 설정해야 합니다.

## 다음 단계

- **[음성 기초](trace-voice-fundamentals.md)**

    음성 에이전트 추적의 핵심 규칙.

- **[트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)**

    대화 오디오 녹음을 트레이스에 첨부합니다.
