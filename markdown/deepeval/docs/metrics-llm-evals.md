<!-- 원문: https://deepeval.com/docs/metrics-llm-evals | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# G-Eval

`Single-turn` `Multi-turn` `Custom`

G-Eval은 사고 사슬(CoT)과 함께 LLM-as-a-judge를 사용해 **어떤** 사용자 지정 기준으로든 LLM 출력을 평가하는 프레임워크입니다. G-Eval 지표는 `deepeval`이 제공하는 가장 다재다능한 지표 유형이며, 거의 모든 사용 사례를 사람과 비슷한 정확도로 평가할 수 있습니다.

보통 `GEval` 지표는 시스템에 더 특화된 다른 지표(RAG에는 `ContextualRelevancyMetric`, 에이전트에는 `TaskCompletionMetric` 등)와 함께 사용합니다. `G-Eval`은 주관적이고 사용 사례에 특화된 평가에 가장 적합한 사용자 지정 지표이기 때문입니다.

!!! tip "Tip"
    사용자 지정이면서도 매우 결정론적인 지표 점수를 원한다면 대신 `deepeval`의 [`DAGMetric`](metrics-dag.md)을 살펴보세요. 역시 사용자 지정 지표이지만, LLM으로 구동되는 결정 트리를 구성해 평가를 실행할 수 있게 합니다.

## 사용법

