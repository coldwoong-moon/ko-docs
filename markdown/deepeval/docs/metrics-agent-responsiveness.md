<!-- 원문: https://deepeval.com/docs/metrics-agent-responsiveness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 응답성

`Voice` `Multi-turn` `Chatbot` `Jev` `Referenceless`

에이전트 응답성 지표는 음성 에이전트가 **말을 걸었을 때 답했는지** 확인합니다. 끝내 오지 않은 응답, 발신자가 들을 수 없었던 응답, 좋지 않게 끝난 통화, 발신자가 반복해야 했던 발화를 잡아내는 네 가지 단일 문제 음성 지표를 실행합니다. 그중 어느 것도 표시하지 않은 교환의 비율을 0과 1 사이로 반환합니다.

## 필수 인수

`AgentResponsivenessMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 각 턴의 `content`
- 발신자 턴의 시간을 잴 수 있도록 `Audio.start_time`이 설정된, 턴의 `audio`
- [예기치 않은 통화 종료](metrics-unexpected-call-end.md#required-arguments)를 위해 통화가 어떻게 끝났는지 알려 주는 `metadata`

이 지표는 각 에이전트 응답을 [자체 클립](metrics-voice-introduction.md#per-turn-audio)으로 심사합니다. 발신자의 턴은 [응답 실패](metrics-failed-response.md)와 [재촉](metrics-reprompt.md)에서도 그러하듯, 턴을 발화로 합치고 통화를 교환으로 묶기 위해 시간을 잽니다. [무음 응답](metrics-silent-reply.md)은 발신자의 오디오를 사용해 발신자가 말하고 있었는지 알아내며, `stt_model` 확인은 테스트 케이스의 `audio`에 있는 전체 통화의 스테레오 녹음을 듣습니다.

## 사용법

`AgentResponsivenessMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AgentResponsivenessMetric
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

metric = AgentResponsivenessMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AgentResponsivenessMetric`에만 있는 선택적 매개변수가 **5개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성 감지](metrics-voice-introduction.md#speech-detection)로 각 턴의 클립 안에서 말이 있는 곳을 찾는 불리언입니다. [응답 실패](metrics-failed-response.md), [무음 응답](metrics-silent-reply.md), [재촉](metrics-reprompt.md)에 전달되며, 어떤 발신자 턴이 교환 하나로 합쳐지는지도 결정합니다. 기본값은 `True`입니다.
- [선택 사항] `system_one_model`: [재촉](metrics-reprompt.md#reprompt-criteria)이 각 반복 가능성이 실제인지 결정하는 데 사용하는 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `stt_model`: 각 무음 응답 주변에서 그 응답의 단어를 듣는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. [무음 응답](metrics-silent-reply.md)에 전달되며, 그곳에서 단어가 근처에서 들리는 무음 응답은 세지 않습니다. 기본값은 `None`이며, 이때 해당 확인을 건너뜁니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. [응답 실패](metrics-failed-response.md#second-check)와 [무음 응답](metrics-silent-reply.md#second-check) 부분에 전달되며, `"hybrid"`에서 이 부분들은 [각 문제를](metrics-voice-introduction.md#audio-decision-model) 세기 전에 오디오 결정 모델로 다시 확인합니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델이며, 같은 부분에 전달됩니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AgentResponsivenessMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

부분이 발생시킨 모든 이벤트는 해당 부분의 태그가 붙어 각 부분 자체의 결과와 함께 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 2,
    "events": [
        {
            "type": "call_ended_without_reply",
            "turn": 6,
            "duration_seconds": 0.24,
            "start_time": 24.26,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Call ended without a reply",
            "metric": "Failed Response",
        },
        {
            "type": "unexpected_end",
            "turn": 6,
            "duration_seconds": 0.0,
            "start_time": 24.5,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Call ended unexpectedly (agent_ended_call)",
            "end_reason": "agent_ended_call",
            "metric": "Unexpected Call End",
        },
        {
            "type": "user_reprompted",
            "turn": 1,
            "duration_seconds": 6.24,
            "start_time": 4.76,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Caller repeated themselves after 6.2s",
            "reprompt_turn": 2,
            "metric": "Reprompt",
        },
    ],
    "skipped": [],
    "metrics": {
        "Failed Response": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Silent Reply": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
        "Unexpected Call End": {"score": 0.0, "eligible_turns": 1, "turns_with_events": 1},
        "Reprompt": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
    },
}
```

| 필드 | 의미 |
| --- | --- |
| `eligible_turns` | 심사한 교환의 수 |
| `turns_with_events` | 문제가 하나 이상 있었던 교환의 수 |
| `metric` | 이벤트를 발생시킨 부분. 이벤트의 다른 필드는 해당 부분의 페이지에서 설명합니다 |
| `skipped` | 디코딩되지 않는 에이전트 오디오처럼 어떤 부분이든 심사하지 못한 턴 |
| `metrics` | 각 부분 자체의 점수와 개수이며, 그 부분의 방식대로 셉니다. 통화를 심사하지 못한 부분은 대신 `None`인 `score`와 `reason`을 보여 줍니다 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

이유에는 "2 of 5 exchanges had an issue: Failed Response (1), Unexpected Call End (1), Reprompt (1)."처럼 문제를 발생시킨 부분의 이름이 나옵니다.

## 계산 방법

`AgentResponsivenessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Agent Responsiveness} = \frac{\text{Number of Exchanges Without an Issue}}{\text{Total Number of Exchanges}}$$

통화에 대해 다음 네 가지 지표를 실행하며, 위의 매개변수를 제외하면 각각 기본 설정을 사용합니다.

| 부분 | 표시하는 것 | 반영되는 교환 |
| --- | --- | --- |
| [응답 실패](metrics-failed-response.md) | 끝내 답을 받지 못한 발신자 발화 | 그 발화의 교환 |
| [무음 응답](metrics-silent-reply.md) | 발신자가 들을 수 없었던 에이전트 응답 | 응답이 속한 교환 |
| [예기치 않은 통화 종료](metrics-unexpected-call-end.md) | 좋지 않게 끝난 통화 | 통화의 마지막 턴이 있는 교환 |
| [재촉](metrics-reprompt.md) | 발신자가 반복해야 했던 발신자 발화 | 그 발화의 교환 |

### 교환 세기

![](../../../deepeval/media/voice/metrics-agent-responsiveness-1.svg)

교환은 발신자 발화 하나와 다음 발신자 발화 전까지 그 뒤에 오는 에이전트 턴들입니다. 발신자 턴은 [응답 실패](metrics-failed-response.md#counting-caller-lines)에서처럼 앞 턴의 말이 끝난 뒤 1초 안에 다음 턴의 말이 시작되면 발화 하나로 합쳐집니다. 인사처럼 발신자의 첫 발화보다 앞선 에이전트 턴은 별도의 교환입니다.

### 부분 결합하기

부분이 표시한 각 문제는 위의 표와 같이 교환 하나에 반영됩니다. 두 부분이 표시한 교환은 한 번만 셉니다. 질문에 답하지 않고 전화를 끊는 에이전트는 응답 실패와 예기치 않은 통화 종료에서 모두 실패하고, 교환 하나를 깎습니다.

통화를 심사할 수 없는 부분은 점수에서 제외합니다. 턴에도 테스트 케이스에도 사용할 수 있는 오디오가 없으면 모든 부분을 건너뛰고 이 지표도 "The call has no audio to evaluate."라는 이유와 함께 건너뜁니다. 스테레오 전체 통화 오디오만 있으면 턴별 오디오가 필요한 응답 실패, 무음 응답, 재촉을 제외하고 예기치 않은 통화 종료에만 점수를 매깁니다. 점수를 0으로 만드는 치명적 실패는 없습니다. 디코딩되지 않는 에이전트 오디오는 `skipped` 아래에 나열됩니다.

### 예제 통화

발신자가 한 번 기다리게 되고, 에이전트가 마지막 질문에 답하지 않고 전화를 끊습니다. 각 행은 교환 하나와 그것을 표시한 부분입니다.

![](../../../deepeval/media/voice/metrics-agent-responsiveness-2.svg)

| 교환 | 턴 | 표시한 부분 | 문제 여부 |
| --- | --- | --- | --- |
| 1 | 0, 에이전트의 인사 | 없음 | 아니요 |
| 2 | 1, "Can I pay my bill?" | 재촉 | **예** |
| 3 | 2~3, "Hello? Are you there?"와 응답 | 없음 | 아니요 |
| 4 | 4~5, "Which card is on file?"과 응답 | 없음 | 아니요 |
| 5 | 6, "Can I use a different one?", 그 뒤 에이전트가 전화를 끊음 | 응답 실패, 예기치 않은 통화 종료 | **예**, 한 번 |
| **교환 5개** | | | **문제가 있는 교환 2개 → 3/5 = 0.6** |

## 자주 묻는 질문

??? question "점수가 바뀐 이유는 무엇인가요?"
    이 지표는 예전에 재촉마다 0.25를 빼고, 놓친 응답, 오디오가 없는 응답 또는 좋지 않은 통화 종료가 있으면 0으로 떨어졌습니다. 이제는 위의 단일 문제 지표를 집계하고 문제가 없는 교환의 비율로 점수를 매기므로, 어떤 것도 단독으로 점수를 0으로 만들지 않습니다.

??? question "실행하는 단일 문제 지표와는 어떻게 다른가요?"
    [FailedResponseMetric](metrics-failed-response.md) 같은 각 부분은 문제 하나를 확인하고 그것이 발생한 턴을 가리킵니다. 이 지표는 네 가지 모두에 대해 교환 단위로 센 숫자 하나를 제공합니다.

??? question "이 지표는 응답 지연 시간을 측정하나요?"
    아니요. 응답이 있었는지 여부 자체를 측정합니다. 지연 시간은 [ResponseLatencyMetric](metrics-response-latency.md)이 점수를 매깁니다.

??? question "이 지표는 LLM이나 외부 모델을 호출하나요?"
    재촉을 통해, 그리고 `stt_model`을 설정하면 무음 응답을 통해 호출합니다. 통화에 반복 가능성이 있으면 재촉은 그것이 실제인지 통화마다 요청 하나로 Jev 결정 모델에 물으므로 실행마다 점수가 다를 수 있습니다. 반복 가능성이 없는 통화는 모델을 호출하지 않습니다. `stt_model`을 사용하면 무음 응답이 각 무음 응답 주변의 통화를 전사합니다. `eval_mode`나 `DEEPEVAL_VOICE_EVAL_MODE`로 설정하는 `"hybrid"` [음성 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 응답 실패와 무음 응답이 표시한 각 발화나 응답도 오디오 결정 모델이 다시 확인하며, 각각 유료 요청이 하나씩 발생합니다. 그 외에는 부분들이 결정적이며 로컬에서 실행됩니다. 비용이 발생하면 `evaluation_cost`에 더해집니다.
