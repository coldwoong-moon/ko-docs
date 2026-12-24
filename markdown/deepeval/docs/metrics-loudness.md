<!-- 원문: https://deepeval.com/docs/metrics-loudness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음량

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음량 지표는 발신자가 볼륨을 높여야 할 만큼 작게 말하는 경우처럼 음성 에이전트가 **너무 작거나 너무 크게 말하는지** 확인합니다. 말 레벨이 허용 범위 안에 있는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `loudness` (deepeval.com)](https://deepeval.com/docs/metrics-loudness)

## 필수 인수

`LoudnessMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`LoudnessMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import LoudnessMetric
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

metric = LoudnessMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `LoudnessMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `min_dbfs`: 응답이 가질 수 있는 가장 작은 말 레벨을 dBFS(풀 스케일 기준 데시벨이며, 0이 디지털 샘플이 가질 수 있는 가장 큰 값)로 나타내는 정수입니다. `max_dbfs`보다 낮아야 합니다. 기본값은 `-32`입니다.
- [선택 사항] `max_dbfs`: 응답이 가질 수 있는 가장 큰 말 레벨을 dBFS로 나타내는 정수입니다. `0` 이하여야 합니다. 기본값은 `-10`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `LoudnessMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

너무 작거나 너무 컸던 각 응답은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 2,
    "events": [
        {
            "type": "too_quiet",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Reply was too quiet (-36 dBFS)",
            "speech_dbfs": -35.7,
            "offset_seconds": 0.0,
            "duration_seconds": 3.0,
            "start_time": 8.5,
            "mark": "whole_reply",
        },
        {
            "type": "too_loud",
            "turn": 7,
            "timing_source": "turn_timestamps",
            "description": "Reply was too loud (-4 dBFS)",
            "speech_dbfs": -4.2,
            "offset_seconds": 0.0,
            "duration_seconds": 3.0,
            "start_time": 20.5,
            "mark": "whole_reply",
        },
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | 너무 작음 또는 너무 큼 |
| `speech_dbfs` | 응답의 말 레벨이며, 단위는 dBFS |

각 이벤트는 응답 전체를 나타내므로 `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. 무음 응답을 포함해 말이 1초 미만인 응답과 디코딩할 수 없는 응답은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 범위를 벗어난 응답의 수입니다. 점수는 범위를 벗어나지 않은 응답의 비율입니다.

## 계산 방법

`LoudnessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Loudness} = \frac{\text{Number of Agent Replies Within the Loudness Range}}{\text{Total Number of Agent Replies}}$$

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-loudness-1.svg)

침묵보다 큰(약 −41dBFS) 첫 20ms 프레임부터 마지막 프레임까지 말이 1초 이상 이어지면 응답에 점수를 매깁니다. "음흠" 한마디 같은 더 짧은 응답은 너무 짧아서 레벨에 큰 의미가 없습니다. 들리는 소리가 전혀 없는 응답은 [무음 응답](metrics-silent-reply.md)에 맡깁니다.

### 음량 기준

![](../../../deepeval/media/voice/metrics-loudness-2.svg)

각 응답을 20ms 프레임으로 자릅니다. 말 레벨은 말하는 음량(약 −41dBFS 이상)인 프레임의 90번째 백분위수이므로, 멈춤 때문에 응답이 작아 보이지 않습니다.

| 검사 | 규칙 |
| --- | --- |
| 너무 작음 | 말 레벨이 `min_dbfs`(−32dBFS)보다 낮음 |
| 너무 큼 | 말 레벨이 `max_dbfs`(−10dBFS)보다 높음 |

디코딩할 수 있는 말이 1초 이상인 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    전화 테스트 음성은 이 척도에서 약 −22dBFS입니다(ITU-T P.56). −32dBFS는 그보다 10dB 낮아 약 절반 크기로 들리고, −10dBFS는 12dB 높으며 가장 큰 음절이 클리핑되기까지 10dB가 남습니다.

### 예제 통화

에이전트 응답 하나는 훨씬 너무 작고 하나는 훨씬 너무 큰 통화입니다.

![](../../../deepeval/media/voice/metrics-loudness-3.svg)

| 에이전트 턴 | 말 레벨 | 범위를 벗어났는지 여부 |
| --- | --- | --- |
| 1 | −19.2dBFS | 아니요 |
| 3 | −35.7dBFS | **예** (너무 작음) |
| 5 | −19.2dBFS | 아니요 |
| 7 | −4.2dBFS | **예** (너무 큼) |
| **응답 4개** | | **2개가 범위를 벗어남 → 2/4 = 0.5** |

## 자주 묻는 질문

??? question "음성 명료도와는 어떻게 다른가요?"
    [SpeechIntelligibilityMetric](metrics-speech-intelligibility.md)은 이 지표를 배경 소음, 클리핑, 끊김과 함께 실행하고 그중 어느 것도 표시하지 않은 응답의 비율로 점수를 매깁니다. 이 지표는 말이 너무 작았는지 너무 컸는지를 포함해 음량만 보고합니다.

??? question "크고 왜곡된 응답은 여기와 오디오 클리핑에서 모두 세나요?"
    네. 레벨과 왜곡은 별개의 문제이므로, 응답은 이 지표와 [AudioClippingMetric](metrics-audio-clipping.md)에서 모두 실패할 수 있습니다.

??? question "한도는 언제 바꿔야 하나요?"
    에이전트의 오디오가 알려진 레벨로 정규화되어 있다면, 목표에서 벗어난 더 작은 차이를 잡아낼 수 있도록 `min_dbfs=-28, max_dbfs=-16`처럼 그 주변으로 범위를 좁히세요.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
