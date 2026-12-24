<!-- 원문: https://deepeval.com/docs/metrics-contextual-precision | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트 정밀도

`Jev` `Single-turn` `RAG` `Reference-based`

컨텍스트 정밀도 지표는 LLM-as-a-judge를 사용해, `retrieval_context`에서 주어진 `input`과 관련 있는 노드가 관련 없는 노드보다 높은 순위에 있는지 평가함으로써 RAG 파이프라인의 검색기를 측정합니다. `deepeval`의 컨텍스트 정밀도 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    `ContextualPrecisionMetric`은 `retrieval_context`에 있는 텍스트 청크의 순위를 평가해 RAG 파이프라인 검색기의 재순위 지정기(re-ranker)를 평가하는 데 중점을 둡니다.

## 필수 인수

`ContextualPrecisionMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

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

`ContextualPrecisionMetric()`은 텍스트 기반 및 멀티모달 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Text Based"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import ContextualPrecisionMetric
        from deepeval.test_case import LLMTestCase
        from deepeval import evaluate

        # Replace this with the actual output from your LLM application
        actual_output = "We offer a 30-day full refund at no extra cost."

        # Replace this with the expected output of your RAG generator
        expected_output = "You are eligible for a 30 day full refund at no extra cost."

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = ["All customers are eligible for a 30 day full refund at no extra cost."]

        metric = ContextualPrecisionMetric(
            threshold=0.7,
            model="gpt-4.1",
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
        import { ContextualPrecisionMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        // Replace this with the actual output from your LLM application
        const actualOutput = "We offer a 30-day full refund at no extra cost.";

        // Replace this with the expected output of your RAG generator
        const expectedOutput = "You are eligible for a 30 day full refund at no extra cost.";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = ["All customers are eligible for a 30 day full refund at no extra cost."];

        const metric = new ContextualPrecisionMetric({
          threshold: 0.7,
          model: "gpt-4.1",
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
        from deepeval.metrics import ContextualPrecisionMetric
        from deepeval.test_case import LLMTestCase, MLLMImage
        from deepeval import evaluate

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = [
            f"The Eiffel Tower {MLLMImage(...)} is a wrought-iron lattice tower built in the late 19th century.",
            f"...",
        ]

        metric = ContextualPrecisionMetric(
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
        import { ContextualPrecisionMetric } from "deepeval/metrics";
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = [
          `The Eiffel Tower ${new MLLMImage({ url: "..." })} is a wrought-iron lattice tower built in the late 19th century.`,
          `...`,
        ];

        const metric = new ContextualPrecisionMetric({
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

    `ContextualPrecisionMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `ContextualPrecisionMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `evaluation_template`: `ContextualPrecisionTemplate` 타입의 클래스이며, `ContextualPrecisionMetric` 점수를 계산하는 데 사용하는 [기본 프롬프트를 재정의](#customize-your-template)할 수 있게 합니다. 기본값은 `deepeval`의 `ContextualPrecisionTemplate`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `ContextualPrecisionMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `ContextualPrecisionMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ContextualPrecisionMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`ContextualPrecisionMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Contextual Precision} = \frac{1}{\text{Number of Relevant Nodes}} \sum_{k=1}^{n} \left( \frac{\text{Number of Relevant Nodes Up to Position } k}{k} \times r_{k} \right)$$

!!! info "Info"
    - **_k_** 는 `retrieval_context`의 (i+1)<sup>번째</sup> 노드입니다(`RetrievedContextData`를 사용하면 `source`가 같은 노드는 단일 노드로 묶임).
    - **_n_** 은 (`source`로 묶은 뒤의) `retrieval_context` 길이입니다.
    - **_r<sub>k</sub>_** 는 `retrieval_context`의 k<sup>번째</sup> 노드에 대한 이진 관련성입니다. 관련 있는 노드이면 *r<sub>k</sub>* = 1, 그렇지 않으면 0입니다.

`ContextualPrecisionMetric`은 먼저 LLM을 사용해 `expected_output`의 정보를 바탕으로 `retrieval_context`의 각 노드가 `input`과 관련 있는지 판단한 다음, **가중 누적 정밀도**를 컨텍스트 정밀도 점수로 계산합니다. 가중 누적 정밀도(WCP)를 사용하는 이유는 다음과 같습니다.

- **상위 결과를 강조합니다**: WCP는 상위 순위 결과의 관련성을 더 강조합니다. LLM은 `retrieval_context`의 앞쪽 노드에 더 많은 주의를 기울이는 경향이 있으므로(노드의 순위가 잘못되면 이후에 환각을 일으킬 수 있음) 이런 강조가 중요합니다.
- **관련성에 따른 순서에 보상을 줍니다**: WCP는 다양한 정도의 관련성(예: "매우 관련 있음", "어느 정도 관련 있음", "관련 없음")을 처리할 수 있습니다. 이는 검색된 모든 노드를 똑같이 중요하게 취급하는 정밀도 같은 지표와 대조됩니다.

컨텍스트 정밀도 점수가 높을수록 검색 시스템이 `retrieval_context`에서 관련 있는 노드를 더 높은 순위에 올바르게 두는 능력이 뛰어남을 나타냅니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 관련성 판단에 답합니다. 노드마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 관련 있는 것으로 셉니다. 방정식과 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `input`, `expected_output`, 순서가 있는 `retrieval_context`를 보내고 순서에 대한 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `retrieval_context`에서 `input`에 대한 `expected_output`에 이르는 데 유용한 모든 문서가 유용하지 않은 모든 문서보다 앞에 나열되어 있다. | Noul | 2 |
| `retrieval_context`의 첫 번째 문서는 `input`에 대한 `expected_output`에 이르는 데 유용하다. | Noul | 1 |
| `retrieval_context`의 문서는 `input`에 대한 `expected_output`에 이르는 데 유용한 것이 먼저 오도록 얼마나 잘 정렬되어 있는가? (유용한 문서가 모두 끝에 있음 → 유용한 문서가 모두 처음에 있음) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 템플릿 사용자 지정하기

