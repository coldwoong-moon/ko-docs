<!-- 원문: https://deepeval.com/docs/metrics-held-tone | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지속음

`Voice` `Multi-turn` `Chatbot` `Referenceless`

지속음 지표는 음성 에이전트의 오디오에 일정한 삐 소리나 한 음높이에서 얼어붙은 소리처럼 **멈춰 버린 음이나 웅웅거리는 소리** 가 있는지 확인합니다. 지속음이 없는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `held-tone` (deepeval.com)](https://deepeval.com/docs/metrics-held-tone)

## 필수 인수

`HeldToneMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

[턴별 오디오](metrics-voice-introduction.md#per-turn-audio)를 사용하면 각 클립의 `Audio.start_time`은 선택 사항이며, 이벤트를 통화 시계에 배치하는 데만 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`HeldToneMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import HeldToneMetric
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

metric = HeldToneMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

`HeldToneMetric`에는 고유한 선택적 매개변수가 없습니다. [공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics)만 받습니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `HeldToneMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

각 지속음은 `score_breakdown`에 별도의 이벤트로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "held_tone",
            "turn": 5,
            "role": "assistant",
            "offset_seconds": 1.48,
            "duration_seconds": 1.52,
            "start_time": 14.98,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "A tone was held for 1.5s",
            "position": "middle",
            "pitch_hz": 388.0,
            "periodicity": 0.993,
            "level_dbfs": -18.0,
            "jitter": 0.0,
            "glide": 0.0,
            "hold_ratio": 7.6,
            "pitch_ratio": 1.7,
        }
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `pitch_hz` | 음의 음높이 |
| `periodicity` | 소리가 얼마나 규칙적인지 0에서 1까지. 순음은 1에 가깝습니다 |
| `level_dbfs` | 음의 크기 |
| `jitter` | 한 40ms 프레임에서 다음 프레임까지 음높이가 흔들리는 정도이며, 음높이에 대한 비율 |
| `glide` | 음의 시작부터 끝까지 음높이가 이동하는 정도이며, 음높이에 대한 비율 |
| `hold_ratio` | 음이 에이전트가 일반적으로 끄는 소리보다 몇 배 긴지 |
| `pitch_ratio` | 음이 에이전트의 평소 음높이보다 몇 배 높은지 |
| `position` | 음이 클립의 시작, 중간, 끝 중 어디에 가까운지 |

디코딩할 수 없는 클립은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 지속음이 있었던 응답의 수입니다. 점수는 지속음이 없었던 응답의 비율입니다.

## 계산 방법

`HeldToneMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Held Tone} = \frac{\text{Number of Agent Replies Without a Held Tone}}{\text{Total Number of Agent Replies}}$$

### 지속음 기준

모음을 끄는 목소리는 음높이가 흔들리고 이동합니다. 멈춰 버린 음은 그렇지 않습니다.

![](../../../deepeval/media/voice/metrics-held-tone-1.svg)

다음과 같이 일정한 음높이 하나를 유지하는 구간은 지속음입니다.

| 검사 | 규칙 |
| --- | --- |
| 길이 | 0.8초 이상 |
| 음높이 | 60~1000Hz |
| 규칙적 | 주기성 0.85 이상 |
| 흔들림 없음 | 지터가 음높이의 0.2% 이하 |
| 이동 없음 | 글라이드가 음높이의 1% 이하 |

그리고 다음 중 하나 이상의 방식으로 에이전트 자신의 목소리와 구별되어야 합니다.

| 검사 | 규칙 |
| --- | --- |
| 너무 오래 끎 | 에이전트가 일반적으로 끄는 소리의 3배 이상 |
| 너무 높음 | 에이전트의 평소 음높이의 1.3배 이상 |
| 절대적으로 긺 | 2.5초 이상 |

에이전트가 일반적으로 끄는 소리와 평소 음높이는 통화에 있는 에이전트의 모든 클립에서 구하므로, 느리게 말하는 화자는 자신만의 기준을 갖게 됩니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 예제 통화

에이전트가 한 응답에서는 모음을 끌고 다른 응답에서는 일정한 삐 소리를 재생하는 통화입니다.

![](../../../deepeval/media/voice/metrics-held-tone-2.svg)

| 에이전트 턴 | 상황 | 지속음 여부 |
| --- | --- | --- |
| 1 | 보통 말 | 아니요 |
| 3 | 음높이가 아래로 이동하는 1초짜리 모음 | 아니요 |
| 5 | 에이전트의 목소리보다 훨씬 높은 388Hz의 1.5초짜리 삐 소리 | **예** |
| 7 | 보통 말 | 아니요 |
| **응답 4개** | | **지속음 1개 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "느리거나 노래하는 듯한 목소리도 표시되나요?"
    그럴 가능성은 낮습니다. 음은 흔들림이나 이동이 거의 없이 음높이 하나를 유지해야 하며, 이 에이전트가 통화 전반에서 보통 소리를 얼마나 길고 높게 끄는지와 비교합니다.

??? question "제 귀에 들리는 음이 표시되지 않았습니다. 왜 그런가요?"
    너무 짧거나, 목소리처럼 흔들리거나 미끄러지거나, 에이전트 자신의 음높이와 가까울 수 있습니다. 음이 턴의 클립 안에 있는지도 확인하세요. TTS가 마지막 단어 뒤에 재생하는 소리는 클립의 끝을 넘어갈 수 있습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
