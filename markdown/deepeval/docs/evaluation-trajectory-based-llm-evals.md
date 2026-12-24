<!-- 원문: https://deepeval.com/docs/evaluation-trajectory-based-llm-evals | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 궤적 기반 평가

궤적 기반 평가는 AI 에이전트가 작업을 완료하기 위해 취하는 **결정과 행동의 전체 사슬**을 평가합니다. 품질이 최종 답변뿐 아니라 그것을 만들어 낸 계획, 도구 호출, 핸드오프, 중간 단계에도 달려 있는 에이전트와 장기 작업 에이전트를 위해 설계되었습니다.

## 궤적 기반 평가란 무엇인가요?

에이전트 궤적은 작업을 받은 때부터 결과를 만들어 낼 때까지의 순서가 있는 단계 시퀀스입니다. 궤적에는 계획, LLM 생성, 도구 호출, 재시도, 하위 에이전트 핸드오프, 기타 중간 작업이 포함될 수 있습니다.

<!-- -->

=== "Python"

    ```text
    travel_agent · trajectory eval

    $ python evaluate_agent.py

    ● Plan a three-day trip to Paris  Task Completion  0.96

    └─ travel_agent  6.4s
       ├─ create_plan  820ms
       ├─ research_agent  2.8s
       │  ├─ flight_agent  1.4s
       │  │  └─ search_flights(destination='Paris')  1.1s
       │  └─ stay_agent  1.3s
       │     └─ find_hotels(city='Paris')  940ms
       ├─ itinerary_agent  1.5s
       │  ├─ search_attractions(city='Paris')  610ms
       │  └─ build_itinerary  890ms
       └─ final_response  1.3s

    Trajectory score  0.96  ·  entire trace evaluated
    ```

=== "TypeScript"

    ```text
    travelAgent · trajectory eval

    $ npx tsx evaluate-agent.ts

    ● Plan a three-day trip to Paris  Task Completion  0.96

    └─ travelAgent  6.4s
       ├─ createPlan  820ms
       ├─ researchAgent  2.8s
       │  ├─ flightAgent  1.4s
       │  │  └─ searchFlights(destination='Paris')  1.1s
       │  └─ stayAgent  1.3s
       │     └─ findHotels(city='Paris')  940ms
       ├─ itineraryAgent  1.5s
       │  ├─ searchAttractions(city='Paris')  610ms
       │  └─ buildItinerary  890ms
       └─ finalResponse  1.3s

    Trajectory score  0.96  ·  entire trace evaluated
    ```

<!-- -->

궤적 기반 평가는 이 시퀀스 전체에 점수를 매깁니다. 실행 중에 만들어진 전체 추적을 분석해, 에이전트가 작업을 완료했는지, 계획을 따랐는지, 불필요한 단계를 피했는지 판단할 수 있습니다.

따라서 궤적 기반 평가는 다음에 특히 유용합니다.

- 응답하기 전에 여러 결정을 내리는, **도구를 사용하는 에이전트**.
- 여러 단계에 걸쳐 계획하고, 행동하고, 관찰하고, 수정하는 **장기 작업 에이전트**.
- 에이전트 간에 작업을 위임하는 **멀티 에이전트 시스템**.
- 두 실행이 매우 다른 경로로 같은 최종 답변을 만들어 낼 수 있는 **에이전트 워크플로**.

## 궤적 기반 평가와 다른 평가 비교

차이는 지표가 볼 수 있는 범위입니다.

- **[종단 간 평가](evaluation-end-to-end-llm-evals.md)** 는 애플리케이션을 블랙박스로 취급하고 관찰 가능한 입력과 출력을 평가합니다.
- **궤적 기반 평가**는 에이전트 내부를 들여다보지만, 순서가 있는 전체 단계의 사슬을 하나의 단위로 평가합니다.
- **[구성 요소 수준 평가](evaluation-component-level-llm-evals.md)** 는 단일 검색기, LLM, 도구, 하위 에이전트 호출 같은 내부 스팬 하나를 평가합니다.

경로 자체가 품질에 영향을 줄 때 궤적 기반 평가를 사용하세요. 하나의 평가 전략에서 세 방식을 모두 결합할 수 있습니다. 최종 결과는 종단 간으로, 그리고 전체 에이전트 궤적과 선택한 중요 구성 요소에도 점수를 매기세요.

## 궤적 기반 평가의 동작 방식

각 평가 작업은 에이전트의 전체 실행 트리를 담은 추적 하나를 만들어 냅니다. 계획, LLM 호출, 도구 호출, 하위 에이전트 핸드오프 같은 추적의 순서가 있는 스팬이 지표가 평가하는 궤적을 이룹니다.

1. `evals_iterator()`가 에이전트의 작업이 담긴
   골든을 내어 줍니다.
2. 계측된 에이전트가 작업을 실행하고 내부 단계의 추적을 내보냅니다.
3. `deepeval`이 완료된 추적을 그 골든과 연결합니다.
4. 궤적 지표가 전체 추적을 분석하고 점수와 이유를 반환합니다.
5. 궤적과 지표 결과가 테스트 실행에 함께 저장됩니다.

```mermaid
sequenceDiagram
    participant Iterator as Evals iterator
    participant Agent as Traced agent
    participant Metrics as Trajectory metrics

    Iterator-->>Agent: Yield task from golden
    Agent-->>Iterator: Complete trace with ordered spans
    Iterator->>Metrics: Evaluate full trajectory
    Metrics-->>Iterator: Scores and reasons
```

