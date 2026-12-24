<!-- 원문: https://deepeval.com/docs/metrics-voice-naturalness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성 자연스러움

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음성 자연스러움 지표는 음성 에이전트가 **사람이 말하는 것처럼 들리는지** 확인합니다. 에이전트의 응답에 대해 일곱 가지 단일 문제 음성 지표를 실행하고, 그중 어느 것도 표시하지 않은 응답의 비율을 0과 1 사이로 반환합니다.

## 필수 인수

`VoiceNaturalnessMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

어떻게 사용되는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

`VoiceNaturalnessMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import VoiceNaturalnessMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user wants to change a restaurant reservation.",
    expected_outcome="The agent confirms the new reservation date.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = VoiceNaturalnessMetric(threshold=0.7)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `VoiceNaturalnessMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. 오디오 끊김, 멈춤, 배경 소음, 말하기 속도, 음높이 변화 부분에 전달되며, `"hybrid"`에서 이 부분들은 [각 문제를](metrics-voice-introduction.md#audio-decision-model) 세기 전에 오디오 결정 모델로 다시 확인합니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델이며, 같은 부분에 전달됩니다. 기본값은 `HumeDecisionModel()`입니다.

각 부분은 항상 기본 한도로 실행됩니다. 한도를 바꾸려면 해당 부분을 단독으로 실행하세요.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `VoiceNaturalnessMetric`을 실행할 수도 있습니다.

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
            "type": "clipping",
            "turn": 3,
            "role": "assistant",
            "offset_seconds": 0.682,
            "duration_seconds": 0.414,
            "start_time": 8.682,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio was clipped",
            "position": "middle",
            "fraction": 0.0054,
            "metric": "Audio Clipping",
        },
        {
            "type": "long_pause",
            "turn": 5,
            "offset_seconds": 2.26,
            "duration_seconds": 4.26,
            "start_time": 16.26,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Agent paused for 4.3s mid-reply",
            "longest_pause_ms": 4260,
            "metric": "Pauses",
        },
        {
            "type": "too_fast",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Agent spoke too fast (10.4 syllables a second)",
            "syllables_per_second": 10.4,
            "metric": "Speaking Rate",
            "offset_seconds": 0.0,
            "duration_seconds": 2.664,
            "start_time": 8.0,
            "mark": "whole_reply",
        },
    ],
    "skipped": [
        {"turn": 7, "error": "Reply has under 2 seconds of speech."},
        {"turn": 7, "error": "Reply is under 2 seconds, too short to measure its noise."},
        {"turn": 7, "error": "Reply has under 1s of voiced speech to follow its pitch."},
    ],
    "metrics": {
        "Audio Clipping": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Audio Dropout": {"score": 1.0, "eligible_turns": 4, "turns_with_events": 0},
        "Audio Loop": {"score": 1.0, "eligible_turns": 4, "turns_with_events": 0},
        "Pauses": {"score": 0.6666666666666667, "eligible_turns": 3, "turns_with_events": 1},
        "Background Noise": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
        "Speaking Rate": {"score": 0.6666666666666667, "eligible_turns": 3, "turns_with_events": 1},
        "Pitch Variation": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
    },
}
```

| 필드 | 의미 |
| --- | --- |
| `metric` | 이벤트를 발생시킨 부분. 이벤트의 다른 필드는 해당 부분의 페이지에서 설명합니다 |
| `skipped` | 부분이 심사하지 못한 응답이며, 이유마다 항목 하나씩이므로 응답이 두 번 이상 나타날 수 있습니다. 턴 7에 대한 멈춤과 말하기 속도처럼, 같은 이유로 응답을 건너뛰는 부분들은 항목 하나를 공유합니다 |
| `metrics` | 각 부분 자체의 점수와 개수. 어떤 응답도 심사하지 못한 부분은 대신 `None`인 `score`와 `reason`을 보여 줍니다 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 최상위 `timing_source`는 없습니다. 이벤트마다 자체 값이 있으므로 턴별 오디오와 전체 통화 오디오에서 잘라 낸 응답을 구분할 수 있습니다.

`eligible_turns`는 하나 이상의 부분이 심사한 에이전트 응답의 수이고, `turns_with_events`는 하나 이상의 부분이 표시한 응답의 수입니다. 점수는 표시되지 않은 응답의 비율입니다.

## 계산 방법

`VoiceNaturalnessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Voice Naturalness} = \frac{\text{Number of Agent Replies No Part Flagged}}{\text{Total Number of Agent Replies Judged}}$$

