<!-- 원문: https://deepeval.com/docs/metrics-faithfulness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 충실성

`Jev` `Single-turn` `RAG` `Referenceless`

충실성 지표는 LLM-as-a-judge를 사용해, `actual_output`이 `retrieval_context`의 내용과 사실적으로 부합하는지 평가함으로써 RAG 파이프라인 생성기의 품질을 측정합니다. `deepeval`의 충실성 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! note "Note"
    `HallucinationMetric`과 비슷하지만, `deepeval`의 충실성 지표는 실제 LLM 자체의 환각보다 RAG 파이프라인에서 `actual_output`과 `retrieval_context` 사이의 모순에 더 중점을 둡니다.

## 필수 인수

`FaithfulnessMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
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

`FaithfulnessMetric()`은 텍스트 기반 및 멀티모달 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Text Based"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import FaithfulnessMetric
        from deepeval.test_case import LLMTestCase
        from deepeval import evaluate

        # Replace this with the actual output from your LLM application
        actual_output = "We offer a 30-day full refund at no extra cost."

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = ["All customers are eligible for a 30 day full refund at no extra cost."]

        metric = FaithfulnessMetric(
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
        import { FaithfulnessMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        // Replace this with the actual output from your LLM application
        const actualOutput = "We offer a 30-day full refund at no extra cost.";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = ["All customers are eligible for a 30 day full refund at no extra cost."];

        const metric = new FaithfulnessMetric({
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
        from deepeval.test_case import LLMTestCase, MLLMImage
        from deepeval.metrics import FaithfulnessMetric
        from deepeval import evaluate

        # Replace this with the actual retrieved context from your RAG pipeline
        retrieval_context = [
            f"The Eiffel Tower {MLLMImage(...)} is a wrought-iron lattice tower built in the late 19th century.",
            f"...",
        ]

        metric = FaithfulnessMetric(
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
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";
        import { FaithfulnessMetric } from "deepeval/metrics";
        import { evaluate } from "deepeval";

        // Replace this with the actual retrieved context from your RAG pipeline
        const retrievalContext = [
          `The Eiffel Tower ${new MLLMImage({ url: "..." })} is a wrought-iron lattice tower built in the late 19th century.`,
          `...`,
        ];

        const metric = new FaithfulnessMetric({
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

    `FaithfulnessMetric`을 만들 때 선택적 매개변수는 **12개**입니다.

=== "TypeScript"

    `FaithfulnessMetric`을 만들 때 선택적 매개변수는 **8개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `truths_extraction_limit`: 설정하면 `retrieval_context`에서 추출할 사실적 진실의 최대 개수를 결정하는 숫자입니다. 추출한 진실은 사실적 부합 정도를 판단하는 데 사용하며, 평가 `model`이 정한 중요도 순으로 정렬됩니다. 기본값은 `None`입니다.
- [선택 사항] `penalize_ambiguous_claims`: `True`로 설정하면 모호한 주장을 충실한 것으로 세지 **않는** 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `evaluation_template`: `FaithfulnessTemplate` 타입이며, `FaithfulnessMetric` 점수를 계산하는 데 사용하는 [기본 프롬프트를 재정의](#customize-your-template)할 수 있게 합니다. 기본값은 `deepeval`의 기본 프롬프트입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `FaithfulnessMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `FaithfulnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `FaithfulnessMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`FaithfulnessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Faithfulness} = \frac{\text{Number of Truthful Claims}}{\text{Total Number of Claims}}$$

`FaithfulnessMetric`은 먼저 LLM을 사용해 `actual_output`에 있는 모든 주장을 추출한 다음, 같은 LLM을 사용해 `retrieval_context`에 제시된 사실을 바탕으로 각 주장이 진실한지 분류합니다.

`retrieval_context`에 제시된 **어떤 사실과도 모순되지 않으면 주장은 진실한 것으로 봅니다**.

!!! note "Note"
    때로는 `retrieval_context`에서 가장 중요한 사실적 진실만 고려하고 싶을 수 있습니다. 그런 경우 `truths_extraction_limit` 매개변수를 설정해 평가 중에 고려할 진실의 최대 개수를 제한할 수 있습니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 분류 단계에 답합니다. 주장마다 예/아니요 질문이 하나씩 있으며, `P(yes) > 0.65`이면 진실함, `< 0.35`이면 모순됨, 그 사이는 경계선으로 셉니다. 추출, 방정식, 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `actual_output`과 `retrieval_context`를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `actual_output`의 모든 사실적 주장은 `retrieval_context`의 사실로 뒷받침된다. | Noul | 2 |
| `actual_output`의 어떤 주장도 `retrieval_context`의 사실과 모순되지 않는다. | Noul | 1 |
| `actual_output` 중 `retrieval_context`의 사실에 근거한 부분은 얼마나 되는가? (지어냄 → 완전히 근거함) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 템플릿 사용자 지정하기

`deepeval`의 `FaithfulnessMetric`은 LLM-as-a-judge가 평가하므로, [`deepeval`의 기본 프롬프트 템플릿을 재정의](metrics-introduction.md#customize-metric-prompts)해 지표 정확도를 높일 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- [사용자 지정 평가 LLM](../guides/guides-using-custom-llms.md)을 사용하는 경우. 특히 지시를 따르는 능력이 약한 작은 모델인 경우입니다.
- 기본 `FaithfulnessTemplate`에서 사용하는 예시를 기대에 더 잘 맞도록 사용자 지정하려는 경우.

!!! tip "Tip"
    기본 `FaithfulnessTemplate`이 어떤 모습인지는 [GitHub의 여기](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/faithfulness/template.py)에서 알아볼 수 있으며, 필요에 맞게 조정하는 방법을 이해하려면 위의 [계산 방법](#how-is-it-calculated) 섹션을 읽어야 합니다.

`FaithfulnessMetric` 알고리즘에서 주장을 추출하는 과정을 재정의하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.faithfulness import FaithfulnessTemplate
    from deepeval.metrics import FaithfulnessMetric

    # Define custom template
    class CustomTemplate(FaithfulnessTemplate):
        @staticmethod
        def generate_claims(actual_output: str):
            return f"""Based on the given text, please extract a comprehensive list of facts that can inferred from the provided text.

    Example:
    Example Text:
    "CNN claims that the sun is 3 times smaller than earth."

    Example JSON:
    {{
        "claims": []
    }}
    ===== END OF EXAMPLE ======

    Text:
    {actual_output}

    JSON:
    """

    # Inject custom template to metric
    metric = FaithfulnessMetric(evaluation_template=CustomTemplate)
    metric.measure(...)
    ```

