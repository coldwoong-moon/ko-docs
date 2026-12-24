<!-- 원문: https://deepeval.com/docs/conversation-simulator-voice-connectors | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성 커넥터

커넥터는 `deepeval`이 음성 에이전트에 접근하는 방법입니다. [음성 모드](conversation-simulator-voice-mode.md)에서 커넥터는 실시간 세션을 열고, 시뮬레이션된 사용자의 오디오를 재생하고, 말로 된 응답을 포착하고, 그 응답이 시작되기까지 걸린 시간을 측정합니다.

## 에이전트 커넥터가 필요한 이유

음성 플랫폼마다 접근 방식이 다릅니다. Vapi는 오디오가 오가기 전에 REST로 통화를 생성하고, ElevenLabs는 JSON에 담은 base64 오디오를 받고, Pipecat은 protobuf 프레임을 받고, LiveKit은 룸 안의 WebRTC 트랙입니다. 커넥터가 이 모든 것을 담당하므로 시뮬레이터는 모든 에이전트에 같은 것을 요청합니다.

```mermaid
sequenceDiagram
    participant Simulator as ConversationSimulator
    participant Connector as connector
    participant Agent as Your Voice Agent

    Simulator->>Connector: exchange_turn(user audio)
    Note over Connector,Agent: Auth, session setup, audio format, framing
    Connector->>Agent: user audio over the live session
    Agent-->>Connector: spoken reply
    Note over Connector,Agent: End-of-turn signal, or silence when there is none
    Connector-->>Simulator: ConnectorTurn(audio, transcript, latency_ms)
```

따라서 플랫폼을 바꾸는 것은 커넥터를 바꾸는 것일 뿐입니다. 골든, 지표, 시뮬레이션 설정은 바뀌지 않습니다.

## 에이전트 커넥터 설정하기

각 커넥터에는 에이전트를 찾는 데 필요한 정보(ID, URL, 자격 증명)만 있으면 되고, 나머지는 모두 공통입니다.

<!-- -->

