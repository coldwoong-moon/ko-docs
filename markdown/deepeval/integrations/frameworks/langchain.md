<!-- 원문: https://deepeval.com/integrations/frameworks/langchain | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LangChain

`Native` `CicdEvals` `Traceability`

[LangChain](https://www.langchain.com/)은 모델, 프롬프트, 도구, 검색기, 에이전트(`create_agent` 사용)로 LLM 애플리케이션을 만들기 위한 오픈 소스 프레임워크입니다.

`deepeval` 통합은 LangChain의 `config`에 전달하는 `CallbackHandler`를 통해 LangChain 실행을 추적합니다. LangChain 앱을 다시 작성하지 않아도 모든 에이전트 실행, 모델 호출, 도구 호출, 검색기 호출이 살펴볼 수 있는 스팬이 됩니다.

<!-- -->

=== "Python"

    ```text
    langchain_agent · deepeval

    $ deepeval test run test_langchain_agent.py

    ● test_langchain_agent

    └─ math_agent  Task Completion  0.96  170ms
       ├─ gpt-4o-mini · choose_tool  G-Eval  0.44  58ms
       ├─ multiply(a=8, b=6)  24ms
       └─ gpt-4o-mini · final_answer  Faithfulness  0.95  66ms

    Trace score  0.78   ·   2/3 metrics passed
    ```

=== "TypeScript"

    ```text
    langchain_agent · deepeval

    $ npx deepeval test run langchain-agent.test.ts

    ● langchain_agent

    └─ mathAgent  Task Completion  0.96  170ms
       ├─ gpt-4o-mini · chooseTool  G-Eval  0.44  58ms
       ├─ multiply(a=8, b=6)  24ms
       └─ gpt-4o-mini · finalAnswer  Faithfulness  0.95  66ms

    Trace score  0.78   ·   2/3 metrics passed
    ```

<!-- -->

`deepeval`의 LangChain 통합을 사용하면 다음을 할 수 있습니다.

- **모든 LangChain 실행 추적** - 호출마다 LangChain의 콜백 구성으로 `CallbackHandler`를 전달합니다.
- **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가** - 해당하는 모든 에이전트, LLM, 도구, 검색기 스팬에 걸친 순서에 점수를 매깁니다.
- `deepeval` 지표로 **추적이나 개별 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 콜백, 다른 실행 위치.
- 콜백 kwargs와 `next_*_span` 준비로 **추적 및 스팬 데이터 사용자 지정**.

<!-- -->

=== "TypeScript"

    ## 버전 호환성

    !!! warning "호환성 근거"
        과거 버전 대응 관계는 제공되지 않습니다. 아래 조합은 CI에서 테스트한 정확한 버전입니다.

    | LangChain 패키지 | 호환되는 `deepeval` 버전 |
    | --- | --- |
    | `@langchain/core==1.1.31` | `0.9.11` |

<!-- -->

## 시작하기

### 설치

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval langchain langchain-openai
    ```

    LangChain은 호출 단위로 계측합니다. LangChain의 런타임 구성에 `CallbackHandler(...)`를 전달해 어떤 실행을 추적할지 결정합니다.

=== "TypeScript"

    ```bash
    npm install -D deepeval langchain @langchain/core @langchain/openai
    ```

    LangChain은 호출 단위로 계측합니다. LangChain의 런타임 구성에 `new DeepEvalCallbackHandler({})`를 전달해 어떤 실행을 추적할지 결정합니다.

<!-- -->

### 계측하고 평가하기

`CallbackHandler`를 만들어 에이전트의 `invoke` 메서드에 전달하세요.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from langchain.agents import create_agent
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric

    def multiply(a: int, b: int) -> int:
        """Multiply two numbers."""
        return a * b

    agent = create_agent(
        model="openai:gpt-4o-mini",
        tools=[multiply],
        system_prompt="Be concise.",
    )

    # Goldens are the inputs you want to evaluate.
    dataset = EvaluationDataset(goldens=[Golden(input="What is 8 multiplied by 6?")])

    # The `TaskCompletionMetric` is passed into the `evals_iterator`.
    for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
        agent.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { createAgent } from "langchain";
    import { tool } from "@langchain/core/tools";
    import { z } from "zod";

    import { DeepEvalCallbackHandler } from "deepeval/integrations/langchain";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";

    const multiply = tool(
      ({ a, b }) => a * b,
      {
        name: "multiply",
        description: "Multiply two numbers.",
        schema: z.object({ a: z.number(), b: z.number() }),
      },
    );

    const agent = createAgent({
      model: "openai:gpt-4o-mini",
      tools: [multiply],
      systemPrompt: "Be concise.",
    });

    const handler = new DeepEvalCallbackHandler({});

    const ask = (input: string) =>
      agent.invoke(
        { messages: [{ role: "user", content: input }] },
        { callbacks: [handler] },
      );

    // Goldens are the inputs you want to evaluate.
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What is 8 multiplied by 6?" })],
    });

    // The `TaskCompletionMetric` is passed into the `evalsIterator`.
    for await (const golden of dataset.evalsIterator({
      metrics: [new TaskCompletionMetric()],
    })) {
      await ask((golden as Golden).input);
    }
    ```

<!-- -->

완료되었습니다 ✅. `deepeval`로 LangChain에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

`CallbackHandler`를 받는 각 LangChain 호출은 사용자가 관찰하는 종단 간 단위인 **추적**을 만듭니다. 그 추적 안에는 LangChain이 내보내는 각 콜백의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - 최상위 `create_agent` / runnable `invoke(...)` 호출(트리의 루트).
- **LLM 스팬** - 채팅 모델 및 완성 호출.
- **도구 스팬** - 도구 호출 및 함수 실행.
- **검색기 스팬** - 앱이 검색을 사용할 때의 검색기 호출.

<!-- -->

=== "Python"

    ```text
    Trace                           ← what the user observes
    └── Agent: math_agent            ← one create_agent invoke(...) call
        ├── LLM: gpt-4o-mini        ← component span: model chooses a tool
        ├── Tool: multiply          ← component span: tool input + output
        └── LLM: gpt-4o-mini        ← component span: final answer
    ```

=== "TypeScript"

    ```text
    Trace                           ← what the user observes
    └── Agent: mathAgent             ← one createAgent invoke(...) call
        ├── LLM: gpt-4o-mini        ← component span: model chooses a tool
        ├── Tool: multiply          ← component span: tool input + output
        └── LLM: gpt-4o-mini        ← component span: final answer
    ```

<!-- -->

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

LangChain 앱에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서

<!-- -->

=== "Python"

    `deepeval` `pytest` 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 LangChain 실행 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```python title="test_langchain_agent.py"
    import pytest
    from langchain.agents import create_agent
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric
    from deepeval import assert_test

    def multiply(a: int, b: int) -> int:
        """Multiply two numbers."""
        return a * b

    agent = create_agent(model="openai:gpt-4o-mini", tools=[multiply], system_prompt="Be concise.")
    dataset = EvaluationDataset(goldens=[
        Golden(input="What is 8 multiplied by 6?"),
        Golden(input="What is 7 multiplied by 9?"),
    ])

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_langchain_agent(golden: Golden):
        agent.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
        assert_test(golden=golden, metrics=[TaskCompletionMetric()])
    ```

    다음과 같이 실행하세요.

    ```bash
    deepeval test run test_langchain_agent.py
    ```

=== "TypeScript"

    `toPass()` 매처를 사용하세요. 골든이 대상이고, `task`는 골든에 대해 판단할 추적을 만들어 냅니다. 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```typescript title="langchain-agent.test.ts"
    import { it, expect } from "vitest";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { ask } from "./langchain-agent";
    import "deepeval/vitest";

    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What is 8 multiplied by 6?" }),
        new Golden({ input: "What is 7 multiplied by 9?" }),
      ],
    });

    it.each(dataset.goldens as Golden[])(
      "completes the math task",
      async (golden) => {
        await expect(golden).toPass([new TaskCompletionMetric()], {
          task: (g) => ask(g.input),
        });
      },
    );
    ```

    다음과 같이 실행하세요.

    ```bash
    npx deepeval test run langchain-agent.test.ts
    ```

<!-- -->

### 스크립트에서

`EvaluationDataset` + `evals_iterator`를 사용하세요. 각 `Golden`은 LangChain 실행 하나가 되며, 이터레이터에 전달한 지표는 그 결과로 나온 추적에 종단 간으로 점수를 매깁니다.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    dataset = EvaluationDataset(goldens=[
        Golden(input="What is 8 multiplied by 6?"),
        Golden(input="What is 7 multiplied by 9?"),
    ])

    for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
        agent.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What is 8 multiplied by 6?" }),
        new Golden({ input: "What is 7 multiplied by 9?" }),
      ],
    });

    for await (const golden of dataset.evalsIterator({
      metrics: [new TaskCompletionMetric()],
    })) {
      await ask((golden as Golden).input);
    }
    ```

<!-- -->

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 추적, 즉 에이전트의 결정, 모델 호출, 도구 사용, 그 밖의 해당 스팬에 발생한 순서대로 점수를 매깁니다. 이는 최종 출력만 평가하거나 개별 구성 요소 스팬에 지표를 붙이는 것과 다릅니다.

계측된 각 LangChain 실행을 추적 범위에서 평가하려면 `evals_iterator`에 궤적 지표를 전달하세요.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.dataset import EvaluationDataset, Golden
    ...

    dataset = EvaluationDataset(goldens=[Golden(input="What is 8 multiplied by 6?")])
    metrics = [TaskCompletionMetric(), StepEfficiencyMetric(), PlanAdherenceMetric()]

    for golden in dataset.evals_iterator(metrics=metrics):
        agent.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric } from "deepeval/metrics";
    import { DeepEvalCallbackHandler } from "deepeval/integrations/langchain";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    ...

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What is 8 multiplied by 6?" })],
    });
    const metrics = [
      new TaskCompletionMetric(),
      new StepEfficiencyMetric(),
      new PlanAdherenceMetric(),
    ];

    for await (const golden of dataset.evalsIterator({ metrics })) {
      await agent.invoke(
        { messages: [{ role: "user", content: (golden as Golden).input }] },
        { callbacks: [new DeepEvalCallbackHandler({})] },
      );
    }
    ```

