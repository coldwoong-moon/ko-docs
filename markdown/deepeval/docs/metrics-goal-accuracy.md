<!-- 원문: https://deepeval.com/docs/metrics-goal-accuracy | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 목표 정확도

`Jev` `LLM-as-a-judge` `Multi-turn` `Agent` `Referenceless`

목표 정확도 지표는 **작업을 마치거나 목표에 도달하기 위해 계획을 세우고 그 계획을 실행하는** AI 에이전트의 능력을 평가하는 멀티턴 에이전트 지표입니다. 스스로 설명하는 평가입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

## 필수 인수

`GoalAccuracyMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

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

`GoalAccuracyMetric()`은 에이전트의 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, ToolCall
    from deepeval.metrics import GoalAccuracyMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[
            Turn(role="...", content="..."),
            Turn(role="...", content="...", tools_called=[...])
        ],
    )
    metric = GoalAccuracyMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, ToolCall } from "deepeval/test-case";
    import { GoalAccuracyMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "..." }),
        new Turn({ role: "assistant", content: "...", toolsCalled: [new ToolCall({ name: "..." })] }),
      ],
    });
    const metric = new GoalAccuracyMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `GoalAccuracyMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `GoalAccuracyMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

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

단일 테스트 케이스에 `GoalAccuracyMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `GoalAccuracyMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`GoalAccuracyMetric` 점수는 다음 단계에 따라 계산합니다.

- 각 사용자-어시스턴트 상호작용에 대해 AI 에이전트가 수행한 **개별 목표와 단계**를 찾습니다.
- 평가 모델을 사용해 각 목표-단계 쌍의 **목표 정확도 점수**를 구합니다.
- 평가 모델을 사용해 각 목표-단계 쌍의 **계획 품질과 계획 준수 점수**를 구합니다.

$$\text{Goal Accuracy Score} = \frac{\text{Goal Evaluation Score + Plan Evaluation Score}}{\text{2}}$$

!!! info "Info"
    `GoalAccuracyMetric`은 각 상호작용의 사용자 메시지에서 작업을 추출하고, AI 에이전트가 수행한 단계를 평가하여 그 계획을 파악하고 해당 상호작용에서 작업을 얼마나 정확하게 마쳤는지 또는 목표에 얼마나 정확하게 도달했는지 알아냅니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 System One 모델인 Jev가 각 상호작용의 목표 정확도와 계획 품질을 0에서 1로 매핑되는 5단계 척도로 평가합니다. 각 상호작용의 이유에는 Jev의 점수와 신뢰도가 표시되며, 최종 이유는 LLM이 작성합니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화(각 턴에서 호출한 도구 포함)를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| 사용자가 `turns`에서 말한 모든 목표는 사용자가 보기에 그 뒤에 이어지는 어시스턴트 턴에서 완전하고 정확하게 달성된다. | Noul | 2 |
| `turns` 전체에서 어시스턴트의 눈에 보이는 답변은 사용자가 말한 목표를 얼마나 완전하고 정확하게 달성하는가? (달성되지 않음 → 완전히 달성됨) | Score | 1 |
| `turns` 전체에서 각 사용자 목표에 대한 어시스턴트의 계획(`tools_called` 포함)은 얼마나 명확하고 완전하며, 어시스턴트는 그 계획을 얼마나 충실히 따르는가? (계획 없음 → 완전한 계획, 완전히 따름) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "에이전트가 모든 메시지에 답했지만 사용자의 실제 목표는 달성하지 못했습니다. 이것도 잡아내나요?"
    네. `GoalAccuracyMetric`은 사용자의 메시지에서 근본적인 작업을 추출하고, 에이전트의 계획과 단계가 실제로 그 작업에 도달했는지 심사합니다. 대화가 턴마다 잘 응답하는 것처럼 보여도 목표가 끝내 달성되지 않았다면 점수가 낮을 수 있습니다.

??? question "목표 점수와 계획 점수의 차이는 무엇인가요?"
    최종 점수는 **목표 평가 점수**(목표에 도달했는가)와 **계획 평가 점수**(계획의 품질과 준수)의 평균입니다. 이 평균은 목표에 도달했는지와 얼마나 잘 계획했는지를 모두 반영합니다.

??? question "예상 결과를 전달하지 않아도 목표를 어떻게 아나요?"
    `"user"` 메시지에서 목표를 추론한 다음, 그것을 충족하기 위해 수행한 단계를 평가합니다. `ConversationalTestCase`에 `turns`만 제공하면 됩니다.

??? question "계획의 점수를 매길 때 도구 호출을 고려하나요?"
    네. 턴에는 `tools_called`가 포함될 수 있으며, 이 지표는 재구성하는 계획과 그 계획이 목표에 얼마나 잘 도달했는지에 도구 사용을 반영합니다.
