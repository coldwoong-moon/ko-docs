<!-- 원문: https://deepeval.com/docs/metrics-echo | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에코

`Voice` `Multi-turn` `Chatbot` `Referenceless`

에코 지표는 발신자의 스피커가 커서 마이크가 에이전트의 소리를 다시 잡을 때처럼 **에이전트 자신의 목소리가 통화의 발신자 쪽을 통해 되돌아오는지** 확인합니다. 에이전트의 말 중 되돌아 들리지 않은 부분의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `echo` (deepeval.com)](https://deepeval.com/docs/metrics-echo)

## 필수 인수

`EchoMetric`을 사용하려면 테스트 케이스에 `audio`가 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다. 이는 발신자와 에이전트가 별도의 채널에 있는 전체 통화의 스테레오 녹음입니다.

에코는 발신자 자신의 채널에서만 들리므로 이 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)가 필요합니다. 이것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats). 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시됩니다. 에이전트가 왼쪽에 있으면 테스트 케이스에 `agent_channel="left"`를 설정하세요.

## 사용법

`EchoMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)에 전체 통화를 녹음하는 `record_call=True`를 사용해 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import EchoMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user asks the agent to look up an order by its number.",
    expected_outcome="The agent reads back the order status.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
        record_call=True,
    )
)
test_cases = simulator.simulate([golden])

metric = EchoMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

시뮬레이션된 발신자는 에이전트의 목소리를 되돌려 재생하지 않으므로, 시뮬레이션된 통화는 통과할 것으로 예상됩니다. 실제 통화에는 스테레오 녹음을 테스트 케이스의 `audio`로 첨부하세요.

```python
from deepeval.test_case import Audio, ConversationalTestCase, Turn

test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="Can you look up order 4417?"),
        Turn(role="assistant", content="Sure, it's out for delivery today."),
    ],
    # One stereo file with both sides of the call
    audio=Audio(url="call.wav"),
)
metric.measure(test_case)
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `EchoMetric`에만 있는 선택적 매개변수가 **3개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 에이전트의 소리에서 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 구간을 세는 불리언입니다. 따라서 되돌아오는 차임이나 대기음은 에코가 아닙니다. 기본값은 `True`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 에코가 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `EchoMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

되돌아온 에이전트의 각 말 구간은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 3,
    "turns_with_events": 1,
    "events": [
        {
            "type": "echo",
            "duration_seconds": 2.76,
            "start_time": 10.45,
            "mark": "whole_reply",
            "timing_source": "call_recording",
            "description": "Agent's voice echoed back from the caller's side",
            "reply_start": 10.0,
            "delay_seconds": 0.45,
            "level_db": -14.0,
        }
    ],
    "skipped": [],
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `reply_start` | 에코가 된 에이전트의 말이 시작된 때이며, 통화 시작부터의 초 |
| `start_time` | 발신자 쪽에서 사본이 들리는 위치. `reply_start`에 `delay_seconds`를 더한 값 |
| `duration_seconds` | 에이전트의 그 말 구간이 지속된 시간 |
| `delay_seconds` | 에이전트의 목소리가 얼마나 뒤에 발신자 쪽에서 되돌아왔는지 |
| `level_db` | 에이전트와 비교한 사본의 크기. 0이면 똑같이 큽니다. 17dB 넘게 작은 사본은 세지 않습니다 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 센 에이전트 말 구간의 수이고, `turns_with_events`는 그중 되돌아온 구간의 수입니다. 점수는 되돌아오지 않은 구간의 비율입니다.

## 계산 방법

`EchoMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Echo} = \frac{\text{Number of Agent Sound Stretches Not Heard Back}}{\text{Total Number of Agent Sound Stretches of 1 Second or More}}$$

### 에이전트 소리 세기

![](../../../deepeval/media/voice/metrics-echo-1.svg)

이 지표는 각 응답이 아니라 전체 통화 오디오에서 에이전트 소리의 각 구간을 확인합니다. 0.3초 미만의 공백은 구간을 나누지 않으므로, 더 긴 멈춤이 있는 응답은 여러 구간이 될 수 있습니다. 1초 이상인 구간만 셉니다. 더 짧은 구간은 안정적으로 일치시키기에 너무 적기 때문입니다.

### 에코 기준

각 구간에 대해 지표는 최대 1.75초 뒤까지 발신자의 채널에서 같은 소리를 찾습니다. 두 신호의 타이밍만 비교하므로 전화 회선이나 방이 소리를 어떻게 바꾸는지는 중요하지 않습니다.

