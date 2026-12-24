<!-- 원문: https://deepeval.com/docs/metrics-answer-relevancy | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 답변 관련성

`Jev` `Single-turn` `Referenceless` `RAG`

답변 관련성 지표는 LLM-as-a-judge를 사용해, 제공된 `input`에 비해 LLM 애플리케이션의 `actual_output`이 얼마나 관련 있는지 평가함으로써 RAG 파이프라인 생성기의 품질을 측정합니다. `deepeval`의 답변 관련성 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! tip "Tip"
    [RAG 평가](../guides/guides-rag-evaluation.md)에 대한 자세한 안내서가 있습니다. `deepeval`의 RAG 지표에 대한 모든 것을 설명하므로 적극 권장합니다.

## 필수 인수

`AnswerRelevancyMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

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

`AnswerRelevancyMetric`은 텍스트 기반 및 멀티모달 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Text Based"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.test_case import LLMTestCase
        from deepeval import evaluate

        metric = AnswerRelevancyMetric(
            threshold=0.7,
            model="gpt-4.1",
            include_reason=True
        )
        test_case = LLMTestCase(
            input="What if these shoes don't fit?",
            # Replace this with the output from your LLM app
            actual_output="We offer a 30-day full refund at no extra cost."
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { evaluate } from "deepeval";

        const metric = new AnswerRelevancyMetric({
          threshold: 0.7,
          model: "gpt-4.1",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: "What if these shoes don't fit?",
          // Replace this with the output from your LLM app
          actualOutput: "We offer a 30-day full refund at no extra cost.",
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
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval import evaluate

        metric = AnswerRelevancyMetric(
            threshold=0.7,
            model="gpt-4.1",
            include_reason=True
        )
        test_case = LLMTestCase(
            input=f"Tell me about this landmark in France: {MLLMImage(...)}",
            # Replace this with the output from your LLM app
            actual_output=f"This appears to be Eiffel Tower, which is a famous landmark in France"
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, MLLMImage } from "deepeval/test-case";
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { evaluate } from "deepeval";

        const metric = new AnswerRelevancyMetric({
          threshold: 0.7,
          model: "gpt-4.1",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: `Tell me about this landmark in France: ${new MLLMImage({
            url: "...",
          })}`,
          // Replace this with the output from your LLM app
          actualOutput: `This appears to be Eiffel Tower, which is a famous landmark in France`,
        });

        // To run metric as a standalone
        // await metric.measure(testCase);
        // console.log(metric.score, metric.reason);

        await evaluate([testCase], [metric]);
        ```

    <!-- -->

