<!-- 원문: https://deepeval.com/docs/metrics-turn-taking-naturalness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 턴 교대 자연스러움

`Voice` `Multi-turn` `Chatbot` `Referenceless`

턴 교대 자연스러움 지표는 **통화의 리듬**, 즉 에이전트가 발신자를 얼마나 기다리게 했는지, 매번 비슷하게 기다리게 했는지, 어느 한쪽이 상대의 말 위로 말했는지 측정합니다. 네 가지 단일 문제 타이밍 지표를 부분으로 실행하고, 그중 어느 것도 표시하지 않은 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

## 필수 인수

`TurnTakingNaturalnessMetric`을 사용하려면 다음 중 하나 이상이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 테스트 케이스의 `audio`. 전체 통화의 16비트 스테레오 WAV 녹음입니다\*
- 발신자와 에이전트의 턴에 있는 `audio`. 각각 `start_time`이 있어야 합니다

에이전트 턴에는 `latency_ms`도 있을 수 있으며, [응답 지연 시간](metrics-response-latency.md)에서처럼 턴별 오디오에서 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 16비트 스테레오 WAV여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시되며, MP3 같은 다른 형식의 오디오도 무시됩니다.

각각이 어떻게 사용되는지는 [계산 방법](#how-is-it-calculated)을 참고하세요.

## 사용법

`TurnTakingNaturalnessMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import TurnTakingNaturalnessMetric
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

metric = TurnTakingNaturalnessMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `TurnTakingNaturalnessMetric`에만 있는 선택적 매개변수가 **3개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음을 발신자로 오인하지 않습니다. 턴별 오디오에서는 에이전트의 음성을 찾는 데도 사용합니다. 네 부분 모두에 전달됩니다. 기본값은 `True`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. 두 끼어들기 부분에 전달되며, `"hybrid"`에서 이 부분들은 [각 끼어들기를](metrics-agent-interruption.md#second-check) 세기 전에 오디오 결정 모델로 다시 확인합니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델이며, 두 끼어들기 부분에 전달됩니다. 기본값은 `HumeDecisionModel()`입니다.

부분들의 한도는 기본값으로 고정되어 있습니다. 응답 지연 시간은 4초의 기다림, 응답 지연 일관성은 2초의 차이, 에이전트 끼어들기는 4초의 발신자 침묵입니다. 한도를 바꾸려면 해당 지표를 단독으로 실행하세요.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `TurnTakingNaturalnessMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

네 부분이 발생시킨 모든 이벤트는 그것을 발생시킨 부분의 태그가 붙어 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 3,
    "events": [
        {
            "type": "slow_response",
            "duration_seconds": 4.8,
            "start_time": 8.0,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Agent took 4.8s to reply",
            "reply_start": 12.8,
            "response_delay_seconds": 4.8,
            "metric": "Response Latency",
        },
        {
            "type": "false_start",
            "duration_seconds": 1.0,
            "start_time": 25.0,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Agent started over the caller, then stopped",
            "reply_start": 25.0,
            "agent_seconds": 1.0,
            "overlap_seconds": 1.0,
            "metric": "Agent Interruption",
        },
        {
            "type": "talk_over",
            "duration_seconds": 2.0,
            "start_time": 20.0,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Caller talked over the agent for 2.0s",
            "caller_start": 20.0,
            "caller_seconds": 2.0,
            "overlap_seconds": 2.0,
            "metric": "User Interruption",
        },
        {
            "type": "delay_shift",
            "duration_seconds": 4.8,
            "start_time": 8.0,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Reply came 3.8s slower than usual",
            "reply_start": 12.8,
            "response_delay_seconds": 4.8,
            "shift_seconds": 3.8,
            "metric": "Response Delay Consistency",
        },
    ],
    "skipped": [
        {"reply_start": 25.0, "error": "Agent started before the caller finished."}
    ],
    "metrics": {
        "Response Latency": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Agent Interruption": {"score": 0.8, "eligible_turns": 5, "turns_with_events": 1},
        "User Interruption": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Response Delay Consistency": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
    },
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `metric` | 이벤트를 발생시킨 부분. 다른 필드는 그 부분 자체의 페이지에서 설명합니다 |
| `metrics` | 각 부분의 점수와 개수이며, 어떤 에이전트 응답에도 대응하지 않는 것은 제외하므로 그 부분을 단독으로 실행한 결과와 다를 수 있습니다 |
| `skipped` | 어떤 부분이든 시간을 잴 수 없었던 모든 것이며, 중복은 제외 |

통화를 심사하지 못한 부분은 `metrics` 아래에 `{"score": None, "reason": ...}`을 보여 줍니다. 예제에서 발신자의 첫마디는 어떤 에이전트 응답보다도 앞서므로 여기에서 세지 않습니다. 사용자 끼어들기는 발화 4개와 0.75를 보여 주지만, `UserInterruptionMetric`을 단독으로 실행하면 발화 5개를 모두 세고 점수는 0.8입니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 턴별 오디오에서는 이벤트에 `reply_start`나 `caller_start` 대신 턴의 인덱스인 `turn`이 있습니다.

`eligible_turns`는 심사한 에이전트 응답의 수이고, `turns_with_events`는 그중 문제가 하나 이상 있었던 응답의 수입니다. 점수는 문제가 없었던 응답의 비율입니다.

## 계산 방법

`TurnTakingNaturalnessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Turn-Taking Naturalness} = \frac{\text{Number of Agent Replies No Part Flagged}}{\text{Total Number of Agent Replies Judged}}$$

전체 통화 오디오 대신 턴별 오디오를 사용하면, 각 클립 안에서 들리는 말을 `Audio.start_time`으로 통화 시계에 배치해 기다림과 겹침을 측정합니다. 이벤트에는 `reply_start`나 `caller_start` 대신 `turn`이 있으며, 다른 에이전트 턴 뒤에 오는 에이전트 턴은 응답으로 시간을 재지 않습니다.

### 네 가지 부분

이 지표는 통화에 대해 다음 지표들을 기본 한도로 실행하며, 각각이 단독으로 실행될 때와 같은 방식으로 통화를 읽습니다.

| 부분 | 에이전트 응답을 표시하는 경우 |
| --- | --- |
| [응답 지연 시간](metrics-response-latency.md) | 발신자가 그 응답을 4초 넘게 기다림 |
| [에이전트 끼어들기](metrics-agent-interruption.md) | 잘못된 시작이나 겹쳐 말하기로 발신자의 말에 끼어들며 시작함 |
| [사용자 끼어들기](metrics-user-interruption.md) | 발신자가 잘못된 시작이나 겹쳐 말하기로 그 응답에 끼어듦 |
| [응답 지연 일관성](metrics-response-delay-consistency.md) | 기다림이 에이전트의 일반적인 기다림에서 2초 넘게 벗어남 |

### 부분 결합하기

![](../../../deepeval/media/voice/metrics-turn-taking-naturalness-1.svg)

모든 부분의 결과는 에이전트의 응답에 대응시킵니다.

- 에이전트 응답은 1초 이상의 멈춤이 없는 에이전트의 말입니다. 위에서 0.6초 떨어진 에이전트의 두 구간은 응답 하나입니다.
- 응답 지연 시간, 에이전트 끼어들기, 응답 지연 일관성은 이미 에이전트 응답을 심사하므로 각 결과는 해당 응답에 반영됩니다.
- 사용자 끼어들기는 발신자가 끼어든 응답에 반영됩니다. 발신자가 시작했을 때 재생 중이던 응답이거나, 없으면 그 전에 가장 최근에 시작된 응답입니다.
- 두 부분이 표시한 응답은 한 번만 셉니다.
- 심사하는 응답은 어떤 부분이든 심사한 모든 응답입니다. 시간을 잰 응답이 3개 미만일 때의 응답 지연 일관성처럼 통화를 심사할 수 없는 부분은 제외합니다.

심사할 것이 있는 부분이 하나도 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! caution "Caution"
    타이밍은 커넥터와 커넥터의 턴 종료 감지에 따라 달라지므로, 시간에 따라 이 점수를 추적할 때는 커넥터를 고정하세요.

### 예제 통화

에이전트가 한 번 느리고, 한 번 발신자가 겹쳐 말하고, 한 번 잘못 시작하는 통화입니다. 각 행은 에이전트 응답 하나와 그것을 표시한 부분입니다.

![](../../../deepeval/media/voice/metrics-turn-taking-naturalness-2.svg)

| 에이전트 응답 | 표시한 부분 | 문제 여부 |
| --- | --- | --- |
| 3.2초 | 없음 | 아니요 |
| 12.8초 | 응답 지연 시간(4.8초 기다림), 응답 지연 일관성(+3.8초) | **예** |
| 18.6초 | 사용자 끼어들기(20.0초에 발신자가 그 위로 말함) | **예** |
| 25.0초 | 에이전트 끼어들기(잘못된 시작) | **예** |
| 28.0초 | 없음 | 아니요 |
| **응답 5개** | | **문제가 있는 응답 3개 → 2/5 = 0.4** |

## 자주 묻는 질문

??? question "응답 지연 시간과는 어떻게 다른가요?"
    [ResponseLatencyMetric](metrics-response-latency.md)은 발신자가 너무 오래 기다렸는지만 확인하고 그 한도를 바꿀 수 있게 해 줍니다. 이 지표는 양쪽의 끼어들기와 고르지 않은 기다림을 기본 한도로 추가하고, 각 응답을 한 번씩 셉니다.

??? question "통화가 어떻게 시작되는지 보나요?"
    아니요. 에이전트의 첫마디 전의 기다림은 [TimeToFirstResponseMetric](metrics-time-to-first-response.md)이 심사하며, 이 지표의 부분이 아닙니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 각 화자가 언제 말하고 있는지만 읽으므로 모델 비용이나 토큰 비용이 없습니다. `use_speech_detection`을 켜면 작은 Silero VAD 모델을 로컬에서 실행합니다. `"hybrid"` 평가 모드에서는 각 끼어들기를 오디오 결정 모델도 확인하며, 끼어들기마다 유료 요청이 하나씩 발생합니다.
