<!-- 원문: https://deepeval.com/docs/metrics-response-latency | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 응답 지연 시간

`Voice` `Multi-turn` `Chatbot` `Referenceless`

응답 지연 시간 지표는 발신자가 말을 마친 뒤 침묵 속에 두지 않고 음성 에이전트가 **오래 기다리게 하지 않고 답하는지** 확인합니다. 제때 시작된 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `response-latency` (deepeval.com)](https://deepeval.com/docs/metrics-response-latency)

## 필수 인수

`ResponseLatencyMetric`을 사용하려면 다음 중 하나 이상이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 테스트 케이스의 `audio`. 전체 통화의 16비트 스테레오 WAV 녹음입니다\*
- 발신자와 에이전트의 턴에 있는 `audio`. 각각 `start_time`이 있어야 합니다

에이전트 턴에는 커넥터가 그 응답에 대해 기록한 응답 지연 시간인 `latency_ms`도 있을 수 있습니다. 턴별 오디오에서만 사용됩니다.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 16비트 스테레오 WAV여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시되며, MP3 같은 다른 형식의 오디오도 무시됩니다.

각각이 어떻게 사용되는지는 [계산 방법](#how-is-it-calculated)을 참고하세요.

## 사용법

`ResponseLatencyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import ResponseLatencyMetric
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

metric = ResponseLatencyMetric(threshold=0.8, max_latency_seconds=4)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `ResponseLatencyMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `max_latency_seconds`: 발신자가 말을 마친 때부터 에이전트가 말하기 시작할 때까지의 가장 긴 기다림을 초로 나타내는 정수입니다. 0보다 커야 합니다. 기본값은 `4`입니다.
- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음을 발신자로 오인하지 않으며, 배경 소음 때문에 기다림이 짧아지거나 길어지지 않습니다. 턴별 오디오에서는 에이전트의 음성을 찾는 데도 사용합니다. 기본값은 `True`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `ResponseLatencyMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

느린 각 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 3,
    "turns_with_events": 1,
    "events": [
        {
            "type": "slow_response",
            "duration_seconds": 4.8,
            "start_time": 10.0,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Agent took 4.8s to reply",
            "reply_start": 14.8,
            "response_delay_seconds": 4.8,
        }
    ],
    "skipped": [
        {"reply_start": 25.0, "error": "Agent started before the caller finished."}
    ],
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `reply_start` | 느린 응답이 시작된 때이며, 통화 시작부터의 초 |
| `response_delay_seconds` | 발신자가 그 응답을 기다린 시간 |
| `start_time` | 기다림이 시작되는 위치. 발신자가 말을 멈춘 때 |
| `duration_seconds` | 기다림이 지속된 시간이며, `response_delay_seconds`와 같음 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 시간을 잴 수 없었던 응답은 이유와 함께 `skipped` 아래에 나열됩니다. 턴별 오디오에서는 이벤트와 `skipped` 항목에 `reply_start` 대신 에이전트 턴의 인덱스인 `turn`이 있습니다.

`eligible_turns`는 시간을 잰 에이전트 응답의 수이고, `turns_with_events`는 그중 느렸던 응답의 수입니다. 점수는 느리지 않았던 응답의 비율입니다.

## 계산 방법

`ResponseLatencyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Response Latency} = \frac{\text{Number of Agent Replies Within the Wait Limit}}{\text{Total Number of Timed Agent Replies}}$$

전체 통화 오디오 대신 턴별 오디오를 사용하면, 발신자 클립 바로 뒤에 오는 각 에이전트 클립이 응답 하나이고, 각 클립 안에서 들리는 말은 `Audio.start_time`으로 통화 시계에 배치됩니다. 이벤트에는 `reply_start` 대신 에이전트 턴의 인덱스인 `turn`이 있습니다.

### 에이전트 응답 세기

![](../../../deepeval/media/voice/metrics-response-latency-1.svg)

응답은 발신자가 말한 뒤에 오는 [시간 측정 응답](metrics-voice-introduction.md#full-call-audio)입니다. 발신자가 소리를 내기 전에 말한 첫마디는 누구에게도 답하는 것이 아니므로 세지 않습니다. 대신 [첫 응답까지의 시간](metrics-time-to-first-response.md)이 그 시간을 잽니다.

### 지연 시간 기준

기다림은 발신자의 말이 끝나는 곳부터 에이전트의 말이 시작되는 곳까지입니다.

![](../../../deepeval/media/voice/metrics-response-latency-2.svg)

전체 통화 오디오에서 이는 두 채널 사이의 침묵이며, 턴의 `latency_ms`는 무시됩니다. 턴별 오디오에서는 에이전트 턴에 `latency_ms`가 있으면 그것이 기다림이고, 없으면 클립 사이에서 들리는 침묵을 사용합니다.

다음과 같으면 응답이 느린 것입니다.

| 검사 | 규칙 |
| --- | --- |
| 기다림 | `max_latency_seconds`를 초과하며, 기본값은 4초 |
| 겹침 | 발신자가 마치기 최대 0.5초 전에 에이전트가 시작하면 기다림이 없는 것으로 셉니다 |

다음과 같으면 응답의 시간을 재지 않고 `skipped` 아래에 나열합니다.

- 발신자가 마치기 0.5초보다 더 전에 에이전트가 시작한 경우. 이는 대신 [에이전트 끼어들기](metrics-agent-interruption.md)가 심사합니다.
- 턴별 오디오에서, 발신자나 에이전트의 클립을 디코딩할 수 없는 경우, 또는
- 턴별 오디오에서, 두 클립이 맞닿아 있고 만나는 지점까지 말이 이어지며 `latency_ms`가 없어 침묵을 들을 수 없는 경우.

셀 것이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    사람들은 약 0.2초 만에 서로에게 답하며, 약 1초를 넘는 침묵을 두는 일이 드뭅니다. 음성 에이전트는 전사하고 생각하고 말하기까지 해야 하므로 기본값은 4초를 허용합니다. 사람 검토자가 레이블링한 실제 전화 통화에서 4초가 검토자의 판단과 가장 잘 맞았으며, 2초는 거의 모든 통화를 표시했습니다.

### 예제 통화

에이전트가 때때로 늦게 답하는 통화입니다. 각 행은 에이전트 응답 하나와 발신자가 기다린 시간입니다.

![](../../../deepeval/media/voice/metrics-response-latency-3.svg)

| 에이전트 응답 | 기다림 | 느린지 여부 |
| --- | --- | --- |
| 0.2초 | 발신자가 말하기 전의 인사 | 세지 않음 |
| 5.4초 | 0.8초 | 아니요 |
| 14.8초 | 4.8초 | **예** |
| 20.6초 | 1.2초 | 아니요 |
| 25.0초 | 발신자가 마치기 1.2초 전에 시작함 | 건너뜀 |
| **응답 3개** | | **느린 응답 1개 → 2/3 = 0.67** |

## 자주 묻는 질문

??? question "latency_ms와 오디오 중 무엇이 우선하나요?"
    스테레오 전체 통화 오디오가 있으면 항상 오디오가 우선하고 `latency_ms`는 무시됩니다. 턴별 오디오에서는 에이전트 턴에 `latency_ms`가 있으면 그것이 우선하고, 클립 사이에서 들리는 침묵은 그 값이 없는 턴에만 사용합니다.

??? question "턴 교대 자연스러움과는 어떻게 다른가요?"
    [TurnTakingNaturalnessMetric](metrics-turn-taking-naturalness.md)은 이 지표를 두 종류의 끼어들기 및 응답 지연 일관성과 함께 실행하고, 그중 어느 것도 표시하지 않은 에이전트 응답의 비율로 점수를 매깁니다. 이 지표는 발신자가 너무 오래 기다렸는지만 확인합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 각 화자가 언제 말하고 있는지만 읽으므로 모델 비용이나 토큰 비용이 없습니다. `use_speech_detection`을 켜면 작은 Silero VAD 모델을 로컬에서 실행합니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 발신자의 오디오는 발신자가 언제 말을 멈췄는지 아는 데만 사용합니다. 에이전트만 심사합니다.
