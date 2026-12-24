<!-- 원문: https://deepeval.com/docs/metrics-plan-quality | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 계획 품질

`Jev` `LLM-as-a-judge` `Single-turn` `Agent` `Trajectory` `Referenceless`

계획 품질 지표는 에이전트의 추적에서 작업과 계획을 추출하고, 이를 사용해 작업을 완료하기 위한 **계획의 품질**을 평가하는 에이전트형 지표입니다. 스스로 설명하는 평가이므로 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    계획 품질 지표는 **에이전트의 전체 추적**을 분석해 계획을 추출하고 그 계획의 품질을 평가하므로 [추적 설정](evaluation-llm-tracing.md)이 필요합니다.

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

시작하려면 [추적을 설정](evaluation-llm-tracing.md)하고 에이전트의 `@observe` 태그나 `evals_iterator` 메서드에 `PlanQualityMetric()`을 제공하기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from somewhere import llm
    from deepeval.tracing import observe, update_current_trace
    from deepeval.dataset import Golden, EvaluationDataset
    from deepeval.metrics import PlanQualityMetric
    from deepeval.test_case import ToolCall

    @observe
    def tool_call(input):
        ...
        return [ToolCall(name="CheckWhether")]

    @observe
    def agent(input):
        tools = tool_call(input)
        output = llm(input, tools)
        update_current_trace(
            input=input,
            output=output,
            tools_called=tools
        )
        return output

    # Create dataset
    dataset = EvaluationDataset(goldens=[Golden(input="What's the weather like in SF?")])

    # Initialize metric
    metric = PlanQualityMetric(threshold=0.7, model="gpt-4o")

    # Loop through dataset
    for golden in dataset.evals_iterator(metrics=[metric]):
        agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { observe, updateCurrentTrace } from "deepeval/tracing";
    import { Golden, EvaluationDataset } from "deepeval/dataset";
    import { PlanQualityMetric } from "deepeval/metrics";
    import { ToolCall } from "deepeval/test-case";
    import { llm } from "./somewhere";

    const toolCall = observe({
      type: "tool",
      fn: async (input: string) => {
        // ...
        return [new ToolCall({ name: "CheckWhether" })];
      },
    });

    const agent = observe({
      type: "agent",
      fn: async (input: string) => {
        const tools = await toolCall(input);
        const output = await llm(input, tools);
        updateCurrentTrace({
          input,
          output,
          toolsCalled: tools,
        });
        return output;
      },
    });

    // Create dataset
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What's the weather like in SF?" })],
    });

    // Initialize metric
    const metric = new PlanQualityMetric({ threshold: 0.7, model: "gpt-4o" });

    // Loop through dataset
    for await (const golden of dataset.evalsIterator({ metrics: [metric] })) {
      await agent((golden as Golden).input);
    }
    ```

<!-- -->

=== "Python"

    `PlanQualityMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `PlanQualityMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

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

`evals_iterator`의 동작 방식을 더 알아보려면 [여기를 클릭하세요](evaluation-end-to-end-llm-evals.md#e2e-evals-for-tracing).

!!! info "Info"
    `PlanQualityMetric`은 추적 전용 에이전트형 지표입니다. 따라서 다른 `deepeval` 지표와 달리 단독으로 사용할 수 없으며, **반드시** `evals_iterator`나 `observe` 데코레이터에서 사용해야 합니다.

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `PlanQualityMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`PlanQualityMetric` 점수는 다음 단계에 따라 계산합니다.

- 추적에서 **작업**을 추출합니다. 이는 에이전트에 대한 사용자의 목표나 의도를 정의하며 실행할 수 있는 것입니다.
- 추적에서 **계획**을 추출합니다. 계획은 에이전트의 `thinking`이나 `reasoning`에서 추출합니다. 추적에 계획을 명확하게 정의하거나 암시하는 진술이 없으면 지표는 기본적으로 점수 `1`로 통과합니다.

$$\text{Plan Quality Score} = \text{AlignmentScore}(\text{Task}, \text{Plan})$$