LLM을 평가에 사용하는 사용자 지정 지표를 만들려면, G-Eval 지표를 인스턴스화하고 **일상 언어로 평가 기준을 정의**하기만 하면 됩니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import SingleTurnParams
        from deepeval.metrics import GEval

        correctness_metric = GEval(
            name="Correctness",
            criteria="Determine whether the actual output is factually correct based on the expected output.",
            # NOTE: you can only provide either criteria or evaluation_steps, and not both
            evaluation_steps=[
                "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
                "You should also heavily penalize omission of detail",
                "Vague language, or contradicting OPINIONS, are OK"
            ],
            evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
        )
        ```

    === "TypeScript"

        ```typescript
        import { SingleTurnParams } from "deepeval/test-case";
        import { GEval } from "deepeval/metrics";

        const correctnessMetric = new GEval({
          name: "Correctness",
          criteria: "Determine whether the actual output is factually correct based on the expected output.",
          // NOTE: you can only provide either criteria or evaluationSteps, and not both
          evaluationSteps: [
            "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
            "You should also heavily penalize omission of detail",
            "Vague language, or contradicting OPINIONS, are OK",
          ],
          evaluationParams: [SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
        });
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import MultiTurnParams
        from deepeval.metrics import ConversationalGEval

        professionalism_metric = ConversationalGEval(
            name="Professionalism",
            criteria="Determine whether the assistant has acted professionally based on the content.",
            # NOTE: you can only provide either criteria or evaluation_steps, and not both
            evaluation_steps=[
                "Check whether every assistant turn maintains a courteous, professional tone",
                "Heavily penalize slang, sarcasm, or dismissive language towards the user",
                "Hedged or uncertain answers are OK as long as they stay respectful"
            ],
            evaluation_params=[MultiTurnParams.CONTENT],
        )
        ```

    === "TypeScript"

        ```typescript
        import { MultiTurnParams } from "deepeval/test-case";
        import { ConversationalGEval } from "deepeval/metrics";

        const professionalismMetric = new ConversationalGEval({
          name: "Professionalism",
          criteria: "Determine whether the assistant has acted professionally based on the content.",
          // NOTE: you can only provide either criteria or evaluationSteps, and not both
          evaluationSteps: [
            "Check whether every assistant turn maintains a courteous, professional tone",
            "Heavily penalize slang, sarcasm, or dismissive language towards the user",
            "Hedged or uncertain answers are OK as long as they stay respectful",
          ],
          evaluationParams: [MultiTurnParams.CONTENT],
        });
        ```

    <!-- -->

=== "Python"

    G-Eval 지표를 인스턴스화할 때는 필수 매개변수 **3개**와 선택적 매개변수 **9개**가 있습니다.

=== "TypeScript"

    G-Eval 지표를 인스턴스화할 때는 필수 매개변수 **3개**와 선택적 매개변수 **7개**가 있습니다.

<!-- -->

- `name`: 사용자 지정 지표의 이름입니다.
- `criteria`: 각 테스트 케이스의 구체적인 평가 측면을 설명하는 글입니다.
- `evaluation_params`: `SingleTurnParams`(멀티턴의 경우 `MultiTurnParams`) 타입의 리스트입니다. 평가와 관련 있는 매개변수만 포함하세요. 단일 턴 G-Eval에서는 이를 생략하면 대신 [궤적을 평가](#evaluating-the-trajectory)합니다.
- [선택 사항] `evaluation_steps`: LLM이 평가를 위해 밟아야 하는 정확한 단계를 설명하는 문자열의 리스트입니다. `evaluation_steps`를 제공하지 않으면 G-Eval이 제공된 `criteria`를 바탕으로 일련의 `evaluation_steps`를 대신 생성합니다.
- [선택 사항] `rubric`: 최종 지표 점수의 [범위를 제한](#rubric)할 수 있게 하는 `Rubric`의 리스트입니다.
- [선택 사항] `threshold`: 통과 임곗값입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `evaluation_template`: `GEvalTemplate` 타입의 클래스이며, G-Eval 점수를 계산하는 데 사용하는 [기본 프롬프트를 재정의](#customize-your-template)할 수 있게 합니다. 기본값은 `deepeval`의 `GEvalTemplate`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

!!! danger "Danger"
    정확하고 유효한 결과를 얻으려면 `criteria`/`evaluation_steps`에 언급된 매개변수만 `evaluation_params`의 구성원으로 포함해야 합니다.

[지표 소개 섹션](metrics-introduction.md)에서 언급했듯이 `deepeval`의 모든 지표는 0에서 1 사이의 점수를 반환하고, 지표는 평가 점수가 `threshold` 이상일 때만 성공합니다. G-Eval도 예외가 아닙니다. 각 개별 지표의 `score`와 `reason`에 접근할 수 있습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase
        from deepeval import evaluate
        ...

        test_case = LLMTestCase(
            input="The dog chased the cat up the tree, who ran up the tree?",
            actual_output="It depends, some might consider the cat, while others might argue the dog.",
            expected_output="The cat."
        )

        # To run metric as a standalone
        # correctness_metric.measure(test_case)
        # print(correctness_metric.score, correctness_metric.reason)

        evaluate(test_cases=[test_case], metrics=[correctness_metric])
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase } from "deepeval/test-case";
        import { evaluate } from "deepeval";
        // ...

        const testCase = new LLMTestCase({
          input: "The dog chased the cat up the tree, who ran up the tree?",
          actualOutput: "It depends, some might consider the cat, while others might argue the dog.",
          expectedOutput: "The cat.",
        });

        // To run metric as a standalone
        // await correctnessMetric.measure(testCase);
        // console.log(correctnessMetric.score, correctnessMetric.reason);

        await evaluate([testCase], [correctnessMetric]);
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import ConversationalTestCase, Turn
        from deepeval import evaluate
        ...

        convo_test_case = ConversationalTestCase(
            turns=[
                Turn(role="user", content="My order arrived a week late. I want a refund."),
                Turn(role="assistant", content="Sorry about that. What is your order number?"),
                Turn(role="user", content="It's 4471."),
                Turn(role="assistant", content="Thanks, I've issued a full refund. It'll land in 5-7 days."),
            ]
        )

        # To run metric as a standalone
        # professionalism_metric.measure(convo_test_case)
        # print(professionalism_metric.score, professionalism_metric.reason)

        evaluate(test_cases=[convo_test_case], metrics=[professionalism_metric])
        ```

    === "TypeScript"

        ```typescript
        import { ConversationalTestCase, Turn } from "deepeval/test-case";
        import { evaluate } from "deepeval";
        // ...

        const convoTestCase = new ConversationalTestCase({
          turns: [
            new Turn({ role: "user", content: "My order arrived a week late. I want a refund." }),
            new Turn({ role: "assistant", content: "Sorry about that. What is your order number?" }),
            new Turn({ role: "user", content: "It's 4471." }),
            new Turn({ role: "assistant", content: "Thanks, I've issued a full refund. It'll land in 5-7 days." }),
          ],
        });

        // To run metric as a standalone
        // await professionalismMetric.measure(convoTestCase);
        // console.log(professionalismMetric.score, professionalismMetric.reason);

        await evaluate([convoTestCase], [professionalismMetric]);
        ```

    <!-- -->

!!! note "Note"
    이것은 LLM 애플리케이션을 블랙박스로 취급하는 [종단 간 평가](evaluation-end-to-end-llm-evals.md)의 예입니다.

<!-- -->

=== "Python"

    !!! tip "Tip"
        지표 인스턴스의 `upload` 메서드를 호출해 G-Eval 지표를 Confident AI에 사용자 지정 지표로 업로드할 수 있습니다.

        ```python
        ...

        metric = GEval(...)
        metric.upload()
        ```

<!-- -->

### 평가 단계

`evaluation_steps`를 제공하면 G-Eval은 먼저 `criteria`에서 단계를 생성하는 대신 `evaluation_steps`를 따라 평가하므로 지표 점수를 더 잘 제어할 수 있습니다(자세한 정보는 [여기](#how-is-it-calculated)).

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        ...

        correctness_metric = GEval(
            name="Correctness",
            evaluation_steps=[
                "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
                "You should also heavily penalize omission of detail",
                "Vague language, or contradicting OPINIONS, are OK"
            ],
            evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
        )
        ```

    === "TypeScript"

        ```typescript
        // ...

        const correctnessMetric = new GEval({
          name: "Correctness",
          evaluationSteps: [
            "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
            "You should also heavily penalize omission of detail",
            "Vague language, or contradicting OPINIONS, are OK",
          ],
          evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
        });
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        ...

        professionalism_metric = ConversationalGEval(
            name="Professionalism",
            evaluation_steps=[
                "Check whether every assistant turn maintains a courteous, professional tone",
                "Heavily penalize slang, sarcasm, or dismissive language towards the user",
                "Hedged or uncertain answers are OK as long as they stay respectful"
            ],
            evaluation_params=[MultiTurnParams.CONTENT],
        )
        ```

    === "TypeScript"

        ```typescript
        // ...

        const professionalismMetric = new ConversationalGEval({
          name: "Professionalism",
          evaluationSteps: [
            "Check whether every assistant turn maintains a courteous, professional tone",
            "Heavily penalize slang, sarcasm, or dismissive language towards the user",
            "Hedged or uncertain answers are OK as long as they stay respectful",
          ],
          evaluationParams: [MultiTurnParams.CONTENT],
        });
        ```

    <!-- -->

### 루브릭

`rubric` 인수로 `Rubric`의 리스트를 제공해 평가 LLM이 특정 점수 범위에서 출력하도록 제한할 수 있습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.g_eval import Rubric
        ...

        correctness_metric = GEval(
            name="Correctness",
            criteria="Determine whether the actual output is factually correct based on the expected output.",
            evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
            rubric=[
                Rubric(score_range=(0,2), expected_outcome="Factually incorrect."),
                Rubric(score_range=(3,6), expected_outcome="Mostly correct."),
                Rubric(score_range=(7,9), expected_outcome="Correct but missing minor details."),
                Rubric(score_range=(10,10), expected_outcome="100% correct."),
            ]
        )
        ```

    === "TypeScript"

        ```typescript
        // ...

        const correctnessMetric = new GEval({
          name: "Correctness",
          criteria: "Determine whether the actual output is factually correct based on the expected output.",
          evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
          rubric: [
            { scoreRange: [0, 2], expectedOutcome: "Factually incorrect." },
            { scoreRange: [3, 6], expectedOutcome: "Mostly correct." },
            { scoreRange: [7, 9], expectedOutcome: "Correct but missing minor details." },
            { scoreRange: [10, 10], expectedOutcome: "100% correct." },
          ],
        });
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.g_eval import Rubric
        ...

        professionalism_metric = ConversationalGEval(
            name="Professionalism",
            criteria="Determine whether the assistant has acted professionally based on the content.",
            evaluation_params=[MultiTurnParams.CONTENT],
            rubric=[
                Rubric(score_range=(0,2), expected_outcome="Rude or dismissive in at least one turn."),
                Rubric(score_range=(3,6), expected_outcome="Mostly professional with occasional lapses."),
                Rubric(score_range=(7,9), expected_outcome="Professional throughout, minor informality."),
                Rubric(score_range=(10,10), expected_outcome="Flawlessly professional in every turn."),
            ]
        )
        ```

    === "TypeScript"

        ```typescript
        // ...

        const professionalismMetric = new ConversationalGEval({
          name: "Professionalism",
          criteria: "Determine whether the assistant has acted professionally based on the content.",
          evaluationParams: [MultiTurnParams.CONTENT],
          rubric: [
            { scoreRange: [0, 2], expectedOutcome: "Rude or dismissive in at least one turn." },
            { scoreRange: [3, 6], expectedOutcome: "Mostly professional with occasional lapses." },
            { scoreRange: [7, 9], expectedOutcome: "Professional throughout, minor informality." },
            { scoreRange: [10, 10], expectedOutcome: "Flawlessly professional in every turn." },
          ],
        });
        ```

    <!-- -->

`score_range`의 범위는 **0에서 10까지이며 양 끝을 포함**하고, 서로 다른 `Rubric`의 `score_range`가 겹쳐서는 안 됩니다. 시작 값과 끝 값이 같은 `score_range`를 지정해 단일 점수를 나타낼 수도 있습니다.

!!! tip "Tip"
    이는 G-Eval 논문의 원래 구현에 더해 `deepeval`이 추가한 선택적 개선 사항입니다.

### 구성 요소 안에서

[구성 요소 수준](evaluation-component-level-llm-evals.md) 평가를 위해 중첩된 구성 요소 안에서 `GEval`을 실행할 수도 있습니다. 이는 단일 턴 G-Eval에서만 동작합니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import observe, update_current_span
    ...

    @observe(metrics=[correctness_metric])
    def inner_component():
        # Component can be anything from an LLM call, retrieval, agent, tool use, etc.
        update_current_span(test_case=LLMTestCase(input="...", actual_output="..."))
        return

    @observe
    def llm_app(input: str):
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
      metrics: [correctnessMetric],
      fn: async () => {
        // Component can be anything from an LLM call, retrieval, agent, tool use, etc.
        updateCurrentSpan({
          testCase: new LLMTestCase({ input: "...", actualOutput: "..." }),
        });
      },
    });

    const llmApp = observe({
      fn: async (input: string) => {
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

### 궤적 평가하기

`evaluation_params`를 생략하면 단일 턴 `GEval`은 개별 테스트 케이스 필드가 아니라 전체 추적을 심사합니다. 여기에는 모든 에이전트, LLM, 도구, 검색기 스팬과 그 입력 및 출력이 포함됩니다. 도구 선택, 전달한 인수, 검색된 결과를 올바르게 사용했는지 등 앱이 *어떻게* 답변에 이르렀는지에 대한 기준에 사용하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.tracing import observe
    from deepeval.metrics import GEval

    trajectory = GEval(
        name="Tool Use",
        criteria="Did the agent call the right tool with the right arguments, and does its final answer match what the tool returned?",
    )

    @observe(type="tool")
    def order_lookup(order_id: str):
        return {"status": "in_transit"}

    @observe(type="agent")
    def support_agent(input: str):
        return f"Your order is {order_lookup('1234')['status']}."

    dataset = EvaluationDataset(goldens=[Golden(input="Where is my order #1234?")])
    for golden in dataset.evals_iterator(metrics=[trajectory]):
        support_agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { observe } from "deepeval/tracing";
    import { GEval } from "deepeval/metrics";

    const trajectory = new GEval({
      name: "Tool Use",
      criteria:
        "Did the agent call the right tool with the right arguments, and does its final answer match what the tool returned?",
    });

    const orderLookup = observe({
      type: "tool",
      fn: async (orderId: string) => ({ status: "in_transit" }),
    });

    const supportAgent = observe({
      type: "agent",
      fn: async (input: string) => {
        const { status } = await orderLookup("1234");
        return `Your order is ${status}.`;
      },
    });

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "Where is my order #1234?" })],
    });
    for await (const golden of dataset.evalsIterator({ metrics: [trajectory] })) {
      await supportAgent((golden as Golden).input);
    }
    ```

<!-- -->

`evals_iterator`에 전달하면 지표가 전체 추적을 심사합니다. [구성 요소 안에서](#within-components) 구성 요소의 `metrics`에 연결하면 해당 스팬과 그 하위 스팬만 심사합니다.

!!! note "Note"
    궤적 모드에는 추적이 필요합니다. `evaluate()`나 `measure()`를 통해 일반 `LLMTestCase`에서 실행하면 `MissingTestCaseParamsError`가 발생합니다. 추적이 전달되지 않는 `DAGMetric` 안의 `GEval`도 마찬가지입니다. 궤적 모드의 `GEval`은 아직 Confident AI에 업로드할 수도 없습니다.

### 단독으로

단일 테스트 케이스에 G-Eval을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        ...

        correctness_metric.measure(test_case)
        print(correctness_metric.score, correctness_metric.reason)
        ```

    === "TypeScript"

        ```typescript
        // ...

        await correctnessMetric.measure(testCase);
        console.log(correctnessMetric.score, correctnessMetric.reason);
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        ...

        professionalism_metric.measure(convo_test_case)
        print(professionalism_metric.score, professionalism_metric.reason)
        ```

    === "TypeScript"

        ```typescript
        // ...

        await professionalismMetric.measure(convoTestCase);
        console.log(professionalismMetric.score, professionalismMetric.reason);
        ```

    <!-- -->

