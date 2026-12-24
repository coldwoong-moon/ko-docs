<!-- 원문: https://deepeval.com/docs/metrics-voice-reliability | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성 신뢰성

`Voice` `Multi-turn` `Chatbot` `Jev` `Referenceless`

음성 신뢰성 지표는 통화의 **운영 요약** 입니다. 에이전트가 답했는가, 그리고 오디오가 온전하게 도착했는가? [에이전트 응답성](metrics-agent-responsiveness.md)과 [오디오 무결성](metrics-audio-integrity.md)의 모든 부분을 함께 실행하고, 그중 어느 것도 표시하지 않은 교환의 비율을 0과 1 사이로 반환합니다.

!!! note "Note"
    CI 실행을 통과시킬지 정하는 숫자 하나로 이것을 사용하세요. "통화가 좋았는가?"가 아니라 "통화가 작동했는가?"에 답합니다. 품질에는 [음성 자연스러움](metrics-voice-naturalness.md), [음성 명료도](metrics-speech-intelligibility.md), 그리고 평소 사용하는 멀티턴 지표를 사용하세요.

## 필수 인수

`VoiceReliabilityMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 각 턴의 `content`
- 발신자 턴의 시간을 잴 수 있도록 `Audio.start_time`이 설정된, 턴의 `audio`
- [예기치 않은 통화 종료](metrics-unexpected-call-end.md#required-arguments)를 위해 통화가 어떻게 끝났는지 알려 주는 `metadata`
- 선택적으로, [갑작스러운 잘림](metrics-abrupt-cut-off.md)이 잘림의 시간을 재는 데 사용할 수 있는 전체 통화의 스테레오 녹음인 테스트 케이스의 `audio`\*

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시됩니다.

각각이 어떻게 사용되는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

`VoiceReliabilityMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import VoiceReliabilityMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user calls to cancel an appointment and reschedule it.",
    expected_outcome="The agent cancels the old appointment and books a new one.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = VoiceReliabilityMetric(threshold=0.9)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `VoiceReliabilityMetric`에만 있는 선택적 매개변수가 **5개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성 감지](metrics-voice-introduction.md#speech-detection)를 사용해 누군가 말하고 있는 때를 알아내는 불리언입니다. [응답 실패](metrics-failed-response.md), [재촉](metrics-reprompt.md), [무음 응답](metrics-silent-reply.md), [갑작스러운 잘림](metrics-abrupt-cut-off.md)에 전달되며, 어떤 발신자 턴이 교환 하나로 합쳐지는지도 결정합니다. 기본값은 `True`입니다.
