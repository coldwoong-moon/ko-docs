<!-- 원문: https://deepeval.com/integrations/voice-agent-connectors/twilio | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Twilio 전화 통화

`deepeval`에서는 자신의 Twilio 계정으로 전화를 걸어, 전화번호로 응답하는 모든 에이전트를 상대로 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 수 있습니다. 커넥터는 Twilio의 API로 실제 전화를 걸고, Twilio는 `deepeval`이 로컬 머신에서 실행하는 작은 서버로 통화 오디오를 스트리밍하므로, 시뮬레이션된 발신자가 말하기와 듣기를 동시에 할 수 있습니다.

Twilio SDK는 필요 없습니다. 에이전트가 LiveKit에서 실행된다면 [`LiveKitProvider`](livekit.md#calling-a-phone-number)가 공개 URL 없이 전화를 겁니다.

### 자격 증명 설정하기

계정 SID와 인증 토큰으로 전화를 겁니다. DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
TWILIO_ACCOUNT_SID=<your-account-sid>
TWILIO_AUTH_TOKEN=<your-auth-token>
```

**대안(셸/CI):**

```bash
export TWILIO_ACCOUNT_SID=<your-account-sid>
export TWILIO_AUTH_TOKEN=<your-auth-token>
```

### 오디오 서버 노출하기

Twilio는 [Media Stream](https://www.twilio.com/docs/voice/media-streams)으로 통화 오디오를 보내며, 이 스트림은 공개 `wss://` 주소로 `deepeval`에 도달해야 합니다. `deepeval`은 기본적으로 포트 `8765`에서 수신 대기하므로 [ngrok](https://ngrok.com/docs/start) 같은 터널로 그 포트를 노출하세요.

```bash
ngrok http 8765
```

터널이 출력하는 `https://` 주소를 `public_url`로 전달하세요. 이미 접근할 수 있는 서버에서는 대신 그 서버의 주소를 전달하세요.

### 코드에서

```python
from deepeval.voice import PhoneConnector, TwilioProvider, VoiceConfig

voice_config = VoiceConfig(
    connector=PhoneConnector(
        "+14155550100",
        caller_id="+14155550199",
        provider=TwilioProvider(public_url="https://your-tunnel.ngrok.app"),
    ),
    ...,
)
```

Twilio에서는 `caller_id`가 필수이며 Twilio 계정에 있는 번호여야 합니다. `ring_timeout_s`와 `silence_timeout_s` 같은 `PhoneConnector`의 다른 매개변수는 [전화 통화](../../docs/conversation-simulator-voice-connectors.md#phone-calls)에 나열되어 있습니다. `TwilioProvider`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **4개**입니다.

- `public_url`: `deepeval`의 포트로 전달되는 `https://` 또는 `wss://` 주소 문자열입니다.
- [선택 사항] `account_sid`: Twilio 계정 SID 문자열입니다. 기본값은 `TWILIO_ACCOUNT_SID`입니다.
- [선택 사항] `auth_token`: Twilio 인증 토큰 문자열입니다. 기본값은 `TWILIO_AUTH_TOKEN`입니다.
- [선택 사항] `host`: 오디오 서버가 수신 대기하는 주소 문자열입니다. 기본값은 `"0.0.0.0"`입니다.
- [선택 사항] `port`: 오디오 서버가 수신 대기하는 정수 포트입니다. 기본값은 `8765`입니다.

전화를 걸 수 없거나 응답이 없으면 통화 중, 무응답, 로컬 머신에 도달하지 못하는 `public_url` 같은 이유와 함께 실행이 멈춥니다.

!!! note "Note"
    전화 오디오에는 전사문이 없으므로 모든 에이전트 응답은 [음성 텍스트 변환 모델](../stt/openai.md)로 전사됩니다. Twilio는 실제 발신자가 듣는 것과 같은 품질인 8 kHz 오디오를 스트리밍합니다.

### 병렬 통화

시뮬레이션된 각 대화는 자체 전화를 걸고 모두 하나의 오디오 서버를 공유하므로 최대 `max_concurrent`개의 통화가 동시에 실행됩니다. Twilio는 기본적으로 계정당 초당 새 통화 하나를 받으므로 `dial_interval_s` 간격을 두고 전화를 겁니다. 많은 통화를 병렬로 실행하기 전에 Twilio 콘솔에서 이 한도를 높이세요.