<!-- -->

지표 선택과 해석은 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 순서가 있는 실행 대신 한 단계에 점수를 매기려면 다음으로 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 지표를 전달하면 전체 LangChain 실행을 평가합니다. 대신 구성 요소를 평가하려면 콜백이 여는 다음 스팬에 지표를 준비하세요.

### 에이전트 스팬

호출을 `next_agent_span`으로 감싸세요. `CallbackHandler`는 준비된 지표를 `invoke(...)`가 여는 **루트 에이전트 스팬**에 적용합니다. 추적 전체가 아니라 에이전트 자체에 스팬 수준 점수를 매기고 싶을 때 유용합니다.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.metrics import TaskCompletionMetric
    from deepeval.tracing import next_agent_span
    ...

    for golden in dataset.evals_iterator():
        with next_agent_span(metrics=[TaskCompletionMetric()]):
            agent.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { nextAgentSpan } from "deepeval/tracing";
    ...

    for await (const golden of dataset.evalsIterator()) {
      await nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () =>
        ask((golden as Golden).input),
      );
    }
    ```

<!-- -->

### LLM 호출

호출을 `next_llm_span`으로 감싸세요. `CallbackHandler`는 준비된 지표를 블록 안에서 여는 **첫 번째 LLM 스팬**에 적용하며, 같은 실행의 이후 LLM 호출에는 아무것도 적용되지 않습니다.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from langchain.agents import create_agent
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.tracing import next_llm_span
    ...

    agent = create_agent(model="openai:gpt-4o-mini", tools=[multiply], system_prompt="Be concise.")

    for golden in dataset.evals_iterator():
        with next_llm_span(metrics=[AnswerRelevancyMetric()]):
            agent.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { nextLlmSpan } from "deepeval/tracing";
    ...

    for await (const golden of dataset.evalsIterator()) {
      await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
        ask((golden as Golden).input),
      );
    }
    ```

