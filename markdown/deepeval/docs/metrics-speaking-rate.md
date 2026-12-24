<!-- 원문: https://deepeval.com/docs/metrics-speaking-rate | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 말하기 속도

`Voice` `Multi-turn` `Chatbot` `Referenceless`

말하기 속도 지표는 음성 에이전트가 응답을 서두르지도 질질 끌지도 않고 **편안한 속도로 말하는지** 확인합니다. 보통 속도로 말한 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `speaking-rate` (deepeval.com)](https://deepeval.com/docs/metrics-speaking-rate)

## 필수 인수

`SpeakingRateMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 응답마다 클립 하나씩 에이전트의 턴에 있는 `audio`, 또는 테스트 케이스에 있는 전체 통화의 스테레오 녹음\*

속도는 오디오만으로 셉니다. 턴별 오디오를 사용하면 각 턴의 `content`도 읽지만, [철자를 불러 주는 응답을 건너뛰는](#which-replies-are-scored) 데만 사용합니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`SpeakingRateMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import SpeakingRateMetric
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

metric = SpeakingRateMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `SpeakingRateMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `min_syllables_per_second`: 응답을 말해도 되는 가장 느린 속도를 초당 음절 수로 나타내는 float입니다. 0 이상이어야 합니다. 기본값은 `3.5`입니다.
- [선택 사항] `max_syllables_per_second`: 응답을 말해도 되는 가장 빠른 속도를 초당 음절 수로 나타내는 float입니다. `min_syllables_per_second`보다 커야 합니다. 기본값은 `10.0`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 표시된 응답이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

이 한도를 벗어난 값을 지정하면 `ValueError`가 발생합니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `SpeakingRateMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

너무 빠르거나 너무 느리게 말한 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 2,
    "events": [
        {
            "type": "too_fast",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Agent spoke too fast (12.1 syllables a second)",
            "syllables_per_second": 12.1,
            "offset_seconds": 0.0,
            "duration_seconds": 4.0,
            "start_time": 9.5,
            "mark": "whole_reply",
        },
        {
            "type": "too_slow",
            "turn": 7,
            "timing_source": "turn_timestamps",
            "description": "Agent spoke too slowly (2.6 syllables a second)",
            "syllables_per_second": 2.6,
            "offset_seconds": 0.0,
            "duration_seconds": 6.0,
            "start_time": 23.5,
            "mark": "whole_reply",
        },
    ],
    "skipped": [
        {"turn": 5, "error": "Reply spells something out."},
        {"turn": 9, "error": "Reply has under 2 seconds of speech."},
    ],
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | `max_syllables_per_second`를 초과하면 너무 빠름, `min_syllables_per_second` 미만이면 너무 느림 |
| `syllables_per_second` | 말하는 시간 1초당 음절 수로 나타낸 응답의 속도 |

각 이벤트는 응답 전체를 나타냅니다. `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. 말하는 시간이 2초 미만인 응답, 철자를 불러 주는 응답, 디코딩할 수 없는 오디오는 `skipped` 아래에 나열됩니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 너무 빠르거나 너무 느렸던 응답의 수입니다. 점수는 둘 다 아니었던 응답의 비율입니다.

## 계산 방법

`SpeakingRateMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Speaking Rate} = \frac{\text{Number of Agent Replies Spoken at a Normal Rate}}{\text{Total Number of Scored Agent Replies}}$$

이 지표는 에이전트 클립을 한 번에 하나씩 턴별 오디오로 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다. 발신자의 턴은 절대 확인하지 않습니다.

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-speaking-rate-1.svg)

말하는 시간이 2초 이상인 응답에 점수를 매깁니다. 말하는 시간은 클립이 침묵보다 큰(약 −41dBFS) 첫 순간부터 마지막 순간까지에서 그 안에 있는 200ms 이상의 멈춤을 뺀 시간입니다. 그래서 무언가를 찾아보려고 멈춘 에이전트를 느리게 말하는 것으로 세지 않습니다.

턴별 오디오를 사용하면, 한 글자씩 읽는 이름이나 코드는 의도적으로 느리므로 `content`에서 철자를 불러 주는 응답도 건너뜁니다. 다음과 같은 경우입니다.