## G-Eval이란 무엇인가요?

G-Eval은 원래 "NLG Evaluation using GPT-4 with Better Human Alignment"라는 [논문](https://arxiv.org/abs/2303.16634)에서 나온 프레임워크로, LLM을 사용해 LLM 출력을 평가하며(LLM-Evals라고도 함) 작업에 특화된 지표를 만드는 가장 좋은 방법 중 하나입니다.

G-Eval 알고리즘은 먼저 사고 사슬(CoT) 프롬프팅을 위한 일련의 평가 단계를 생성한 다음, 생성된 단계를 사용해 "양식 채우기 패러다임"으로 최종 점수를 결정합니다(생성된 단계에 따라 G-Eval이 평가에 서로 다른 테스트 케이스 매개변수를 요구한다는 것을 그럴듯하게 표현한 말일 뿐입니다).

![G-Eval 그림: 작업 소개와 기준이 CoT 평가 단계를 만들고, LLM이 양식을 채운 뒤 가중 점수를 합산](../../../deepeval/media/diagrams/external/reference/g-eval-algorithm.webp)

일련의 평가 단계를 생성한 뒤 G-Eval은 다음을 수행합니다.

1. `evaluation_params`에 제공된 `LLMTestCase`의 모든 매개변수와 평가 단계를 연결해 프롬프트를 만듭니다. `ConversationalGEval`에서는 `ConversationalTestCase`의 모든 `Turn`에서 매개변수를 가져와 전체 대화 기록으로 배열합니다.
2. 프롬프트 끝에서 1~5 사이의 점수를 생성하도록 요청합니다. 5가 1보다 좋습니다.
3. LLM 출력 토큰의 확률을 사용해 점수를 정규화하고 그 가중 합을 최종 결과로 삼습니다.

!!! info "Info"
    G-Eval 같은 LLM 심사자가 출력에 점수를 매기는 방법과 신뢰성을 유지하는 방법을 더 알아보려면 [LLM-as-a-judge 기법](https://deepeval.com/blog/llm-as-a-judge) 글을 읽어 보세요. 실제로 사용할 수 있는 기준은 [G-Eval 예제 안내서](../guides/guides-g-eval-examples.md)를 참고하세요.

다음은 논문의 결과이며, G-Eval이 이 글의 앞에서 언급한 모든 전통적인 비 LLM 평가보다 어떻게 뛰어난지 보여 줍니다.

![SummEval에서의 Spearman 및 Kendall-Tau 상관관계 표. G-Eval-4가 ROUGE, BERTScore, BARTScore, UniEval, GPTScore를 앞섬](../../../deepeval/media/diagrams/external/reference/g-eval-summeval-correlations.webp)

!!! note "Note"
    G-Eval은 작업에 특화된 사용자 지정 지표로서 여러 면에서 훌륭하지만 결정론적이지 **않습니다**. 지표 점수를 더 세밀하고 결정론적으로 제어하려면 대신 [`DAGMetric`](metrics-dag.md)을 사용해야 합니다.

## 계산 방법

G-Eval은 더 나은 평가를 위해 사고 사슬(CoT)을 생성하는 두 단계 알고리즘입니다. `deepeval`에서는 먼저 주어진 `criteria`를 바탕으로 CoT를 사용해 일련의 `evaluation_steps`를 생성한 다음, 테스트 케이스에 있는 매개변수를 사용해 생성된 단계로 최종 점수를 결정한다는 뜻입니다.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 20, 'rankSpacing': 40, 'fontSize': 11}}}%%
flowchart LR
    B{Are `evaluation_steps`<br>provided?}
    B -->|Yes| E[Create prompt with test case<br>`evaluation_params`]
    B -->|No| C[Generate steps<br>based on `criteria`]
    C --> E
    E --> F[Generate score<br>1-10]
    F --> G[Normalize using<br>token probabilities and divide by 10]
    G --> H[Final score<br>0-1]