<!-- -->

!!! caution "실행당 일회성"
    `next_llm_span`은 LangChain이 블록 안에서 여는 **첫 번째** LLM 스팬을 위한 지표를 준비합니다. 같은 `agent.invoke(...)`의 이후 LLM 호출(예: 도구 선택 턴 다음의 최종 답 턴)은 준비된 지표를 받지 않습니다. 모든 LLM 호출에 점수를 매기려면 범위 전체 컨텍스트(`trace(...)`)를 사용하거나, `evals_iterator`의 추적 수준 지표로 실행을 종단 간 평가하세요.

### 검색기 호출

LangChain이 블록 안에서 여는 **첫 번째 검색기 스팬**에 지표를 준비하려면 호출을 `next_retriever_span`으로 감싸세요.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.metrics import ContextualRelevancyMetric
    from deepeval.tracing import next_retriever_span
    ...

    for golden in dataset.evals_iterator():
        with next_retriever_span(metrics=[ContextualRelevancyMetric()]):
            chain.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { ContextualRelevancyMetric } from "deepeval/metrics";
    import { nextRetrieverSpan } from "deepeval/tracing";
    ...

    for await (const golden of dataset.evalsIterator()) {
      await nextRetrieverSpan({ metrics: [new ContextualRelevancyMetric()] }, () =>
        ask((golden as Golden).input),
      );
    }
    ```

<!-- -->

### 도구 호출

결정론적 도구 호출에는 추적 가능성, 입력, 출력, 메타데이터를 위해 도구 스팬을 사용하세요. 지표는 도구보다 LLM이나 추적 수준에 붙이는 것이 좋습니다.

<!-- -->

=== "Python"

    도구 정의에서 지표를 붙이려면 `deepeval`의 패치된 `tool` 데코레이터를 사용하세요.

    ```python title="langchain_agent.py"
    from deepeval.integrations.langchain import tool
    from deepeval.metrics import GEval
    from deepeval.test_case import SingleTurnParams

    @tool(metrics=[GEval(
        name="Correct Product",
        criteria="The output must be the product of the two input numbers.",
        evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT],
    )])
    def multiply(a: int, b: int) -> int:
        """Multiply two numbers."""
        return a * b
    ```

=== "TypeScript"

    도구 본문 안에서는 여러분의 코드가 **곧** 도구 스팬이므로 `updateCurrentSpan(...)`으로 접근하세요.

    ```typescript title="langchain-agent.ts"
    import { updateCurrentSpan } from "deepeval/tracing";
    import { tool } from "@langchain/core/tools";
    import { z } from "zod";
    ...

    const multiply = tool(
      ({ a, b }) => {
        updateCurrentSpan({
          metadata: { operation: "multiply" },
        });
        return a * b;
      },
      {
        name: "multiply",
        description: "Multiply two numbers.",
        schema: z.object({ a: z.number(), b: z.number() }),
      },
    );
    ```

    `nextToolSpan(...)`은 `nextLlmSpan`과 같은 일회성 의미로 도구 바깥에서 같은 필드를 준비합니다.

<!-- -->

## 추적 및 스팬 데이터 사용자 지정하기

LangChain은 콜백을 통해 호출 단위로 계측하므로, 사용자 지정은 콜백 또는 스팬 준비 경계에서 이루어집니다.

- `name`, `tags`, `metadata`, `thread_id` 같은 추적 수준 기본값에는 `CallbackHandler` kwargs를 사용하세요.
- 콜백이 여는 다음 스팬에 구성 요소 수준 필드를 준비하려면 `next_agent_span` / `next_llm_span` / `next_retriever_span` / `next_tool_span`을 사용하세요.
- 결정론적 추적 가능성, 입력, 출력, 메타데이터에는 도구 본문(또는 Python의 패치된 `tool` 데코레이터)을 사용하세요.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    callback = CallbackHandler(
        name="math-agent",
        tags=["langchain", "math"],
        metadata={"team": "support"},
    )

    agent.invoke(
        {"messages": [{"role": "user", "content": "What is 8 multiplied by 6?"}]},
        config={"callbacks": [callback]},
    )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    const handler = new DeepEvalCallbackHandler({
      name: "math-agent",
      tags: ["langchain", "math"],
      metadata: { team: "support" },
    });

    await agent.invoke(
      { messages: [{ role: "user", content: "What is 8 multiplied by 6?" }] },
      { callbacks: [handler] },
    );
    ```

