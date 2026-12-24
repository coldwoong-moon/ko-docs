<!-- 원문: https://deepeval.com/docs/metrics-contextual-relevancy | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트 관련성

`Jev` `Single-turn` `RAG` `Referenceless`

컨텍스트 관련성 지표는 LLM-as-a-judge를 사용해, 주어진 `input`에 대해 `retrieval_context`에 제시된 정보의 전반적인 관련성을 평가함으로써 RAG 파이프라인 검색기의 품질을 측정합니다. `deepeval`의 컨텍스트 관련성 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    `ContextualRelevancyMetric`이 사용 사례에 적합한지 확신이 서지 않나요? 다음 명령을 실행해 알아보세요.

    ```bash
    deepeval recommend metrics
    ```

## 필수 인수

`ContextualRelevancyMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `retrieval_context`

!!! note "Note"
    `ContextualPrecisionMetric`과 마찬가지로 `ContextualRelevancyMetric`은 RAG 파이프라인의 `retrieval_context`를 평가에 사용합니다.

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

`ContextualRelevancyMetric()`은 텍스트 기반 및 멀티모달 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Text Based"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import ContextualRelevancyMetric
        from deepeval.test_case import LLMTestCase
        from deepeval import evaluate

        # Replace this with the actual output from your LLM application
        actual_output = "We offer a 30-day full refund at no extra cost."

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = ["All customers are eligible for a 30 day full refund at no extra cost."]

        metric = ContextualRelevancyMetric(
            threshold=0.7,
            model="gpt-4.1",
            include_reason=True
        )
        test_case = LLMTestCase(
            input="What if these shoes don't fit?",
            actual_output=actual_output,
            retrieval_context=retrieval_context
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { ContextualRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        // Replace this with the actual output from your LLM application
        const actualOutput = "We offer a 30-day full refund at no extra cost.";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = ["All customers are eligible for a 30 day full refund at no extra cost."];

        const metric = new ContextualRelevancyMetric({
          threshold: 0.7,
          model: "gpt-4.1",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: "What if these shoes don't fit?",
          actualOutput,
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
        from deepeval.metrics import ContextualRelevancyMetric
        from deepeval.test_case import LLMTestCase, MLLMImage
        from deepeval import evaluate

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = [
            f"The Eiffel Tower {MLLMImage(...)} is a wrought-iron lattice tower built in the late 19th century.",
            f"...",
        ]

        metric = ContextualRelevancyMetric(
            threshold=0.7,
            model="gpt-4.1",
            include_reason=True
        )
        test_case = LLMTestCase(
            input=f"Tell me about this landmark in France: {MLLMImage(...)}",
            actual_output=f"This appears to be Eiffel Tower, which is a famous landmark in France"
            retrieval_context=retrieval_context
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { ContextualRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = [
          `The Eiffel Tower ${new MLLMImage({ url: "..." })} is a wrought-iron lattice tower built in the late 19th century.`,
          `...`,
        ];

        const metric = new ContextualRelevancyMetric({
          threshold: 0.7,
          model: "gpt-4.1",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: `Tell me about this landmark in France: ${new MLLMImage({ url: "..." })}`,
          actualOutput: `This appears to be Eiffel Tower, which is a famous landmark in France`,
          retrievalContext,
        });

        // To run metric as a standalone
        // await metric.measure(testCase);
        // console.log(metric.score, metric.reason);

        await evaluate([testCase], [metric]);
        ```

    <!-- -->

