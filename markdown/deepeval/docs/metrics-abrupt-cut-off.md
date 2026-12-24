<!-- 원문: https://deepeval.com/docs/metrics-abrupt-cut-off | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 갑작스러운 잘림

`Voice` `Multi-turn` `Chatbot` `Referenceless`

갑작스러운 잘림 지표는 "잔액은 이백" 뒤에 아무것도 이어지지 않는 경우처럼 음성 에이전트의 응답이 **소리 도중에 멈추는지** 확인합니다. 깔끔하게 끝나는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `abrupt-cut-off` (deepeval.com)](https://deepeval.com/docs/metrics-abrupt-cut-off)

## 필수 인수

`AbruptCutoffMetric`을 사용하려면 테스트 케이스에 전체 통화의 스테레오 녹음으로 `audio`가 있거나\*, 에이전트의 턴에 `audio`가 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

테스트 케이스에 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)가 있으면 턴에도 오디오가 있더라도 전체 통화 오디오를 사용합니다. [턴별 오디오](metrics-voice-introduction.md#per-turn-audio)만 있으면 모든 클립에 `Audio.start_time`을 지정하세요. 그렇지 않으면 [스트림 잘림](#per-turn-audio)을 찾을 수 없습니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시됩니다.

## 사용법

`AbruptCutoffMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AbruptCutoffMetric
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

metric = AbruptCutoffMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AbruptCutoffMetric`에만 있는 선택적 매개변수가 **3개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 발신자의 채널에서 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음이 잘림의 이유로 인정되지 않습니다. 멈춤의 이유로 인정되는 [끊긴 스트림](#cut-off-criteria)을 찾는 데도 도움이 됩니다. 기본값은 `True`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 잘림이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AbruptCutoffMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

잘린 각 응답은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 전체 통화 오디오에서 읽은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "abrupt_cutoff",
            "duration_seconds": 0.02,
            "start_time": 11.58,
            "mark": "moment",
            "timing_source": "call_recording",
            "description": "Agent's audio cut off abruptly",
            "reply_start": 10.0,
            "stopped_at_seconds": 11.6,
        }
    ],
    "skipped": [],
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `reply_start` | 잘린 응답이 시작된 때이며, 통화 시작부터의 초 |
| `stopped_at_seconds` | 소리가 멈춘 때 |
| `start_time` | 멈추기 전에 확인한 20ms가 시작되는 위치 |
| `duration_seconds` | 항상 0.02이며, 확인한 20ms |

[턴별 오디오](#per-turn-audio)를 사용하면 이벤트에 턴과 그 클립에서 잘림이 발생한 위치가 나옵니다. 클립 끝의 잘림은 `type`이 `"abrupt_cutoff"`이고, [스트림 잘림](#per-turn-audio)은 `type`이 `"stream_cut"`입니다. 이 통화에서는 에이전트의 턴 1이 단어 중간에 멈추고 0.5초 뒤 턴 2가 이어받습니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "stream_cut",
            "turn": 1,
            "role": "assistant",
            "offset_seconds": 1.125,
            "duration_seconds": 0.0,
            "start_time": 4.625,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Agent's audio cut off abruptly",
            "position": "end",
            "evidence": "abrupt_end",
            "gap_seconds": 0.5,
            "resumed_turn": 2,
        }
    ],
    "skipped": [],
    "timing_source": "turn_timestamps",
}
```

| 필드 | 의미 |
| --- | --- |
| `offset_seconds` | `abrupt_cutoff`에서는 멈추기 전에 확인한 20ms가 시작되는 위치이며, 클립 시작부터의 초. `stream_cut`에서는 클립이 멈추거나 무음이 시작되는 위치 |
| `duration_seconds` | `abrupt_cutoff`에서는 0.02, `stream_cut`에서는 0 |
| `evidence` | 스트림 잘림으로 세는 이유. 클립이 소리 도중에 멈추면 `"abrupt_end"`, 무음으로 끝나면 `"trailing_dead_run"` |
| `gap_seconds` | 클립이 끝난 뒤 에이전트의 다음 클립이 시작될 때까지의 시간 |
| `resumed_turn` | 에이전트가 다시 이어 간 턴 |
| `role`, `position` | 스트림 잘림에만 있음. 누구의 턴인지, 잘림이 클립의 시작, 중간, 끝 중 어디에 가까운지 |

디코딩할 수 없는 클립은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 잘린 응답의 수입니다. 점수는 잘리지 않은 응답의 비율입니다.

## 계산 방법

`AbruptCutoffMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Abrupt Cut-off} = \frac{\text{Number of Agent Replies Without a Cut-off}}{\text{Total Number of Agent Replies}}$$

### 에이전트 응답 세기

![](../../../deepeval/media/voice/metrics-abrupt-cut-off-1.svg)

