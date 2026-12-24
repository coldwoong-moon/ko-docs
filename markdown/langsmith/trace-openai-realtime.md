<!-- 원문: https://docs.langchain.com/langsmith/trace-openai-realtime | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAI Realtime 에이전트 추적하기

LangSmith SDK로 LangSmith에서 OpenAI Realtime 음성 에이전트를 추적합니다.

!!! note

    이 통합은 [베타](release-stages.md)이므로 API가 변경될 수 있습니다.

OpenAI Realtime은 웹소켓으로 타입이 지정된 이벤트를 스트리밍하는 음성 대 음성 모델입니다. 원시 연결로 만들든 OpenAI Agents SDK로 만들든, 이 통합은 각 대화를 하나의 LangSmith 트레이스로 캡처하며 의미 있는 이벤트(전사, 모델 응답, 도구 호출)마다 스팬을 만들어 턴별로 묶습니다.

[OpenAI Realtime API](https://platform.openai.com/docs/guides/realtime) 음성 에이전트를 LangSmith로 추적하세요. 상위 수준의 규칙은 [음성 추적 기초](trace-voice-fundamentals.md)를 참고하세요.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 방식 선택하기

OpenAI Realtime API로 개발하는 방법은 두 가지이며, LangSmith는 각각에 대한 추적 통합을 제공합니다.

- Realtime 클라이언트로 직접 연결한다면 `wrap_realtime`을 사용하세요.
- OpenAI Agents SDK로 개발한다면 대신 `wrap_realtime_session`을 사용하세요.

## 설치

`langsmith[openai-realtime]>=0.9.7` 추가 패키지는 두 래퍼를 모두 제공합니다.

=== "pip"

    ```bash
    pip install "langsmith[openai-realtime]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[openai-realtime]"
    ```

## 환경 변수 설정하기

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

```bash title=".env"
LANGSMITH_API_KEY=<your-langsmith-api-key>
LANGSMITH_TRACING=true
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="local"
OPENAI_API_KEY=<your-openai-api-key>
```

## Realtime 클라이언트 사용하기

`client.realtime.connect()`로 직접 웹소켓을 열고 이벤트 루프를 구동할 때 사용하세요.

### 추적 설정하기

`wrap_realtime`은 연결의 투명한 프록시를 반환합니다. 기존의 `async for event in connection` 루프, `session.update`, 도구 처리는 그대로 유지됩니다.

```python
from langsmith.integrations.openai_realtime import wrap_realtime
from openai import AsyncOpenAI

client = AsyncOpenAI()

async with client.realtime.connect(model="gpt-realtime-2") as raw, wrap_realtime(
    raw,
) as connection:
    await connection.session.update(session={...})  # your existing config

    async for event in connection:
        ...  # your existing handling: play audio, run tools, update UI
```

!!! note

    각 대화는 자체 트레이스로 캡처됩니다. LangSmith [스레드](threads.md)에서 관련 상호작용과 묶으려면(예: 이전 세션을 이어 가거나 텍스트 채팅에서 계속하기) `thread_id`를 전달하세요. 여러 트레이스에 같은 ID를 재사용하면 이벤트가 서로 연결됩니다.

이벤트를 처리하는 동안 실행하는 모든 [`@traceable`](annotate-code.md) 도구는 자동으로 해당 이벤트 아래에 중첩됩니다.

!!! note

    트레이스에서 전사를 보려면 `session.update`에서 `input_audio_transcription`과 에이전트 전사를 활성화하세요.

### 대화 오디오 녹음하기

프록시에 마이크와 재생 오디오를 공급하면 하나의 스테레오 녹음(사용자는 왼쪽, 에이전트는 오른쪽)을 트레이스에 첨부합니다. 끼어들기(barge-in)를 표시하려면 `is_agent_speaking`을 사용하세요.

```python
import base64

async with client.realtime.connect(model="gpt-realtime-2") as raw, wrap_realtime(
    raw,
    is_agent_speaking=lambda: speaker.buffered_bytes() > 0,
) as connection:
    # Record the agent's audio from the speaker, so the recording reflects only
    # what was played — audio a barge-in discards before playback is never recorded.
    speaker.set_played_callback(connection.record_agent_audio)

    # Record the user's mic where you send it to the model.
    async def send_mic(mic_chunk):
        await connection.input_audio_buffer.append(
            audio=base64.b64encode(mic_chunk).decode("ascii")
        )
        connection.record_user_audio(mic_chunk)          # user mic PCM16 as sent

    async for event in connection:
        if event.type == "response.output_audio.delta":
            speaker.play(base64.b64decode(event.delta))
```

!!! note

    녹음에 실제로 재생된 소리만 반영되도록 에이전트의 오디오는 스피커에서 녹음해야 합니다. 끼어들기가 발생하면 생성된 오디오는 재생 전에 버려지므로 녹음해서는 안 됩니다. 이렇게 하면 트레이스가 사용자가 실제로 들은 내용과 일치하게 유지됩니다.

## OpenAI Agents SDK 사용하기

턴과 도구 호출 루프를 담당하는 [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/realtime/guide/)(`RealtimeAgent` / `RealtimeRunner`)로 에이전트를 만들 때 사용하세요.

!!! note

    Agents SDK에 내장된 실시간 추적은 OpenAI 자체 대시보드로 업로드합니다. 별도의 두 번째 업로드 경로를 피하려면 `agents.set_tracing_disabled(True)`를 호출하세요.

### 추적 설정하기

`wrap_realtime_session`은 `RealtimeSession`을 감싸고 자동으로 진입합니다. 원본과 똑같이 순회하세요. SDK가 도구를 실행하고 턴을 관리합니다.

```python
from agents import set_tracing_disabled
from agents.realtime import RealtimeAgent, RealtimeRunner
from langsmith.integrations.openai_realtime import wrap_realtime_session

set_tracing_disabled(True)

runner = RealtimeRunner(
    starting_agent=RealtimeAgent(name="assistant", instructions="...", tools=[...]),
)
session = await runner.run()

async with wrap_realtime_session(
    session,
) as conn:
    async for event in conn:
        ...  # your handling: play audio, update UI
```

대화 전사는 세션의 `history` 스냅샷에서 재구성되므로, SDK가 메시지를 부분 단위로 스트리밍하더라도 메시지가 표시됩니다.

!!! note

    각 대화는 자체 트레이스로 캡처됩니다. 이전 세션을 이어 가거나 텍스트 채팅에서 계속하는 경우처럼 LangSmith [스레드](threads.md)에서 관련 상호작용과 묶으려면 `thread_id`를 전달하세요. 여러 트레이스에 같은 ID를 재사용하면 이벤트가 서로 연결됩니다.

### 대화 오디오 녹음하기

프록시에 마이크와 재생 오디오를 공급하세요.

```python
# Record the agent's audio from the speaker, so the recording reflects only
# what was played — audio a barge-in discards before playback is never recorded.
speaker.set_played_callback(conn.record_agent_audio)

# Record the user's mic where you send it to the session.
async def send_mic(mic_chunk):
    await conn.send_audio(mic_chunk)
    conn.record_user_audio(mic_chunk)               # user mic PCM16 as sent

async for event in conn:
    if event.type == "audio":
        speaker.play(event.audio.data)
```

!!! note

    녹음에 실제로 재생된 소리만 반영되도록 에이전트의 오디오는 스피커에서 녹음해야 합니다. 끼어들기가 발생하면 생성된 오디오는 재생 전에 버려지므로 녹음해서는 안 됩니다. 이렇게 하면 트레이스가 사용자가 실제로 들은 내용과 일치하게 유지됩니다.

## 다음 단계

- **[음성 기초](trace-voice-fundamentals.md)**

    음성 에이전트 추적의 핵심 규칙.

- **[트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)**

    대화 오디오 녹음을 트레이스에 첨부합니다.
