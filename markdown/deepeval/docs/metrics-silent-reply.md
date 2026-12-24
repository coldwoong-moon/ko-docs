<!-- 원문: https://deepeval.com/docs/metrics-silent-reply | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 무음 응답

`Voice` `Multi-turn` `Chatbot` `Referenceless`

무음 응답 지표는 음성 에이전트의 응답을 **실제로 들을 수 있었는지** 확인합니다. 텍스트로는 존재하지만 재생되지 않았거나 무음으로 재생된 응답은 발신자에게 아무것도 들려주지 않습니다. 발신자가 들을 수 있었던 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `silent-reply` (deepeval.com)](https://deepeval.com/docs/metrics-silent-reply)

## 필수 인수

`SilentReplyMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 에이전트의 턴에 있는 `audio`
- 텍스트는 있지만 오디오가 없는 응답을 잡아낼 수 있도록 에이전트의 턴에 있는 `content`

이 지표는 각 에이전트 응답을 [따로](metrics-voice-introduction.md#per-turn-audio) 심사합니다. 발신자의 오디오는 발신자가 말하고 있었는지 알아내는 데와 `stt_model` 확인에만 사용합니다.

테스트 케이스의 스테레오 녹음만으로는 충분하지 않습니다. 이 지표는 전사의 각 발화를 해당 턴의 오디오와 대응시키므로, [턴별 오디오](metrics-voice-introduction.md#per-turn-audio)가 없으면 건너뛰고 그 이유를 알려 줍니다.

## 사용법

`SilentReplyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import SilentReplyMetric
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

metric = SilentReplyMetric(threshold=1.0)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `SilentReplyMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음을 발신자가 무음 응답 위로 말하는 것으로 오인하지 않습니다. 기본값은 `True`입니다.
- [선택 사항] `stt_model`: 각 무음 응답 주변에서 그 응답의 단어를 듣는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. 설정하면 [무음 기준](#silence-criteria)에서처럼 단어가 근처에서 들리는 무음 응답은 세지 않습니다. 스테레오 전체 통화 오디오와 `Audio.start_time`이 있는 클립에만 사용됩니다. 기본값은 `None`이며, 이때 해당 확인을 건너뜁니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 무음 응답이 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `SilentReplyMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

발신자가 들을 수 없었던 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 2,
    "events": [
        {
            "type": "no_audio",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Reply had no audio",
        },
        {
            "type": "no_speech",
            "turn": 5,
            "timing_source": "turn_timestamps",
            "description": "Reply had no audible speech",
            "offset_seconds": 0.0,
            "duration_seconds": 2.0,
            "start_time": 12.0,
            "mark": "whole_reply",
        },
    ],
    "skipped": [],
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | 응답에 텍스트는 있지만 오디오가 없으면 `no_audio`, 오디오에 들리는 소리가 없으면 `no_speech` |
| `turn` | 무음이었던 에이전트 턴이며, 0부터 셉니다 |
| `duration_seconds` | `no_speech`에만 있음. 응답 클립의 길이 |
| `start_time` | `no_speech`에만 있음. 응답이 시작되는 위치이며, 통화 시작부터의 초. 클립에 `Audio.start_time`이 없으면 없음 |

`no_audio` 이벤트는 통화에 배치할 것이 없으므로 `start_time`이나 `mark`가 없습니다. 오디오를 디코딩할 수 없는 에이전트 턴은 `skipped` 아래에 나열됩니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 무음이었던 응답의 수입니다. 점수는 들을 수 있었던 응답의 비율입니다.

## 계산 방법

`SilentReplyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Silent Reply} = \frac{\text{Number of Agent Replies With Audible Sound}}{\text{Total Number of Agent Replies}}$$

### 에이전트 응답 세기

![](../../../deepeval/media/voice/metrics-silent-reply-1.svg)

텍스트는 있지만 클립이 없는 턴을 포함해, 텍스트가 있는 모든 에이전트 턴이 응답 하나입니다. 텍스트가 없는 턴은 할 말이 없었던 것이므로 오디오가 어떻든 세지 않습니다. 디코딩할 수 없는 클립은 건너뜁니다.

무음 클립이 통화에서 잘못된 위치에 배치되었을 가능성이 높을 때도 세지 않습니다. 그 무음은 응답에 대해 아무것도 알려 주지 않기 때문입니다. 다음과 같은 경우입니다.

- 클립이 1초보다 짧거나, 초당 6단어로도 자신의 텍스트를 말하기에 너무 짧은 경우, 또는
- 그동안 발신자가 0.5초 이상 소리를 내어 에이전트가 듣고 있었던 경우. 여기에는 클립의 `Audio.start_time`이 필요합니다.

### 무음 기준

![](../../../deepeval/media/voice/metrics-silent-reply-2.svg)

다음과 같으면 응답이 무음입니다.

| 검사 | 규칙 |
| --- | --- |
| 오디오 없음 | 턴에 텍스트는 있지만 `audio`가 없음 |
| 들리는 소리 없음 | 클립의 모든 20ms가 RMS 레벨 300, 약 −41dBFS보다 낮음 |
| 근처에서 들리지 않음 | `stt_model`이 있을 때만. 클립의 15초 전부터 15초 뒤까지 두 채널에서 통화의 오디오를 전사합니다. 그곳에서 응답 단어의 60% 이상이 순서대로 들리면, 응답은 클립이 배치된 곳이 아닐 뿐 실제로 말한 것이므로 무음이 아닙니다. "you"나 "the" 같은 흔한 단어가 응답으로 통과하지 않도록 단어의 순서가 맞아야 합니다 |

도중에만 조용해지는 응답은 대신 [끊긴 스트림](metrics-dead-stream.md)이 보고합니다. [음량](metrics-loudness.md) 같은 레벨 지표는 들리지 않는 응답을 건너뛰고 이 지표에 맡깁니다. 오디오가 있는 턴이 없거나 텍스트가 있는 에이전트 턴이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 클립이 있는 각 무음 응답을 세기 전에 다시 확인합니다. 오디오 결정 모델은 해당 턴 자체의 클립에서 **에이전트의** 응답 전체를 듣고 다음 질문을 받습니다.

> AI 에이전트가 여기서 아무 말도 하지 않고 침묵하는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 무음 응답이 기각되고 점수에 불리하게 반영되지 않습니다. `no_audio` 응답에는 들을 클립이 없으므로 항상 셉니다.

### 예제 통화

응답 하나는 재생되지 않았고 다른 하나는 무음으로 재생된 짧은 통화입니다. 각 행은 에이전트 응답 하나와 발신자가 들을 수 있었는지 여부입니다.

![](../../../deepeval/media/voice/metrics-silent-reply-3.svg)

| 에이전트 턴 | 오디오 | 무음 여부 |
| --- | --- | --- |
| 1, "Sure, what's the number?" | 말 | 아니요 |
| 3, "One moment." | 없음 | **예** (`no_audio`) |
| 5, "It ships tomorrow." | 발신자가 조용한 동안의 2초짜리 디지털 무음 클립 | **예** (`no_speech`) |
| 7, "Tomorrow." | 말 | 아니요 |
| **응답 4개** | | **무음 2개 → 2/4 = 0.5** |

## 자주 묻는 질문

??? question "에이전트 응답성과는 어떻게 다른가요?"
    [AgentResponsivenessMetric](metrics-agent-responsiveness.md)은 이 지표를 응답 실패, 예기치 않은 통화 종료, 재촉과 함께 실행하고 그중 어느 것도 표시하지 않은 교환의 비율로 점수를 매깁니다. 이 지표는 각 응답을 들을 수 있었는지만 확인하고, 무음이었던 응답을 가리킵니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `stt_model`을 사용하면 각 무음 응답 주변의 통화를 전사하며, 무음 응답마다 요청이 하나씩 발생합니다. `"hybrid"` 평가 모드에서는 각 무음 응답을 오디오 결정 모델도 확인하며, 무음 응답마다 유료 요청이 하나씩 발생합니다. 비용은 `evaluation_cost`에 더해집니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 턴만 확인합니다. 시뮬레이션된 통화에서 발신자의 오디오는 자체 TTS 모델에서 나오고, 녹음된 통화에서는 발신자 자신의 회선이므로, 그곳의 침묵은 에이전트에 대해 아무것도 알려 주지 않습니다.