에이전트의 응답만 심사합니다. 발신자의 턴은 무시합니다.

### 부분

오디오가 있는 각 에이전트 턴은 응답 하나입니다. 다음 일곱 부분이 기본 한도로 심사합니다.

| 부분 | 표시하는 응답 | 심사하는 응답 |
| --- | --- | --- |
| [오디오 클리핑](metrics-audio-clipping.md) | 너무 커서 왜곡됨 | 디코딩되는 오디오 |
| [오디오 끊김](metrics-audio-dropout.md) | 말하는 도중에 잠시 끊김 | 디코딩되는 오디오 |
| [오디오 루프](metrics-audio-loop.md) | 같은 오디오 조각을 반복함 | 디코딩되는 오디오 |
| [멈춤](metrics-pauses.md) | 4초 넘게 멈추거나, 50% 넘게 침묵임 | 말이 2초 이상 |
| [배경 소음](metrics-background-noise.md) | 말이 소음보다 18dB만큼 높지 않음 | 무음이 아닌 2초 이상의 클립 |
| [말하기 속도](metrics-speaking-rate.md) | 오디오에서 측정한 속도가 초당 3.5음절 미만이거나 10음절 초과 | 말이 2초 이상. 단, 텍스트에서 한 글자씩 철자를 불러 주는 경우는 제외 |
| [음높이 변화](metrics-pitch-variation.md) | 4초 이상이면서 음높이가 1반음 미만으로 움직여 단조롭게 들림 | 유성음이 1초 이상 |

### 부분 결합하기

- 하나 이상의 부분이 심사한 응답은 셉니다.
- 하나 이상의 부분이 표시한 응답은 표시됩니다. 두 부분이 같은 응답을 표시해도 한 번만 셉니다.
- 모든 응답이 2초 미만일 때의 배경 소음처럼, 어떤 응답도 심사할 수 없는 부분은 제외합니다.

어떤 부분도 어떤 응답이든 심사할 수 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 예제 통화

에이전트 응답이 네 개 있는 통화입니다. 하나는 깨끗하고, 하나는 클리핑되고 서두르며, 하나는 긴 멈춤이 있고, 하나는 대부분의 부분에 너무 짧습니다. 각 행은 응답 하나와 그것을 심사한 부분, 표시한 부분입니다.

![](../../../deepeval/media/voice/metrics-voice-naturalness-1.svg)

| 에이전트 턴 | 심사한 부분 | 표시한 부분 |
| --- | --- | --- |
| 1 | 7개 부분 모두 | 없음 |
| 3 | 7개 부분 모두 | 오디오 클리핑, 말하기 속도(초당 10.4음절) |
| 5 | 7개 부분 모두 | 멈춤(4.3초 멈춤) |
| 7 | 길이가 1.5초뿐이므로 오디오 클리핑, 오디오 끊김, 오디오 루프 | 없음 |
| **응답 4개** | | **2개 표시됨 → 2/4 = 0.5** |

## 자주 묻는 질문

??? question "실행하는 단일 문제 지표와는 어떻게 다른가요?"
    [SpeakingRateMetric](metrics-speaking-rate.md) 같은 각 부분은 문제 하나를 확인하고 한도를 바꿀 수 있게 해 줍니다. 이 지표는 일곱 가지 모두에 대해 기본 한도로 숫자 하나를 제공하며, 세부 내역에서 어느 부분이 작동했는지 보여 줍니다.

??? question "이것은 평균 의견 점수(MOS)인가요?"
    아니요. 사람의 평가가 아니라 음향 검사의 모음입니다. 클리핑, 끊김, 반복되는 오디오, 긴 멈춤, 배경 소음, 서두르거나 질질 끄는 말, 밋밋한 음높이 같은 회귀를 잡아내는 데 가장 적합합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 모든 부분이 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. 유일한 예외는 `eval_mode`나 `DEEPEVAL_VOICE_EVAL_MODE`로 설정하는 `"hybrid"` [음성 평가 모드](metrics-voice-introduction.md#audio-decision-model)입니다. 이때는 오디오 끊김, 멈춤, 배경 소음, 말하기 속도, 음높이 변화가 표시한 각 응답을 오디오 결정 모델이 다시 확인하며, 표시된 응답마다 유료 요청이 하나씩 발생합니다. 오디오 클리핑과 오디오 루프는 절대 모델을 호출하지 않습니다.

??? question "이 지표는 발신자의 오디오를 평가하나요?"
    아니요. 에이전트의 응답만 심사합니다.