전체 통화 오디오에서 각 응답은 [시간 측정 응답](metrics-voice-introduction.md#full-call-audio)이므로 1초 미만의 멈춤은 응답을 끝내지 않습니다. 위의 응답 1은 에이전트가 도중에 멈췄지만 응답 하나입니다. [턴별 오디오](#per-turn-audio)에서는 디코딩되는 각 에이전트 클립이 응답 하나입니다. 응답은 많아야 한 번만 잘린 것으로 셉니다.

### 잘림 기준

끝난 응답은 소리가 서서히 사라집니다. 잘린 응답은 거의 최대 음량에서 멈춥니다.

![](../../../deepeval/media/voice/metrics-abrupt-cut-off-2.svg)

응답 도중의 멈춤이 아니라 각 응답의 맨 끝, 즉 끝에서 0.05초 이내의 멈춤만 확인합니다. 그 멈춤이 잘림이면 응답을 표시하며, 다음은 예외입니다.

- 발신자가 그보다 1초 전부터 0.2초 뒤까지 0.2초 이상 소리를 낸 경우, 또는
- 전체 통화 오디오가 0.05초 이내에 끝나는 경우. 이는 대신 [예기치 않은 통화 종료](metrics-unexpected-call-end.md)가 심사합니다.

멈추기 전 마지막 20ms의 소리가 다음과 같으면 그 멈춤은 잘림입니다.

| 검사 | 규칙 |
| --- | --- |
| 여전히 말하는 음량 | 직전 1초의 중앙값 레벨의 80% 이상 |
| 배경보다 큼 | 배경 소음보다 10dB 넘게 큼. 턴별 오디오에서는 2초 이상인 클립에서만 확인 |
| 조용한 잔향이 아님 | 약 −30dBFS보다 큼 |

그런 경우에도 다음과 같으면 잘림이 아닙니다.

- 에이전트 응답의 텍스트가 `.`, `?`, `!` 또는 `…`로 문장을 끝내는 경우. 마지막 소리가 아무리 날카롭게 멈추더라도 응답은 끝까지 말한 것입니다. 전체 통화 오디오에서 이 텍스트는 멈춤이 속하는 클립을 가진 에이전트 턴의 텍스트이므로, 턴에도 `Audio.start_time`이 있는 오디오가 있을 때만 적용됩니다. 전체 통화 오디오만 있으면 확인하지 않습니다.
- 멈춤에서 0.3초 이내에 [끊긴 스트림](metrics-dead-stream.md)이 시작되는 경우. 에이전트의 오디오가 끊겼다가 다시 이어졌으므로, 끊긴 스트림이 심사할 응답 속의 구멍입니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    두 단어 사이의 멈춤은 정상적인 끝처럼 들리므로 표시하지 않습니다.

### 턴별 오디오

전체 통화 오디오가 없으면 같은 레벨 규칙으로 각 에이전트 클립의 끝만 확인합니다. 그 밖의 차이는 다음과 같습니다.

- 발신자 확인과 통화 끝 확인에는 전체 통화 오디오가 필요하므로 적용되지 않습니다. 대신 `interrupted=True`인 클립은 절대 표시하지 않습니다.
- 문장이 끝났는지 확인하는 텍스트는 턴 자체의 `content`입니다.
- 클립이 소리 도중에 끝나거나 1초 이상의 디지털 무음으로 끝나고, 통화에서 바로 다음이 15초 이내에 시작되는 에이전트 자신의 클립이면, 그 클립은 **스트림 잘림** 으로도 표시됩니다. 모든 클립에 `Audio.start_time`이 필요합니다.
- 위와 같이 0.3초 이내에 끊긴 스트림이 시작되면 잘림으로 표시하지 않습니다. 여기에도 클립의 `Audio.start_time`이 필요합니다.

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 각 잘림을 세기 전에 다시 확인합니다. 오디오 결정 모델은 그 주변에서 **에이전트** 쪽 통화를 약 5초 듣고 다음 질문을 받습니다.

> 화자의 목소리가 단어나 문장 중간에 갑자기 잘리는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 잘림이 기각되고 점수에 불리하게 반영되지 않습니다.

![](../../../deepeval/media/voice/metrics-abrupt-cut-off-3.svg)

모델은 잘림 주변의 음영 처리된 5초를 듣습니다.

### 예제 통화

에이전트가 때때로 단어 중간에 멈추는 짧은 통화입니다.

![](../../../deepeval/media/voice/metrics-abrupt-cut-off-4.svg)

| 에이전트 응답 | 끝나는 방식 | 잘림 여부 |
| --- | --- | --- |
| 2.8~5.0초 | 소리가 서서히 사라짐 | 아니요 |
| 6.3~7.9초 | 최대 음량이지만 발신자가 말하고 있었음 | 아니요 |
| 10.0~11.6초 | 최대 음량이고, 발신자는 조용하며, 응답의 텍스트가 문장 중간에 멈춤 | **예** |
| 13.2~14.0초 | 전체 통화 오디오가 끝날 때 아직 말하는 중 | 아니요 |
| **응답 4개** | | **잘림 1개 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "시뮬레이션된 발신자가 끼어든 응답은 왜 표시되지 않나요?"
    성공한 [끼어들기](conversation-simulator-voice-interruptions.md)는 의도적으로 에이전트를 단어 중간에 멈추게 합니다. 턴별 오디오에서는 그런 턴에 `interrupted=True`가 있으며 깨끗한 응답으로 셉니다. 전체 통화 오디오에서는 발신자가 말을 꺼내는 소리가 들리므로 역시 멈춤의 이유로 인정됩니다.

??? question "끊긴 스트림과는 어떻게 다른가요?"
    오디오가 어디에서 다시 이어지는지에 따라 다릅니다. 클립이 멈추고 에이전트가 다음 클립에서 이어 가면 청취자에게는 멈추는 응답으로 들리므로, 여기에서 스트림 잘림으로 한 번 보고합니다. 오디오가 끊겼다가 같은 클립이나 응답 안에서 이어지면 응답 속의 구멍이므로, [DeadStreamMetric](metrics-dead-stream.md)이 보고하고 이 지표는 보고하지 않습니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 잘림을 오디오 결정 모델도 확인하며, 잘림마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다. 전체 통화 오디오에서 발신자의 채널은 에이전트가 멈췄을 때 발신자가 말을 꺼냈는지 알아내는 데만 사용됩니다.
