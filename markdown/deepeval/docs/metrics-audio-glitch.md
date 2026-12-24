<!-- 원문: https://deepeval.com/docs/metrics-audio-glitch | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오 결함

`Voice` `Multi-turn` `Chatbot` `Referenceless`

오디오 결함 지표는 음성 에이전트의 오디오에 멈춰 버린 음, 끊기는 스트림, 소리 도중에 잘린 응답, 클리핑처럼 **아무도 의도하지 않은 소리** 가 있었는지 확인합니다. 네 가지 단일 문제 지표를 실행하고, 그중 어느 것도 표시하지 않은 에이전트 응답의 비율을 0과 1 사이로 반환하는 복합 지표입니다.

!!! note "Note"
    전사로는 이러한 실패를 볼 수 없습니다. 문장 뒤의 윙윙거리는 음이나 답변 도중 디지털 무음으로 떨어지는 스트림은 음성 텍스트 변환이 적을 것을 아무것도 남기지 않으므로, 이 지표는 오디오 자체를 읽습니다.

## 필수 인수

`AudioGlitchMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

턴별 오디오를 사용하면 테스트 케이스의 스테레오 `audio`도 사용하지만, 잘림과 끊긴 스트림 부분에서만, 그리고 오디오가 있는 모든 턴에 `Audio.start_time`이 있을 때만 사용합니다. 아래의 [전체 통화 오디오](#full-call-audio)를 참고하세요.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`AudioGlitchMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AudioGlitchMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="The user asks the agent to confirm their start date.",
    expected_outcome="The agent reads back the date and asks a follow-up.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = AudioGlitchMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AudioGlitchMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 모든 부분에 전달됩니다. [갑작스러운 잘림](metrics-abrupt-cut-off.md)과 [끊긴 스트림](metrics-dead-stream.md) 부분은 이를 사용해 발신자가 말하고 있었는지 알아내고, 전체 통화 오디오만 있으면 모든 부분이 이를 사용해 각 에이전트 응답이 끝나는 곳을 찾습니다. 기본값은 `True`입니다.