=== "Python"

    `AnswerRelevancyMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `AnswerRelevancyMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `evaluation_template`: `AnswerRelevancyTemplate` 타입이며, `AnswerRelevancyMetric` 점수를 계산하는 데 사용하는 [기본 프롬프트를 재정의](#customize-your-template)할 수 있게 합니다. 기본값은 `deepeval`의 기본 프롬프트입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `AnswerRelevancyMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `AnswerRelevancyMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `AnswerRelevancyMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`AnswerRelevancyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Answer Relevancy} = \frac{\text{Number of Relevant Statements}}{\text{Total Number of Statements}}$$

`AnswerRelevancyMetric`은 먼저 LLM을 사용해 `actual_output`에 있는 모든 진술을 추출한 다음, 같은 LLM을 사용해 각 진술이 `input`과 관련 있는지 분류합니다.

!!! note "Note"
    `measure()` 메서드를 디버깅하려면 `deepeval`의 **모든** 지표에서 `verbose_mode`를 `True`로 설정할 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        ...

        metric = AnswerRelevancyMetric(verbose_mode=True)
        metric.measure(test_case)
        ```

    === "TypeScript"

        ```typescript
        // ...

        const metric = new AnswerRelevancyMetric({ verboseMode: true });
        await metric.measure(testCase);
        ```

    <!-- -->

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 분류 단계에 답합니다. 진술마다 예/아니요 질문이 하나씩 있으며, `P(yes) > 0.65`이면 관련 있음, `< 0.35`이면 관련 없음, 그 사이는 경계선으로 셉니다. 추출, 방정식, 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `input`과 `actual_output`을 보내고 세 가지 질문을 합니다.

| 질문                                                                                            | 유형  | 가중치 |
| --------------------------------------------------------------------------------------------------- | ----- | ------ |
| `actual_output`의 모든 진술은 `input`을 다루는 데 관련 있다.                               | Noul  | 2      |
| `actual_output`은 다른 주제나 더 넓은 주제가 아니라 `input`이 요청한 것을 직접 다룬다. | Noul  | 1      |
| `actual_output` 중 `input`을 다루는 데 관련 있는 부분은 얼마나 되는가? (전혀 없음 → 전부)             | Score | 1      |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 템플릿 사용자 지정하기

`deepeval`의 `AnswerRelevancyMetric`은 LLM-as-a-judge가 평가하므로, [`deepeval`의 기본 프롬프트 템플릿을 재정의](metrics-introduction.md#customize-metric-prompts)해 지표 정확도를 높일 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- [사용자 지정 평가 LLM](../guides/guides-using-custom-llms.md)을 사용하는 경우. 특히 지시를 따르는 능력이 약한 작은 모델인 경우입니다.
- 기본 프롬프트에서 사용하는 예시를 기대에 더 잘 맞도록 사용자 지정하려는 경우.

!!! tip "Tip"
    기본 프롬프트가 어떤 모습인지는 [GitHub의 여기](https://github.com/confident-ai/deepeval/tree/main/deepeval/metrics/answer_relevancy/templates)에서 알아볼 수 있으며, 필요에 맞게 조정하는 방법을 이해하려면 위의 [계산 방법](#how-is-it-calculated) 섹션을 읽어야 합니다.

`AnswerRelevancyMetric` 알고리즘의 진술 생성 단계를 재정의하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.answer_relevancy import AnswerRelevancyTemplate
    from deepeval.metrics import AnswerRelevancyMetric

    # Define custom template
    class CustomTemplate(AnswerRelevancyTemplate):
        @staticmethod
        def generate_statements(actual_output: str):
            return f"""Given the text, breakdown and generate a list of statements presented.

    Example:
    Our new laptop model features a high-resolution Retina display for crystal-clear visuals.

    {{
        "statements": [
            "The new laptop model has a high-resolution Retina display."
        ]
    }}
    ===== END OF EXAMPLE ======

    Text:
    {actual_output}

    JSON:
    """

    # Inject custom template to metric
    metric = AnswerRelevancyMetric(evaluation_template=CustomTemplate)
    metric.measure(...)
    ```

=== "TypeScript"

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";

    // Inject custom template to metric
    const metric = new AnswerRelevancyMetric({
      evaluationTemplate: {
        generateStatements: ({ actualOutput }) =>
          `Given the text, breakdown and generate a list of statements presented.

    Example:
    Our new laptop model features a high-resolution Retina display for crystal-clear visuals.

    {
        "statements": [
            "The new laptop model has a high-resolution Retina display."
        ]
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
    const metric = new AnswerRelevancyMetric({
      evaluationTemplate: {
        generateStatements: (vars, renderDefault) =>
          `${renderDefault(vars)}\n\nTreat each bullet point as its own statement.`,
      },
    });
    ```

<!-- -->

## 자주 묻는 질문

??? question "답변 관련성 점수가 높으면 답변이 사실적으로 정확하다는 뜻인가요?"
    아니요. `actual_output`의 진술이 `input`을 다루는지만 확인하고, 검색된 컨텍스트에 근거하는지는 확인하지 않습니다. 답변이 주제에 맞으면서도 환각일 수 있습니다. 사실 오류를 잡아내려면 [충실성](metrics-faithfulness.md)과 함께 사용하세요.

??? question "답변 관련성이 낮습니다. 검색기와 생성기 중 어느 쪽의 문제인가요?"
    생성기입니다. `actual_output`을 `input`과 비교하며 `retrieval_context`는 전혀 보지 않으므로, 점수가 낮다면 장황하거나, 답을 회피하거나, 주제에서 벗어나는 프롬프트나 모델이 원인입니다. 검색에는 컨텍스트 지표를 사용하세요.

??? question "사용하려면 참조 답변이나 정답 데이터가 필요한가요?"
    아니요. 무참조입니다. `input`과 `actual_output`만 필요하므로 작성할 `expected_output`이 없고 실시간 운영 트래픽에 실행할 수 있습니다. [테스트 케이스 문서](evaluation-test-cases.md#llm-test-case)를 참고하세요.

??? question "답변이 괜찮아 보이는데 점수가 낮은 이유는 무엇인가요?"
    `actual_output`의 진술 중 몇 개가 `input`과 관련 있는지 세므로, 핵심 답변이 정확하더라도 서두, 단서, 곁가지가 점수를 끌어내립니다. 어떤 진술이 표시되었는지 보려면 `verbose_mode=True`로 설정하세요.