![](../../../deepeval/media/voice/metrics-echo-2.svg)

다음이 모두 성립하면 구간이 되돌아온 것입니다.

| 검사 | 규칙 |
| --- | --- |
| 지연 | 사본이 에이전트보다 0.15~1.75초 뒤에 도착합니다. 발신자의 스피커에서 나와 마이크로 들어가는 왕복 시간입니다 |
| 두드러짐 | 일치가 일반적인 일치보다 12배 이상 강하므로, 우연히 맞아떨어진 소음은 세지 않습니다. 2초 미만의 구간은 짧은 일치가 더 노이즈가 많으므로 30배가 필요합니다 |
| 충분히 큼 | 사본이 음성 대역에서 에이전트보다 17dB 넘게 작지 않습니다 |
| 회선이 충분히 큼 | 사본이 들리는 발신자의 회선이 에이전트보다 8dB 넘게 조용하지 않습니다 |
| 말에 가려지지 않음 | 발신자의 회선이 사본보다 9dB 넘게 크지 않습니다. 그보다 크면 발신자가 말하고 있다는 뜻이므로, 일치가 우연이거나 발신자의 목소리에 묻힌 것입니다 |
| 음성 | `use_speech_detection`을 사용하면 에이전트 구간의 절반 이상이 음성이므로, 되돌아오는 차임이나 대기음은 세지 않습니다 |

이 한도는 사람 검토자가 레이블링한 실제 전화 통화에서 나온 것으로, 새어 나온 소리는 에이전트보다 0.25~1.7초 뒤에 되돌아왔습니다. 검토자들은 에이전트보다 약 16dB 작은 사본까지 들었으며, 8dB 넘게 조용한 발신자 회선의 사본은 "거의 들리지 않는다"고 했습니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 각 에코를 세기 전에 다시 확인합니다. 오디오 결정 모델은 사본이 들린 곳에서 **발신자** 쪽 통화를 구간 전체와 최소 5초만큼 듣고 다음 질문을 받습니다.

> 이 발신자의 회선에서 AI 에이전트 자신의 목소리가 되돌아 울리는 것이 들리는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 에코가 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

한 응답 동안 에이전트의 목소리가 발신자의 스피커를 통해 되돌아 새는 통화입니다.

![](../../../deepeval/media/voice/metrics-echo-3.svg)

| 에이전트 소리 | 발신자 쪽에서 들리는 것 | 에코 여부 |
| --- | --- | --- |
| 2.5~5.3초 | 없음 | 아니요 |
| 8.0~8.8초 | 1초 미만이라 세지 않음 | – |
| 10.0~12.8초 | 에이전트보다 7dB 조용한 발신자 회선에서, 0.45초 뒤에 14dB 더 작은 에이전트 말의 사본 | **예** |
| 14.0~16.3초 | 없음 | 아니요 |
| **구간 3개** | | **에코 1개 → 2/3 = 0.67** |

## 자주 묻는 질문

??? question "이것은 에이전트의 잘못인가요?"
    직접적으로는 아닙니다. 소리는 발신자의 스피커와 마이크에서 새지만 그래도 통화에 해를 끼칩니다. 발신자는 지연된 에이전트의 사본을 듣고, 에이전트 자체의 음성 감지는 자기 자신의 소리를 듣고 멈추거나 자신의 말에 응답할 수 있습니다.

??? question "발신자가 에이전트의 말 위로 말하면 에코로 보고되나요?"
    드뭅니다. 발신자 쪽의 소리는 0.15~1.75초의 일정한 지연으로 에이전트의 소리를 반복하고 분명하게 두드러질 때만 셉니다. 발신자 자신의 목소리나 소음은 무작위 지연으로 맞아떨어지므로 무시됩니다. 발신자의 회선이 사본보다 9dB 넘게 크면 발신자가 말하고 있는 것이므로, 그 구간도 에코로 세지 않습니다.

??? question "오디오 루프와는 어떻게 다른가요?"
    [AudioLoopMetric](metrics-audio-loop.md)은 에이전트 자신의 스트림에서 같은 오디오 조각이 다시 재생되는 것을 잡아냅니다. 에코는 발신자 쪽에 도착하는 에이전트의 목소리를 찾습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 전체 통화 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 에코를 오디오 결정 모델도 확인하며, 에코마다 유료 요청이 하나씩 발생합니다.
