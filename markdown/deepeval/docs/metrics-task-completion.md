<!-- 원문: https://deepeval.com/docs/metrics-task-completion | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 작업 완료

`Jev` `Single-turn` `Agent` `Trajectory` `Referenceless`

작업 완료 지표는 LLM-as-a-judge를 사용해 **AI 에이전트가 작업을 얼마나 효과적으로 완수하는지** 평가합니다. 작업 완료는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    작업 완료는 **에이전트의 전체 추적**을 분석해 작업의 성공 여부를 판단하므로 [추적 설정](evaluation-llm-tracing.md)이 필요합니다.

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

시작하려면 [추적을 설정](evaluation-llm-tracing.md)하고 에이전트의 `@observe` 태그에 `TaskCompletionMetric()`을 제공하기만 하면 됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import Golden, EvaluationDataset
    from deepeval.metrics import TaskCompletionMetric
    from deepeval.tracing import observe

    @observe()
    def trip_planner_agent(input):
        destination = "Paris"
        days = 2

        @observe()
        def restaurant_finder(city):
            return ["Le Jules Verne", "Angelina Paris", "Septime"]

        @observe()
        def itinerary_generator(destination, days):
            return ["Eiffel Tower", "Louvre Museum", "Montmartre"][:days]

        itinerary = itinerary_generator(destination, days)
        restaurants = restaurant_finder(destination)

        return itinerary + restaurants

    # Create dataset
    dataset = EvaluationDataset(goldens=[Golden(input="This is a test query")])

    # Initialize metric
    task_completion = TaskCompletionMetric(threshold=0.7, model="gpt-4o")

    # Loop through dataset
    for golden in dataset.evals_iterator(metrics=[task_completion]):
        trip_planner_agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { Golden, EvaluationDataset } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { observe } from "deepeval/tracing";

    const tripPlannerAgent = observe({
      type: "agent",
      fn: async (input: string) => {
        const destination = "Paris";
        const days = 2;

        const restaurantFinder = observe({
          fn: async (city: string) => ["Le Jules Verne", "Angelina Paris", "Septime"],
        });

        const itineraryGenerator = observe({
          fn: async (destination: string, days: number) =>
            ["Eiffel Tower", "Louvre Museum", "Montmartre"].slice(0, days),
        });

        const itinerary = await itineraryGenerator(destination, days);
        const restaurants = await restaurantFinder(destination);

        return [...itinerary, ...restaurants];
      },
    });

    // Create dataset
    const dataset = new EvaluationDataset({ goldens: [new Golden({ input: "This is a test query" })] });

    // Initialize metric
    const taskCompletion = new TaskCompletionMetric({ threshold: 0.7, model: "gpt-4o" });

    // Loop through dataset
    for await (const golden of dataset.evalsIterator({ metrics: [taskCompletion] })) {
      await tripPlannerAgent((golden as Golden).input);
    }
    ```

<!-- -->

=== "Python"

    `TaskCompletionMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `TaskCompletionMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `task`: 완료해야 할 작업을 나타내는 문자열입니다. 작업을 제공하지 않으면 추적에서 자동으로 추론합니다. 기본값은 `None`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

`evals_iterator`의 동작 방식을 더 알아보려면 [여기를 클릭하세요](evaluation-end-to-end-llm-evals.md#e2e-evals-for-tracing).

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `TaskCompletionMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`TaskCompletionMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Task Completion Score} = \text{AlignmentScore}(\text{Task}, \text{Outcome})$$

- **작업(Task)** 과 **결과(Outcome)** 는 LLM을 사용해 추적(종단 간의 경우 테스트 케이스)에서 추출합니다.
- **부합 점수(Alignment Score)** 는 추출한(또는 사용자가 제공한) 작업에 결과가 얼마나 부합하는지를 LLM이 심사해 측정한 것입니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 여전히 LLM이 작업과 결과를 추출하지만, 부합 점수는 System One 모델인 Jev가 "달성하지 못함"부터 "완전히 달성함"까지의 평점으로 매기며 이는 0에서 1로 매핑됩니다. 이유에는 Jev의 점수와 신뢰도가 표시됩니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 추적(각 스팬의 이름, 유형, 입력, 출력, 도구 호출만)을 보내거나, 추적이 없으면 원시 `input`, `actual_output`, `tools_called`를 보내고, `task`를 제공했다면 함께 보낸 뒤 세 가지 질문을 합니다.

| 질문                                                                                                                                                                               | 유형  | 가중치 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ |
| `trace`의 에이전트 실행이 사용자의 작업(`trace`에 있는 루트 스팬의 입력)을 완전히 완수한다.                                                                                        | Noul  | 2      |
| `trace`에 있는 에이전트 실행의 최종 결과는 사용자의 작업(`trace`에 있는 루트 스팬의 입력)이 요청한 것이다. 부분적인 결과, 다른 결과, 또는 그것을 얻기 위한 계획만이 아니다. | Noul  | 1      |
| `trace`의 에이전트 실행이 사용자의 작업(`trace`에 있는 루트 스팬의 입력)을 얼마나 완전하게 완수하는가? (달성하지 못함 → 완전히 달성함)                                            | Score | 1      |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "작업 완료를 사용하려면 작업을 정의해야 하나요, 아니면 추론되나요?"
    기본적으로 추론됩니다. `task`의 기본값은 `None`이며 에이전트의 추적에서 추출합니다. 에이전트를 특정 목표에 고정하려는 경우에만 명시적으로 설정하세요.

??? question "작업 완료에 일반 `LLMTestCase` 대신 추적이 필요한 이유는 무엇인가요?"
    전체 실행의 **결과**에 점수를 매기며, 전체 추적에서 작업과 결과를 모두 도출하기 때문입니다. 따라서 [추적을 설정](evaluation-llm-tracing.md)하고 `@observe` 실행에 `TaskCompletionMetric()`을 연결해야 합니다.

??? question "작업 완료와 계획 준수 중 무엇을 사용해야 하나요?"
    **결과**(작업을 완수했는가)에는 작업 완료를, **과정**(계획을 따랐는가)에는 [계획 준수](metrics-plan-adherence.md)를 사용하세요. 에이전트는 둘 중 하나만 할 수도 있습니다.

??? question "작업 완료는 결정론적인가요, 아니면 LLM이 심사하나요?"
    LLM이 심사하며 무참조입니다. 점수는 추출한 **작업**과 **결과** 사이의 `AlignmentScore`이며, 레이블을 지정할 기대 출력이 없습니다. 심사자의 설명을 보려면 `include_reason=True`로 설정하세요.

??? question "LangChain, OpenAI 또는 다른 프레임워크에서 작업 완료를 사용할 수 있나요?"
    네. `deepeval`은 [LangChain](../integrations/frameworks/langchain.md), [OpenAI](../integrations/frameworks/openai.md), LlamaIndex, CrewAI 등으로 만든 에이전트를 자동으로 추적합니다. 모든 [프레임워크 통합](../integrations/index.md)을 참고하세요.
