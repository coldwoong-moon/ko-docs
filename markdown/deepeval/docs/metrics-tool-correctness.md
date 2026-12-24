<!-- 원문: https://deepeval.com/docs/metrics-tool-correctness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구 정확성

`Single-turn` `LLM-as-a-judge` `Agent` `Reference-based`

도구 정확성 지표는 AI 에이전트의 함수/도구 호출 능력을 평가하는 에이전트형 LLM 지표입니다. 사용될 것으로 기대한 모든 도구가 실제로 호출되었는지, 그리고 AI 에이전트의 도구 선택이 가장 최적이었는지 비교해 계산합니다.

!!! note "Note"
    `ToolCorrectnessMetric`에서는 정확성의 **엄격함**을 정의할 수 있습니다. 기본적으로 도구 이름이 일치하면 정확한 것으로 보지만, 입력 매개변수와 출력도 일치하도록 요구할 수 있습니다.

## 필수 인수

`ToolCorrectnessMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `tools_called`
- `expected_tools`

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

`ToolCorrectnessMetric()`은 텍스트 기반 및 멀티모달 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Text Based"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase, ToolCall
        from deepeval.metrics import ToolCorrectnessMetric
        from deepeval import evaluate

        test_case = LLMTestCase(
            input="What if these shoes don't fit?",
            actual_output="We offer a 30-day full refund at no extra cost.",
            # Replace this with the tools that was actually used by your AI agent
            tools_called=[ToolCall(name="WebSearch"), ToolCall(name="ToolQuery")],
            expected_tools=[ToolCall(name="WebSearch")],
        )
        metric = ToolCorrectnessMetric()

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, ToolCall } from "deepeval/test-case";
        import { ToolCorrectnessMetric } from "deepeval/metrics";
        import { evaluate } from "deepeval";

        const testCase = new LLMTestCase({
          input: "What if these shoes don't fit?",
          actualOutput: "We offer a 30-day full refund at no extra cost.",
          // Replace this with the tools that was actually used by your AI agent
          toolsCalled: [new ToolCall({ name: "WebSearch" }), new ToolCall({ name: "ToolQuery" })],
          expectedTools: [new ToolCall({ name: "WebSearch" })],
        });
        const metric = new ToolCorrectnessMetric();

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
        from deepeval.metrics import ToolCorrectnessMetric
        from deepeval import evaluate

        metric = ToolCorrectnessMetric(
            threshold=0.7,
            model="gpt-4.1",
            include_reason=True
        )
        test_case = LLMTestCase(
            input=f"What's in this image? {MLLMImage(...)}",
            actual_output=f"The image shows a pair of running shoes."
            tools_called=[ToolCall(name="ImageAnalysis"), ToolCall(name="ToolQuery")],
            expected_tools=[ToolCall(name="ImageAnalysis")],
        )

        # To run metric as a standalone
        # metric.measure(test_case)
        # print(metric.score, metric.reason)

        evaluate(test_cases=[test_case], metrics=[metric])
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, ToolCall, MLLMImage } from "deepeval/test-case";
        import { ToolCorrectnessMetric } from "deepeval/metrics";
        import { evaluate } from "deepeval";

        const metric = new ToolCorrectnessMetric({
          threshold: 0.7,
          model: "gpt-4.1",
          includeReason: true,
        });
        const testCase = new LLMTestCase({
          input: `What's in this image? ${new MLLMImage({ url: "https://shoe-images.com/shoes.png" })}`,
          actualOutput: "The image shows a pair of running shoes.",
          toolsCalled: [new ToolCall({ name: "ImageAnalysis" }), new ToolCall({ name: "ToolQuery" })],
          expectedTools: [new ToolCall({ name: "ImageAnalysis" })],
        });

        // To run metric as a standalone
        // await metric.measure(testCase);
        // console.log(metric.score, metric.reason);

        await evaluate([testCase], [metric]);
        ```

    <!-- -->

=== "Python"

    `ToolCorrectnessMetric`을 만들 때 선택적 매개변수는 **11개**입니다.

=== "TypeScript"

    `ToolCorrectnessMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

<!-- -->

- [선택 사항] `available_tools`: AI 에이전트가 사용할 수 있었던 모든 도구에 대한 컨텍스트를 제공하는 `ToolCall`의 리스트입니다. 이 리스트는 에이전트의 도구 선택 능력을 평가하는 데 사용합니다.
- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `evaluation_params`: 정확성 기준의 엄격함을 나타내는 `ToolCallParams`의 리스트입니다. 사용할 수 있는 옵션은 `ToolCallParams.INPUT_PARAMETERS`와 `ToolCallParams.OUTPUT`입니다. 예를 들어 `ToolCallParams.INPUT_PARAMETERS`는 포함하고 `ToolCallParams.OUTPUT`은 제외한 리스트를 제공하면, 출력이 일치하지 않더라도 도구 이름과 입력 매개변수가 일치하면 도구를 정확한 것으로 간주합니다. 기본값은 빈 리스트입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `should_consider_ordering`: `True`로 설정하면 도구가 호출된 순서를 고려하는 불리언입니다. 예를 들어 `expected_tools=[ToolCall(name="WebSearch"), ToolCall(name="ToolQuery"), ToolCall(name="WebSearch")]`이고 `tools_called=[ToolCall(name="WebSearch"), ToolCall(name="WebSearch"),  ToolCall(name="ToolQuery")]`이면 지표는 도구 호출을 정확한 것으로 봅니다. 항상 수행되는 도구 이름 일치에 적용되며 기본값은 `False`입니다.
- [선택 사항] `should_exact_match`: `True`로 설정하면 `tools_called`와 `expected_tools`가 정확히 같을 것을 요구하는 불리언입니다. 항상 수행되는 도구 이름 및 타입 일치에 적용되며, `ToolCallParams.INPUT_PARAMETERS`와 `ToolCallParams.OUTPUT`이 `evaluation_params`에 포함되어 있으면 이것도 추가로 확인합니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM과 Jev 중 누가 도구 선택 확인(`available_tools`를 제공할 때만 실행됨)에 점수를 매길지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

