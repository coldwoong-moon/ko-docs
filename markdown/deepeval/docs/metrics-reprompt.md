<!-- 원문: https://deepeval.com/docs/metrics-reprompt | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 재촉

`Voice` `Multi-turn` `Chatbot` `Jev` `Referenceless`

재촉(Reprompt) 지표는 "Can you check my order?" 뒤에 "Hello? Are you there?"가 이어지는 경우처럼 발신자가 **음성 에이전트가 응답하기 전에 다시 말해야 했는지** 확인합니다. 통화의 타이밍에서 반복 가능성을 찾은 다음, 각각이 실제인지 결정 모델에 묻습니다. 다시 재촉받지 않고 에이전트가 답한 발신자 발화의 비율을 0과 1 사이로 반환합니다.

## 필수 인수

`RepromptMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 결정 모델이 읽는, 각 턴의 `content`
- 반복 전의 기다림을 측정할 수 있도록 `Audio.start_time`이 설정된, 턴의 `audio`. 기다림을 측정할 수 없는 발화는 절대 표시하지 않습니다

테스트 케이스의 스테레오 녹음만으로는 충분하지 않습니다. 이 지표는 전사의 각 발화를 해당 턴의 오디오와 대응시키므로, [턴별 오디오](metrics-voice-introduction.md#per-turn-audio)가 없으면 건너뛰고 그 이유를 알려 줍니다.

## 사용법

`RepromptMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import RepromptMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user asks a question that requires the agent to look up an account.",
    expected_outcome="The agent answers without the user having to repeat themselves.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = RepromptMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `RepromptMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `system_one_model`: 각 반복 가능성이 실제인지 결정하는 [Jev 결정 모델](https://deepeval.com/integrations/decision-models/typesafe-ai)이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. 재촉에는 `eval_mode`가 없으며 두 평가 모드 설정을 모두 무시합니다. 항상 이 모델을 사용하지만, 통화에 반복 가능성이 있을 때만 사용합니다. 모델은 처음 필요할 때 생성되므로 지표를 만드는 데는 TypeSafe AI 키가 필요 없습니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성 감지](metrics-voice-introduction.md#speech-detection)로 각 턴의 클립 안에서 말이 있는 곳을 찾는 불리언입니다. 따라서 클립 가장자리의 침묵이나 소음을 말하는 것으로 세지 않습니다. 어떤 발신자 턴이 발화 하나로 합쳐지는지, 발신자가 얼마나 기다렸는지 결정합니다. 기본값은 `True`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `RepromptMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

