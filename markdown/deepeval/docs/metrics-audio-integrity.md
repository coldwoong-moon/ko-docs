<!-- 원문: https://deepeval.com/docs/metrics-audio-integrity | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오 무결성

`Voice` `Multi-turn` `Chatbot` `Referenceless`

오디오 무결성 지표는 음성 에이전트의 오디오가 **온전하게 도착했는지**, 즉 잘리거나, 반복되거나, 끊기거나, 클리핑되거나, 무음인 응답이 없는지 확인합니다. 다섯 가지 단일 문제 지표를 실행하고, 그중 어느 것도 표시하지 않은 에이전트 응답의 비율을 0과 1 사이로 반환하는 복합 지표입니다.

!!! note "Note"
    이것은 품질 판단이 아니라 파이프라인 상태 점검입니다. 에이전트가 좋게 들렸는지가 아니라 통화를 사용할 수 없게 만드는 실패를 잡아냅니다.

## 필수 인수

`AudioIntegrityMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*. 텍스트는 있지만 오디오가 없는 응답을 셀 수 있도록 각 에이전트 턴에는 `content`도 필요합니다.

턴별 오디오를 사용하면 테스트 케이스의 스테레오 `audio`도 사용하지만, 잘림과 무음 응답 부분에서만, 그리고 오디오가 있는 모든 턴에 `Audio.start_time`이 있을 때만 사용합니다. 아래의 [전체 통화 오디오](#full-call-audio)를 참고하세요.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`AudioIntegrityMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AudioIntegrityMetric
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

metric = AudioIntegrityMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AudioIntegrityMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 모든 부분에 전달됩니다. [갑작스러운 잘림](metrics-abrupt-cut-off.md)과 [무음 응답](metrics-silent-reply.md) 부분은 이를 사용해 발신자가 말하고 있었는지 알아내고, 전체 통화 오디오만 있으면 모든 부분이 이를 사용해 각 에이전트 응답이 끝나는 곳을 찾습니다. 기본값은 `True`입니다.
- [선택 사항] `stt_model`: 각 무음 응답 주변에서 그 응답의 단어를 듣는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. [무음 응답](metrics-silent-reply.md) 부분에 전달되며, 그러면 단어가 근처에서 들리는 무음 응답은 세지 않습니다. 기본값은 `None`이며, 이때 해당 확인을 건너뜁니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. [갑작스러운 잘림](metrics-abrupt-cut-off.md#second-check), [오디오 끊김](metrics-audio-dropout.md#second-check), [무음 응답](metrics-silent-reply.md#second-check) 부분에 전달되며, `"hybrid"`에서 이 부분들은 [각 문제를](metrics-voice-introduction.md#audio-decision-model) 세기 전에 오디오 결정 모델로 다시 확인합니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델이며, 같은 부분에 전달됩니다. 기본값은 `HumeDecisionModel()`입니다.

오디오 루프와 오디오 클리핑은 항상 결정적입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AudioIntegrityMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

`score_breakdown`에는 모든 부분의 이벤트와 각 부분 자체의 결과가 나열됩니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 4,
    "events": [
        {
            "type": "abrupt_cutoff",
            "turn": 3,
            "offset_seconds": 1.605,
            "duration_seconds": 0.02,
            "start_time": 9.105,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Agent's audio cut off abruptly",
            "metric": "Abrupt Cut-off",
        },
        {
            "type": "abrupt_cutoff",
            "turn": 7,
            "offset_seconds": 2.105,
            "duration_seconds": 0.02,
            "start_time": 20.225,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Agent's audio cut off abruptly",
            "metric": "Abrupt Cut-off",
        },
        {
            "type": "audio_loop",
            "turn": 5,
            "offset_seconds": 1.25,
            "duration_seconds": 0.76,
            "start_time": 13.37,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio repeated for 0.8s",
            "metric": "Audio Loop",
        },
        {
            "type": "audio_dropout",
            "turn": 7,
            "offset_seconds": 1.1,
            "duration_seconds": 0.24,
            "start_time": 19.22,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio dropped out for 240 ms",
            "metric": "Audio Dropout",
        },
        {
            "type": "no_audio",
            "turn": 9,
            "timing_source": "turn_timestamps",
            "description": "Reply had no audio",
            "metric": "Silent Reply",
        },
    ],
    "skipped": [],
    "metrics": {
        "Abrupt Cut-off": {"score": 0.5, "eligible_turns": 4, "turns_with_events": 2},
        "Audio Loop": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Audio Dropout": {"score": 0.75, "eligible_turns": 4, "turns_with_events": 1},
        "Audio Clipping": {"score": 1.0, "eligible_turns": 4, "turns_with_events": 0},
        "Silent Reply": {"score": 0.8, "eligible_turns": 5, "turns_with_events": 1},
    },
}
```

| 필드 | 의미 |
| --- | --- |
| `metric` | 이벤트를 발생시킨 부분 |
| `metrics` | 각 부분 자체의 점수와 개수. 심사할 것이 없었던 부분은 `None`인 `score`와 `reason` |
| `dismissed_events` | 모든 부분에서 오디오 결정 모델이 기각한 문제의 수. `"hybrid"` 모드에서 기각한 것이 있을 때만 존재 |

각 이벤트는 그것을 발생시킨 부분에서 바뀌지 않고 그대로 전달되므로, 다른 필드는 해당 부분의 페이지에서 설명합니다.

통화에 에이전트 턴이 없거나 에이전트 턴의 오디오를 디코딩할 수 없으면, 세부 내역은 대신 [치명적 실패](#critical-failures)가 되고 점수는 0입니다.

```python
{
    "critical_failure": True,
    "events": [
        {"type": "audio_undecodable", "turn": 3, "reason": "Audio is not a decodable PCM WAV."}
    ],
}
```

| 필드 | 의미 |
| --- | --- |
| `critical_failure` | 항상 `True`. 각 부분은 실행되지 않았습니다 |
| `reason` | 턴의 오디오를 디코딩할 수 없었던 이유 |

통화에서 위치가 있는 모든 이벤트에는 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 하나 이상의 부분이 표시한 응답의 수입니다. 점수는 어느 부분도 표시하지 않은 응답의 비율입니다.

## 계산 방법

`AudioIntegrityMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Audio Integrity} = \frac{\text{Number of Agent Replies No Part Flagged}}{\text{Total Number of Agent Replies}}$$

