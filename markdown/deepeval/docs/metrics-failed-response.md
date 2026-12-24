<!-- 원문: https://deepeval.com/docs/metrics-failed-response | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 응답 실패

`Voice` `Multi-turn` `Chatbot` `Referenceless`

응답 실패 지표는 음성 에이전트가 아무것도 없이 응답하거나 통화가 끝나게 두지 않고 **답이 필요한 발신자의 모든 발화에 답했는지** 확인합니다. 응답을 받은 발신자 발화의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `failed-response` (deepeval.com)](https://deepeval.com/docs/metrics-failed-response)

## 필수 인수

`FailedResponseMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 어떤 발신자 발화에 응답이 필요했는지 알 수 있도록 각 턴의 `content`
- 발신자 턴을 통화 시계에 배치할 수 있도록 `Audio.start_time`이 설정된, 턴의 `audio`

테스트 케이스의 스테레오 녹음만으로는 충분하지 않습니다. 이 지표는 전사의 각 발화를 해당 턴의 오디오와 대응시키므로, [턴별 오디오](metrics-voice-introduction.md#per-turn-audio)가 없으면 건너뛰고 그 이유를 알려 줍니다.

## 사용법

`FailedResponseMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import FailedResponseMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user asks the agent to look up an order by its number.",
    expected_outcome="The agent reads back the order status.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = FailedResponseMetric(threshold=1.0)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `FailedResponseMetric`에만 있는 선택적 매개변수가 **3개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성 감지](metrics-voice-introduction.md#speech-detection)로 각 턴의 클립 안에서 말이 있는 곳을 찾는 불리언입니다. 따라서 클립 가장자리의 침묵이나 소음을 말하는 것으로 세지 않습니다. 어떤 발신자 턴이 발화 하나로 합쳐지는지, 발화 뒤의 침묵이 어디에서 시작되는지 결정합니다. 기본값은 `True`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 답을 받지 못한 발신자 발화가 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `FailedResponseMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

답을 받지 못한 각 발신자 발화는 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 2,
    "events": [
        {
            "type": "empty_reply",
            "turn": 4,
            "duration_seconds": 2.74,
            "start_time": 12.26,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Agent's reply was empty",
            "reply_turn": 5,
        },
        {
            "type": "call_ended_without_reply",
            "turn": 8,
            "duration_seconds": 0.24,
            "start_time": 22.76,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Call ended without a reply",
        },
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | 발화 뒤에 에이전트 턴이 없었으면 `call_ended_without_reply`, 에이전트의 다음 턴에 텍스트도 오디오도 없었으면 `empty_reply` |
| `turn` | 발신자 발화의 첫 턴이며, 0부터 셉니다. 대부분의 음성 지표와 달리 발신자 턴입니다 |
| `reply_turn` | `empty_reply`에만 있음. 비어 있던 에이전트 턴 |
| `start_time` | 발신자 발화의 말이 끝나는 위치이며, 통화 시작부터의 초 |
| `duration_seconds` | 그 뒤의 침묵. 다음 턴의 말이 시작되는 곳까지, 또는 통화의 마지막 오디오가 끝날 때까지 |

발화의 마지막 턴에 `Audio.start_time`이 없으면 `start_time`과 `duration_seconds`가 없습니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 응답이 필요했던 발신자 발화의 수이고, `turns_with_events`는 그중 답을 받지 못한 발화의 수입니다. 점수는 답을 받은 발화의 비율입니다.

## 계산 방법

`FailedResponseMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Failed Response} = \frac{\text{Number of Caller Lines Answered}}{\text{Total Number of Caller Lines That Needed a Reply}}$$

오디오는 발신자 턴의 시간을 재는 데만 사용하며, 어떻게 들리는지 심사하는 데는 절대 사용하지 않습니다.

### 발신자 발화 세기

![](../../../deepeval/media/voice/metrics-failed-response-1.svg)

전사기는 문장 하나를 여러 턴으로 나누는 경우가 많습니다. 위의 턴 0과 1처럼, 연달아 나오는 발신자 턴은 앞 턴의 말이 끝난 뒤 1초 안에 다음 턴의 말이 시작되면 발화 하나입니다. 이 지표는 각 클립 안을 들어 말이 시작되고 멈추는 곳을 찾습니다. `Audio.start_time`이 없는 턴은 시간을 잴 수 없으므로 항상 별도의 발화입니다.

### 응답 기준

![](../../../deepeval/media/voice/metrics-failed-response-2.svg)

발신자 발화는 통화를 마무리하는 것이 아니라면 응답이 필요합니다. 다음과 같으면 답을 받지 못한 것입니다.

- 통화가 끝나기 전에 그 뒤에 오는 에이전트 턴이 없는 경우, 또는
- 에이전트의 다음 턴에 텍스트도 오디오도 없는 경우.

연달아 나오는 여러 발신자 발화는 에이전트의 다음 응답을 공유하므로, 그 뒤에 통화가 끝나면 각각이 모두 답을 받지 못한 것입니다.

| 검사 | 규칙 |
| --- | --- |
| 통화를 마무리함 | 끝의 마침표와 느낌표를 무시하고, 발화의 마지막 턴의 텍스트가 "bye", "goodbye", "thank you", "thanks", "that's all" 또는 "that is all"로 끝남 |
| 답을 받음 | 발화 뒤에 오는 에이전트의 다음 턴에 텍스트나 오디오가 있음. 그 턴만 셉니다. 나중의 에이전트 턴이 빈 턴을 만회하지는 않습니다 |

응답은 존재하기만 하면 됩니다. 들을 수 있었는지는 [무음 응답](metrics-silent-reply.md)이, 얼마나 걸렸는지는 [응답 지연 시간](metrics-response-latency.md)이 확인합니다. 오디오가 있는 턴이 없거나 응답이 필요한 발신자 발화가 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 답을 받지 못한 각 발신자 발화를 세기 전에 다시 확인합니다. 오디오 결정 모델은 발화 뒤의 침묵 동안, 5초보다 짧으면 5초로 넓혀서 **에이전트** 쪽 통화를 듣고 다음 질문을 받습니다.

> AI 에이전트가 여기서 답하지 않고 침묵하는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 발화가 기각되고 점수에 불리하게 반영되지 않습니다. 스테레오 전체 통화 오디오가 없으면 보통 발화 주변에 들을 에이전트 오디오가 없으므로 그 발화를 여전히 셉니다.

### 예제 통화

발신자가 주문에 관해 묻지만, 에이전트가 빈 응답을 한 번 보내고, 에이전트가 마지막 발화에 답하기 전에 통화가 끝납니다. 각 행은 발신자 발화 하나와 에이전트가 답했는지 여부입니다.

![](../../../deepeval/media/voice/metrics-failed-response-3.svg)

| 발신자 발화 | 그다음에 온 것 | 답을 받지 못했는지 여부 |
| --- | --- | --- |
| 턴 1~2, "Can you check my order" "number 4512?" | 턴 3의 에이전트 응답 | 아니요 |
| 턴 4, "Can I change the address?" | 턴 5, 텍스트도 오디오도 없는 에이전트 턴 | **예** (`empty_reply`) |
| 턴 6, "Hello? Can I change it?" | 턴 7의 에이전트 응답 | 아니요 |
| 턴 8, "Twelve Oak Street." | 통화가 끝남 | **예** (`call_ended_without_reply`) |
| **발신자 발화 4개** | | **답을 받지 못한 발화 2개 → 2/4 = 0.5** |

## 자주 묻는 질문

??? question "에이전트 응답성과는 어떻게 다른가요?"
    [AgentResponsivenessMetric](metrics-agent-responsiveness.md)은 이 지표를 무음 응답, 예기치 않은 통화 종료, 재촉과 함께 실행하고 그중 어느 것도 표시하지 않은 교환의 비율로 점수를 매깁니다. 이 지표는 각 발신자 발화가 응답을 받았는지만 확인하고, 받지 못한 발화를 가리킵니다.

??? question "에이전트가 질문에 답하지 않고 전화를 끊으면 예기치 않은 통화 종료도 실패하는 이유는 무엇인가요?"
    두 지표는 한 가지 실패의 두 측면을 보고합니다. 이 지표는 답을 받지 못한 질문을 보고하고, [UnexpectedCallEndMetric](metrics-unexpected-call-end.md)은 통화가 어떻게 끝났는지 보고합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 턴의 순서, 텍스트, 오디오의 타이밍을 읽으므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 답을 받지 못한 발화를 오디오 결정 모델도 확인하며, 발화마다 유료 요청이 하나씩 발생합니다. `use_speech_detection`을 켜면 각 클립에 대해 작은 Silero VAD 모델이 로컬에서 실행됩니다.

??? question "발신자의 오디오를 심사하나요?"
    아니요. 각 발화에 응답이 필요했는지 알기 위해 발신자 발화의 텍스트를 읽고, 턴을 발화로 합치기 위해 오디오의 타이밍을 읽습니다. 발신자가 어떻게 들리는지는 절대 심사하지 않습니다.
