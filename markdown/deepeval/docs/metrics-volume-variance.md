<!-- 원문: https://deepeval.com/docs/metrics-volume-variance | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음량 변동

`Voice` `Multi-turn` `Chatbot` `Referenceless`

음량 변동 지표는 크게 시작해 웅얼거림으로 잦아드는 문장이나 갈수록 커지는 문장처럼 음성 에이전트의 음량이 **응답 안에서 서서히 달라지는지** 확인합니다. 음량을 일정하게 유지하는 에이전트 응답의 비율을 0과 1 사이로 반환합니다.

[오디오 샘플: `volume-variance` (deepeval.com)](https://deepeval.com/docs/metrics-volume-variance)

## 필수 인수

`VolumeVarianceMetric`을 사용하려면 `audio`가 에이전트의 턴에 있거나 테스트 케이스에 전체 통화의 스테레오 녹음으로 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다\*.

\* 전체 통화 오디오는 발신자와 에이전트가 별도의 채널에 있는 스테레오여야 하며, 오디오가 있는 턴이 없을 때만 사용됩니다. 이때 각 에이전트 응답은 첫 소리부터 발신자가 말할 때까지 [에이전트의 채널에서 듣습니다](metrics-voice-introduction.md#full-call-audio).

## 사용법

`VolumeVarianceMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import VolumeVarianceMetric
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

metric = VolumeVarianceMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `VolumeVarianceMetric`에만 있는 선택적 매개변수가 **1개** 있습니다.

- [선택 사항] `max_drift_db`: 응답의 음량이 시작부터 끝까지 얼마나 커지거나 작아져도 되는지 dB로 나타내는 정수입니다. `0`보다 커야 합니다. 기본값은 `15`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `VolumeVarianceMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

`score_breakdown`에 무엇이 들어 있는지는 [이벤트](#events)를 참고하세요.

## 이벤트

음량이 서서히 달라진 각 응답은 `score_breakdown`에 이벤트 하나로 나타납니다. 다음은 [예제 통화](#example-call)가 반환하는 결과입니다.

```python
{
    "eligible_turns": 3,
    "turns_with_events": 1,
    "events": [
        {
            "type": "volume_drift",
            "turn": 3,
            "timing_source": "turn_timestamps",
            "description": "Volume faded 17 dB during the reply",
            "drift_db": -17.2,
            "offset_seconds": 0.0,
            "duration_seconds": 7.0,
            "start_time": 12.5,
            "mark": "whole_reply",
        }
    ],
    "skipped": [
        {
            "turn": 5,
            "error": "Reply has under 6 seconds of speech to follow.",
        }
    ],
}
```

| 필드 | 의미 |
| --- | --- |
| `drift_db` | 응답 전체에서 음량이 변한 정도이며, 단위는 dB. 작아지면 음수, 커지면 양수 |

각 이벤트는 응답 전체를 나타내므로 `offset_seconds`는 0이고 `duration_seconds`는 클립의 길이입니다. 너무 짧거나, 무음이거나, 디코딩할 수 없는 응답은 `skipped` 아래에 나열됩니다. 모든 이벤트에는 `mark`와 `description` 같은 [모든 음성 이벤트가 공유하는 필드](metrics-voice-introduction.md#events)도 있습니다.

`eligible_turns`는 집계한 에이전트 응답의 수이고, `turns_with_events`는 그중 음량이 달라진 응답의 수입니다. 점수는 달라지지 않은 응답의 비율입니다.

## 계산 방법

`VolumeVarianceMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Volume Variance} = \frac{\text{Number of Agent Replies Without a Volume Drift}}{\text{Total Number of Agent Replies}}$$

### 점수를 매기는 응답

![](../../../deepeval/media/voice/metrics-volume-variance-1.svg)

각 응답을 1초 윈도로 자릅니다. 말이 0.3초 이상(약 −41dBFS 이상인 20ms 프레임 15개) 들어 있으면 윈도를 유지합니다. 단어의 끝부분처럼 말이 더 적은 윈도는 제외하며, 1초 미만인 마지막 윈도도 제외합니다.

응답이 다음과 같으면 건너뜁니다.

- 유지된 윈도가 6개 미만인 경우. 꾸준한 변화를 보통의 오르내림과 구분하려면 몇 초가 필요하기 때문입니다. 또는
- 들리는 소리가 전혀 없는 경우. 이는 대신 [무음 응답](metrics-silent-reply.md)이 보고합니다.

### 변화 기준

![](../../../deepeval/media/voice/metrics-volume-variance-2.svg)

| 검사 | 규칙 |
| --- | --- |
| 윈도 레벨 | 윈도에서 가장 큰 20ms 프레임 5개의 중앙값이므로, 멈춤이 레벨을 끌어내리지 않습니다 |
| 꾸준한 추세 | 윈도 레벨이 한 방향으로 계속 움직입니다. 시간과의 순위 상관이 위로든 아래로든 0.8 이상입니다. 그렇지 않으면 변화는 0입니다 |
| 변화 | 유지된 첫 윈도부터 마지막 윈도까지의 추세이며, 모든 윈도 쌍 사이 기울기의 중앙값을 사용합니다 |
| 달라짐 | 변화가 어느 방향으로든 `max_drift_db`(15dB)를 초과합니다 |

추세 검사 때문에, 내려갔다가 돌아오는 응답이나 문장에 따라 오르내리는 응답은 아무리 크게 내려가더라도 변화가 없습니다. 계속 이어지는 감소나 증가만 측정하며, 기울기의 중앙값은 유별난 윈도 하나가 추세를 기울이지 못하게 합니다.

추세를 따라갈 만큼 긴 응답이 없으면 지표를 [건너뜁니다](metrics-voice-introduction.md#supported-audio-formats).

!!! note "Note"
    10dB의 변화는 목소리를 대략 절반 또는 두 배 크기로 들리게 합니다. 기본값 15dB는 그보다 크므로, 청취자가 놓칠 수 없는 감소나 증가만 표시됩니다.

### 예제 통화

에이전트 응답 하나는 꾸준히 작아지고, 하나는 중간에 내려갔다가 돌아오며, 하나는 추세를 따라가기에 너무 짧은 통화입니다.

![](../../../deepeval/media/voice/metrics-volume-variance-3.svg)

| 에이전트 턴 | 변화 | 달라졌는지 여부 |
| --- | --- | --- |
| 1 | 0.0dB | 아니요 |
| 3 | −17.2dB | **예** |
| 5 | 윈도 6개 미만 | 건너뜀 |
| 7 | 0.0dB, 꾸준한 추세 없음 | 아니요 |
| **응답 3개** | | **1개 달라짐 → 2/3 = 0.67** |

## 자주 묻는 질문

??? question "음량과는 어떻게 다른가요?"
    [LoudnessMetric](metrics-loudness.md)은 응답의 전체 레벨이 범위 안에 있는지 확인합니다. 이 지표는 응답 안에서 레벨이 일정하게 유지되는지 확인하므로, 응답은 하나를 통과하고 다른 하나에서 실패할 수 있습니다.

??? question "음량 일관성과는 어떻게 다른가요?"
    [LoudnessConsistencyMetric](metrics-loudness-consistency.md)은 응답 전체를 서로 비교합니다. 이 지표는 한 번에 응답 하나의 내부를 봅니다.

??? question "이 지표는 LLM이나 외부 음성 모델을 호출하나요?"
    아니요. 감지는 결정적이며 오디오에 대해 로컬에서 실행되므로 모델 비용이나 토큰 비용이 없습니다.

??? question "발신자의 오디오도 확인하나요?"
    아니요. 에이전트의 응답에만 점수를 매깁니다. 발신자는 시뮬레이터의 TTS 음성이거나 실제 고객이므로, 발신자의 오디오는 에이전트에 대해 아무것도 알려 주지 않습니다.
