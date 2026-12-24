<!-- 원문: https://deepeval.com/docs/metrics-agent-interruption | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 끼어들기

`Voice` `Multi-turn` `Chatbot` `Referenceless`

에이전트 끼어들기 지표는 음성 에이전트가 **발신자의 말 위로 말하기 시작하는지** 확인합니다. 발신자가 말할 때 시작했다가 물러나는 잘못된 시작(false start)이거나, 계속 말하는 겹쳐 말하기(talk-over)입니다. 에이전트가 말하기 시작한 횟수 중 아무에게도 끼어들지 않은 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `agent-interruption` (deepeval.com)](https://deepeval.com/docs/metrics-agent-interruption)

## 필수 인수

`AgentInterruptionMetric`을 사용하려면 다음 중 하나 이상이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 테스트 케이스의 `audio`. 전체 통화의 16비트 스테레오 WAV 녹음입니다\*
- 발신자와 에이전트의 턴에 있는 `audio`. 각각 `start_time`이 있어야 합니다

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 16비트 스테레오 WAV여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시되며, MP3 같은 다른 형식의 오디오도 무시됩니다.

각각이 어떻게 사용되는지는 [계산 방법](#how-is-it-calculated)을 참고하세요.

## 사용법

`AgentInterruptionMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AgentInterruptionMetric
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

metric = AgentInterruptionMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AgentInterruptionMetric`에만 있는 선택적 매개변수가 **4개** 있습니다.

- [선택 사항] `max_caller_silence_seconds`: [충돌](#interruption-criteria)을 잘못된 시작으로 세지 않고 용인하려면 발신자가 얼마나 오래 침묵했어야 하는지 초로 나타내는 정수입니다. 긴 침묵 뒤에는 에이전트가 그것을 채울 것으로 기대되기 때문입니다. 0보다 커야 합니다. 기본값은 `4`입니다.
- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음을 발신자로 오인하지 않습니다. 턴별 오디오에서는 에이전트의 음성을 찾는 데도 사용합니다. 기본값은 `True`입니다.
- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 끼어들기가 집계되기 전에 [오디오 결정 모델의 재확인](#second-check)을 거칩니다. 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AgentInterruptionMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

에이전트가 끼어든 각 시작은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 5,
    "turns_with_events": 2,
    "events": [
        {
            "type": "false_start",
            "duration_seconds": 1.0,
            "start_time": 10.8,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Agent started over the caller, then stopped",
            "reply_start": 10.8,
            "agent_seconds": 1.0,
            "overlap_seconds": 1.0,
        },
        {
            "type": "talk_over",
            "duration_seconds": 2.0,
            "start_time": 17.6,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Agent talked over the caller for 2.0s",
            "reply_start": 17.6,
            "agent_seconds": 3.0,
            "overlap_seconds": 2.0,
        },
    ],
    "skipped": [],
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `type` | 잘못된 시작 또는 겹쳐 말하기. 둘 다 해당하면 잘못된 시작 |
| `reply_start` | 에이전트가 시작한 때이며, 통화 시작부터의 초 |
| `agent_seconds` | 에이전트가 계속 말한 시간 |
| `overlap_seconds` | 그중 발신자도 말하고 있었던 시간 |
| `start_time` | 둘이 동시에 말하기 시작한 위치 |
| `duration_seconds` | 둘이 동시에 말한 시간. 그 안에서 발신자가 말하지 않았으면 에이전트의 구간 전체 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 턴별 오디오에서는 이벤트에 `reply_start` 대신 에이전트 턴의 인덱스인 `turn`이 있습니다.

`eligible_turns`는 확인한 에이전트 시작의 수이고, `turns_with_events`는 그중 발신자에게 끼어든 시작의 수입니다. 점수는 끼어들지 않은 시작의 비율입니다.

## 계산 방법

`AgentInterruptionMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Agent Interruption} = \frac{\text{Number of Agent Starts Without an Interruption}}{\text{Total Number of Agent Starts}}$$

전체 통화 오디오 대신 턴별 오디오를 사용하면, 지표는 각 클립 안의 말을 찾아 클립의 `Audio.start_time`으로 통화 시계에 배치한 다음, 같은 방식으로 시작을 찾습니다. 이벤트에는 `reply_start` 대신 에이전트 턴의 인덱스인 `turn`이 있습니다.

### 에이전트 시작 세기

![](../../../deepeval/media/voice/metrics-agent-interruption-1.svg)

시작은 [시간 측정 응답](metrics-voice-introduction.md#full-call-audio), 즉 에이전트가 자신의 침묵 최소 1초 뒤에 말하기 시작하는 것입니다. 발신자가 소리를 내기 전에 말한 에이전트의 첫마디는 세지 않습니다. 발신자가 통화를 시작하면 에이전트의 첫 시작도 다른 시작과 같이 확인합니다.

### 끼어들기 기준

![](../../../deepeval/media/voice/metrics-agent-interruption-2.svg)

에이전트의 시작은 **잘못된 시작** 이거나 **겹쳐 말하기** 일 때 끼어들기입니다.

- **잘못된 시작:** 발신자가 이미 말하고 있거나 에이전트보다 0.5초 이내로 늦게 시작하고, 에이전트가 1.5초 안에 멈춥니다.
- **겹쳐 말하기:** 발신자가 이미 말하고 있고, 에이전트가 계속 말하는 동안 1초 이상 소리를 냅니다.

| 검사 | 규칙 |
| --- | --- |
| 발신자가 이미 말하고 있음 | 에이전트가 시작하기 전 0.3초 중 0.2초 이상에서 발신자의 소리가 있음 |
| 충돌 | 에이전트보다 0.5초 이내로 늦게 발신자가 시작함 |
| 물러남 | 에이전트가 1.5초 안에 멈춤 |
| 겹쳐 말함 | 에이전트의 구간 동안 발신자의 소리가 1초 이상 |

충돌 전에 발신자가 `max_caller_silence_seconds`(기본값 4초)보다 오래 침묵했다면, 에이전트가 긴 침묵을 채울 것으로 기대되므로 잘못된 시작으로 세지 않습니다. 이는 겹쳐 말하기나, 발신자가 이미 말하는 동안 시작하는 에이전트를 용인하는 이유가 되지는 않습니다.

둘이 서로 0.5초 이내에 시작하면 그 순간은 이 지표에 속합니다. 에이전트가 그보다 오래 말한 뒤에 발신자가 끼어드는 것은 [사용자 끼어들기](metrics-user-interruption.md)가 심사하므로, 둘이 같은 순간을 표시하는 일은 없습니다.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    0.5초의 범위, 1.5초의 멈춤, 1초의 겹침은 사람이 레이블링한 전화 통화를 바탕으로 정했으며, 검토자들은 발신자가 약 4초 동안 침묵한 뒤에 말한 에이전트도 용인했습니다.

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 각 끼어들기를 세기 전에 다시 확인합니다. 오디오 결정 모델은 에이전트가 끼어들었을 때 발신자가 정말로 말하고 있었는지 확인하기 위해 그 주변에서 **발신자의** 오디오를 약 5초 듣고 다음 질문을 받습니다.

> 이 클립에 배경 소음, 숨소리, 침묵만 있는 것이 아니라 사람이 말하고 있는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 끼어들기가 기각되고 점수에 불리하게 반영되지 않습니다.

### 예제 통화

에이전트가 때때로 발신자의 말 위로 시작하는 통화입니다. 각 행은 에이전트 시작 하나와 발신자에게 끼어들었는지 여부입니다.

![](../../../deepeval/media/voice/metrics-agent-interruption-3.svg)

| 에이전트 시작 | 발신자가 하고 있던 것 | 끼어들기 여부 |
| --- | --- | --- |
| 0.2초 | 아직 말하지 않음 | 세지 않음 |
| 5.8초 | 5.0초에 마침 | 아니요 |
| 10.8초 | 말하는 중. 에이전트가 1.0초 뒤에 멈춤 | **예** (잘못된 시작) |
| 13.0초 | 12.0초에 마침 | 아니요 |
| 17.6초 | 말하는 중. 둘이 2.0초 동안 함께 말함 | **예** (겹쳐 말하기) |
| 22.0초 | 19.6초에 마침 | 아니요 |
| **시작 5번** | | **끼어들기 2번 → 3/5 = 0.6** |

## 자주 묻는 질문

??? question "턴의 타임스탬프가 부정확하면 어떻게 하나요?"
    스테레오 전체 통화 오디오를 테스트 케이스의 `audio`로 첨부하면 지표가 턴의 타임스탬프를 무시합니다. 턴별 오디오에서는 지표가 클립 안의 말을 들으므로 클립 가장자리의 침묵은 괜찮습니다. 하지만 `start_time`이 틀리면 여전히 말의 위치가 옮겨져, 일어나지 않은 끼어들기를 보고할 수 있습니다. 조치하기 전에 표시된 순간을 들어 보세요.

??? question "턴 교대 자연스러움과는 어떻게 다른가요?"
    [TurnTakingNaturalnessMetric](metrics-turn-taking-naturalness.md)은 이 지표를 응답 지연 시간, 사용자 끼어들기, 응답 지연 일관성과 함께 실행하고, 그중 어느 것도 표시하지 않은 에이전트 응답의 비율로 점수를 매깁니다. 이 지표는 에이전트가 발신자의 말 위로 시작하는지만 확인합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 각 화자가 언제 말하고 있는지만 읽으므로 모델 비용이나 토큰 비용이 없습니다. `use_speech_detection`을 켜면 작은 Silero VAD 모델을 로컬에서 실행합니다. `"hybrid"` 평가 모드에서는 각 끼어들기를 오디오 결정 모델도 확인하며, 끼어들기마다 유료 요청이 하나씩 발생합니다.
