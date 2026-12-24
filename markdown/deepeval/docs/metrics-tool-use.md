<!-- 원문: https://deepeval.com/docs/metrics-tool-use | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구 사용

`Jev` `LLM-as-a-judge` `Multi-turn` `Agent` `Referenceless`

도구 사용 지표는 AI 에이전트의 **도구 선택 및 인수 생성** 능력을 평가하는 멀티턴 에이전트 지표입니다. 스스로 설명하는 평가입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

## 필수 인수

`ToolUseMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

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

`ToolUseMetric()`은 에이전트의 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, ToolCall
    from deepeval.metrics import ToolUseMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[
            Turn(role="...", content="..."),
            Turn(role="...", content="...", tools_called=[...])
        ],
    )
    metric = ToolUseMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, ToolCall } from "deepeval/test-case";
    import { ToolUseMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "..." }),
        new Turn({ role: "assistant", content: "...", toolsCalled: [new ToolCall({ name: "..." })] }),
      ],
    });
    const metric = new ToolUseMetric({
      availableTools: [new ToolCall({ name: "...", description: "..." })],
      threshold: 0.5,
    });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `ToolUseMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **9개** 있습니다.

=== "TypeScript"

    `ToolUseMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **6개** 있습니다.

<!-- -->

- `available_tools`: AI 에이전트가 사용할 수 있었던 모든 도구에 대한 컨텍스트를 제공하는 `ToolCall`의 리스트입니다. 이 리스트는 에이전트의 도구 선택 능력을 평가하는 데 사용됩니다.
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

단일 테스트 케이스에 `ToolUseMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ToolUseMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`ToolUseMetric` 점수는 다음 과정을 거쳐 결정됩니다.

1. 각 단위 상호작용의 **도구 선택 점수(Tool Selection Score)** 를 계산합니다.
2. 도구 호출이 포함된 모든 단위 상호작용의 **인수 정확성 점수(Argument Correctness Score)** 를 계산합니다.

$$\text{Tool Use Score} = \min(\text{ToolSelectionScore}, \text{ArgumentCorrectnessScore})$$

- **도구 선택 점수** 는 에이전트가 사용 가능한 모든 도구 가운데 작업에 가장 적합한 도구를 골랐는지 평가합니다.
- **인수 정확성 점수** 는 도구 호출에 제공된 인수가 정확하고 작업에 적합했는지 평가합니다. 이 점수는 도구 호출이 이루어진 경우에만 고려됩니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 System One 모델인 Jev가 각 상호작용의 도구 선택 점수와 인수 정확성 점수를 0에서 1로 매핑되는 5단계 척도로 평가하며, 각 점수의 이유로 Jev의 점수와 신뢰도를 나타내는 짧은 문장이 제공됩니다. 방정식과 LLM이 작성하는 최종 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화(각 턴에서 호출한 도구 포함)와 `available_tools`를 보내고 두 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 모든 어시스턴트 턴에서 `tools_called`의 도구는 `available_tools` 가운데 사용자가 요청한 것에 가장 적합하다. 불필요하거나, 중복되거나, 사용자의 목표와 관련 없는 호출이 없고, 필요할 때 `available_tools`에 있는 더 적합한 도구를 무시하지 않았다. | Noul | 1 |
| `turns`의 어시스턴트 턴의 `tools_called`에 있는 모든 도구 호출은 사용자가 요청한 것과 `available_tools`에 있는 해당 도구의 정의에 비추어 정확하고 구체적이며 완전한 인수를 전달하고, 누락되거나, 형식이 잘못되거나, 일반적이거나, 관련 없는 인수가 없다. | Noul | 1 |

!!! note "Note"
    `system_one`에서는 두 질문의 평균을 내는 반면, LLM 체인은 도구 선택 점수와 인수 정확성 점수 중 더 낮은 값을 사용합니다.

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "에이전트가 대화 전반에 걸쳐 올바른 도구를 호출했는지 어떻게 확인하나요?"
    `ToolUseMetric`은 각 상호작용의 도구 선택을 평가한 다음 전달한 인수를 평가하여, 잘못된 도구를 사용한 턴과 도구는 맞지만 인수가 잘못된 턴을 모두 표시합니다.

??? question "에이전트가 이미 도구를 호출했는데 왜 사용 가능한 도구를 전달해야 하나요?"
    `available_tools`는 에이전트가 사용할 수 있었던 `ToolCall`의 전체 메뉴입니다. 대안이 없으면 이 지표는 더 나은 도구가 있었는지, 애초에 도구를 호출했어야 하는지 알 수 없습니다.

??? question "에이전트가 올바른 도구를 골랐지만 인수가 잘못되었습니다. 이 경우 실패하나요?"
    네. 최종 점수는 `min(ToolSelectionScore, ArgumentCorrectnessScore)`이므로, 도구 선택이 완벽해도 인수가 잘못되면 점수가 내려갑니다. 인수 점수는 도구를 호출한 턴에만 적용됩니다.

??? question "불필요하거나 누락된 도구 호출도 잡아내나요?"
    둘 다 **도구 선택 점수** 를 떨어뜨립니다. 필요 없는 도구를 호출하거나 필요한 도구를 건너뛰면 `available_tools`를 기준으로 선택이 좋지 않다고 평가됩니다. 상호작용별 추론을 보려면 `verbose_mode`를 사용하세요.