```

`evaluation_steps`를 제공하면 지표가 첫 번째 단계를 건너뛰고 제공된 단계로 최종 점수를 결정하므로 여러 실행에 걸쳐 더 신뢰할 수 있습니다. 명확한 `evaluation_steps`가 없다면, 먼저 매우 짧아도 되는 `criteria`를 작성하고 G-Eval이 생성한 `evaluation_steps`를 이후의 평가와 기준 미세 조정에 사용하는 것이 유용했습니다.

단일 턴 G-Eval과 멀티턴 G-Eval의 유일한 차이는 심사자가 보는 것입니다. 단일 턴은 테스트 케이스 하나의 필드를 제시하고, 멀티턴은 **전체 대화 기록**을 제시합니다. 둘 다 단일 점수와 이유를 반환하며, 멀티턴 G-Eval은 턴마다 따로 점수를 매기지 않습니다.

!!! tip "알고 계셨나요?"
    원래 G-Eval 논문에서 저자들은 LLM 출력 토큰의 확률을 사용해 가중 합을 계산함으로써 점수를 정규화했습니다.

    이 단계는 LLM 채점의 편향을 최소화하기 때문에 논문에서 도입되었습니다. **이 정규화 단계는 기본적으로 `deepeval`이 자동으로 처리합니다**(사용자 지정 모델을 사용하는 경우 제외).

    ??? note "사용자 지정 `logprobs`를 구현하는 방법 보기"

        <!-- -->

        === "Python"

            사용자 지정 모델에서 가중 합을 활성화하려면 `DeepEvalBaseLLM` 하위 클래스에 `a_generate_raw_response`(및 선택적으로 `generate_raw_response`)를 구현하세요. 이 메서드는 `(ChatCompletion, cost)` 튜플을 반환해야 하며, `ChatCompletion` 객체의 응답에는 `logprobs`가 있어야 합니다.

            ```python
            from openai.types.chat import ChatCompletion

            class MyCustomModel(DeepEvalBaseLLM):
                async def a_generate_raw_response(self, prompt: str, **kwargs) -> tuple:
                    # Call your LLM with logprobs enabled (top_logprobs is passed via kwargs)
                    response: ChatCompletion = await self.client.chat.completions.create(
                        model=self.model_name,
                        messages=[{"role": "user", "content": prompt}],
                        logprobs=True,
                        top_logprobs=kwargs.get("top_logprobs", 5),
                    )
                    cost = 0  # replace with actual cost if available
                    return response, cost
            ```

            `deepeval`은 반환된 `ChatCompletion`의 `logprobs`를 자동으로 사용해 가중 합 점수를 계산합니다. `a_generate_raw_response`가 구현되어 있지 않으면 `deepeval`은 `a_generate`의 원시 정수 점수를 대신 사용합니다.

        === "TypeScript"

            사용자 지정 모델에서 가중 합을 활성화하려면 `DeepEvalBaseLLM` 하위 클래스에 선택적 `generateRaw` 메서드를 구현하세요. 이 메서드는 `RawGenerationResult`를 반환하므로, 공급자 자체의 객체를 그대로 돌려주는 대신 공급자의 응답을 직접 `logProbs`로 정규화합니다.

            ```typescript
            import { DeepEvalBaseLLM, type RawGenerationResult } from "deepeval/models";

            class MyCustomModel extends DeepEvalBaseLLM {
              async generateRaw(
                prompt: string,
                options?: { topLogprobs?: number },
              ): Promise<RawGenerationResult> {
                // Call your LLM with logprobs enabled
                const response = await this.client.chat.completions.create({
                  model: this.getModelName(),
                  messages: [{ role: "user", content: prompt }],
                  logprobs: true,
                  top_logprobs: options?.topLogprobs ?? 5,
                });
                const choice = response.choices[0];
                return {
                  output: choice.message.content ?? "",
                  cost: null, // replace with actual cost if available
                  logProbs: choice.logprobs?.content?.map((token) => ({
                    token: token.token,
                    logprob: token.logprob,
                    topLogProbs: token.top_logprobs,
                  })),
                };
              }
            }
            ```

            `deepeval`은 자동으로 `logProbs`를 사용해 가중 합 점수를 계산합니다. `generateRaw`는 선택 사항이므로, 이를 생략하면 지표는 공급자가 로그 확률을 지원하지 않는다는 것을 알게 되고 `generate`의 원시 정수 점수를 대신 사용합니다.

        <!-- -->

## 예제

`deepeval`은 **하루에 1,000만 개가 넘는 G-Eval 지표**를 실행합니다(이에 대한 블로그 글은 [여기](https://deepeval.com/blog/top-5-geval-use-cases)에 있습니다). 이 섹션에서는 가장 흔한 사용 사례 두 가지를 소개합니다. 나머지는 단일 턴과 멀티턴 형태로 [G-Eval 예제 안내서](../guides/guides-g-eval-examples.md)에 있습니다.

!!! caution "Caution"
    아래 예제가 자신의 사용 사례에 맞는지 먼저 평가하지 않고 그대로 복사해 붙여 넣지 마세요.

### 답변 정확성

답변 정확성은 가장 많이 사용하는 G-Eval 지표이며, 보통 `actual_output`을 `expected_output`과 비교하므로 참조 기반 지표입니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import SingleTurnParams
    from deepeval.metrics import GEval

    correctness = GEval(
        name="Correctness",
        evaluation_steps=[
            "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
            "You should also heavily penalize omission of detail",
            "Vague language, or contradicting OPINIONS, are OK"
        ],
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
    )
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { GEval } from "deepeval/metrics";

    const correctness = new GEval({
      name: "Correctness",
      evaluationSteps: [
        "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
        "You should also heavily penalize omission of detail",
        "Vague language, or contradicting OPINIONS, are OK",
      ],
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
    });
    ```

