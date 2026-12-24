<!-- 원문: https://deepeval.com/docs/metrics-loudness-consistency | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음량 일관성

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음량 일관성 지표는 한 응답이 나머지보다 뚜렷하게 크거나 작지 않고 음성 에이전트가 **응답마다 같은 음량을 유지하는지** 확인합니다. 에이전트의 일반적인 음량에 가깝게 머무르는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `loudness-consistency` (deepeval.com)](https://deepeval.com/docs/metrics-loudness-consistency)

## 필수 인수

`LoudnessConsistencyMetric`을 사용하려면 `audio`가 에이전트의 턴 중 세 개 이상에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`LoudnessConsistencyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import LoudnessConsistencyMetric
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

metric = LoudnessConsistencyMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `LoudnessConsistencyMetric`에만 있는 선택적 매개변수가 **1개** 있습니다.

- [선택 사항] `max_shift_db`: 응답의 음량이 에이전트의 일반적인 음량에서 얼마나 떨어져 있어도 되는지 dB로 나타내는 정수입니다. `0`보다 커야 합니다. 기본값은 `7`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `LoudnessConsistencyMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

평소보다 뚜렷하게 크거나 작았던 각 응답은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "loudness_shift",
            "turn": 5,
            "timing_source": "turn_timestamps",
            "description": "Reply was 8 dB quieter than usual",
            "speech_dbfs": -27.1,
            "shift_db": -7.9,
            "offset_seconds": 0.0,
            "duration_seconds": 3.0,
            "start_time": 14.5,
            "mark": "whole_reply",
        }
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `speech_dbfs` | 응답의 말 레벨이며, 단위는 dBFS |
| `shift_db` | 에이전트의 일반적인 레벨에서 얼마나 떨어져 있는지. 더 작으면 음수 |

각 이벤트는 응답 전체를 나타내므로 `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. 무음 응답을 포함해 말이 1초 미만인 응답과 디코딩할 수 없는 응답은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 비교한 에이전트 응답의 수이고, `turns_with_events`는 그중 벗어난 응답의 수입니다. 점수는 벗어나지 않은 응답의 비율입니다.

## 계산 방법

`LoudnessConsistencyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Loudness Consistency} = \frac{\text{Number of Agent Replies Near the Typical Loudness}}{\text{Total Number of Agent Replies}}$$

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-loudness-consistency-1.svg)

[음량](metrics-loudness.md#which-replies-are-scored)에서 사용하는 것과 같은 규칙으로, 말이 1초 이상 이어지는 응답을 비교합니다. 들리는 소리가 전혀 없는 응답은 [무음 응답](metrics-silent-reply.md)에 맡깁니다.

어느 응답이 벗어났는지 알려면 그런 응답이 **3개** 이상 필요합니다. 그보다 적으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 차이 기준

![](../../../deepeval/media/voice/metrics-loudness-consistency-2.svg)

각 응답의 말 레벨은 [음량](metrics-loudness.md)에서처럼 말하는 음량인 20ms 프레임의 90번째 백분위수로 측정합니다. 에이전트의 일반적인 레벨은 응답 전체의 중앙값이므로, 유별난 응답 하나는 일반적인 기준을 옮기지 않고 표시됩니다.

| 검사 | 규칙 |
| --- | --- |
| 차이 | 응답의 말 레벨에서 일반적인 레벨을 뺀 값 |
| 벗어남 | 차이가 어느 방향으로든 `max_shift_db`(7dB)를 초과 |

!!! note "Note"
    3dB의 변화는 겨우 알아차릴 정도이고 5dB는 분명하게 알아차릴 수 있습니다. 기본값 7dB를 넘으면 응답이 다른 응답 옆에서 이상하게 들립니다.

### 예제 통화

에이전트 응답 하나가 나머지보다 훨씬 작게 나오는 통화입니다. 에이전트의 일반적인 레벨은 −19.2dBFS입니다.

![](../../../deepeval/media/voice/metrics-loudness-consistency-3.svg)

| 에이전트 턴 | 말 레벨 | 차이 | 벗어났는지 여부 |
| --- | --- | --- | --- |
| 1 | −19.2dBFS | 0.0dB | 아니요 |
| 3 | −19.2dBFS | 0.0dB | 아니요 |
| 5 | −27.1dBFS | −7.9dB | **예** |
| 7 | −18.4dBFS | +0.8dB | 아니요 |
| **응답 4개** | | | **1개 벗어남 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "음량과는 어떻게 다른가요?"
    [LoudnessMetric](metrics-loudness.md)은 각 응답을 고정된 범위와 비교합니다. 이 지표는 응답을 서로 비교합니다. 정상적인 응답들 옆에서 훨씬 너무 작은 응답은 둘 다에서 실패할 수 있습니다.

??? question "음량 변동과는 어떻게 다른가요?"
    [VolumeVarianceMetric](metrics-volume-variance.md)은 응답 하나 안에서 음량이 서서히 달라지는지 확인합니다. 이 지표는 응답 전체를 서로 비교합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
