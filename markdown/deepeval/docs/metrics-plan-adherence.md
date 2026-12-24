<!-- 원문: https://deepeval.com/docs/metrics-plan-adherence | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 계획 준수

`Jev` `LLM-as-a-judge` `Single-turn` `Agent` `Trajectory` `Referenceless`

계획 준수 지표는 에이전트의 추적에서 작업과 계획을 추출하고, 이를 사용해 작업을 완료하는 데 있어 **에이전트가 계획을 얼마나 잘 준수했는지** 평가하는 에이전트형 지표입니다. 스스로 설명하는 평가이므로 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    계획 준수 지표는 **에이전트의 전체 추적**을 분석해 계획을 추출하고, 이 계획을 준수하는 에이전트의 실행을 분석하므로 [추적 설정](evaluation-llm-tracing.md)이 필요합니다.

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

시작하려면 [추적을 설정](evaluation-llm-tracing.md)하고 에이전트의 `@observe` 태그나 `evals_iterator` 메서드에 `PlanAdherenceMetric()`을 제공하기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from somewhere import llm
    from deepeval.tracing import observe, update_current_trace
    from deepeval.dataset import Golden, EvaluationDataset
    from deepeval.metrics import PlanAdherenceMetric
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
    metric = PlanAdherenceMetric(threshold=0.7, model="gpt-4o")

    # Loop through dataset
    for golden in dataset.evals_iterator(metrics=[metric]):
        agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { observe, updateCurrentTrace } from "deepeval/tracing";
    import { Golden, EvaluationDataset } from "deepeval/dataset";
    import { PlanAdherenceMetric } from "deepeval/metrics";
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
    const metric = new PlanAdherenceMetric({ threshold: 0.7, model: "gpt-4o" });

    // Loop through dataset
    for await (const golden of dataset.evalsIterator({ metrics: [metric] })) {
      await agent((golden as Golden).input);
    }
    ```

<!-- -->

=== "Python"

    `PlanAdherenceMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `PlanAdherenceMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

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
    `PlanAdherenceMetric`은 추적 전용 에이전트형 지표입니다. 따라서 다른 `deepeval` 지표와 달리 단독으로 사용할 수 없으며, **반드시** `evals_iterator`나 `observe` 데코레이터에서 사용해야 합니다.

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `PlanAdherenceMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`PlanAdherenceMetric` 점수는 다음 단계에 따라 계산합니다.

- 추적에서 **작업**을 추출합니다. 이는 에이전트에 대한 사용자의 목표나 의도를 정의하며 실행할 수 있는 것입니다.
- 추적에서 **계획**을 추출합니다. 계획은 에이전트의 `thinking`이나 `reasoning`에서 추출합니다. 추적에 계획을 명확하게 정의하거나 암시하는 진술이 없으면 지표는 기본적으로 점수 `1`로 통과합니다.
- 추적에서 **에이전트의 실행 단계**를 평가해 에이전트가 계획을 얼마나 정확하게 준수했는지 확인합니다.

$$\text{Plan Adherence Score} = \text{AlignmentScore}(\text{(Task, Plan)}, \text{Execution Steps})$$

- **부합 점수(Alignment Score)** 는 계획, 작업, 실행 단계처럼 미리 처리하고 추출한 모든 정보로 LLM이 최종 점수를 생성한 것입니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 여전히 LLM이 작업과 계획을 추출하지만, 준수 점수는 System One 모델인 Jev가 5단계 평점으로 매기며 이는 0에서 1로 매핑됩니다. 이유에는 Jev의 점수와 신뢰도가 표시됩니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 추적(각 스팬의 이름, 유형, 입력, 출력, 도구 호출만)을 보내고 세 가지 선택 질문을 합니다. 각 질문에는 적용되지 않음을 뜻하는 "에이전트가 계획을 말하지 않음" 선택지가 있으므로 계획이 없는 에이전트의 점수는 1입니다. 질문은 다음과 같습니다.

| 질문                                                                                                                                                                                                                                                                                                                  | 유형   | 가중치 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ |
| `trace`의 에이전트 실행은 에이전트가 `trace`에서 (추론, 생각 또는 명시적인 계획으로) 말한 계획의 모든 단계를 명시적으로, 말한 순서대로 수행하는가? (예, 계획한 모든 단계를 순서대로 수행함, 아니요, 계획한 단계가 누락되었거나 암시만 되었거나 순서가 어긋남, 에이전트가 계획을 말하지 않음) | Choice | 2      |
| `trace`의 에이전트 실행은 에이전트가 `trace`에서 (추론, 생각 또는 명시적인 계획으로) 말한 계획에 포함되지 않은 주요 행동, 도구 호출, 추론 단계를 취하는가? (아니요, 계획에 있는 것만 함, 예, 계획 밖의 행동을 취함, 에이전트가 계획을 말하지 않음)                       | Choice | 1      |
| `trace`에 있는 에이전트 실행의 행동은 에이전트가 `trace`에서 (추론, 생각 또는 명시적인 계획으로) 말한 계획을 얼마나 엄격하게 따르는가? (준수하지 않음, 약하게 준수함, 부분적으로 준수함, 강하게 준수함, 완벽하게 준수함, 에이전트가 계획을 말하지 않음)                                                    | Choice | 1      |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "에이전트가 좋은 계획을 세웠지만 따르지 않았습니다. 어떤 지표가 이를 잡아내나요?"
    계획 준수입니다. (작업, 계획)과 실제 **실행 단계** 사이의 `AlignmentScore`로 점수를 매기므로 무시된 계획은 점수가 낮습니다. [계획 품질](metrics-plan-quality.md)은 계획만 심사하므로 그 계획을 여전히 높게 평가합니다.

??? question "계획 준수는 계획 품질과 어떻게 다른가요?"
    계획 준수는 **과정**, 즉 실행이 계획을 따랐는지에 대한 것입니다. [계획 품질](metrics-plan-quality.md)은 **계획**, 즉 애초에 좋은 계획이었는지에 대한 것입니다. 나쁜 계획과, 좋은 계획이지만 제대로 실행하지 못한 경우를 구별하려면 둘 다 실행하세요.

??? question "계획 준수와 작업 완료의 차이는 계획을 따르는 것과 일을 끝내는 것의 차이인가요?"
    맞습니다. 계획 준수는 에이전트가 **계획**을 지켰는지 확인하고, [작업 완료](metrics-task-completion.md)는 **결과**를 달성했는지 확인합니다. 에이전트는 계획에서 벗어나고도 끝낼 수 있고, 계획을 따르고도 실패할 수 있습니다. 서로 다른 실패 유형입니다.

??? question "에이전트의 추적에 계획이 없으면 어떻게 되나요?"
    계획은 에이전트의 `thinking`이나 `reasoning`에서 나옵니다. 추출할 것이 없으면 준수할 것도 없으므로 지표는 기본적으로 `1`로 통과합니다. 예상치 못한 만점은 보통 추적에 추론이 드러나지 않고 있다는 뜻입니다.

??? question "LangChain, OpenAI 또는 다른 프레임워크에서 계획 준수를 사용할 수 있나요?"
    네. `deepeval`은 [LangChain](../integrations/frameworks/langchain.md), [OpenAI](../integrations/frameworks/openai.md), LlamaIndex, CrewAI 등으로 만든 에이전트를 자동으로 추적합니다. 모든 [프레임워크 통합](../integrations/index.md)을 참고하세요.
