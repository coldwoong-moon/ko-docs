<!-- 원문: https://deepeval.com/docs/metrics-summarization | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 요약

`Jev` `Referenceless`

요약 지표는 LLM-as-a-judge를 사용해 LLM(애플리케이션)이 원문의 필요한 세부 내용을 포함하면서 사실적으로 정확한 요약을 생성하는지 판단합니다. `deepeval`의 요약 작업에서 원문은 `input`을, 요약은 `actual_output`을 가리킵니다.

!!! note "Note"
    `SummarizationMetric`은 `deepeval`의 기본 지표 중 유일하게 캐시할 수 없는 지표입니다.

## 필수 인수

`SummarizationMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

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

다음 `input`과 `actual_output`을 예로 들어 보겠습니다.

<!-- -->

=== "Python"

    ```python
    # This is the original text to be summarized
    input = """
    The 'coverage score' is calculated as the percentage of assessment questions
    for which both the summary and the original document provide a 'yes' answer. This
    method ensures that the summary not only includes key information from the original
    text but also accurately represents it. A higher coverage score indicates a
    more comprehensive and faithful summary, signifying that the summary effectively
    encapsulates the crucial points and details from the original content.
    """

    # This is the summary, replace this with the actual output from your LLM application
    actual_output="""
    The coverage score quantifies how well a summary captures and
    accurately represents key information from the original text,
    with a higher score indicating greater comprehensiveness.
    """
    ```

=== "TypeScript"

    ```typescript
    // This is the original text to be summarized
    const input = `
    The 'coverage score' is calculated as the percentage of assessment questions
    for which both the summary and the original document provide a 'yes' answer. This
    method ensures that the summary not only includes key information from the original
    text but also accurately represents it. A higher coverage score indicates a
    more comprehensive and faithful summary, signifying that the summary effectively
    encapsulates the crucial points and details from the original content.
    `;

    // This is the summary, replace this with the actual output from your LLM application
    const actualOutput = `
    The coverage score quantifies how well a summary captures and
    accurately represents key information from the original text,
    with a higher score indicating greater comprehensiveness.
    `;
    ```

<!-- -->

[종단 간](evaluation-end-to-end-llm-evals.md) 평가에 `SummarizationMetric`을 다음과 같이 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import SummarizationMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate
    ...

    test_case = LLMTestCase(input=input, actual_output=actual_output)
    metric = SummarizationMetric(
        threshold=0.5,
        model="gpt-4",
        assessment_questions=[
            "Is the coverage score based on a percentage of 'yes' answers?",
            "Does the score ensure the summary's accuracy with the source?",
            "Does a higher score mean a more comprehensive summary?"
        ]
    )

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { SummarizationMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";
    // ...

    const testCase = new LLMTestCase({ input, actualOutput });
    const metric = new SummarizationMetric({
      threshold: 0.5,
      model: "gpt-4",
      assessmentQuestions: [
        "Is the coverage score based on a percentage of 'yes' answers?",
        "Does the score ensure the summary's accuracy with the source?",
        "Does a higher score mean a more comprehensive summary?",
      ],
    });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `SummarizationMetric` 클래스를 인스턴스화할 때 선택적 매개변수가 **12개** 있습니다.

=== "TypeScript"

    `SummarizationMetric` 클래스를 인스턴스화할 때 선택적 매개변수가 **9개** 있습니다.

<!-- -->

- [선택 사항] `threshold`: 통과 임곗값입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `assessment_questions`: **'yes' 또는 'no'로 답할 수 있는 폐쇄형 질문** 의 리스트입니다. 요약이 이상적으로 답할 수 있기를 바라는 질문이며, 사용 사례에 좋은 요약이 어떤 모습인지 이미 알고 있다면 특히 유용합니다. `assessment_questions`를 제공하지 않으면 평가 시점에 `assessment_questions` 세트를 생성해 드립니다. `assessment_questions`는 커버리지 점수를 계산하는 데 사용됩니다.
- [선택 사항] `n`: `assessment_questions`를 제공하지 않았을 때 생성할 평가 질문의 수입니다. 기본값은 5입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: True로 설정하면 엄격한 평가 기준을 강제하는 불리언입니다. 엄격 모드에서는 지표 점수가 이진이 됩니다. 점수 1은 완벽한 결과를 나타내고, 완벽하지 않은 결과는 모두 0점입니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `truths_extraction_limit`: 설정하면 `input`에서 추출할 사실적 진실의 최대 개수를 결정하는 숫자입니다. 추출한 진실은 부합 점수를 판단하는 데 사용하며, 평가 `model`이 정한 중요도 순으로 정렬됩니다. 기본값은 `None`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

!!! note "Note"
    때로는 `input`에서 가장 중요한 사실적 진실만 고려하고 싶을 수 있습니다. 그런 경우 `truths_extraction_limit` 매개변수를 설정해 평가 중에 고려할 진실의 최대 개수를 제한할 수 있습니다.

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `SummarizationMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `SummarizationMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `SummarizationMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`SummarizationMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Summarization} = \min(\text{Alignment Score}, \text{Coverage Score})$$

나누어 살펴보면 다음과 같습니다.

- **부합 점수(alignment score)** 는 요약에 원문에 대한 환각이나 원문과 모순되는 정보가 들어 있는지 판단합니다.
- **커버리지 점수(coverage score)** 는 요약에 원문의 필요한 정보가 들어 있는지 판단합니다.

부합 점수는 [`HallucinationMetric`](metrics-hallucination.md)의 점수와 비슷한 반면, 커버리지 점수는 먼저 'yes' 또는 'no'로만 답할 수 있는 폐쇄형 질문 `n`개를 생성한 다음, 원문과 요약이 같은 답을 내는 비율을 계산해 구합니다.

두 점수는 다음과 같이 `SummarizationMetric`의 점수 세부 내역에서 확인할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import SummarizationMetric
    from deepeval.test_case import LLMTestCase
    ...

    test_case = LLMTestCase(...)
    metric = SummarizationMetric(...)

    metric.measure(test_case)
    print(metric.score)
    print(metric.reason)
    print(metric.score_breakdown)
    ```

