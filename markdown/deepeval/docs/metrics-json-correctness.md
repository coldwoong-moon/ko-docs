<!-- 원문: https://deepeval.com/docs/metrics-json-correctness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# JSON 정확성

`Single-turn` `Referenceless`

JSON 정확성 지표는 LLM 애플리케이션이 올바른 **JSON 스키마** 로 `actual_output`을 생성할 수 있는지 측정합니다.

!!! note "Note"
    `JsonCorrectnessMetric`은 `ExactMatchMetric`과 마찬가지로 LLM 평가가 아니며, `JsonCorrectnessMetric`을 만들 때 예상하는 JSON 스키마를 제공해야 합니다.

## 필수 인수

`JsonCorrectnessMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

지표 계산에 테스트 케이스 매개변수를 어떻게 사용하는지 알아보려면 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

먼저 `pydantic` `BaseModel`을 만들어 스키마를 정의합니다.

<!-- -->

=== "Python"

    ```python
    from pydantic import BaseModel

    class ExampleSchema(BaseModel):
        name: str
    ```

=== "TypeScript"

    ```typescript
    import { z } from "zod";

    const ExampleSchema = z.object({
      name: z.string(),
    });
    ```

<!-- -->

!!! tip "Tip"
    `actual_output`이 JSON 객체의 리스트라면 기존 스키마를 `RootModel`로 감싸 간단히 리스트 스키마를 만들 수 있습니다. 예를 들면 다음과 같습니다.

    <!-- -->

    === "Python"

        ```python
        from pydantic import RootModel
        from typing import List

        ...

        class ExampleSchemaList(RootModel[List[ExampleSchema]]):
            pass
        ```

    === "TypeScript"

        ```typescript
        // ...

        const ExampleSchemaList = z.array(ExampleSchema);
        ```

    <!-- -->

그런 다음 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있는 `JsonCorrectnessMetric`을 만들 때 이를 `expected_schema`로 제공합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import JsonCorrectnessMetric
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    metric = JsonCorrectnessMetric(
        expected_schema=ExampleSchema,
        model="gpt-4",
        include_reason=True
    )
    test_case = LLMTestCase(
        input="Output me a random Json with the 'name' key",
        # Replace this with the actual output from your LLM application
        actual_output="{'name': null}"
    )

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { JsonCorrectnessMetric } from "deepeval/metrics";
    import { LLMTestCase } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const metric = new JsonCorrectnessMetric({
      expectedSchema: ExampleSchema,
      model: "gpt-4",
      includeReason: true,
    });
    const testCase = new LLMTestCase({
      input: "Output me a random Json with the 'name' key",
      // Replace this with the actual output from your LLM application
      actualOutput: "{'name': null}",
    });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `PromptAlignmentMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **8개** 있습니다.

=== "TypeScript"

    `PromptAlignmentMetric`을 만들 때 필수 매개변수가 **1개**, 선택적 매개변수가 **6개** 있습니다.

<!-- -->

- `expected_schema`: LLM에서 예상되는 JSON의 스키마를 지정하는 `pydantic` `BaseModel`입니다.
- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 이유를 생성하는 데 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `eval_mode`: `deterministic` 또는 `llm`입니다. 점수는 항상 코드에서 계산하며, 평가 모드는 유효하지 않은 출력에 대한 이유만 결정합니다. `deterministic`에서는 모델을 호출하지 않고 스키마 검증 오류 자체를 이유로 사용하고, `llm`에서는 LLM이 이유를 작성합니다. 기본값은 `llm`이며, 구성된 [평가 모드](evaluation-eval-modes.md)가 `system_one`이면 `deterministic`입니다. `system_one`과 `hybrid`는 각각 `deterministic`과 `llm`의 사용 중단된 표기로 여전히 허용됩니다.
- (TypeScript) [선택 사항] `evalMode`: `llm`, `hybrid` 또는 `system_one`입니다. 유효하지 않은 출력에 대한 이유만 결정합니다. LLM이 작성하거나, `system_one`에서는 스키마 검증 오류 자체를 사용합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

!!! info "Info"
    다른 지표와 달리 `model`은 평가가 아니라 이유를 생성하는 데 사용됩니다. `actual_output`의 스키마가 잘못되었고, **그리고** `include_reason`이 `True`로 설정된 경우에만 사용됩니다.

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `JsonCorrectnessMetric`을 실행할 수도 있습니다.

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

단일 테스트 케이스에 `JsonCorrectnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

`PromptAlignmentMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Json Correctness} = \begin{cases} 1 & \text{If the actual output fits the expected schema}, \\ 0 & \text{Otherwise} \end{cases}$$

`JsonCorrectnessMetric`은 평가에 LLM을 사용하지 않으며, 대신 제공된 `expected_schema`를 사용해 `actual_output`을 스키마로 로드할 수 있는지 판단합니다.

## 자주 묻는 질문

??? question "지표가 결정적인데도 모델을 전달해야 하는 이유는 무엇인가요?"
    채점은 결정적입니다. `actual_output`이 `expected_schema`로 로드되는지만 확인합니다. `model`은 `include_reason`이 `True`일 때 유효하지 않은 스키마에 대한 *이유를 생성* 하기만 하며, 이를 건너뛰려면 `include_reason=False`로 설정하세요.

??? question "채점에 비용이 들거나 LLM을 호출하나요?"
    스키마 검증은 무료이며 결정적입니다. 출력이 스키마를 통과하지 못하고 `include_reason`이 `True`일 때만 모델을 호출하며, 이때 토큰 비용이 발생합니다.

??? question "JSON 객체의 리스트인 출력은 어떻게 검증하나요?"
    `pydantic` `BaseModel`을 `RootModel`로 감싸고(예: `class ExampleSchemaList(RootModel[List[ExampleSchema]])`) 이를 `expected_schema`로 전달하세요.

??? question "LLM 심사 지표 대신 JSON 정확성을 언제 사용해야 하나요?"
    의미보다 *구조* 가 중요할 때입니다. 도구 호출, 함수 인수 또는 API 응답이 예상한 필드와 타입으로 파싱되는지 확인하는 경우입니다. JSON의 *내용* 을 심사하려면 LLM 기반 지표와 함께 사용하세요.
