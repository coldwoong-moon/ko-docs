<!-- 원문: https://docs.langchain.com/oss/python/langchain/voice-agent | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain으로 음성 에이전트 만들기

## 개요

채팅 인터페이스는 AI와 상호작용하는 방식을 지배해 왔지만, 최근 멀티모달 AI의 획기적인 발전으로 흥미로운 새 가능성이 열리고 있습니다. 고품질 생성 모델과 표현력 있는 텍스트 음성 변환(TTS) 시스템 덕분에 이제 도구보다는 대화 상대처럼 느껴지는 에이전트를 만들 수 있습니다.

음성 에이전트가 그 예입니다. 키보드와 마우스로 에이전트에 입력하는 대신 말로 상호작용할 수 있습니다. 이는 AI와 상호작용하는 더 자연스럽고 몰입감 있는 방법이 될 수 있으며, 특정 상황에서 특히 유용합니다.

### 음성 에이전트란?

음성 에이전트는 사용자와 자연스러운 음성 대화를 나눌 수 있는 [에이전트](agents.md)입니다. 음성 인식, 자연어 처리, 생성형 AI, 텍스트 음성 변환 기술을 결합해 매끄럽고 자연스러운 대화를 만듭니다.

다음과 같은 다양한 사용 사례에 적합합니다.

- 고객 지원
- 개인 비서
- 핸즈프리 인터페이스
- 코칭과 교육

### 음성 에이전트는 어떻게 작동하는가?

개략적으로 모든 음성 에이전트는 세 가지 작업을 처리해야 합니다.

1. **듣기**: 오디오를 캡처하고 전사합니다
2. **생각하기**: 의도를 해석하고, 추론하고, 계획합니다
3. **말하기**: 오디오를 생성해 사용자에게 다시 스트리밍합니다

차이는 이 단계들을 어떻게 배열하고 결합하는지에 있습니다. 실제로 프로덕션 에이전트는 두 가지 주요 아키텍처 중 하나를 따릅니다.

#### 1. STT > 에이전트 > TTS 아키텍처("샌드위치")

샌드위치 아키텍처는 음성 텍스트 변환(STT), 텍스트 기반 LangChain 에이전트, 텍스트 음성 변환(TTS)이라는 세 가지 별개의 구성 요소로 이루어집니다.

```mermaid
flowchart LR
    A[User Audio] --> B[Speech-to-Text]
    B --> C[LangChain Agent]
    C --> D[Text-to-Speech]
    D --> E[Audio Output]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,E trigger
    class B,C,D process
```

**장점:**

- 각 구성 요소를 완전히 제어합니다(필요에 따라 STT/TTS 제공자 교체)
- 최신 텍스트 모달리티 모델의 최신 역량을 이용할 수 있습니다
- 구성 요소 사이의 경계가 명확해 동작이 투명합니다

**단점:**

- 여러 서비스를 오케스트레이션해야 합니다
- 파이프라인을 관리하는 복잡도가 추가됩니다
- 음성을 텍스트로 변환하면서 정보(예: 어조, 감정)를 잃습니다

#### 2. 음성 대 음성 아키텍처(S2S)

음성 대 음성은 오디오 입력을 처리하고 오디오 출력을 직접 생성하는 멀티모달 모델을 사용합니다.

```mermaid
flowchart LR
    A[User Audio] --> B[Multimodal Model]
    B --> C[Audio Output]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,C trigger
    class B process
```

**장점:**

- 움직이는 부분이 적은 더 간단한 아키텍처입니다
- 간단한 상호작용에서는 일반적으로 지연 시간이 더 짧습니다
- 오디오를 직접 처리하므로 어조와 말의 다른 뉘앙스를 포착합니다

**단점:**

- 모델 선택지가 제한적이고 제공자 종속 위험이 더 큽니다
- 기능이 텍스트 모달리티 모델보다 뒤처질 수 있습니다
- 오디오가 처리되는 방식이 덜 투명합니다
- 제어와 사용자 지정의 여지가 적습니다