### 에이전트 응답 세기

이 지표는 통화에 대해 다섯 가지 단일 문제 지표를 각각 기본 한도로 실행합니다.

| 부분 | 표시하는 에이전트 응답 |
| --- | --- |
| [갑작스러운 잘림](metrics-abrupt-cut-off.md) | 소리가 서서히 사라지지 않고 도중에 멈춤 |
| [오디오 루프](metrics-audio-loop.md) | 같은 조각을 반복하며 멈춰 버림 |
| [오디오 끊김](metrics-audio-dropout.md) | 말하는 도중에 몇 분의 1초 동안 끊김 |
| [오디오 클리핑](metrics-audio-clipping.md) | 너무 커서 왜곡됨 |
| [무음 응답](metrics-silent-reply.md) | 텍스트는 있지만 오디오가 없거나, 오디오에 들리는 소리가 없음 |

어떤 부분이든 센 응답은 세고, 어떤 부분이든 표시한 응답은 표시하므로, 텍스트는 있고 오디오가 없는 에이전트 턴은 무음 응답을 통해 셉니다. 두 부분이 표시한 응답은 한 번만 셉니다. 심사할 것이 없는 부분은 제외하며, 심사할 것이 있는 부분이 하나도 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

![](../../../deepeval/media/voice/metrics-audio-integrity-1.svg)

위에서 턴 3은 두 부분이 표시하지만 한 번만 셉니다. 응답 2개 중 1개가 표시되었습니다.

### 치명적 실패

각 부분보다 먼저 두 가지 검사를 실행합니다. 둘 중 하나라도 해당하면 점수가 0이 되고, 이유에 "A critical failure occurred: ..."로 그 이름이 나옵니다.

| 이벤트 | 발생 조건 |
| --- | --- |
| `assistant_turn_missing` | 통화에 에이전트 턴이 전혀 없음 |
| `audio_undecodable` | 에이전트 턴의 오디오를 디코딩할 수 없음 |

