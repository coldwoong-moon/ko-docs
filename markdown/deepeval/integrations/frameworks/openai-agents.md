<!-- 원문: https://deepeval.com/integrations/frameworks/openai-agents | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI Agents

`Native` `CicdEvals` `Traceability`

[OpenAI Agents](https://openai.github.io/openai-agents-python/)는 추론하고, 도구를 호출하고, 다른 에이전트로 핸드오프하는 에이전트를 만들기 위한 OpenAI의 SDK입니다.

`deepeval` 통합은 `TracingProcessor`로 agents SDK의 추적 파이프라인에 연결됩니다. 에이전트 코드를 다시 작성하지 않아도 모든 에이전트 실행, LLM 호출, 도구 호출이 살펴볼 수 있는 스팬이 됩니다.

<!-- -->

=== "Python"

    ```text
    openai_agents_app · deepeval

    $ deepeval test run test_openai_agents_app.py

    ● test_openai_agents_app

    └─ weather_agent  Task Completion  0.95  230ms
       ├─ gpt-4o · plan  G-Eval  0.43  78ms
       ├─ get_weather(city="Paris")  36ms
       └─ gpt-4o · respond  Faithfulness  0.94  82ms

    Trace score  0.77   ·   2/3 metrics passed
    ```

=== "TypeScript"

    ```text
    openai_agents_app · deepeval

    $ npx deepeval test run openai-agents.test.ts

    ● openai_agents_app

    └─ weatherAgent  Task Completion  0.95  230ms
       ├─ gpt-4o · plan  G-Eval  0.43  78ms
       ├─ getWeather(city="Paris")  36ms
       └─ gpt-4o · respond  Faithfulness  0.94  82ms

    Trace score  0.77   ·   2/3 metrics passed
    ```

<!-- -->

`deepeval`의 OpenAI Agents 통합을 사용하면 다음을 할 수 있습니다.

- **모든 에이전트 실행 추적** - 각 `Runner.run(...)`이 추적을 만들고, 각 LLM, 도구, 하위 에이전트 호출이 구성 요소 스팬이 됩니다.
- **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가** - 해당하는 모든 에이전트, LLM, 도구, 핸드오프 스팬에 걸친 순서에 점수를 매깁니다.
- 어떤 `deepeval` 지표로든 **추적이나 개별 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 에이전트, 다른 실행 위치.
- 에이전트/도구 구성(Python)이나 `next_*_span` 준비(둘 다)로 **추적 및 스팬 데이터 사용자 지정**.

<!-- -->

=== "TypeScript"

    ## 버전 호환성

    !!! warning "호환성 근거"
        과거 버전 대응 관계는 제공되지 않습니다. 아래 조합은 CI에서 테스트한 정확한 버전입니다.

    | OpenAI Agents 버전 | 호환되는 `deepeval` 버전 |
    | --- | --- |
    | `@openai/agents==0.5.4` | `0.9.11` |

<!-- -->

## 시작하기

### 설치

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval openai-agents openinference-instrumentation-openai-agents
    ```

    이 통합은 agents SDK의 추적 파이프라인에 `DeepEvalTracingProcessor`를 등록한 다음, `deepeval` 지표를 직접 받는 `Agent`와 `function_tool` 심을 제공합니다.

=== "TypeScript"

    ```bash
    npm install deepeval @openai/agents
    ```

    agents SDK의 `addTraceProcessor`로 `DeepEvalTracingProcessor`를 한 번 등록하세요. TypeScript는 SDK 자체의 `Agent`와 `tool`을 사용합니다. 지표는 Agent kwargs가 아니라 `evalsIterator` / `toPass`와 `next*Span` 준비로 붙입니다.

<!-- -->

### 계측하고 평가하기

시작할 때 프로세서를 한 번 등록한 다음 골든을 에이전트에 실행하세요.

<!-- -->

=== "Python"

    ```python title="openai_agents_app.py"
    from agents import Runner, add_trace_processor
    from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric

    add_trace_processor(DeepEvalTracingProcessor())

    @function_tool
    def get_weather(city: str) -> str:
        """Return the weather in a city."""
        return f"It's always sunny in {city}!"

    agent = Agent(
        name="weather_agent",
        instructions="Answer weather questions concisely.",
        tools=[get_weather],
        agent_metrics=[TaskCompletionMetric()],
    )

    # Goldens are the inputs you want to evaluate.
    dataset = EvaluationDataset(goldens=[Golden(input="What's the weather in Paris?")])

    for golden in dataset.evals_iterator():
        Runner.run_sync(agent, golden.input)
    ```

=== "TypeScript"

    ```typescript title="openai-agents-app.ts"
    import { Agent, tool, run, addTraceProcessor } from "@openai/agents";
    import { z } from "zod";

    import { DeepEvalTracingProcessor } from "deepeval/integrations/openai-agents";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";

    addTraceProcessor(new DeepEvalTracingProcessor());

    const getWeather = tool({
      name: "getWeather",
      description: "Return the weather in a city.",
      parameters: z.object({ city: z.string() }),
      execute: async ({ city }) => `It's always sunny in ${city}!`,
    });

    const agent = new Agent({
      name: "weatherAgent",
      instructions: "Answer weather questions concisely.",
      model: "gpt-4o-mini",
      tools: [getWeather],
    });

    const ask = (question: string) => run(agent, question);

    // Goldens are the inputs you want to evaluate.
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What's the weather in Paris?" })],
    });

    // The `TaskCompletionMetric` is passed into the `evalsIterator`.
    for await (const golden of dataset.evalsIterator({
      metrics: [new TaskCompletionMetric()],
    })) {
      await ask((golden as Golden).input);
    }
    ```

<!-- -->

완료되었습니다 ✅. `deepeval`로 OpenAI Agents에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

각 `Runner.run(...)` 호출은 사용자가 관찰하는 종단 간 단위인 **추적**을 만듭니다. 그 추적 안에는 에이전트가 수행한 모든 단계의 **구성 요소 스팬**이 있습니다.

- **에이전트 스팬** - 다른 에이전트로의 핸드오프를 포함해 `Agent` 호출마다 하나.
- **LLM 스팬** - 모델 호출(Responses API 및 Chat Completions).
- **도구 스팬** - 함수 도구, MCP 도구, 그 밖의 agents SDK 도구 호출.

<!-- -->

=== "Python"

    ```text
    Trace                          ← what the user observes
    └── Agent: weather_agent       ← one Runner.run(...) call
        ├── LLM: gpt-4o            ← component span: model plans
        ├── Tool: get_weather      ← component span: tool input + output
        └── LLM: gpt-4o            ← component span: final answer
    ```

=== "TypeScript"

    ```text
    Trace                          ← what the user observes
    └── Agent: weatherAgent        ← one run(...) call
        ├── LLM: gpt-4o            ← component span: model plans
        ├── Tool: getWeather       ← component span: tool input + output
        └── LLM: gpt-4o            ← component span: final answer
    ```

<!-- -->

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다.

## 평가 실행하기

OpenAI Agents 앱에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서

<!-- -->

=== "Python"

    `deepeval` pytest 통합을 사용하세요. 매개변수화된 테스트 호출 하나가 에이전트 실행 하나가 되며, 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```python title="test_openai_agents_app.py"
    import pytest
    from agents import Runner, add_trace_processor
    from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.metrics import TaskCompletionMetric
    from deepeval import assert_test

    add_trace_processor(DeepEvalTracingProcessor())

    @function_tool
    def get_weather(city: str) -> str:
        """Return the weather in a city."""
        return f"It's always sunny in {city}!"

    agent = Agent(
        name="weather_agent",
        instructions="Answer weather questions concisely.",
        tools=[get_weather],
    )

    dataset = EvaluationDataset(goldens=[
        Golden(input="What's the weather in Paris?"),
        Golden(input="What's the weather in London?"),
    ])

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_openai_agents_app(golden: Golden):
        Runner.run_sync(agent, golden.input)
        assert_test(golden=golden, metrics=[TaskCompletionMetric()])
    ```

    다음과 같이 실행하세요.

    ```bash
    deepeval test run test_openai_agents_app.py
    ```

=== "TypeScript"

    `toPass()` 매처를 사용하세요. 골든이 대상이고, `task`는 골든에 대해 판단할 추적을 만들어 냅니다. 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

    ```typescript title="openai-agents.test.ts"
    import { it, expect } from "vitest";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { ask } from "./openai-agents-app";
    import "deepeval/vitest";

    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What's the weather in Paris?" }),
        new Golden({ input: "What's the weather in London?" }),
      ],
    });

    it.each(dataset.goldens as Golden[])(
      "completes the weather task",
      async (golden) => {
        await expect(golden).toPass([new TaskCompletionMetric()], {
          task: (g) => ask(g.input),
        });
      },
    );
    ```

    다음과 같이 실행하세요.

    ```bash
    npx deepeval test run openai-agents.test.ts
    ```

<!-- -->

### 스크립트에서

`EvaluationDataset` + `evals_iterator`를 사용하세요. 각 `Golden`은 에이전트 실행 하나가 되며, 지표는 그 결과로 나온 추적에 점수를 매깁니다.

<!-- -->

=== "Python"

    ```python title="openai_agents_app.py"
    import asyncio

    from deepeval.dataset import EvaluationDataset, Golden
    from deepeval.evaluate.configs import AsyncConfig
    from deepeval.metrics import TaskCompletionMetric
    ...

    dataset = EvaluationDataset(goldens=[
        Golden(input="What's the weather in Paris?"),
        Golden(input="What's the weather in London?"),
    ])

    for golden in dataset.evals_iterator(
        async_config=AsyncConfig(run_async=True),
        metrics=[TaskCompletionMetric()],
    ):
        task = asyncio.create_task(Runner.run(agent, golden.input))
        dataset.evaluate(task)
    ```

    동기(`Runner.run_sync`) 및 비동기(`Runner.run`) 실행이 모두 작동합니다. 코드에 맞는 것을 선택하세요.

=== "TypeScript"

    ```typescript title="openai-agents-app.ts"
    const dataset = new EvaluationDataset({
      goldens: [
        new Golden({ input: "What's the weather in Paris?" }),
        new Golden({ input: "What's the weather in London?" }),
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

궤적 평가는 순서가 있는 전체 추적, 즉 에이전트의 결정, 모델 호출, 도구 사용, 핸드오프, 그 밖의 해당 스팬에 발생한 순서대로 점수를 매깁니다. 이는 최종 출력만 평가하거나 개별 구성 요소 스팬에 지표를 붙이는 것과 다릅니다.

계측된 각 OpenAI Agents 실행을 추적 범위에서 평가하려면 `evals_iterator`에 궤적 지표를 전달하세요.

<!-- -->

=== "Python"

    ```python title="openai_agents_app.py"
    from deepeval.metrics import TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric
    from deepeval.openai_agents import DeepEvalTracingProcessor
    from deepeval.dataset import EvaluationDataset, Golden
    from agents import Runner, add_trace_processor
    ...

    add_trace_processor(DeepEvalTracingProcessor())
    dataset = EvaluationDataset(goldens=[Golden(input="What's the weather in Paris?")])
    metrics = [TaskCompletionMetric(), StepEfficiencyMetric(), PlanAdherenceMetric()]

    for golden in dataset.evals_iterator(metrics=metrics):
        Runner.run_sync(agent, golden.input)
    ```

=== "TypeScript"

    ```typescript title="openai-agents-app.ts"
    import { TaskCompletionMetric, StepEfficiencyMetric, PlanAdherenceMetric } from "deepeval/metrics";
    import { DeepEvalTracingProcessor } from "deepeval/integrations/openai-agents";
    import { EvaluationDataset, Golden } from "deepeval/dataset";
    import { addTraceProcessor, run } from "@openai/agents";
    ...

    addTraceProcessor(new DeepEvalTracingProcessor());
    const dataset = new EvaluationDataset({
      goldens: [new Golden({ input: "What's the weather in Paris?" })],
    });
    const metrics = [
      new TaskCompletionMetric(),
      new StepEfficiencyMetric(),
      new PlanAdherenceMetric(),
    ];

    for await (const golden of dataset.evalsIterator({ metrics })) {
      await run(agent, (golden as Golden).input);
    }
    ```

<!-- -->

지표 선택과 해석은 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 순서가 있는 실행 대신 한 단계에 점수를 매기려면 다음으로 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evals_iterator`에 지표를 전달하면 **추적**을 평가합니다. 특정 에이전트, LLM 호출, 도구 같은 **구성 요소**를 평가하려면 그 구성 요소가 만들어지는 곳에 지표를 붙이세요.

### 에이전트 스팬

<!-- -->

=== "Python"

    `deepeval.openai_agents.Agent`에 `agent_metrics=[...]`를 사용하세요. 핸드오프를 통해 하위 에이전트로 호출될 때를 포함해 모든 실행에서 해당 에이전트의 스팬에 지표가 적용됩니다.

    ```python title="openai_agents_app.py"
    from deepeval.metrics import TaskCompletionMetric
    from deepeval.openai_agents import Agent
    ...

    agent = Agent(
        name="weather_agent",
        instructions="Answer weather questions concisely.",
        tools=[get_weather],
        agent_metrics=[TaskCompletionMetric()],
    )
    ```

=== "TypeScript"

    호출을 `nextAgentSpan(...)`으로 감싸세요. 프로세서는 준비된 지표를 콜백 안에서 여는 **첫 번째 에이전트 스팬**에 적용합니다. 에이전트(또는 핸드오프 대상)에 따로 점수를 매길 때 유용합니다.

    ```typescript title="openai-agents-app.ts"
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

<!-- -->

=== "Python"

    `Agent`에 `llm_metrics=[...]`를 사용하세요. 해당 에이전트의 모델 호출로 만들어진 LLM 스팬에 지표가 적용됩니다. 모델의 추론 단계에 따로 점수를 매기고 싶을 때 유용합니다.

    ```python title="openai_agents_app.py"
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.openai_agents import Agent
    ...

    agent = Agent(
        name="weather_agent",
        instructions="Answer weather questions concisely.",
        tools=[get_weather],
        llm_metrics=[AnswerRelevancyMetric()],
    )
    ```

=== "TypeScript"

    호출을 `nextLlmSpan(...)`으로 감싸세요. 프로세서는 준비된 지표를 콜백 안에서 여는 **첫 번째 LLM 스팬**에 적용하며, 같은 실행의 이후 모델 호출에는 아무것도 적용되지 않습니다.

    ```typescript title="openai-agents-app.ts"
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { nextLlmSpan } from "deepeval/tracing";
    ...

    for await (const golden of dataset.evalsIterator()) {
      await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
        ask((golden as Golden).input),
      );
    }
    ```

    !!! caution "실행당 일회성"
        `nextLlmSpan`은 프로세서가 콜백 안에서 여는 **첫 번째** LLM 스팬을 위한 구성을 준비합니다. 같은 `run(...)`의 이후 모델 호출(도구 선택 턴 다음의 최종 답 턴)은 이를 받지 않습니다. 모든 모델 호출에 점수를 매기려면 대신 `setTracingContext(...)`를 사용하거나, `evalsIterator({ metrics: [...] })`의 추적 수준 지표로 실행을 종단 간 평가하세요.

<!-- -->

### 도구 호출

<!-- -->

=== "Python"

    특정 도구의 동작을 평가하려면 `function_tool`에 `metrics=[...]`를 전달하세요. 비결정론적인 내용을 반환하는 도구(예: 검색, 요약 도구)에 유용합니다.

    ```python title="openai_agents_app.py"
    from deepeval.openai_agents import function_tool
    from deepeval.test_case import LLMTestCaseParams
    from deepeval.metrics import GEval

    @function_tool(metrics=[GEval(
        name="Helpful Weather Lookup",
        criteria="The output must be a clear weather summary for the requested city.",
        evaluation_params=[LLMTestCaseParams.INPUT, LLMTestCaseParams.ACTUAL_OUTPUT],
    )])
    def get_weather(city: str) -> str:
        """Return the weather in a city."""
        return f"It's always sunny in {city}!"
    ```

    결정론적 도구 호출에는 도구 스팬에 지표를 붙이는 대신 `update_current_span(...)`으로 메타데이터, 입력, 출력을 추가하는 것이 좋습니다.

=== "TypeScript"

    도구의 `execute` 본문 안에서는 여러분의 코드가 **곧** 도구 스팬이므로 `updateCurrentSpan(...)`으로 접근하세요.

    ```typescript title="openai-agents-app.ts"
    import { updateCurrentSpan } from "deepeval/tracing";
    import { tool } from "@openai/agents";
    import { z } from "zod";
    ...

    const getWeather = tool({
      name: "getWeather",
      description: "Return the weather in a city.",
      parameters: z.object({ city: z.string() }),
      execute: async ({ city }) => {
        updateCurrentSpan({
          metadata: { source: "staticTable" },
        });
        return `It's always sunny in ${city}!`;
      },
    });
    ```

    `nextToolSpan(...)`은 `nextLlmSpan`과 같은 일회성 의미로 도구 바깥에서 같은 필드를 준비합니다. 지표가 아니라 추적 가능성과 메타데이터만 필요한 결정론적 도구에 권장합니다.

<!-- -->

## 추적 및 스팬 데이터 사용자 지정하기

이 통합은 입력, 출력, 모델 이름, 도구 호출을 자동으로 캡처합니다. 동적인 것에 알맞은 API는 코드가 실행되는 위치에 따라 다릅니다.

<!-- -->

=== "Python"

    - 추적 수준 필드(`name`, `tags`, `metadata`, `thread_id`)에는 `with trace(...)`를 사용하세요.
    - 구성 요소 수준 기본값에는 `Agent`/`function_tool` kwargs(`agent_metrics`, `llm_metrics`, `metrics=`)를 사용하세요.
    - 프레임워크가 볼 수 없는 필드를 변경하려면 도구 본문 안에서 `update_current_trace(...)`와 `update_current_span(...)`을 사용하세요.

    ```python title="openai_agents_app.py"
    from deepeval.tracing import update_current_trace, update_current_span
    from deepeval.openai_agents import function_tool

    @function_tool
    def get_weather(city: str) -> str:
        """Return the weather in a city."""
        update_current_trace(metadata={"city": city})
        update_current_span(metadata={"source": "static-table"})
        return f"It's always sunny in {city}!"
    ```

=== "TypeScript"

    - 추적 수준 필드(`name`, `tags`, `metadata`, `threadId`)와 범위 전체의 스팬 기본값에는 `setTracingContext(...)`를 사용하세요.
    - 프로세서가 여는 다음 스팬에 구성 요소 수준 필드를 준비하려면 `nextAgentSpan(...)` / `nextLlmSpan(...)` / `nextToolSpan(...)`을 사용하세요.
    - 프레임워크가 볼 수 없는 필드를 변경하려면 도구 본문 안에서 `updateCurrentSpan(...)` / `updateCurrentTrace(...)`를 사용하세요.

    ```typescript title="openai-agents-app.ts"
    import { setTracingContext, updateCurrentSpan } from "deepeval/tracing";
    ...

    await setTracingContext(
      {
        name: "weather-ask",
        tags: ["openai-agents", "weather"],
        threadId: "thread-123",
      },
      () => ask("What's the weather in Paris?"),
    );
    ```

<!-- -->

## 고급 패턴

위의 기본 요소는 하나의 경계를 중심으로 조합됩니다. agents SDK는 실행 수명 주기를 담당하고, 여러분의 코드는 적절한 곳에 지표를 붙입니다.

### 핸드오프를 통한 하위 에이전트 평가하기

부모 에이전트가 하위 에이전트로 핸드오프하면, 하위 에이전트의 스팬은 부모 스팬의 자식으로 실행됩니다.

<!-- -->

=== "Python"

    하위 에이전트에 `agent_metrics`를 붙이면 그 핸드오프 단계에 따로 점수를 매깁니다.

    ```python title="openai_agents_app.py"
    from deepeval.metrics import TaskCompletionMetric, AnswerRelevancyMetric
    from deepeval.openai_agents import Agent
    ...

    triage_agent = Agent(
        name="triage",
        instructions="Route the question to the right specialist.",
        handoffs=[
            Agent(
                name="weather_specialist",
                instructions="Answer weather questions.",
                tools=[get_weather],
                agent_metrics=[TaskCompletionMetric()],
            ),
        ],
        agent_metrics=[AnswerRelevancyMetric()],
    )
    ```

    #### 추적 수준 지표는 필요 없음

    추적 수준 지표는 종단 간 지표이며 추적 전체에 점수를 매깁니다. 여기에서는 지표가 분류 에이전트와 전문 에이전트에 이미 붙어 있으므로 반드시 필요하지는 않으며, CI/CD와 스크립트는 에이전트를 실행하기만 하면 됩니다.

    실행 방법은 다음과 같습니다.

    <!-- -->

    === "CI/CD"

        ```python title="test_openai_agents_app.py"
        import pytest
        from agents import Runner
        from deepeval import assert_test
        ...

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_triage_agent(golden: Golden):
            Runner.run_sync(triage_agent, golden.input)
            assert_test(golden=golden)
        ```

        ```bash
        deepeval test run test_openai_agents_app.py
        ```

    === "Scripts"

        ```python title="openai_agents_app.py"
        import asyncio
        ...

        for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=True)):
            task = asyncio.create_task(Runner.run(triage_agent, golden.input))
            dataset.evaluate(task)
        ```

    <!-- -->

=== "TypeScript"

    SDK의 `Agent`로 핸드오프를 만든 다음, 첫 번째 에이전트 스팬에 지표를 준비하세요(또는 `agentSpanContext`가 있는 `setTracingContext`로 실행의 모든 에이전트 스팬에 점수를 매기세요).

    ```typescript title="openai-agents-app.ts"
    import { Agent } from "@openai/agents";
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { nextAgentSpan } from "deepeval/tracing";
    ...

    const weatherSpecialist = new Agent({
      name: "weatherSpecialist",
      instructions: "Answer weather questions.",
      model: "gpt-4o-mini",
      tools: [getWeather],
    });

    const triageAgent = new Agent({
      name: "triage",
      instructions: "Route the question to the right specialist.",
      model: "gpt-4o-mini",
      handoffs: [weatherSpecialist],
    });

    for await (const golden of dataset.evalsIterator()) {
      await nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () =>
        run(triageAgent, (golden as Golden).input),
      );
    }
    ```

    핸드오프 트리의 **모든** 에이전트 스팬(분류 + 전문)에 점수를 매기려면 범위 전체 컨텍스트를 사용하세요.

    ```typescript title="openai-agents-app.ts"
    import { TaskCompletionMetric } from "deepeval/metrics";
    import { setTracingContext } from "deepeval/tracing";
    ...

    await setTracingContext(
      {
        agentSpanContext: {
          metrics: [new TaskCompletionMetric()],
        },
      },
      () => run(triageAgent, "What's the weather in Paris?"),
    );
    ```

<!-- -->

### 에이전트 실행을 observe로 감싸기

에이전트 실행이 더 큰 작업의 일부라면 바깥쪽 함수를 `@observe`로 감싸세요. 현재 추적이 이미 있으면 OpenAI Agents 스팬이 관찰되는 스팬 아래에 중첩됩니다.

<!-- -->

=== "Python"

    ```python title="openai_agents_app.py"
    from agents import Runner
    from deepeval.tracing import observe
    ...

    @observe(name="respond_to_user")
    async def respond_to_user(prompt: str) -> str:
        result = await Runner.run(agent, prompt)
        return result.final_output.strip()
    ```

=== "TypeScript"

    ```typescript title="openai-agents-app.ts"
    import { run } from "@openai/agents";
    import { observe } from "deepeval/tracing";
    ...

    const respondToUser = observe({
      name: "respondToUser",
      fn: async (prompt: string) => {
        const result = await run(agent, prompt);
        return String(result.finalOutput).trim();
      },
    });
    ```

<!-- -->

## API 참고 문서

<!-- -->

=== "Python"

    `deepeval.openai_agents.Agent(...)`는 SDK의 표준 `Agent` kwargs와 함께 다음과 같은 deepeval 전용 kwargs를 받습니다.

    | Kwarg | 타입 | 설명 |
    | --- | --- | --- |
    | `agent_metrics` | `list` | 모든 실행에서 이 에이전트의 스팬에 적용하는 지표. |
    | `llm_metrics` | `list` | 이 에이전트의 모델 호출로 만들어진 LLM 스팬에 적용하는 지표. |

    `function_tool(..., metrics=[...])`는 SDK의 표준 kwargs와 함께 `metrics`를 받으며, 모든 호출에서 해당 도구의 스팬에 적용합니다.

    `add_trace_processor(DeepEvalTracingProcessor())`로 등록하세요.

=== "TypeScript"

    `new DeepEvalTracingProcessor()`에는 생성자 옵션이 없습니다. 한 번만 등록하세요.

    ```typescript
    import { addTraceProcessor } from "@openai/agents";
    import { DeepEvalTracingProcessor } from "deepeval/integrations/openai-agents";

    addTraceProcessor(new DeepEvalTracingProcessor());
    ```

    `@openai/agents`(`Agent`, `tool`, `run`)로 에이전트를 만드세요. 지표는 다음으로 붙입니다.

    | 헬퍼 | 대상 |
    | --- | --- |
    | `evalsIterator({ metrics })` / `toPass([...])` | 추적 수준 |
    | `nextAgentSpan(...)` | 콜백의 첫 번째 에이전트 스팬 |
    | `nextLlmSpan(...)` | 콜백의 첫 번째 LLM 스팬 |
    | `nextToolSpan(...)` | 콜백의 첫 번째 도구 스팬 |
    | `setTracingContext({ agentSpanContext / llmSpanContext })` | 범위 안의 일치하는 모든 스팬 |
    | `updateCurrentSpan(...)` | 현재 스팬(도구 본문 안에서 사용) |

<!-- -->

런타임 헬퍼(`update_current_trace`, `update_current_span`)와 테스트 인터페이스(`@observe`, `assert_test`, `trace(...)`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "핸드오프로 도달한 하위 에이전트를 평가할 수 있나요?"
    네. 하위 에이전트의 `deepeval.openai_agents.Agent`에 `agent_metrics=[...]`를 붙이세요. 부모 에이전트가 핸드오프할 때를 포함해, 그 에이전트가 호출될 때마다 해당 스팬에 지표가 실행됩니다. (TypeScript: `nextAgentSpan({ metrics: [...] }, () => run(...))`으로 지표를 준비하거나, `agentSpanContext`가 있는 `setTracingContext`를 사용해 핸드오프 트리의 모든 에이전트 스팬에 점수를 매기세요.)

??? question "이 에이전트 평가를 CI/CD 게이트로 만들 수 있나요?"
    네. `DeepEvalTracingProcessor`를 한 번 등록한 다음, 매개변수화된 `pytest` 테스트에서 `Runner.run(...)`을 실행하고 `deepeval test run`에서 `assert_test(...)`로 단언하세요. (TypeScript: `expect(golden).toPass([...], { task: (g) => ask(g.input) })`를 사용하고 `npx deepeval test run`을 실행하세요.)

??? question "운영 환경에서 OpenAI Agents 앱을 모니터링할 수 있나요?"
    네. `DeepEvalTracingProcessor`를 등록한 상태로 유지하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 핸드오프를 포함한 실패한 에이전트 실행을 누군가 평가를 작성하기도 전에 드러냅니다. 이를 실패 모드로 묶고 알맞은 주석자에게 전달해 다음 평가의 골든이 되게 합니다.
