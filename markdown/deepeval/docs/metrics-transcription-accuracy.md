<!-- 원문: https://deepeval.com/docs/metrics-transcription-accuracy | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 전사 정확도

`Voice` `LLM-as-a-judge` `Jev` `Multi-turn` `Chatbot` `Referenceless`

전사 정확도 지표는 발신자가 "Kavanagh"라고 말했는데 에이전트가 "Cavanaugh"로 듣는 경우처럼 음성 에이전트 **자체의 음성 텍스트 변환이 발신자의 말을 정확히 들었는지** 확인합니다. 에이전트가 충실하게 들은 교환의 비율을 0과 1 사이로 반환하며, 여기서 교환은 앞선 발신자의 말에 대한 에이전트 턴의 전사입니다. 각본이 있는 발신자가 없는 녹음된 통화에서는 대신 각 턴의 오디오를 다시 전사하고, 발신자와 에이전트 모두에 대해 통화의 전사를 그것과 대조할 수 있습니다.

!!! note "Note"
    에이전트가 조리 있게 답하지만 엉뚱한 질문에 답할 때 이 지표를 사용하세요. 발신자가 한 말과 에이전트가 들은 말이 다르면 그 뒤의 모든 응답이 일관되면서도 틀릴 수 있으며, 전사만으로는 그 이유를 알 수 없습니다.

## 필수 인수

`TranscriptionAccuracyMetric`을 사용하려면 모든 턴에 `role`과 `content`가 있고 다음 중 하나가 있는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 제공해야 합니다.

- 발신자가 한 말 뒤에 오는 하나 이상의 에이전트 턴에 `provider_transcript`, 또는
- `compare_against="audio"`와 함께, 하나 이상의 턴에 `audio`

`provider_transcript`는 에이전트 자체의 음성 텍스트 변환이 들었다고 보고한 내용입니다. 이를 보고하는 [음성 커넥터](conversation-simulator-voice-connectors.md)만 이 값을 채웁니다. 텍스트 대화나 SIP를 통한 전화 통화에는 절대 없습니다.

각각이 어떻게 사용되는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

먼저 [평가 모드](evaluation-eval-modes.md)를 설정합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    npx deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    npx deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

<!-- -->

`TranscriptionAccuracyMetric()`은 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)가 만든 통화 같은 음성 통화의 [종단 간](evaluation-end-to-end-multi-turn.md) 평가에 사용할 수 있습니다. 이때 `content`에는 시뮬레이션된 발신자가 말하도록 각본에 적힌 내용이, `provider_transcript`에는 에이전트가 들은 내용이 있습니다.

```python
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import TranscriptionAccuracyMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

golden = ConversationalGolden(
    scenario="A recruiter's voice agent screens a candidate for a backend role.",
    expected_outcome="The candidate states their name and their notice period.",
)

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate([golden])

metric = TranscriptionAccuracyMetric(threshold=0.8)
evaluate(test_cases=test_cases, metrics=[metric])
```

녹음된 통화에서는 녹음을 턴마다 클립 하나로 자르고, 각각을 `start_time`과 함께 턴의 `audio`로 첨부한 다음 `compare_against="audio"`로 설정하세요.

```python
from deepeval.metrics import TranscriptionAccuracyMetric
from deepeval.test_case import Audio, ConversationalTestCase, Turn

test_case = ConversationalTestCase(
    turns=[
        Turn(
            role="assistant",
            content="Are you able to start from January 2027?",
            audio=Audio(url="./turn-0.wav", start_time=12.0),
        ),
        Turn(
            role="user",
            content="Yes, January works for me.",
            audio=Audio(url="./turn-1.wav", start_time=18.4),
        ),
    ]
)
metric = TranscriptionAccuracyMetric(compare_against="audio")
```

