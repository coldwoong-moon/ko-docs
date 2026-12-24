<!-- 원문: https://deepeval.com/docs/metrics-time-to-first-response | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 첫 응답까지의 시간

`Voice` `Multi-turn` `Chatbot` `Referenceless`

첫 응답까지의 시간 지표는 통화가 연결된 뒤 회선을 침묵 상태로 두지 않고 음성 에이전트가 **발신자에게 신속하게 인사하는지** 확인합니다. 첫 응답이 제때 왔으면 1을, 그렇지 않으면 0을 반환합니다.

[오디오 샘플: `time-to-first-response` (deepeval.com)](https://deepeval.com/docs/metrics-time-to-first-response)

## 필수 인수

`TimeToFirstResponseMetric`을 사용하려면 다음 중 하나 이상이 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 테스트 케이스의 `audio`. 전체 통화의 16비트 스테레오 WAV 녹음입니다\*
- 턴에 있는 `audio`. 각각 통화가 연결된 때부터의 초를 나타내는 `start_time`이 있어야 합니다

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 16비트 스테레오 WAV여야 합니다. 모노 전체 통화 오디오는 두 목소리를 구분할 수 없으므로 무시되며, MP3 같은 다른 형식의 오디오도 무시됩니다.

테스트 케이스에 전체 통화 오디오가 있으면 그것을 사용하고 턴의 오디오는 무시합니다. 각각이 어떻게 사용되는지는 [계산 방법](#how-is-it-calculated)을 참고하세요.

## 사용법

`TimeToFirstResponseMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import TimeToFirstResponseMetric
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

metric = TimeToFirstResponseMetric(max_wait_seconds=3)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `TimeToFirstResponseMetric`에만 있는 선택적 매개변수가 **2개** 있습니다.

- [선택 사항] `max_wait_seconds`: 에이전트의 첫 응답까지의 가장 긴 기다림을 초로 나타내는 정수입니다. 0보다 커야 합니다. 기본값은 `3`입니다.
- [선택 사항] `use_speech_detection`: `True`로 설정하면 [음성이 감지](metrics-voice-introduction.md#speech-detection)될 때만 발신자가 말하는 것으로 세는 불리언입니다. 따라서 배경 소음을 발신자의 첫마디로 오인하지 않습니다. 에이전트 쪽에서는 어떤 소리든 첫 응답으로 셉니다. 기본값은 `True`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `TimeToFirstResponseMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

느린 첫 응답은 `score_breakdown`에 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 1,
    "turns_with_events": 1,
    "events": [
        {
            "type": "slow_first_response",
            "duration_seconds": 3.4,
            "start_time": 1.6,
            "mark": "range",
            "timing_source": "call_recording",
            "description": "Agent took 3.4s to first respond",
            "reply_start": 5.0,
            "first_response_seconds": 3.4,
        }
    ],
    "skipped": [],
    "timing_source": "call_recording",
}
```

| 필드 | 의미 |
| --- | --- |
| `reply_start` | 에이전트가 처음 소리를 낸 때이며, 통화 시작부터의 초 |
| `first_response_seconds` | 기다림의 길이 |
| `start_time` | 기다림이 시작되는 위치. 통화의 시작 또는 발신자의 첫마디의 끝. 턴별 오디오에서는 항상 0 |
| `duration_seconds` | 기다림이 지속된 시간이며, `first_response_seconds`와 같음 |

모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다. 턴별 오디오에서는 이벤트에 `reply_start` 대신 인사 턴의 인덱스인 `turn`이 있습니다.

`eligible_turns`는 에이전트의 첫 응답 하나이므로 항상 1이고, `turns_with_events`는 그것이 느렸을 때 1이며, 이때 점수는 0이 됩니다.

## 계산 방법

`TimeToFirstResponseMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Time to First Response} = \begin{cases} 1 & \text{if the first response starts within the wait limit} \\ 0 & \text{otherwise} \end{cases}$$

