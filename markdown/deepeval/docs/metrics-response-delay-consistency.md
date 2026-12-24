<!-- 원문: https://deepeval.com/docs/metrics-response-delay-consistency | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 응답 지연 일관성

`Voice` `Multi-turn` `Chatbot` `Referenceless`

응답 지연 일관성 지표는 한 번은 즉시 응답하고 다음에는 발신자를 몇 초 동안 기다리게 하지 않고 음성 에이전트가 **매번 비슷한 시간 만에 답하는지** 확인합니다. 기다림이 에이전트의 일반적인 기다림에 가깝게 머무르는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `response-delay-consistency` (deepeval.com)](https://deepeval.com/docs/metrics-response-delay-consistency)

## 필수 인수

`ResponseDelayConsistencyMetric`을 사용하려면 다음 중 하나 이상이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 테스트 케이스의 `audio`. 전체 통화의 16비트 스테레오 WAV 녹음입니다\*
- 발신자와 에이전트의 턴에 있는 `audio`. 각각 `start_time`이 있어야 합니다

에이전트 턴에는 `latency_ms`도 있을 수 있으며, [응답 지연 시간](metrics-response-latency.md)에서와 같은 방식으로 턴별 오디오에서 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 16비트 스테레오 WAV여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시되며, MP3 같은 다른 형식의 오디오도 무시됩니다.

각각이 어떻게 사용되는지는 [계산 방법](#how-is-it-calculated)을 참고하세요.

## 사용법

`ResponseDelayConsistencyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import ResponseDelayConsistencyMetric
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

metric = ResponseDelayConsistencyMetric(threshold=0.8, max_shift_seconds=2)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `ResponseDelayConsistencyMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `max_shift_seconds`: 느리든 빠르든 응답의 기다림이 에이전트의 일반적인 기다림에서 얼마나 떨어져 있어도 되는지 초로 나타내는 정수입니다. 0보다 커야 합니다. 기본값은 `2`입니다.
- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음을 발신자로 오인하지 않으며, 배경 소음 때문에 기다림이 짧아지거나 길어지지 않습니다. 턴별 오디오에서는 에이전트의 음성을 찾는 데도 사용합니다. 기본값은 `True`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `ResponseDelayConsistencyMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

기다림이 평소에서 벗어난 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "delay_shift",
            "duration_seconds": 4.0,
            "start_time": 12.6,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Reply came 2.9s slower than usual",
            "reply_start": 16.6,
            "response_delay_seconds": 4.0,
            "shift_seconds": 2.9,
        }
    ],
    "skipped": [],
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `reply_start` | 응답이 시작된 때이며, 통화 시작부터의 초 |
| `response_delay_seconds` | 발신자가 그 응답을 기다린 시간 |
| `shift_seconds` | 그 기다림이 일반적인 기다림에서 떨어진 정도. 더 빠르면 음수 |
| `start_time` | 기다림이 시작되는 위치. 발신자가 말을 멈춘 때 |
| `duration_seconds` | 기다림이 지속된 시간이며, `response_delay_seconds`와 같음 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 시간을 잴 수 없었던 응답은 이유와 함께 `skipped` 아래에 나열됩니다. 턴별 오디오에서는 이벤트와 `skipped` 항목에 `reply_start` 대신 에이전트 턴의 인덱스인 `turn`이 있습니다.

`eligible_turns`는 시간을 잰 에이전트 응답의 수이고, `turns_with_events`는 그중 평소의 기다림에서 벗어난 응답의 수입니다. 점수는 벗어나지 않은 응답의 비율입니다.

## 계산 방법

`ResponseDelayConsistencyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Response Delay Consistency} = \frac{\text{Number of Agent Replies Close to the Typical Wait}}{\text{Total Number of Timed Agent Replies}}$$

전체 통화 오디오 대신 턴별 오디오를 사용하면, 이벤트에 `reply_start` 대신 에이전트 턴의 인덱스인 `turn`이 있습니다.

### 에이전트 응답 세기

두 오디오 형식 모두에서 [응답 지연 시간](metrics-response-latency.md#counting-agent-replies)과 똑같이 응답을 찾고 기다림을 측정하며, 같은 응답이 `skipped` 아래에 나열됩니다.

### 일관성 기준

![](../../../deepeval/media/voice/metrics-response-delay-consistency-1.svg)

일반적인 기다림은 모든 응답의 기다림의 중앙값이므로, 유별난 응답 하나는 일반적인 기다림을 자기 쪽으로 끌어당기지 않고 혼자 표시됩니다. 위에서 일반적인 기다림은 1.15초이며, 응답 3만 그로부터 멀리 떨어져 있습니다.

| 검사 | 규칙 |
| --- | --- |
| 차이 | 느리든 빠르든 일반적인 기다림에서 `max_shift_seconds`를 초과하며, 기본값은 2초 |
| 필요한 응답 | 시간을 잰 응답 3개 이상. 그보다 적으면 어느 응답이 벗어났는지 알 수 없습니다 |

그보다 적거나 셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    응답은 [응답 지연 시간](metrics-response-latency.md)을 통과하고도 여기에서 표시될 수 있습니다. 3.8초의 기다림은 4초의 지연 시간 한도보다 짧지만, 1초짜리 응답이 이어진 뒤에는 두드러집니다.

### 예제 통화

한 번을 제외하고 에이전트가 약 1초 만에 답하는 통화입니다. 각 행은 에이전트 응답 하나와 그 기다림, 그리고 일반적인 기다림에서 떨어진 정도입니다.

![](../../../deepeval/media/voice/metrics-response-delay-consistency-2.svg)

| 에이전트 응답 | 기다림 | 1.1초와의 차이 | 표시 여부 |
| --- | --- | --- | --- |
| 3.2초 | 0.8초 | −0.3초 | 아니요 |
| 8.4초 | 1.0초 | −0.1초 | 아니요 |
| 16.6초 | 4.0초 | +2.9초 | **예** |
| 22.0초 | 1.2초 | +0.1초 | 아니요 |
| **응답 4개** | | | **1개 표시됨 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "빠른 응답이 표시되는 이유는 무엇인가요?"
    평소보다 훨씬 빠르게 오는 응답도 리듬을 깨며, 발신자가 생각을 마치기 전에 에이전트가 답했기 때문인 경우가 많습니다.

??? question "턴 교대 자연스러움과는 어떻게 다른가요?"
    [TurnTakingNaturalnessMetric](metrics-turn-taking-naturalness.md)은 이 지표를 응답 지연 시간 및 두 종류의 끼어들기와 함께 실행하고, 그중 어느 것도 표시하지 않은 에이전트 응답의 비율로 점수를 매깁니다. 이 지표는 기다림이 에이전트의 평소 리듬에서 벗어난 응답만 가리킵니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 각 화자가 언제 말하고 있는지만 읽으므로 모델 비용이나 토큰 비용이 없습니다. `use_speech_detection`을 켜면 작은 Silero VAD 모델을 로컬에서 실행합니다.