이 안내서에서는 성능, 제어 가능성, 최신 모델 역량에 대한 접근의 균형을 맞추기 위해 **샌드위치 아키텍처**를 보여 줍니다. 샌드위치는 모듈식 구성 요소에 대한 제어를 유지하면서 일부 STT 및 TTS 제공자에서 700ms 미만의 지연 시간을 달성할 수 있습니다.

### 데모 애플리케이션 개요

샌드위치 아키텍처를 사용해 음성 기반 에이전트를 단계별로 만듭니다. 에이전트는 샌드위치 가게의 주문을 관리합니다. 애플리케이션은 STT에 [AssemblyAI](https://www.assemblyai.com/), TTS에 [Cartesia](https://cartesia.ai/)를 사용해(대부분의 제공자에 대한 어댑터를 만들 수도 있음) 샌드위치 아키텍처의 세 가지 구성 요소를 모두 보여 줍니다.

처음부터 끝까지 갖춘 참조 애플리케이션은 [voice-sandwich-demo](https://github.com/langchain-ai/voice-sandwich-demo) 저장소에 있습니다. 여기서는 그 애플리케이션을 살펴봅니다.

데모는 브라우저와 서버 사이의 실시간 양방향 통신에 WebSocket을 사용합니다. 같은 아키텍처를 전화 시스템(Twilio, Vonage)이나 WebRTC 연결 같은 다른 전송 방식에 맞게 조정할 수 있습니다.

### 아키텍처

데모는 각 단계가 데이터를 비동기로 처리하는 스트리밍 파이프라인을 구현합니다.

**클라이언트(브라우저)**

- 마이크 오디오를 캡처하고 PCM으로 인코딩합니다
- 백엔드 서버에 WebSocket 연결을 맺습니다
- 오디오 청크를 서버로 실시간 스트리밍합니다
- 합성된 음성 오디오를 받아 재생합니다

**서버(Python)**

- 클라이언트의 WebSocket 연결을 받습니다
- 3단계 파이프라인을 오케스트레이션합니다.

    - [음성 텍스트 변환(STT)](#1-speech-to-text): 오디오를 STT 제공자(예: AssemblyAI)에 전달하고 전사 이벤트를 받습니다
    - [에이전트](#2-langchain-agent): LangChain 에이전트로 전사 내용을 처리하고 응답 토큰을 스트리밍합니다
    - [텍스트 음성 변환(TTS)](#3-text-to-speech): 에이전트 응답을 TTS 제공자(예: Cartesia)에 보내고 오디오 청크를 받습니다

- 재생할 수 있도록 합성된 오디오를 클라이언트에 반환합니다

파이프라인은 비동기 제너레이터를 사용해 각 단계에서 스트리밍을 가능하게 합니다. 이전 단계가 완료되기 전에 이후 구성 요소가 처리를 시작할 수 있으므로 전체 지연 시간이 최소화됩니다.

## 준비

자세한 설치 지침과 설정은 [저장소 README](https://github.com/langchain-ai/voice-sandwich-demo#readme)를 참고하세요.

## 1. 음성 텍스트 변환

STT 단계는 들어오는 오디오 스트림을 텍스트 전사로 변환합니다. 구현은 생산자-소비자 패턴을 사용해 오디오 스트리밍과 전사 수신을 동시에 처리합니다.

### 핵심 개념

**생산자-소비자 패턴**: 전사 이벤트를 받는 것과 동시에 오디오 청크를 STT 서비스에 보냅니다. 모든 오디오가 도착하기 전에 전사를 시작할 수 있습니다.

**이벤트 타입**은 다음과 같습니다.

- `stt_chunk`: STT 서비스가 오디오를 처리하면서 제공하는 부분 전사
- `stt_output`: 에이전트 처리를 일으키는, 형식이 지정된 최종 전사

**WebSocket 연결**: AssemblyAI의 실시간 STT API에 대한 지속적인 연결을 유지하며, 자동 턴 형식 지정이 있는 16kHz PCM 오디오로 설정됩니다.

### 구현

```python
from typing import AsyncIterator
import asyncio
from assemblyai_stt import AssemblyAISTT
from events import VoiceAgentEvent

async def stt_stream(
    audio_stream: AsyncIterator[bytes],
) -> AsyncIterator[VoiceAgentEvent]:
    """
    Transform stream: Audio (Bytes) → Voice Events (VoiceAgentEvent)

    Uses a producer-consumer pattern where:
    - Producer: Reads audio chunks and sends them to AssemblyAI
    - Consumer: Receives transcription events from AssemblyAI
    """
    stt = AssemblyAISTT(sample_rate=16000)

    async def send_audio():
        """Background task that pumps audio chunks to AssemblyAI."""
        try:
            async for audio_chunk in audio_stream:
                await stt.send_audio(audio_chunk)
        finally:
            # Signal completion when audio stream ends
            await stt.close()

    # Launch audio sending in background
    send_task = asyncio.create_task(send_audio())

    try:
        # Receive and yield transcription events as they arrive
        async for event in stt.receive_events():
            yield event
    finally:
        # Cleanup
        with contextlib.suppress(asyncio.CancelledError):
            send_task.cancel()
            await send_task
        await stt.close()
```

애플리케이션은 WebSocket 연결과 메시지 파싱을 관리하는 AssemblyAI 클라이언트를 구현합니다. 구현은 아래를 참고하세요. 다른 STT 제공자에도 비슷한 어댑터를 만들 수 있습니다.

??? note "AssemblyAI 클라이언트"

    ```python
    class AssemblyAISTT:
        def __init__(self, api_key: str | None = None, sample_rate: int = 16000):
            self.api_key = api_key or os.getenv("ASSEMBLYAI_API_KEY")
            self.sample_rate = sample_rate
            self._ws: WebSocketClientProtocol | None = None

        async def send_audio(self, audio_chunk: bytes) -> None:
            """Send PCM audio bytes to AssemblyAI."""
            ws = await self._ensure_connection()
            await ws.send(audio_chunk)

        async def receive_events(self) -> AsyncIterator[STTEvent]:
            """Yield STT events as they arrive from AssemblyAI."""
            async for raw_message in self._ws:
                message = json.loads(raw_message)

                if message["type"] == "Turn":
                    # Final formatted transcript
                    if message.get("turn_is_formatted"):
                        yield STTOutputEvent.create(message["transcript"])
                    # Partial transcript
                    else:
                        yield STTChunkEvent.create(message["transcript"])

        async def _ensure_connection(self) -> WebSocketClientProtocol:
            """Establish WebSocket connection if not already connected."""
            if self._ws is None:
                url = f"wss://streaming.assemblyai.com/v3/ws?sample_rate={self.sample_rate}&format_turns=true"
                self._ws = await websockets.connect(
                    url,
                    additional_headers={"Authorization": self.api_key}
                )
            return self._ws
    ```

## 2. LangChain 에이전트

에이전트 단계는 텍스트 전사를 LangChain [에이전트](agents.md)로 처리하고 응답 토큰을 스트리밍합니다. 여기서는 에이전트가 생성한 모든 [텍스트 콘텐츠 블록](messages.md#content-block-reference)을 스트리밍합니다.

### 핵심 개념

**응답 스트리밍**: 에이전트는 완전한 응답을 기다리지 않고 [`messages` 모드](streaming.md#llm-tokens)로 스트리밍해 응답 토큰을 생성되는 대로 내보냅니다. 덕분에 TTS 단계가 즉시 합성을 시작할 수 있습니다.

**대화 메모리**: [체크포인터](short-term-memory.md)는 고유한 스레드 ID를 사용해 턴에 걸쳐 대화 상태를 유지합니다. 덕분에 에이전트가 대화의 이전 내용을 참조할 수 있습니다.

### 구현

```python
from langchain_core.utils.uuid import uuid7
from langchain.agents import create_agent
from langchain.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver

# Define agent tools
def add_to_order(item: str, quantity: int) -> str:
    """Add an item to the customer's sandwich order."""
    return f"Added {quantity} x {item} to the order."

def confirm_order(order_summary: str) -> str:
    """Confirm the final order with the customer."""
    return f"Order confirmed: {order_summary}. Sending to kitchen."

# Create agent with tools and memory
agent = create_agent(
    model="google_genai:gemini-4-hydrogen",  # Select your model
    tools=[add_to_order, confirm_order],
    system_prompt="""You are a helpful sandwich shop assistant.
    Your goal is to take the user's order. Be concise and friendly.
    Do NOT use emojis, special characters, or markdown.
    Your responses will be read by a text-to-speech engine.""",
    checkpointer=InMemorySaver(),
)

async def agent_stream(
    event_stream: AsyncIterator[VoiceAgentEvent],
) -> AsyncIterator[VoiceAgentEvent]:
    """
    Transform stream: Voice Events → Voice Events (with Agent Responses)

    Passes through all upstream events and adds agent_chunk events
    when processing STT transcripts.
    """
    # Generate unique thread ID for conversation memory
    thread_id = str(uuid7())

    async for event in event_stream:
        # Pass through all upstream events
        yield event

        # Process final transcripts through the agent
        if event.type == "stt_output":
            # Stream agent response with conversation context
            stream = agent.astream(
                {"messages": [HumanMessage(content=event.transcript)]},
                {"configurable": {"thread_id": thread_id}},
                stream_mode="messages",
                version="v2",
            )

            # Yield agent response chunks as they arrive
            async for chunk in stream:
                message, _ = chunk["data"]
                if isinstance(message, AIMessage) and message.text:
                    yield AgentChunkEvent.create(message.text)
```

## 3. 텍스트 음성 변환

TTS 단계는 에이전트 응답 텍스트를 오디오로 합성해 클라이언트로 다시 스트리밍합니다. STT 단계처럼 생산자-소비자 패턴을 사용해 텍스트 전송과 오디오 수신을 동시에 처리합니다.

### 핵심 개념

**동시 처리**: 구현은 두 비동기 스트림을 병합합니다.

- **업스트림 처리**: 모든 이벤트를 통과시키고 에이전트 텍스트 청크를 TTS 제공자에 보냅니다
- **오디오 수신**: TTS 제공자에게서 합성된 오디오 청크를 받습니다

**TTS 스트리밍**: [Cartesia](https://cartesia.ai/) 같은 일부 제공자는 텍스트를 받는 즉시 오디오 합성을 시작하므로, 에이전트가 완전한 응답 생성을 마치기 전에 오디오 재생을 시작할 수 있습니다.

**이벤트 통과**: 모든 업스트림 이벤트는 변경 없이 통과하므로, 클라이언트나 다른 관찰자가 전체 파이프라인 상태를 추적할 수 있습니다.

### 구현

```python
from cartesia_tts import CartesiaTTS
from utils import merge_async_iters

async def tts_stream(
    event_stream: AsyncIterator[VoiceAgentEvent],
) -> AsyncIterator[VoiceAgentEvent]:
    """
    Transform stream: Voice Events → Voice Events (with Audio)

    Merges two concurrent streams:
    1. process_upstream(): passes through events and sends text to Cartesia
    2. tts.receive_events(): yields audio chunks from Cartesia
    """
    tts = CartesiaTTS()

    async def process_upstream() -> AsyncIterator[VoiceAgentEvent]:
        """Process upstream events and send agent text to Cartesia."""
        async for event in event_stream:
            # Pass through all events
            yield event
            # Send agent text to Cartesia for synthesis
            if event.type == "agent_chunk":
                await tts.send_text(event.text)

    try:
        # Merge upstream events with TTS audio events
        # Both streams run concurrently
        async for event in merge_async_iters(
            process_upstream(),
            tts.receive_events()
        ):
            yield event
    finally:
        await tts.close()
```

애플리케이션은 WebSocket 연결과 오디오 스트리밍을 관리하는 Cartesia 클라이언트를 구현합니다. 구현은 아래를 참고하세요. 다른 TTS 제공자에도 비슷한 어댑터를 만들 수 있습니다.

??? note "Cartesia 클라이언트"

    ```python
    import base64
    import json
    import websockets

    class CartesiaTTS:
        def __init__(
            self,
            api_key: Optional[str] = None,
            voice_id: str = "f6ff7c0c-e396-40a9-a70b-f7607edb6937",
            model_id: str = "sonic-3",
            sample_rate: int = 24000,
            encoding: str = "pcm_s16le",
        ):
            self.api_key = api_key or os.getenv("CARTESIA_API_KEY")
            self.voice_id = voice_id
            self.model_id = model_id
            self.sample_rate = sample_rate
            self.encoding = encoding
            self._ws: WebSocketClientProtocol | None = None

        def _generate_context_id(self) -> str:
            """Generate a valid context_id for Cartesia."""
            timestamp = int(time.time() * 1000)
            counter = self._context_counter
            self._context_counter += 1
            return f"ctx_{timestamp}_{counter}"

        async def send_text(self, text: str | None) -> None:
            """Send text to Cartesia for synthesis."""
            if not text or not text.strip():
                return

            ws = await self._ensure_connection()
            payload = {
                "model_id": self.model_id,
                "transcript": text,
                "voice": {
                    "mode": "id",
                    "id": self.voice_id,
                },
                "output_format": {
                    "container": "raw",
                    "encoding": self.encoding,
                    "sample_rate": self.sample_rate,
                },
                "language": self.language,
                "context_id": self._generate_context_id(),
            }
            await ws.send(json.dumps(payload))

        async def receive_events(self) -> AsyncIterator[TTSChunkEvent]:
            """Yield audio chunks as they arrive from Cartesia."""
            async for raw_message in self._ws:
                message = json.loads(raw_message)

                # Decode and yield audio chunks
                if "data" in message and message["data"]:
                    audio_chunk = base64.b64decode(message["data"])
                    if audio_chunk:
                        yield TTSChunkEvent.create(audio_chunk)

        async def _ensure_connection(self) -> WebSocketClientProtocol:
            """Establish WebSocket connection if not already connected."""
            if self._ws is None:
                url = (
                    f"wss://api.cartesia.ai/tts/websocket"
                    f"?api_key={self.api_key}&cartesia_version={self.cartesia_version}"
                )
                self._ws = await websockets.connect(url)

            return self._ws
    ```

### LangSmith

LangChain으로 만드는 많은 애플리케이션에는 LLM을 여러 번 호출하는 여러 단계가 있습니다. 애플리케이션이 더 복잡해지면 체인이나 에이전트 안에서 정확히 무슨 일이 일어나는지 살펴볼 수 있는 것이 매우 중요해집니다. 이를 위한 가장 좋은 방법은 [LangSmith](https://smith.langchain.com)를 사용하는 것입니다.

위 링크에서 가입한 뒤, 트레이스 기록을 시작하도록 환경 변수를 설정하세요.

```shell
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="..."
```

또는 Python에서 설정합니다.

```python
import getpass
import os

os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_API_KEY"] = getpass.getpass()
```

## 전체 조합하기

전체 파이프라인은 세 단계를 연결합니다.

```python
from langchain_core.runnables import RunnableGenerator

pipeline = (
    RunnableGenerator(stt_stream)      # Audio → STT events
    | RunnableGenerator(agent_stream)  # STT events → Agent events
    | RunnableGenerator(tts_stream)    # Agent events → TTS audio
)

# Use in WebSocket endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    async def websocket_audio_stream():
        """Yield audio bytes from WebSocket."""
        while True:
            data = await websocket.receive_bytes()
            yield data

    # Transform audio through pipeline
    output_stream = pipeline.atransform(websocket_audio_stream())

    # Send TTS audio back to client
    async for event in output_stream:
        if event.type == "tts_chunk":
            await websocket.send_bytes(event.audio)
```

파이프라인의 각 단계를 조합하는 데 [RunnableGenerators](https://reference.langchain.com/python/langchain-core/runnables)를 사용합니다. 이는 LangChain이 [구성 요소 사이의 스트리밍](https://reference.langchain.com/python/langchain-core/runnables)을 관리하기 위해 내부적으로 사용하는 추상화입니다.

각 단계는 이벤트를 독립적으로 동시에 처리합니다. 오디오가 도착하는 즉시 전사가 시작되고, 전사 내용을 사용할 수 있게 되는 즉시 에이전트가 추론을 시작하고, 에이전트 텍스트가 생성되는 즉시 음성 합성이 시작됩니다. 이 아키텍처는 자연스러운 대화를 지원하도록 700ms 미만의 지연 시간을 달성할 수 있습니다.

LangChain으로 에이전트를 만드는 자세한 방법은 [에이전트 안내서](agents.md)를 참고하세요.
