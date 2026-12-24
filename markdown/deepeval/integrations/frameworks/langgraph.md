<!-- 원문: https://deepeval.com/integrations/frameworks/langgraph | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LangGraph

`Native` `CicdEvals` `Traceability`

[LangGraph](https://www.langchain.com/langgraph)는 상태가 있는 그래프 기반 에이전트 워크플로를 만들기 위한 저수준 오케스트레이션 프레임워크입니다. 라우팅, 상태, 도구 실행을 완전히 제어하면서 `StateGraph` 노드와 에지로 에이전트를 구성합니다.

`deepeval` 통합은 그래프의 런타임 구성에 전달하는 LangChain의 `CallbackHandler`를 통해 LangGraph 실행을 추적합니다. LangGraph 앱을 다시 작성하지 않아도 모든 그래프 실행, 노드, 모델 호출, 도구 호출, 중첩된 단계가 살펴볼 수 있는 스팬이 됩니다.

<!-- -->

=== "Python"

    ```text
    langgraph_agent · deepeval

    $ deepeval test run test_langgraph_agent.py

    ● test_langgraph_agent

    └─ weather_graph  Task Completion  0.94  190ms
       ├─ chatbot · gpt-4o-mini  G-Eval  0.42  72ms
       ├─ get_weather(city="Paris")  32ms
       └─ chatbot · gpt-4o-mini  Faithfulness  0.95  78ms

    Trace score  0.77   ·   2/3 metrics passed
    ```

=== "TypeScript"

    ```text
    langgraph_agent · deepeval

    $ npx deepeval test run langgraph-agent.test.ts

    ● langgraph_agent

    └─ weatherGraph  Task Completion  0.94  190ms
       ├─ chatbot · gpt-4o-mini  G-Eval  0.42  72ms
       ├─ get_weather(city="Paris")  32ms
       └─ chatbot · gpt-4o-mini  Faithfulness  0.95  78ms

    Trace score  0.77   ·   2/3 metrics passed
    ```

<!-- -->

`deepeval`의 LangGraph 통합을 사용하면 다음을 할 수 있습니다.

- **모든 LangGraph 실행 추적** - 호출마다 그래프의 콜백 구성으로 `CallbackHandler`를 전달합니다.
- **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가** - 해당하는 모든 그래프, 에이전트, LLM, 도구 스팬에 걸친 순서에 점수를 매깁니다.
- `deepeval` 지표로 **추적이나 모델/에이전트 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 콜백, 다른 실행 위치.
- 콜백 kwargs와 `next_*_span` 준비로 **추적 및 스팬 데이터 사용자 지정**.

## 시작하기

### 설치

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval langgraph langchain-openai
    ```

    LangGraph는 LangChain의 콜백 시스템을 사용하므로 `deepeval` 통합은 호출 단위입니다. 그래프 구성에 `CallbackHandler(...)`를 전달해 어떤 그래프 실행을 추적할지 결정합니다.

=== "TypeScript"

    ```bash
    npm install -D deepeval @langchain/langgraph @langchain/core @langchain/openai zod
    ```

    LangGraph는 LangChain의 콜백 시스템을 사용하므로 `deepeval` 통합은 호출 단위입니다. 그래프 구성에 `new DeepEvalCallbackHandler({})`를 전달해 어떤 그래프 실행을 추적할지 결정합니다.

<!-- -->

### 계측하고 평가하기

`StateGraph`(LangGraph의 핵심 추상화)를 연결한 다음, 평가하려는 호출에 콜백 핸들러를 전달하세요.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from langchain.chat_models import init_chat_model
    from langgraph.graph import StateGraph, MessagesState, START, END
    from langgraph.prebuilt import ToolNode, tools_condition
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric

    def get_weather(city: str) -> str:
        """Return the weather in a city."""
        return f"It's always sunny in {city}!"

    llm = init_chat_model("openai:gpt-4o-mini").bind_tools([get_weather])

    def chatbot(state: MessagesState):
        return {"messages": [llm.invoke(state["messages"])]}

    graph = (
        StateGraph(MessagesState)
        .add_node(chatbot)
        .add_node("tools", ToolNode([get_weather]))
        .add_edge(START, "chatbot")
        .add_conditional_edges("chatbot", tools_condition)
        .add_edge("tools", "chatbot")
        .compile()
    )

    # Goldens are the inputs you want to evaluate.
    dataset = EvaluationDataset(goldens=[Golden(input="What is the weather in Paris?")])

    # The `TaskCompletionMetric` is passed into the `evals_iterator`.
    for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
        graph.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
    import { StateGraph, MessagesAnnotation, START } from "@langchain/langgraph";
    import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
    import { tool } from "@langchain/core/tools";
    import { ChatOpenAI } from "@langchain/openai";
    import { z } from "zod";

    import { DeepEvalCallbackHandler } from "deepeval/integrations/langchain";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";

    const getWeather = tool(({ city }) => `It's always sunny in ${city}!`, {
      name: "get_weather",
      description: "Return the weather in a city.",
      schema: z.object({ city: z.string() }),
    });

    const llm = new ChatOpenAI({ model: "gpt-4o-mini" }).bindTools([getWeather]);

    const chatbot = async (state: typeof MessagesAnnotation.State) => ({
      messages: [await llm.invoke(state.messages)],
    });

    const graph = new StateGraph(MessagesAnnotation)
      .addNode("chatbot", chatbot)
      .addNode("tools", new ToolNode([getWeather]))
      .addEdge(START, "chatbot")
      .addConditionalEdges("chatbot", toolsCondition)
      .addEdge("tools", "chatbot")
      .compile();

    const handler = new DeepEvalCallbackHandler({});

    export const ask = (input: string) =>
      graph.invoke(
        { messages: [{ role: "user", content: input }] },
        { callbacks: [handler] },
      );

    // Goldens are the inputs you want to evaluate.
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What is the weather in Paris?" })],
    });

    // The `TaskCompletionMetric` is passed into the `evalsIterator`.
    for await (const golden of dataset.evalsIterator({
      metrics: [new TaskCompletionMetric()],
    })) {
      await ask((golden as Golden).input);
    }
    ```

<!-- -->

완료되었습니다 ✅. `deepeval`로 LangGraph에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

`CallbackHandler`를 받는 각 LangGraph 실행은 사용자가 관찰하는 종단 간 단위인 **추적**을 만듭니다. 그 추적 안에는 LangGraph가 LangChain을 통해 내보내는 각 콜백의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - 컴파일된 `StateGraph`의 `invoke(...)` 호출(트리의 루트). 중첩된 그래프 노드는 사용자 지정 스팬으로 유지됩니다.
- **LLM 스팬** - 노드 안의 채팅 모델 및 완성 호출.
- **도구 스팬** - `ToolNode`(또는 직접 만든 노드)가 실행하는 도구 호출.
- **검색기 스팬** - 그래프가 검색을 사용할 때의 검색기 호출.

<!-- -->

=== "Python"

    ```text
    Trace                           ← what the user observes
    └── Agent: weather_graph         ← one graph invoke(...) call
        ├── Node: chatbot           ← model picks a tool
        │   └── LLM: gpt-4o-mini
        ├── Node: tools             ← ToolNode runs the tool
        │   └── Tool: get_weather
        └── Node: chatbot           ← model writes the final answer
            └── LLM: gpt-4o-mini
    ```

=== "TypeScript"

    ```text
    Trace                           ← what the user observes
    └── Agent: weatherGraph          ← one graph invoke(...) call
        ├── Node: chatbot           ← model picks a tool
        │   └── LLM: gpt-4o-mini
        ├── Node: tools             ← ToolNode runs the tool
        │   └── Tool: get_weather
        └── Node: chatbot           ← model writes the final answer
            └── LLM: gpt-4o-mini
    ```

<!-- -->

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

LangGraph 앱에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서

<!-- -->

=== "Python"

    `deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 LangGraph 실행 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```python title="test_langgraph_agent.py"
    import pytest
    from langchain.chat_models import init_chat_model
    from langgraph.graph import StateGraph, MessagesState, START, END
    from langgraph.prebuilt import ToolNode, tools_condition
    from deepeval import assert_test
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric

    def get_weather(city: str) -> str:
        """Return the weather in a city."""
        return f"It's always sunny in {city}!"

    llm = init_chat_model("openai:gpt-4o-mini").bind_tools([get_weather])

    def chatbot(state: MessagesState):
        return {"messages": [llm.invoke(state["messages"])]}

    graph = (
        StateGraph(MessagesState)
        .add_node(chatbot)
        .add_node("tools", ToolNode([get_weather]))
        .add_edge(START, "chatbot")
        .add_conditional_edges("chatbot", tools_condition)
        .add_edge("tools", "chatbot")
        .compile()
    )

    dataset = EvaluationDataset(goldens=[
        Golden(input="What is the weather in Paris?"),
        Golden(input="What is the weather in London?"),
    ])

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_langgraph_agent(golden: Golden):
        graph.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
        assert_test(golden=golden, metrics=[TaskCompletionMetric()])
    ```

    다음과 같이 실행하세요.

    ```bash
    deepeval test run test_langgraph_agent.py
    ```

