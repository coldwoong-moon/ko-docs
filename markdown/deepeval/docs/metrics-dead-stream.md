<!-- 원문: https://deepeval.com/docs/metrics-dead-stream | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 끊긴 스트림

`Voice` `Multi-turn` `Chatbot` `Referenceless`

끊긴 스트림 지표는 음성 에이전트의 오디오가 응답 도중에 **완전히 끊기는지**, 즉 실내 소음이 있는 멈춤이 아니라 스트림이 완전한 디지털 무음으로 떨어지는지 확인합니다. 끊긴 구간이 없는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `dead-stream` (deepeval.com)](https://deepeval.com/docs/metrics-dead-stream)

## 필수 인수

`DeadStreamMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

[턴별 오디오](metrics-voice-introduction.md#per-turn-audio)를 사용하면 모든 클립에 `Audio.start_time`을 지정하세요. 이것이 없으면 지표는 끊긴 구간 동안 발신자가 말하고 있었는지 알 수 없으며, `stt_model` 확인도 건너뜁니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`DeadStreamMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import DeadStreamMetric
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

metric = DeadStreamMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `DeadStreamMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 끊긴 구간 동안의 배경 소음을 발신자가 말하는 것으로 오인하지 않습니다. 기본값은 `True`입니다.
- [선택 사항] `stt_model`: 각 끊긴 구간 주변의 에이전트 오디오를 전사하는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. 설정하면 끝난 문장 뒤의 끊긴 구간은 세지 않습니다([끊긴 스트림 기준](#dead-stream-criteria) 참고). 전사하는 대상이 스테레오 전체 통화 오디오이므로, 테스트 케이스에 그것이 있을 때만 사용됩니다. 턴별 오디오도 있으면 클립에 `Audio.start_time`도 필요합니다. 기본값은 `None`이며, 이때 해당 확인을 건너뜁니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 끊긴 구간이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `DeadStreamMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

각 끊긴 구간은 `score_breakdown`에 별도의 이벤트로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 1,
    "events": [
        {
            "type": "dead_stream",
            "turn": 5,
            "role": "assistant",
            "offset_seconds": 1.0,
            "duration_seconds": 0.7,
            "start_time": 13.8,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Agent's audio went dead for 0.7s",
            "position": "middle",
            "runs_to_end": False,
        }
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `runs_to_end` | 클립의 끝까지 이어지는 무음은 세지 않으므로 여기서는 항상 `False` |
| `position` | 끊긴 구간이 클립의 시작, 중간, 끝 중 어디에 가까운지 |

디코딩할 수 없는 클립은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 끊긴 응답의 수입니다. 점수는 끊기지 않은 응답의 비율입니다.

## 계산 방법

`DeadStreamMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Dead Stream} = \frac{\text{Number of Agent Replies Without a Dead Stream}}{\text{Total Number of Agent Replies}}$$

### 끊긴 스트림 기준

녹음된 목소리의 멈춤에는 실내 소음이 어느 정도 남아 있습니다. 끊긴 스트림은 정확한 0을 남깁니다.

![](../../../deepeval/media/voice/metrics-dead-stream-1.svg)

끊긴 구간은 모든 샘플이 0에서 2 이내인 20ms 프레임이 이어지는 구간입니다. 에이전트가 말하기 시작한 뒤에 나타나고 다음 검사를 통과하면 셉니다.

| 검사 | 규칙 |
| --- | --- |
| 응답 도중 | 0.5초 이상이며, 클립에서 그 뒤에 소리가 있음 |
| 발신자가 말하고 있지 않음 | 그 구간 동안 발신자가 낸 소리가 0.2초 미만. 발신자가 말하는 동안 조용해지는 에이전트는, 발신자가 "네"라고만 하더라도 듣고 있는 것입니다. 클립에 `Audio.start_time`이 있을 때만 확인 |

클립의 끝까지 이어지는 무음은 여기에서 세지 않습니다. 통화에서 바로 다음이 15초 이내의 에이전트 자신의 클립이면 **스트림 잘림** 이며, 대신 [갑작스러운 잘림](metrics-abrupt-cut-off.md#per-turn-audio)이 보고합니다.

예외는 다음과 같습니다.

- 통화의 모든 클립에 걸친 에이전트의 일반적인 멈춤에서 정확한 0이 20% 이상이면, 그 목소리는 멈춤을 무음으로 기록하는 것이므로 아무것도 보고하지 않습니다.
- `stt_model`을 사용하면, 끊긴 구간 앞에 있는 에이전트의 마지막 단어가 `.`, `?` 또는 `!`로 문장을 끝낼 때 끊긴 구간을 세지 않습니다. 에이전트의 오디오가 끊긴 것이 아니라, 무언가를 찾아보거나 답을 기다리는 등 끝난 문장 뒤에 멈춘 것입니다. 그 단어의 문장 부호를 읽기 위해 지표는 구간 앞에 있는 에이전트의 오디오 약 4초와, 거기부터 구간 뒤 3초까지를 전사합니다. `...` 또는 `…`로 끝나며 흐려지는 말은 여전히 끝나지 않은 것으로 셉니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 각 끊긴 구간을 세기 전에 다시 확인합니다. 오디오 결정 모델은 그 주변에서 **에이전트** 쪽 통화를 약 5초 듣고 다음 질문을 받습니다.

> 화자의 오디오가 마치 전화가 끊긴 것처럼 도중에 완전히 끊기는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 끊긴 구간이 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

에이전트의 스트림이 응답 도중에 한 번 끊기고, 다른 응답의 끝에서 끊겼다가 다시 이어지는 통화입니다.

![](../../../deepeval/media/voice/metrics-dead-stream-2.svg)

| 에이전트 턴 | 상황 | 끊긴 스트림 여부 |
| --- | --- | --- |
| 1 | 보통 말 | 아니요 |
| 3 | 응답 도중 0.3초의 완전한 무음. 최솟값 0.5초 미만 | 아니요 |
| 5 | 응답 도중 0.7초의 완전한 무음 | **예** |
| 7 | 클립 끝에 1.2초의 완전한 무음이 있고, 에이전트가 턴 8에서 다시 이어 감 | 아니요. 클립의 끝까지 이어지므로 갑작스러운 잘림이 보고할 스트림 잘림임 |
| 8 | 보통 말 | 아니요 |
| **응답 5개** | | **끊긴 스트림 1개 → 4/5 = 0.8** |

## 자주 묻는 질문

??? question "일부 목소리에서 무음 멈춤을 무시하는 이유는 무엇인가요?"
    일부 합성 음성은 멈춤을 정확한 0으로 기록합니다. 에이전트의 일반적인 멈춤에서 0이 20% 이상이면 끊긴 스트림을 정상적인 멈춤과 구분할 수 없으므로 아무것도 보고하지 않습니다.

??? question "스트림 잘림을 여기에서 세지 않는 이유는 무엇인가요?"
    청취자에게는 멈췄다가 다시 이어지는 응답으로 들리므로, 두 지표가 모두 보고하는 대신 [AbruptCutoffMetric](metrics-abrupt-cut-off.md)이 한 번만 보고합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `stt_model`을 사용하면 각 끊긴 구간 주변의 에이전트 오디오를 전사하며, 구간마다 요청이 최대 두 번 발생합니다. `"hybrid"` 평가 모드에서는 각 끊긴 구간을 오디오 결정 모델도 확인하며, 구간마다 유료 요청이 하나씩 발생합니다. 비용은 `evaluation_cost`에 더해집니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
