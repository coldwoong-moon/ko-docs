<!-- 원문: https://deepeval.com/integrations/voice-agent-connectors/vapi | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Vapi 어시스턴트

`deepeval`에서는 Vapi에서 호스팅되는 어시스턴트를 상대로 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 수 있습니다. 커넥터는 Vapi의 WebSocket 전송으로 통화를 만들고, 시뮬레이션된 사용자의 오디오를 재생해 넣고, 음성 응답과 응답이 시작되기까지 걸린 시간을 캡처합니다.

전화번호는 관여하지 않습니다. Vapi는 이 전송 방식에서 전화 매개변수를 거부하므로 시뮬레이터가 유일한 발신자이며 아무것도 전화망을 거치지 않습니다. 커넥터는 Vapi의 API를 직접 사용하므로 Vapi SDK가 필요 없습니다.

### API 키 설정하기

키는 WebSocket이 전달하는 통화를 만드는 데 사용되므로 필수입니다. DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
VAPI_API_KEY=<your-vapi-api-key>
```

**대안(셸/CI):**

```bash
export VAPI_API_KEY=<your-vapi-api-key>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 `VAPI_API_KEY`를 설정하세요.

```bash
%env VAPI_API_KEY=<your-vapi-api-key>
```

### 코드에서

호출할 어시스턴트를 지정해 `VoiceConfig`에 `VapiConnector`를 전달하세요.

```python
from deepeval.voice import VapiConnector, VoiceConfig

connector = VapiConnector(assistant_id="your-assistant-id")
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

`VapiConnector`를 만들 때는 공유 커넥터 설정과 함께 필수 매개변수 **1개**, 선택적 매개변수 **3개**가 있습니다.

- `assistant_id`: 호출할 Vapi 어시스턴트를 식별하는 문자열입니다.
- [선택 사항] `api_key`: Vapi API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `VAPI_API_KEY`이며, 둘 다 설정되어 있지 않으면 연결할 때 오류를 발생시킵니다.
- [선택 사항] `assistant_overrides`: `variableValues`, `firstMessage`, `model` 등 이 통화에 적용할 [어시스턴트 재정의](https://docs.vapi.ai/assistants/dynamic-variables)의 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `base_url`: Vapi API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `https://api.vapi.ai`입니다.
- [선택 사항] `turn_detection`: 어시스턴트가 말을 마쳤다고 간주하려면 일시 정지가 얼마나 지속되어야 하는지 제어하는 문자열 프리셋으로, `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. 기본값은 `"balanced"`입니다.

!!! tip "Tip"
    Vapi는 어시스턴트가 말을 멈추면 `speech-update` 메시지를 보내고 `deepeval`은 이를 통신에서 직접 읽으므로, 턴의 끝은 침묵에서 추론하는 것이 아니라 알려진 사실입니다. `turn_detection`은 말을 멈추지 않는 어시스턴트 때문에 실행이 멈추지 않도록 상한만 설정합니다.

### 통화 개인화하기

`assistant_overrides`는 통화마다 전송되므로, 어시스턴트 하나를 여러 다른 발신자로 시뮬레이션할 수 있습니다. 예를 들어 골든마다 다른 고객, 등급, 첫마디를 사용할 수 있습니다.

```python
connector = VapiConnector(
    assistant_id="your-assistant-id",
    assistant_overrides={
        "variableValues": {"customer_name": "Alice", "tier": "enterprise"},
        "firstMessage": "Hi, thanks for calling. How can I help?",
    },
)
```

!!! note "Note"
    `deepeval`은 Vapi의 [클라이언트 메시지](https://docs.vapi.ai/api-reference/webhooks/client-message) 중 두 가지를 읽습니다. 턴이 언제 끝났는지 아는 데는 `speech-update`를, 어시스턴트가 한 말에는 `transcript`를 사용합니다. 둘 다 기본적으로 켜져 있습니다. 재정의에서 `clientMessages`를 좁히면 커넥터가 이 둘을 다시 추가합니다. 이를 잃으면 턴 종료 감지가 조용히 사라지고 모든 턴이 전사 비용을 치르게 되기 때문입니다.

### 전사문

어시스턴트 자체의 최종 전사문은 같은 소켓으로 도착해 어시스턴트의 `Turn.content`가 되므로, 전사문이 도착한 턴에서는 전사가 실행되지 않습니다. Vapi는 턴마다 하나가 아니라 발화마다 최종 전사문 하나를 보내고 커넥터가 이를 이어 붙이므로, 여러 문장으로 된 응답도 전체가 기록됩니다.

전사문이 없는 턴은 여전히 [음성 텍스트 변환 모델](../stt/openai.md)로 되돌아가며, `VoiceConfig`는 어느 쪽이든 이 모델을 결정합니다. 그러므로 자격 증명을 포함해 이 모델을 구성해야 합니다.

커넥터가 시뮬레이션 루프에 어떻게 들어맞는지와 턴 감지의 전체 내용은 [음성 커넥터](../../docs/conversation-simulator-voice-connectors.md)를 참고하세요.
