<!-- 원문: https://deepeval.com/docs/metrics-audio-dropout | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오 끊김

`Voice` `Multi-turn` `Chatbot` `Referenceless`

오디오 끊김 지표는 "예약이 확… 되었습니다"처럼 몇 분의 1초가 사라지면서 음성 에이전트의 오디오가 **말하는 도중에 끊기는지** 확인합니다. 끊김이 없는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `audio-dropout` (deepeval.com)](https://deepeval.com/docs/metrics-audio-dropout)

## 필수 인수

`AudioDropoutMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

[턴별 오디오](metrics-voice-introduction.md#per-turn-audio)를 사용하면 각 클립의 `Audio.start_time`은 선택 사항이며, 이벤트를 통화 시계에 배치하는 데만 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`AudioDropoutMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AudioDropoutMetric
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

metric = AudioDropoutMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AudioDropoutMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 끊김이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AudioDropoutMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

각 끊김은 `score_breakdown`에 별도의 이벤트로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "audio_dropout",
            "turn": 5,
            "offset_seconds": 1.1,
            "duration_seconds": 0.24,
            "start_time": 13.75,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio dropped out for 240 ms",
        }
    ],
    "skipped": [],
}
```

끊김 이벤트에는 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)만 있습니다. `offset_seconds`와 `duration_seconds`는 턴의 클립 안에서 공백이 차지하는 구간을 나타냅니다. 디코딩할 수 없는 클립은 `skipped` 아래에 나열됩니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 끊김이 있었던 응답의 수입니다. 끊김이 여러 번 있는 응답은 한 번만 셉니다. 점수는 끊김이 없었던 응답의 비율입니다.

## 계산 방법

`AudioDropoutMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Audio Dropout} = \frac{\text{Number of Agent Replies Without a Dropout}}{\text{Total Number of Agent Replies}}$$

### 끊김 기준

끊김은 말하는 도중에 소리가 사라지는 짧은 공백입니다. 단어 사이의 멈춤에는 실내의 배경 소음이 남아 있거나 소리가 서서히 줄었다가 커집니다. 끊김은 그렇지 않습니다.

![](../../../deepeval/media/voice/metrics-audio-dropout-1.svg)

끊김은 다음 검사를 모두 통과하는, 0에 가까운 공백입니다.

| 검사 | 규칙 |
| --- | --- |
| 길이 | 150~480ms이며, 끊긴 스트림의 0.5초 바로 아래입니다. 청취자는 단어 중간의 더 짧은 공백은 알아차리지 못하거나 신경 쓰지 않았습니다 |
| 위치 | 양쪽에 소리가 있으며, 클립의 시작이나 끝이 아닙니다 |
| 날카로운 가장자리 | 각 가장자리의 5ms가 그 옆 60ms 레벨의 25% 이상입니다 |

클립의 멈춤에 배경 소음이 있으면, 공백은 클립의 일반적인 멈춤 소음의 10% 이하로도 떨어져야 합니다. 깨끗한 TTS처럼 멈춤이 거의 무음이면 위의 검사로 충분합니다.

"p", "t", "k" 앞의 짧은 침묵과 "s"의 쉭 소리도 멈춤 소음 아래로 내려가지만, 서서히 줄었다가 커지므로 날카로운 가장자리 검사를 통과하지 못합니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 각 끊김을 세기 전에 다시 확인합니다. 오디오 결정 모델은 그 주변에서 **에이전트** 쪽 통화를 약 5초 듣고 다음 질문을 받습니다.

> 화자의 오디오가 단어 중간에 갑자기 끊기거나 조용해졌다가 다시 돌아오는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 끊김이 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

네 응답 중 하나에서 에이전트의 오디오가 끊기는 통화입니다.

![](../../../deepeval/media/voice/metrics-audio-dropout-2.svg)

| 에이전트 턴 | 상황 | 끊김 여부 |
| --- | --- | --- |
| 1 | 안정적인 말 | 아니요 |
| 3 | 실내 소음이 남아 있는 150ms 멈춤 | 아니요 |
| 5 | 클립의 1.1초 지점에서 소리 240ms가 사라짐 | **예** |
| 7 | 안정적인 말 | 아니요 |
| **응답 4개** | | **끊김 1개 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "오디오 무결성과는 어떻게 다른가요?"
    [AudioIntegrityMetric](metrics-audio-integrity.md)은 이 지표를 한 부분으로 실행하는 복합 지표입니다. 이 지표는 끊김만 보고하므로 끊김을 따로 추적할 수 있습니다.

??? question "끊긴 스트림과는 어떻게 다른가요?"
    끊김은 150~480ms의 공백입니다. [DeadStreamMetric](metrics-dead-stream.md)은 0.5초 이상 이어지는 완전한 디지털 무음 구간을 보고합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 끊김을 오디오 결정 모델도 확인하며, 끊김마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