!!! info "Info"
    `should_exact_match`는 `should_consider_ordering`보다 엄격한 기준이므로, `should_exact_match`가 `True`로 설정되어 있으면 `should_consider_ordering`을 설정해도 아무 효과가 없습니다.

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `ToolCorrectnessMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `ToolCorrectnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ToolCorrectnessMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

!!! note "Note"
    `ToolCorrectnessMetric`은 다른 모든 `deepeval` 지표와 달리 결정론적 평가와 비결정론적 평가를 모두 사용해 최종 점수를 냅니다. `tools_called`, `expected_tools`, `available_tools`를 사용해 최종 점수를 구합니다.

**도구 정확성 지표** 점수는 다음 단계에 따라 계산합니다.

1. 다음 방정식으로 `expected_tools`를 사용해 `tools_called`의 결정론적 점수를 구합니다.

$$\text{Tool Correctness} = \frac{\text{Number of Correctly Used Tools (or Correct Input Parameters/Outputs)}}{\text{Total Number of Tools Called}} $$

- 이 지표는 AI 에이전트의 `tools_called`를 `expected_tools`의 리스트와 비교해 에이전트의 도구 사용 정확도를 평가합니다. 점수 1은 AI 에이전트가 사용한 모든 도구가 `expected_tools`의 리스트, `should_consider_ordering`, `should_exact_match`에 따라 정확하게 호출되었음을 나타내고, 점수 0은 `tools_called` 중 정확하게 호출된 것이 없음을 뜻합니다.

!!! info "Info"
    `should_exact_match`를 지정하지 않고 `ToolCallParams.INPUT_PARAMETERS`가 `evaluation_params`에 포함되어 있으면, 정확성은 올바른 입력 매개변수의 비율에 따른 백분율 점수가 될 수 있습니다(해당하는 경우 이름과 출력은 정확하다고 가정).

2. `available_tools`를 제공하면 `ToolCorrectnessMetric`은 `available_tools`를 참조로 LLM을 사용해 `tools_called`가 주어진 작업에 가장 최적이었는지도 알아냅니다. 최종 점수는 **두 점수 중 최솟값**입니다. `available_tools`를 제공하지 않으면 LLM 기반 평가는 수행하지 않습니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 2단계의 도구 선택 확인에 LLM 대신 System One 모델인 Jev가 점수를 매깁니다. `input`, `tools_called`, `available_tools`에 대해 "부합하지 않음"부터 "완전히 적절함"까지의 평점 하나를 매기며 이는 0에서 1로 매핑됩니다. Jev 호출이 실패하면 대신 LLM이 확인에 점수를 매깁니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서도 Jev가 같은 방식으로 도구 선택 확인에 점수를 매기지만, LLM을 만들지 않으므로 Jev 오류가 발생합니다.

어떤 평가 모드에서든 1단계의 결정론적 점수와 최종 이유에는 모델을 사용하지 않습니다.

## 자주 묻는 질문

??? question "도구 정확성은 LLM을 사용하나요?"
    대체로 사용하지 않습니다. 핵심 점수는 `tools_called`와 `expected_tools`를 비교해 일치하는 개수를 세므로 결정론적입니다. LLM은 최적성을 심사하기 위해 `available_tools`를 전달할 때만 사용하며, 최종 점수는 둘의 **최솟값**입니다.

??? question "도구 이름만 일치하는 것보다 더 엄격하게 하려면 어떻게 하나요?"
    입력/출력도 일치시키려면 `evaluation_params`에 `ToolCallParams.INPUT_PARAMETERS`나 `ToolCallParams.OUTPUT`을 추가하세요. 호출 순서에는 `should_consider_ordering=True`를, 동일한 리스트에는 `should_exact_match=True`를 사용하세요(순서 설정을 재정의함).

??? question "도구 정확성과 인수 정확성의 차이는 무엇인가요?"
    도구 정확성은 `expected_tools`를 기준으로 **올바른 도구**가 호출되었는지 결정론적으로 확인합니다. [인수 정확성](metrics-argument-correctness.md)은 참조 없이 LLM으로 그 도구에 전달된 **인수**를 확인합니다.

??? question "에이전트가 단순히 유효한 도구가 아니라 가장 좋은 도구를 골랐는지 평가할 수 있나요?"
    네. `available_tools`를 전달하면 LLM이 `tools_called`가 최적이었는지 심사합니다. 이것이 없으면 지표는 `expected_tools`를 기준으로 호출을 결정론적으로 확인하기만 합니다.

??? question "LangChain, OpenAI 또는 다른 프레임워크에서 도구 정확성을 사용할 수 있나요?"
    네. `deepeval`은 [LangChain](../integrations/frameworks/langchain.md), [OpenAI](../integrations/frameworks/openai.md), LlamaIndex, CrewAI 등으로 만든 에이전트를 자동으로 추적합니다. 모든 [프레임워크 통합](../integrations/index.md)을 참고하세요.
