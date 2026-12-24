<!-- 원문: https://deepeval.com/docs/metrics-prompt-alignment | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 부합

`Jev` `Single-turn` `Referenceless`

프롬프트 부합 지표는 LLM-as-a-judge를 사용해 LLM 애플리케이션이 프롬프트 템플릿에 지정된 **지시** 에 부합하는 `actual_output`을 생성할 수 있는지 측정합니다. `deepeval`의 프롬프트 부합 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! tip "Tip"
    이 지표가 필요한지 잘 모르겠나요? 다음 명령을 실행해 알아보세요.

    ```bash
    deepeval recommend metrics
    ```

## 필수 인수

`PromptAlignmentMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

지표 계산에 테스트 케이스 매개변수를 어떻게 사용하는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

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

`PromptAlignmentMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import PromptAlignmentMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    metric = PromptAlignmentMetric(
        prompt_instructions=["Reply in all uppercase"],
        model="gpt-4",
        include_reason=True
    )
    test_case = LLMTestCase(
        input="What if these shoes don't fit?",
        # Replace this with the actual output from your LLM application
        actual_output="We offer a 30-day full refund at no extra cost."
    )

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { PromptAlignmentMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const metric = new PromptAlignmentMetric({
      promptInstructions: ["Reply in all uppercase"],
      model: "gpt-4",
      includeReason: true,
    });
    const testCase = new LLMTestCase({
      input: "What if these shoes don't fit?",
      // Replace this with the actual output from your LLM application
      actualOutput: "We offer a 30-day full refund at no extra cost.",
    });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `PromptAlignmentMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **9개** 있습니다.

=== "TypeScript"

    `PromptAlignmentMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **6개** 있습니다.

<!-- -->

- `prompt_instructions`: 프롬프트 템플릿에서 따르기를 원하는 지시를 지정하는 문자열 리스트입니다.
- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `PromptAlignmentMetric`을 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import observe, update_current_span
    ...

    @observe(metrics=[metric])
    def inner_component():
        # Set test case at runtime
        test_case = LLMTestCase(input="...", actual_output="...")
        update_current_span(test_case=test_case)
        return

    @observe
    def llm_app(input: str):
        # Component can be anything from an LLM call, retrieval, agent, tool use, etc.
        inner_component()
        return

    dataset = EvaluationDataset(goldens=[Golden(input="Hi!")])
    for golden in dataset.evals_iterator():
        llm_app(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { observe, updateCurrentSpan } from "deepeval/tracing";
    // ...

    const innerComponent = observe({
      metrics: [metric],
      fn: async () => {
        // Set test case at runtime
        const testCase = new LLMTestCase({ input: "...", actualOutput: "..." });
        updateCurrentSpan({ testCase });
      },
    });

    const llmApp = observe({
      fn: async (input: string) => {
        // Component can be anything from an LLM call, retrieval, agent, tool use, etc.
        await innerComponent();
      },
    });

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "Hi!" })],
    });
    for await (const golden of dataset.evalsIterator()) {
      await llmApp((golden as Golden).input);
    }
    ```

<!-- -->

### 단독으로

단일 테스트 케이스에 `PromptAlignmentMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    // ...

    await metric.measure(testCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `PromptAlignmentMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`PromptAlignmentMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Prompt Alignment} = \frac{\text{Number of Instructions Followed}}{\text{Total Number of Instructions}}$$

`PromptAlignmentMetric`은 LLM을 사용해 `input`의 추가 컨텍스트를 바탕으로 `actual_output`에서 각 프롬프트 지시를 따랐는지 분류합니다.

!!! tip "Tip"
    전체 프롬프트 템플릿 대신 `prompt_instructions`의 초기 리스트를 제공함으로써, `PromptAlignmentMetric`은 프롬프트 템플릿에 제시된 핵심 지시를 따랐는지 더 정확하게 판단할 수 있습니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 분류에 답합니다. 지시마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 따른 것으로 셉니다. 방정식과 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `input`과 `actual_output`을 보내고 `prompt_instructions`의 항목마다 질문 하나를 합니다. 따라서 점수는 따른 지시의 비율에 각 지시가 얼마나 확실하게 성립하는지로 가중치를 둔 값입니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `actual_output`은 `input`에 응답할 때 이 프롬프트 지시를 완전히 따른다: *&lt;instruction&gt;* | Noul | 1 |

지시마다 행이 하나씩 있으며, 각 지시의 텍스트는 해당 질문에 써 넣습니다.

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "전체 프롬프트 템플릿 대신 프롬프트 지시를 따로 전달하는 이유는 무엇인가요?"
    전체 템플릿에는 지시가 예시 및 서식과 섞여 있어 심사자의 신뢰성이 떨어집니다. 지키기를 원하는 `prompt_instructions`만 나열하면 지표가 각각의 점수를 명확하게 매기고 무엇을 따랐고 무엇을 무시했는지 짚어 낼 수 있습니다.

??? question "어떤 지시를 위반했는지 어떻게 알아내나요?"
    실패한 지시를 알려 주는 `reason`을 얻으려면 `include_reason=True`(기본값)를 유지하고, 지시별 분류를 보려면 `verbose_mode=True`로 설정하세요. 묶인 지시를 별도의 항목으로 나누면 문제가 된 지시를 분리할 수 있습니다.

??? question "각 프롬프트 지시는 규칙 하나여야 하나요, 여러 개를 묶어도 되나요?"
    항목마다 더 나눌 수 없는 규칙 하나입니다. `prompt_instructions`의 각 항목은 따랐는지 아닌지로 분류되므로, 묶으면(예: "대문자로, 그리고 20단어 미만으로") 전부 아니면 전무인 판정이 되어 어느 절반이 실패했는지 가려집니다.

??? question "여기서 점수 `1.0`은 실제로 무엇을 의미하나요?"
    `actual_output`에서 `prompt_instructions`의 모든 지시를 따랐다는 뜻입니다. 단, 나열한 지시만 평가합니다. `strict_mode`는 이와 똑같은 1 또는 0의 이진 결과를 강제하고 임곗값을 1로 설정합니다.