- [선택 사항] `system_one_model`: [재촉](metrics-reprompt.md#reprompt-criteria)이 각 반복 가능성이 실제인지 결정하는 데 사용하는 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `stt_model`: 각 무음 응답 주변에서 그 응답의 단어를 듣는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. [무음 응답](metrics-silent-reply.md)에 전달되며, 그러면 그곳에서 단어가 근처에서 들리는 무음 응답은 세지 않습니다. 기본값은 `None`이며, 이때 해당 확인을 건너뜁니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. [응답 실패](metrics-failed-response.md#second-check), [무음 응답](metrics-silent-reply.md#second-check), [갑작스러운 잘림](metrics-abrupt-cut-off.md#second-check), [오디오 끊김](metrics-audio-dropout.md#second-check) 부분에 전달되며, `"hybrid"`에서 이 부분들은 [각 문제를](metrics-voice-introduction.md#audio-decision-model) 세기 전에 오디오 결정 모델로 다시 확인합니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델이며, 같은 부분에 전달됩니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `VoiceReliabilityMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

부분이 발생시킨 모든 이벤트는 해당 부분의 태그가 붙어 각 부분 자체의 결과와 함께 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 3,
    "events": [
        {
            "type": "call_ended_without_reply",
            "turn": 6,
            "duration_seconds": 0.24,
            "start_time": 24.26,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Call ended without a reply",
            "metric": "Failed Response",
        },
        {
            "type": "unexpected_end",
            "turn": 6,
            "duration_seconds": 0.0,
            "start_time": 24.5,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Call ended unexpectedly (agent_ended_call)",
            "end_reason": "agent_ended_call",
            "metric": "Unexpected Call End",
        },
        {
            "type": "user_reprompted",
            "turn": 1,
            "duration_seconds": 6.24,
            "start_time": 4.76,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Caller repeated themselves after 6.2s",
            "reprompt_turn": 2,
            "metric": "Reprompt",
        },
        {
            "type": "clipping",
            "turn": 3,
            "role": "assistant",
            "offset_seconds": 0.048,
            "duration_seconds": 1.657,
            "start_time": 13.548,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio was clipped",
            "position": "start",
            "fraction": 0.0836,
            "metric": "Audio Clipping",
        },
    ],
    "skipped": [],
    "metrics": {
        "Failed Response": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Silent Reply": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
        "Unexpected Call End": {"score": 0.0, "eligible_turns": 1, "turns_with_events": 1},
        "Reprompt": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Abrupt Cut-off": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
        "Audio Loop": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
        "Audio Dropout": {"score": 1.0, "eligible_turns": 3, "turns_with_events": 0},
        "Audio Clipping": {"score": 0.6666666666666667, "eligible_turns": 3, "turns_with_events": 1},
    },
}
```

| 필드 | 의미 |
| --- | --- |
| `eligible_turns` | 심사한 교환의 수 |
| `turns_with_events` | 문제가 하나 이상 있었던 교환의 수 |
| `metric` | 이벤트를 발생시킨 부분. 이벤트의 다른 필드는 해당 부분의 페이지에서 설명합니다 |
| `skipped` | 어떤 부분이든 심사하지 못한 턴 |
| `metrics` | 각 부분 자체의 점수와 개수이며, 그 부분의 방식대로 셉니다. 통화를 심사하지 못한 부분은 `None`인 `score`와 그 까닭을 알려 주는 `reason`을 보여 줍니다 |

통화에 에이전트 턴이 없거나 에이전트 턴의 오디오를 디코딩할 수 없으면, 세부 내역은 대신 치명적 실패가 됩니다.

```python
{
    "critical_failure": True,
    "events": [
        {
            "type": "audio_undecodable",
            "turn": 3,
            "reason": "Audio is not a decodable PCM WAV.",
        }
    ],
}
```

치명적 실패를 제외한 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

이유에는 "3 of 5 exchanges had an issue: Failed Response (1), Unexpected Call End (1), Reprompt (1), Audio Clipping (1)."처럼 문제를 발생시킨 부분의 이름이 나옵니다.

## 계산 방법

`VoiceReliabilityMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Voice Reliability} = \frac{\text{Number of Exchanges Without an Issue}}{\text{Total Number of Exchanges}}$$

양쪽에 모두 있는 무음 응답을 포함해, 두 복합 지표의 모든 부분을 한 번씩 실행합니다.

| 부분 | 출처 | 표시하는 것 |
| --- | --- | --- |
| [응답 실패](metrics-failed-response.md) | 에이전트 응답성 | 끝내 답을 받지 못한 발신자 발화 |
| [무음 응답](metrics-silent-reply.md) | 둘 다 | 발신자가 들을 수 없었던 에이전트 응답 |
| [예기치 않은 통화 종료](metrics-unexpected-call-end.md) | 에이전트 응답성 | 좋지 않게 끝난 통화 |
| [재촉](metrics-reprompt.md) | 에이전트 응답성 | 발신자가 반복해야 했던 발신자 발화 |
| [갑작스러운 잘림](metrics-abrupt-cut-off.md) | 오디오 무결성 | 소리 도중에 멈추는 에이전트 응답 |
| [오디오 루프](metrics-audio-loop.md) | 오디오 무결성 | 같은 조각을 반복하며 멈춰 버린 에이전트 응답 |
| [오디오 끊김](metrics-audio-dropout.md) | 오디오 무결성 | 말하는 도중에 끊기는 에이전트 응답 |
| [오디오 클리핑](metrics-audio-clipping.md) | 오디오 무결성 | 너무 커서 왜곡된 에이전트 응답 |

### 부분 결합하기

