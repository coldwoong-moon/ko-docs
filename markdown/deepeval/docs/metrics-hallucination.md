<!-- 원문: https://deepeval.com/docs/metrics-hallucination | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 환각

`Jev` `Single-turn` `Reference-based`

환각 지표는 LLM-as-a-judge를 사용해 `actual_output`을 제공된 `context`와 비교함으로써 LLM이 사실적으로 정확한 정보를 생성하는지 판단합니다.

!!! info "Info"
    RAG 시스템의 환각을 평가하려는 경우에는 대신 [충실성 지표](metrics-faithfulness.md)를 참고하세요.

## 필수 인수

`HallucinationMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `context`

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

`HallucinationMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import HallucinationMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    # Replace this with the actual documents that you are passing as input to your LLM.
    context=["A man with blond-hair, and a brown shirt drinking out of a public water fountain."]

    # Replace this with the actual output from your LLM application
    actual_output="A blond drinking water in public."

    test_case = LLMTestCase(
        input="What was the blond doing?",
        actual_output=actual_output,
        context=context
    )
    metric = HallucinationMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { HallucinationMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    // Replace this with the actual documents that you are passing as input to your LLM.
    const context = ["A man with blond-hair, and a brown shirt drinking out of a public water fountain."];

    // Replace this with the actual output from your LLM application
    const actualOutput = "A blond drinking water in public.";

    const testCase = new LLMTestCase({
      input: "What was the blond doing?",
      actualOutput,
      context,
    });
    const metric = new HallucinationMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `HallucinationMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `HallucinationMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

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

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `HallucinationMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `HallucinationMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `HallucinationMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`HallucinationMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Hallucination} = \frac{\text{Number of Aligned Contexts}}{\text{Total Number of Contexts}}$$

`HallucinationMetric`은 LLM을 사용해 `contexts`의 각 컨텍스트에 대해 `actual_output`과 모순되는 점이 있는지 판단합니다.

!!! info "Info"
    `FaithfulnessMetric`과 매우 비슷하지만, `HallucinationMetric`은 대신 `contexts`를 진실의 원천으로 사용하므로 계산 방식이 다릅니다. `contexts`는 특정 입력과 관련된 지식 베이스의 이상적인 부분이므로, `contexts`와 어긋나는 정도로 환각의 정도를 측정할 수 있습니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 판정에 답합니다. 컨텍스트마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 부합하는 것으로 셉니다. 방정식과 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `actual_output`과 `context`를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `actual_output`은 `context`의 모든 문서와 일치한다. | Noul | 2 |
| `actual_output`의 어떤 진술도 `context`의 문서와 모순되지 않는다. | Noul | 1 |
| `actual_output` 중 `context`의 문서와 일관된 부분은 얼마나 되는가? (문서와 모순됨 → 완전히 일관됨) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "환각과 충실성 중 실제로 어느 것을 사용해야 하나요?"
    선별된 정답 `context`가 있을 때는 `HallucinationMetric`을 사용하세요. 진실의 원천이 검색기가 가져온 `retrieval_context`인 RAG에는 [충실성](metrics-faithfulness.md)을 사용하세요.

??? question "환각 점수는 높은 것과 낮은 것 중 어느 쪽이 더 좋은가요?"
    **높을수록 좋습니다.** 점수는 `actual_output`이 일관성을 유지하는 `context` 문서의 비율이므로 1이 완벽합니다. 따라서 `threshold`는 *최솟값* 이며, 출력은 그 값 이상에서 통과합니다. `strict_mode`는 임곗값을 1로 강제합니다.

??? question "검색 컨텍스트가 아니라 `context`와 비교합니다. 차이가 무엇인가요?"
    `context`는 직접 제공하는 정답 참조 자료이고, `retrieval_context`는 검색기가 가져온 것입니다. 이 지표는 `context`와의 모순만 확인하므로 검색기가 아니라 생성기를 측정합니다.

??? question "이 지표를 사용하지 말아야 할 때는 언제인가요?"
    실시간 RAG 시스템에는 사용하지 마세요. `context`가 신뢰할 수 있는 정답이라고 가정하므로, 노이즈가 많은 검색된 청크를 넣으면 오해를 일으킵니다. 런타임 `retrieval_context`에는 대신 [충실성](metrics-faithfulness.md)을 사용하세요.