그 밖의 어떤 것도 점수를 0으로 만들지 않습니다. 오디오가 없는 응답은 무음 응답이 세는, 표시된 응답 하나입니다.

### 전체 통화 오디오

오디오 루프, 오디오 끊김, 오디오 클리핑은 턴별 오디오를 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다. 무음 응답에는 턴별 오디오가 필요하므로, 전체 통화 오디오만 있으면 제외되고 나머지 네 부분에 점수를 매깁니다.

테스트 케이스에 턴별 오디오와 스테레오 전체 통화 오디오가 모두 있으면 전체 통화 오디오도 사용합니다. 무음 응답은 이를 사용해 발신자가 말하고 있었는지 알아내고 `stt_model` 확인을 수행합니다. 갑작스러운 잘림은 여기에서 잘림을 읽으며, 각 잘림은 멈추기 전에 마지막으로 시작된 에이전트 턴에 반영됩니다. 테스트 케이스의 첫 에이전트 턴보다 앞선 잘림은 버리며, 발신자가 [끼어든](conversation-simulator-voice-interruptions.md) 멈춤은 잘림이 아닙니다.

이를 위해서는 오디오가 있는 모든 턴에 `Audio.start_time`이 필요합니다. 하나라도 없으면 어느 부분도 전체 통화 오디오를 사용하지 않으며, 모든 부분이 턴별 오디오만 읽습니다.

### 예제 통화

다섯 에이전트 응답 중 네 개에 문제가 있고, 하나에는 두 개가 있는 통화입니다.

![](../../../deepeval/media/voice/metrics-audio-integrity-2.svg)

| 에이전트 턴 | 상황 | 표시한 부분 |
| --- | --- | --- |
| 1 | 보통 말 | – |
| 3 | 문장 중간에 최대 음량에서 멈춤 | 갑작스러운 잘림 |
| 5 | 음절 하나가 연달아 네 번 재생됨 | 오디오 루프 |
| 7 | 240ms 끊긴 다음 문장 중간에 최대 음량에서 멈춤 | 오디오 끊김, 갑작스러운 잘림 |
| 9 | 텍스트는 있지만 오디오가 없음 | 무음 응답 |
| **응답 5개** | | **4개 표시됨 → 1/5 = 0.2** |

## 자주 묻는 질문

??? question "점수가 바뀐 이유는 무엇인가요?"
    이 지표는 예전에 문제마다 가중된 심각도를 빼고 여러 종류의 이벤트에서 점수를 0으로 설정했습니다. 이제는 위의 단일 문제 지표를 결합하고 문제가 없는 응답의 비율로 점수를 매깁니다. 에이전트 턴이 없는 통화나 디코딩할 수 없는 에이전트 오디오만 여전히 0점입니다.

??? question "오디오 결함과는 어떻게 다른가요?"
    둘 다 잘림과 클리핑 검사를 실행합니다. [AudioGlitchMetric](metrics-audio-glitch.md)은 지속음과 끊긴 스트림을 추가하고, 디코딩할 수 없는 오디오에 0점을 주는 대신 건너뜁니다. 이 지표는 루프, 끊김, 무음 응답을 추가합니다.

??? question "음성 신뢰성과는 어떻게 다른가요?"
    [VoiceReliabilityMetric](metrics-voice-reliability.md)은 이와 똑같은 부분에 [에이전트 응답성](metrics-agent-responsiveness.md)의 부분을 더해 실행하고, 응답 단위가 아니라 교환 단위로 셉니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    LLM은 호출하지 않습니다. 기본적으로 모든 부분이 오디오에 대해 로컬에서 실행됩니다. `use_speech_detection`을 켜면 발신자가 언제 말하는지 듣기 위해 작은 Silero VAD 모델이 로컬에서 실행되므로 토큰 비용이 없습니다. `stt_model`을 사용하면 무음 응답 부분이 각 무음 응답 주변의 통화를 전사합니다. `"hybrid"` 평가 모드에서는 잘림, 끊김, 무음 응답 부분이 발견한 각 문제를 오디오 결정 모델에도 보내며, 문제마다 유료 요청이 하나씩 발생합니다. 두 비용 모두 `evaluation_cost`에 더해집니다.