=== "Python"

    `ContextualRelevancyMetricMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `ContextualRelevancyMetricMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `evaluation_template`: `ContextualRelevancyTemplate` 타입의 클래스이며, `ContextualRelevancyMetric` 점수를 계산하는 데 사용하는 기본 프롬프트 템플릿을 재정의할 수 있게 합니다. 기본 프롬프트가 어떤 모습인지는 [여기](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/contextual_relevancy/template.py)에서 알아볼 수 있으며, 필요에 맞게 조정하는 방법을 이해하려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어야 합니다. 기본값은 `deepeval`의 `ContextualRelevancyTemplate`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `ContextualRelevancyMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `ContextualRelevancyMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ContextualRelevancyMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`ContextualRelevancyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Contextual Relevancy} = \frac{\text{Number of Relevant Statements}}{\text{Total Number of Statements}}$$

`AnswerRelevancyMetric`의 계산 방법과 비슷하지만, `ContextualRelevancyMetric`은 대신 먼저 LLM을 사용해 `retrieval_context`에 있는 모든 진술을 추출한 다음, 같은 LLM을 사용해 각 진술이 `input`과 관련 있는지 분류합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 코드로 `retrieval_context`의 각 노드를 문장으로 나누고, System One 모델인 Jev가 진술마다 `input`과 관련 있는지에 대한 예/아니요 질문 하나에 답합니다. `P(yes) >= 0.5`이면 관련 있는 것으로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `input`과 `retrieval_context`를 보내고 세 가지 질문을 합니다.

| 질문                                                                                          | 유형  | 가중치 |
| ------------------------------------------------------------------------------------------------- | ----- | ------ |
| `retrieval_context`의 모든 진술은 `input`을 다루는 데 관련 있다.                         | Noul  | 2      |
| `retrieval_context`의 모든 노드에는 `input`을 다루는 데 관련 있는 진술이 최소 하나 들어 있다. | Noul  | 1      |
| `retrieval_context` 중 `input`을 다루는 데 관련 있는 부분은 얼마나 되는가? (전혀 없음 → 전부)       | Score | 1      |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 템플릿 사용자 지정하기

`deepeval`의 `ContextualRelevancyMetric`은 LLM-as-a-judge가 평가하므로, [`deepeval`의 기본 프롬프트 템플릿을 재정의](metrics-introduction.md#customize-metric-prompts)해 지표 정확도를 높일 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- [사용자 지정 평가 LLM](../guides/guides-using-custom-llms.md)을 사용하는 경우. 특히 지시를 따르는 능력이 약한 작은 모델인 경우입니다.
- 기본 `ContextualRelevancyTemplate`에서 사용하는 예시를 기대에 더 잘 맞도록 사용자 지정하려는 경우.

!!! tip "Tip"
    기본 `ContextualRelevancyTemplate`이 어떤 모습인지는 [GitHub의 여기](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/contextual_relevancy/template.py)에서 알아볼 수 있으며, 필요에 맞게 조정하는 방법을 이해하려면 위의 [계산 방법](#how-is-it-calculated) 섹션을 읽어야 합니다.

`ContextualRelevancyMetric` 알고리즘의 관련성 분류 단계를 재정의하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.contextual_relevancy import ContextualRelevancyTemplate
    from deepeval.metrics import ContextualRelevancyMetric

    # Define custom template
    class CustomTemplate(ContextualRelevancyTemplate):
        @staticmethod
        def generate_verdicts(input: str, context: str):
            return f"""Based on the input and context, please generate a JSON object to indicate whether each statement found in the context is relevant to the provided input.

    Example JSON:
    {{
        "verdicts": [
            {{
                "verdict": "yes",
                "statement": "...",
            }}
        ]
    }}
    **

    Input:
    {input}

    Context:
    {context}

    JSON:
    """

    # Inject custom template to metric
    metric = ContextualRelevancyMetric(evaluation_template=CustomTemplate)
    metric.measure(...)
    ```

=== "TypeScript"

    ```typescript
    import { ContextualRelevancyMetric } from "deepeval/metrics";

    // Inject custom template to metric
    const metric = new ContextualRelevancyMetric({
      evaluationTemplate: {
        generateVerdicts: ({ input, context }) =>
          `Based on the input and context, please generate a JSON object to indicate whether each statement found in the context is relevant to the provided input.

    Example JSON:
    {
        "verdicts": [
            {
                "verdict": "yes",
                "statement": "...",
            }
        ]
    }
    **

    Input:
    ${input}

    Context:
    ${context}

    JSON:
    `,
      },
    });
    await metric.measure(testCase);
    ```

    각 재정의는 첫 번째 인수로 템플릿의 변수를, 두 번째 인수로 기본 렌더러를 받으므로 프롬프트를 교체하는 대신 확장할 수 있습니다.

    ```typescript
    const metric = new ContextualRelevancyMetric({
      evaluationTemplate: {
        generateVerdicts: (vars, renderDefault) =>
          `${renderDefault(vars)}\n\nTreat a heading as its own statement.`,
      },
    });
    ```

<!-- -->

## 자주 묻는 질문

??? question "올바른 답변을 검색했는데도 컨텍스트 관련성이 낮은 이유는 무엇인가요?"
    단순한 존재 여부가 아니라 신호 대 잡음비를 측정하기 때문입니다. `retrieval_context`의 진술 중 `input`과 관련 있는 비율로 점수를 매기므로, 올바른 구절이 관련 없는 텍스트에 묻혀 있으면 여전히 점수가 낮습니다. 해결책은 보통 노이즈가 적은 컨텍스트입니다.

??? question "컨텍스트 관련성 점수가 낮으면 무엇을 바꿔야 하나요?"
    `retrieval_context`에 관련 없는 자료가 너무 많은 것입니다. top-K를 낮춰 관련성이 미미한 청크를 덜 반환하고, 청크 크기를 줄여 노드의 초점을 더 분명하게 하세요. 관련 있는 비율을 높이는 가장 직접적인 방법입니다.

??? question "컨텍스트 관련성은 답변 관련성과 어떻게 다른가요?"
    파이프라인의 반대쪽 끝입니다. 컨텍스트 관련성은 `retrieval_context`로 검색기를 평가하고, [답변 관련성](metrics-answer-relevancy.md)은 `actual_output`으로 생성기를 평가합니다. 컨텍스트가 깨끗한데 답변이 주제에서 벗어나면 생성기가, 컨텍스트에 노이즈가 많으면 검색기가 원인입니다.

??? question "실행하려면 정답 답변이 필요한가요?"
    아니요. 무참조입니다. 참조 기반인 [컨텍스트 재현율](metrics-contextual-recall.md)과 달리 `expected_output` 없이 순전히 `input`을 기준으로 `retrieval_context`를 심사합니다. 덕분에 레이블이 지정된 데이터 없이 실시간 트래픽에 사용할 수 있습니다.