발신자가 반복해야 했던 각 발신자 발화는 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 6,
    "turns_with_events": 1,
    "events": [
        {
            "type": "user_reprompted",
            "turn": 1,
            "duration_seconds": 6.24,
            "start_time": 4.76,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Caller repeated themselves after 6.2s",
            "reprompt_turn": 2,
        }
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `turn` | 제때 답을 받지 못한 발신자 발화의 첫 턴이며, 0부터 셉니다. 대부분의 음성 지표와 달리 발신자 턴입니다 |
| `reprompt_turn` | 바로 뒤에 이어진, 발신자가 다시 말한 발신자 턴 |
| `start_time` | 발신자 발화의 말이 끝나는 위치이며, 통화 시작부터의 초 |
| `duration_seconds` | 발신자가 다시 말하기 전에 침묵 속에서 기다린 시간 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 응답이 필요했던 발신자 발화의 수이고, `turns_with_events`는 그중 반복해야 했던 발화의 수입니다. 점수는 반복하지 않아도 되었던 발화의 비율입니다.

## 계산 방법

`RepromptMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Reprompt} = \frac{\text{Number of Caller Lines Answered Without a Repeat}}{\text{Total Number of Caller Lines That Needed a Reply}}$$

오디오는 발신자 턴의 시간을 재는 데만 사용하며, 어떻게 들리는지 심사하는 데는 절대 사용하지 않습니다.

### 발신자 발화 세기

![](../../../deepeval/media/voice/metrics-reprompt-1.svg)

전사기는 문장 하나를 여러 턴으로 나누는 경우가 많으며, 이는 발신자가 다시 말하는 것이 아닙니다. 위의 턴 0과 1처럼, 연달아 나오는 발신자 턴은 앞 턴의 말이 끝난 뒤 1초 안에 다음 턴의 말이 시작되면 발화 하나입니다. 이 지표는 각 클립 안을 들어 말이 시작되고 멈추는 곳을 찾습니다. `Audio.start_time`이 없는 턴은 시간을 잴 수 없으므로 항상 별도의 발화입니다. "bye", "goodbye", "thank you", "thanks", "that's all" 또는 "that is all"로 끝나며 통화를 마무리하는 발화는 세지 않습니다.

### 재촉 기준

![](../../../deepeval/media/voice/metrics-reprompt-2.svg)

발신자의 바로 다음 턴이 새 발화를 시작하고 에이전트가 통화의 나중에 응답하면 그 발신자 발화는 반복 가능성이 있습니다. 그런 다음 각 반복 가능성을 결정 모델에 보내며, 모델은 다음을 읽습니다.

- 그 앞에 있는 에이전트의 발화,
- 발신자의 발화,
- 발신자가 기다린 시간, 그리고
- 발신자가 다음에 말한 것.

모델은 질문 하나에 답합니다. 다음 발화가 새로운 것을 더하지 않고 그 발화를 반복하거나 상대가 아직 있는지 확인하기만 하는가? 그렇다면 그 발화는 반복된 것으로 셉니다. 새로운 것을 더하는 발신자는 발화를 다시 말하며 시작하더라도 반복하는 것이 아닙니다. 추가 세부 정보, 끝나지 않은 문장의 나머지, 다른 답, 감사 인사, 작별 인사가 그 예입니다. 관련 없는 말을 하거나 다른 사람에게 말하는 발신자도 마찬가지입니다.

| 검사 | 규칙 |
| --- | --- |
| 기다렸음 | 발화의 말이 끝난 때부터 다음 발화의 말이 시작될 때까지 침묵이 2.5초 이상. 더 짧은 멈춤은 발신자가 계속 말하고 있는 것입니다. 두 턴 모두에 `Audio.start_time`이 필요하며, 그렇지 않으면 기다림을 알 수 없으므로 발화를 표시하지 않습니다 |
| 단순한 인사가 아님 | 다음 발화가 "hi", "hello", "hey", "hello there" 같은 인사뿐이면 기다림이 4초 이상이어야 합니다 |
| 에코가 아님 | 그 발화도 다음 발화도 대부분이 에이전트 자신의 말이 아님. 단어가 3개 이상이고 그중 80% 이상이 앞선 에이전트 발화에 있는 발화는, 발신자의 회선에 울리는 에이전트의 목소리입니다 |
| 나중에 답을 받음 | 통화의 나중에 에이전트 턴이 있음. 끝내 답을 받지 못한 발화는 [응답 실패](metrics-failed-response.md)에 맡깁니다 |
| 정말로 반복임 | 결정 모델이 0.5 이상의 확률로 그렇다고 답함 |

통화의 모든 반복 가능성은 요청 하나로 모델에 보냅니다. 그중 하나라도 모델이 답을 반환하지 않으면 지표는 추측하는 대신 오류를 발생시킵니다. 오디오가 있는 턴이 없거나 응답이 필요한 발신자 발화가 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 예제 통화

에이전트가 응답하기 전에 발신자가 세 번 다시 말하지만, 그중 기다리게 되어서 다시 말한 것은 하나뿐입니다. 각 행은 발신자 발화 하나와 발신자가 반복해야 했는지 여부입니다.

![](../../../deepeval/media/voice/metrics-reprompt-3.svg)

| 발신자 발화 | 그다음에 온 것 | 반복 여부 |
| --- | --- | --- |
| 턴 1, "Can I pay my bill?" | 6.2초 뒤 "Hello? Are you there?". 모델이 반복이라고 함 | **예** |
| 턴 2, "Hello? Are you there?" | 에이전트 응답 | 아니요 |
| 턴 4, "Which card is on file?" | 2초가 되기 전 "The Visa, I mean." | 아니요 |
| 턴 5, "The Visa, I mean." | 에이전트 응답 | 아니요 |
| 턴 7, "And my rewards balance?" | 5.2초 뒤 "Oh, and my savings too.". 모델이 새로운 것이라고 함 | 아니요 |
| 턴 8, "Oh, and my savings too." | 에이전트 응답 | 아니요 |
| 턴 10, "Thanks, bye." | 통화를 마무리하므로 세지 않음 | |
| **발신자 발화 6개** | | **1개 반복됨 → 5/6 = 0.83** |

## 자주 묻는 질문

??? question "응답 실패와는 어떻게 다른가요?"
    [FailedResponseMetric](metrics-failed-response.md)은 에이전트가 끝내 답하지 않은 발신자 발화를 표시합니다. 이 지표는 에이전트가 답하기는 했지만 발신자가 다시 말해야 했던 발화를 표시하므로, 둘이 같은 발화를 표시하는 일은 드뭅니다. 반복 뒤에 오는 에이전트의 첫 턴이 비어 있고 실제 응답이 나중에 오면 둘 다 표시합니다.

??? question "이 지표는 LLM이나 외부 모델을 호출하나요?"
    네, Jev 결정 모델을 호출합니다. 단, 통화에 반복 가능성이 있을 때만이며, 통화마다 요청 하나로 모든 반복 가능성을 처리합니다. 반복 가능성이 없는 통화에는 비용이 들지 않습니다. 모델이 최종 결정을 내리므로 같은 오디오에서도 실행마다 점수가 다를 수 있습니다. 비용은 `evaluation_cost`에 더해지고, 모델의 이름은 `evaluation_model`에 있습니다.

??? question "그냥 계속 말하는 발신자는 왜 세지 않나요?"
    다시 말하는 것만으로는 반복이 아닙니다. 2.5초 미만의 멈춤은 발신자가 계속 말하고 있는 것이며, 그보다 긴 멈춤 뒤에도 결정 모델이 같은 요청, 바꿔 말한 표현 또는 "hello?"를 새로 더해진 것 없이 확인해야 그 발화를 셉니다.

??? question "에이전트가 도구를 호출하려고 멈추면 발신자가 말을 반복한 것으로 표시됩니다."
    이는 지표가 잘못 읽은 것이 아니라, 에이전트가 멈춘 동안 턴 종료 감지가 발언권을 가져가는 것입니다. 시뮬레이터가 다시 재촉하지 않고 응답 도중의 멈춤이 지나가기를 기다리도록 커넥터에서 `turn_detection="patient"`를 사용하세요.
