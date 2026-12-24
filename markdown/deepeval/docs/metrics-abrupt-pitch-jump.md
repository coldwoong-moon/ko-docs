<!-- 원문: https://deepeval.com/docs/metrics-abrupt-pitch-jump | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 급격한 음높이 도약

`Voice` `Multi-turn` `Chatbot` `Referenceless`

급격한 음높이 도약 지표는 음성 에이전트의 목소리가 **갈라지거나 삑 하고 튀는지**, 즉 사람의 목소리가 움직일 수 있는 것보다 빠르게 그 목소리의 평소 범위 위로 음높이가 갑자기 뛰는지 확인합니다. 도약이 없는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `abrupt-pitch-jump` (deepeval.com)](https://deepeval.com/docs/metrics-abrupt-pitch-jump)

## 필수 인수

`AbruptPitchJumpMetric`을 사용하려면 다음이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 응답마다 클립 하나씩 에이전트의 턴에 있는 `audio`, 또는 테스트 케이스에 있는 전체 통화의 스테레오 녹음\*

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`AbruptPitchJumpMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AbruptPitchJumpMetric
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

metric = AbruptPitchJumpMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `AbruptPitchJumpMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `eval_mode`: `"deterministic"` 또는 `"hybrid"`입니다. `"hybrid"`에서는 각 도약 후보를 세기 전에 [오디오 결정 모델이 듣습니다](#second-check). 기본값은 구성된 음성 평가 모드입니다(설정하지 않으면 `"deterministic"`).
- [선택 사항] `audio_decision_model`: `"hybrid"` 모드에서 두 번째 확인을 수행하는 모델입니다. 기본값은 `HumeDecisionModel()`입니다.

갈라짐은 취향의 문제가 아니라 결함이므로 도약 한도는 고정되어 있습니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `AbruptPitchJumpMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

각 음높이 도약은 `score_breakdown`에 별도의 이벤트로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 4,
    "turns_with_events": 1,
    "events": [
        {
            "type": "pitch_jump",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Pitch jumped abruptly to 6 semitones above the voice's usual range",
            "pitch_hz": 365.4,
            "offset_seconds": 0.96,
            "duration_seconds": 0.08,
            "start_time": 9.46,
            "mark": "moment",
        }
    ],
    "skipped": [{"turn": 9, "error": "Reply has no voiced speech."}],
}
```

| 필드 | 의미 |
| --- | --- |
| `offset_seconds` | 도약의 위치이며, 턴의 클립 시작부터의 초. 단계 바로 앞의 40ms |
| `duration_seconds` | 항상 0.08이며, 단계 양쪽의 40ms |
| `pitch_hz` | 목소리가 도약한 음높이이며, 단위는 Hz. `"deterministic"` 평가 모드에만 있음 |

올라가는 단계만 세므로, 올라갔다가 다시 내려오는 갈라짐은 이벤트 하나입니다. 유성음이 없는 응답이나 디코딩할 수 없는 오디오는 `skipped` 아래에 나열됩니다.

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 도약이 하나 이상 있었던 응답의 수입니다. 점수는 도약이 없었던 응답의 비율입니다.

## 계산 방법

`AbruptPitchJumpMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Abrupt Pitch Jump} = \frac{\text{Number of Agent Replies Without a Pitch Jump}}{\text{Total Number of Scored Agent Replies}}$$

이 지표는 에이전트 클립을 한 번에 하나씩 턴별 오디오로 읽거나, 오디오가 있는 턴이 없으면 스테레오 전체 통화 오디오에서 잘라 낸 응답을 읽습니다. 발신자의 턴은 절대 확인하지 않습니다. 도약이 몇 번 있든 응답은 많아야 한 번만 도약이 있는 것으로 셉니다.

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-abrupt-pitch-jump-1.svg)

이 지표는 클립의 40ms마다 70~500Hz 사이에서 음높이를 추적하고, 거의 무음이거나 음높이가 분명하지 않은 구간("s"나 "f" 소리 등)을 제외합니다. 남은 것이 유성음입니다. 유성음이 조금이라도 있는 응답에 점수를 매깁니다.

### 음높이 도약 기준

![](../../../deepeval/media/voice/metrics-abrupt-pitch-jump-2.svg)

도약은 한 40ms 프레임에서 바로 다음 프레임으로 가는 음높이의 단계입니다.

| 검사 | 규칙 |
| --- | --- |
| 단계 크기 | 앞의 안정된 음높이와 뒤의 안정된 음높이 사이가 6반음 이상 |
| 앞이 안정됨 | 각각 바로 앞 프레임에서 3반음 이내인 프레임이 5개(200ms) 이상 |
| 뒤가 안정됨 | 같은 방식으로 프레임이 5개 이상 |
| 공백 없음 | 두 프레임이 바로 이어지며, 그 사이에 무성 프레임이 없음 |
| 평소 범위 위 | 도착한 음높이가 그 목소리의 평소 범위 상단보다 1반음 이상 높음. 평소 범위 상단은 통화의 모든 응답에서 에이전트의 목소리가 95%의 시간 동안 그 아래에 머무르는 음높이 |

40ms 안의 6반음 단계는 초당 150반음이며, 화자가 의도적으로 낼 수 있는 가장 빠른 음높이 변화의 약 2.5배입니다. 마지막 검사는 목소리의 범위를 벗어나 위로 올라가는 단계만 남깁니다. 범위 안의 단계는 목소리가 보통 움직이는 방식이며, 갈라짐이 돌아오는 것과 같은 내려가는 단계는 절대 범위 위에 도착하지 않습니다.

유성음이 있는 에이전트 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

### 두 번째 확인

[하이브리드 평가 모드](metrics-voice-introduction.md#audio-decision-model)에서는 지표가 더 넓은 그물을 던지고 오디오 결정 모델이 결정하게 합니다. 강세가 있는 단어는 갈라짐처럼 위로 올라가며, 듣는 이만이 둘을 구분할 수 있습니다. 그래서 위의 규칙 대신, 120ms 동안 유지되고 목소리 범위의 상위 10분의 1에 도착하는 6반음 이상의 올라가는 단계가 모두 후보가 됩니다. 모델은 [전체 통화 오디오](metrics-voice-introduction.md#full-call-audio)가 있으면 거기에서, 없으면 턴 자체의 클립에서 각 후보 주변의 **에이전트** 오디오를 약 5초 듣고 다음 질문을 받습니다.

> 화자의 목소리가 마치 오작동하거나 갈라진 것처럼 갑자기 다른 음높이로 튀는가?

모델이 "예"보다 "아니요"일 가능성이 높다고 판단하면 후보가 기각되고 점수에 불리하게 반영되지 않습니다. 모델이 남겨 둔 후보는 "Pitch jumped abruptly"라는 설명과 함께, `pitch_hz` 없이 보고됩니다. 모델에 연결할 수 없으면 위의 규칙이 표시할 후보만 여전히 셉니다.

### 예제 통화

에이전트 응답이 다섯 개 있는 통화입니다. 하나는 400ms 동안 위로 갈라지고, 하나는 400ms 동안 아래로 내려가며, 하나는 무음입니다. 각 행은 에이전트 응답 하나와 도약 여부입니다.

![](../../../deepeval/media/voice/metrics-abrupt-pitch-jump-3.svg)

| 에이전트 턴 | 상황 | 도약 여부 |
| --- | --- | --- |
| 1 | 보통 말 | 아니요 |
| 3 | 끌던 모음이 1.0초에 8반음 뛰어 365Hz로 올라갔다가 1.4초에 다시 내려옴 | **예** (올라가는 단계에 대해 이벤트 1개) |
| 5 | 끌던 모음이 1.0초에 8반음 떨어졌다가 1.4초에 다시 올라옴 | 아니요, 평소 범위 위로 올라가지 않음 |
| 7 | 일정하게 끄는 모음 | 아니요 |
| 9 | 무음, 유성음 없음 | 건너뜀 |
| **응답 4개** | | **도약이 있는 응답 1개 → 3/4 = 0.75** |

## 자주 묻는 질문

??? question "음높이 변화와는 어떻게 다른가요?"
    [PitchVariationMetric](metrics-pitch-variation.md)은 응답 전체에서 음높이가 얼마나 넓게 움직이는지 보고 한 번의 급등은 무시합니다. 이 지표는 급등 자체를 찾으므로, 갈라진 단어 하나는 이 지표에서만 실패합니다.

??? question "갈라짐을 놓칠 수 있나요?"
    네. 음높이가 갑자기 떨어지는 것은 목소리의 평소 범위 위에 도착할 수 없으므로 절대 세지 않습니다. 200ms보다 짧은 갈라짐이나 범위 안에 머무르는 갈라짐도 마찬가지입니다. `"hybrid"` 평가 모드에서는 더 짧은 올라가는 단계도 오디오 결정 모델에 보냅니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    기본적으로는 아닙니다. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다. `"hybrid"` 평가 모드에서는 각 도약 후보를 오디오 결정 모델이 확인하며, 후보마다 유료 요청이 하나씩 발생합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