구성 요소 수준 평가와 달리 지표는 스팬 하나에 연결되지 않습니다. 단계 간의 관계와 에이전트의 전반적인 실행을 심사할 수 있도록 전체 추적을 받습니다.

## 에이전트 궤적 평가하기

지표가 에이전트의 내부 실행 단계에 접근해야 하므로 궤적 기반 평가에는 [추적](evaluation-llm-tracing.md)이 필요합니다. `evals_iterator()` 메서드는 데이터셋의 각 골든을 포착한 추적과 연결하고 그 궤적을 평가합니다.

### 데이터셋 만들기

에이전트를 위한 대표적인 작업이 담긴 [`EvaluationDataset`](evaluation-datasets.md)을 만듭니다. 각 [`Golden`](evaluation-datasets.md#what-are-goldens)은 에이전트 궤적 하나의 입력을 제공합니다.

<!-- -->

=== "In Code"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import Golden, EvaluationDataset

        goldens = [
            Golden(input="What is your name?"),
            Golden(input="Choose a number between 1 and 100"),
            # ...
        ]

        dataset = EvaluationDataset(goldens=goldens)
        ```

    === "TypeScript"

        ```typescript

        const goldens = [
          new Golden({ input: "What is your name?" }),
          new Golden({ input: "Choose a number between 1 and 100" }),
          // ...
        ];

        const dataset = new EvaluationDataset({ goldens });
        ```

    <!-- -->

    데이터셋은 이 실행 동안에만 존재하며 푸시하거나 저장하지 않습니다. 빠른 시작과 일회성 평가에 알맞습니다.

=== "Pull from Confident AI"

    코드 한 줄로 Confident AI에서 데이터셋을 가져올 수 있습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.pull(alias="My Evals Dataset")
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.pull({ alias: "My Evals Dataset" });
        ```

    <!-- -->

    Confident AI에서는 실패한 운영 추적이 엔지니어, QA, 도메인 전문가, PM 같은 적절한 주석자에게 전달되고, 여기에서 가져오는 데이터셋의 골든이 됩니다. 자세한 내용은 [Confident AI 데이터셋 문서](https://www.confident-ai.com/docs/llm-evaluation/dataset-management/create-goldens)를 참고하세요.

=== "Load from CSV"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_csv_file(
            file_path="example.csv",
            input_col_name="query",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromCSV({
          filePath: "example.csv",
          keys: { input: "query" },
        });
        ```

        열 이름은 기본적으로 `deepeval` 자체의 이름을 사용하므로, `keys`에는 다른 것만 지정하면 됩니다.

    <!-- -->

    `context`와 `tools_called` 열을 불러오거나 모든 열의 이름을 바꾸는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

=== "Load from JSON"

    <!-- -->

    === "Python"

        ```python
        from deepeval.dataset import EvaluationDataset

        dataset = EvaluationDataset()
        dataset.add_goldens_from_json_file(
            file_path="example.json",
            input_key_name="query",
        )
        ```

    === "TypeScript"

        ```typescript

        const dataset = new EvaluationDataset();
        await dataset.addGoldensFromJSON({
          filePath: "example.json",
          keys: { input: "query" },
        });
        ```

    <!-- -->

    `context`와 `tools_called` 키를 불러오거나 `.jsonl` 파일에서 골든을 한 줄씩 읽는 등 고급 옵션은 [데이터셋 불러오기](evaluation-datasets.md#load-dataset)를 참고하세요.

<!-- -->

!!! note "Note"
    `EvaluationDataset`은 단일 턴 골든이나 멀티턴 골든 중 하나만 담으며, 둘을 함께 담지 않습니다. 둘을 섞은 파일은 오류를 일으킵니다.

### 에이전트 계측하기

`deepeval`의 기본 추적이나 사용하는 프레임워크의 통합으로 에이전트를 계측하세요. 스팬으로 포착된 모든 결정, 도구 호출, 중첩 작업은 지표가 볼 수 있는 궤적의 일부가 됩니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Manual Instrumentation"

        최상위 함수를 `@observe`로 감싸고 `update_current_trace(...)`를 호출해 추적 수준의 테스트 케이스 필드를 설정합니다.

        <!-- -->

        === "Async"

            ```python title="main.py"
            import asyncio
            from deepeval.tracing import observe, update_current_trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            @observe()
            async def my_ai_agent(query: str) -> str:
                answer = "..."  # await your LLM call here
                update_current_trace(input=query, output=answer)
                return answer

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(my_ai_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="main.py"
            from deepeval.evaluate import AsyncConfig
            from deepeval.tracing import observe, update_current_trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            @observe()
            def my_ai_agent(query: str) -> str:
                answer = "..."  # call your LLM here
                update_current_trace(input=query, output=answer)
                return answer

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                my_ai_agent(golden.input)
            ```

        <!-- -->

        `@observe`와 `update_current_trace`의 전체 기능은 [추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        `create_agent`로 에이전트를 만든 다음, 루프 안에서 `deepeval`의 `CallbackHandler`를 에이전트의 `invoke` / `ainvoke` 메서드에 전달합니다.

        <!-- -->

        === "Async"

            ```python title="langchain_app.py"
            import asyncio
            from langchain.agents import create_agent
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            def multiply(a: int, b: int) -> int:
                """Multiply two numbers."""
                return a * b

            agent = create_agent(
                model="openai:gpt-4o-mini",
                tools=[multiply],
                system_prompt="Be concise.",
            )

            async def run_agent(prompt: str):
                return await agent.ainvoke(
                    {"messages": [{"role": "user", "content": prompt}]},
                    config={"callbacks": [CallbackHandler()]},
                )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="langchain_app.py"
            from langchain.agents import create_agent
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            def multiply(a: int, b: int) -> int:
                """Multiply two numbers."""
                return a * b

            agent = create_agent(
                model="openai:gpt-4o-mini",
                tools=[multiply],
                system_prompt="Be concise.",
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent.invoke(
                    {"messages": [{"role": "user", "content": golden.input}]},
                    config={"callbacks": [CallbackHandler()]},
                )
            ```

        <!-- -->

        전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "LangGraph"

        `StateGraph`를 연결한 다음, 루프 안에서 `deepeval`의 `CallbackHandler`를 그 `invoke` / `ainvoke` 메서드에 전달합니다.

        <!-- -->

        === "Async"

            ```python title="langgraph_app.py"
            import asyncio
            from langchain.chat_models import init_chat_model
            from langgraph.graph import StateGraph, MessagesState, START, END
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            llm = init_chat_model("openai:gpt-4o-mini")

            async def chatbot(state: MessagesState):
                return {"messages": [await llm.ainvoke(state["messages"])]}

            graph = (
                StateGraph(MessagesState)
                .add_node(chatbot)
                .add_edge(START, "chatbot")
                .add_edge("chatbot", END)
                .compile()
            )

            async def run_graph(prompt: str):
                return await graph.ainvoke(
                    {"messages": [{"role": "user", "content": prompt}]},
                    config={"callbacks": [CallbackHandler()]},
                )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(run_graph(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="langgraph_app.py"
            from langchain.chat_models import init_chat_model
            from langgraph.graph import StateGraph, MessagesState, START, END
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import TaskCompletionMetric
            ...

            llm = init_chat_model("openai:gpt-4o-mini")

            def chatbot(state: MessagesState):
                return {"messages": [llm.invoke(state["messages"])]}

            graph = (
                StateGraph(MessagesState)
                .add_node(chatbot)
                .add_edge(START, "chatbot")
                .add_edge("chatbot", END)
                .compile()
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                graph.invoke(
                    {"messages": [{"role": "user", "content": golden.input}]},
                    config={"callbacks": [CallbackHandler()]},
                )
            ```

        <!-- -->

        전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        `from openai import OpenAI`를 `from deepeval.openai import OpenAI`(또는 `AsyncOpenAI`)로 그대로 바꿉니다. LLM 호출이 추적이 되도록 호출을 `with trace():`로 감싸세요.

        <!-- -->

        === "Async"

            ```python title="openai_app.py"
            import asyncio
            from deepeval.openai import AsyncOpenAI
            from deepeval.tracing import trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = AsyncOpenAI()

            async def call_openai(prompt: str):
                with trace():
                    return await client.chat.completions.create(
                        model="gpt-4o-mini",
                        messages=[{"role": "user", "content": prompt}],
                    )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(call_openai(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="openai_app.py"
            from deepeval.openai import OpenAI
            from deepeval.tracing import trace
            from deepeval.evaluate import AsyncConfig
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = OpenAI()

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                with trace():
                    client.chat.completions.create(
                        model="gpt-4o-mini",
                        messages=[{"role": "user", "content": golden.input}],
                    )
            ```

        <!-- -->

        스트리밍과 도구 호출은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "Pydantic AI"

        `Agent`의 `instrument` 키워드에 `DeepEvalInstrumentationSettings()`를 전달합니다.

        <!-- -->

        === "Async"

            ```python title="pydanticai_agent.py"
            import asyncio
            from pydantic_ai import Agent
            from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
            from deepeval.metrics import TaskCompletionMetric
            ...

            agent = Agent(
                "openai:gpt-4.1",
                system_prompt="Be concise.",
                instrument=DeepEvalInstrumentationSettings(),
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.run(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="pydanticai_agent.py"
            from pydantic_ai import Agent
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
            from deepeval.metrics import TaskCompletionMetric
            ...

            agent = Agent(
                "openai:gpt-4.1",
                system_prompt="Be concise.",
                instrument=DeepEvalInstrumentationSettings(),
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent.run_sync(golden.input)
            ```

        <!-- -->

        전체 기능은 [Pydantic AI 통합](../integrations/frameworks/pydanticai.md)을 참고하세요.

    === "AgentCore"

        에이전트를 만들기 전에 `instrument_agentcore()`를 호출합니다. 같은 호출이 AgentCore 안에서 실행되는 [Strands](https://strandsagents.com/) 에이전트도 계측합니다.

        <!-- -->

        === "Async"

            ```python title="agentcore_agent.py"
            import asyncio
            from strands import Agent
            from deepeval.integrations.agentcore import instrument_agentcore
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_agentcore()

            agent = Agent(model="amazon.nova-lite-v1:0")

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.invoke_async(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="agentcore_agent.py"
            from strands import Agent
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.agentcore import instrument_agentcore
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_agentcore()

            agent = Agent(model="amazon.nova-lite-v1:0")

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent(golden.input)
            ```

        <!-- -->

        전체 기능(`BedrockAgentCoreApp` 진입점 패턴 포함)은 [AgentCore 통합](https://deepeval.com/integrations/frameworks/agentcore)을 참고하세요.

    === "Strands"

        Strands 에이전트를 호출하기 전에 `instrument_strands()`를 호출합니다(AgentCore에서 호스팅되는 Strands에는 AgentCore 탭을 대신 사용하세요).

        <!-- -->

        === "Async"

            ```python title="strands_agent.py"
            import asyncio
            from strands import Agent
            from strands.models.openai import OpenAIModel
            from deepeval.integrations.strands import instrument_strands
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_strands()

            agent = Agent(
                model=OpenAIModel(model_id="gpt-4o-mini"),
                system_prompt="You are a helpful assistant.",
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.invoke_async(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="strands_agent.py"
            from strands import Agent
            from strands.models.openai import OpenAIModel
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.strands import instrument_strands
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_strands()

            agent = Agent(
                model=OpenAIModel(model_id="gpt-4o-mini"),
                system_prompt="You are a helpful assistant.",
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                agent(golden.input)
            ```

        <!-- -->

        전체 기능은 [Strands 통합](https://deepeval.com/integrations/frameworks/strands)을 참고하세요.

    === "Anthropic"

        `from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`(또는 `AsyncAnthropic`)으로 그대로 바꿉니다. LLM 호출이 추적이 되도록 호출을 `with trace():`로 감싸세요.

        <!-- -->

        === "Async"

            ```python title="anthropic_app.py"
            import asyncio
            from deepeval.anthropic import AsyncAnthropic
            from deepeval.tracing import trace
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = AsyncAnthropic()

            async def call_claude(prompt: str):
                with trace():
                    return await client.messages.create(
                        model="claude-sonnet-4-5",
                        max_tokens=1024,
                        messages=[{"role": "user", "content": prompt}],
                    )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(call_claude(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="anthropic_app.py"
            from deepeval.anthropic import Anthropic
            from deepeval.tracing import trace
            from deepeval.evaluate import AsyncConfig
            from deepeval.metrics import TaskCompletionMetric
            ...

            client = Anthropic()

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                with trace():
                    client.messages.create(
                        model="claude-sonnet-4-5",
                        max_tokens=1024,
                        messages=[{"role": "user", "content": golden.input}],
                    )
            ```

        <!-- -->

        스트리밍과 도구 사용은 [Anthropic 통합](../integrations/frameworks/anthropic.md)을 참고하세요.

    === "LlamaIndex"

        LlamaIndex의 계측 디스패처에 `deepeval`의 이벤트 핸들러를 등록합니다. `agent.run(...)`은 비동기 전용이므로 동기 변형은 `asyncio.run(...)`을 사용합니다.

        <!-- -->

        === "Async"

            ```python title="llamaindex_agent.py"
            import asyncio
            from llama_index.llms.openai import OpenAI
            from llama_index.core.agent import FunctionAgent
            import llama_index.core.instrumentation as instrument
            from deepeval.integrations.llama_index import instrument_llama_index
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_llama_index(instrument.get_dispatcher())

            def multiply(a: float, b: float) -> float:
                return a * b

            agent = FunctionAgent(
                tools=[multiply],
                llm=OpenAI(model="gpt-4o-mini"),
                system_prompt="You are a helpful calculator.",
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(agent.run(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="llamaindex_agent.py"
            import asyncio
            from llama_index.llms.openai import OpenAI
            from llama_index.core.agent import FunctionAgent
            import llama_index.core.instrumentation as instrument
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.llama_index import instrument_llama_index
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_llama_index(instrument.get_dispatcher())

            def multiply(a: float, b: float) -> float:
                return a * b

            agent = FunctionAgent(
                tools=[multiply],
                llm=OpenAI(model="gpt-4o-mini"),
                system_prompt="You are a helpful calculator.",
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                asyncio.run(agent.run(golden.input))
            ```

        <!-- -->

        전체 기능은 [LlamaIndex 통합](https://deepeval.com/integrations/frameworks/llamaindex)을 참고하세요.

    === "OpenAI Agents"

        `DeepEvalTracingProcessor`를 한 번 등록한 다음, `deepeval`의 `Agent`와 `function_tool` 심(shim)으로 에이전트를 만듭니다.

        <!-- -->

        === "Async"

            ```python title="openai_agents_app.py"
            import asyncio
            from agents import Runner, add_trace_processor
            from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
            from deepeval.metrics import TaskCompletionMetric
            ...

            add_trace_processor(DeepEvalTracingProcessor())

            @function_tool
            def get_weather(city: str) -> str:
                return f"It's always sunny in {city}!"

            agent = Agent(
                name="weather_agent",
                instructions="Answer weather questions concisely.",
                tools=[get_weather],
            )

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(Runner.run(agent, golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="openai_agents_app.py"
            from agents import Runner, add_trace_processor
            from deepeval.evaluate import AsyncConfig
            from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
            from deepeval.metrics import TaskCompletionMetric
            ...

            add_trace_processor(DeepEvalTracingProcessor())

            @function_tool
            def get_weather(city: str) -> str:
                return f"It's always sunny in {city}!"

            agent = Agent(
                name="weather_agent",
                instructions="Answer weather questions concisely.",
                tools=[get_weather],
            )

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                Runner.run_sync(agent, golden.input)
            ```

        <!-- -->

        전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Google ADK"

        `LlmAgent`를 만들기 전에 `instrument_google_adk()`를 한 번 호출합니다. ADK의 `runner.run_async(...)`는 비동기 전용이므로 동기 변형은 `asyncio.run(...)`을 사용합니다.

        <!-- -->

        === "Async"

            ```python title="google_adk_agent.py"
            import asyncio
            from google.adk.agents import LlmAgent
            from google.adk.runners import InMemoryRunner
            from google.genai import types
            from deepeval.integrations.google_adk import instrument_google_adk
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_google_adk()

            agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
            runner = InMemoryRunner(agent=agent, app_name="deepeval-quickstart")

            async def run_agent(prompt: str) -> str:
                session = await runner.session_service.create_session(
                    app_name="deepeval-quickstart", user_id="demo-user",
                )
                message = types.Content(role="user", parts=[types.Part(text=prompt)])
                async for event in runner.run_async(
                    user_id="demo-user", session_id=session.id, new_message=message,
                ):
                    if event.is_final_response() and event.content:
                        return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
                return ""

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="google_adk_agent.py"
            import asyncio
            from google.adk.agents import LlmAgent
            from google.adk.runners import InMemoryRunner
            from google.genai import types
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.google_adk import instrument_google_adk
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_google_adk()

            agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
            runner = InMemoryRunner(agent=agent, app_name="deepeval-quickstart")

            async def run_agent(prompt: str) -> str:
                session = await runner.session_service.create_session(
                    app_name="deepeval-quickstart", user_id="demo-user",
                )
                message = types.Content(role="user", parts=[types.Part(text=prompt)])
                async for event in runner.run_async(
                    user_id="demo-user", session_id=session.id, new_message=message,
                ):
                    if event.is_final_response() and event.content:
                        return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
                return ""

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                asyncio.run(run_agent(golden.input))
            ```

        <!-- -->

        전체 기능은 [Google ADK 통합](https://deepeval.com/integrations/frameworks/google-adk)을 참고하세요.

    === "CrewAI"

        `instrument_crewai()`를 한 번 호출한 다음, `deepeval`의 `Crew`, `Agent`, `@tool` 심으로 크루를 만듭니다.

        <!-- -->

        === "Async"

            ```python title="crewai_app.py"
            import asyncio
            from crewai import Task
            from deepeval.integrations.crewai import instrument_crewai, Crew, Agent
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_crewai()

            tutor = Agent(
                role="Math Tutor",
                goal="Answer math questions accurately and concisely.",
                backstory="An experienced tutor who explains simple math clearly.",
            )
            answer_task = Task(
                description="{question}",
                expected_output="An accurate, concise answer.",
                agent=tutor,
            )
            crew = Crew(agents=[tutor], tasks=[answer_task])

            for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
                task = asyncio.create_task(crew.kickoff_async({"question": golden.input}))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="crewai_app.py"
            from crewai import Task
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.crewai import instrument_crewai, Crew, Agent
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_crewai()

            tutor = Agent(
                role="Math Tutor",
                goal="Answer math questions accurately and concisely.",
                backstory="An experienced tutor who explains simple math clearly.",
            )
            task = Task(
                description="{question}",
                expected_output="An accurate, concise answer.",
                agent=tutor,
            )
            crew = Crew(agents=[tutor], tasks=[task])

            for golden in dataset.evals_iterator(
                metrics=[TaskCompletionMetric()],
                async_config=AsyncConfig(run_async=False),
            ):
                crew.kickoff({"question": golden.input})
            ```

        <!-- -->

        전체 기능은 [CrewAI 통합](https://deepeval.com/integrations/frameworks/crewai)을 참고하세요.

    <!-- -->

=== "TypeScript"

    `evalsIterator()`는 비동기 전용이므로 고를 수 있는 동기 변형이 없습니다. 골든은 동시에 평가되며 루프가 이를 기다립니다.

    <!-- -->

    === "Manual Instrumentation"

        최상위 함수를 `observe`로 감싸고 `updateCurrentTrace(...)`를 호출해 추적 수준의 테스트 케이스 필드를 설정합니다.

        ```typescript title="main.ts"
        ...

        const myAiAgent = observe({
          type: "agent",
          fn: async (query: string): Promise<string> => {
            const answer = "..."; // await your LLM call here
            updateCurrentTrace({ input: query, output: answer });
            return answer;
          },
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await myAiAgent((golden as Golden).input);
        }
        ```

        `observe`와 `updateCurrentTrace`의 전체 기능은 [추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        `createAgent`로 에이전트를 만든 다음, 루프 안에서 `deepeval`의 `DeepEvalCallbackHandler`를 에이전트의 `invoke` 메서드에 전달합니다.

        ```typescript title="langchain-agent.ts"
        ...

        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          tools: [multiply],
          systemPrompt: "Be concise.",
        });

        const handler = new DeepEvalCallbackHandler({});

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await agent.invoke(
            { messages: [{ role: "user", content: (golden as Golden).input }] },
            { callbacks: [handler] },
          );
        }
        ```

        전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "Mastra"

        `Mastra` 인스턴스의 `Observability` 구성에 `DeepEvalExporter`를 등록한 다음, 에이전트로 골든을 실행합니다.

        ```typescript title="mastra-agent.ts"
        ...

        const mastra = new Mastra({
          agents: { weatherAgent },
          observability: new Observability({
            configs: {
              deepeval: {
                serviceName: "weather-app",
                exporters: [new DeepEvalExporter()],
              },
            },
          }),
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await mastra.getAgent("weatherAgent").generate((golden as Golden).input);
        }
        ```

        `evalsIterator()`는 채점하기 전에 익스포터가 마무리되기를 기다리므로 평가 안에서 직접 플러시할 필요가 없습니다. 전체 기능은 [Mastra 통합](https://deepeval.com/integrations/frameworks/mastra)을 참고하세요.

    === "LangGraph"

        `StateGraph`를 연결한 다음, 루프 안에서 같은 `DeepEvalCallbackHandler`를 그 `invoke` 메서드에 전달합니다.

        ```typescript title="langgraph-agent.ts"
        ...

        const graph = new StateGraph(MessagesAnnotation)
          .addNode("chatbot", chatbot)
          .addEdge(START, "chatbot")
          .addEdge("chatbot", END)
          .compile();

        const handler = new DeepEvalCallbackHandler({});

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await graph.invoke(
            { messages: [{ role: "user", content: (golden as Golden).input }] },
            { callbacks: [handler] },
          );
        }
        ```

        전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        이미 생성하고 있는 클라이언트에 `instrumentOpenAI(client)`를 한 번 호출합니다. 그 클라이언트가 하는 모든 완성 또는 응답 호출이 추적 아래의 LLM 스팬이 됩니다.

        ```typescript title="openai-app.ts"
        ...

        const client = new OpenAI();
        instrumentOpenAI(client);

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: (golden as Golden).input }],
          });
        }
        ```

        전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "OpenAI Agents"

        agents SDK에 `DeepEvalTracingProcessor`를 한 번 등록한 다음, 에이전트로 골든을 실행합니다.

        ```typescript title="openai-agents-app.ts"
        ...

        addTraceProcessor(new DeepEvalTracingProcessor());

        const agent = new Agent({
          name: "weatherAgent",
          instructions: "Answer weather questions concisely.",
          model: "gpt-4o-mini",
          tools: [getWeather],
        });

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await run(agent, (golden as Golden).input);
        }
        ```

        전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Vercel AI SDK"

        시작할 때 `configureAiSdkTracing(...)`을 한 번 호출한 다음, 추적하려는 모든 호출의 `telemetry`에서 `@ai-sdk/otel`의 `OpenTelemetry` 통합에 그 추적기를 전달합니다.

        ```typescript title="ai-sdk-agent.ts"
        ...

        const telemetry = {
          integrations: [
            new OpenTelemetry({ tracer: configureAiSdkTracing({ name: "weather-app" }) }),
          ],
        };

        for await (const golden of dataset.evalsIterator({
          metrics: [new TaskCompletionMetric()],
        })) {
          await generateText({
            model: openai("gpt-4o-mini"),
            prompt: (golden as Golden).input,
            telemetry,
          });
        }
        ```

        `isEnabled`와 `tracer`가 없는 호출은 스팬을 전혀 내보내지 않습니다. 전체 기능은 [Vercel AI SDK 통합](https://deepeval.com/integrations/frameworks/ai-sdk)을 참고하세요.

    <!-- -->

### 궤적 평가하기

`evals_iterator()`에 궤적 지표를 전달한 다음, 각 골든에 대해 추적되는 에이전트를 한 번씩 호출하세요. 내장 `TaskCompletionMetric`, `StepEfficiencyMetric`, `PlanAdherenceMetric`을 사용하거나 G-Eval이나 JevEval로 자신만의 궤적 기준을 정의하세요. 지표와 그 동작에 대한 안내는 [지표 소개](metrics-introduction.md)를 참고하세요.

<!-- -->

=== "Built-in"

    <!-- -->

    === "Python"

        ```python title="evaluate_agent.py"
        from deepeval.metrics import (
            TaskCompletionMetric,
            StepEfficiencyMetric,
            PlanAdherenceMetric,
        )

        metrics = [
            TaskCompletionMetric(),
            StepEfficiencyMetric(),
            PlanAdherenceMetric(),
        ]

        for golden in dataset.evals_iterator(metrics=metrics):
            my_ai_agent(golden.input)
        ```

    === "TypeScript"

        ```typescript title="evaluate-agent.ts"
        import {
          TaskCompletionMetric,
          StepEfficiencyMetric,
          PlanAdherenceMetric,
        } from "deepeval/metrics";

        const metrics = [
          new TaskCompletionMetric(),
          new StepEfficiencyMetric(),
          new PlanAdherenceMetric(),
        ];

        for await (const golden of dataset.evalsIterator({ metrics })) {
          await myAiAgent((golden as Golden).input);
        }
        ```

    <!-- -->

=== "G-Eval"

    `evaluation_params`를 생략하면 [G-Eval](metrics-llm-evals.md#evaluating-the-trajectory)은 개별 테스트 케이스 필드 대신 전체 추적을 `criteria`를 기준으로 심사합니다.

    <!-- -->

    === "Python"

        ```python title="evaluate_agent.py"
        from deepeval.metrics import GEval

        tool_use = GEval(
            name="Tool Use",
            criteria="Judge whether the agent chose appropriate tools, passed them correct arguments, and grounded its final answer in what those tools returned.",
        )

        for golden in dataset.evals_iterator(metrics=[tool_use]):
            my_ai_agent(golden.input)
        ```

    === "TypeScript"

        ```typescript title="evaluate-agent.ts"
        import { GEval } from "deepeval/metrics";

        const toolUse = new GEval({
          name: "Tool Use",
          criteria:
            "Judge whether the agent chose appropriate tools, passed them correct arguments, and grounded its final answer in what those tools returned.",
        });

        for await (const golden of dataset.evalsIterator({ metrics: [toolUse] })) {
          await myAiAgent((golden as Golden).input);
        }
        ```

    <!-- -->

=== "JevEval"

    `evaluation_params`를 생략하면 [JevEval](metrics-jev-eval.md#evaluating-the-trajectory)은 추적을 Jev에 보내고, Jev는 에이전트의 실행에 대한 질문에 보정된 확률로 답합니다. `TYPESAFE_API_KEY`가 필요합니다.

    <!-- -->

    === "Python"

        ```python title="evaluate_agent.py"
        from deepeval.metrics.jev_eval import Noul, Score
        from deepeval.metrics import JevEval

        tool_use = JevEval(
            name="Tool Use",
            questions=[
                Noul("Every tool the agent called was relevant to the user's request."),
                Noul("The agent's final output is consistent with what its tools returned.", weight=2),
                Score(
                    "How directly did the agent reach its final output?",
                    levels=["Wasteful", "Some redundant steps", "Mostly direct", "Direct"],
                ),
            ],
        )

        for golden in dataset.evals_iterator(metrics=[tool_use]):
            my_ai_agent(golden.input)
        ```

    === "TypeScript"

        ```typescript title="evaluate-agent.ts"
        import { JevEval, Noul, Score } from "deepeval/metrics";

        const toolUse = new JevEval({
          name: "Tool Use",
          questions: [
            new Noul({
              statement: "Every tool the agent called was relevant to the user's request.",
            }),
            new Noul({
              statement:
                "The agent's final output is consistent with what its tools returned.",
              weight: 2,
            }),
            new Score({
              question: "How directly did the agent reach its final output?",
              levels: ["Wasteful", "Some redundant steps", "Mostly direct", "Direct"],
            }),
          ],
        });

        for await (const golden of dataset.evalsIterator({ metrics: [toolUse] })) {
          await myAiAgent((golden as Golden).input);
        }
        ```

    <!-- -->

이터레이터는 골든마다 추적 하나를 포착하고 에이전트가 끝난 뒤 전체 궤적을 평가합니다. 각 지표의 점수와 이유는 추적과 함께 저장되므로, 실패를 만들어 낸 정확한 실행 경로와 연결할 수 있습니다.

## CI/CD에서 실행하기

같은 데이터셋, 추적되는 에이전트, 지표를 `pytest` 테스트로 옮겨 모든 풀 리퀘스트에서 궤적 기반 평가를 실행하세요. 궤적 지표가 하나라도 임곗값 아래로 떨어지면 테스트가 실패하므로, 평가가 회귀의 출시를 막을 수 있습니다.

<!-- -->

=== "Built-in"

    <!-- -->

    === "Python"

        ```python title="test_agent_trajectory.py"
        from deepeval.metrics import (
            TaskCompletionMetric,
            StepEfficiencyMetric,
            PlanAdherenceMetric,
        )
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval import assert_test
        from app import my_ai_agent
        import pytest

        dataset = EvaluationDataset(
            goldens=[Golden(input="Plan a three-day trip to Paris")]
        )
        metrics = [
            TaskCompletionMetric(),
            StepEfficiencyMetric(),
            PlanAdherenceMetric(),
        ]

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_agent_trajectory(golden: Golden):
            my_ai_agent(golden.input)
            assert_test(golden=golden, metrics=metrics)
        ```

        ```bash
        deepeval test run test_agent_trajectory.py
        ```

    === "TypeScript"

        ```typescript title="agent-trajectory.test.ts"
        import {
          TaskCompletionMetric,
          StepEfficiencyMetric,
          PlanAdherenceMetric,
        } from "deepeval/metrics";
        import { EvaluationDataset, Golden } from "deepeval/dataset";
        import { myAiAgent } from "./app";
        import { expect, it } from "vitest";
        import "deepeval/vitest";

        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "Plan a three-day trip to Paris" })],
        });
        const metrics = [
          new TaskCompletionMetric(),
          new StepEfficiencyMetric(),
          new PlanAdherenceMetric(),
        ];

        it.each(dataset.goldens as Golden[])(
          "evaluates the complete trajectory #%$",
          async (golden) => {
            await expect(golden).toPass(metrics, {
              task: (g) => myAiAgent(g.input),
            });
          },
        );
        ```

        ```bash
        npx deepeval test run agent-trajectory.test.ts
        ```

    <!-- -->

=== "G-Eval"

    <!-- -->

    === "Python"

        ```python title="test_agent_trajectory.py"
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import GEval
        from deepeval import assert_test
        from app import my_ai_agent
        import pytest

        dataset = EvaluationDataset(
            goldens=[Golden(input="Plan a three-day trip to Paris")]
        )
        tool_use = GEval(
            name="Tool Use",
            criteria="Judge whether the agent chose appropriate tools, passed them correct arguments, and grounded its final answer in what those tools returned.",
        )

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_agent_trajectory(golden: Golden):
            my_ai_agent(golden.input)
            assert_test(golden=golden, metrics=[tool_use])
        ```

        ```bash
        deepeval test run test_agent_trajectory.py
        ```

    === "TypeScript"

        ```typescript title="agent-trajectory.test.ts"
        import { EvaluationDataset, Golden } from "deepeval/dataset";
        import { GEval } from "deepeval/metrics";
        import { myAiAgent } from "./app";
        import { expect, it } from "vitest";
        import "deepeval/vitest";

        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "Plan a three-day trip to Paris" })],
        });
        const toolUse = new GEval({
          name: "Tool Use",
          criteria:
            "Judge whether the agent chose appropriate tools, passed them correct arguments, and grounded its final answer in what those tools returned.",
        });

        it.each(dataset.goldens as Golden[])(
          "evaluates the complete trajectory #%$",
          async (golden) => {
            await expect(golden).toPass([toolUse], {
              task: (g) => myAiAgent(g.input),
            });
          },
        );
        ```

        ```bash
        npx deepeval test run agent-trajectory.test.ts
        ```

    <!-- -->

=== "JevEval"

    <!-- -->

    === "Python"

        ```python title="test_agent_trajectory.py"
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics.jev_eval import Noul, Score
        from deepeval.metrics import JevEval
        from deepeval import assert_test
        from app import my_ai_agent
        import pytest

        dataset = EvaluationDataset(
            goldens=[Golden(input="Plan a three-day trip to Paris")]
        )
        tool_use = JevEval(
            name="Tool Use",
            questions=[
                Noul("Every tool the agent called was relevant to the user's request."),
                Noul("The agent's final output is consistent with what its tools returned.", weight=2),
                Score(
                    "How directly did the agent reach its final output?",
                    levels=["Wasteful", "Some redundant steps", "Mostly direct", "Direct"],
                ),
            ],
        )

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_agent_trajectory(golden: Golden):
            my_ai_agent(golden.input)
            assert_test(golden=golden, metrics=[tool_use])
        ```

        ```bash
        deepeval test run test_agent_trajectory.py
        ```

    === "TypeScript"

        ```typescript title="agent-trajectory.test.ts"
        import { JevEval, Noul, Score } from "deepeval/metrics";
        import { EvaluationDataset, Golden } from "deepeval/dataset";
        import { myAiAgent } from "./app";
        import { expect, it } from "vitest";
        import "deepeval/vitest";

        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "Plan a three-day trip to Paris" })],
        });
        const toolUse = new JevEval({
          name: "Tool Use",
          questions: [
            new Noul({
              statement: "Every tool the agent called was relevant to the user's request.",
            }),
            new Noul({
              statement:
                "The agent's final output is consistent with what its tools returned.",
              weight: 2,
            }),
            new Score({
              question: "How directly did the agent reach its final output?",
              levels: ["Wasteful", "Some redundant steps", "Mostly direct", "Direct"],
            }),
          ],
        });

        it.each(dataset.goldens as Golden[])(
          "evaluates the complete trajectory #%$",
          async (golden) => {
            await expect(golden).toPass([toolUse], {
              task: (g) => myAiAgent(g.input),
            });
          },
        );
        ```

        ```bash
        npx deepeval test run agent-trajectory.test.ts
        ```

    <!-- -->

단언이 전체 추적을 포착하고 평가할 수 있도록 CI에서도 에이전트가 계측된 상태여야 합니다. 파이프라인 구성과 명령 옵션은 [CI/CD에서 단위 테스트하기](evaluation-unit-testing-in-ci-cd.md)를 참고하세요.

## 자주 묻는 질문

??? question "궤적 기반 평가란 무엇인가요?"
    궤적 기반 평가는 AI 에이전트가 작업 하나를 완료하는 동안 계획, 모델 호출, 도구, 핸드오프, 기타 중간 단계를 거치는 순서가 있는 전체 경로에 점수를 매깁니다.

??? question "궤적 기반 평가는 종단 간 평가 및 구성 요소 수준 평가와 어떻게 다른가요?"
    종단 간 평가는 애플리케이션을 블랙박스로 취급하고 관찰 가능한 결과에 점수를 매깁니다. 구성 요소 수준 평가는 내부 스팬 하나에 점수를 매깁니다. 궤적 기반 평가는 에이전트 내부를 들여다보지만 스팬의 전체 사슬을 하나의 실행으로 보고 점수를 매깁니다.

??? question "궤적 기반 평가에 추적이 필요한 이유는 무엇인가요?"
    지표에는 최종 출력뿐 아니라 에이전트의 내부 실행 단계가 필요합니다. 추적은 그 단계를 순서가 있는 트리로 포착하고, 결과 궤적을 현재 골든과 연결합니다.

??? question "궤적 기반 평가를 CI/CD에서 실행할 수 있나요?"
    네. `pytest`나 `vitest` 테스트 안에서 추적되는 에이전트를 실행하고 단언에 궤적 지표를 전달하세요. 지표가 구성된 임곗값에 미치지 못하면 테스트가 실패합니다.

??? question "이 안내서는 어떤 지표를 사용하나요?"
    이 안내서는 내장 `TaskCompletionMetric`, `StepEfficiencyMetric`, `PlanAdherenceMetric`과 `GEval` 및 `JevEval`로 만든 사용자 지정 궤적 지표를 사용합니다. 지표 안내와 구성은 [지표 소개](metrics-introduction.md)를 참고하세요.

??? question "궤적 기반 평가와 구성 요소 수준 평가를 결합할 수 있나요?"
    네. 이터레이터나 테스트 단언에 궤적 지표를 전달한 다음, 함께 조사하려는 개별 스팬에 구성 요소 지표를 연결하세요. 추적된 같은 실행에서 두 범위를 모두 평가할 수 있습니다.