전체 통화 오디오 대신 턴별 오디오를 사용하면, 첫 응답은 에이전트의 모든 클립에서 처음 나는 소리이며 `Audio.start_time`으로 통화 시계에 배치됩니다. 기다림은 항상 통화가 연결된 순간으로 간주하는 그 시계의 0부터 첫 소리까지이므로, 소리로 시작하는 `start_time=4.0`인 에이전트 클립은 4초의 기다림입니다. 누가 먼저 말했는지는 기다림의 시작을 옮기지 않습니다. 에이전트의 첫 소리보다 발신자의 말이 먼저 시작되면 대신 지표를 건너뜁니다. 이벤트에는 `reply_start` 대신 인사 턴인 `turn`이 있습니다.

### 첫 응답 찾기

![](../../../deepeval/media/voice/metrics-time-to-first-response-1.svg)

전체 통화 오디오에서 첫 응답은 에이전트 채널에서 에이전트가 처음 내는 소리이며, 기다림은 누가 먼저 말했는지에 따라 다릅니다.

- **에이전트가 먼저 말하는 경우:** 전체 통화 오디오의 시작부터 에이전트의 첫 소리까지입니다.
- **발신자가 `max_wait_seconds` 이내에 먼저 말하는 경우:** 발신자의 첫마디가 끝난 때부터 에이전트의 첫 소리까지이며, 그 말이 끝나기 전에 에이전트가 시작하면 0입니다. 위의 다이어그램에서처럼 0.5초 미만의 멈춤은 첫마디를 끝내지 않습니다.
- **발신자가 먼저 말하지만 `max_wait_seconds`가 지난 뒤에야 말하는 경우:** 발신자가 끝내 오지 않은 인사를 침묵 속에서 기다린 것입니다. 기다림은 전체 통화 오디오의 시작부터 발신자의 첫마디까지이므로 항상 너무 깁니다.

### 기다림 기준

| 검사 | 규칙 |
| --- | --- |
| 기다림 | `max_wait_seconds`를 초과하며, 기본값은 3초 |

전체 통화 오디오에서 에이전트가 소리를 내지 않거나, 턴별 오디오에서 통화에 시간이 있는 오디오가 없거나, 오디오 턴에 `start_time`이 없거나, 발신자가 먼저 말하면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats). 발신자가 먼저 말한 경우에는 에이전트가 인사할 것으로 기대되지 않았기 때문입니다.

!!! note "Note"
    기본값 3초는 연결된 뒤 회선이 얼마나 오래 조용할 수 있는지에 대한 실용적인 허용치이며, 발표된 표준이 아닙니다. [응답 지연 시간](metrics-response-latency.md)의 4초 한도와는 별개입니다. 전화 환경에 맞게 조정하세요.

### 예제 통화

발신자가 먼저 인사하는, 시작이 느린 통화입니다.

![](../../../deepeval/media/voice/metrics-time-to-first-response-2.svg)

| 첫 응답 | 기다림 | 느린지 여부 |
| --- | --- | --- |
| 5.0초, 발신자의 인사가 1.6초에 끝난 뒤 | 3.4초 | **예** |
| **응답 1개** | | **느림 → 0** |

## 자주 묻는 질문

??? question "발신자가 먼저 말하면 통화를 건너뛰는 이유는 무엇인가요?"
    턴별 오디오에서 발신자가 먼저 말했다면 에이전트가 인사할 것으로 기대되지 않았다는 뜻이므로 시간을 잴 것이 없습니다. 대신 [ResponseLatencyMetric](metrics-response-latency.md)이 에이전트의 답을 기다린 시간을 잽니다. 전체 통화 오디오에서는, 통화가 연결된 뒤 `max_wait_seconds` 이내에 발신자가 말했다면 대신 발신자의 첫마디가 끝난 때부터 기다림을 잽니다.

??? question "턴 교대 자연스러움과는 어떻게 다른가요?"
    [TurnTakingNaturalnessMetric](metrics-turn-taking-naturalness.md)은 통화가 어떻게 시작되는지 보지 않습니다. 이 지표는 에이전트의 첫마디 전의 침묵만 확인합니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 각 화자가 언제 말하고 있는지만 읽으므로 모델 비용이나 토큰 비용이 없습니다. `use_speech_detection`을 켜면 작은 Silero VAD 모델을 로컬에서 실행합니다.
