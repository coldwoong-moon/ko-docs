<!-- 원문: https://deepeval.com/docs/metrics-pauses | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멈춤

`Voice` `Multi-turn` `Chatbot` `Referenceless`

멈춤 지표는 문장 중간에 긴 공백이 없고 침묵이 말보다 많지 않은지, 즉 음성 에이전트가 **말하는 동안 자연스럽게 멈추는지** 확인합니다. 멈춤이 자연스러운 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `pauses` (deepeval.com)](https://deepeval.com/docs/metrics-pauses)

## 필수 인수

`PausesMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 응답마다 클립 하나씩 에이전트의 턴에 있는 `audio`, 또는 테스트 케이스에 있는 전체 통화의 스테레오 녹음\*

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`PausesMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import PausesMetric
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

metric = PausesMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `PausesMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `max_pause_ms`: 응답 안에서 허용되는 가장 긴 멈춤을 밀리초로 나타내는 정수입니다. 0보다 커야 합니다. 기본값은 `4000`입니다.
- [선택 사항] `max_pause_percent`: 응답의 말 구간 중 멈춤이 차지해도 되는 최대 비율을 퍼센트로 나타내는 정수입니다. 1에서 100 사이여야 합니다. 기본값은 `50`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 표시된 응답이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

이 한도를 벗어난 값을 지정하면 `ValueError`가 발생합니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `PausesMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

긴 멈춤이 있거나 침묵이 너무 많은 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 2,
    "events": [
        {
            "type": "long_pause",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Agent paused for 4.7s mid-reply",
            "longest_pause_ms": 4740,
            "offset_seconds": 1.26,
            "duration_seconds": 4.74,
            "start_time": 10.76,
            "mark": "range",
        },
        {
            "type": "too_much_silence",
            "turn": 5,
            "timing_source": "turn_timestamps",
            "description": "Reply was 68% silence",
            "pause_fraction": 0.68,
            "offset_seconds": 0.0,
            "duration_seconds": 7.2,
            "start_time": 21.0,
            "mark": "whole_reply",
        },
    ],
    "skipped": [{"turn": 9, "error": "Reply has under 2 seconds of speech."}],
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | 멈춤 하나가 너무 길었으면 긴 멈춤, 멈춤이 응답을 너무 많이 채웠으면 너무 많은 침묵 |
| `longest_pause_ms` | 긴 멈춤에만 있음. 멈춤이 지속된 시간이며, 단위는 밀리초 |
| `pause_fraction` | 너무 많은 침묵에만 있음. 말 구간 중 멈춤이었던 비율이며, 0에서 1까지 |

긴 멈춤 이벤트는 멈춤 자체를 나타내며, `offset_seconds`는 클립에서 멈춤이 시작되는 위치입니다. 너무 많은 침묵 이벤트는 응답 전체를 나타냅니다. 말이 2초 미만인 응답이나 디코딩할 수 없는 오디오는 `skipped` 아래에 나열됩니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 표시된 응답의 수입니다. 점수는 표시되지 않은 응답의 비율입니다.

## 계산 방법

`PausesMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Pauses} = \frac{\text{Number of Agent Replies With Natural Pauses}}{\text{Total Number of Scored Agent Replies}}$$

이 지표는 에이전트 클립을 한 번에 하나씩 턴별 오디오로 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다. 발신자의 턴은 절대 확인하지 않습니다.

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-pauses-1.svg)

말 구간은 클립에서 침묵보다 큰(약 −41dBFS) 첫 20ms부터 마지막 20ms까지입니다. 말 구간이 2초 이상인 응답에 점수를 매깁니다. 2초 이상인 클립에서는 클립의 배경 소음에서 6dB 이내인 소리도 침묵으로 세므로, 완전히 조용해지는 일이 없는 회선에서도 멈춤을 찾을 수 있습니다.

말 구간만 확인합니다. 에이전트가 시작하기 전의 침묵은 멈춤이 아니라 응답 시간입니다.

### 멈춤 기준

![](../../../deepeval/media/voice/metrics-pauses-2.svg)

멈춤은 말 구간 안에서 200ms 이상 이어지는 무음 구간입니다. 더 짧은 공백은 단어를 말하는 과정의 일부일 뿐입니다. 다음과 같으면 응답을 표시합니다.

| 검사 | 규칙 |
| --- | --- |
| 긴 멈춤 | 가장 긴 멈춤이 `max_pause_ms`(기본값 4000)를 초과 |
| 너무 많은 침묵 | 멈춤의 합이 말 구간의 `max_pause_percent`(기본값 50)를 초과 |

둘 다 해당하는 응답은 긴 멈춤으로 한 번만 표시합니다.

말이 충분한 에이전트 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    즉흥적인 말에서 긴 멈춤은 1.5초 근처에 몰려 있습니다(Campione & Véronis, 2002). 4초 미만의 멈춤은 여전히 에이전트가 생각하는 것처럼 들리므로, 기본값은 발신자가 의아해할 멈춤만 표시합니다. 기본값 50%는 말보다 침묵이 많은 응답을 표시합니다.

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 표시된 각 응답을 세기 전에 다시 확인합니다. 오디오 결정 모델은 **에이전트의** 오디오를 듣습니다. 긴 멈춤이라면 멈춤 자체를, 5초보다 짧으면 5초로 넓혀서, [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)가 있으면 거기에서, 없으면 턴 자체의 클립에서 듣습니다. 너무 많은 침묵이라면 해당 턴 자체의 클립에서, 또는 오디오가 있는 턴이 없으면 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)에서 잘라 낸 응답에서 응답 전체를 듣습니다. 질문은 다음과 같습니다.

- 긴 멈춤: "화자가 말하는 도중에 부자연스럽게 오랫동안 멈추는가?"
- 너무 많은 침묵: "화자가 말하고 있어야 하는데 이 클립의 대부분이 침묵인가?"

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 응답이 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

에이전트 응답이 다섯 개 있는 통화입니다. 하나는 응답 도중에 거의 5초 동안 멈추고, 하나는 더 짧은 멈춤이 많아 끊기며, 하나는 심사하기에 너무 짧습니다. 각 행은 에이전트 응답 하나와 가장 긴 멈춤, 그리고 멈춤이 차지한 비율입니다.

![](../../../deepeval/media/voice/metrics-pauses-3.svg)

| 에이전트 턴 | 가장 긴 멈춤 | 멈춤의 비율 | 표시 여부 |
| --- | --- | --- | --- |
| 1 | 240ms | 45% | 아니요 |
| 3 | 4740ms | 75% | **예** (`long_pause`) |
| 5 | 640ms | 68% | **예** (`too_much_silence`) |
| 7 | 240ms | 43% | 아니요 |
| 9 | 말이 2초 미만 | | 건너뜀 |
| **응답 4개** | | | **2개 표시됨 → 2/4 = 0.5** |

턴 3은 두 한도를 모두 넘지만 긴 멈춤으로 한 번만 표시됩니다. 턴 1과 7은 멈춤이 40%를 넘는데도 자연스럽게 들립니다. 음절 사이의 240ms 공백도 멈춤으로 세며, 긴 것은 하나도 없습니다.

## 자주 묻는 질문

??? question "턴 교대 자연스러움과는 어떻게 다른가요?"
    [TurnTakingNaturalnessMetric](metrics-turn-taking-naturalness.md)은 발신자와 에이전트 사이의 공백을 봅니다. 이 지표는 에이전트 자신의 응답 안에 있는 공백을 봅니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 표시된 응답을 오디오 결정 모델도 확인하며, 표시된 응답마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
