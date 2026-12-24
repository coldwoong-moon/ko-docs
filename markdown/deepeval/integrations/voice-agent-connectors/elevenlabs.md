<!-- 원문: https://deepeval.com/integrations/voice-agent-connectors/elevenlabs | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ElevenLabs Agents

`deepeval`에서는 ElevenLabs에서 호스팅되는 대화형 에이전트를 상대로 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 수 있습니다. 커넥터는 에이전트와 실시간 세션을 열고, 시뮬레이션된 사용자의 오디오를 재생해 넣고, 음성 응답과 응답이 시작되기까지 걸린 시간을 캡처합니다.

!!! caution "Caution"
    이 페이지는 시뮬레이션용 오디오를 합성하고 전사하는 [`ElevenLabsTTSModel`](../tts/elevenlabs.md) 및 [`ElevenLabsSTTModel`](../stt/elevenlabs.md)과 관련이 없습니다. 이 페이지는 ElevenLabs 대시보드에 있는 에이전트에 접근하는 방법에 관한 것이며, 시뮬레이션에 어떤 음성 모델을 사용하든 작동합니다.

에이전트에는 ElevenLabs의 WebSocket API로 직접 접근하므로 `elevenlabs` 패키지가 필요 없습니다.

### API 키 설정하기

공개 에이전트는 자격 증명 없이 연결할 수 있습니다. 비공개 에이전트에는 API 키가 필요하며, `deepeval`은 임포트할 때 이를 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
```

**대안(셸/CI):**

```bash
export ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 `ELEVENLABS_API_KEY`를 설정하세요.

```bash
%env ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
```

### 코드에서

대시보드의 에이전트를 상대로 시뮬레이션하려면 `VoiceConfig`에 `ElevenLabsConnector`를 전달하세요.

```python
from deepeval.voice import ElevenLabsConnector, VoiceConfig

connector = ElevenLabsConnector(agent_id="your-agent-id")
voice_config = VoiceConfig(
    connector=connector,
    ...,
)
```

`ElevenLabsConnector`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **7개**입니다.

- `agent_id`: ElevenLabs 대화형 에이전트를 식별하는 문자열입니다.
- [선택 사항] `api_key`: ElevenLabs API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ELEVENLABS_API_KEY`이며, 비공개 에이전트에는 필수입니다.
- [선택 사항] `region`: ElevenLabs [데이터 상주](https://elevenlabs.io/docs/overview/administration/data-residency) 리전의 이름을 지정하는 문자열로, `"us"`, `"eu"`, `"in"`, `"sg"` 중 하나입니다. 그 밖의 값은 오류를 발생시킵니다. 기본값은 `None`이며, 이 경우 전역 호스트를 사용합니다.
- [선택 사항] `client_tools`: [클라이언트 도구](https://elevenlabs.io/docs/eleven-agents/customization/tools/client-tools) 이름을 이를 실행하는 함수에 매핑하는 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `dynamic_variables`: 이 대화에 사용할 [동적 변수](https://elevenlabs.io/docs/eleven-agents/customization/personalization/dynamic-variables)의 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `conversation_config_override`: 프롬프트, 첫 메시지, 언어, 음성 등 이 대화에 적용할 [재정의](https://elevenlabs.io/docs/eleven-agents/customization/personalization/overrides)의 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `client_tool_timeout_s`: 에이전트에 오류로 응답하기 전에 도구 함수 하나를 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `30.0`입니다.
- [선택 사항] `turn_detection`: 에이전트가 말을 마쳤다고 간주하려면 일시 정지가 얼마나 지속되어야 하는지 제어하는 문자열 프리셋으로, `"eager"`, `"balanced"`, `"patient"` 중 하나입니다. 기본값은 `"balanced"`입니다.

!!! tip "Tip"
    ElevenLabs는 각 턴이 끝날 때 명시적인 `agent_response_complete` 메시지를 보내고 `deepeval`은 이를 통신에서 직접 읽으므로, 턴의 끝은 침묵에서 추론하는 것이 아니라 알려진 사실입니다. `turn_detection`은 말을 멈추지 않는 에이전트 때문에 실행이 멈추지 않도록 상한만 설정합니다.

### 클라이언트 도구

에이전트가 클라이언트 도구를 호출한다면 커넥터에 각각의 함수를 제공하세요. 평소처럼 ElevenLabs 대시보드에서 도구를 선언한 다음, 여기에서 그 이름을 맞추세요.

```python
async def get_customer_details(parameters):
    return {"name": "Alice", "subscription": "Pro"}

connector = ElevenLabsConnector(
    agent_id="your-agent-id",
    client_tools={"getCustomerDetails": get_customer_details},
)
```

핸들러는 `async def`이거나 일반 함수일 수 있으며, 각각 도구의 매개변수와 `tool_call_id`가 담긴 딕셔너리 하나를 받습니다. 핸들러가 반환하는 것은 무엇이든 에이전트에 컨텍스트로 제공되므로, 나머지 대화를 현실적으로 유지하려면 현실적인 값을 반환해야 합니다. 핸들러 안에서 보낸 시간은 보고되는 지연 시간에서 제외되며, 예외가 발생하거나 타임아웃된 핸들러는 에이전트를 멈춰 있게 두지 않고 오류 결과로 응답합니다.

### 실행 개인화하기

`dynamic_variables`와 `conversation_config_override`는 대화마다 전송되므로, 대시보드 에이전트 하나를 여러 다른 발신자로 시뮬레이션할 수 있습니다. 예를 들어 골든마다 다른 고객, 등급, 언어를 사용할 수 있습니다.

```python
connector = ElevenLabsConnector(
    agent_id="your-agent-id",
    dynamic_variables={"customer_name": "Alice", "tier": "enterprise"},
    conversation_config_override={"agent": {"language": "fr"}},
)
```

!!! note "Note"
    재정의는 먼저 ElevenLabs에서 에이전트의 해당 필드를 활성화한 경우에만 적용됩니다. 비활성화된 상태로 두면 거부되지 않고 무시되므로, 재정의가 조용히 아무 일도 하지 않는 것처럼 보입니다.

커넥터가 시뮬레이션 루프에 어떻게 들어맞는지와 턴 감지의 전체 내용은 [음성 커넥터](../../docs/conversation-simulator-voice-connectors.md)를 참고하세요.