=== "TypeScript"

    `toPass()` 매처를 사용하세요. 골든이 대상이고, `task`는 골든에 대해 판단할 추적을 만들어 냅니다. 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```typescript title="langgraph-agent.test.ts"
    import { it, expect } from "vitest";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { ask } from "./langgraph-agent";
    import "deepeval/vitest";

    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What is the weather in Paris?" }),
        new Golden({ input: "What is the weather in London?" }),
      ],
    });

    it.each(dataset.goldens as Golden[])(
      "answers the weather question",
      async (golden) => {
        await expect(golden).toPass([new TaskCompletionMetric()], {
          task: (g) => ask(g.input),
        });
      },
    );
    ```

    다음과 같이 실행하세요.

    ```bash
    npx deepeval test run langgraph-agent.test.ts
    ```

<!-- -->

### 스크립트에서

`EvaluationDataset` + `evals_iterator`를 사용하세요. 각 `Golden`은 LangGraph 실행 하나가 되며, 이터레이터에 전달한 지표는 그 결과로 나온 추적에 종단 간으로 점수를 매깁니다.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    dataset = EvaluationDataset(goldens=[
        Golden(input="What is the weather in Paris?"),
        Golden(input="What is the weather in London?"),
    ])

    for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
        graph.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What is the weather in Paris?" }),
        new Golden({ input: "What is the weather in London?" }),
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

