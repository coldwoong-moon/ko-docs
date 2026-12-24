<!-- 원문: https://deepeval.com/docs/metrics-background-noise | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 배경 소음

`Voice` `Multi-turn` `Chatbot` `Referenceless`

배경 소음 지표는 음성 에이전트의 말 **뒤에 쉭쉭거리는 소리, 웅웅거리는 소리 또는 실내 소음이 계속 깔려 있는지** 확인합니다. 에이전트의 말이 얼마나 큰지를 그 아래의 소음과 비교하고, 말이 소음보다 충분히 두드러지는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `background-noise` (deepeval.com)](https://deepeval.com/docs/metrics-background-noise)

## 필수 인수

`BackgroundNoiseMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`BackgroundNoiseMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import BackgroundNoiseMetric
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

metric = BackgroundNoiseMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `BackgroundNoiseMetric`에만 있는 선택적 매개변수가 **3개** 있습니다.

- [선택 사항] `min_snr_db`: 응답이 소음이 심한 것으로 집계되지 않으려면 갖춰야 하는 최소 신호 대 잡음비(SNR, 말이 소음보다 얼마나 위에 있는지)를 dB로 나타내는 정수입니다. `0` 이상이어야 합니다. 기본값은 `18`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 소음이 심한 응답이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `BackgroundNoiseMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

소음이 심한 각 응답은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 3,
    "turns_with_events": 1,
    "events": [
        {
            "type": "background_noise",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Background noise was high (SNR 13 dB)",
            "estimated_snr_db": 13.3,
            "offset_seconds": 0.0,
            "duration_seconds": 3.0,
            "start_time": 8.5,
            "mark": "whole_reply",
        }
    ],
    "skipped": [
        {
            "turn": 5,
            "error": "Reply is under 2 seconds, too short to measure its noise.",
        }
    ],
}
```

| 필드 | 의미 |
| --- | --- |
| `estimated_snr_db` | 응답의 말이 배경 소음보다 얼마나 위에 있는지 나타내는 dB 값 |

각 이벤트는 응답 전체를 나타내므로 `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. 너무 짧거나, 무음이거나, 디코딩할 수 없는 응답은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 소음이 심했던 응답의 수입니다. 점수는 소음이 심하지 않았던 응답의 비율입니다.

## 계산 방법

`BackgroundNoiseMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Background Noise} = \frac{\text{Number of Agent Replies Without Background Noise}}{\text{Total Number of Agent Replies}}$$

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-background-noise-1.svg)

응답이 다음과 같으면 건너뜁니다.

- 길이가 2초 미만인 경우. 소음은 단어 사이의 멈춤에서 측정하는데 짧은 응답에는 멈춤이 거의 없기 때문입니다. 또는
- 들리는 소리가 전혀 없는 경우. 이는 대신 [무음 응답](metrics-silent-reply.md)이 보고합니다.

### 소음 기준

말은 멈춤에 있는 소음보다 훨씬 위에 있어야 합니다. 소음이 심한 응답은 단어 사이의 바닥이 높아져 있습니다.

![](../../../deepeval/media/voice/metrics-background-noise-2.svg)

각 응답을 20ms 프레임으로 자르고 다음과 같이 측정합니다.

| 검사 | 규칙 |
| --- | --- |
| 말 레벨 | 말하는 음량(약 −41dBFS 이상)인 프레임의 90번째 백분위수 |
| 소음 레벨 | 디지털 무음을 제외한 모든 프레임의 10번째 백분위수 |
| 소음이 심함 | 말 레벨이 소음 레벨보다 `min_snr_db`(18dB)만큼 높지 않음 |

충분히 긴 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    기본값 18dB는 명료도 지침이 명확한 말의 최솟값으로 보는 말 대 소음비 +15dB보다 3dB 높습니다. 깨끗한 전화 회선은 19dB 이상이며, 깨끗한 합성 음성은 보통 40dB를 넘게 측정됩니다.

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 소음이 심한 각 응답을 세기 전에 다시 확인합니다. 오디오 결정 모델은 해당 턴 자체의 클립에서, 또는 오디오가 있는 턴이 없으면 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)에서 잘라 낸 응답에서 **에이전트의** 응답 전체를 듣고 다음 질문을 받습니다.

> 화자 뒤에 거슬리는 배경 소음이 있는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 응답이 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

에이전트 응답 하나에는 큰 쉭쉭거리는 소리가 깔려 있고, 하나는 측정하기에 너무 짧은 통화입니다.

![](../../../deepeval/media/voice/metrics-background-noise-3.svg)

| 에이전트 턴 | 신호 대 잡음 | 소음이 심한지 여부 |
| --- | --- | --- |
| 1 | 45.7dB | 아니요 |
| 3 | 13.3dB | **예** |
| 5 | 2초 미만 | 건너뜀 |
| 7 | 45.7dB | 아니요 |
| **응답 3개** | | **소음이 심한 응답 1개 → 2/3 = 0.67** |

## 자주 묻는 질문

??? question "음성 명료도와는 어떻게 다른가요?"
    [SpeechIntelligibilityMetric](metrics-speech-intelligibility.md)은 이 지표를 음량, 클리핑, 끊김과 함께 실행하고 그중 어느 것도 표시하지 않은 응답의 비율로 점수를 매깁니다. 이 지표는 소음만 보고하므로 통화가 좋지 않게 들린 이유가 소음인지 확인할 수 있습니다.

??? question "min_snr_db는 얼마로 설정해야 하나요?"
    대부분의 에이전트에는 기본값 18dB를 유지하세요. 에이전트가 스튜디오처럼 깨끗하게 들려야 한다면 25 또는 30dB로 높이세요. 붐비는 콜센터처럼 에이전트가 의도적으로 주변 소리를 재생한다면 낮추세요.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 소음이 심한 응답을 오디오 결정 모델도 확인하며, 소음이 심한 응답마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