문제는 [에이전트 응답성](metrics-agent-responsiveness.md#counting-exchanges)에서처럼 교환, 즉 발신자 발화 하나와 그 뒤의 에이전트 턴들을 단위로 셉니다. 에이전트 응답의 문제는 그 응답이 속한 교환에 반영됩니다. 두 부분이 표시한 교환은 한 번만 셉니다.

갑작스러운 잘림은 [통화 녹음](metrics-voice-introduction.md#full-call-audio)에서 잘림의 시간을 재고, 다른 부분들은 각 응답을 따로 심사합니다. 각 잘림은 그 앞에서 마지막으로 시작된 에이전트 턴에 반영됩니다. 테스트 케이스에서 빠진 턴의 잘림처럼 첫 에이전트 턴보다 앞선 잘림은 세지 않습니다. [턴별 오디오](metrics-voice-introduction.md#per-turn-audio)를 사용하면 오디오가 있는 모든 턴에 `Audio.start_time`이 필요합니다. 그렇지 않으면 통화 녹음을 무시하고 모든 부분이 턴 자체의 클립을 읽습니다.

통화를 심사할 수 없는 부분은 점수에서 제외합니다. 오디오가 전혀 없는 통화처럼 심사할 수 있는 부분이 하나도 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats). 전체 통화 오디오만 있으면 턴별 오디오가 필요한 응답 실패, 무음 응답, 재촉은 제외되고 다른 부분은 여전히 실행됩니다.

### 치명적 실패

각 부분보다 먼저 두 가지 검사를 실행하며, 해당하면 점수가 강제로 0이 되고 이유에 "A critical failure occurred: ..."로 그 이름이 나옵니다.

| 이벤트 | 의미 |
| --- | --- |
| `assistant_turn_missing` | 대화에 에이전트 턴이 전혀 없음. 오디오도 없는 경우에도 해당 |
| `audio_undecodable` | 에이전트 턴의 오디오를 디코딩할 수 없음. `turn`과 `reason`이 있음 |

그 밖의 어떤 것도 점수를 0으로 만들지 않습니다.

### 예제 통화

[에이전트 응답성](metrics-agent-responsiveness.md#example-call)과 같은 통화이지만, 턴 3의 에이전트 응답이 클리핑되어 있습니다. 각 행은 교환 하나와 그것을 표시한 부분입니다.

![](../../../deepeval/media/voice/metrics-voice-reliability-1.svg)

| 교환 | 턴 | 표시한 부분 | 문제 여부 |
| --- | --- | --- | --- |
| 1 | 0, 에이전트의 인사 | 없음 | 아니요 |
| 2 | 1, "Can I pay my bill?" | 재촉 | **예** |
| 3 | 2~3, "Hello? Are you there?"와 클리핑된 응답 | 오디오 클리핑 | **예** |
| 4 | 4~5, "Which card is on file?"과 응답 | 없음 | 아니요 |
| 5 | 6, "Can I use a different one?", 그 뒤 에이전트가 전화를 끊음 | 응답 실패, 예기치 않은 통화 종료 | **예**, 한 번 |
| **교환 5개** | | | **문제가 있는 교환 3개 → 2/5 = 0.4** |

!!! tip "Tip"
    여기서 점수 1은 모든 교환이 사용할 수 있는 오디오로 응답을 받았다는 뜻이지, 응답이 유용하거나 자연스럽거나 정확했다는 뜻이 아닙니다. [`VoiceNaturalnessMetric`](metrics-voice-naturalness.md)이나 [`SpeechIntelligibilityMetric`](metrics-speech-intelligibility.md) 같은 품질 지표와 함께 실행하세요.

## 자주 묻는 질문

??? question "점수가 바뀐 이유는 무엇인가요?"
    이 지표는 예전에 에이전트 응답성 점수와 오디오 무결성 점수의 평균을 내고, 어느 한쪽에 치명적 이벤트가 있으면 0으로 떨어졌습니다. 이제는 두 지표의 단일 문제 지표를 결합하고 문제가 없는 교환의 비율로 점수를 매깁니다. 에이전트 턴이 없는 통화나 디코딩할 수 없는 에이전트 오디오만 여전히 0점입니다.

??? question "결합하는 두 지표와 함께 이것도 실행해야 하나요?"
    보통은 아닙니다. 이 지표로 통과 여부를 정하고, 실패하면 `metrics`와 `events`를 읽으세요. 이벤트는 개별 지표가 제공하는 것과 같습니다. 양쪽에 서로 다른 임곗값을 두고 싶을 때는 따로 실행하세요.

??? question "이 지표는 LLM이나 외부 모델을 호출하나요?"
    재촉을 통해 호출합니다. 통화에 반복 가능성이 있으면 그것이 실제인지 통화마다 요청 하나로 Jev 결정 모델에 물으므로 실행마다 점수가 다를 수 있습니다. 응답 실패, 무음 응답, 갑작스러운 잘림, 오디오 끊김은 `eval_mode`나 `DEEPEVAL_VOICE_EVAL_MODE`로 설정하는 [음성 평가 모드](metrics-voice-introduction.md#audio-decision-model)를 따르므로, `"hybrid"`에서는 표시한 각 문제를 오디오 결정 모델도 확인하며 각각 유료 요청이 하나씩 발생합니다. 그 외에는 부분들이 결정적이며 로컬에서 실행됩니다.
