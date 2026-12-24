<!-- 원문: https://deepeval.com/docs/metrics-contextual-recall | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트 재현율

`Jev` `Single-turn` `RAG` `Reference-based`

컨텍스트 재현율 지표는 LLM-as-a-judge를 사용해, `retrieval_context`가 `expected_output`과 어느 정도 부합하는지 평가함으로써 RAG 파이프라인 검색기의 품질을 측정합니다. `deepeval`의 컨텍스트 재현율 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    `ContextualRecallMetric`이 사용 사례에 적합한지 확신이 서지 않나요? 다음 명령을 실행해 알아보세요.

    ```bash
    deepeval recommend metrics
    ```

## 필수 인수

`ContextualRecallMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `expected_output`
- `retrieval_context`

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

`ContextualRecallMetric()`은 텍스트 기반 및 멀티모달 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Text Based"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import ContextualRecallMetric
        from deepeval.test_case import LLMTestCase
        from deepeval import evaluate

        # Replace this with the actual output from your LLM application
        actual_output = "We offer a 30-day full refund at no extra cost."

        # Replace this with the expected output from your RAG generator
        expected_output = "You are eligible for a 30 day full refund at no extra cost."

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = ["All customers are eligible for a 30 day full refund at no extra cost."]

        metric = ContextualRecallMetric(
            threshold=0.7,
            model="gpt-4",
            include_reason=True
        )
        test_case = LLMTestCase(
            input="What if these shoes don't fit?",
            actual_output=actual_output,
            expected_output=expected_output,
            retrieval_context=retrieval_context
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { ContextualRecallMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        // Replace this with the actual output from your LLM application
        const actualOutput = "We offer a 30-day full refund at no extra cost.";

        // Replace this with the expected output from your RAG generator
        const expectedOutput = "You are eligible for a 30 day full refund at no extra cost.";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = ["All customers are eligible for a 30 day full refund at no extra cost."];

        const metric = new ContextualRecallMetric({
          threshold: 0.7,
          model: "gpt-4",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: "What if these shoes don't fit?",
          actualOutput,
          expectedOutput,
          retrievalContext,
        });

        // To run metric as a standalone
        // await metric.measure(testCase);
        // console.log(metric.score, metric.reason);

        await evaluate([testCase], [metric]);
        ```

    <!-- -->

=== "Multimodal"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase, MLLMImage
        from deepeval.metrics import ContextualRecallMetric
        from deepeval import evaluate

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = [
            f"The Eiffel Tower {MLLMImage(...)} is a wrought-iron lattice tower built in the late 19th century.",
            f"...",
        ]

        metric = ContextualRecallMetric(
            threshold=0.7,
            model="gpt-4.1",
            include_reason=True
        )
        test_case = LLMTestCase(
            input=f"Tell me about this landmark in France: {MLLMImage(...)}",
            actual_output=f"This appears to be Eiffel Tower, which is a famous landmark in France"
            expected_output=f"The Eiffel Tower is located in Paris, France. {MLLMImage(...)}",
            retrieval_context=retrieval_context
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";
        import { ContextualRecallMetric } from "deepeval/metrics";
        import { evaluate } from "deepeval";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = [
          `The Eiffel Tower ${new MLLMImage({ url: "..." })} is a wrought-iron lattice tower built in the late 19th century.`,
          `...`,
        ];

        const metric = new ContextualRecallMetric({
          threshold: 0.7,
          model: "gpt-4.1",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: `Tell me about this landmark in France: ${new MLLMImage({ url: "..." })}`,
          actualOutput: `This appears to be Eiffel Tower, which is a famous landmark in France`,
          expectedOutput: `The Eiffel Tower is located in Paris, France. ${new MLLMImage({ url: "..." })}`,
          retrievalContext,
        });

        // To run metric as a standalone
        // await metric.measure(testCase);
        // console.log(metric.score, metric.reason);

        await evaluate([testCase], [metric]);
        ```

    <!-- -->

=== "Python"

    `ContextualRecallMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `ContextualRecallMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `evaluation_template`: `ContextualRecallTemplate` 타입의 클래스이며, `ContextualRecallMetric` 점수를 계산하는 데 사용하는 [기본 프롬프트를 재정의](#customize-your-template)할 수 있게 합니다. 기본값은 `deepeval`의 `ContextualRecallTemplate`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `ContextualRecallMetric`을 실행할 수도 있습니다.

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

    const dataset = new EvaluationDataset({ goldens: [new Golden({ input: "Hi!" })] });
    for await (const golden of dataset.evalsIterator()) {
      await llmApp((golden as Golden).input);
    }
    ```

<!-- -->

### 단독으로

단일 테스트 케이스에 `ContextualRecallMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ContextualRecallMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`ContextualRecallMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Contextual Recall} = \frac{\text{Number of Attributable Statements}}{\text{Total Number of Statements}}$$

`ContextualRecallMetric`은 먼저 LLM을 사용해 **`expected_output`에 있는 모든 진술**을 추출한 다음, 같은 LLM을 사용해 각 진술의 출처를 `retrieval_context`의 노드에서 찾을 수 있는지 분류합니다.

!!! info "Info"
    주어진 이상적인 출력에 대한 RAG 검색기의 품질을 측정하므로 `actual_output` 대신 `expected_output`을 사용합니다.

컨텍스트 재현율 점수가 높을수록 지식 베이스에서 사용할 수 있는 전체 관련 집합 중 관련 정보를 모두 포착하는 검색 시스템의 능력이 뛰어남을 나타냅니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 코드로 `expected_output`을 문장으로 나누고, System One 모델인 Jev가 문장마다 `retrieval_context`에서 출처를 찾을 수 있는지에 대한 예/아니요 질문 하나에 답합니다. `P(yes) >= 0.5`이면 출처를 찾을 수 있는 것으로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `expected_output`과 `retrieval_context`를 보내고 세 가지 질문을 합니다.

