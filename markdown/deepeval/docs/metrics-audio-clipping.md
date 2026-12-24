<!-- 원문: https://deepeval.com/docs/metrics-audio-clipping | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오 클리핑

`Voice` `Multi-turn` `Chatbot` `Referenceless`

오디오 클리핑 지표는 음성 에이전트의 오디오가 **너무 커서 왜곡되어** 큰 음절에서 목소리가 지직거리고 거칠어지는지 확인합니다. 클리핑이 없는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `audio-clipping` (deepeval.com)](https://deepeval.com/docs/metrics-audio-clipping)

## 필수 인수

`AudioClippingMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

[턴별 오디오](metrics-voice-introduction.md#per-turn-audio)를 사용하면 각 클립의 `Audio.start_time`은 선택 사항이며, 이벤트를 통화 시계에 배치하는 데만 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`AudioClippingMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AudioClippingMetric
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

metric = AudioClippingMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

`AudioClippingMetric`에는 고유한 선택적 매개변수가 없습니다. [공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics)만 받습니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AudioClippingMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

클리핑된 각 응답은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "clipping",
            "turn": 5,
            "role": "assistant",
            "offset_seconds": 0.048,
            "duration_seconds": 1.657,
            "start_time": 12.548,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio was clipped",
            "position": "start",
            "fraction": 0.0836,
        }
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `offset_seconds` | 클리핑된 첫 샘플의 위치이며, 클립 시작부터의 초 |
| `duration_seconds` | 클리핑된 첫 샘플부터 마지막 샘플까지의 길이 |
| `fraction` | 클립의 샘플 중 클리핑된 샘플의 비율 |
| `position` | 클리핑된 구간이 클립의 시작, 중간, 끝 중 어디에서 시작되는지 |

디코딩할 수 없는 클립은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 클리핑된 응답의 수입니다. 점수는 클리핑되지 않은 응답의 비율입니다.

## 계산 방법

`AudioClippingMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Audio Clipping} = \frac{\text{Number of Agent Replies Without Clipping}}{\text{Total Number of Agent Replies}}$$

### 클리핑 기준

너무 큰 오디오는 16비트 샘플이 담을 수 있는 최댓값인 풀 스케일(full scale)에 부딪혀 그곳에서 납작해집니다.

![](../../../deepeval/media/voice/metrics-audio-clipping-1.svg)

다음과 같으면 응답이 클리핑된 것입니다.

| 검사 | 규칙 |
| --- | --- |
| 클리핑된 샘플 | 0에서 양쪽 어느 방향으로든 32,000 이상이며, 최댓값 32,767에 가깝습니다 |
| 클립에서의 비율 | 샘플의 0.1%를 초과해 클리핑되었습니다 |

검토자들은 응답 샘플의 0.1%만 풀 스케일 근처에 있어도 클리핑을 들었으므로 가벼운 클리핑도 세지만, 큰 음절 하나에서 클리핑된 몇 개의 샘플은 세지 않습니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 예제 통화

네 에이전트 응답 중 하나가 최대 음량을 훨씬 넘게 밀어 올려진 통화입니다.

![](../../../deepeval/media/voice/metrics-audio-clipping-2.svg)

| 에이전트 턴 | 상황 | 클리핑 여부 |
| --- | --- | --- |
| 1 | 보통 음량 | 아니요 |
| 3 | 세 배 더 크지만 모든 샘플이 32,000 미만 | 아니요 |
| 5 | 샘플의 8.4%가 풀 스케일이거나 그 근처 | **예** |
| 7 | 보통 음량 | 아니요 |
| **응답 4개** | | **클리핑 1개 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "오디오 결함 및 오디오 무결성과는 어떻게 다른가요?"
    [AudioGlitchMetric](metrics-audio-glitch.md)과 [AudioIntegrityMetric](metrics-audio-integrity.md)은 모두 이 지표를 한 부분으로 실행합니다. 이 지표는 클리핑만 보고합니다.

??? question "소리가 큰 에이전트는 클리핑된 에이전트와 같은가요?"
    아니요. 소리가 커도 풀 스케일 아래에 머무르는 에이전트는 클리핑된 것이 아닙니다. 음량을 확인하려면 [LoudnessMetric](metrics-loudness.md)을 사용하세요.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
