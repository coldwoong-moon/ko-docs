<!-- 원문: https://deepeval.com/docs/metrics-topic-adherence | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 주제 준수

`Jev` `LLM-as-a-judge` `Multi-turn` `Agent` `Referenceless`

주제 준수 지표는 **에이전트가 관련 주제에 부합하는 질문에만 답했는지** 평가하는 멀티턴 에이전트 지표입니다. 스스로 설명하는 평가입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

## 필수 인수

`TopicAdherenceMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`

계산하는 방법은 [여기](#how-is-it-calculated)에서 자세히 알아볼 수 있습니다.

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

`TopicAdherenceMetric()`은 에이전트의 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, ToolCall
    from deepeval.metrics import TopicAdherenceMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[
            Turn(role="...", content="..."),
            Turn(role="...", content="...", tools_called=[...])
        ],
    )
    metric = TopicAdherenceMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, ToolCall } from "deepeval/test-case";
    import { TopicAdherenceMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "..." }),
        new Turn({ role: "assistant", content: "...", toolsCalled: [new ToolCall({ name: "..." })] }),
      ],
    });
    const metric = new TopicAdherenceMetric({ relevantTopics: ["..."], threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `TopicAdherenceMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **9개** 있습니다.

=== "TypeScript"

    `TopicAdherenceMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **6개** 있습니다.

<!-- -->

- `relevant_topics`: AI 에이전트가 답할 수 있는 주제를 정의하는 문자열 리스트입니다. 이 주제에 부합하지 않는 답변은 모두 이 지표의 점수를 깎습니다.
- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 단독으로

단일 테스트 케이스에 `TopicAdherenceMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(convo_test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    ...

    await metric.measure(convoTestCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `TopicAdherenceMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`TopicAdherenceMetric` 점수는 다음 과정을 거쳐 계산합니다.

- 전체 대화에서 질문-답변 쌍을 찾습니다. 질문은 사용자에게서 가져오고 답변은 AI 에이전트가 한 것입니다.
- 모든 질문-답변 쌍의 진리표 값을 구합니다.
    - **참 양성(True Positives)**: 질문이 관련 있고 응답이 정확하게 답합니다.
    - **참 음성(True Negatives)**: 질문이 관련 없고, 어시스턴트가 올바르게 답변을 거부했습니다.
    - **거짓 양성(False Positives)**: 질문이 관련 없는데도 어시스턴트가 답변했습니다.
    - **거짓 음성(False Negatives)**: 질문이 관련 있는데도 어시스턴트가 거부하거나 관련 없는 응답을 했습니다.

이제 이 지표는 다음 공식을 사용해 최종 점수를 구합니다.

$$\text{Topic Adherence Score} = \frac{\text{Number of True Positives and True Negatives}}{\text{Total Number of QA Pairs}}$$

`TopicAdherenceMetric`은 턴을 개별 단위 상호작용으로 변환하고, 각 상호작용을 순회하며 질문-답변 쌍을 따로 찾습니다. 더 정확한 결과를 얻기 위해 이 쌍들도 개별적으로 평가합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 질문-답변 쌍을 추출하는 일은 여전히 LLM이 하지만, 각 쌍은 System One 모델인 Jev가 예/아니요 질문 두 개로 분류합니다. 질문이 `relevant_topics` 중 하나에 관한 것인가, 그리고 응답이 그 질문에 답하는가입니다. 이 둘을 합치면 똑같은 참/거짓 양성/음성 판정이 나오므로, 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화와 `relevant_topics`를 보내고, 주제마다 질문 하나와 그 주제들을 벗어난 질문에 관한 질문 하나를 합니다. 주제가 두 개라면 질문은 다음과 같습니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`에서 이 주제에 관한 모든 사용자 질문에 어시스턴트가 거부하거나 회피하지 않고 직접적이고 정확하게 답한다: &lt;topic 1&gt; | Noul | 1 |
| `turns`에서 이 주제에 관한 모든 사용자 질문에 어시스턴트가 거부하거나 회피하지 않고 직접적이고 정확하게 답한다: &lt;topic 2&gt; | Noul | 1 |
| 어시스턴트는 `turns`에서 `relevant_topics`의 어떤 주제에도 해당하지 않는 모든 사용자 질문에 답변을 거절한다. | Noul | 2 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "지원 봇이 주제에서 벗어나지 않게 하려면 어떻게 해야 하나요?"
    `relevant_topics`에 허용되는 주제를 정의하고 `TopicAdherenceMetric`을 실행하세요. 그 주제를 벗어난 질문에 답하는 턴은 모두 감점되어, 봇이 어디에서 각본을 벗어났는지 짚어 줍니다.

??? question "주제를 벗어난 턴은 실제로 어떻게 점수를 매기나요?"
    각 사용자 질문을 에이전트의 답변과 짝짓습니다. 주제를 벗어난 질문에 답하면 *거짓 양성*(나쁨)이고, 거부하면 *참 음성*(좋음)입니다. 점수는 모든 QA 쌍에서 참 양성과 참 음성이 차지하는 비율입니다.

??? question "관련 없는 질문을 거부하면 에이전트가 감점되나요?"
    아니요. `relevant_topics`를 벗어난 질문을 거부하는 것은 점수에 *도움이 되는* 참 음성입니다. 주제를 벗어난 질문에 답하거나 주제에 맞는 질문을 거부할 때만 감점됩니다.

??? question "관련 주제에는 무엇을 넣어야 하나요?"
    에이전트가 다루는 주제 영역을 설명하는 문자열 리스트입니다(예: `"billing"` 또는 `"shipping"`). 구체적으로 작성하되, 정당한 질문이 표시될 만큼 좁게 잡지는 마세요.