- "B, Y, R"이나 "4 7 2"처럼 글자나 숫자가 하나씩 연달아 세 개 있는 경우,
- "B as in Boy"처럼 단어로 글자를 알려 주는 경우, 또는
- "SH5216742"처럼 숫자가 들어 있는 6자 이상의 코드가 있는 경우.

[전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)가 있고 턴별 오디오가 없으면 턴의 텍스트를 들린 응답과 대응시킬 수 없으므로 이 검사는 꺼집니다.

### 속도 기준

음절은 텍스트가 아니라 오디오에서 셉니다. 응답의 음량이 올라가 양쪽의 골보다 3dB 이상 높이 솟은 각 부분이 음절 하나입니다(de Jong & Wempe, 2009). 속도는 음절 수를 말하는 시간으로 나눈 값입니다.

| 검사 | 규칙 |
| --- | --- |
| 너무 빠름 | `max_syllables_per_second`(기본값 10) 초과 |
| 너무 느림 | `min_syllables_per_second`(기본값 3.5) 미만 |

말하는 시간이 충분한 에이전트 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    실제 통화에서 가운데 90%의 에이전트 응답은 초당 5.1~7.7음절로 말합니다. 기본값은 가장 느리거나 가장 빠른 1,000개 중 1개의 응답보다도 바깥에 있으므로, 발신자가 분명히 알아차릴 속도만 표시됩니다. 속도는 응답 전체의 평균이므로, 그 외에는 정상적인 응답 안에서 서두른 구절은 놓칠 수 있습니다.

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 음절 수만으로는 보통 말과 구분할 수 없으므로 지표가 각 한도에서 초당 1.5음절 이내인 응답(기본적으로 5 미만 또는 8.5 초과)도 표시합니다. 그런 다음 표시된 각 응답을 세기 전에 다시 확인합니다. 오디오 결정 모델은 해당 턴 자체의 클립에서, 또는 오디오가 있는 턴이 없으면 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)에서 잘라 낸 응답에서 **에이전트의** 응답 전체를 듣고 다음 질문을 받습니다.

- 너무 느림: "화자가 부자연스럽게 느리게 말하는가?"
- 너무 빠름: "화자가 부자연스럽게 빠르게 말하는가?"

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 응답이 기각되고 점수에 불리하게 반영되지 않습니다.

모델에 연결할 수 없으면, 더 넓은 구간에서만 표시된 응답은 세지 않고 한도를 벗어난 응답은 여전히 셉니다.

### 예제 통화

에이전트 응답이 여섯 개 있는 통화입니다. 하나는 예약 번호의 철자를 불러 주고 하나는 너무 짧습니다. 각 행은 에이전트 응답 하나와 그 속도입니다.

![](../../../deepeval/media/voice/metrics-speaking-rate-2.svg)

| 에이전트 턴 | 텍스트 | 속도 | 표시 여부 |
| --- | --- | --- | --- |
| 1 | "Sure, I can look that order up for you right now." | 초당 6.1음절 | 아니요 |
| 3 | "Your order shipped on Monday and should arrive by Thursday, so keep an eye out." | 초당 12.1음절 | **예** (`too_fast`) |
| 5 | "That is B, Y, R, for your booking reference." | | 건너뜀, 철자를 불러 줌 |
| 7 | "Is there anything else I can help you with?" | 초당 2.6음절 | **예** (`too_slow`) |
| 9 | "Okay." | 말이 2초 미만 | 건너뜀 |
| 11 | "Thanks for calling, and have a great day." | 초당 5.1음절 | 아니요 |
| **응답 4개** | | | **2개 표시됨 → 2/4 = 0.5** |

## 자주 묻는 질문

??? question "분당 단어 수가 아니라 음절을 사용하는 이유는 무엇인가요?"
    음절은 음성 인식기나 응답의 텍스트 없이 오디오만으로 셀 수 있으므로, 지표가 계속 무료이고 결정적이며 전체 통화 오디오에서도 작동합니다. 텍스트는 철자를 불러 주는 응답을 건너뛰는 데만 읽습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 표시된 응답을 오디오 결정 모델도 확인하며, 표시된 응답마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