- [선택 사항] `stt_model`: 각 끊긴 구간 주변의 에이전트 오디오를 전사하는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. [끊긴 스트림](metrics-dead-stream.md) 부분에 전달되며, 그러면 끝난 문장 뒤의 끊긴 구간은 세지 않습니다. 기본값은 `None`이며, 이때 해당 확인을 건너뜁니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. [끊긴 스트림](metrics-dead-stream.md#second-check)과 [갑작스러운 잘림](metrics-abrupt-cut-off.md#second-check) 부분에 전달되며, `"hybrid"`에서 이 부분들은 [각 문제를](metrics-voice-introduction.md#audio-decision-model) 세기 전에 오디오 결정 모델로 다시 확인합니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델이며, 같은 부분에 전달됩니다. 기본값은 `HumeDecisionModel()`입니다.

`model`, `async_mode`, `evaluation_template`는 이전 코드가 계속 작동하도록 여전히 받아들이지만 무시됩니다. 지속음과 오디오 클리핑은 항상 결정적입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AudioGlitchMetric`을 실행할 수도 있습니다.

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
    "turns_with_events": 3,
    "events": [
        {
            "type": "held_tone",
            "turn": 3,
            "role": "assistant",
            "offset_seconds": 1.48,
            "duration_seconds": 1.52,
            "start_time": 8.98,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "A tone was held for 1.5s",
            "position": "middle",
            "pitch_hz": 388.0,
            "periodicity": 0.993,
            "level_dbfs": -18.0,
            "jitter": 0.0,
            "glide": 0.0,
            "hold_ratio": 9.5,
            "pitch_ratio": 1.71,
            "metric": "Held Tone",
        },
        {
            "type": "dead_stream",
            "turn": 5,
            "role": "assistant",
            "offset_seconds": 1.0,
            "duration_seconds": 0.7,
            "start_time": 15.5,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Agent's audio went dead for 0.7s",
            "position": "middle",
            "runs_to_end": False,
            "metric": "Dead Stream",
        },
        {
            "type": "abrupt_cutoff",
            "turn": 7,
            "offset_seconds": 1.605,
            "duration_seconds": 0.02,
            "start_time": 21.805,
            "mark": "moment",
            "timing_source": "turn_timestamps",
            "description": "Agent's audio cut off abruptly",
            "metric": "Abrupt Cut-off",
        },
        {
            "type": "clipping",
            "turn": 7,
            "role": "assistant",
            "offset_seconds": 0.048,
            "duration_seconds": 1.577,
            "start_time": 20.248,
            "mark": "range",
            "timing_source": "turn_timestamps",
            "description": "Audio was clipped",
            "position": "start",
            "fraction": 0.0906,
            "metric": "Audio Clipping",
        },
    ],
    "skipped": [],
    "metrics": {
        "Held Tone": {"score": 0.8, "eligible_turns": 5, "turns_with_events": 1},
        "Dead Stream": {"score": 0.8, "eligible_turns": 5, "turns_with_events": 1},
        "Abrupt Cut-off": {"score": 0.8, "eligible_turns": 5, "turns_with_events": 1},
        "Audio Clipping": {"score": 0.8, "eligible_turns": 5, "turns_with_events": 1},
    },
}
```

| 필드 | 의미 |
| --- | --- |
| `metric` | 이벤트를 발생시킨 부분 |
| `metrics` | 각 부분 자체의 점수와 개수. 심사할 것이 없었던 부분은 `None`인 `score`와 `reason` |
| `dismissed_events` | 모든 부분에서 오디오 결정 모델이 기각한 문제의 수. `"hybrid"` 모드에서 기각한 것이 있을 때만 존재 |

각 이벤트는 그것을 발생시킨 부분에서 바뀌지 않고 그대로 전달되므로, 다른 필드는 해당 부분의 페이지에서 설명합니다. 어떤 부분이 디코딩하지 못한 클립은 `skipped` 아래에 나열됩니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 하나 이상의 부분이 표시한 응답의 수입니다. 점수는 어느 부분도 표시하지 않은 응답의 비율입니다.

## 계산 방법

`AudioGlitchMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Audio Glitch} = \frac{\text{Number of Agent Replies No Part Flagged}}{\text{Total Number of Agent Replies}}$$

### 에이전트 응답 세기

이 지표는 통화에 대해 네 가지 단일 문제 지표를 각각 기본 한도로 실행합니다.

| 부분 | 표시하는 에이전트 응답 |
| --- | --- |
| [지속음](metrics-held-tone.md) | 멈춰 버린 음이나 웅웅거리는 소리가 있음 |
| [끊긴 스트림](metrics-dead-stream.md) | 도중에 끊김 |
| [갑작스러운 잘림](metrics-abrupt-cut-off.md) | 에이전트가 다시 이어 간 스트림 잘림을 포함해 소리 도중에 멈춤 |
| [오디오 클리핑](metrics-audio-clipping.md) | 너무 커서 왜곡됨 |

어떤 부분이든 센 응답은 세고, 어떤 부분이든 표시한 응답은 표시합니다. 두 부분이 표시한 응답은 한 번만 셉니다. 심사할 것이 없는 부분은 제외하며, 심사할 것이 있는 부분이 하나도 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

![](../../../deepeval/media/voice/metrics-audio-glitch-1.svg)

위에서 턴 1에는 지속음이 있습니다. 턴 3은 클리핑되고 잘렸으므로 두 부분이 표시하지만 한 번만 셉니다. 응답 2개 중 2개가 표시되었습니다.

### 전체 통화 오디오

지속음, 끊긴 스트림, 오디오 클리핑은 턴별 오디오를 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다.

테스트 케이스에 턴별 오디오와 스테레오 전체 통화 오디오가 모두 있으면 전체 통화 오디오도 사용합니다. 끊긴 스트림은 이를 사용해 발신자가 말하고 있었는지 알아내고 `stt_model` 확인을 수행합니다. 갑작스러운 잘림은 여기에서 잘림을 읽으며, 각 잘림은 멈추기 전에 마지막으로 시작된 에이전트 턴에 반영됩니다. 테스트 케이스의 첫 에이전트 턴보다 앞선 잘림은 버립니다.

이를 위해서는 오디오가 있는 모든 턴에 `Audio.start_time`이 필요합니다. 하나라도 없으면 어느 부분도 전체 통화 오디오를 사용하지 않으며, 모든 부분이 턴별 오디오만 읽습니다.

### 예제 통화

다섯 에이전트 응답 중 세 개에 결함이 있고, 그중 하나에는 두 개가 있는 통화입니다.

![](../../../deepeval/media/voice/metrics-audio-glitch-2.svg)

| 에이전트 턴 | 상황 | 표시한 부분 |
| --- | --- | --- |
| 1 | 보통 말 | – |
| 3 | 388Hz의 1.5초짜리 삐 소리 | 지속음 |
| 5 | 응답 도중 0.7초의 완전한 무음 | 끊긴 스트림 |
| 7 | 전체가 클리핑되었고, 문장 중간에 최대 음량에서 멈춤 | 오디오 클리핑, 갑작스러운 잘림 |
| 9 | 보통 말 | – |
| **응답 5개** | | **3개 표시됨 → 2/5 = 0.4** |

## 자주 묻는 질문

??? question "점수가 바뀐 이유는 무엇인가요?"
    이 지표는 예전에 발신자와 에이전트를 가리지 않고 오디오가 있는 모든 턴을 심사했고, 이유는 LLM이 작성했습니다. 이제는 위의 단일 문제 지표를 결합하고, 에이전트의 응답만 심사하며, LLM 없이 고정된 이유를 작성합니다.

??? question "오디오 무결성과는 어떻게 다른가요?"
    둘 다 잘림과 클리핑 검사를 실행합니다. [AudioIntegrityMetric](metrics-audio-integrity.md)은 루프, 끊김, 무음 응답을 추가하고, 에이전트 오디오를 디코딩할 수 없으면 0점을 줍니다. 이 지표는 지속음과 끊긴 스트림을 추가하고, 디코딩할 수 없는 오디오는 대신 건너뜁니다.

??? question "전사가 잘못 적은 단어는 어떻게 되나요?"
    그것은 [TranscriptionAccuracyMetric](metrics-transcription-accuracy.md)의 일입니다. 전사 정확도는 "말이 잘못됨"을 다루고, 이 지표는 "소리가 잘못됨"을 다룹니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    LLM은 호출하지 않습니다. 기본적으로 모든 부분이 오디오에 대해 로컬에서 실행됩니다. `use_speech_detection`을 켜면 발신자가 언제 말하는지 듣기 위해 작은 Silero VAD 모델이 로컬에서 실행되므로 토큰 비용이 없습니다. `stt_model`을 사용하면 끊긴 스트림 부분이 각 끊긴 구간 주변의 에이전트 오디오를 전사합니다. `"hybrid"` 평가 모드에서는 끊긴 스트림과 잘림 부분이 발견한 각 문제를 오디오 결정 모델에도 보내며, 문제마다 유료 요청이 하나씩 발생합니다. 두 비용 모두 `evaluation_cost`에 더해집니다.
