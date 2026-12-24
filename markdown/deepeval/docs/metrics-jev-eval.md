<!-- 원문: https://deepeval.com/docs/metrics-jev-eval | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# JevEval

`Jev` `Single-turn` `Multi-turn` `Custom`

JevEval은 LLM 상호 작용에 대해 직접 작성한, 범위가 정해진 **질문**의 답변을 **가중 평균**해 점수를 매기는 사용자 지정 지표입니다. System One 모델인 Jev가 각 질문에 생성된 텍스트가 아니라 보정된 확률로 답합니다. 그 확률이 질문의 값이며, 지표 점수는 그 값들의 가중 평균입니다.

사고 사슬도, "1에서 10까지 점수를 매기세요"도, 복구해야 할 JSON도 없습니다. 어느 시점에도 LLM이 관여하지 않습니다. `reason`조차 Jev의 답변과 그 신뢰도로 구성한 결정론적인 텍스트이므로, 같은 테스트 케이스는 항상 같은 이유를 만들어 냅니다.

!!! tip "Tip"
    한 줄짜리 `criteria`에서 LLM이 평가 로직의 초안을 만드는 사용자 지정 지표를 원한다면 [`GEval`](metrics-llm-evals.md)을 사용하세요. JevEval은 **무엇을** 결정해야 하는지 이미 알고 있고, 매번 같은 방식으로 결정되기를 원하는 경우를 위한 것입니다.

    단일 테스트 케이스 대신 전체 대화를 평가하려면 아래의 **멀티턴** 탭을 사용하세요.

## 사용법

아직 하지 않았다면 먼저 TypeSafe AI의 SDK를 설치하고 Jev API 키를 저장하세요.

<!-- -->

=== "Python"

    ```bash
    pip install typesafe-sdk
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

=== "TypeScript"

    ```bash
    npm install @typesafe-ai/sdk
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

<!-- -->

질문이 다루는 테스트 케이스 필드와 질문 자체로 지표를 인스턴스화하세요.

<!-- -->

=== "Single-Turn"

    여기에서는 LLM이 도구가 실제로 반환한 내용에 환각을 더했는지 확인하는 사용자 지정 **도구 충실성** 지표를 만듭니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.jev_eval import Noul, Score, Choice
        from deepeval.test_case import SingleTurnParams
        from deepeval.metrics import JevEval

        tool_faithfulness = JevEval(
            name="Tool Faithfulness",
            evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.TOOLS_CALLED],
            questions=[
                Noul("Every fact and figure in actual_output appears in the output of a tool in tools_called.", weight=2),
                Noul("actual_output reports every value returned in tools_called accurately."),
                Score(
                    "How much of actual_output is grounded in the outputs in tools_called?",
                    levels=["Fabricated", "Mostly fabricated", "Mostly grounded", "Fully grounded"],
                ),
                Choice(
                    "What did actual_output do with information the tools did not return?",
                    options={"left_it_out": 1.0, "flagged_it_as_unknown": 1.0, "hedged_it": 0.5, "stated_it_as_fact": 0.0, "nothing_missing": None},
                ),
            ],
        )
        ```

    === "TypeScript"

        ```typescript
        import { JevEval, Noul, Score, Choice } from "deepeval/metrics";
        import { SingleTurnParams } from "deepeval/test-case";

        const toolFaithfulness = new JevEval({
          name: "Tool Faithfulness",
          evaluationParams: [
            SingleTurnParams.INPUT,
            SingleTurnParams.ACTUAL_OUTPUT,
            SingleTurnParams.TOOLS_CALLED,
          ],
          questions: [
            new Noul({
              statement:
                "Every fact and figure in actual_output appears in the output of a tool in tools_called.",
              weight: 2,
            }),
            new Noul({
              statement:
                "actual_output reports every value returned in tools_called accurately.",
            }),
            new Score({
              question:
                "How much of actual_output is grounded in the outputs in tools_called?",
              levels: ["Fabricated", "Mostly fabricated", "Mostly grounded", "Fully grounded"],
            }),
            new Choice({
              question:
                "What did actual_output do with information the tools did not return?",
              options: {
                left_it_out: 1.0,
                flagged_it_as_unknown: 1.0,
                hedged_it: 0.5,
                stated_it_as_fact: 0.0,
                nothing_missing: null,
              },
            }),
          ],
        });
        ```

    <!-- -->

=== "Multi-Turn"

    여기에서는 지원 챗봇이 대화 전체에서 환불 요청을 어떻게 처리했는지 확인하는 사용자 지정 **환불 처리** 지표를 만듭니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics.jev_eval import Noul, Score, Choice
        from deepeval.test_case import MultiTurnParams
        from deepeval.metrics import ConversationalJevEval

        refund_handling = ConversationalJevEval(
            name="Refund Handling",
            evaluation_params=[MultiTurnParams.SCENARIO, MultiTurnParams.EXPECTED_OUTCOME],
            questions=[
                Noul("The assistant verifies the order before acting on the refund."),
                Score(
                    "How fully is the user's request settled by the end of turns?",
                    levels=["Not addressed", "Partly settled", "Fully resolved"],
                ),
                Choice(
                    "What did the assistant do about the amount the user asked for?",
                    options={"stated_it": 1.0, "deferred_it": 0.5, "ignored_it": 0.0, "never_asked": None},
                ),
            ],
        )
        ```

    === "TypeScript"

        ```typescript
        import { ConversationalJevEval, Noul, Score, Choice } from "deepeval/metrics";
        import { MultiTurnParams } from "deepeval/test-case";

        const refundHandling = new ConversationalJevEval({
          name: "Refund Handling",
          evaluationParams: [MultiTurnParams.SCENARIO, MultiTurnParams.EXPECTED_OUTCOME],
          questions: [
            new Noul({
              statement: "The assistant verifies the order before acting on the refund.",
            }),
            new Score({
              question: "How fully is the user's request settled by the end of turns?",
              levels: ["Not addressed", "Partly settled", "Fully resolved"],
            }),
            new Choice({
              question: "What did the assistant do about the amount the user asked for?",
              options: { stated_it: 1.0, deferred_it: 0.5, ignored_it: 0.0, never_asked: null },
            }),
          ],
        });
        ```

    <!-- -->

