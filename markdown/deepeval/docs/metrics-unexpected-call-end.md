<!-- 원문: https://deepeval.com/docs/metrics-unexpected-call-end | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 예기치 않은 통화 종료

`Voice` `Multi-turn` `Chatbot` `Referenceless`

예기치 않은 통화 종료 지표는 음성 에이전트의 통화가 에이전트가 대화 중간에 전화를 끊거나 오류 또는 타임아웃으로 끝나지 않고 **제대로 끝났는지** 확인합니다. 통화가 정상적으로 끝났으면 1을, 그렇지 않으면 0을 반환합니다.

[오디오 샘플: `unexpected-call-end` (deepeval.com)](https://deepeval.com/docs/metrics-unexpected-call-end)

## 필수 인수

`UnexpectedCallEndMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 통화가 마무리되었는지 알 수 있도록 각 턴의 `content`
- 통화가 어떻게 끝났는지 알려 주는 `metadata`. [`ConversationSimulator`](conversation-simulator-voice-mode.md)는 `"Stop reason"` 아래에, 플랫폼은 `"end_reason"` 아래에 기록합니다
- 음성 통화임을 알 수 있도록 하나 이상의 턴에, 또는 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 `audio`\*

오디오는 통화가 끝난 위치를 배치하는 데만 사용합니다.

\* [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)는 발신자와 에이전트가 별도의 채널에 있는 16비트 스테레오 WAV여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 통화의 끝은 녹음의 끝에 배치됩니다.

## 사용법

`UnexpectedCallEndMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import UnexpectedCallEndMetric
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

metric = UnexpectedCallEndMetric(threshold=1.0)
evaluate(test_cases=test_cases, metrics=[metric])
```

`UnexpectedCallEndMetric`은 [공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics)만 받습니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `UnexpectedCallEndMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

좋지 않게 끝난 통화는 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 1,
    "turns_with_events": 1,
    "events": [
        {
            "type": "unexpected_end",
            "turn": 3,
            "duration_seconds": 0.0,
            "start_time": 11.0,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Call ended unexpectedly (agent_ended_call)",
            "end_reason": "agent_ended_call",
        }
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `end_reason` | 시뮬레이터가 에이전트의 전화 끊기를 기록했으면 `agent_ended_call`. 그렇지 않으면 `ERROR` 같은 테스트 케이스 자체의 `end_reason` |
| `turn` | 통화의 마지막 턴이며, 0부터 셉니다. 전체 통화 오디오만 있으면 없음 |
| `reply_start` | 전체 통화 오디오만 있을 때 `turn` 대신 사용. 녹음에서 에이전트의 마지막 응답이 시작되는 위치이며, 통화 시작부터의 초 |
| `start_time` | 통화에서 시간을 잰 마지막 오디오가 끝나는 위치이며, 통화 시작부터의 초. 전체 통화 오디오만 있으면 녹음의 끝. `Audio.start_time`이 있는 턴이 없으면 없음 |
| `duration_seconds` | 항상 0. 끝은 한순간입니다 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 통화 하나이므로 항상 1이고, `turns_with_events`는 통화가 좋지 않게 끝났을 때 1입니다.

## 계산 방법

`UnexpectedCallEndMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Unexpected Call End} = \begin{cases} 0 & \text{if the call ended unexpectedly} \\ 1 & \text{otherwise} \end{cases}$$

### 통화 세기

각 테스트 케이스는 통화 하나이므로 심사할 것도 하나, 즉 통화가 어떻게 끝났는지입니다.

### 종료 기준

![](../../../deepeval/media/voice/metrics-unexpected-call-end-1.svg)

에이전트가 전화를 끊는 것은 통화가 마무리되지 않았을 때만 문제입니다. 위에서 질문 직후에 끊는 것은 예기치 않은 일이고, 발신자의 작별 인사 뒤에 끊는 것은 정상입니다. 검사는 다음 순서로 실행됩니다.

| 검사 | 규칙 |
| --- | --- |
| 오류 또는 타임아웃 | `metadata`의 `end_reason`(또는 `endReason`)이 대소문자에 관계없이 `ERROR` 또는 `IDLE_TIMEOUT`임. 통화가 어떻게 진행되었든 항상 예기치 않은 종료입니다 |
| 마무리됨 | 끝의 마침표와 느낌표를 무시하고 발신자의 마지막 발화가 "bye", "goodbye", "thank you", "thanks", "that's all" 또는 "that is all"로 끝나거나, 에이전트의 마지막 발화에 "bye" 또는 "goodbye"라는 단어가 있음. 이때 종료는 정상입니다 |
| 에이전트가 전화를 끊음 | `metadata`의 `"Stop reason"`이 "The agent ended the call"이거나 `end_reason`이 `AGENT_HANGUP`임. 예기치 않은 종료입니다 |

정해진 턴 수를 모두 실행한 시뮬레이션처럼 이 중 어느 것에도 해당하지 않는 통화는 정상적으로 끝난 것입니다. 턴에도 테스트 케이스에도 오디오가 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 예제 통화

발신자가 질문을 했는데 에이전트가 답하지 않고 전화를 끊습니다. 각 행은 검사 하나와 이 통화의 결과입니다.

![](../../../deepeval/media/voice/metrics-unexpected-call-end-2.svg)

| 검사 | 이 통화 | 결과 |
| --- | --- | --- |
| 오류 또는 타임아웃 | `end_reason` 없음 | 아니요 |
| 마무리됨 | 발신자의 마지막 발화는 "Can I change the address?", 에이전트의 마지막 발화는 "It ships tomorrow." | 아니요 |
| 에이전트가 전화를 끊음 | `"Stop reason"`이 "The agent ended the call" | **예** |
| **통화 1개** | | **예기치 않게 종료됨 → 0** |

## 자주 묻는 질문

??? question "에이전트 응답성과는 어떻게 다른가요?"
    [AgentResponsivenessMetric](metrics-agent-responsiveness.md)은 이 지표를 응답 실패, 무음 응답, 재촉과 함께 실행하고 그중 어느 것도 표시하지 않은 교환의 비율로 점수를 매기므로, 좋지 않은 종료는 교환 하나를 깎습니다. 이 지표는 종료만 심사합니다.

??? question "에이전트가 질문에 답하지 않고 전화를 끊으면 응답 실패도 실패하는 이유는 무엇인가요?"
    두 지표는 한 가지 실패의 두 측면을 보고합니다. 이 지표는 통화가 어떻게 끝났는지 보고하고, [FailedResponseMetric](metrics-failed-response.md)은 답을 받지 못한 질문을 보고합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 기록된 통화 종료와 마지막 턴들의 텍스트를 읽으므로 모델 비용이나 토큰 비용이 없습니다.
