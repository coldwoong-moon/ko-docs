<!-- 원문: https://deepeval.com/integrations/voice-agent-connectors/pipecat | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Pipecat 파이프라인

`deepeval`에서는 Pipecat 파이프라인을 상대로 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 수 있습니다. 파이프라인은 직접 자체 호스팅하는 것이므로, 커넥터는 파이프라인의 WebSocket 전송이 수신 대기하는 URL을 받아 다른 클라이언트와 똑같은 방식으로 연결하고, 시뮬레이션된 사용자의 오디오를 재생해 넣고, 음성 응답과 응답이 시작되기까지 걸린 시간을 캡처합니다.

!!! info "Info"
    `deepeval`은 Pipecat의 WebSocket 전송이 기본적으로 직렬화하는 [protobuf 프레임](https://docs.pipecat.ai/server/utilities/serializers/introduction)을 사용하므로 자격 증명이 필요 없으며, 시뮬레이션을 실행하는 머신에 `pipecat-ai`도 필요 없습니다.

### 코드에서

평소처럼 파이프라인을 시작한 다음 그 URL을 `PipecatConnector`에 전달하세요.

```python
from deepeval.voice import PipecatConnector, VoiceConfig

connector = PipecatConnector(url="ws://localhost:8765")
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

`PipecatConnector`를 만들 때는 공유 커넥터 설정과 함께 필수 매개변수 **1개**, 선택적 매개변수 **3개**가 있습니다.

- `url`: 파이프라인이 서비스되는 WebSocket URL을 지정하는 문자열입니다.
- [선택 사항] `headers`: 인증 뒤에 있는 파이프라인을 위해 업그레이드 요청과 함께 보내는 HTTP 헤더의 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `agent_sample_rate`: 파이프라인에 오디오를 보내는 레이트를 지정하는 정수입니다. Pipecat은 받은 것을 리샘플링하지 않으므로 파이프라인이 실행되는 `audio_in_sample_rate`와 일치해야 합니다. 기본값은 Pipecat 자체의 기본값인 `16000`입니다.
- [선택 사항] `client_ready`: `True`이면 연결된 뒤 RTVI `client-ready` 메시지를 보내는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 간주하려면 일시 정지가 얼마나 지속되어야 하는지 제어하는 문자열 프리셋으로, `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. 기본값은 `"balanced"`입니다.

응답의 샘플 레이트는 파이프라인이 보내는 프레임에서 읽으므로 여기에서 `audio_out_sample_rate`를 구성할 필요가 없습니다.

!!! tip "Tip"
    URL은 파이프라인의 전송이 수신 대기하는 곳, 즉 브라우저 클라이언트가 연결할 주소와 같습니다. [`WebsocketServerTransport`](https://docs.pipecat.ai/server/services/transport/websocket-server)는 지정한 `host`와 `port`에서 서비스되므로 `port=8765`는 `ws://localhost:8765`가 되고, [`FastAPIWebsocketTransport`](https://docs.pipecat.ai/server/services/transport/fastapi-websocket)는 엔드포인트를 마운트한 라우트(예: `ws://localhost:8000/ws`)에서 서비스됩니다.

### 턴 감지와 전사문

Pipecat의 프레임 스키마는 턴 경계가 아니라 오디오를 전달합니다. 턴이 끝났음을 알리는 것은 [RTVI](https://docs.pipecat.ai/server/frameworks/rtvi/introduction)의 `bot-stopped-speaking` 메시지이며, `RTVIProcessor`를 실행하는 파이프라인만 이를 보냅니다.

```python
from pipecat.processors.frameworks.rtvi import RTVIProcessor

rtvi = RTVIProcessor()
pipeline = Pipeline([transport.input(), rtvi, ..., transport.output()])
```

파이프라인에 RTVI가 있으면 `deepeval`은 침묵에서 추론하는 대신 이 신호로 각 턴을 끝내고 `bot-transcription`에서 에이전트 자체의 말을 가져오므로, 이것이 도착한 턴에서는 전사가 실행되지 않습니다. RTVI가 없으면 턴은 침묵으로 끝나고 모든 턴이 전사됩니다. 어느 쪽이든 `VoiceConfig`는 필요한 턴을 위해 [음성 텍스트 변환 모델](../stt/openai.md)을 결정하므로, 자격 증명을 포함해 이 모델을 구성해야 합니다.

!!! note "Note"
    `deepeval`은 신호를 무턱대고 믿지 않습니다. `bot-stopped-speaking`을 실제로 볼 때까지는 침묵으로 턴을 끝내므로, RTVI가 없는 파이프라인이 신호를 기다리며 멈춰 있는 일은 없습니다.

일부 파이프라인은 클라이언트가 자신을 알릴 때까지 인사말이나 오디오 입력을 보류합니다. `client_ready`는 연결할 때 그 알림을 보내며, `RTVIProcessor`가 없는 파이프라인은 이를 무시합니다.

### 다른 전송 방식의 파이프라인

WebRTC로 서비스되는 Pipecat 파이프라인에는 이 커넥터가 아니라 해당 서비스의 커넥터로 접근합니다. LiveKit의 파이프라인은 LiveKit 룸이므로 [`LiveKitConnector`](livekit.md)로 참여합니다.

`PipecatConnector`는 또한 protobuf 프레임을 통신에 싣는 전송의 기본 직렬화기를 전제로 합니다. Pipecat의 다른 [직렬화기](https://docs.pipecat.ai/server/utilities/serializers/introduction)는 Twilio나 Plivo 같은 전화 통신 제공자의 오디오 방언을 사용하기 위한 것이므로, 이를 사용하는 파이프라인은 실제 전화를 받는 에이전트이며 시뮬레이터는 그런 전화를 걸 수 없습니다. 테스트하려면 같은 파이프라인을 일반 WebSocket 전송 뒤에서 실행하세요.

커넥터가 시뮬레이션 루프에 어떻게 들어맞는지와 턴 감지의 전체 내용은 [음성 커넥터](../../docs/conversation-simulator-voice-connectors.md)를 참고하세요.