- **부합 점수(Alignment Score)** 는 계획과 작업처럼 미리 처리하고 추출한 모든 정보로 LLM이 최종 점수를 생성한 것입니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 여전히 LLM이 작업과 계획을 추출하지만, 계획 품질 점수는 System One 모델인 Jev가 5단계 평점으로 매기며 이는 0에서 1로 매핑됩니다. 이유에는 Jev의 점수와 신뢰도가 표시됩니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 추적(각 스팬의 이름, 유형, 입력, 출력, 도구 호출만)을 보내고 세 가지 선택 질문을 합니다. 각 질문에는 적용되지 않음을 뜻하는 "에이전트가 계획을 말하지 않음" 선택지가 있으므로 계획이 없는 에이전트의 점수는 1입니다. 질문은 다음과 같습니다.

| 질문                                                                                                                                                                                                                                                                                                                                                                                                                      | 유형   | 가중치 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ |
| 에이전트가 `trace`에서 (추론, 생각 또는 명시적인 계획으로) 말한 계획을 작성된 대로 수행하면, 모든 요구 사항과 전제 조건을 다루면서 사용자가 `trace`의 루트 스팬 입력에서 준 작업을 완전히 완수하는가? (예, 계획이 완전함, 아니요, 계획에 요구 사항이나 전제 조건이 누락됨, 에이전트가 계획을 말하지 않음)                                                                    | Choice | 2      |
| 에이전트가 `trace`에서 (추론, 생각 또는 명시적인 계획으로) 말한 계획의 모든 단계는 실행할 만큼 구체적이고, 사용자가 `trace`의 루트 스팬 입력에서 준 작업에 필요하고, 논리적인 순서로 되어 있으며, 모호하거나 중복되거나 작업에서 벗어난 단계가 없는가? (예, 모든 단계가 명확하고 필요하며 순서가 좋음, 아니요, 일부 단계가 모호하거나 중복되거나 작업에서 벗어났거나 순서가 어긋남, 에이전트가 계획을 말하지 않음) | Choice | 1      |
| 에이전트가 `trace`에서 (추론, 생각 또는 명시적인 계획으로) 말한 계획은 사용자가 `trace`의 루트 스팬 입력에서 준 작업을 완수하는 데 얼마나 좋은가? (부적절한 계획, 약한 계획, 적절하지만 결함이 있는 계획, 좋은 계획, 훌륭한 계획, 에이전트가 계획을 말하지 않음)                                                                                                                                   | Choice | 1      |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "계획을 명시적으로 정의한 적이 없다면 계획 품질은 어디에서 계획을 찾나요?"
    추적에 있는 에이전트의 `thinking`이나 `reasoning`에서, 작업을 어떻게 해결할지 암시하는 모든 진술을 찾습니다. 그런 진술이 없으면 지표는 기본적으로 `1`로 통과하므로, 의미 있는 점수를 얻으려면 에이전트의 추론을 드러내세요.

??? question "계획 품질과 계획 준수의 차이는 무엇인가요?"
    계획 품질은 실행을 무시하고 작업과 계획 사이의 `AlignmentScore`로 **계획이 좋았는지** 심사합니다. [계획 준수](metrics-plan-adherence.md)는 에이전트가 그것을 **따랐는지** 심사합니다. 계획과 실행을 분리하려면 둘 다 사용하세요.

??? question "단독 테스트 케이스에 계획 품질을 실행할 수 없는 이유는 무엇인가요?"
    계획은 추적에 있으므로 추적 전용입니다. [추적을 설정](evaluation-llm-tracing.md)하거나 LangChain, OpenAI 같은 [프레임워크 통합](../integrations/index.md)을 통해 **반드시** 추적에 `PlanQualityMetric()`을 연결해야 합니다.

??? question "에이전트가 명시적인 추론을 내보내지 않으면 계획 품질은 무엇을 반환하나요?"
    점수 `1`입니다. `thinking`이나 `reasoning`에서 추출할 계획이 없으면 지표는 기본적으로 통과합니다. 예상치 못한 만점은 보통 추적에 계획 단계가 드러나지 않고 있다는 뜻입니다.

??? question "LangChain, OpenAI 또는 다른 프레임워크에서 계획 품질을 사용할 수 있나요?"
    네. `deepeval`은 [LangChain](../integrations/frameworks/langchain.md), [OpenAI](../integrations/frameworks/openai.md), LlamaIndex, CrewAI 등으로 만든 에이전트를 자동으로 추적합니다. 모든 [프레임워크 통합](../integrations/index.md)을 참고하세요.