=== "TypeScript"

    ```typescript
    import { FaithfulnessMetric } from "deepeval/metrics";

    // Inject custom template to metric
    const metric = new FaithfulnessMetric({
      evaluationTemplate: {
        generateClaims: ({ actualOutput }) =>
          `Based on the given text, please extract a comprehensive list of facts that can inferred from the provided text.

    Example:
    Example Text:
    "CNN claims that the sun is 3 times smaller than earth."

    Example JSON:
    {
        "claims": []
    }
    ===== END OF EXAMPLE ======

    Text:
    ${actualOutput}

    JSON:
    `,
      },
    });
    await metric.measure(testCase);
    ```

    각 재정의는 첫 번째 인수로 템플릿의 변수를, 두 번째 인수로 기본 렌더러를 받으므로 프롬프트를 교체하는 대신 확장할 수 있습니다.

    ```typescript
    const metric = new FaithfulnessMetric({
      evaluationTemplate: {
        generateClaims: (vars, renderDefault) =>
          `${renderDefault(vars)}\n\nTreat each numbered item as its own claim.`,
      },
    });
    ```

<!-- -->

## 자주 묻는 질문

??? question "충실성 점수가 낮은 것은 검색 문제인가요, 생성 문제인가요?"
    생성 문제입니다. 이미 검색된 `retrieval_context`를 기준으로 `actual_output`을 평가하므로, 낮은 점수는 뒷받침되지 않는 주장(프롬프트나 모델의 문제)을 뜻합니다. 검색 품질은 [컨텍스트 재현율](metrics-contextual-recall.md)과 [컨텍스트 정밀도](metrics-contextual-precision.md)가 다룹니다.

??? question "충실성은 환각 지표와 어떻게 다른가요?"
    충실성은 검색된 `retrieval_context`를 기준으로 `actual_output`을 확인하고("검색한 것에 근거하는가?"), `HallucinationMetric`은 정답인 `context`와 비교합니다. RAG에는 충실성을, 정확하다고 알려진 참조 컨텍스트가 있을 때는 환각을 사용하세요.

??? question "답변 관련성은 높은데 충실성은 낮습니다. 무슨 일인가요?"
    자신 있게 틀리는 전형적인 경우입니다. 주제에 맞는 답변(높은 [답변 관련성](metrics-answer-relevancy.md))이지만 `retrieval_context`가 뒷받침하지 않는 주장에 기대고 있습니다. 모델이 검색된 근거 대신 파라미터에 담긴 지식에 의존하는 것이므로, 근거를 강제하도록 프롬프트를 더 엄격하게 다듬으세요.

??? question "참이라고 알고 있는 주장이 충실하지 않다고 표시되는 이유는 무엇인가요?"
    충실성은 `retrieval_context`로 뒷받침되는 주장에만 점수를 줍니다. 검색된 텍스트에 없는 실제 세계의 진실은 여전히 충실하지 않은 것으로 셉니다. 핵심 진실에 집중하려면 `truths_extraction_limit`을, 경계선 채점을 제어하려면 `penalize_ambiguous_claims`를 사용하세요.
