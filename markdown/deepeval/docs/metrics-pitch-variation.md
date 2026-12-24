<!-- 원문: https://deepeval.com/docs/metrics-pitch-variation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음높이 변화

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음높이 변화 지표는 음성 에이전트의 음높이가 밋밋하고 로봇처럼 들리지 않고 **응답 안에서 자연스럽게 움직이는지** 확인합니다. 상한을 설정하면 심하게 오르내리는 목소리도 표시합니다. 음높이가 범위 안에서 변하는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `pitch-variation` (deepeval.com)](https://deepeval.com/docs/metrics-pitch-variation)

## 필수 인수

`PitchVariationMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 응답마다 클립 하나씩 에이전트의 턴에 있는 `audio`, 또는 테스트 케이스에 있는 전체 통화의 스테레오 녹음\*

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`PitchVariationMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import PitchVariationMetric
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

metric = PitchVariationMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `PitchVariationMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `min_spread_semitones`: 응답이 단조로운 것으로 집계되지 않으려면 갖춰야 하는 최소 음높이 폭을 반음 단위로 나타내는 정수입니다. 0 이상이어야 합니다. 기본값은 `1`입니다.
- [선택 사항] `max_spread_semitones`: 응답이 불규칙한 것으로 집계되지 않는 최대 음높이 폭을 반음 단위로 나타내는 정수입니다. `min_spread_semitones`보다 커야 합니다. 기본값은 `None`이며, 이때 불규칙 검사를 끕니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 표시된 응답이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

이 한도를 벗어난 값을 지정하면 `ValueError`가 발생합니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `PitchVariationMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

음높이의 움직임이 너무 적거나 너무 많은 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "monotone",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Reply sounded monotone",
            "pitch_spread_semitones": 0.0,
            "offset_seconds": 0.0,
            "duration_seconds": 5.0,
            "start_time": 10.5,
            "mark": "whole_reply",
        }
    ],
    "skipped": [
        {
            "turn": 9,
            "error": "Reply has under 1s of voiced speech to follow its pitch.",
        }
    ],
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | 음높이가 거의 움직이지 않았으면 단조로움, 너무 넓게 출렁였으면 불규칙함(`max_spread_semitones`를 설정했을 때만) |
| `pitch_spread_semitones` | 응답의 음높이가 얼마나 넓게 움직였는지이며, 단위는 반음 |

각 이벤트는 응답 전체를 나타냅니다. `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. 유성음이 1초 미만인 응답이나 디코딩할 수 없는 오디오는 `skipped` 아래에 나열됩니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 표시된 응답의 수입니다. 점수는 표시되지 않은 응답의 비율입니다.

## 계산 방법

`PitchVariationMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Pitch Variation} = \frac{\text{Number of Agent Replies With a Pitch Spread in Range}}{\text{Total Number of Scored Agent Replies}}$$

이 지표는 에이전트 클립을 한 번에 하나씩 턴별 오디오로 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다. 발신자의 턴은 절대 확인하지 않습니다.

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-pitch-variation-1.svg)

이 지표는 클립의 40ms마다 70~500Hz 사이에서 음높이를 추적하고, 거의 무음이거나 음높이가 분명하지 않은 구간("s"나 "f" 소리 등)을 제외합니다. 남은 것이 유성음입니다. 유성음이 1초 이상 있는 응답에 점수를 매깁니다.

### 음높이 폭 기준

응답의 음높이 폭은 40ms 음높이들이 응답의 중앙값 음높이에서 일반적으로 얼마나 떨어져 있는지를 반음 단위로 나타낸 것입니다. 중앙값을 사용하므로 갈라진 단어 하나로는 움직이지 않습니다. 갈라짐은 대신 [급격한 음높이 도약](metrics-abrupt-pitch-jump.md)이 심사합니다.

| 검사 | 규칙 |
| --- | --- |
| 단조로움 | 4초 이상인 응답에서 폭이 `min_spread_semitones`(기본값 1) 미만 |
| 불규칙함 | 폭이 `max_spread_semitones`를 초과. 이 값을 설정했을 때만 |

밋밋한 응답은 몇 초 이상 이어져야 로봇처럼 들리므로, 더 짧은 응답은 절대 단조로운 것으로 표시하지 않습니다. 그래도 점수에는 포함됩니다.

유성음이 충분한 에이전트 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    소리 내어 읽는 성인은 음높이를 약 2.2반음 바꾸므로 기본값 1은 보통 말보다 밋밋합니다. 표현력이 풍부한 목소리는 이상하게 들리지 않으면서도 폭이 넓으므로 설정하지 않는 한 상한이 없습니다. 넓은 출렁임을 표시하려면 표준의 거의 세 배인 약 6반음에서 시작하세요.

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 표시된 각 응답을 세기 전에 다시 확인합니다. 오디오 결정 모델은 해당 턴 자체의 클립에서, 또는 오디오가 있는 턴이 없으면 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)에서 잘라 낸 응답에서 **에이전트의** 응답 전체를 듣고 다음 질문을 받습니다.

- 단조로움: "화자의 목소리가 로봇이 읽는 것처럼 밋밋하고 단조롭게 들리는가?"
- 불규칙함: "화자의 음높이가 부자연스럽게 들릴 만큼 불규칙하게 오르내리는가?"

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 응답이 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

에이전트 응답이 다섯 개 있는 통화입니다. 하나는 자연스럽게 들리고, 하나는 5초 동안 밋밋하게 읽으며, 하나는 똑같이 밋밋하지만 길이가 3초뿐이고, 하나는 넓게 출렁이며, 하나는 심사하기에 너무 짧습니다. 각 행은 에이전트 응답 하나와 그 음높이 폭입니다.

![](../../../deepeval/media/voice/metrics-pitch-variation-2.svg)

| 에이전트 턴 | 길이 | 음높이 폭 | 표시 여부 |
| --- | --- | --- | --- |
| 1 | 5초 | 2.4반음 | 아니요 |
| 3 | 5초 | 0.0반음 | **예** (`monotone`) |
| 5 | 3초 | 0.0반음 | 아니요, 4초 미만 |
| 7 | 4초 | 8.9반음 | 아니요, 기본적으로 상한 없음 |
| 9 | 0.8초 | 유성음 1초 미만 | 건너뜀 |
| **응답 4개** | | | **1개 표시됨 → 3/4 = 0.75** |

`max_spread_semitones=6`이면 턴 7도 `erratic`으로 표시되고 점수는 2/4 = 0.5로 떨어집니다.

## 자주 묻는 질문

??? question "Hz가 아니라 반음을 사용하는 이유는 무엇인가요?"
    20Hz의 출렁임은 낮은 목소리에는 크고 높은 목소리에는 작습니다. 반음은 청취자가 듣는 방식대로 음높이를 측정하므로 어떤 목소리에든 같은 한도를 사용할 수 있습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 표시된 응답을 오디오 결정 모델도 확인하며, 표시된 응답마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