<!-- -->

## 고급 패턴

위의 기본 요소인 `CallbackHandler`와 `next_*_span`은 하나의 경계를 중심으로 조합됩니다. LangChain은 콜백 수명 주기를 담당하고, 여러분의 코드는 콜백이 여는 다음 스팬을 위한 구성 요소 구성을 어디에 준비할지 선택합니다.

### 일치하는 모든 스팬에 점수 매기기

`next_*_span`은 일회성이지만 범위 전체 컨텍스트는 일치하는 **모든** 스팬에 적용됩니다. 에이전트가 실행마다 여러 모델 호출을 하고 모두에 점수를 매기고 싶을 때 사용하세요.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from deepeval.tracing import LlmSpanContext, trace
    from deepeval.metrics import AnswerRelevancyMetric
    ...

    with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
        agent.invoke(
            {"messages": [{"role": "user", "content": prompt}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { setTracingContext } from "deepeval/tracing";
    ...

    await setTracingContext(
      {
        llmSpanContext: {
          metrics: [new AnswerRelevancyMetric()],
        },
      },
      () => ask("What is 8 multiplied by 6?"),
    );
    ```

<!-- -->

### 추적 수준 지표 없이 구성 요소 평가하기

LLM(또는 검색기) 스팬에 지표를 준비한 다음, 이터레이터/매처에 지표를 따로 전달하지 않고 CI/CD나 스크립트를 실행하세요. 추적 수준 지표는 종단 간 지표이므로, 구성 요소에 이미 지표가 있으면 반드시 필요하지는 않습니다.

<!-- -->

=== "Python"

    ```python title="langchain_agent.py"
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.tracing import next_llm_span
    ...

    def run_agent(prompt: str):
        with next_llm_span(metrics=[AnswerRelevancyMetric()]):
            return agent.invoke(
                {"messages": [{"role": "user", "content": prompt}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

    #### 추적 수준 지표는 필요 없음

    실행 방법은 다음과 같습니다.

    <!-- -->

    === "CI/CD"

        ```python title="test_langchain_agent.py"
        import pytest
        from deepeval import assert_test
        ...

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_component_metrics(golden: Golden):
            run_agent(golden.input)
            assert_test(golden=golden)
        ```

        ```bash
        deepeval test run test_langchain_agent.py
        ```

    === "Scripts"

        ```python title="langchain_agent.py"
        ...

        for golden in dataset.evals_iterator():
            run_agent(golden.input)
        ```

    <!-- -->

=== "TypeScript"

    ```typescript title="langchain-agent.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { nextLlmSpan } from "deepeval/tracing";
    ...

    const runAgent = (prompt: string) =>
      nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () => ask(prompt));
    ```

    #### 추적 수준 지표는 필요 없음

    실행 방법은 다음과 같습니다.

    <!-- -->

    === "CI/CD"

        ```typescript title="langchain-agent.test.ts"
        import { it, expect } from "vitest";
        import { Golden } from "deepeval/dataset";
        import "deepeval/vitest";
        ...

        it.each(dataset.goldens as Golden[])(
          "scores the first model call",
          async (golden) => {
            await expect(golden).toPass([], {
              task: (g) => runAgent(g.input),
            });
          },
        );
        ```

        ```bash
        npx deepeval test run langchain-agent.test.ts
        ```

    === "Scripts"

        ```typescript title="langchain-agent.ts"
        ...

        for await (const golden of dataset.evalsIterator()) {
          await runAgent((golden as Golden).input);
        }
        ```

    <!-- -->

=== "Python"

    ### LangChain 실행을 `@observe`로 감싸기

    LangChain 호출이 더 큰 작업의 일부라면 바깥쪽 함수에 `@observe` 데코레이터를 붙이세요. 콜백이 그 안에서 실행되면 LangChain 스팬이 관찰되는 스팬 아래에 중첩됩니다.

    ```python title="langchain_agent.py"
    from deepeval.tracing import observe
    ...

    @observe(name="respond_to_user")
    def respond_to_user(prompt: str) -> str:
        result = agent.invoke(
            {"messages": [{"role": "user", "content": prompt}]},
            config={"callbacks": [CallbackHandler()]},
        )
        return result["messages"][-1].content
    ```

<!-- -->

## API 참고 문서

`CallbackHandler`는 다음과 같은 추적 수준 kwargs를 받습니다. 각각은 해당 콜백을 사용하는 실행의 기본값입니다.

| Kwarg | 타입 | 설명 |
| --- | --- | --- |
| `name` | `str` | 기본 추적 이름. |
| `tags` | `list[str]` | 이 콜백이 만든 추적에 적용하는 태그. |
| `metadata` | `dict` | 콜백이 추적을 시작할 때 적용하는 추적 메타데이터. |
| `thread_id` | `str` | 관련된 실행을 하나의 추적 스레드로 묶습니다. |
| `metrics` | `list` | 실행의 추적 수준 지표. 평가 스크립트에서는 `evals_iterator`를 권장합니다. |

네이티브 추적 헬퍼(`@observe`, `update_current_trace`, `update_current_span`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "LangChain 에이전트 실행 안의 구성 요소를 평가할 수 있나요?"
    네. `agent.invoke(...)`를 `next_agent_span` / `next_llm_span`(또는 검색기/도구 헬퍼)으로 감싸 지표를 준비하세요. `CallbackHandler`가 일치하는 첫 번째 스팬에 이를 적용합니다. 실행당 일회성이므로, 모든 단계에 점수를 매기려면 범위 전체 컨텍스트(`trace(...)`)나 `evals_iterator`의 추적 수준 지표를 사용하세요.

??? question "LangChain 에이전트의 지표로 CI/CD를 게이트할 수 있나요?"
    네. 매개변수화된 `pytest` 테스트 안에서 에이전트의 `config`에 `CallbackHandler()`를 전달한 다음, `assert_test(golden=golden, metrics=[...])`를 호출하고 `deepeval test run`을 실행하세요. (TypeScript: `ask` 안에 `DeepEvalCallbackHandler`를 두고 `expect(golden).toPass([...], { task: (g) => ask(g.input) })`를 사용한 다음 `npx deepeval test run`을 실행하세요.)

??? question "운영 환경에서 LangChain 앱을 모니터링할 수 있나요?"
    네. 운영 호출에 `CallbackHandler`를 유지하고 묶기 위해 `thread_id`를 설정하세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 어떤 평가도 다루기 전에 실패한 체인 및 에이전트 추적을 표시하고, 실패 모드로 묶고, 다음 LangChain 평가를 위한 데이터셋으로 바꿔 줍니다.
