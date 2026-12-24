<!-- 원문: https://deepeval.com/docs/metrics-argument-correctness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인수 정확성

`Jev` `Single-turn` `LLM-as-a-judge` `Agent` `Referenceless`

인수 정확성 지표는 AI 에이전트가 호출하는 도구에 대해 올바른 인수를 생성하는 능력을 평가하는 에이전트형 LLM 지표입니다. 입력을 바탕으로 각 도구 호출의 인수가 올바른지 판단해 계산합니다.

!!! info "Info"
    `ArgumentCorrectnessMetric`은 LLM을 사용해 인수 정확성을 판단하며 무참조이기도 합니다. 인수 정확성을 결정론적으로 평가하려면 대신 [도구 정확성 지표](metrics-tool-correctness.md)를 참고하세요.

## 필수 인수

`ArgumentCorrectnessMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `tools_called`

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

`ArgumentCorrectnessMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import ArgumentCorrectnessMetric
    from deepeval.test_case import LLMTestCase, ToolCall
    from deepeval import evaluate

    metric = ArgumentCorrectnessMetric(
        threshold=0.7,
        model="gpt-4",
        include_reason=True
    )
    test_case = LLMTestCase(
        input="When did Trump first raise tariffs?",
        actual_output="Trump first raised tariffs in 2018 during the U.S.-China trade war.",
        tools_called=[
            ToolCall(
                name="WebSearch Tool",
                description="Tool to search for information on the web.",
                input={"search_query": "Trump first raised tariffs year"}
            ),
            ToolCall(
                name="History FunFact Tool",
                description="Tool to provide a fun fact about the topic.",
                input={"topic": "Trump tariffs"}
            )
        ]
    )

    # To run metric as a standalone
    # metric.measure(test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { ArgumentCorrectnessMetric } from "deepeval/metrics";
    import { LLMTestCase, ToolCall } from "deepeval/test-case";
    import { evaluate } from "deepeval";

    const metric = new ArgumentCorrectnessMetric({
      threshold: 0.7,
      model: "gpt-4",
      includeReason: true,
    });
    const testCase = new LLMTestCase({
      input: "When did Trump first raise tariffs?",
      actualOutput: "Trump first raised tariffs in 2018 during the U.S.-China trade war.",
      toolsCalled: [
        new ToolCall({
          name: "WebSearch Tool",
          description: "Tool to search for information on the web.",
          inputParameters: { search_query: "Trump first raised tariffs year" },
        }),
        new ToolCall({
          name: "History FunFact Tool",
          description: "Tool to provide a fun fact about the topic.",
          inputParameters: { topic: "Trump tariffs" },
        }),
      ],
    });

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
    ```

<!-- -->

=== "Python"

    `ArgumentCorrectnessMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `ArgumentCorrectnessMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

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

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `ArgumentCorrectnessMetric`을 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import observe, update_current_span
    ...

    @observe(metrics=[metric])
    def inner_component():
        # Set test case at runtime
        test_case = LLMTestCase(input="...", actual_output="...", tools_called=[...])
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
        const testCase = new LLMTestCase({
          input: "...",
          actualOutput: "...",
          toolsCalled: [new ToolCall({ name: "..." })],
        });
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

지표가 연결된 스팬에 자체 `tools_called`가 없으면 `deepeval`은 추적에서 이를 가져옵니다. 각 도구 호출은 그 인수를 선택한 LLM 스팬에 속합니다. 도구 스팬의 부모가 LLM 스팬이면 그 부모, 그렇지 않으면 같은 수준에서 그 앞에 있는 가장 최근의 LLM 스팬입니다.

- **에이전트(또는 그 밖의 다른) 스팬에서는** 그 아래에 중첩된 모든 LLM 스팬의 도구 호출을 해당 스팬의 `input`을 기준으로 심사합니다.
- **LLM 스팬에서는** 그 LLM 스팬이 수행한 도구 호출을 심사합니다.
- **도구 스팬에서는** 그 도구 호출을, 호출을 수행한 LLM 스팬의 `input`을 기준으로 심사합니다.
- **추적에서는** 추적에 있는 모든 LLM 스팬의 도구 호출을 심사합니다.

### 단독으로

단일 테스트 케이스에 `ArgumentCorrectnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `ArgumentCorrectnessMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`ArgumentCorrectnessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Argument Correctness} = \frac{\text{Number of Correctly Generated Input Parameters}}{\text{Total Number of Tool Calls}}$$

