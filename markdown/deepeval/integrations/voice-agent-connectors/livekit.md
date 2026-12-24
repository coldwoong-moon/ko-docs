<!-- 원문: https://deepeval.com/integrations/voice-agent-connectors/livekit | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LiveKit Agents

`deepeval`에서는 LiveKit 에이전트를 상대로 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 수 있습니다. `deepeval`은 또 다른 참가자로 에이전트의 룸에 참여해 WebRTC로 오디오를 주고받으므로, 에이전트가 배포되어 있고 룸에 참여할 수 있어야 합니다.

!!! note "Note"
    시작하기 전에 LiveKit의 SDK가 설치되어 있는지 확인하세요. DeepEval과 함께 자동으로 설치되지 않으므로 별도로 설치해야 합니다.

    ```bash
    pip install livekit livekit-api
    ```

### 자격 증명 설정하기

LiveKit 에이전트에는 연결할 수 있는 ID가 없습니다. 에이전트는 [룸](https://docs.livekit.io/intro/basics/connect/)에 [디스패치되는](https://docs.livekit.io/agents/server/agent-dispatch/) 워커이기 때문입니다. 따라서 에이전트의 이름을 지정하는 대신 `deepeval`에 LiveKit 프로젝트의 자격 증명을 제공하면 토큰을 발급하고 룸을 만듭니다. DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=<your-livekit-api-key>
LIVEKIT_API_SECRET=<your-livekit-api-secret>
```

**대안(셸/CI):**

```bash
export LIVEKIT_URL=wss://your-project.livekit.cloud
export LIVEKIT_API_KEY=<your-livekit-api-key>
export LIVEKIT_API_SECRET=<your-livekit-api-secret>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 자격 증명을 설정하세요.

```bash
%env LIVEKIT_URL=wss://your-project.livekit.cloud
%env LIVEKIT_API_KEY=<your-livekit-api-key>
%env LIVEKIT_API_SECRET=<your-livekit-api-secret>
```

### 코드에서

룸에 디스패치할 에이전트의 이름을 지정해 `VoiceConfig`에 `LiveKitConnector`를 전달하세요.

```python
from deepeval.voice import LiveKitConnector, VoiceConfig

connector = LiveKitConnector(
    url="wss://your-project.livekit.cloud",
    api_key="your-api-key",
    api_secret="your-api-secret",
    agent_name="restaurant-agent",
)
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

!!! caution "Caution"
    단독으로 필수인 인수는 없지만, 커넥터에는 룸에 접근할 방법이 필요합니다. 세 가지 연결 값, `token`, 연결된 `room` 중 하나입니다.

`LiveKitConnector`를 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **11개**입니다.

- [선택 사항] `url`: LiveKit 서버 URL 문자열입니다. 기본값은 `LIVEKIT_URL`이며, `room`이 이미 연결되어 있지 않으면 필수입니다.
- [선택 사항] `api_key`: LiveKit API 키 문자열입니다. 기본값은 `LIVEKIT_API_KEY`이며, 토큰을 발급하는 데 필수입니다.
- [선택 사항] `api_secret`: LiveKit API 시크릿 문자열입니다. 기본값은 `LIVEKIT_API_SECRET`이며, 토큰을 발급하는 데 필수입니다.
- [선택 사항] `room`: 새로 만드는 대신 사용할 [`rtc.Room`](https://docs.livekit.io/reference/python/livekit/rtc/room.html)이며, 연결되어 있든 아니든 상관없습니다. 기본값은 `None`입니다.
- [선택 사항] `token`: `api_key`와 `api_secret` 대신 사용하는, 직접 발급한 LiveKit [액세스 토큰](https://docs.livekit.io/frontends/reference/tokens-grants/)입니다. 기본값은 `None`입니다.
- [선택 사항] `room_name`: 참여할 룸의 이름을 지정하는 문자열입니다. 기본값은 `None`이며, 이 경우 세션을 위한 룸을 만듭니다.
- [선택 사항] `identity`: 시뮬레이터의 참가자 ID 문자열입니다. 기본값은 `"deepeval-test"`입니다.
- [선택 사항] `agent_name`: 룸에 [디스패치](https://docs.livekit.io/agents/server/agent-dispatch/)할 에이전트의 이름을 지정하는 문자열입니다. 기본값은 `None`이며, 이 경우 기존 라우팅이 에이전트를 룸에 배치하도록 둡니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 간주하려면 일시 정지가 얼마나 지속되어야 하는지 제어하는 문자열 프리셋으로, `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. 기본값은 `"balanced"`입니다.
- [선택 사항] `connect_timeout_s`: 룸 연결을 맺을 때 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `15.0`입니다.
- [선택 사항] `transcript_grace_s`: 에이전트가 말을 멈춘 뒤 전사문이 도착하기를 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `1.5`입니다.

에이전트를 실제로 찾는 것은 `room_name`과 `agent_name`입니다. `room_name`을 생략하면 커넥터가 룸을 만들고, `agent_name`을 설정하면 LiveKit이 그 룸에 해당 에이전트를 디스패치합니다.

!!! tip "Tip"
    LiveKit 룸은 턴이 언제 끝났는지 알려 주는 것 없이 오디오 트랙만 전달하므로, 각 턴을 명시적으로 닫는 전송 방식보다 여기에서 `turn_detection`이 더 중요합니다. 에이전트의 자연스러운 일시 정지 중 가장 긴 것을 들어 보고 프리셋을 고르세요.

### 직접 만든 룸 사용하기

테스트 설정이 이미 룸에 참여했다면 대신 그 룸을 넘기고 자격 증명을 생략하세요.

```python
from livekit import rtc
from deepeval.voice import LiveKitConnector, VoiceConfig

room = rtc.Room()
await room.connect("wss://your-project.livekit.cloud", your_token)

voice_config = VoiceConfig(
    connector=LiveKitConnector(room=room),
    ...,
)
```

동시 대화는 전달한 커넥터에서 복제한 자체 세션을 각각 갖습니다. 직접 연결한 `room`, 고정된 `room_name`, (룸 하나를 위해 발급된) `token`을 가진 커넥터는 복제할 수 없습니다. 모든 통화가 같은 룸에 참여하게 되기 때문입니다. 시뮬레이터는 통화를 시작하기 전에 오류와 함께 멈추므로, 대신 새 커넥터를 만드는 인수 없는 콜러블을 `VoiceConfig`에 제공하거나 `max_concurrent=1`을 설정하세요.

`deepeval`은 마이크 트랙을 게시하고, 에이전트의 소리를 듣고, 룸을 원래 상태로 남겨 둡니다. 직접 연결한 룸은 시뮬레이션된 마이크만 제거된 채 이후에도 연결된 상태를 유지합니다. 연결되지 않은 룸은 위의 매개변수를 사용해 연결됩니다.

!!! note "Note"
    `deepeval`은 LiveKit의 [`lk.transcription`](https://docs.livekit.io/agents/multimodality/text/) 텍스트 스트림에서 에이전트 자체의 전사문을 읽습니다. 따라서 `transcript_grace_s` 안에 전사문이 도착한 턴에서는 에이전트가 실제로 말한 단어가 어시스턴트의 `Turn.content`가 되고 전사는 실행되지 않습니다. 전사문이 없는 턴은 여전히 [음성 텍스트 변환 모델](../stt/openai.md)로 되돌아가며, `VoiceConfig`는 어느 쪽이든 이 모델을 결정합니다. 그러므로 모든 전사문을 게시하는 에이전트라도 자격 증명을 포함해 이 모델을 구성해야 합니다.

커넥터가 시뮬레이션 루프에 어떻게 들어맞는지와 턴 감지의 전체 내용은 [음성 커넥터](../../docs/conversation-simulator-voice-connectors.md)를 참고하세요.

### 전화번호로 전화하기

에이전트가 전화 회선으로 응답한다면 `deepeval`이 실제 발신자처럼 전화할 수 있습니다. `LiveKitProvider`를 사용하는 [`PhoneConnector`](../../docs/conversation-simulator-voice-connectors.md#phone-calls)는 LiveKit 프로젝트의 [아웃바운드 SIP 트렁크](https://docs.livekit.io/telephony/making-calls/outbound-trunk)를 통해 전화를 걸고, 에이전트가 받을 때까지 기다리고, 대화가 끝나면 전화를 끊습니다.

```python
from deepeval.voice import LiveKitProvider, PhoneConnector, VoiceConfig

voice_config = VoiceConfig(
    connector=PhoneConnector(
        "+14155550100",
        caller_id="+14155550199",
        provider=LiveKitProvider(trunk_id="ST_xxxxxxxxxxxx"),
    ),
    ...,
)
```

`caller_id`, `ring_timeout_s`, `silence_timeout_s` 같은 `PhoneConnector` 자체의 매개변수는 [전화 통화](../../docs/conversation-simulator-voice-connectors.md#phone-calls)에 나열되어 있습니다. `LiveKitProvider`를 만들 때 선택적 매개변수는 **8개**입니다.

- [선택 사항] `url`, `api_key`, `api_secret`: LiveKit 프로젝트의 문자열입니다. 기본값은 `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`입니다.
- [선택 사항] `trunk_id`: 전화를 걸 때 사용할 아웃바운드 트렁크의 ID 문자열입니다. 기본값은 `LIVEKIT_SIP_OUTBOUND_TRUNK_ID`이며, `trunk_uri`를 설정하지 않으면 필수입니다.
- [선택 사항] `trunk_uri`: 먼저 LiveKit에 구성하지 않고 전화를 걸 때 사용할 트렁크의 SIP 주소 문자열입니다. 예: `"sip:outbound@trunk.example.com"`. 기본값은 `None`입니다.
- [선택 사항] `trunk_username`과 `trunk_password`: `trunk_uri` 트렁크가 인증에 사용하는 문자열입니다. 기본값은 `None`입니다.
- [선택 사항] `headers`: `{"X-Test-Case": "refund-1"}`처럼 통화와 함께 보내는 SIP 헤더의 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `media_encryption`: 통화 오디오를 암호화(SRTP)할지 결정하는 `SipMediaEncryption`(`DISABLED`, `ALLOWED`, `REQUIRED`)입니다. 기본값은 `SipMediaEncryption.DISABLED`입니다.

전화 오디오에는 전사문이 없으므로 모든 응답은 음성 텍스트 변환 모델로 전사됩니다.

전화를 걸 수 없으면 통화 중, 무응답, 연결할 수 없는 번호 같은 이유와 함께 실행이 멈춥니다.

### SIP 주소로 전화하기

SIP 주소로 접근할 수 있는 에이전트(예: Vapi, Retell, 자체 호스팅 SIP 엔드포인트)에는 전화번호나 트렁크가 필요 없습니다. `SIPConnector`가 주소로 직접 전화합니다.

```python
from deepeval.voice import LiveKitProvider, SIPConnector, VoiceConfig

voice_config = VoiceConfig(
    connector=SIPConnector(
        "sip:support@sip.example.com",
        username="deepeval",
        password="your-sip-password",
        provider=LiveKitProvider(),
    ),
    ...,
)
```

`SIPConnector`는 `PhoneConnector`와 같은 선택적 매개변수를 받고, `LiveKitProvider`는 트렁크 관련 매개변수를 제외하고 같은 매개변수를 받으며, 추가로 다음을 받습니다.

- `sip_uri`: `"sip:support@sip.example.com"` 같은 SIP 주소 문자열입니다. 엔드포인트에 필요하면 포트(`sip:support@sip.example.com:5060`)나 전송 방식(`;transport=tcp`)을 추가하고, TLS에는 `sips:`를 사용하세요.
- [선택 사항] `username`과 `password`: 엔드포인트가 요구할 때 SIP 다이제스트 인증에 사용하는 문자열입니다. 기본값은 `None`입니다.
- [선택 사항] `transport`: 주소에 전송 방식이 지정되지 않았을 때 사용하는 `SipTransport`(`UDP`, `TCP`, `TLS`)입니다. 기본값은 `SipTransport.UDP`입니다.
- [선택 사항] `caller_id`: 에이전트에 발신자로 표시되는 문자열입니다. LiveKit은 발신자 없이 SIP 전화를 걸지 않으므로 기본값은 `"deepeval"`입니다.

### 병렬 전화 통화

시뮬레이션된 각 대화는 자체 룸으로 자체 전화를 걸므로 최대 `max_concurrent`개의 통화가 동시에 실행됩니다. 통신사는 너무 빠르게 거는 전화를 거부하므로(Twilio는 기본적으로 초당 새 통화 하나를 허용함), 프로세스의 모든 전화 및 SIP 커넥터에 걸쳐 `dial_interval_s` 간격을 두고 전화를 겁니다. 트렁크가 실행하려는 만큼의 동시 통화를 허용하는지 확인하세요.
