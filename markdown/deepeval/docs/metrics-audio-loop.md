<!-- 원문: https://deepeval.com/docs/metrics-audio-loop | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오 루프

`Voice` `Multi-turn` `Chatbot` `Referenceless`

오디오 루프 지표는 "주문하신, 주문하신, 주문하신"처럼 음성 에이전트의 오디오가 같은 조각을 **반복하며 멈춰 버리는지** 확인합니다. 루프가 없는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `audio-loop` (deepeval.com)](https://deepeval.com/docs/metrics-audio-loop)

## 필수 인수

`AudioLoopMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

[턴별 오디오](metrics-voice-introduction.md#per-turn-audio)를 사용하면 각 클립의 `Audio.start_time`은 선택 사항이며, 이벤트를 통화 시계에 배치하는 데만 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`AudioLoopMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AudioLoopMetric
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

metric = AudioLoopMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

`AudioLoopMetric`에는 고유한 선택적 매개변수가 없습니다. [공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics)만 받습니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AudioLoopMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

각 루프는 `score_breakdown`에 별도의 이벤트로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "audio_loop",
            "turn": 3,
            "offset_seconds": 1.25,
            "duration_seconds": 0.76,
            "start_time": 8.75,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio repeated for 0.8s",
        }
    ],
    "skipped": [],
}
```

루프 이벤트에는 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)만 있습니다. `offset_seconds`는 첫 반복이 시작되는 위치이고, `duration_seconds`는 원본 뒤에 오는 모든 반복의 길이입니다. 디코딩할 수 없는 클립은 `skipped` 아래에 나열됩니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 루프가 있었던 응답의 수입니다. 루프가 여러 번 있는 응답은 한 번만 셉니다. 점수는 루프가 없었던 응답의 비율입니다.

## 계산 방법

`AudioLoopMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Audio Loop} = \frac{\text{Number of Agent Replies Without a Loop}}{\text{Total Number of Agent Replies}}$$

### 루프 기준

루프는 연달아 세 번 이상 재생되는 오디오 조각입니다. 정확한 바이트가 아니라 소리가 얼마나 비슷한지 비교해 일치를 판단하므로, 통화를 거치면서 오디오가 다시 인코딩된 뒤에도 루프를 찾아냅니다.

![](../../../deepeval/media/voice/metrics-audio-loop-1.svg)

| 검사 | 규칙 |
| --- | --- |
| 조각 길이 | 0.2~2초이며, 클립의 3분의 1을 넘지 않습니다 |
| 일치 | 조각의 각 40ms가 조각 하나 뒤의 같은 40ms와 0.9 이상의 상관관계로 일치합니다 |
| 반복 | 일치가 조각 길이의 두 배 이상 이어지므로, 조각이 세 번 재생됩니다 |
| 일정한 소리가 아님 | 조각 안의 레벨이 3dB 이상 달라집니다 |

거의 무음인 순간은 일치를 확인하지도 깨지도 않으므로, 반복되는 구절 안의 멈춤이 루프를 나누지 않습니다. 일정하게 웅웅거리는 소리는 어떤 지연에서도 자기 자신과 일치하므로, 마지막 검사가 이를 [지속음](metrics-held-tone.md)에 맡깁니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 예제 통화

네 에이전트 응답 중 하나가 4분의 1초짜리 음절에서 멈춰 버리는 통화입니다.

![](../../../deepeval/media/voice/metrics-audio-loop-2.svg)

| 에이전트 턴 | 상황 | 루프 여부 |
| --- | --- | --- |
| 1 | 보통 말 | 아니요 |
| 3 | 클립의 1초 지점부터 0.25초 음절이 연달아 네 번 재생됨 | **예** |
| 5 | 보통 말 | 아니요 |
| 7 | 보통 말 | 아니요 |
| **응답 4개** | | **루프 1개 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "자연스러운 말이 루프로 표시될 수 있나요?"
    드뭅니다. 말은 그렇게 오랫동안 그렇게 비슷하게 반복되지 않습니다. 다시 재생된 오디오 버퍼는 다시 인코딩된 뒤에도 그렇게 반복됩니다.

??? question "에코와는 어떻게 다른가요?"
    루프는 에이전트 자신의 스트림이 같은 조각을 다시 재생하는 것입니다. [EchoMetric](metrics-echo.md)은 통화의 발신자 쪽으로 되돌아오는 에이전트의 목소리를 찾습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