=== "TypeScript"

    ```typescript
    import { SummarizationMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    // ...

    const testCase = new LLMTestCase({ input: "...", actualOutput: "..." });
    const metric = new SummarizationMetric({ threshold: 0.5 });

    await metric.measure(testCase);
    console.log(metric.score);
    console.log(metric.reason);
    console.log(metric.scoreBreakdown);
    ```

<!-- -->

!!! note "Note"
    요약 점수는 부합 점수와 커버리지 점수의 최솟값이므로, 둘 중 하나라도 0이면 최종 요약 점수는 0이 됩니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 부합 분류에 답합니다. 요약의 주장마다 예/아니요 질문이 하나씩 있으며, `P(yes) > 0.65`이면 부합함, `< 0.35`이면 모순됨, 그 사이는 경계선으로 셉니다. 추출, 방정식, 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다. 커버리지 점수는 계속 LLM이 담당합니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원문(`input`)과 요약(`actual_output`)을 보내고 다음을 질문합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| 요약 `actual_output`의 모든 주장은 원문 `input`의 사실과 일치하며, 원문과 모순되거나 원문에 없는 정보를 더하는 주장이 없다. | Noul | 2 |
| 요약 `actual_output`은 원문 `input`의 요점을 다룬다. | Noul | 1 |
| 요약 `actual_output`은 원문 `input`의 중요한 정보를 얼마나 보존하는가? (거의 없음 → 전부) | Score | 1 |
| 요약 `actual_output`만 읽고도 이 질문에 원문 `input`에서와 같은 방식으로 답할 수 있다: *&lt;assessment question&gt;* | Noul | 1 |

마지막 행은 `assessment_questions`의 항목마다 한 번씩 반복되며, 항목이 주어지지 않으면 생략됩니다.

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "요약이 사실적으로 정확한데 왜 점수가 그렇게 낮나요?"
    점수는 부합 점수와 커버리지 점수 중 더 낮은 값이므로, 정확하지만 핵심 세부 내용을 빠뜨린 요약은 낮은 커버리지 점수에 묶입니다. 어느 쪽이 점수를 끌어내리는지 보려면 `metric.score_breakdown`을 확인하세요.

??? question "이 지표는 환각된 정보와 누락된 정보를 어떻게 감지하나요?"
    두 가지 별도의 검사를 합니다. 부합 점수는 모순되거나 세부 내용을 지어낸 요약의 주장(환각)을 표시하고, 커버리지 점수는 예/아니요 질문을 사용해 빠진 핵심 사항(누락)을 잡아냅니다.

??? question "deepeval이 평가 질문을 생성하게 하지 않고 직접 제공해야 하는 경우는 언제인가요?"
    좋은 요약이 무엇에 답해야 하는지 알고 있을 때 `assessment_questions`를 제공하세요. 커버리지 점수를 중요하게 여기는 사항에 고정해 줍니다. 생략하면 질문 `n`개(기본값 5)를 자동으로 생성하며, 탐색에는 괜찮지만 덜 결정적입니다.

??? question "이 지표가 가장 중요한 사실에만 집중하게 하려면 어떻게 하나요?"
    `input`에서 가져오는 사실적 진실의 수에 상한을 두려면 `truths_extraction_limit`를 설정하세요. 진실은 중요도 순으로 정렬되므로, 한도를 두면 긴 문서가 사소한 세부 내용 때문에 감점되는 것을 피할 수 있습니다. 기본값은 `None`입니다.