`ArgumentCorrectnessMetric`은 입력에 설명된 작업을 바탕으로 각 도구 호출의 인수(입력 매개변수)가 정확한지 평가합니다.

!!! note "Note"
    `measure()` 메서드를 디버깅하려면 `deepeval`의 **모든** 지표에서 `verbose_mode`를 `True`로 설정할 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        ...

        metric = ArgumentCorrectnessMetric(verbose_mode=True)
        metric.measure(test_case)
        ```

    === "TypeScript"

        ```typescript
        // ...

        const metric = new ArgumentCorrectnessMetric({ verboseMode: true });
        await metric.measure(testCase);
        ```

    <!-- -->

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 평가에 답합니다. 도구 호출마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 정확한 것으로 셉니다. 방정식과 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 원시 `input`과 구조화된 `tools_called`를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `tools_called`의 모든 도구 호출에는 `input`을 올바르게 다루는 `input_parameters`가 있다. | Noul | 2 |
| `tools_called`의 도구 호출 중 `input_parameters`가 누락되었거나, `input`과 관련 없거나, `input`에 맞지 않는 것이 없다. | Noul | 1 |
| `tools_called`의 도구 호출 중 `input`을 올바르게 다루는 `input_parameters`가 있는 것은 얼마나 되는가? (전혀 없음 → 전부) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "에이전트가 올바른 도구를 호출했지만 잘못된 인수를 전달했습니다. 어떤 지표가 이를 잡아내나요?"
    인수 정확성입니다. LLM이 `input`을 기준으로 심사해 도구 호출마다 **인수**에 점수를 매깁니다. [도구 정확성](metrics-tool-correctness.md)은 올바른 도구를 선택했으므로 그런 실행을 통과시킵니다.

??? question "인수 정확성에 기대 도구가 필요한가요?"
    아니요. 무참조입니다. [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)에 `input`, `actual_output`, `tools_called`만 제공하세요. LLM이 각 호출의 인수가 입력에 맞는지 심사합니다.

??? question "도구 정확성과 인수 정확성의 차이는 올바른 도구와 올바른 입력의 차이인가요?"
    정확합니다. [도구 정확성](metrics-tool-correctness.md)은 `expected_tools`를 기준으로 "올바른 도구인가?"를 결정론적으로 확인하고, 인수 정확성은 LLM으로 "올바른 입력인가?"를 확인합니다. 선택과 인수를 모두 검증하려면 둘 다 사용하세요.

??? question "인수 정확성은 결정론적인가요, 아니면 LLM이 심사하나요?"
    LLM이 심사합니다. 올바른 입력 매개변수 ÷ 전체 도구 호출이며, LLM이 정확성을 결정합니다. 기대 입력과 결정론적으로 비교하려면 `ToolCallParams.INPUT_PARAMETERS`와 함께 [도구 정확성](metrics-tool-correctness.md)을 사용하세요.

??? question "LangChain, OpenAI 또는 다른 프레임워크에서 인수 정확성을 사용할 수 있나요?"
    네. `deepeval`은 [LangChain](../integrations/frameworks/langchain.md), [OpenAI](../integrations/frameworks/openai.md), LlamaIndex, CrewAI 등으로 만든 에이전트를 자동으로 추적합니다. 모든 [프레임워크 통합](../integrations/index.md)을 참고하세요.