`deepeval`의 `ContextualPrecisionMetric`은 LLM-as-a-judge가 평가하므로, [`deepeval`의 기본 프롬프트 템플릿을 재정의](metrics-introduction.md#customize-metric-prompts)해 지표 정확도를 높일 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- [사용자 지정 평가 LLM](../guides/guides-using-custom-llms.md)을 사용하는 경우. 특히 지시를 따르는 능력이 약한 작은 모델인 경우입니다.
- 기본 `ContextualPrecisionTemplate`에서 사용하는 예시를 기대에 더 잘 맞도록 사용자 지정하려는 경우.

!!! tip "Tip"
    기본 `ContextualPrecisionTemplate`이 어떤 모습인지는 [GitHub의 여기](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/contextual_precision/template.py)에서 알아볼 수 있으며, 필요에 맞게 조정하는 방법을 이해하려면 위의 [계산 방법](#how-is-it-calculated) 섹션을 읽어야 합니다.

`ContextualPrecisionMetric` 알고리즘의 진술 생성 단계를 재정의하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.contextual_precision import ContextualPrecisionTemplate
    from deepeval.metrics import ContextualPrecisionTemplate

    # Define custom template
    class CustomTemplate(ContextualPrecisionTemplate):
        @staticmethod
        def generate_verdicts(
            input: str, expected_output: str, retrieval_context: List[str]
        ):
            return f"""Given the input, expected output, and retrieval context, please generate a list of JSON objects to determine whether each node in the retrieval context was remotely useful in arriving at the expected output.

    Example JSON:
    {{
        "verdicts": [
            {{
                "verdict": "yes",
                "reason": "..."
            }}
        ]
    }}
    The number of 'verdicts' SHOULD BE STRICTLY EQUAL to that of the contexts.
    **

    Input:
    {input}

    Expected output:
    {expected_output}

    Retrieval Context:
    {retrieval_context}

    JSON:
    """

    # Inject custom template to metric
    metric = ContextualPrecisionMetric(evaluation_template=CustomTemplate)
    metric.measure(...)
    ```

=== "TypeScript"

    ```typescript
    import { ContextualPrecisionMetric } from "deepeval/metrics";

    // Inject custom template to metric
    const metric = new ContextualPrecisionMetric({
      evaluationTemplate: {
        generateVerdicts: ({ input, expectedOutput, contextToDisplay }) =>
          `Given the input, expected output, and retrieval context, please generate a list of JSON objects to determine whether each node in the retrieval context was remotely useful in arriving at the expected output.

    Example JSON:
    {
        "verdicts": [
            {
                "verdict": "yes",
                "reason": "..."
            }
        ]
    }
    The number of 'verdicts' SHOULD BE STRICTLY EQUAL to that of the contexts.
    **

    Input:
    ${input}

    Expected output:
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
    const metric = new ContextualPrecisionMetric({
      evaluationTemplate: {
        generateVerdicts: (vars, renderDefault) =>
          `${renderDefault(vars)}\n\nRank a node useful only if it is cited verbatim.`,
      },
    });
    ```

<!-- -->

## 자주 묻는 질문

??? question "컨텍스트 정밀도는 검색된 청크의 순서를 신경 쓰나요?"
    네. 순위가 바로 핵심입니다. 가중 누적 정밀도는 관련 있는 노드가 `retrieval_context`의 앞쪽에 나타나면 보상을 주고, 관련 없는 노드가 앞선 순위에 있으면 불이익을 줍니다. 같은 청크라도 순서가 다르면 점수가 다르므로, 이 지표는 재순위 지정기를 대상으로 합니다.

??? question "검색된 청크가 모두 관련 있는데 정밀도가 여전히 낮은 이유는 무엇인가요?"
    관련 있는 청크가 단순히 존재하는지가 아니라 관련 없는 청크보다 높은 순위에 있는지 묻기 때문입니다. 모든 것을 검색했더라도 관련 있는 노드가 `retrieval_context`에서 노이즈 아래에 묻혀 있으면 점수가 떨어집니다. 이는 재순위 지정기나 top-K 순서가 원인임을 시사합니다.

??? question "컨텍스트 정밀도와 컨텍스트 재현율 중 무엇을 사용해야 하나요?"
    둘 다 사용하세요. 정밀도는 "관련 있는 청크의 순위가 충분히 높은가?"(순서)를 묻고, [컨텍스트 재현율](metrics-contextual-recall.md)은 "필요한 것을 모두 검색했는가?"(완전성)를 묻습니다. 재현율은 높은데 정밀도가 낮다면 올바른 청크이지만 순위가 나쁘다는 뜻입니다.

??? question "기대 출력이 필요한 이유는 무엇인가요?"
    참조 기반이기 때문입니다. LLM은 생성기의 `actual_output`이 아니라 이상적인 `expected_output`을 기준으로 각 노드를 심사하므로, 생성기의 답변이 좋지 않았더라도 순위 평가가 정직하게 유지됩니다. [테스트 케이스 문서](evaluation-test-cases.md#llm-test-case)를 참고하세요.