| 질문                                                                                                      | 유형  | 가중치 |
| ------------------------------------------------------------------------------------------------------------- | ----- | ------ |
| `expected_output`의 모든 문장은 `retrieval_context`의 사실에서 출처를 찾을 수 있다.                    | Noul  | 2      |
| `retrieval_context`에는 `expected_output`을 작성하는 데 필요한 핵심 사실이 들어 있다.                                 | Noul  | 1      |
| `expected_output` 중 `retrieval_context`의 사실에서 출처를 찾을 수 있는 부분은 얼마나 되는가? (전혀 없음 → 전부) | Score | 1      |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 템플릿 사용자 지정하기

`deepeval`의 `ContextualRecallMetric`은 LLM-as-a-judge가 평가하므로, [`deepeval`의 기본 프롬프트 템플릿을 재정의](metrics-introduction.md#customize-metric-prompts)해 지표 정확도를 높일 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- [사용자 지정 평가 LLM](../guides/guides-using-custom-llms.md)을 사용하는 경우. 특히 지시를 따르는 능력이 약한 작은 모델인 경우입니다.
- 기본 `ContextualRecallTemplate`에서 사용하는 예시를 기대에 더 잘 맞도록 사용자 지정하려는 경우.

!!! tip "Tip"
    기본 `ContextualRecallTemplate`이 어떤 모습인지는 [GitHub의 여기](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/contextual_recall/template.py)에서 알아볼 수 있으며, 필요에 맞게 조정하는 방법을 이해하려면 위의 [계산 방법](#how-is-it-calculated) 섹션을 읽어야 합니다.

`ContextualRecallMetric` 알고리즘의 관련성 분류 단계를 재정의하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.contextual_recall import ContextualRecallTemplate
    from deepeval.metrics import ContextualRecallMetric

    # Define custom template
    class CustomTemplate(ContextualRecallTemplate):
        @staticmethod
        def generate_verdicts(expected_output: str, retrieval_context: List[str]):
            return f"""For EACH sentence in the given expected output below, determine whether the sentence can be attributed to the nodes of retrieval contexts.

    Example JSON:
    {{
        "verdicts": [
            {{
                "verdict": "yes",
                "reason": "..."
            }},
        ]
    }}

    Expected Output:
    {expected_output}

    Retrieval Context:
    {retrieval_context}

    JSON:
    """

    # Inject custom template to metric
    metric = ContextualRecallMetric(evaluation_template=CustomTemplate)
    metric.measure(...)
    ```

=== "TypeScript"

    ```typescript
    import { ContextualRecallMetric } from "deepeval/metrics";

    // Inject custom template to metric
    const metric = new ContextualRecallMetric({
      evaluationTemplate: {
        generateVerdicts: ({ expectedOutput, contextToDisplay }) =>
          `For EACH sentence in the given expected output below, determine whether the sentence can be attributed to the nodes of retrieval contexts.

    Example JSON:
    {
        "verdicts": [
            {
                "verdict": "yes",
                "reason": "..."
            },
        ]
    }

    Expected Output:
    ${expectedOutput}

    Retrieval Context:
    ${contextToDisplay}

    JSON:
    `,
      },
    });
    await metric.measure(testCase);
    ```

    각 재정의는 첫 번째 인수로 템플릿의 변수를, 두 번째 인수로 기본 렌더러를 받으므로 프롬프트를 교체하는 대신 확장할 수 있습니다.

    ```typescript
    const metric = new ContextualRecallMetric({
      evaluationTemplate: {
        generateVerdicts: (vars, renderDefault) =>
          `${renderDefault(vars)}\n\nTreat a paraphrase as attributable.`,
      },
    });
    ```

<!-- -->

## 자주 묻는 질문

??? question "컨텍스트 재현율은 관련 있는 청크가 누락되었는지 알려 주나요?"
    네. 바로 그것을 측정합니다. `expected_output`을 진술로 나누고 그중 몇 개를 `retrieval_context`의 노드까지 추적할 수 있는지 확인합니다. 추적할 수 없는 진술은 검색기가 찾아내지 못한 정보가 있다는 신호입니다.

??? question "컨텍스트 재현율이 낮습니다. 검색기의 어떤 설정을 조정해야 하나요?"
    필요한 정보가 `retrieval_context`에 들어오지 못한 것입니다. 일반적인 방법은 top-K를 늘리고, 사실이 쪼개지지 않도록 청크 크기를 조정하고, 관련 있는 구절이 한도 안에 들도록 더 강력한 임베딩 모델로 바꾸는 것입니다.

??? question "실제 출력 대신 기대 출력을 사용하는 이유는 무엇인가요?"
    재현율은 검색기가 이상적인 답변에 필요한 것을 모두 가져왔는지 측정하므로, `expected_output`(정답)의 출처를 `retrieval_context`에서 찾습니다. `actual_output`을 사용하면 나쁜 답변이 좋은 검색기의 점수를 부당하게 끌어내릴 수 있습니다.

??? question "컨텍스트 재현율은 컨텍스트 정밀도와 어떻게 다른가요?"
    재현율은 완전성, 즉 검색기가 관련 정보를 모두 가져왔는지에 대한 것입니다. [컨텍스트 정밀도](metrics-contextual-precision.md)는 순서, 즉 관련 있는 청크가 관련 없는 청크보다 높은 순위에 있는지에 대한 것입니다. 둘 다 높아야 합니다.