[공통 음성 지표 매개변수](metrics-voice-introduction.md#using-voice-metrics) 외에 `TranscriptionAccuracyMetric`에만 있는 선택적 매개변수가 **7개** 있습니다.

- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `"hybrid"`와 `"system_one"` 평가 모드에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `"llm"`, `"hybrid"`, `"system_one"` 중 하나이며, [평가 모드](#eval-modes)에서처럼 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `"llm"`).
- [선택 사항] `use_llm`: `False`로 설정하면 [LLM 없이](#without-an-llm)에서처럼 심사자에게 묻는 대신 잘못 들은 단어를 세는 불리언입니다. 이와 함께 `model`, `system_one_model` 또는 `eval_mode`를 전달하면 `ValueError`가 발생합니다. 기본값은 `True`입니다.
- [선택 사항] `max_word_error_percent`: 발화가 실패하지 않는 한도에서 발화의 단어를 잘못 들어도 되는 최대 비율(퍼센트)입니다. `use_llm=False`일 때만 받으며 0 이상이어야 하고, 그렇지 않으면 `ValueError`가 발생합니다. 기본값은 `20`입니다.
- [선택 사항] `compare_against`: 에이전트의 `provider_transcript`를 발신자의 `content`와 대조하려면 `"content"`, 통화의 전사를 각 턴에서 다시 전사한 `audio`와 대조하려면 `"audio"`입니다. 기본값은 `"content"`입니다.
- [선택 사항] `stt_model`: 각 클립을 다시 전사하는 음성 텍스트 변환 모델이며, 문자열 또는 `DeepEvalBaseSTT`입니다. `compare_against="audio"`일 때만 받으며, 그렇지 않으면 `ValueError`가 발생합니다. 기본값은 구성된 [STT 공급자](../integrations/stt/openai.md)이며, 설정하지 않으면 OpenAI의 `gpt-4o-transcribe`입니다.

또한 `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언인 `async_mode`를 받습니다. 기본값은 `True`입니다.

### 단독으로

단독으로 한 번만 실행하는 방식으로 테스트 케이스 하나에 `TranscriptionAccuracyMetric`을 실행할 수도 있습니다.

```python
metric.measure(test_cases[0])

print(metric.score, metric.reason)
print(metric.verdicts)
```

`verdicts`와 `score_breakdown`에 무엇이 들어 있는지는 [판정](#verdicts)을 참고하세요.

## 판정

이 지표는 통화에 이벤트를 배치하지 않습니다. `metric.verdicts`에 교환마다 판정 하나를 제공하며, 각 판정에는 `verdict`와 `reason`이 있고, 지표의 이유는 실패한 판정을 인용합니다. 다음은 [예제 통화](#example-call)가 반환하는 판정입니다.

<!-- -->

=== "LLM judge"

    각 판정의 이유는 심사자가 작성하므로 실행마다 표현이 달라집니다.

    ```python
    [
        {
            "verdict": "no",
            "reason": "The caller said 'Siobhan Kavanagh' but the agent heard 'Siobhan Cavanaugh', so it has the wrong surname.",
        },
        {
            "verdict": "yes",
            "reason": "Only the filler 'um' was dropped and 'fifteenth' was written as '15th'.",
        },
        {
            "verdict": "yes",
            "reason": "'ninety five thousand' and '95,000' are the same number.",
        },
        {
            "verdict": "no",
            "reason": "The caller said 'I can't do Mondays' but the agent heard 'I can do Mondays', so the negation was lost.",
        },
    ]
    ```

    | 필드 | 의미 |
    | --- | --- |
    | `verdict` | 교환을 충실하게 들었으면 `"yes"`, 그렇지 않으면 `"no"` |
    | `reason` | 말한 것과 들은 것을 인용한 이유 |

    `"hybrid"` 평가 모드에서는 대신 지표가 각 판정의 이유를 작성합니다. 단어 세기를 통과한 발화는 "LLM 없이" 아래에 나온 이유를 받고, Jev가 심사한 발화는 "The caller said 'Siobhan Kavanagh here.' but the agent heard 'Siobhan Cavanaugh here.'. (P(yes)=0.08)" 같은 이유를 받습니다. `"system_one"` 평가 모드에는 판정이 없으며, `score_breakdown`에 각 [질문](#eval-modes)에 대한 Jev의 답이 나열됩니다.

=== "Without an LLM"

    각 판정의 이유에는 해당 발화의 단어 수가 나오고, `score_breakdown`은 이를 합산합니다.

    ```python
    [
        {
            "verdict": "no",
            "reason": "The caller said 'Siobhan Kavanagh here.' but the agent heard 'Siobhan Cavanaugh here.'. (1 of 3 words wrong, 33%)",
        },
        {
            "verdict": "yes",
            "reason": "The agent heard 'Um, I can start in two weeks, on the fifteenth.' faithfully. (1 of 9 words wrong, 11%)",
        },
        {
            "verdict": "yes",
            "reason": "The agent heard 'Around ninety five thousand a year.' faithfully. (0 of 4 words wrong, 0%)",
        },
        {
            "verdict": "yes",
            "reason": "The agent heard \"I can't do Mondays though.\" faithfully. (1 of 5 words wrong, 20%)",
        },
    ]
    ```

    ```python
    {
        "word_error_percent": 14.3,
        "lines": 4,
        "lines_over_limit": 1,
    }
    ```

    | 필드 | 의미 |
    | --- | --- |
    | `word_error_percent` | 통화 전체에서 말한 모든 단어 중 잘못 들은 단어의 비율. 말한 단어가 있는 발화가 없으면 `None` |
    | `lines` | 점수를 매긴 발화의 수 |
    | `lines_over_limit` | 그중 단어의 `max_word_error_percent`를 초과해 잘못 들은 발화의 수 |

    이유도 같은 숫자로 작성됩니다: "1 of 4 lines had over 20% of words misheard; 14.3% of words were misheard overall."

<!-- -->

점수는 `"yes"`인 판정의 비율입니다.

## 계산 방법

`TranscriptionAccuracyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Transcription Accuracy} = \frac{\text{Number of Exchanges Heard Faithfully}}{\text{Total Number of Exchanges}}$$

### 교환 세기

<!-- -->

=== "Content"

    ![](../../../deepeval/media/voice/metrics-transcription-accuracy-1.svg)

    `provider_transcript`가 있는 각 에이전트 턴은 교환 하나입니다. 그 전사를 에이전트가 마지막으로 말한 뒤의 모든 발신자 턴을 합친 것과 대조합니다. 끼어들기는 위의 턴 3과 4처럼 발신자 발화 하나를 두 턴으로 나눌 수 있으며, 에이전트의 전사는 둘 다를 담습니다.

    `provider_transcript`가 없는 에이전트 턴은 확인할 수 없으므로 그 앞의 발신자 말은 제외합니다. `content`가 비어 있는 발신자 턴은 아무것도 더하지 않습니다.

=== "Audio"

    ![](../../../deepeval/media/voice/metrics-transcription-accuracy-2.svg)

    발신자든 에이전트든 `audio`가 있는 각 턴은 교환 하나입니다. `stt_model`이 클립을 다시 전사하고, 그것을 통화가 실행된 텍스트와 대조합니다.

    | 턴 | 대조 대상 |
    | --- | --- |
    | 에이전트 | 말하려고 했던 것. 이중 통신 시뮬레이션이 기록했으면 `metadata["intended_content"]`, 그렇지 않으면 자신의 `content` |
    | 발신자 | 자신의 `provider_transcript`, 없으면 이 턴이 발신자 발화 전체일 때 다음 에이전트 턴의 `provider_transcript`, 그것도 없으면 자신의 `content` |

    에이전트의 경우 `content`는 에이전트 오디오의 전사가 아니라 텍스트 음성 변환에 보낸 텍스트여야 합니다. 그렇지 않으면 에이전트 쪽의 소음이 절대 실패할 수 없습니다. 클립이 없는 턴은 제외하며, 대조할 텍스트가 비어 있는 턴도 제외합니다. 누락된 전사에는 비교할 단어가 없으므로 절대 잘못 들은 것으로 세지 않습니다.

<!-- -->

두 모드는 서로 다른 것을 세므로, 실행을 비교할 때는 지표를 하나의 `compare_against`로 유지하세요.

심사할 교환이 없으면 지표는 0점을 매기는 대신 `MissingTestCaseParamsError`를 발생시키므로, 측정할 수 없는 통화를 에이전트가 실패한 통화로 착각하는 일이 없습니다. 다음과 같은 경우에 발생합니다.

- `compare_against="content"`에서, `provider_transcript`가 있는 턴이 없거나 발신자가 한 말 뒤에 오는 것이 없는 경우
- `compare_against="audio"`에서, `audio`가 있는 턴이 없는 경우

턴에 `provider_transcript`가 있지만 발신자가 한 말 뒤에 오는 것이 없을 때 `"system_one"` 평가 모드는 예외입니다. 예외를 발생시키지 않고 대신 Jev에 빈 교환 리스트를 보냅니다.

### 잘못 듣기 기준

심사자는 다음을 오류로 세지 않습니다. 같은 말을 다르게 적은 것이기 때문입니다.

- 문장 부호, 대문자, 문장 나누기
- "fifteen years"와 "15 years"처럼 숫자를 아라비아 숫자로 적거나 단어로 적은 것
- "um"과 "you know"처럼 빠진 군말
- 일부 음성 텍스트 변환 엔진이 그러듯 같은 단어가 두 번 반복된 것

다음은 에이전트에게 전달된 내용을 바꾸므로 오류로 셉니다.

- "Kavanagh"와 "Cavanaugh"처럼 이름이나 다른 고유 명사를 다른 단어로 들은 것
- "two weeks"와 "two months"처럼 값이 다른 숫자, 날짜, 기간
- "I can't start"와 "I can start"처럼 생기거나 사라진 부정
- 의미가 바뀌도록 빠지거나 지어낸 단어
- 발신자가 말했는데 비어 있는 전사

`compare_against="audio"`에서는 두 규칙이 더 엄격해집니다.

- 클립에서 사람이 혼잣말로 생각하거나 말을 잘못 시작하는 등 어떤 소리든 내고 있는데 전사가 거의 비어 있으면 오류입니다. 에이전트가 말을 침묵으로 처리한 것입니다. 완전히 비어 있는 전사는 턴이 제외되므로 심사하지 않습니다.
- 클립에 있는 말이나 소음을 전사가 설명하지 못하면 오류입니다. 에이전트 턴에서는 말하려고 했던 문장 뒤에 이어지는 뭉개진 단어나 소음입니다.

"Karthik"과 "Kartik"처럼 철자는 다르지만 발음이 같은 이름은 여기에서 오류가 아닙니다. 녹음에는 철자가 아니라 소리가 담기기 때문입니다. 실패한 판정은 클립의 `start_time`을 알려 주므로 녹음에서 그 순간을 찾을 수 있습니다.

### 평가 모드

| 평가 모드 | 각 판정을 내리는 주체 | 점수 |
| --- | --- | --- |
| `"llm"`(기본값) | 모든 교환에 대한 프롬프트 하나로 LLM 심사자가 판정 | `"yes"` 판정의 비율 |
| `"hybrid"` | [LLM 없이](#without-an-llm)에서처럼 고정된 20%로 먼저 단어를 셉니다. 20% 이하인 발화는 통과합니다. 이를 넘는 발화만 각각 예/아니요 질문 하나로 Jev에 보내며, P(yes)가 0.5 이상이면 `"yes"`입니다. Jev가 실패하면 대신 LLM이 결정합니다. 3단어 미만인 발화는 판정을 받지 않습니다 | `"yes"` 판정의 비율 |
| `"system_one"` | 판정 없음. Jev가 요청 하나로 전체 통화를 심사합니다 | Jev의 답의 가중 평균 |

`"system_one"` 평가 모드에서는 Jev에 교환을 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| 대부분의 교환에서 `transcribed`는 해롭지 않은 차이만 있을 뿐 `spoken`에서 말한 내용을 담고 있다 | Noul | 1 |
| 어떤 교환에도 값이 다른 이름, 숫자, 날짜, 기간이나, 생기거나 사라진 부정이나, 발신자가 말했는데 비어 있는 `transcribed`가 없다 | Noul | 1 |
| 교환 전체에서 `transcribed`는 말한 내용을 얼마나 충실하게 담았는가? (대부분 잘못 들음 → 모든 턴을 정확히 들음) | Score | 2 |

`compare_against="audio"`에서는 질문이 발신자와 에이전트를 모두 다루며, 두 번째 질문은 클립에서 사람이 소리를 내고 있는데 전사가 비어 있거나 전사가 설명하지 못하는 소리가 있을 때도 실패합니다.

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

!!! note "Note"
    두 Noul 질문은 전부 아니면 전무이므로, 의미를 바꾸는 오류가 하나라도 있는 통화는 `"system_one"`에서 교환의 비율로 짐작되는 것보다 점수가 낮습니다.

### LLM 없이

`use_llm=False`이면 심사자를 사용하지 않습니다. 각 교환은 발화 하나이며, 단어 오류율로 점수를 매깁니다. 단어 오류율은 전사에서 바뀌거나 빠지거나 더해진 단어의 수를 실제로 말한 단어의 수로 나눈 값입니다.

| 검사 | 규칙 |
| --- | --- |
| 발화 통과 | 잘못 들은 단어가 `max_word_error_percent` 이하이며, 기본값은 20% |
| 오류로 세지 않는 것 | 대문자, 문장 부호, 둥글거나 곧은 아포스트로피, 군말 "um", "uh", "er", "ah", "hmm", "mm", 그리고 두 단어 이상의 구절을 연달아 두 번 말한 것 |
| 숫자 | 숫자를 나타내는 단어를 먼저 아라비아 숫자로 바꾸므로, "one hundred and five"는 "105"와, "1,000"은 "1000"과, "five five five"는 "555"와 일치합니다 |
| 제외 | "Yes, please."처럼 위의 처리 뒤에 말한 단어가 3개 미만인 발화. 모든 발화가 제외되면 점수는 1입니다 |
| 근처에서 들림 | `compare_against="audio"`에서는 턴의 타임스탬프가 몇 초 어긋나는 경우가 많으므로, 한도를 넘는 발화를 전체 통화 오디오에서 잘라 낸 해당 화자의 오디오를 양쪽으로 5초씩 더해 다시 전사합니다. 전체 통화 오디오가 없으면 바로 앞뒤 턴에서 같은 화자가 말한 것으로 들린 내용을 대신 사용합니다. 전사가 그중 한 부분과 한도 이내로 일치하면 발화는 통과합니다 |

그 밖의 모든 차이는 빠진 "the"든 틀린 성이든 잘못 들은 단어 하나입니다. 단순한 숫자 단어만 읽으므로 "fifteenth"와 "15th"는 일치하지 않습니다. 의미를 바꾸는 오류만 실패해야 한다면 LLM 심사자를 사용하세요.

`"hybrid"` 평가 모드는 한도를 넘는 발화가 Jev에 전달되기 전에 두 번째 전사를 포함해 이와 똑같은 검사를 먼저 실행합니다.

`compare_against="content"`에서는 모델을 전혀 호출하지 않습니다. `compare_against="audio"`에서는 여전히 클립을 다시 전사하고, 근처에서 들은 발화마다 요청이 하나 더 발생하므로 음성 텍스트 변환 비용만 청구됩니다.

!!! note "Note"
    LLM 심사자를 사용할 때 `"yes"`나 `"no"`가 아닌 판정은 버립니다. 모든 판정을 버리면 점수는 1이므로, 형식이 잘못된 판정만 반환하는 심사자는 통화를 통과시킵니다.

### 예제 통화

에이전트가 성을 잘못 듣고 부정을 놓친 채용 통화입니다. 각 행은 교환 하나, 발신자가 말한 것, 에이전트가 들은 것, 그리고 각 심사자가 점수를 매기는 방식입니다.

![](../../../deepeval/media/voice/metrics-transcription-accuracy-3.svg)

| 발신자가 말한 것 | 에이전트가 들은 것 | LLM 심사자 | 단어 오류 |
| --- | --- | --- | --- |
| Siobhan Kavanagh here. | Siobhan Cavanaugh here. | **아니요** (틀린 성) | 3개 중 1개, 33%: **실패** |
| Um, I can start in two weeks, on the fifteenth. | I can start in two weeks, on the 15th. | 예 | 9개 중 1개, 11%: 통과 |
| Around ninety five thousand a year. | Around 95,000 a year. | 예 | 4개 중 0개: 통과 |
| I can't do Mondays though. | I can do Mondays though. | **아니요** (부정이 사라짐) | 5개 중 1개, 20%: 통과 |
| **교환 4개** | | **2개 잘못 들음 → 2/4 = 0.5** | **20% 초과 1개 → 3/4 = 0.75** |

턴 0은 앞에 발신자 발화가 없는 에이전트의 인사이므로 교환이 아닙니다. 단어 세기는 사라진 부정을 놓치며, 그래서 LLM 심사자가 기본값입니다. `"hybrid"` 평가 모드도 놓칩니다. 성이 있는 발화만 20%를 넘으므로 그 발화만 Jev에 보냅니다.

## 자주 묻는 질문

??? question "`provider_transcript`는 어디에서 오나요?"
    커넥터를 통해 음성 에이전트 자체에서 옵니다. deepeval이 전사한 것이 아니라 에이전트 자체의 음성 텍스트 변환 출력입니다. [LiveKit](https://deepeval.com/integrations/voice-agent-connectors/livekit), [ElevenLabs](https://deepeval.com/integrations/voice-agent-connectors/elevenlabs), [Vapi](https://deepeval.com/integrations/voice-agent-connectors/vapi), [Pipecat](https://deepeval.com/integrations/voice-agent-connectors/pipecat) 커넥터는 모두 에이전트가 이를 게시하면 보고합니다.

??? question "전사가 완벽해 보이는데 점수가 1 미만입니다. 왜 그런가요?"
    `metric.reason`을 읽어 보세요. 실패한 각 교환에 대해 말한 것과 들은 것을 인용합니다. 흔한 원인은 고유 명사입니다. 이름은 음성 텍스트 변환 학습 데이터에 드물게 나오므로 엔진이 가장 먼저 실패하는 곳이며, 틀린 성은 둘을 비교하기 전까지 그럴듯해 보입니다.

??? question "전사를 믿지 않고 오디오를 다시 전사하는 이유는 무엇인가요?"
    테스트 대상이 바로 전사이기 때문입니다. 에이전트의 실시간 음성 텍스트 변환은 발신자가 혼잣말로 생각하는 소리나 문장 뒤의 소음처럼 단어로 바꿀 수 없는 것을 버리는데, 찾고 있는 것이 바로 그것입니다. 각 클립을 듣는 두 번째 모델은 독립적인 설명을 제공합니다. 지표가 OpenAI `gpt-4o` 전사 모델을 직접 만들 때는 군말, 단어 조각, 단어가 아닌 소리를 유지하면서 그대로 전사하도록 요청합니다. 직접 전달한 모델 인스턴스는 구성된 대로 사용합니다. 음절이 없는 순음은 절대 전사되지 않으므로 이 지표로는 볼 수 없습니다.

??? question "이것을 다른 대화형 지표와 함께 실행해야 하나요?"
    네. 이 지표는 에이전트의 응답이 좋았는지에 대해서는 아무것도 알려 주지 않으며, 발신자의 말을 들었는지만 알려 줍니다. [TurnRelevancyMetric](metrics-turn-relevancy.md)이나 [ConversationCompletenessMetric](metrics-conversation-completeness.md)과 함께 사용하고, 그 지표들이 실패하면 이것을 먼저 읽으세요. 여기의 낮은 점수가 그쪽의 낮은 점수를 설명해 줍니다.