궤적 평가는 순서가 있는 전체 추적, 즉 그래프의 라우팅 결정, 모델 호출, 도구 사용, 그 밖의 해당 스팬에 발생한 순서대로 점수를 매깁니다. 이는 최종 출력만 평가하거나 개별 구성 요소 스팬에 지표를 붙이는 것과 다릅니다. 사용자 지정 그래프 및 노드 스팬도 순서가 있는 궤적의 일부로 남으므로, 그래프 고유의 오케스트레이션이 평가 범위에 보존됩니다.

계측된 각 LangGraph 실행을 추적 범위에서 평가하려면 `evals_iterator`에 궤적 지표를 전달하세요.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.dataset import EvaluationDataset, Golden
    ...

    dataset = EvaluationDataset(goldens=[Golden(input="What is the weather in Paris?")])
    metrics = [TaskCompletionMetric(), StepEfficiencyMetric(), PlanAdherenceMetric()]

    for golden in dataset.evals_iterator(metrics=metrics):
        graph.invoke(
            {"messages": [{"role": "user", "content": golden.input}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
    import { TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric } from "deepeval/metrics";
    import { DeepEvalCallbackHandler } from "deepeval/integrations/langchain";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    ...

    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What is the weather in Paris?" })],
    });
    const metrics = [
      new TaskCompletionMetric(),
      new StepEfficiencyMetric(),
      new PlanAdherenceMetric(),
    ];

    for await (const golden of dataset.evalsIterator({ metrics })) {
      await graph.invoke(
        { messages: [{ role: "user", content: (golden as Golden).input }] },
        { callbacks: [new DeepEvalCallbackHandler({})] },
      );
    }
    ```

<!-- -->

지표 선택과 해석은 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 순서가 있는 실행 대신 한 단계에 점수를 매기려면 다음으로 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 지표를 전달하면 전체 LangGraph 실행을 평가합니다. 대신 구성 요소를 평가하려면 콜백이 여는 다음 스팬에 지표를 준비하세요.

### 에이전트 스팬

그래프 호출을 `next_agent_span`으로 감싸세요. 콜백은 준비된 지표를 `invoke(...)`가 여는 **루트 에이전트 스팬**에 적용합니다. 추적 전체가 아니라 그래프 실행 자체에 스팬 수준 점수를 매기고 싶을 때 유용합니다.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.metrics import TaskCompletionMetric
    from deepeval.tracing import next_agent_span
    ...

    for golden in dataset.evals_iterator():
        with next_agent_span(metrics=[TaskCompletionMetric()]):
            graph.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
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

LLM 헬퍼와 같은 일회성 의미가 적용됩니다. 루트 에이전트 스팬만 준비된 지표를 받습니다.

### LLM 호출

그래프 호출을 `next_llm_span`으로 감싸세요. 콜백은 준비된 지표를 그래프가 내보내는 **첫 번째 LLM 스팬**에 적용하며, 이후 반복 턴의 LLM 호출에는 아무것도 적용되지 않습니다.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.tracing import next_llm_span
    ...

    for golden in dataset.evals_iterator():
        with next_llm_span(metrics=[AnswerRelevancyMetric()]):
            graph.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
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
    `next_llm_span`은 그래프가 블록 안에서 내보내는 **첫 번째** LLM 스팬을 위한 지표를 준비합니다. `chatbot` 노드를 거치는 이후의 반복은 이를 받지 않습니다. 모든 LLM 호출에 점수를 매기려면 범위 전체 컨텍스트(`trace(...)`)를 사용하거나, `evals_iterator`의 추적 수준 지표로 실행을 종단 간 평가하세요.

결정론적 도구 호출에는 추적 가능성, 입력, 출력, 메타데이터를 위해 도구 스팬을 사용하세요. 도구 스팬에 지표를 직접 붙이지 마세요.

## 추적 및 스팬 데이터 사용자 지정하기

LangGraph는 LangChain 콜백을 통해 호출 단위로 계측하므로, 사용자 지정은 콜백 또는 스팬 준비 경계에서 이루어집니다.

- `name`, `tags`, `metadata`, `thread_id` 같은 추적 수준 기본값에는 `CallbackHandler` kwargs를 사용하세요.
- 콜백이 여는 다음 스팬에 구성 요소 수준 필드를 준비하려면 `next_agent_span` / `next_llm_span` / `next_retriever_span` / `next_tool_span`을 사용하세요.
- 결정론적 추적 가능성, 입력, 출력, 메타데이터에는 도구 스팬을 사용하세요.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    callback = CallbackHandler(
        name="weather-graph",
        tags=["langgraph", "weather"],
        metadata={"team": "support"},
    )

    graph.invoke(
        {"messages": [{"role": "user", "content": "What is the weather in Paris?"}]},
        config={"callbacks": [callback]},
    )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
    const handler = new DeepEvalCallbackHandler({
      name: "weather-graph",
      tags: ["langgraph", "weather"],
      metadata: { team: "support" },
    });

    await graph.invoke(
      { messages: [{ role: "user", content: "What is the weather in Paris?" }] },
      { callbacks: [handler] },
    );
    ```

<!-- -->

## 고급 패턴

위의 기본 요소인 콜백 핸들러와 `next_*_span`은 하나의 경계를 중심으로 조합됩니다. LangGraph는 그래프 실행 수명 주기를 담당하고, 여러분의 코드는 콜백이 여는 다음 스팬을 위한 구성 요소 구성을 어디에 준비할지 선택합니다.

### 전체 그래프 대신 노드 평가하기

지표를 준비하면 그래프 실행 중에 콜백이 여는 다음 일치하는 스팬에 적용됩니다. 전체 그래프 대신 하위 에이전트 노드나 모델 단계를 평가하고 싶을 때 사용하세요. 점수를 매기려는 스팬에 맞는 헬퍼를 선택하세요.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from deepeval.integrations.langchain import CallbackHandler
    from deepeval.metrics import TaskCompletionMetric
    from deepeval.tracing import next_agent_span
    ...

    def run_graph(prompt: str):
        with next_agent_span(metrics=[TaskCompletionMetric()]):
            return graph.invoke(
                {"messages": [{"role": "user", "content": prompt}]},
                config={"callbacks": [CallbackHandler()]},
            )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { nextAgentSpan } from "deepeval/tracing";
    ...

    export const runGraph = (prompt: string) =>
      nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () => ask(prompt));
    ```

<!-- -->

#### 추적 수준 지표는 필요 없음

추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 `TaskCompletionMetric`이 에이전트 스팬에 준비되어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 준비 블록 안에서 그래프를 실행하기만 하면 됩니다.

실행 방법은 다음과 같습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "CI/CD"

        ```python title="test_langgraph_agent.py"
        import pytest
        from deepeval import assert_test
        ...

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_component_metrics(golden: Golden):
            run_graph(golden.input)
            assert_test(golden=golden)
        ```

        ```bash
        deepeval test run test_langgraph_agent.py
        ```

    === "Scripts"

        ```python title="langgraph_agent.py"
        ...

        for golden in dataset.evals_iterator():
            run_graph(golden.input)
        ```

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "CI/CD"

        ```typescript title="langgraph-agent.test.ts"
        import { it, expect } from "vitest";
        import { Golden } from "deepeval/dataset";
        import "deepeval/vitest";
        ...

        it.each(dataset.goldens as Golden[])(
          "scores the graph run",
          async (golden) => {
            await expect(golden).toPass([], { task: (g) => runGraph(g.input) });
          },
        );
        ```

        ```bash
        npx deepeval test run langgraph-agent.test.ts
        ```

    === "Scripts"

        ```typescript title="langgraph-agent.ts"
        ...

        for await (const golden of dataset.evalsIterator()) {
          await runGraph((golden as Golden).input);
        }
        ```

    <!-- -->

### 관찰되는 함수로 LangGraph 실행 감싸기

LangGraph 호출이 더 큰 작업의 일부라면 바깥쪽 함수를 관찰하세요. 콜백이 그 안에서 실행되면 LangGraph 스팬이 관찰되는 스팬 아래에 중첩됩니다.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from deepeval.tracing import observe
    ...

    @observe(name="respond_to_user")
    def respond_to_user(prompt: str):
        return graph.invoke(
            {"messages": [{"role": "user", "content": prompt}]},
            config={"callbacks": [CallbackHandler()]},
        )
    ```

