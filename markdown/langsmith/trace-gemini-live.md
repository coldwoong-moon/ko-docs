<!-- 원문: https://docs.langchain.com/langsmith/trace-gemini-live | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Gemini Live 에이전트 추적하기

LangSmith SDK로 LangSmith에서 Gemini Live 음성 에이전트를 추적합니다.

!!! note

    이 통합은 [베타](release-stages.md)이므로 API가 변경될 수 있습니다.

Gemini Live는 웹소켓으로 타입이 지정된 이벤트를 스트리밍하는 음성 대 음성 모델입니다. 원시 `google-genai` 연결로 만들든 Google Agent Development Kit(ADK)로 만들든, 이 통합은 각 대화를 전사, 모델 응답, 도구 호출, 턴 경계, 중단에 대한 스팬이 있는 하나의 LangSmith 트레이스로 캡처합니다.

[Gemini Live](https://ai.google.dev/gemini-api/docs/live-api) 음성 에이전트를 LangSmith로 추적하세요. 상위 수준의 규칙은 [음성 추적 기초](trace-voice-fundamentals.md)를 참고하세요.

ADK로 만든 비실시간 텍스트 에이전트, 도구, 다중 에이전트 워크플로를 추적하려면 [Google ADK 에이전트 추적하기](trace-with-google-adk.md)를 참고하세요.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 방식 선택하기

LangSmith는 Gemini Live에 연결하는 방법마다 추적 통합을 제공합니다.

- `client.aio.live.connect(...)`로 직접 연결한다면 `wrap_gemini_live`를 사용하세요.
- [Google ADK](https://google.github.io/adk-docs/streaming/)로 개발한다면 `LangSmithGoogleADKLivePlugin`을 사용하세요.

## 설치

### Gemini Live 클라이언트 사용하기

원시 `google-genai` 연결에는 `gemini-live` 추가 패키지를 설치하세요.

=== "pip"

    ```bash
    pip install "langsmith[gemini-live]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[gemini-live]"
    ```

### Google ADK 사용하기

ADK 에이전트에는 `google-adk-live` 추가 패키지를 설치하세요.

=== "pip"

    ```bash
    pip install "langsmith[google-adk-live]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[google-adk-live]"
    ```

!!! note

    ADK Live 통합에는 `langsmith[google-adk-live]>=0.9.7`이 필요합니다. 이 추가 패키지는 `langsmith[google-adk]` 배치 통합과 별개입니다.

## 환경 변수 설정하기

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

```bash title=".env"
LANGSMITH_API_KEY=<your-langsmith-api-key>
LANGSMITH_TRACING=true
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="local"
GOOGLE_API_KEY=<your-google-api-key>
GEMINI_LIVE_MODEL=<your-gemini-live-model>
```

## Gemini Live 클라이언트 사용하기

에이전트가 `client.aio.live.connect(...)`로 웹소켓을 열고 오디오와 도구 루프를 담당할 때 이 방식을 사용하세요.

### 추적 설정하기

라이브 구성에서 입력과 출력 전사를 활성화하세요. `wrap_gemini_live`는 연결된 세션의 투명한 프록시를 반환하므로 기존 수신 루프, 오디오 처리, 도구 디스패치는 바뀌지 않습니다.

```python
import os

from google import genai
from google.genai import types
from langsmith.integrations.gemini_live import wrap_gemini_live

model = os.environ["GEMINI_LIVE_MODEL"]
client = genai.Client()
config = types.LiveConnectConfig(
    response_modalities=[types.Modality.AUDIO],
    input_audio_transcription=types.AudioTranscriptionConfig(),
    output_audio_transcription=types.AudioTranscriptionConfig(),
)

async with (
    client.aio.live.connect(model=model, config=config) as raw,
    wrap_gemini_live(
        raw,
        model=model,
    ) as session,
):
    async for message in session.receive():
        ...  # play audio, run tools, handle barge-ins, and update the UI
```

!!! note

    전사는 명시적으로 켜야 합니다. 트레이스에 전사를 표시하려면 `LiveConnectConfig`에 `input_audio_transcription`과 `output_audio_transcription`을 모두 설정하세요.

### 대화를 스레드로 묶기

래핑된 각 세션은 고유한 스레드 ID를 가진 자체 트레이스로 캡처됩니다. LangSmith [스레드](threads.md)에서 대화를 관련 상호작용과 묶는 경우처럼 ID를 직접 지정하려면 `thread_id`를 전달하세요.

```python
wrap_gemini_live(
    raw,
    model=model,
    thread_id=thread_id,
)
```

연결된 Gemini Live 세션마다 래퍼를 하나씩 만드세요. 각 래퍼는 격리된 추적 및 전사 상태를 가지므로 동시에 진행되는 대화가 서로 분리됩니다.

### 대화 오디오 녹음하기

래핑된 세션에 마이크와 재생 오디오를 공급하면 왼쪽 채널에 사용자, 오른쪽 채널에 에이전트가 담긴 하나의 스테레오 녹음이 첨부됩니다.

```python
RECORDING_SAMPLE_RATE = 24_000

async with (
    client.aio.live.connect(model=model, config=config) as raw,
    wrap_gemini_live(
        raw,
        model=model,
        sample_rate=RECORDING_SAMPLE_RATE,
        is_agent_speaking=lambda: speaker.buffered_bytes() > 0,
    ) as session,
):
    # Record audio after playback so discarded audio from a barge-in is omitted.
    speaker.set_played_callback(session.record_agent_audio)

    async def send_mic(mic_chunk):
        await session.send_realtime_input(
            audio=types.Blob(
                data=mic_chunk,
                mime_type=f"audio/pcm;rate={microphone.sample_rate}",
            )
        )
        session.record_user_audio(
            resample_pcm16(
                mic_chunk,
                microphone.sample_rate,
                RECORDING_SAMPLE_RATE,
            )
        )
```

두 채널을 모두 래퍼의 `sample_rate`에 맞춰 PCM16으로 녹음하세요. 첨부 파일에 사용자가 들은 내용만 반영되도록 에이전트의 오디오는 스피커에서 녹음하세요. 기반이 되는 첨부 파일 API는 [트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)를 참고하세요.

## Google ADK 사용하기

ADK가 Gemini Live 세션과 도구 루프를 담당할 때 이 방식을 사용하세요.

### 추적 설정하기

`LangSmithGoogleADKLivePlugin`을 임포트해 `Runner`에 등록하세요. 플러그인은 `run_live` 루프와 함께 실행되므로, 루프는 오디오 재생, 끼어들기, UI 업데이트만 처리합니다.

```python
from google.adk.agents.run_config import RunConfig, StreamingMode
from google.adk.runners import Runner
from google.genai import types as genai_types
from langsmith.integrations.google_adk_live import LangSmithGoogleADKLivePlugin

plugin = LangSmithGoogleADKLivePlugin()

runner = Runner(
    app_name="voice-app",
    agent=root_agent,
    session_service=session_service,
    plugins=[plugin],
)

run_config = RunConfig(
    response_modalities=["AUDIO"],
    streaming_mode=StreamingMode.BIDI,
    input_audio_transcription=genai_types.AudioTranscriptionConfig(),
    output_audio_transcription=genai_types.AudioTranscriptionConfig(),
)

async for event in runner.run_live(
    user_id=user_id,
    session_id=adk_session.id,
    live_request_queue=queue,
    run_config=run_config,
):
    ...  # play audio, handle barge-ins, and update the UI
```

!!! note

    전사는 명시적으로 켜야 합니다. 전사를 표시하려면 `RunConfig`에 `input_audio_transcription`과 `output_audio_transcription`을 모두 설정하세요.

!!! note

    라이브 요청 큐가 닫혀 정상적으로 종료되면 ADK가 `after_run` 콜백을 보내고 플러그인이 트레이스를 마무리합니다.

    Ctrl-C로 `run_live`를 중지하는 콘솔 앱처럼 실행이 취소되면 ADK가 이 콜백을 보내지 않을 수 있습니다. 트레이스와 오디오 첨부 파일이 마무리되도록 정리 과정에서 `plugin.finalize(session_id=adk_session.id)`를 호출하세요. 이 호출은 멱등적이므로 ADK의 콜백이 이미 실행되었다면 아무 일도 하지 않습니다.

### 대화를 스레드로 묶기

각 대화는 고유한 스레드 ID를 가진 자체 트레이스로 캡처됩니다. LangSmith [스레드](threads.md)에서 대화를 관련 상호작용과 묶는 경우처럼 ID를 직접 지정하려면 플러그인에 `thread_id_provider`를 전달하세요.

```python
plugin = LangSmithGoogleADKLivePlugin(
    thread_id_provider=lambda: thread_id,
)
```

하나의 플러그인 인스턴스가 모든 `run_live` 호출에서 공유되며, 각 대화를 시작할 때 스레드 ID를 한 번 결정합니다. 기본 동작은 동시에 진행되는 대화를 분리합니다. 동시 대화를 처리하는 서버에서 `thread_id_provider`를 전달한다면 현재 대화의 ID를 반환하세요. 예를 들어 각 실행을 시작할 때 설정한 `ContextVar`를 읽을 수 있습니다.

### 대화 오디오 녹음하기

플러그인에 마이크와 재생 오디오를 공급하면 왼쪽 채널에 사용자, 오른쪽 채널에 에이전트가 담긴 하나의 스테레오 녹음이 첨부됩니다.

```python
plugin.record_user_audio(mic_chunk)      # user mic PCM16
plugin.record_agent_audio(played_chunk)  # agent PCM16 as played
```

사용자의 마이크 캡처는 ADK용으로 리샘플링하기 전에 녹음하고, 에이전트의 오디오는 스피커에서 녹음하세요. 두 채널을 같은 샘플 레이트로 공급하세요. 플러그인의 `sample_rate`는 기본적으로 24kHz입니다. 기반이 되는 첨부 파일 API는 [트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)를 참고하세요.

## 다음 단계

- **[음성 기초](trace-voice-fundamentals.md)**

    음성 에이전트 추적의 핵심 규칙.

- **[트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)**

    대화 오디오 녹음을 트레이스에 첨부합니다.