=== "ElevenLabs"

    에이전트가 ElevenLabs 대시보드에 있으므로 커넥터에는 `agent_id`만 필요합니다. ElevenLabs의 WebSocket API와 직접 통신하므로 `elevenlabs` 패키지는 필요하지 않습니다. 비공개 에이전트에는 API 키도 필요합니다.

    ```python
    from deepeval.voice import ElevenLabsConnector

    connector = ElevenLabsConnector(agent_id="your-agent-id")
    ```

    클라이언트 도구, 대화별 재정의, 모든 매개변수는 [ElevenLabs 통합 페이지](https://deepeval.com/integrations/voice-agent-connectors/elevenlabs)에 있습니다.

=== "Vapi"

    어시스턴트가 Vapi에 있으므로 커넥터에는 `assistant_id`와 통화를 생성할 API 키가 필요합니다. Vapi의 WebSocket 전송에서는 전화 매개변수가 거부되므로 시뮬레이터가 유일한 발신자이며 Vapi SDK는 필요하지 않습니다.

    ```python
    from deepeval.voice import VapiConnector

    connector = VapiConnector(assistant_id="your-assistant-id")
    ```

    통화별 재정의와 모든 매개변수는 [Vapi 통합 페이지](https://deepeval.com/integrations/voice-agent-connectors/vapi)에 있습니다.

=== "LiveKit"

    LiveKit 에이전트에는 전화를 걸 ID가 없습니다. 룸에 배정되는 워커이기 때문입니다. 그래서 커넥터에 자격 증명을 제공하면, 커넥터가 토큰을 발급하고, 룸을 만들고, 또 하나의 참가자로 참여합니다. 이 커넥터에는 LiveKit의 SDK가 필요합니다.

    ```bash
    pip install livekit livekit-api
    ```

    ```python
    from deepeval.voice import LiveKitConnector

    connector = LiveKitConnector(
        url="wss://your-project.livekit.cloud",
        api_key="your-api-key",
        api_secret="your-api-secret",
        agent_name="restaurant-agent",
    )
    ```

    자체 룸 사용, 전사 텍스트, 모든 매개변수는 [LiveKit 통합 페이지](https://deepeval.com/integrations/voice-agent-connectors/livekit)에 있습니다.

=== "Pipecat"

    파이프라인을 직접 호스팅하므로 커넥터에는 WebSocket 전송이 제공되는 URL만 있으면 됩니다. Pipecat이 기본적으로 직렬화하는 protobuf 프레임으로 통신하므로 시뮬레이션을 실행하는 데 `pipecat-ai`는 필요하지 않습니다.

    ```python
    from deepeval.voice import PipecatConnector

    connector = PipecatConnector(url="ws://localhost:8765/ws")
    ```

    파이프라인 제공, RTVI 턴 신호, 모든 매개변수는 [Pipecat 통합 페이지](https://deepeval.com/integrations/voice-agent-connectors/pipecat)에 있습니다.

=== "Custom WebSocket"

    WebSocket으로 원시 오디오를 주고받는 사용자 지정 에이전트의 경우 메시지 형태를 설명하세요. 어떤 JSON 키가 오디오를 주고받는지, 프레임이 바이너리인지, 무엇이 턴의 끝을 표시하는지를 지정합니다.

    ```python
    from deepeval.voice import WebSocketConnector

    connector = WebSocketConnector(
        url="wss://your-agent.example.com/audio",
        send_key="audio",
        receive_audio_key="audio",
        turn_complete_type="turn_end",
    )
    ```

    모든 매개변수는 아래 [범용 WebSocket](#generic-websocket)에 있습니다.

=== "Callback"

    같은 프로세스 안의 Python 콜러블을 감싸므로, 네트워크 전송이 전혀 없어도 TTS에서 에이전트, STT로 이어지는 전체 파이프라인을 시험할 수 있습니다.

    ```python
    from deepeval.voice import CallbackVoiceConnector

    connector = CallbackVoiceConnector(my_agent)
    ```

    콜러블이 반환할 수 있는 값은 아래 [콜백](#callback)에 있습니다.

<!-- -->

커넥터는 추적 콜백이 아닙니다. 외부에서 통화에 참여해 인증, 전송, 정리를 포함한 실시간 세션을 소유하고, `deepeval`은 그 위에 턴 교대를 얹습니다.

다음은 지금까지 `deepeval`에서 사용할 수 있는 커넥터입니다.

| 커넥터 | 전송 | 용도 |
| --- | --- | --- |
| `VapiConnector` | WebSocket | `assistant_id`로 지정하는 Vapi 어시스턴트. |
| `ElevenLabsConnector` | WebSocket | `agent_id`로 지정하는 ElevenLabs 에이전트. |
| `LiveKitConnector` | WebRTC | LiveKit 룸에 배정되는 에이전트. |
| `PhoneConnector` | SIP | LiveKit 또는 Twilio를 통해 거는 [전화번호](#phone-calls). |
| `SIPConnector` | SIP | LiveKit을 통해 거는 [SIP 주소](#phone-calls). |
| `PipecatConnector` | WebSocket | URL로 지정하는 직접 호스팅한 Pipecat 파이프라인. |
| `WebSocketConnector` | WebSocket | WebSocket으로 원시 오디오를 주고받는 사용자 지정 에이전트. |
| `CallbackVoiceConnector` | 프로세스 내 | 네트워크가 없는 Python 콜러블. 자체 파이프라인을 테스트할 때 편리합니다. |

!!! note "Note"
    제공자가 목록에 없나요? 에이전트가 원시 오디오 WebSocket을 제공한다면 `WebSocketConnector`에는 URL과 메시지 형태만 있으면 됩니다. 같은 Python 프로세스에서 호출할 수 있다면 `CallbackVoiceConnector`를 사용하세요. 다른 커넥터로 표현할 수 없는 전송 방식일 때만 `BaseVoiceConnector`의 서브클래스를 만드세요.

## 범용 WebSocket

WebSocket으로 원시 오디오를 주고받는 사용자 지정 에이전트의 경우, `WebSocketConnector`를 사용하면 어떤 JSON 키가 오디오를 주고받는지, 프레임이 바이너리인지, 무엇이 턴의 끝을 표시하는지 등 에이전트의 메시지 형태를 설명할 수 있습니다.

```python
from deepeval.voice import VoiceConfig, WebSocketConnector

connector = WebSocketConnector(
    url="wss://your-agent.example.com/audio",
    send_key="audio",
    receive_audio_key="audio",
    turn_complete_type="turn_end",
)
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

`WebSocketConnector`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **12개**입니다.

- `url`: 에이전트의 WebSocket URL 문자열입니다(예: `"wss://your-agent.example.com/audio"`).
- [선택 사항] `headers`: WebSocket 핸드셰이크에 사용할 HTTP 헤더 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `sample_rate`: 나가는 오디오의 샘플레이트(Hz)를 나타내는 정수입니다. 기본값은 `24000`입니다.
- [선택 사항] `send_key`: 나가는 오디오 페이로드의 JSON 키 문자열입니다. 기본값은 `"audio"`입니다.
- [선택 사항] `binary_outbound`: `True`로 설정하면 나가는 프레임을 JSON 대신 바이너리로 보내는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `receive_audio_key`: 들어오는 오디오 페이로드의 JSON 키 문자열입니다. 기본값은 `"audio"`입니다.
- [선택 사항] `binary_inbound`: `True`로 설정하면 들어오는 프레임을 바이너리 오디오로 취급하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `receive_transcript_key`: 플랫폼이 전사 텍스트를 제공하는 경우 들어오는 전사 텍스트의 JSON 키 문자열입니다. 기본값은 `None`입니다.
- [선택 사항] `turn_complete_type`: 턴의 끝을 표시하는 메시지 타입 문자열입니다. 기본값은 `None`입니다.
- [선택 사항] `type_key`: 메시지 타입을 읽는 데 사용하는 JSON 키 문자열입니다. 기본값은 `"type"`입니다.
- [선택 사항] `init_messages`: 연결한 뒤 보내는 문자열 또는 딕셔너리의 리스트입니다. 기본값은 `[]`입니다.
- [선택 사항] `ready_on`: 세션이 준비되었다고 간주하는 시점이며, 기본적으로 `"connect"`입니다. 기본값은 `"connect"`입니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 판단하기 전에 기다리는 시간입니다. `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. [턴 감지](#turn-detection)를 참고하세요. 기본값은 `"balanced"`입니다.

## 범용 WebRTC

공급업체 SDK가 아니라 원시 피어 연결로 접근하는 에이전트의 경우, `WebRTCConnector`는 시그널링 엔드포인트와 자체 연결을 협상하고, 시뮬레이션된 사용자의 마이크를 게시하고, 에이전트의 오디오 트랙을 듣습니다. 오디오만 협상하므로, 비디오도 스트리밍하는 에이전트는 계속 그렇게 하지만 `deepeval`은 비디오 트랙을 요청하거나 게시하지 않습니다.

```python
from deepeval.voice import VoiceConfig, WebRTCConnector

connector = WebRTCConnector(
    signaling_url="https://your-agent.example.com/offer",
    headers={"Authorization": "Bearer ..."},
)
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

`WebRTCConnector`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **9개**입니다.

- `signaling_url`: 에이전트가 WebRTC 세션을 협상하는 `http(s)://` 또는 `ws(s)://` URL 문자열입니다.
- [선택 사항] `headers`: API 키처럼 시그널링 요청이나 소켓 핸드셰이크와 함께 보내는 HTTP 헤더 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `data_channel`: 오디오와 함께 여는 데이터 채널의 레이블 문자열입니다. 에이전트가 이 채널로 보내는 모든 것, 즉 일반 문자열이나 `transcript`, `text`, `content`, `message`를 담은 JSON은 STT를 실행하는 대신 해당 턴의 전사 텍스트로 사용됩니다. 채널을 열지 않으려면 `None`을 전달하세요. 기본값은 `"text"`입니다.
- [선택 사항] `ice_servers`: `stun:` 또는 `turn:` URL의 리스트입니다. `None`이면 aiortc의 기본 STUN 서버를 유지하고, 빈 리스트이면 호스트 후보만 사용합니다. 같은 네트워크나 컴퓨터에 있는 에이전트에는 빈 리스트가 적합합니다. 기본값은 `None`입니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 판단하기 전에 기다리는 시간입니다. `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. [턴 감지](#turn-detection)를 참고하세요. 기본값은 `"balanced"`입니다.
- [선택 사항] `connect_timeout_s`: 시그널링, 연결이 `connected`에 도달하는 것, 에이전트의 첫 오디오 트랙 도착에 허용하는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `15.0`입니다.
- [선택 사항] `input_sample_rate`: 커넥터에 전달하는 오디오와 커넥터가 반환하는 응답의 샘플레이트(Hz)를 나타내는 정수입니다. 기본값은 `24000`입니다.
- [선택 사항] `webrtc_sample_rate`: 전송 구간에서 사용하는 샘플레이트(Hz)를 나타내는 정수입니다. 기본값은 `48000`입니다.
- [선택 사항] `trailing_silence_ms`: 에이전트의 VAD가 턴의 끝을 감지하도록 전체 사용자 턴마다 뒤에 덧붙이는 침묵의 길이(밀리초)를 나타내는 정수입니다. 기본값은 `1500`입니다.
- [선택 사항] `transcript_grace_s`: 에이전트의 오디오가 끝난 뒤 STT로 대체하기 전에 데이터 채널의 전사 텍스트를 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `0.0`입니다.

URL 스킴이 시그널링 규약을 결정합니다.

- `http://` 또는 `https://`: `deepeval`은 `Content-Type: application/sdp`로 SDP 오퍼를 POST하고 응답 본문에서 앤서를 읽습니다. 앤서는 원시 SDP이거나 `sdp` 필드가 있는 JSON(`{"type": "answer", "sdp": "..."}` 또는 `{"answer": {"sdp": "..."}}`)입니다. OpenAI Realtime, WHIP 방식 서버, 대부분의 사용자 지정 백엔드가 이 방식을 기대합니다.
- `ws://` 또는 `wss://`: `deepeval`은 소켓으로 `{"type": "offer", "sdp": "..."}`를 보내고 `{"type": "answer", "sdp": "..."}`를 기다립니다. 모든 `{"type": "candidate", "candidate": ..., "sdpMid": ..., "sdpMLineIndex": ...}` 메시지는 앤서 전에 도착하든 후에 도착하든 적용되며, 소켓은 통화가 이어지는 동안 열려 있습니다.

`deepeval`은 오퍼를 보내기 전에 ICE 후보를 수집하므로, 엔드포인트는 완전한 오퍼를 받으며 HTTP로 후보를 조금씩 되돌려 보낼 필요가 없습니다.

!!! note "Note"
    `WebRTCConnector`에는 `aiortc`가 필요하며, 이는 `deepeval`과 함께 설치되지 않습니다. `pip install aiortc`로 설치하세요. 설치되어 있지 않으면 커넥터가 같은 안내와 함께 예외를 발생시킵니다.

이 커넥터는 전이중 방식이므로 시뮬레이터는 발신자가 말하는 동안에도 계속 듣고, 페르소나의 [끼어들기 동작](conversation-simulator-voice-interruptions.md)이 적용됩니다. 에이전트에게 말하는 것과 함께 텍스트도 입력하려면 연결된 뒤 `connector.send_text("...")`를 호출하세요. 에이전트가 채널로 되돌려 보내는 내용은 다음 턴의 전사 텍스트가 됩니다.

## 콜백

같은 프로세스 안의 Python 콜러블을 감싸므로, 네트워크 전송 없이 TTS → 에이전트 → STT 전체 파이프라인을 시험할 수 있습니다. 배포된 에이전트에 연결하기 전에 시뮬레이션 구성을 테스트할 때 유용합니다.

```python
from deepeval.voice import CallbackVoiceConnector, VoiceConfig

connector = CallbackVoiceConnector(my_agent)
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

`CallbackVoiceConnector`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **3개**입니다.

- `agent`: 사용자 `Audio`를 받아 `ConnectorTurn`이나 일반 `Audio`를 반환하는 동기 또는 비동기 콜러블입니다.
- [선택 사항] `sample_rate`: 샘플레이트(Hz)를 나타내는 정수입니다. 기본값은 `24000`입니다.
- [선택 사항] `encoding`: 오디오 메타데이터의 컨테이너/코덱 레이블 문자열입니다. 기본값은 `"wav"`입니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 판단하기 전에 기다리는 시간입니다. `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. [턴 감지](#turn-detection)를 참고하세요. 기본값은 `"balanced"`입니다.

### `ConnectorTurn` 반환하기

!!! warning "Warning"
    `ConnectorTurn`을 [`Turn`](evaluation-multiturn-test-cases.md#turns)과 혼동하지 마세요. `ConnectorTurn`은 시뮬레이터가 커넥터의 오디오(및 선택적인 전사 텍스트/지연 시간)를 대화로 옮기기 위해 내부적으로 사용하는 중간 전송 타입입니다. 지표가 평가하는 대상이 **아닙니다**. 시뮬레이터는 이를 `ConversationalTestCase`의 일반 `Turn`에 대응시키며, 평가는 그것만 봅니다.

콜백이 곧 에이전트입니다. 다음 중 하나를 반환하세요.

- [`Audio`](evaluation-voice.md#audio-data-model) 응답. 커넥터가 이를 감싸고 실제 경과 시간으로 `latency_ms`를 채웁니다.
- 전사 텍스트 및/또는 자체 지연 시간도 제공하려는 경우 `ConnectorTurn`.

```python
class ConnectorTurn:
    audio: Audio
    transcript: Optional[str] = None
    latency_ms: Optional[float] = None
    interrupted: bool = False
```

`ConnectorTurn`의 필수 필드는 **1개**, 선택적 필드는 **3개**입니다.

- `audio`: 에이전트의 말로 된 응답이 담긴 `Audio` 객체입니다.
- [선택 사항] `transcript`: 에이전트 자체의 전사 텍스트 문자열입니다. 설정하면 `deepeval`은 이를 어시스턴트 `Turn.content`로 사용하고 해당 턴의 STT를 건너뜁니다. 기본값은 `None`입니다.
- [선택 사항] `latency_ms`: 사용자 오디오를 받은 시점부터 응답이 시작될 때까지의 시간을 측정한 숫자입니다. 생략하면 커넥터가 콜백 전후의 실제 경과 시간을 측정합니다. 기본값은 `None`입니다.
- [선택 사항] `interrupted`: 이 응답이 끼어들기 때문에 중간에 끊겼을 때 `True`로 설정하는 불리언입니다. 기본값은 `False`입니다. 끼어들기 동작을 직접 시뮬레이션하는 경우가 아니면 그대로 두세요.

```python
from deepeval.voice import CallbackVoiceConnector
from deepeval.voice.connectors import ConnectorTurn

# Minimal — return Audio or ConnectorTurn(audio=...)
async def my_agent(user_audio) -> ConnectorTurn:
    reply_audio = await your_voice_agent(user_audio)
    return ConnectorTurn(audio=reply_audio)

# With a known transcript (skips STT) and measured latency
async def my_agent(user_audio) -> ConnectorTurn:
    reply_audio, text, latency_ms = await your_voice_agent(user_audio)
    return ConnectorTurn(
        audio=reply_audio,
        transcript=text,
        latency_ms=latency_ms,
    )

```

## 전이중 사용자 지정 커넥터

`WebSocketConnector`와 `CallbackVoiceConnector`는 기본적으로 번갈아 말합니다. 전송 방식이 두 목소리를 동시에 전달할 수 있다면 `supports_duplex`를 재정의하세요. 그러면 `interruption_behavior`가 없어도 시뮬레이터는 발신자가 말하는 동안 계속 듣습니다.

```python
from deepeval.voice import WebSocketConnector

class MyDuplexConnector(WebSocketConnector):
    @property
    def supports_duplex(self) -> bool:
        return True
```

`True`를 반환하려면 커넥터에서 `stream_uplink`, `iter_agent_events`, `stop_uplink`가 작동해야 합니다. 이중 경로는 `exchange_turn` 대신 이 메서드들을 사용하기 때문입니다.

오디오 스트림에는 에이전트가 말을 마쳤음을 알려 주는 것이 없으므로, 턴의 끝은 침묵에서 추론합니다. 모든 커넥터는 그 침묵이 얼마나 지속되어야 하는지와, 조용해지지 않는 에이전트 때문에 시뮬레이션이 멈춰 버리지 않게 하는 엄격한 상한을 제어하는 `turn_detection` 프리셋을 받습니다.

| `turn_detection` | 다음 길이의 쉼까지 기다림 | 다음 시간 뒤 포기 | 사용 시점 |
| --- | --- | --- | --- |
| `"eager"` | 500ms | 20s | 에이전트가 단숨에 답하고 발언권을 빨리 되찾고 싶을 때. |
| `"balanced"` | 800ms | 30s | 기본값. 대부분의 에이전트에 적합합니다. |
| `"patient"` | 2.5s | 120s | 에이전트가 생각하거나, 도구를 호출하거나, 무언가를 찾느라 응답 중간에 쉴 때. |

```python
connector = CallbackVoiceConnector(my_agent, turn_detection="patient")
```

에이전트의 자연스러운 쉼 중 가장 긴 것을 들어 보고 고르세요. 너무 성급하면 그 쉼에서 턴이 끝나 응답이 잘리고 나머지가 버려집니다. 너무 느긋하면 시뮬레이터가 응답하기 전에 정적이 이어져, 녹음의 간격이 부풀고 실행이 느려집니다.

이중 경로에서 이 프리셋은 대기 시간이 아니라 상한입니다. 진행 중인 전사 텍스트가 완성된 문장으로 읽히고 지금까지 들은 모든 음성을 포함하면 침묵 500ms 뒤에 턴이 끝나는 반면, 문장 중간에서 흐려지는 응답은 여전히 전체 시간을 기다립니다.

전송 방식이 각 턴을 명시적으로 닫는다면 침묵은 대비책일 뿐입니다. `ElevenLabsConnector`, `VapiConnector`, `CallbackVoiceConnector`, 그리고 `turn_complete_type`을 지정한 `WebSocketConnector`는 모두 쉼보다 신뢰하므로, 에이전트가 아무리 오래 멈추더라도 응답을 끝까지 듣습니다. 이때도 상한은 적용됩니다.

그 밖의 경우에는 침묵이 유일한 증거이므로 프리셋이 더 중요합니다. `LiveKitConnector`와 `WebRTCConnector`는 턴이 언제 끝나는지 알려 주는 정보 없이 오디오 트랙만 받으며, 턴 종료 메시지를 보내지 않는 에이전트에 연결된 `WebSocketConnector`도 마찬가지입니다. `PipecatConnector`는 파이프라인에 따라 어느 쪽이든 될 수 있습니다. 파이프라인이 턴의 끝을 알리는 것이 한 번 확인되면 쉼보다 그 신호를 신뢰하고, 그전까지는 침묵을 읽습니다.

!!! note "Note"
    기반이 되는 밀리초 값은 개별적으로 노출하지 않고 조율된 프리셋으로 선택합니다. [끼어들기 타이밍](conversation-simulator-voice-interruptions.md#when-does-it-interrupt)과 같은 이유입니다. 이 값들은 서로 의존하므로, 턴 교대 루프가 어떻게 사용하는지 모른 채 따로 고르는 것은 짐작일 뿐입니다.

## 전화 통화

에이전트가 전화번호나 SIP 주소로 응답한다면 `deepeval`은 여러분의 전화 계정을 통해 실제 발신자처럼 전화를 걸 수 있습니다. `PhoneConnector`는 전화번호로, `SIPConnector`는 SIP 주소로 전화를 걸며, 전달하는 `provider`가 어떤 계정으로 전화를 걸지 결정합니다.

```python
from deepeval.voice import PhoneConnector, LiveKitProvider, TwilioProvider

connector = PhoneConnector(
    "+14155550100",
    caller_id="+14155550199",
    provider=LiveKitProvider(trunk_id="ST_xxxxxxxxxxxx"),
)

connector = PhoneConnector(
    "+14155550100",
    caller_id="+14155550199",
    provider=TwilioProvider(public_url="https://your-tunnel.ngrok.app"),
)
```

| | `LiveKitProvider` | `TwilioProvider` |
| --- | --- | --- |
| `PhoneConnector` | [SIP 트렁크를 통해](https://deepeval.com/integrations/voice-agent-connectors/livekit#calling-a-phone-number) | [Twilio 계정을 통해](https://deepeval.com/integrations/voice-agent-connectors/twilio) |
| `SIPConnector` | [직접](https://deepeval.com/integrations/voice-agent-connectors/livekit#calling-a-sip-address) | 지원하지 않음 |

제공자를 바꾸면 `provider` 인수만 달라집니다. 통화의 나머지 설정 방식은 같습니다. `PhoneConnector`를 만들 때 모든 제공자가 공유하는 필수 매개변수는 **1개**, 선택적 매개변수는 **6개**입니다.

- `phone_number`: `"+14155550100"`처럼 국가 코드가 있는 E.164 형식의 전화번호 문자열입니다.
- `provider`: 전화를 거는 데 사용할 계정을 담은 `LiveKitProvider` 또는 `TwilioProvider`입니다. 자체 매개변수는 해당 제공자 페이지에 있습니다.
- [선택 사항] `caller_id`: 에이전트에게 발신자로 표시되는 번호 문자열입니다. `TwilioProvider`에서는 필수이며 Twilio 계정에 있는 번호여야 합니다. `LiveKitProvider`에서는 기본값이 `None`이며, 이 경우 트렁크 자체의 번호를 사용합니다.
- [선택 사항] `ring_timeout_s`: 포기하기 전에 전화벨을 울리는 시간(초)을 나타내는 정수입니다. 기본값은 `45`입니다.
- [선택 사항] `max_call_duration_s`: 통화를 끝내기까지의 시간(초)을 나타내는 정수입니다. 기본값은 `1800`입니다.
- [선택 사항] `dial_interval_s`: 전화를 거는 간격(초)을 나타내는 부동소수점 수입니다. 기본값은 `1.0`입니다.
- [선택 사항] `silence_timeout_s`: 음성이 없을 때 [전화를 끊기](#hanging-up-silent-calls)까지의 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `None`입니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 간주하기까지 쉼이 얼마나 지속되어야 하는지 제어하는 프리셋 문자열(`"eager"`, `"balanced"` 또는 `"patient"`)입니다. 전화 에이전트는 웹 에이전트보다 더 오래 쉬므로 기본값은 `"patient"`입니다.

시뮬레이션된 각 대화는 자체 전화를 걸므로, 전화 시뮬레이션도 다른 시뮬레이션처럼 병렬로 실행됩니다.

## 침묵하는 통화 끊기

아무도 말하지 않는 통화(에이전트가 비정상 종료되었거나 회선이 끊긴 경우)는 그대로 두면 턴 상한이 포기할 때까지 계속해서 반복됩니다. 어떤 커넥터에든 `SilenceTimeoutMixin`을 섞으면 양쪽 모두 `silence_timeout_s`초 동안 말하지 않을 때 전화를 끊습니다.

```python
from deepeval.voice import LiveKitConnector, SilenceTimeoutMixin

class MyConnector(SilenceTimeoutMixin, LiveKitConnector):
    pass

connector = MyConnector(agent_name="support-agent", silence_timeout_s=30)
```

믹스인은 커넥터 자체의 메서드를 감싸도록 클래스 기반 목록의 맨 앞에 옵니다. 에이전트 오디오는 커넥터의 `silence_threshold_rms`보다 클 때만 음성으로 간주하므로, 회선 잡음 때문에 끊긴 통화가 계속 열려 있지 않습니다. 전화를 끊으면 시뮬레이터는 에이전트가 전화를 끊었을 때와 같은 방식으로 그 대화를 끝냅니다. 침묵 때문에 전화를 끊지 않으려면 `silence_timeout_s`를 설정하지 마세요.
