<!-- 원문: https://deepeval.com/docs/conversation-simulator-voice-interruptions | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 끼어들기

기본적으로 시뮬레이션된 발신자는 절대 끼어들지 않습니다. 말을 마친 다음 에이전트가 말을 마치기를 기다렸다가 응답합니다. 끼어들기를 시험하려면 발신자의 [페르소나](conversation-simulator-voice-personas.md)에 `interruption_behavior`를 지정하세요. 같은 커넥터 세션을 업링크와 다운링크를 동시에 사용해 구동하며, 발신자는 설정한 일정에 따라 말을 자르고 들어갑니다.

!!! tip "Tip"
    개념 모델(업링크/다운링크, 반이중과 전이중)은 [음성 개념: 끼어들기](evaluation-voice.md#interruptions)를 참고하세요.

## 동작 방식

끼어들기를 활성화하면 시뮬레이터는 더 이상 `exchange_turn()`을 사용하지 않습니다. **이중 교환**을 통해 업링크와 다운링크를 동시에 사용해 같은 커넥터를 구동합니다.

1. **끼어들기를 준비합니다(일정이 잡힌 응답만).** 에이전트의 다음 응답이 발신자가 끼어들 응답이면, 발신자 자신의 메시지가 아직 전송되는 동안 시뮬레이터 모델이 발신자가 할 말을 쓰고 TTS가 이를 음성으로 만듭니다.
2. **사용자 턴을 말합니다.** TTS가 시뮬레이션된 사용자의 메시지를 합성하고, 커넥터는 에이전트가 마치기를 기다리지 않고 `stream_uplink`(취소 가능)로 내보냅니다.
3. **다운링크를 듣습니다.** `iter_agent_events()`는 에이전트 오디오와 부분 전사 텍스트가 도착하는 대로 스트리밍합니다.
4. **끼어듭니다.** 일정이 잡힌 응답이 시작되고 약 0.6초 뒤, 에이전트가 아직 말하는 동안 `stream_uplink`가 준비된 말을 그 위로 보냅니다. 그전에 끝나는 응답이면 끼어들기는 다음 응답으로 미뤄집니다.
5. **동시 발화에서 회복합니다.** 양쪽의 말이 겹치면 에이전트에게 멈출 수 있는 유예 시간이 주어집니다. 멈추지 않으면 사용자가 양보하고, 어색한 쉼을 기다린 다음, 같은 말로 다시 시도할 수 있습니다. 멈춘 에이전트의 `Turn`에는 `interrupted=True`가 표시됩니다.
6. **계속합니다.** 발언권이 정리되면 시뮬레이터는 턴을 기록하고 평소처럼 다음 사용자 메시지를 생성합니다.

```mermaid
sequenceDiagram
    participant Simulator as ConversationSimulator
    participant TTS as tts_model
    participant Model as Simulator model
    participant Connector as connector
    participant Agent as Your Voice Agent

    opt Next reply is scheduled for a barge
        Simulator->>Model: write the barge line
        Model-->>Simulator: utterance
        Simulator->>TTS: barge utterance text
        TTS-->>Simulator: barge audio
    end
    Simulator->>TTS: user message text
    TTS-->>Simulator: user audio
    Simulator->>Connector: stream_uplink user audio
    Connector->>Agent: uplink - user speaking

    loop While agent is speaking
        Agent-->>Connector: downlink audio / partial transcript
        Connector-->>Simulator: iter_agent_events
        opt Scheduled reply, ~0.6s in, agent still talking
            Simulator->>Connector: stream_uplink barge audio
            Connector->>Agent: uplink overlaps downlink
            Note over Simulator,Agent: Overlap - grace, yield, or retry
        end
    end

    Connector-->>Simulator: agent turn ends - interrupted or complete
    Note over Simulator: Record turns - mark interrupted on success
```

[전이중 커넥터](conversation-simulator-voice-connectors.md#full-duplex-custom-connectors)에서는 이 교환이 모든 대화에서 실행됩니다. 끼어드는 말은 페르소나에 `interruption_behavior`가 있을 때만 작성됩니다.

## 끼어들기 설정하기

끼어들기는 실행이 아니라 발신자의 특성입니다. 성급한 고객은 어떤 시나리오로 전화하든 에이전트의 말을 끊습니다. 따라서 `None`이 아닌 `InterruptionBehavior`를 [`Persona`](conversation-simulator-voice-personas.md)에 제공하면 끼어들기가 활성화됩니다.

```python
from deepeval.dataset import InterruptionBehavior, Persona

persona = Persona(
    characteristics="You are impatient and finish other people's sentences.",
    interruption_behavior=InterruptionBehavior(
        every=(2, 3),
        overlap="adaptive",
    ),
)
```

`InterruptionBehavior`를 만들 때 선택적 매개변수는 **2개**입니다.

- [선택 사항] `every`: 끼어들기 사이에 지나가는 에이전트 응답의 수입니다. 고정 주기는 숫자로 지정하고(`every=3`이면 세 번째 응답마다 끼어듭니다), 매번 무작위로 고르려면 `(fewest, most)` 쌍으로 지정합니다. 기본값은 `(2, 3)`입니다.
- [선택 사항] `overlap`: 에이전트가 끼어들기를 무시하고 계속 말할 때 발신자가 어떻게 행동하는지이며, `"yield"`, `"adaptive"`, `"insist"` 중 하나입니다. 기본값은 `"adaptive"`입니다.

끼어들기는 해당 페르소나가 대화를 이끌 때만 일어나므로, 시뮬레이션할 `ConversationalGolden`에 페르소나를 연결하세요.

```python
from deepeval.dataset import ConversationalGolden

golden = ConversationalGolden(
    scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
    persona=persona,
)
```

!!! tip "Tip"
    페르소나에는 끼어들기 외에도 훨씬 많은 것이 담깁니다. 발신자의 목소리, 배경 소음, 먼저 말하는지, 말을 하기는 하는지, 언제 전화를 끊는지 등입니다. 전체 목록은 [페르소나](conversation-simulator-voice-personas.md)를 참고하세요.

!!! caution "Caution"
    `VoiceConfig.interruption_settings`는 사용 중단되었습니다. 페르소나에 자체 `interruption_behavior`가 없는 골든에 대해 실행 전체의 대체값으로 여전히 작동하지만, `DeprecationWarning`을 내보내며 향후 릴리스에서 제거됩니다.

## 언제 끼어드나요?

끼어들기는 응답의 내용이 아니라 `every`로 설정한 일정을 따릅니다. 시뮬레이터는 에이전트의 응답을 세고, 일정이 고른 응답마다 에이전트가 말을 시작하고 약 0.6초 뒤에 끼어듭니다. `every=(2, 4)`이면 응답 2~4개마다 한 번이며 간격은 매번 무작위로 고릅니다. `every=3`이면 정확히 세 번째 응답마다입니다.

발신자가 할 말은 응답이 시작되기 전에 시뮬레이터 모델이 페르소나, 시나리오, 지금까지의 대화를 바탕으로 작성합니다. 일정에 따라 끼어들어야 하는 순간 이미 준비되어 있으므로 짧은 응답에도 끼어들 수 있습니다. 미리 작성하기 때문에, 에이전트가 한창 하고 있는 말에 반응하기보다 발신자 자신의 주장을 밀고 나갑니다.

발신자가 끼어들기 전에 끝나는 응답(예: 한 단어짜리 답)이면 끼어들기는 미뤄지고 다음 응답에서 이루어집니다. 끼어들기에 대한 답을 포함해 에이전트가 하는 모든 응답은 다음 끼어들기까지의 횟수에 포함됩니다.

`Persona.interruption_behavior`를 설정하지 않거나 `None`으로 설정하면 발신자는 절대 끼어들지 않습니다.

## 양쪽이 동시에 말할 때

끼어들기가 곧바로 성공하는 것은 아닙니다. 시뮬레이션된 사용자가 끼어드는 동안 에이전트가 아직 문장을 마무리하고 있어 잠시 **양쪽의 말이 겹칠 수 있습니다**. 실제 전화 통화도 마찬가지입니다. 한 사람이 말을 시작하고, 상대방은 잠시 더 말하다가, 누군가 양보합니다(또는 둘 다 어색하게 멈췄다가 다시 시도합니다).

`deepeval`은 이 회복 과정을 명시적으로 모델링합니다. 시뮬레이션된 사용자의 말이 에이전트의 말과 겹치기 시작하면 다음과 같이 진행됩니다.

1. **짧은 겹침은 허용됩니다.** 에이전트가 아직 다운링크에서 말하는 동안 사용자는 짧은 시간 계속 말합니다. 그 겹침이 바로 끼어들기이며, 이것이 없으면 사용자는 결코 에이전트의 말을 끊을 수 없습니다.
2. **에이전트에게 멈출 기회가 주어집니다.** 에이전트가 조용해지면 끼어들기가 성공한 것입니다. 어시스턴트 응답은 중간에 끊기고(`interrupted=True`), 대화는 사용자가 끼어든 지점부터 이어집니다. 에이전트가 응답을 끝까지 계속 말하면 응답은 끊긴 것이 아니므로 표시되지 않습니다.
3. **에이전트가 계속 말하면 `overlap`이 다음에 일어날 일을 결정합니다.**
   - `"yield"`는 빨리 물러나고 그 끼어들기를 다시 시도하지 않습니다.
   - `"adaptive"`는 짧은 겹침을 허용한 다음 양보하고, 자연스러운 쉼 뒤에 다시 시도할 수 있습니다.
   - `"insist"`는 발언권을 더 오래 붙들고, 에이전트가 끼어들기를 무시하면 더 빨리 다시 시도합니다.
4. **대화가 회복됩니다.** 발신자가 양보하면 시뮬레이터는 듣거나 다시 시도하기 전에 “아니요, 먼저 말씀하세요” 같은 짧은 쉼을 둡니다. 타이밍은 겹침 동작에 따라 자동으로 선택됩니다.

중요한 세부 사항이 하나 있습니다. 커넥터는 끼어들기가 시작된 *후에* 에이전트가 말할 때만 사용자의 업링크를 끊습니다. 이 규칙이 항상 켜져 있다면 사용자는 애초에 끼어들기를 시작할 수 없을 것입니다.

발신자가 끼어드는 빈도는 `every`로, 동시 발화에서 회복하는 방식은 `overlap`으로 제어하세요. 시뮬레이터가 기반 타이밍 값을 조율된 프리셋으로 선택하므로, 사용자는 서로 의존하는 밀리초 값을 조정할 필요가 없습니다.

## 무엇이 기록되나요

- `interrupted=True`는 발신자가 실제로 끊은 어시스턴트 턴을 표시합니다. 에이전트의 말이 아직 들리는 동안 발신자가 말을 시작했고 에이전트가 멈춘 경우입니다. 일정에 따른 끼어들기뿐 아니라, 발신자가 말을 마치기 전에 답하기 시작했다가 양보하는 에이전트도 여기에 해당합니다. 끼어들기 중에도 끝까지 말하는 에이전트나, 에이전트가 조용해진 뒤에 도달한 끼어들기의 경우에는 턴이 표시되지 않습니다.
- 좌절된 끼어들기(유예 시간 초과)는 사용자 턴의 `metadata`에 `barge_in`, `frustrated`, `grace_missed_ms`로 나타납니다.
- 모든 끼어들기는 사용자 `Turn`이며 `max_user_simulations`에 포함됩니다.
- 발신자가 말을 마치기 전에 에이전트가 이미 말하고 있었다면 `Turn.latency_ms`는 0으로 고정됩니다.

대화의 나머지는 여전히 일반 `ConversationalTestCase`입니다. [음성 시뮬레이션이 만들어 내는 것](conversation-simulator-voice-mode.md#what-a-voice-simulation-produces)을 참고하세요.