=== "TypeScript"

    ```typescript title="langgraph-agent.ts"
    import { observe } from "deepeval/tracing";
    ...

    const respondToUser = observe({
      name: "respondToUser",
      fn: (prompt: string) => ask(prompt),
    });
    ```

<!-- -->

## LangGraph 서버 배포 추적하기

[LangGraph 서버](https://langchain-ai.github.io/langgraph/cloud/)로 배포하면 **서버**가 그래프를 호출합니다. 따라서 대신 컴파일된 그래프에 핸들러를 붙이고 그것을 내보낼 수 있습니다. 그러면 서버가 실행하는 모든 실행에 콜백이 적용됩니다.

<!-- -->

=== "Python"

    ```python title="langgraph_agent.py"
    from langgraph.graph import StateGraph, MessagesState, START, END
    from langgraph.prebuilt import ToolNode, tools_condition
    from deepeval.integrations.langchain import CallbackHandler
    ...

    graph = (
        StateGraph(MessagesState)
        .add_node(chatbot)
        .add_node("tools", ToolNode([get_weather]))
        .add_edge(START, "chatbot")
        .add_conditional_edges("chatbot", tools_condition)
        .add_edge("tools", "chatbot")
        .compile()
        .with_config(callbacks=[CallbackHandler()])  # baked into every server run
    )
    ```

    `langgraph.json`이 내보낸 `graph`를 가리키게 하세요.

    ```json title="langgraph.json"
    {
      "dependencies": ["."],
      "graphs": { "agent": "./langgraph_agent.py:graph" },
      "env": ".env"
    }
    ```

    그런 다음 서버를 시작하세요. 서버가 그래프에 실행하는 모든 요청이 추적됩니다.

    ```bash
    pip install -U "langgraph-cli[inmem]"
    langgraph dev
    ```

=== "TypeScript"

    ```typescript title="src/agent.ts"
    import { StateGraph, MessagesAnnotation, START } from "@langchain/langgraph";
    import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
    import { DeepEvalCallbackHandler } from "deepeval/integrations/langchain";
    ...

    export const graph = new StateGraph(MessagesAnnotation)
      .addNode("chatbot", chatbot)
      .addNode("tools", new ToolNode([getWeather]))
      .addEdge(START, "chatbot")
      .addConditionalEdges("chatbot", toolsCondition)
      .addEdge("tools", "chatbot")
      .compile()
      // baked into every server run
      .withConfig({ callbacks: [new DeepEvalCallbackHandler({})] });
    ```

    `langgraph.json`이 내보낸 `graph`를 가리키게 하세요.

    ```json title="langgraph.json"
    {
      "node_version": "20",
      "dependencies": ["."],
      "graphs": { "agent": "./src/agent.ts:graph" },
      "env": ".env"
    }
    ```

    그런 다음 서버를 시작하세요. 서버가 그래프에 실행하는 모든 요청이 추적됩니다.

    ```bash
    npx @langchain/langgraph-cli dev
    ```

<!-- -->

!!! note "최신 에이전트 빌더"
    `create_agent`(지원 중단된 사전 빌드 ReAct 에이전트를 대체)로 에이전트를 만드는 경우에도 똑같이 적용됩니다. 내보내기 전에 반환된 그래프에 콜백을 붙이세요.

!!! caution "내장된 추적 속성은 요청 단위가 아니라 핸들러 단위입니다"
    핸들러는 한 번만 만들어지므로, 내장된 핸들러에 설정한 속성(`thread_id`, `tags` 등)은 서버가 처리하는 모든 요청에서 같습니다. 요청별 값이 필요하면 그래프에 내장하는 대신 호출마다 콜백을 붙이세요.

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

??? question "그래프 안의 하위 에이전트 노드를 평가할 수 있나요?"
    네. `graph.invoke(...)`를 `next_agent_span`으로 감싸면 콜백이 해당 하위 에이전트 노드가 내보내는 에이전트 스팬에 지표를 적용해 따로 점수를 매깁니다. 실행당 일회성이므로, 모든 반복 턴에 대해서는 반복을 직접 구동하거나 추적 수준 지표로 종단 간 점수를 매기세요.

??? question "LangGraph 지표가 회귀하면 CI를 실패시킬 수 있나요?"
    네. 매개변수화된 `pytest` 테스트 안에서 그래프 구성에 `CallbackHandler()`를 전달하고 `deepeval test run`에서 `assert_test(...)`로 단언하세요. (TypeScript: 그래프 구성에 `DeepEvalCallbackHandler`를 전달한 다음 `npx deepeval test run`에서 `expect(golden).toPass([...], { task: (g) => ask(g.input) })`로 단언하세요.)

??? question "LangGraph 서버 배포는 어떻게 추적하나요?"
    서버가 그래프를 호출하므로 콜백을 전달할 여러분 자신의 `invoke` 호출이 없습니다. `with_config(callbacks=[...])`로 컴파일된 그래프에 콜백을 붙이고 `langgraph.json`이 내보낸 그래프를 가리키게 하세요. 그러면 모든 서버 실행이 추적됩니다.

??? question "운영 환경에 배포된 LangGraph 앱을 계속 평가할 수 있나요?"
    네. 운영 환경에서도 콜백 핸들러를 계속 전달하고 `thread_id`로 실행을 묶으세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 실패한 그래프 추적을 드러내고, 실패 모드로 묶고, 새 평가를 위한 골든으로 바꿔 주며, 그 평가는 이후 모든 운영 추적에서 실행됩니다.