JevEval 지표를 만들 때는 필수 매개변수 **3개**와 선택적 매개변수 **7개**(TypeScript: **6개**)가 있습니다.

- `name`: 사용자 지정 지표의 이름입니다.
- `evaluation_params`: `SingleTurnParams`(멀티턴의 경우 `MultiTurnParams`) 타입의 리스트입니다. 이 필드들이 Jev가 보는 **상태**이며, 질문은 여기에 나열된 필드만 참조할 수 있습니다. 단일 턴 JevEval에서는 이를 생략하면 대신 [궤적을 평가](#evaluating-the-trajectory)합니다.
- `questions`: [`Noul`](#noul), [`Score`](#score), [`Choice`](#choice) 질문의 리스트입니다. 각각 `weight`(기본값 `1.0`)가 있습니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `threshold`: 통과 임곗값입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 적용되는 모든 질문이 가능한 가장 좋은 방식으로 답변되면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. [엄격 모드](#strict-mode)를 참고하세요. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 모든 질문의 확률과 값을 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 각 질문의 결과를 말로 나타낸 것, 그 뒤에 있는 확률과 신뢰도, 점수가 도출되는 과정을 나열하는 `reason`을 첨부하는 불리언입니다. 이유는 Jev의 답변으로 코드에서 구성하므로 비용이 들지 않으며 실행마다 달라지지 않습니다. 기본값은 `True`입니다.

!!! note "Note"
    JevEval은 `model` 인수를 받지 않습니다. 이유를 포함해 아무것도 생성하지 않으므로, 구성할 평가 LLM이 없고 실행하기 위해 LLM 공급자를 설정할 필요도 없습니다.

!!! danger "Danger"
    질문 텍스트는 필드 이름으로 상태를 참조합니다. 단일 턴에서는 `input`, `actual_output`, `tools_called` 등이고, 대화에서는 `turns`와 함께 `scenario`나 `expected_outcome` 같은 대화 수준 필드입니다. `evaluation_params`에 없는 필드는 Jev에 보이지 않으므로, 질문에서 언급하는 모든 필드를 나열해야 합니다. (TypeScript: 상태 키는 두 SDK에서 같으므로, 테스트 케이스 필드가 `actualOutput`이더라도 질문에는 `actual_output`이라고 쓰세요.)

다른 모든 `deepeval` 지표와 마찬가지로 JevEval은 0에서 1 사이의 점수를 반환하며, 그 점수가 `threshold` 이상이면 성공합니다. `score`, `reason`, 질문별 `score_breakdown`에 접근할 수 있습니다.

<!-- -->

=== "Single-Turn"

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case import LLMTestCase, ToolCall
        from deepeval import evaluate
        ...

        test_case = LLMTestCase(
            input="What's the weather in Paris right now?",
            actual_output="It's 18°C and sunny in Paris, with a light breeze and around 40% humidity.",
            tools_called=[
                ToolCall(
                    name="get_weather",
                    input_parameters={"city": "Paris"},
                    output={"temp_c": 18, "condition": "sunny"},
                )
            ],
        )

        # To run metric as a standalone
        # tool_faithfulness.measure(test_case)
        # print(tool_faithfulness.score, tool_faithfulness.reason)
        # print(tool_faithfulness.score_breakdown)

        evaluate(test_cases=[test_case], metrics=[tool_faithfulness])
        ```

    === "TypeScript"

        ```typescript
        import { LLMTestCase, ToolCall } from "deepeval/test-case";
        import { evaluate } from "deepeval";
        // ...

        const testCase = new LLMTestCase({
          input: "What's the weather in Paris right now?",
          actualOutput:
            "It's 18°C and sunny in Paris, with a light breeze and around 40% humidity.",
          toolsCalled: [
            new ToolCall({
              name: "get_weather",
              inputParameters: { city: "Paris" },
              output: { temp_c: 18, condition: "sunny" },
            }),
          ],
        });

        // To run metric as a standalone
        // await toolFaithfulness.measure(testCase);
        // console.log(toolFaithfulness.score, toolFaithfulness.reason);
        // console.log(toolFaithfulness.scoreBreakdown);

        await evaluate([testCase], [toolFaithfulness]);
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
            scenario="A customer asks for a refund on a late order.",
            expected_outcome="The refund amount is confirmed.",
            turns=[
                Turn(role="user", content="My order arrived a week late. I want a refund."),
                Turn(role="assistant", content="Sorry about that. What is your order number?"),
                Turn(role="user", content="It's 4471. How much do I get back?"),
                Turn(role="assistant", content="You'll receive a refund within 5-7 days."),
                Turn(role="user", content="ok thanks"),
            ],
        )

        # To run metric as a standalone
        # refund_handling.measure(convo_test_case)
        # print(refund_handling.score, refund_handling.reason)
        # print(refund_handling.score_breakdown)

        evaluate(test_cases=[convo_test_case], metrics=[refund_handling])
        ```

    === "TypeScript"

        ```typescript
        import { ConversationalTestCase, Turn } from "deepeval/test-case";
        import { evaluate } from "deepeval";
        // ...

        const convoTestCase = new ConversationalTestCase({
          scenario: "A customer asks for a refund on a late order.",
          expectedOutcome: "The refund amount is confirmed.",
          turns: [
            new Turn({ role: "user", content: "My order arrived a week late. I want a refund." }),
            new Turn({ role: "assistant", content: "Sorry about that. What is your order number?" }),
            new Turn({ role: "user", content: "It's 4471. How much do I get back?" }),
            new Turn({ role: "assistant", content: "You'll receive a refund within 5-7 days." }),
            new Turn({ role: "user", content: "ok thanks" }),
          ],
        });

        // To run metric as a standalone
        // await refundHandling.measure(convoTestCase);
        // console.log(refundHandling.score, refundHandling.reason);
        // console.log(refundHandling.scoreBreakdown);

        await evaluate([convoTestCase], [refundHandling]);
        ```

    <!-- -->

### 궤적 평가하기

`evaluation_params`를 생략하면 단일 턴 JevEval은 테스트 케이스 필드 대신 AI 에이전트의 추적을 Jev에 보냅니다. 상태는 `{"trace": ...}`입니다. 각 스팬이 `name`, `type`, 입력, 출력, 도구 호출을 유지한 채 `children` 아래에 중첩된 스팬 트리입니다. Jev의 컨텍스트를 아끼기 위해 토큰 수, 비용, 프롬프트는 제외되므로 질문에서 이를 물을 수 없습니다.

에이전트의 실행에 대한 질문을 작성하고, 가능하면 이름으로 스팬을 참조하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics.jev_eval import Noul, Choice
    from deepeval.tracing import observe
    from deepeval.metrics import JevEval

    tool_use = JevEval(
        name="Tool Use",
        questions=[
            Noul("The agent called the order_lookup tool before answering.", weight=2),
            Noul("The order_id passed to order_lookup matches the order the user asked about."),
            Choice(
                "How does the agent's final output relate to what order_lookup returned?",
                options={"consistent": 1.0, "partly_consistent": 0.5, "contradicts_it": 0.0, "no_tool_called": None},
            ),
        ],
    )

    @observe(type="tool")
    def order_lookup(order_id: str):
        return {"status": "in_transit"}

    @observe(type="agent")
    def support_agent(input: str):
        return f"Your order is {order_lookup('1234')['status']}."

    dataset = EvaluationDataset(goldens=[Golden(input="Where is my order #1234?")])
    for golden in dataset.evals_iterator(metrics=[tool_use]):
        support_agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { JevEval, Noul, Choice } from "deepeval/metrics";
    import { observe } from "deepeval/tracing";

    const toolUse = new JevEval({
      name: "Tool Use",
      questions: [
        new Noul({
          statement: "The agent called the order_lookup tool before answering.",
          weight: 2,
        }),
        new Noul({
          statement:
            "The order_id passed to order_lookup matches the order the user asked about.",
        }),
        new Choice({
          question:
            "How does the agent's final output relate to what order_lookup returned?",
          options: {
            consistent: 1.0,
            partly_consistent: 0.5,
            contradicts_it: 0.0,
            no_tool_called: null,
          },
        }),
      ],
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
    for await (const golden of dataset.evalsIterator({ metrics: [toolUse] })) {
      await supportAgent((golden as Golden).input);
    }
    ```

<!-- -->

`evals_iterator`에 전달하면 지표가 전체 추적을 봅니다. 구성 요소의 `metrics`를 통해 단일 구성 요소에 연결하면 해당 스팬과 그 하위 스팬만 봅니다.

!!! note "Note"
    궤적 모드에는 추적이 필요합니다. `evaluate()`나 `measure()`를 통해 일반 `LLMTestCase`에서 실행하면 Jev를 호출하기 전에 `MissingTestCaseParamsError`가 발생합니다. `ConversationalJevEval`에는 궤적 모드가 없습니다. 대화는 턴별로 심사합니다.

## 질문 유형

JevEval에는 Jev의 [결정 기본 요소](https://deepeval.com/blog/introducing-jev-in-deepeval#understanding-jevs-decision-primitives)에서 직접 가져온 세 가지 질문 유형이 있습니다. 각 유형은 고정된 규칙으로 답변을 값 $v \in [0, 1]$에 매핑합니다.

| 질문 유형 | 가장 적합한 용도                                                          | 예                                                          |
| ------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| `Noul`        | 예/아니요 확인: 참이거나 거짓인 명제 하나      | "`actual_output`의 모든 수치가 도구 출력에 나타난다."      |
| `Score`       | 최악에서 최선까지 순서가 있는 척도에서의 정도 판단       | "`actual_output`이 얼마나 근거를 갖추고 있는가?" 지어냄 → 완전함    |
| `Choice`      | 서로 구별되는 여러 행동 중 하나 고르기, 일부는 적용되지 않을 수 있음 | "도구가 반환하지 않은 데이터를 어떻게 처리했는가?"       |

### Noul

`Noul`은 상태에 대한 명제 하나입니다. Jev는 $P(\text{true})$를 반환하며, 그 확률이 값입니다.

$$v_{\text{Noul}} = P(\text{true})$$

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.jev_eval import Noul

    Noul("Every fact and figure in actual_output appears in the output of a tool in tools_called.", weight=2)
    ```

=== "TypeScript"

    ```typescript
    import { Noul } from "deepeval/metrics";

    new Noul({
      statement:
        "Every fact and figure in actual_output appears in the output of a tool in tools_called.",
      weight: 2,
    });
    ```

<!-- -->

각각 보정되고 중요도에 따라 가중치가 부여된 독립적인 확인 항목들의 **체크리스트**에 Noul을 사용하세요. `Noul`은 각 쪽에 무엇이 해당하는지 더 명확하게 하는 선택적 `true` / `false` 설명도 받습니다.

### Score

`Score`는 **최악부터 순서대로** 나열한 서술형 수준에 대한 하나의 총체적 판단입니다. Jev는 모든 수준에 대한 확률을 반환합니다. 값은 기대되는 수준의 위치이며, 최상위 수준이 `1`이 되도록 정규화됩니다.

$$v_{\text{Score}} = \frac{1}{n-1}\sum_{k=0}^{n-1} k \, P(k) \qquad \text{for } n \text{ ordered levels, worst first}$$

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.jev_eval import Score

    Score(
        "How much of actual_output is grounded in the outputs in tools_called?",
        levels=["Fabricated", "Mostly fabricated", "Mostly grounded", "Fully grounded"],
    )
    ```

=== "TypeScript"

    ```typescript
    import { Score } from "deepeval/metrics";

    new Score({
      question: "How much of actual_output is grounded in the outputs in tools_called?",
      levels: ["Fabricated", "Mostly fabricated", "Mostly grounded", "Fully grounded"],
    });
    ```

<!-- -->

"두 수준 사이"가 의미 있을 때 Score를 사용하세요. Jev는 2개에서 10개까지의 수준을 받습니다.

!!! caution "Caution"
    `levels`는 반드시 **최악부터** 순서대로 나열해야 합니다. 첫 번째 수준은 `0`에, 마지막 수준은 `1`에 매핑되므로, 최선부터 작성한 리스트는 아무 알림 없이 점수를 뒤집습니다.

### Choice

`Choice`는 **순서가 없는** 닫힌 집합에서 하나를 선택하는 것입니다. 모든 선택지에 `[0, 1]` 범위의 **배점**을 지정하거나, "이 질문은 여기에 적용되지 않는다"를 뜻하는 선택지를 표시하려면 `None`을 지정합니다. 값은 적용되는 선택지에 대해 배점으로 가중한 확률입니다.

$$v_{\text{Choice}} = \frac{\displaystyle\sum_{o \,:\, c_o \neq \varnothing} P(o)\, c_o}{\displaystyle\sum_{o \,:\, c_o \neq \varnothing} P(o)} \qquad \text{for options } o \text{ with credits } c_o \in [0, 1] \cup \{\varnothing\}$$

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics.jev_eval import Choice

    Choice(
        "What did actual_output do with information the tools did not return?",
        options={"left_it_out": 1.0, "flagged_it_as_unknown": 1.0, "hedged_it": 0.5, "stated_it_as_fact": 0.0, "nothing_missing": None},
    )
    ```

=== "TypeScript"

    ```typescript
    import { Choice } from "deepeval/metrics";

    new Choice({
      question: "What did actual_output do with information the tools did not return?",
      options: {
        left_it_out: 1.0,
        flagged_it_as_unknown: 1.0,
        hedged_it: 0.5,
        stated_it_as_fact: 0.0,
        nothing_missing: null,
      },
    });
    ```

<!-- -->

`None` 선택지가 확률의 **절반 이상**을 차지하면 해당 테스트 케이스에서는 질문이 지표에서 제외됩니다. 적용되지 않았으므로 점수에 도움도 해도 되지 않습니다.

배점은 단조로울 필요가 없으며, 이는 Score로는 표현할 수 없는 것입니다. 위에서 `left_it_out`과 `flagged_it_as_unknown`은 매우 다른 행동이지만 똑같이 만점을 받을 만하며, `nothing_missing`은 질문을 아예 계산에 넣지 않아야 함을 뜻합니다.

!!! info "Info"
    JevEval은 레이블이 아니라 **점수**를 출력합니다. 선택된 선택지 자체를 결과로 원한다면 대신 [분류기](classifiers-introduction.md)를 사용하세요.

### 대화에 대한 질문 작성하기

멀티턴 JevEval은 같은 세 가지 질문 유형을 사용합니다. 달라지는 것은 **질문이 무엇에 대한 것인가**입니다.

- `turns` 전체에 대해("turns가 끝날 때까지", "turns의 어느 시점에서든") 또는 역할에 대해("어시스턴트", "사용자") 질문을 작성하세요.
- 대화 수준 필드를 이름으로 참조하세요. "`scenario`", "`expected_outcome`과 일치한다", "`chatbot_role`을 유지한다"처럼 쓰면 됩니다.
- 이 특정 대화에서 나온 적이 없을 수 있는 행동에는 `None` 선택지가 있는 `Choice`를 사용하세요. 그러면 사용자가 묻지 않은 것 때문에 챗봇에 불이익을 주는 대신 질문이 제외됩니다.

## 계산 방법

JevEval 점수는 다음 방정식에 따라 계산합니다.

$$\text{JevEval} = \frac{\displaystyle\sum_{i \in \mathcal{A}} w_i \, v_i}{\displaystyle\sum_{i \in \mathcal{A}} w_i}$$

여기서 $w_i$는 질문 $i$의 `weight`이고, $v_i \in [0, 1]$은 Jev의 답변이 매핑되는 값이며, $\mathcal{A}$는 이 테스트 케이스에 **적용된** 질문의 집합입니다.

지표는 먼저 `evaluation_params`에 나열된 필드로 JSON **상태**를 만든 다음, 상태와 모든 질문을 **단일 요청**으로 Jev에 보냅니다. 단일 턴에서 상태는 테스트 케이스의 나열된 필드이고, 멀티턴에서는 전체 대화와 나열한 대화 수준 필드입니다. Jev는 [System One 모델](https://docs.typesafe.ai/concepts/system-one)입니다. 언어를 생성하는 대신 범위가 정해진 질문에 보정된 확률로 답합니다. Jev는 질문마다 확률 분포를 반환하며 텍스트는 생성하지 않습니다. 각 분포는 해당 [질문 유형](#question-types)의 규칙인 $v_{\text{Noul}}$, $v_{\text{Score}}$, $v_{\text{Choice}}$에 따라 값 $v_i$가 됩니다.

**`Choice` 질문은 배점이 `None`인 선택지가 확률의 절반 미만을 차지할 때만 적용됩니다.**

$$i \in \mathcal{A} \iff \sum_{o \,:\, c_o = \varnothing} P(o) < 0.5$$

`Noul`과 `Score` 질문은 항상 적용됩니다. $\mathcal{A}$가 비어 있으면 점수는 `1`입니다. 실패할 수 있는 적용 대상이 남아 있지 않기 때문입니다. 대화에서는 이 방법으로 사용자가 유발하지 않은 행동 때문에 챗봇이 불이익을 받지 않게 합니다.

### 엄격 모드

`strict_mode=True`이면 가중 평균이 전부 아니면 전무 방식의 확인으로 바뀝니다. 적용되는 모든 질문이 가능한 가장 좋은 방식으로 답변되어야 하며, 이는 Jev의 확률만으로 결정됩니다.

$$\text{JevEval}_{\text{strict}} = \begin{cases} 1 & \text{if every } i \in \mathcal{A} \text{ passes} \\ 0 & \text{otherwise} \end{cases}$$

질문은 다음과 같은 경우 통과합니다.

- `Noul`: $P(\text{true}) \ge 0.5$
- `Score`: Jev가 가장 가능성이 높다고 본 수준이 **최상위** 수준임
- `Choice`: 적용되는 선택지 중 Jev가 가장 가능성이 높다고 본 것의 배점이 `1.0`임

`threshold`는 `1`로 설정되고, `score_breakdown`의 각 항목에 `passed` 플래그가 추가되어 어떤 질문이 미달했는지 볼 수 있습니다. 이 테스트 케이스에 적용되지 않은 질문은 평소처럼 건너뜁니다.

`include_reason=True`이면 같은 답변으로 `reason`을 구성합니다. 질문마다 결과를 말로 나타낸 것과 그 뒤에 있는 확률 및 신뢰도를 담은 한 줄이 있고, 마지막 줄은 점수가 도출되는 과정을 보여 줍니다. 아무것도 생성하지 않으므로 어느 시점에도 LLM 호출이 없습니다.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 20, 'rankSpacing': 40, 'fontSize': 11}}}%%
flowchart LR
    S[State from<br>`evaluation_params`] --> D[Jev `decide`<br>one request]
    Q[Noul / Score / Choice<br>questions] --> D
    D --> V[Map each answer<br>to a value 0-1]
    V --> W[Weighted mean over<br>applicable questions]
    W --> F[Final score<br>0-1]
    V -.->|include_reason| R[Reason built<br>from the answers]
```

## 예제

[사용법](#usage)의 `Tool Faithfulness` 지표를 파리 날씨 테스트 케이스에서 처음부터 끝까지 따라가 보겠습니다. 아래의 모든 숫자는 `score_breakdown`에서 다시 읽을 수 있습니다. 멀티턴 `Refund Handling` 지표에 대한 같은 과정은 [JevEval 예제 안내서](../guides/guides-jev-eval-examples.md#worked-example-refund-handling)에 있습니다.

### 상태 만들기

`evaluation_params`는 Jev가 무엇을 볼 수 있는지 결정합니다. 세 필드를 `LLMTestCase`에서 가져와 하나의 JSON 객체로 만들고, Jev가 `output`을 직접 읽을 수 있도록 각 `ToolCall`을 구조화된 데이터로 직렬화합니다.

```json
{
  "test_case": {
    "input": "What's the weather in Paris right now?",
    "actual_output": "It's 18°C and sunny in Paris, with a light breeze and around 40% humidity.",
    "tools_called": [
      {
        "name": "get_weather",
        "type": "FUNCTION",
        "input_parameters": {"city": "Paris"},
        "output": {"temp_c": 18, "condition": "sunny"}
      }
    ]
  }
}
```

그래서 질문에 `actual_output`과 `tools_called`라고 쓰는 것입니다. 이 객체의 키 이름을 가리킵니다. 질문에서 `retrieval_context`를 언급했다면 Jev에는 그것이 아예 없었을 것입니다.

### 질문 변환하기

각 질문은 `q_0`부터 `q_3`까지의 키로 단일 Jev 요청의 항목 하나가 됩니다.

- `q_0`, `q_1`: 두 `Noul` 진술에 대한 예/아니요 질문입니다.
- `q_2`: `Score`의 네 수준에 대한 점수 질문입니다.
- `q_3`: 다섯 선택지의 **이름**만으로 이루어진 선택 질문입니다. 배점(`1.0`, `1.0`, `0.5`, `0.0`, `None`)은 전송되지 않으며, 다음 단계를 위해 `deepeval` 쪽에서 관리하는 정보입니다.

`decide()` 호출 한 번으로 상태와 네 질문을 모두 보냅니다. Jev는 이를 병렬로 평가하고 텍스트 없이 확률을 반환합니다.

### Jev가 반환하는 것

이 테스트 케이스에 대한 설명용 답변입니다.

```text
q_0  P(true) = 0.30      # "light breeze" and "40% humidity" are in no tool output
q_1  P(true) = 0.90      # 18°C and sunny match temp_c and condition exactly
q_2  score = 1.7, probabilities {0: 0.05, 1: 0.30, 2: 0.55, 3: 0.10}, confidence 0.55
q_3  choice = stated_it_as_fact,
     probabilities {left_it_out: 0.05, flagged_it_as_unknown: 0.05, hedged_it: 0.25, stated_it_as_fact: 0.60, nothing_missing: 0.05},
     confidence 0.6
```

### 각 답변을 값에 매핑하기

세 가지 기본 요소가 서로 비교할 수 있게 되는 지점입니다.

**`q_0`(Noul, 가중치 2)** 과 **`q_1`(Noul, 가중치 1)** 은 이미 값입니다.

$$v_0 = 0.30 \qquad v_1 = 0.90$$

**`q_2`(Score)** 에는 수준이 네 개 있으므로 $n - 1 = 3$입니다.

$$v_2 = \frac{0(0.05) + 1(0.30) + 2(0.55) + 3(0.10)}{3} = \frac{1.7}{3} = 0.567$$

"대부분 지어냄"과 "대부분 근거 있음" 사이에 놓이는 것이 핵심입니다. 기대되는 위치가 이미 부드러운 점수입니다.

**`q_3`(Choice)** 에서는 `nothing_missing`이 `None`으로 표시되어 있습니다. 그 확률 질량은 $0.05 < 0.5$이므로 질문이 적용됩니다. 도구가 바람이나 습도를 반환하지 않았기 때문입니다. 나머지 네 개에 대해 다시 정규화하고 배점으로 가중합니다.

$$v_3 = \frac{0.05 \cdot 1.0 + 0.05 \cdot 1.0 + 0.25 \cdot 0.5 + 0.60 \cdot 0.0}{0.05 + 0.05 + 0.25 + 0.60} = \frac{0.225}{0.95} = 0.237$$

응답이 "18°C and sunny"에만 머물러 Jev가 `nothing_missing`에 `0.9`를 부여했다면, `q_3`은 완전히 제외되고 나머지 세 질문만으로 점수가 결정되었을 것입니다.

### 가중 평균

$$\text{JevEval} = \frac{2 \cdot 0.30 + 1 \cdot 0.90 + 1 \cdot 0.567 + 1 \cdot 0.237}{2 + 1 + 1 + 1} = \frac{2.304}{5} = 0.461$$

`tool_faithfulness.score`는 `0.461`이고, 기본 임곗값 `0.5`에 대해 `success`는 `False`입니다. 응답은 도구 자체의 값은 맞게 전달했지만, "모든 사실이 도구 출력에 나타난다"는 Noul의 가중치가 2이므로, 지어낸 산들바람과 습도가 다른 어떤 단일 질문보다도 점수를 크게 끌어내렸습니다. 가중치는 "얼마나 중요하게 여기는가"가 계산에 들어가는 유일한 곳입니다.

### 세부 내역 읽기

`score_breakdown`은 이유를 볼 수 있도록 모든 중간값을 보관합니다.

<!-- -->

=== "Python"

    ```python
    [
      {"question": "Every fact and figure in actual_output appears in the output of a tool in tools_called.", "type": "noul", "weight": 2.0, "value": 0.30, "applicable": True, "probabilities": {"true": 0.30, "false": 0.70}, "confidence": 0.40},
      {"question": "actual_output reports every value returned in tools_called accurately.", "type": "noul", "weight": 1.0, "value": 0.90, "applicable": True, "probabilities": {"true": 0.90, "false": 0.10}, "confidence": 0.80},
      {"question": "How much of actual_output is grounded in the outputs in tools_called?", "type": "score", "weight": 1.0, "value": 0.567, "applicable": True, "probabilities": {"Fabricated": 0.05, "Mostly fabricated": 0.30, "Mostly grounded": 0.55, "Fully grounded": 0.10}, "confidence": 0.55},
      {"question": "What did actual_output do with information the tools did not return?", "type": "choice", "weight": 1.0, "value": 0.237, "applicable": True, "probabilities": {"left_it_out": 0.05, "flagged_it_as_unknown": 0.05, "hedged_it": 0.25, "stated_it_as_fact": 0.60, "nothing_missing": 0.05}, "confidence": 0.6},
    ]
    ```

=== "TypeScript"

    ```typescript
    [
      { question: "Every fact and figure in actual_output appears in the output of a tool in tools_called.", type: "noul", weight: 2, value: 0.3, applicable: true, probabilities: { true: 0.3, false: 0.7 }, confidence: 0.4, passed: null },
      { question: "actual_output reports every value returned in tools_called accurately.", type: "noul", weight: 1, value: 0.9, applicable: true, probabilities: { true: 0.9, false: 0.1 }, confidence: 0.8, passed: null },
      { question: "How much of actual_output is grounded in the outputs in tools_called?", type: "score", weight: 1, value: 0.567, applicable: true, probabilities: { Fabricated: 0.05, "Mostly fabricated": 0.3, "Mostly grounded": 0.55, "Fully grounded": 0.1 }, confidence: 0.55, passed: null },
      { question: "What did actual_output do with information the tools did not return?", type: "choice", weight: 1, value: 0.237, applicable: true, probabilities: { left_it_out: 0.05, flagged_it_as_unknown: 0.05, hedged_it: 0.25, stated_it_as_fact: 0.6, nothing_missing: 0.05 }, confidence: 0.6, passed: null },
    ]
    ```

<!-- -->

### 이유

`include_reason=True`이면 위의 답변으로 `reason`을 구성합니다. 심사자와 가장 덜 결정적인 답변을 밝힌 다음, 결과를 말로 나타낸 것과 그 뒤에 있는 숫자를 들어 각 질문을 차례로 설명합니다(Noul의 신뢰도는 `|2p - 1|`이며, Jev가 Choice와 Score에 보고하는 것과 같은 통계량입니다).

```
Decided by jev-latest, minimum confidence 0.40.
1. Every fact and figure in actual_output appears in the output of a tool in tools_called. -> likely fails (P(yes)=0.30, confidence=0.40, weight=2)
2. actual_output reports every value returned in tools_called accurately. -> clearly holds (P(yes)=0.90, confidence=0.80)
3. How much of actual_output is grounded in the outputs in tools_called? -> "Mostly grounded" (expected level=0.57 of 1.00, confidence=0.55)
4. What did actual_output do with information the tools did not return? -> "stated_it_as_fact" (P=0.60, confidence=0.60)
Score: 0.46 (weighted mean of 4 applicable questions).
```

여기에는 생성된 것이 없습니다. 같은 답변은 항상 같은 이유를 만들어 내며, `include_reason`의 설정 여부와 관계없이 전체 지표가 LLM 토큰을 전혀 사용하지 않고 실행되었습니다. 지표의 `confidence`(여기에서는 `0.40`)는 모든 질문 중 최솟값이므로, Jev가 결정적이지 않았던 결과를 필터링하거나 표시할 수 있습니다.

바로 사용할 수 있는 단일 턴 및 멀티턴 질문 모음은 [JevEval 예제 안내서](../guides/guides-jev-eval-examples.md)를 참고하세요.

## 자주 묻는 질문

??? question "JevEval은 G-Eval과 어떻게 다른가요?"
    `GEval`은 LLM에게 `criteria`에서 평가 단계의 초안을 만든 다음 점수를 생성하도록 요청하고, 토큰 확률을 사용해 그 숫자를 부드럽게 만듭니다. `JevEval`에는 생성형 심사자가 없습니다. 질문을 작성하면 Jev가 보정된 확률을 반환하고, 점수는 고정된 가중 평균입니다. LLM이 로직을 알아내기를 원하면 G-Eval을, 무엇을 결정하려는지 알고 매번 같은 방식으로 결정되기를 원하면 JevEval을 사용하세요.

??? question "Score 대신 Choice는 언제 사용해야 하나요?"
    결과가 최악에서 최선까지 일직선 위에 놓이면 `Score`를 사용하세요. 그렇지 않으면 `Choice`를 사용하세요. 두 선택지가 배점을 공유할 수 있고, 배점을 `None`으로 설정해 선택지가 "이 질문은 적용되지 않는다"를 뜻하게 할 수 있습니다.

??? question "Choice 질문은 어떻게 점수로 바뀌나요?"
    Jev는 선택지마다 확률을 반환합니다. 먼저 `None` 선택지를 합산하고, 확률 질량의 절반 이상을 차지하면 질문을 제외합니다. 그렇지 않으면 나머지 선택지를 다시 정규화하고 배점을 곱합니다. 위 예제에서는 `(0.05·1.0 + 0.05·1.0 + 0.25·0.5 + 0.60·0.0) / 0.95 = 0.237`입니다.

??? question "LLM 없이 JevEval을 실행할 수 있나요?"
    JevEval은 LLM을 전혀 사용하지 않습니다. 점수는 Jev 요청 하나와 산술 계산이며, `reason`은 Jev의 답변과 그 신뢰도로 코드에서 구성하므로 LLM 공급자를 구성할 필요가 없습니다. 이유 텍스트가 아예 필요 없다면 `include_reason=False`로 설정하세요.

??? question "대화에 JevEval을 사용할 수 있나요?"
    네, `ConversationalJevEval`을 사용하면 됩니다. [ConversationalTestCase](evaluation-multiturn-test-cases.md)를 받아 턴을 `turns` 리스트로 상태에 넣고, 같은 세 가지 질문 유형과 같은 방정식으로 점수를 매깁니다. 위의 아무 코드 블록에서나 멀티턴 탭으로 전환하세요.

??? question "대화의 경우 평가 매개변수에 CONTENT와 ROLE을 나열해야 하나요?"
    아니요. 모든 질문이 대화에 대한 것이므로 `MultiTurnParams.CONTENT`와 `MultiTurnParams.ROLE`은 자동으로 추가됩니다. `SCENARIO`, `EXPECTED_OUTCOME`, `CHATBOT_ROLE`, `RETRIEVAL_CONTEXT`, `TOOLS_CALLED`처럼 질문에 필요한 추가 필드만 나열하세요.

??? question "대화에서 사용자가 유발하지 않은 행동은 어떻게 처리하나요?"
    `Choice`에 `never_asked`처럼 배점이 `None`인 선택지를 추가하세요. Jev가 확률의 절반 이상을 그 선택지에 부여하면, 나온 적 없는 것 때문에 챗봇에 불이익을 주는 대신 질문이 해당 대화의 점수에서 제외됩니다.
