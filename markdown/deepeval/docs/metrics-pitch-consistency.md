<!-- 원문: https://deepeval.com/docs/metrics-pitch-consistency | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음높이 일관성

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음높이 일관성 지표는 한 응답에서만 뚜렷하게 더 낮거나 높게 들리지 않고 음성 에이전트가 **응답마다 같은 목소리를 유지하는지** 확인합니다. 에이전트의 일반적인 음높이에 가깝게 머무르는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `pitch-consistency` (deepeval.com)](https://deepeval.com/docs/metrics-pitch-consistency)

## 필수 인수

`PitchConsistencyMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 응답마다 클립 하나씩, 3개 이상의 응답에 대해 에이전트의 턴에 있는 `audio`, 또는 테스트 케이스에 있는 전체 통화의 스테레오 녹음\*

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`PitchConsistencyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import PitchConsistencyMetric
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

metric = PitchConsistencyMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `PitchConsistencyMetric`에만 있는 선택적 매개변수가 **1개** 있습니다.

- [선택 사항] `max_shift_semitones`: 응답의 음높이가 에이전트의 일반적인 음높이에서 얼마나 떨어져 있어도 되는지 반음 단위로 나타내는 정수입니다. 0보다 커야 하며, 그렇지 않으면 `ValueError`가 발생합니다. 기본값은 `3`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `PitchConsistencyMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

음높이가 너무 많이 벗어난 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 2,
    "events": [
        {
            "type": "pitch_shift",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Voice sat 4 semitones lower than in the agent's other replies",
            "pitch_base_hz": 161.8,
            "shift_semitones": -3.8,
            "offset_seconds": 0.0,
            "duration_seconds": 7.0,
            "start_time": 12.5,
            "mark": "whole_reply",
        },
        {
            "type": "pitch_shift",
            "turn": 7,
            "timing_source": "turn_timestamps",
            "description": "Voice sat 4 semitones higher than in the agent's other replies",
            "pitch_base_hz": 257.0,
            "shift_semitones": 4.1,
            "offset_seconds": 0.0,
            "duration_seconds": 7.0,
            "start_time": 32.5,
            "mark": "whole_reply",
        },
    ],
    "skipped": [
        {
            "turn": 11,
            "error": "Reply has under 3s of voiced speech to follow its pitch.",
        }
    ],
}
```

| 필드 | 의미 |
| --- | --- |
| `pitch_base_hz` | 응답의 기본 음높이이며, 단위는 Hz |
| `shift_semitones` | 에이전트의 일반적인 음높이에서 얼마나 떨어져 있는지이며, 단위는 반음. 더 낮으면 음수 |

각 이벤트는 응답 전체를 나타냅니다. `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. `description`은 차이를 정수로 반올림합니다. 유성음이 3초 미만인 응답이나 디코딩할 수 없는 오디오는 `skipped` 아래에 나열됩니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 비교한 에이전트 응답의 수이고, `turns_with_events`는 그중 벗어난 응답의 수입니다. 점수는 벗어나지 않은 응답의 비율입니다.

## 계산 방법

`PitchConsistencyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Pitch Consistency} = \frac{\text{Number of Agent Replies Near the Typical Pitch}}{\text{Total Number of Scored Agent Replies}}$$

이 지표는 에이전트 클립을 한 번에 하나씩 턴별 오디오로 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다. 발신자의 턴은 절대 확인하지 않습니다.

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-pitch-consistency-1.svg)

이 지표는 클립의 40ms마다 70~500Hz 사이에서 음높이를 추적하고, 거의 무음이거나 음높이가 분명하지 않은 구간("s"나 "f" 소리 등)을 제외합니다. 남은 것이 유성음입니다. 목소리의 기본 음높이가 안정되는 데 그만큼 걸리므로, 유성음이 3초 이상 있는 응답에 점수를 매깁니다.

어느 응답이 벗어났는지 알려면 점수를 매긴 응답이 3개 이상 필요합니다. 그보다 적으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 음높이 차이 기준

각 응답은 **기본 음높이** 로 심사합니다. 강세를 주는 단어들 사이에서 목소리가 계속 돌아오는 낮은 쪽 끝입니다. 목소리의 중간 음높이보다 응답 사이에서 훨씬 적게 움직이므로, 강세가 있는 단어나 질문 때문에 응답이 벗어난 것처럼 보이지 않습니다.

| 검사 | 규칙 |
| --- | --- |
| 기본 음높이 | 응답의 40ms 음높이의 10번째 백분위수 |
| 확인용 측정값 | 같은 방식으로 읽은 20번째 백분위수. 갈라지는 프레임 몇 개만으로도 가장 낮은 음높이가 끌려 내려갈 수 있기 때문입니다 |
| 일반적인 음높이 | 센 모든 응답의 기본 음높이의 중앙값이므로, 유별난 응답 하나는 일반적인 음높이를 자기 쪽으로 끌어당기지 않고 혼자 표시됩니다 |
| 차이 | 두 측정값 모두에서 응답이 일반적인 음높이와 떨어진 정도. 둘이 일치하는 부분만 셉니다. 서로 반대 방향을 가리키면 0, 그렇지 않으면 둘 중 작은 값입니다 |
| 음높이 차이 | 위로든 아래로든 `max_shift_semitones`(기본값 3)를 초과하는 차이 |

!!! note "Note"
    약 3반음 미만의 차이는 대화에서 청취자에게 중요하지 않습니다('t Hart, 1981). 실제 통화에서 에이전트의 기본 음높이는 약 1,000개 응답 중 1개를 제외하면 모두 다른 응답의 3반음 이내에 머무르므로, 그보다 큰 차이는 들어 볼 가치가 있습니다.

### 예제 통화

에이전트 응답이 여섯 개 있고 마지막을 제외하면 모두 7초 길이인 통화입니다. 대부분은 기본 음높이가 200Hz에 가깝고, 하나는 뚜렷하게 더 낮고, 하나는 뚜렷하게 더 높으며, 마지막은 심사하기에 너무 짧습니다. 각 행은 에이전트 응답 하나와 그 기본 음높이, 그리고 일반적인 201.9Hz에서 떨어진 정도입니다.

![](../../../deepeval/media/voice/metrics-pitch-consistency-2.svg)

| 에이전트 턴 | 기본 음높이 | 차이 | 표시 여부 |
| --- | --- | --- | --- |
| 1 | 201.9Hz | 0반음 | 아니요 |
| 3 | 161.8Hz | −3.8반음 | **예** |
| 5 | 209.9Hz | +0.7반음 | 아니요 |
| 7 | 257.0Hz | +4.1반음 | **예** |
| 9 | 197.0Hz | −0.4반음 | 아니요 |
| 11 | 유성음 3초 미만 | | 건너뜀 |
| **응답 5개** | | | **2개 표시됨 → 3/5 = 0.6** |

## 자주 묻는 질문

??? question "음성 일관성과는 어떻게 다른가요?"
    [VoiceConsistencyMetric](metrics-voice-consistency.md)은 이 지표를 [음량 일관성](metrics-loudness-consistency.md)과 함께 실행하고 둘 다 표시하지 않은 응답의 비율로 점수를 매깁니다. 이 지표는 음높이만 확인하고 벗어난 응답을 가리킵니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
