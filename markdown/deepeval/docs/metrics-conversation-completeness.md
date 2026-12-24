<!-- 원문: https://deepeval.com/docs/metrics-conversation-completeness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대화 완결성

`Jev` `Multi-turn` `Chatbot` `Referenceless`

대화 완결성 지표는 LLM 챗봇이 **대화 전반에 걸쳐** 사용자의 요구를 충족하여 종단 간 대화를 완결할 수 있는지 판단하는 대화형 지표입니다.

!!! note "Note"
    `ConversationCompletenessMetric`은 대화 전반의 사용자 만족도를 측정하는 대리 지표로 사용할 수 있습니다. 대화형 지표는 LLM 챗봇 사용 사례에 특히 유용합니다.

## 필수 인수

`ConversationCompletenessMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`

평가가 이루어지려면 `role`과 `content`를 제공해야 합니다. 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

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

`ConversationCompletenessMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import ConversationCompletenessMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[Turn(role="...", content="..."), Turn(role="...", content="...")]
    )
    metric = ConversationCompletenessMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { ConversationCompletenessMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [new Turn({ role: "user", content: "..." }), new Turn({ role: "assistant", content: "..." })],
    });
    const metric = new ConversationCompletenessMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `ConversationCompletenessMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `ConversationCompletenessMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

<!-- -->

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

단일 테스트 케이스에 `ConversationCompletenessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ConversationCompletenessMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`ConversationCompletenessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Conversation Completeness} = \frac{\text{Number of Satisfied User Intentions in Conversation}}{\text{Total Number of User Intentions in Conversation}}$$

`ConversationCompletenessMetric`은 LLM 챗봇에 도움을 요청하는 것과 같은 사용자 의도가 LLM 챗봇에 의해 충족되어야만 대화가 완결된다고 가정합니다.

따라서 `ConversationCompletenessMetric`은 먼저 LLM을 사용해 `turns`(`"user"` 역할)에 있는 상위 수준의 사용자 의도 목록을 추출한 다음, 같은 LLM을 사용해 `"assistant"`가 대화 전반에 걸쳐 각 의도를 충족하거나 만족시켰는지 판단합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 사용자 의도를 추출하는 일은 여전히 LLM이 하지만, 각 의도가 충족되었는지는 System One 모델인 Jev가 답합니다. 의도마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 충족된 것으로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| 사용자가 `turns`에서 표현한 모든 의도는 대화가 끝날 때까지 어시스턴트 턴에 의해 충족된다. | Noul | 2 |
| `turns`의 어떤 사용자 요청도 어시스턴트가 무시하거나, 이유 없이 거부하거나, 일부만 처리한 채로 두지 않는다. | Noul | 1 |
| `turns` 전체에서 어시스턴트는 사용자의 의도를 얼마나 많이 충족하는가? (전혀 충족되지 않음 → 모두 충족됨) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "대화 완결성은 목표 정확도와 어떻게 다른가요?"
    완결성은 *폭*을 측정합니다. 즉, 어시스턴트가 제기된 **모든** 의도를 충족했는지 봅니다. [목표 정확도](metrics-goal-accuracy.md)는 가장 중요한 작업 하나에 도달했는지 측정합니다. 봇은 주된 목표를 달성하고도 부차적인 요청은 처리하지 않은 채로 둘 수 있습니다.

??? question "완결되지 않은 대화는 어떤 모습인가요?"
    사용자가 여러 의도를 말했지만 일부만 충족된 경우입니다. 예를 들어 비밀번호 재설정*과* 결제 정보 갱신을 요청했는데 봇이 재설정만 처리한 경우입니다. 처리되지 않은 의도가 점수를 낮춥니다.

??? question "이 지표는 사용자가 무엇을 원했는지 어떻게 결정하나요?"
    LLM이 `"user"` 턴에서 상위 수준의 의도를 추출한 다음, 각각을 `"assistant"` 턴과 대조합니다. 점수는 전체 의도 가운데 충족된 의도의 비율입니다.

??? question "사용자 만족도의 대리 지표로 사용할 수 있나요?"
    네. 종단 간에 사용자의 요구가 얼마나 충족되었는지 반영하므로, `ConversationCompletenessMetric`은 챗봇 사용 사례에서 전반적인 만족도의 대리 지표로 잘 작동합니다.
