<!-- 원문: https://deepeval.com/docs/metrics-voice-consistency | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성 일관성

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음성 일관성 지표는 음성 에이전트가 **통화 내내 같은 화자처럼 들리는지** 확인합니다. 에이전트의 응답을 음높이와 음량으로 서로 비교하고, 에이전트의 일반적인 목소리에 가깝게 머무르는 응답의 비율을 0과 1 사이로 반환합니다.

## 필수 인수

`VoiceConsistencyMetric`을 사용하려면 `audio`가 에이전트의 턴 중 세 개 이상에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

어떻게 사용되는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

`VoiceConsistencyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import VoiceConsistencyMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user books a table, then changes the party size twice.",
    expected_outcome="The agent confirms the final party size.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = VoiceConsistencyMetric(threshold=0.7)
evaluate(test_cases=test_cases, metrics=[metric])
```

`VoiceConsistencyMetric`은 [공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics)만 받습니다. 각 부분은 항상 기본 한도로 실행됩니다. 한도를 바꾸려면 해당 부분을 단독으로 실행하세요.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `VoiceConsistencyMetric`을 실행할 수도 있습니다.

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
    "eligible_turns": 4,
    "turns_with_events": 2,
    "events": [
        {
            "type": "pitch_shift",
            "turn": 5,
            "timing_source": "turn_timestamps",
            "description": "Voice sat 4 semitones higher than in the agent's other replies",
            "pitch_base_hz": 106.3,
            "shift_semitones": 4.5,
            "metric": "Pitch Consistency",
            "offset_seconds": 0.0,
            "duration_seconds": 9.599,
            "start_time": 34.0,
            "mark": "whole_reply",
        },
        {
            "type": "loudness_shift",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Reply was 8 dB louder than usual",
            "speech_dbfs": -9.4,
            "shift_db": 7.8,
            "metric": "Loudness Consistency",
            "offset_seconds": 0.0,
            "duration_seconds": 12.448,
            "start_time": 18.0,
            "mark": "whole_reply",
        },
    ],
    "skipped": [],
    "metrics": {
        "Pitch Consistency": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Loudness Consistency": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
    },
}
```

| 필드 | 의미 |
| --- | --- |
| `metric` | 이벤트를 발생시킨 부분 |
| `pitch_base_hz` | 음높이 차이에만 있음. 응답의 기본 음높이, 즉 목소리가 계속 돌아오는 낮은 쪽 끝이며, 단위는 Hz |
| `shift_semitones` | 음높이 차이에만 있음. 에이전트의 일반적인 응답에서 떨어진 정도. 양수이면 더 높음 |
| `speech_dbfs` | 음량 차이에만 있음. 응답의 말이 얼마나 컸는지 |
| `shift_db` | 음량 차이에만 있음. 에이전트의 일반적인 응답에서 떨어진 정도. 양수이면 더 큼 |
| `skipped` | 부분이 심사하지 못한 응답이며, 부분마다 항목 하나 |
| `metrics` | 각 부분 자체의 점수와 개수. 통화를 심사하지 못한 부분은 대신 `None`인 `score`와 `reason`을 보여 줍니다 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 최상위 `timing_source`는 없습니다. 이벤트마다 자체 값이 있으므로 턴별 오디오와 전체 통화 오디오에서 잘라 낸 응답을 구분할 수 있습니다.

`eligible_turns`는 하나 이상의 부분이 심사한 에이전트 응답의 수이고, `turns_with_events`는 하나 이상의 부분이 표시한 응답의 수입니다. 점수는 표시되지 않은 응답의 비율입니다.

## 계산 방법

`VoiceConsistencyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Voice Consistency} = \frac{\text{Number of Agent Replies No Part Flagged}}{\text{Total Number of Agent Replies Judged}}$$

에이전트의 응답만 심사합니다. 발신자의 턴은 무시합니다.

### 부분

오디오가 있는 각 에이전트 턴은 응답 하나입니다. 각 부분은 측정할 수 있는 응답들의 중앙값인 에이전트의 일반적인 응답을 구하고, 거기에서 너무 멀리 떨어진 응답을 표시합니다.

| 부분 | 표시하는 응답 | 심사하는 응답 |
| --- | --- | --- |
| [음높이 일관성](metrics-pitch-consistency.md) | 목소리가 계속 돌아오는 낮은 쪽 끝인 기본 음높이가 일반적인 것보다 3반음 넘게 높거나 낮음 | 유성음이 3초 이상 |
| [음량 일관성](metrics-loudness-consistency.md) | 일반적인 것보다 7dB 넘게 크거나 작음 | 말이 1초 이상 있는 클립 |

부분이 어느 응답이 벗어났는지 알려면 측정할 수 있는 응답이 3개 이상 필요합니다. 그보다 적으면 그 부분은 제외됩니다.

### 부분 결합하기

- 하나 이상의 부분이 심사한 응답은 셉니다.
- 하나 이상의 부분이 표시한 응답은 표시됩니다. 두 부분이 모두 같은 응답을 표시해도 한 번만 셉니다.

어느 부분에도 비교할 응답이 3개 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    표시된 응답은 보통 통화 중간에 무언가가 바뀌었다는 뜻입니다. TTS 오류 뒤의 대체 목소리, 턴 하나를 처리한 다른 모델, 다른 에이전트로의 핸드오프가 그 예입니다. 이벤트의 `turn`이 그것이 발생한 곳을 가리킵니다.

### 예제 통화

에이전트 응답이 네 개 있고, 하나는 훨씬 크고 다른 하나는 음높이가 훨씬 높은 통화입니다. 각 행은 응답 하나와 에이전트의 일반적인 응답과 비교한 결과, 그리고 표시되었는지 여부입니다.

![](../../../deepeval/media/voice/metrics-voice-consistency-1.svg)

| 에이전트 턴 | 일반적인 응답과의 비교 | 표시 여부 |
| --- | --- | --- |
| 1 | 둘 다 가까움 | 아니요 |
| 3 | 7.8dB 더 큼 | **예** (음량 일관성) |
| 5 | 기본 음높이가 4.5반음 더 높음 | **예** (음높이 일관성) |
| 7 | 둘 다 가까움 | 아니요 |
| **응답 4개** | | **2개 표시됨 → 2/4 = 0.5** |

## 자주 묻는 질문

??? question "테스트 케이스를 건너뛴 이유는 무엇인가요?"
    각 부분이 비교하려면 측정할 수 있는 에이전트 응답이 세 개 이상 필요합니다. 짧은 통화와, 사용할 수 있는 오디오가 있는 응답이 세 개 미만인 통화는 점수를 매기지 않고 건너뜁니다.

??? question "표현력이 풍부한 에이전트는 목소리를 바꾸면 감점되나요?"
    그럴 수 있습니다. 이 지표는 의도된 표현력과 불안정한 목소리를 구분할 수 없습니다. 에이전트가 어조를 바꾸도록 의도되었다면, 완벽한 점수를 기대하기보다 에이전트 자신의 기준선에 대한 회귀 신호로 다루세요.

??? question "참조 목소리와 비교하나요?"
    아니요. 응답은 목표 목소리가 아니라 서로 비교하므로, 통화 내내 잘못된 목소리를 사용하는 에이전트도 점수가 좋습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 두 부분 모두 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.