<!-- -->

`criteria` 대신 `evaluation_steps`를 제공한 것을 알 수 있습니다. 이렇게 하면 지표 채점의 신뢰성이 더 높아지기 때문입니다. 전체 예제는 [여기를 클릭하세요](https://deepeval.com/blog/top-5-geval-use-cases#answer-correctness).

### 일관성

일관성은 보통 유창성, 일관됨, 명확성 같은 여러 기준을 포괄하는 무참조 지표입니다. 다음은 `GEval`을 사용해 일관성에 속하는 기준 중 명확성을 평가하는 예제입니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import SingleTurnParams
    from deepeval.metrics import GEval

    clarity = GEval(
        name="Clarity",
        evaluation_steps=[
            "Evaluate whether the response uses clear and direct language.",
            "Check if the explanation avoids jargon or explains it when used.",
            "Assess whether complex ideas are presented in a way that's easy to follow.",
            "Identify any vague or confusing parts that reduce understanding."
        ],
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
    )
    ```

=== "TypeScript"

    ```typescript
    import { SingleTurnParams } from "deepeval/test-case";
    import { GEval } from "deepeval/metrics";

    const clarity = new GEval({
      name: "Clarity",
      evaluationSteps: [
        "Evaluate whether the response uses clear and direct language.",
        "Check if the explanation avoids jargon or explains it when used.",
        "Assess whether complex ideas are presented in a way that's easy to follow.",
        "Identify any vague or confusing parts that reduce understanding.",
      ],
      evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
    });
    ```

<!-- -->

전체 예제와 모범 사례에 대한 조언은 [여기](https://deepeval.com/blog/top-5-geval-use-cases#coherence)에 있습니다.

어조, 안전성, 사용자 지정 RAG 지표는 [G-Eval 예제 안내서](../guides/guides-g-eval-examples.md)를 참고하세요.

## 템플릿 사용자 지정하기

`deepeval`의 G-Eval은 LLM-as-a-judge가 평가하므로, [`deepeval`의 기본 프롬프트 템플릿을 재정의](metrics-introduction.md#customize-metric-prompts)해 지표 정확도를 높일 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- [사용자 지정 평가 LLM](../guides/guides-using-custom-llms.md)을 사용하는 경우. 특히 지시를 따르는 능력이 약한 작은 모델인 경우입니다.
- 기본 `GEvalTemplate`에서 사용하는 예시를 기대에 더 잘 맞도록 사용자 지정하려는 경우.

!!! tip "Tip"
    기본 템플릿이 어떤 모습인지는 GitHub의 [`GEvalTemplate`](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/g_eval/template.py)과 [`ConversationalGEvalTemplate`](https://github.com/confident-ai/deepeval/blob/main/deepeval/metrics/conversational_g_eval/template.py)에서 알아볼 수 있습니다. 필요에 맞게 조정하는 방법을 이해하려면 위의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

G-Eval 알고리즘에서 평가 단계를 생성하는 과정을 재정의하는 간단한 예제는 다음과 같습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.g_eval import GEvalTemplate
        from deepeval.metrics import GEval
        import textwrap

        # Define custom template
        class CustomGEvalTemplate(GEvalTemplate):
            @staticmethod
            def generate_evaluation_steps(parameters: str, criteria: str):
                return textwrap.dedent(
                    f"""
                    You are given evaluation criteria for assessing {parameters}. Based on the criteria,
                    produce 3-4 clear steps that explain how to evaluate the quality of {parameters}.

                    Criteria:
                    {criteria}

                    Return JSON only, in this format:
                    {{
                        "steps": [
                            "Step 1",
                            "Step 2",
                            "Step 3"
                        ]
                    }}

                    JSON:
                    """
                )

        # Inject custom template to metric
        metric = GEval(evaluation_template=CustomGEvalTemplate)
        metric.measure(...)
        ```

    === "TypeScript"

        ```typescript
        import { SingleTurnParams } from "deepeval/test-case";
        import { GEval } from "deepeval/metrics";

        // Inject custom template to metric
        const metric = new GEval({
          name: "Correctness",
          criteria: "...",
          evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
          evaluationTemplate: {
            generateEvaluationSteps: ({ parameters, criteria }) =>
              `You are given evaluation criteria for assessing ${parameters}. Based on the criteria,
        produce 3-4 clear steps that explain how to evaluate the quality of ${parameters}.

        Criteria:
        ${criteria}

        Return JSON only, in this format:
        {
            "steps": [
                "Step 1",
                "Step 2",
                "Step 3"
            ]
        }

        JSON:
        `,
          },
        });
        await metric.measure(testCase);
        ```

        각 재정의는 첫 번째 인수로 템플릿의 변수를, 두 번째 인수로 기본 렌더러를 받으므로 프롬프트를 교체하는 대신 확장할 수 있습니다.

        ```typescript
        const metric = new GEval({
          name: "Correctness",
          criteria: "...",
          evaluationParams: [SingleTurnParams.ACTUAL_OUTPUT],
          evaluationTemplate: {
            generateEvaluationSteps: (vars, renderDefault) =>
              `${renderDefault(vars)}\n\nKeep each step to a single sentence.`,
          },
        });
        ```

    <!-- -->

=== "Multi-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.conversational_g_eval import ConversationalGEvalTemplate
        from deepeval.metrics import ConversationalGEval
        import textwrap

        # Define custom template
        class CustomConvoGEvalTemplate(ConversationalGEvalTemplate):
            @staticmethod
            def generate_evaluation_steps(parameters: str, criteria: str):
                return textwrap.dedent(
                    f"""
                    You are given criteria for evaluating a conversation based on the following parameters: {parameters}.
                    Write 3-4 clear and concise evaluation steps that describe how to judge the quality of each turn and the conversation overall.

                    Criteria:
                    {criteria}

                    Return JSON only in the format:
                    {{
                        "steps": [
                            "Step 1",
                            "Step 2",
                            "Step 3"
                        ]
                    }}

                    JSON:
                    """
                )

        # Inject custom template to metric
        metric = ConversationalGEval(evaluation_template=CustomConvoGEvalTemplate)
        metric.measure(...)
        ```

    === "TypeScript"

        ```typescript
        import { MultiTurnParams } from "deepeval/test-case";
        import { ConversationalGEval } from "deepeval/metrics";

        // Inject custom template to metric
        const metric = new ConversationalGEval({
          name: "Professionalism",
          criteria: "...",
          evaluationParams: [MultiTurnParams.CONTENT],
          evaluationTemplate: {
            generateEvaluationSteps: ({ parameters, criteria }) =>
              `You are given criteria for evaluating a conversation based on the following parameters: ${parameters}.
        Write 3-4 clear and concise evaluation steps that describe how to judge the quality of each turn and the conversation overall.

        Criteria:
        ${criteria}

        Return JSON only in the format:
        {
            "steps": [
                "Step 1",
                "Step 2",
                "Step 3"
            ]
        }

        JSON:
        `,
          },
        });
        await metric.measure(convoTestCase);
        ```

        각 재정의는 첫 번째 인수로 템플릿의 변수를, 두 번째 인수로 기본 렌더러를 받으므로 프롬프트를 교체하는 대신 확장할 수 있습니다.

        ```typescript
        const metric = new ConversationalGEval({
          name: "Professionalism",
          criteria: "...",
          evaluationParams: [MultiTurnParams.CONTENT],
          evaluationTemplate: {
            generateEvaluationSteps: (vars, renderDefault) =>
              `${renderDefault(vars)}\n\nWeigh the assistant's final turn most heavily.`,
          },
        });
        ```

    <!-- -->

## 자주 묻는 질문

??? question "실행마다 G-Eval 점수가 일관되지 않은 이유는 무엇인가요?"
    보통 `criteria`에만 의존하기 때문입니다. 이 경우 지표가 실행할 때마다 CoT 단계를 새로 생성합니다. 이를 건너뛰려면 명시적인 `evaluation_steps`를 제공하고, 채점을 엄격하게 하려면 [루브릭](#rubric)이나 `strict_mode`를 추가하세요.

??? question "`criteria`와 평가 단계 중 무엇을 정의해야 하나요?"
    탐색 중이어서 G-Eval이 단계의 초안을 만들기를 원하면 `criteria`를, 재현 가능하고 제어할 수 있는 점수를 원하면 `evaluation_steps`를 사용하세요. 짧은 `criteria`로 시작해 생성된 단계를 조사한 다음 고정하세요. 하나만 전달하고 절대 둘 다 전달하지 마세요.

??? question "단일 턴 대신 멀티턴 버전은 언제 사용해야 하나요?"
    어조 일관성, 이전 컨텍스트에 대한 기억, 나쁜 턴 이후의 회복처럼 기준이 전체 [ConversationalTestCase](evaluation-multiturn-test-cases.md)에 걸쳐 있을 때 `ConversationalGEval`을 사용하세요. 일반 `GEval`은 `input`/`actual_output` 쌍 하나만 보므로 여러 턴에 걸쳐 추론할 수 없습니다. 두 클래스 모두 상대방의 테스트 케이스 타입을 받지 않습니다.

??? question "멀티턴 버전은 각 턴에 따로 점수를 매기나요, 아니면 전체 대화에 점수를 매기나요?"
    전체 대화입니다. `ConversationalGEval`은 전체 `turns` 기록을 고려해 턴마다 하나가 아니라 단일 점수와 이유를 반환합니다.

??? question "DAG나 사용자 지정 지표 대신 G-Eval은 언제 사용해야 하나요?"
    어느 정도의 비결정성이 괜찮은, 주관적이고 사용 사례에 특화된 기준(정확성, 어조, 안전성)에는 G-Eval을 사용하세요. 결정론적인 규칙 기반 채점에는 [DAGMetric](metrics-dag.md)을, LLM을 건너뛰거나 여러 지표를 조합하려면 [사용자 지정 지표](metrics-custom.md)를 사용하세요.

??? question "평가 매개변수에 모든 테스트 케이스 매개변수를 추가해야 하나요?"
    아니요. `criteria`/`evaluation_steps`에서 참조하는 매개변수만 포함하세요. 사용하지 않는 매개변수(예: 단계에서 언급하지 않는 `expected_output`, 도구 사용이 기준에 포함되지 않을 때의 `MultiTurnParams.TOOLS_CALLED`)는 심사자에게 관련 없는 컨텍스트를 제공해 점수의 질을 떨어뜨립니다.

??? question "G-Eval 점수가 중간에 몰리지 않게 하려면 어떻게 하나요?"
    [루브릭](#rubric) 인수로 `Rubric`의 리스트를 전달해 심사자를 특정 점수 구간(0~10 안에서 겹치지 않는 `score_range`)으로 제한하세요. 통과/실패에는 `strict_mode=True`를 설정해 이진 값 1 또는 0을 강제하세요.
