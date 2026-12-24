<!-- 원문: https://deepeval.com/docs/evaluation-end-to-end-single-turn | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 단일 턴 종단 간 평가

단일 턴 종단 간 테스트는 LLM 상호 작용마다 [`LLMTestCase`](evaluation-test-cases.md#llm-test-cases)로 포착한 **입력 하나 → 출력 하나**에 점수를 매깁니다. 블랙박스로 취급하는 에이전트, RAG/QA, 요약, 분류기, 글쓰기 어시스턴트 등 "평평한" 형태의 모든 LLM 애플리케이션에 알맞은 유형입니다.

아직 읽지 않았다면 개념과 단일 턴과 멀티턴의 비교를 알아보기 위해 [종단 간 개요](evaluation-end-to-end-llm-evals.md)를 읽어 보세요.

단일 턴 종단 간 테스트를 실행하는 방법은 두 가지입니다.

| 방식                                                                                                                    | 언제 선택하는가                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **추적을 사용하는 `dataset.evals_iterator()`** **(권장)**                        | 앱이 [추적](evaluation-llm-tracing.md)으로 계측되어 있거나 계측할 수 있을 때. 테스트 케이스가 추적에서 자동으로 만들어집니다. |
| **`evaluate()`**                                                                                                            | 배포된 시스템을 평가하는 QA 엔지니어처럼 앱을 계측할 수 없거나 계측하고 싶지 않을 때. `LLMTestCase`를 미리 만들어 `evaluate()`에 넘깁니다.                          |

직접 소유한 프로젝트에는 이터레이터를 권장합니다. 코드는 같으면서 추적을 얻을 수 있고, [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)로 깔끔하게 확장할 수 있습니다.

## 방식 1: 추적을 사용하는 `evals_iterator()`(권장)

`evals_iterator()`는 테스트 실행을 열고, 각 골든을 내어 주고, 포착한 추적에서 `LLMTestCase`를 만들고, 그에 대해 지표로 점수를 매기고, 추적과 점수를 함께 업로드합니다. 이 모든 일이 루프 하나에서 이루어집니다.

!!! caution "앱의 코드에 접근할 수 없나요?"
    이 방식은 `@observe`나 프레임워크 통합으로 앱을 계측해야 합니다. 다른 사람의 API를 테스트하는 경우처럼 앱을 수정할 수 없다면 **[방식 2: `evaluate()`](#approach-2-evaluate)** 로 건너뛰세요.

```mermaid
sequenceDiagram
    participant You as Your loop
    participant Eval as Evals iterator
    participant App as Traced LLM app
    participant Metrics as Metrics

    You->>Eval: Open a test run with trace-level metrics
    loop For each golden
        Eval-->>You: yield golden
        You->>App: call with golden.input
        App-->>Eval: trace captured
        Eval->>Eval: build LLMTestCase from trace
        Eval->>Metrics: score test case
        Metrics-->>Eval: scores
    end
    Eval-->>You: upload test run with traces + scores
```

### 데이터셋 만들기

`deepeval`의 [데이터셋](evaluation-datasets.md)은 테스트 케이스의 전 단계인 [`Golden`](evaluation-datasets.md#what-are-goldens)을 저장합니다. 평가 시점에 골든을 순회하며 각각에 대해 추적되는 LLM 앱을 실행하면, `deepeval`이 결과 추적에서 `LLMTestCase`를 만듭니다.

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

!!! tip "Tip"
    이 페이지에서는 평가 실행을 위해 골든을 **마련하는 것**만 다룹니다. 데이터셋을 **유지**하려면(Confident AI로 푸시, CSV/JSON으로 저장, 실행 간 버전 관리) [데이터셋 페이지](evaluation-datasets.md)를 참고하세요.

### 계측/추적하고 평가하기

기술 스택에 맞게 AI 에이전트를 계측한 다음, `metrics=[...]`를 전달하면서 이터레이터로 순회해 포착한 각 추적을 하나의 종단 간 테스트 케이스로 점수를 매깁니다.

<!-- -->

=== "Python"

    각 통합은 **Async**(기본값, 가장 빠름)와 **Sync** 방식을 제공합니다.

    - **Async**는 `evals_iterator()`의 기본 비동기 디스패치를 유지하고, 각 호출을 `asyncio.create_task(...)` + `dataset.evaluate(task)`로 감싸 골든이 동시에 실행되게 합니다.
    - **Sync**는 `AsyncConfig(run_async=False)`를 전달하고 루프 본문을 한 번에 골든 하나씩 실행합니다. 디버깅, 속도 제한이 있는 공급자, 또는 (일부 Jupyter 환경처럼) asyncio가 방해가 되는 곳에서 유용합니다.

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

=== "Python"

    `evals_iterator()`에는 선택적 매개변수가 **6개** 있습니다.

    - [선택 사항] `metrics`: **추적** 수준에 적용되는 `BaseMetric`의 리스트입니다. 전체 추적에 점수를 매기는 종단 간 지표입니다.
    - [선택 사항] `identifier`: Confident AI에서 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `async_config`: 동시성을 제어하는 `AsyncConfig`입니다. [비동기 구성](evaluation-flags-and-configs.md#async-configs)을 참고하세요.
    - [선택 사항] `display_config`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `error_config`: 오류 처리를 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.
    - [선택 사항] `cache_config`: 캐싱을 제어하는 `CacheConfig`입니다. [캐시 구성](evaluation-flags-and-configs.md#cache-configs)을 참고하세요.

=== "TypeScript"

    `evalsIterator()`에는 선택적 매개변수가 **5개** 있으며, 모두 단일 옵션 객체로 전달합니다.

    - [선택 사항] `metrics`: **추적** 수준에 적용되는 `BaseMetric`의 배열입니다. 전체 추적에 점수를 매기는 종단 간 지표입니다.
    - [선택 사항] `identifier`: Confident AI에서 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `hyperparameters`: 이 출력을 만들어 낸 모델, 프롬프트, 설정입니다. [하이퍼파라미터](#hyperparameters)를 참고하세요.
    - [선택 사항] `displayConfig`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `errorConfig`: 오류 처리를 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.

    `evalsIterator()`는 비동기 제너레이터이므로 항상 동시에 실행됩니다. 동기 방식도, 구성할 `asyncConfig`도 없습니다.

<!-- -->

이터레이터의 모든 실행은 디스크에 스냅샷으로 저장되므로, 인수 없이 `deepeval inspect`를 실행하면 추적 트리 TUI에서 열 수 있습니다. 자세한 내용은 [inspect 레퍼런스](command-line-interface.md#inspect)를 참고하세요.

추적 대신(또는 추적과 함께) 검색기, 도구 호출, 내부 LLM 호출 같은 **개별 구성 요소**를 평가하려면 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 참고하세요.

`deepeval login`으로 Confident AI에 로그인했다면 테스트 실행과 추적이 그곳에도 나타납니다.

[Confident AI의 평가 및 추적 테스트 보고서](https://www.confident-ai.com/docs/llm-evaluation/dashboards/testing-reports): 각 테스트 케이스의 점수, 이유, 그 뒤에 있는 추적을 자세히 살펴봅니다.

## 방식 2: `evaluate()`

앱을 계측할 수 없거나 계측하고 싶지 않을 때 사용하세요. 배포된 시스템을 테스트하는 QA 엔지니어나, 추적을 추가하는 것이 지나친 간단한 일회성 평가가 그 예입니다. 이미 수집한 입력과 출력으로 `LLMTestCase`의 리스트를 미리 만들고, 지표를 고르고, `evaluate()`를 호출합니다.

**동작 방식:**

1. 골든을 순회하고 LLM 앱을 호출해 `LLMTestCase`의 리스트를 직접 만듭니다.
2. 단일 호출로 테스트 케이스와 지표를 `evaluate()`에 넘깁니다.
3. `deepeval`이 모든 테스트 케이스에 모든 지표를 (기본적으로 동시에) 실행하고 결과를 테스트 실행으로 모읍니다.

```mermaid
sequenceDiagram
    participant User as Your code
    participant App as Your LLM app
    participant Eval as evaluate()
    participant M as Metrics

    loop For each golden
        User->>App: call with golden.input
        App-->>User: actual output, retrieval context, ...
        User->>User: build LLMTestCase
    end
    User->>Eval: evaluate(test cases, metrics)
    par Concurrent metric execution
        Eval->>M: score(test_case)
        M-->>Eval: pass / fail + reason
    end
    Eval-->>User: EvaluationResult (test run)
```

LLM 앱과 `deepeval`은 완전히 분리된 상태로 유지됩니다. `evaluate()`는 전달한 데이터만 봅니다. 그래서 이 방식에는 추적 의존성이 없습니다.

!!! caution "골든에 실제 출력을 미리 채우지 마세요"
    `evaluate()`는 전달한 것만 읽으므로, 앱 호출을 완전히 건너뛰고 `actual_output`이 이미 채워진 데이터셋(예: 지난주에 수집한 출력)을 미리 불러오는 것을 막을 수 없습니다. **이는 권장하지 않습니다.** 테스트 실행은 LLM 앱의 *현재* 버전을 반영해야 하므로, 루프 안에서 모든 골든에 대해 앱을 다시 실행해야 합니다. 골든은 입력으로만 취급하고, 실제 출력은 실행할 때마다 새로 만들어지게 하세요.

### 데이터셋 만들기

[방식 1](#approach-1-evals_iterator-with-tracing-recommended)과 마찬가지로 골든을 `EvaluationDataset`으로 감싸세요. 현재 골든이 있는 위치에 맞는 소스를 고르세요.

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

데이터셋을 유지하려면(Confident AI로 푸시, CSV/JSON으로 저장, 실행 간 버전 관리) [데이터셋 페이지](evaluation-datasets.md)를 참고하세요.

### 테스트 케이스 구성하기

골든을 순회하고, LLM 앱을 호출하고, 각 결과를 `LLMTestCase`로 감싸세요.

<!-- -->

=== "Python"

    ```python title="main.py"
    from your_app import your_llm_app  # replace with your LLM app
    from deepeval.test_case import LLMTestCase
    ...

    for golden in dataset.goldens:
        answer, retrieved_chunks = your_llm_app(golden.input)
        dataset.add_test_case(
            LLMTestCase(
                input=golden.input,
                actual_output=answer,
                retrieval_context=retrieved_chunks,
            )
        )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { LLMTestCase } from "deepeval/test-case";
    import { Golden } from "deepeval/dataset";
    import { yourLlmApp } from "./your-app";

    for (const golden of dataset.goldens as Golden[]) {
      const { answer, retrievedChunks } = await yourLlmApp(golden.input);
      dataset.addTestCase(
        new LLMTestCase({
          input: golden.input,
          actualOutput: answer,
          retrievalContext: retrievedChunks,
        }),
      );
    }
    ```

<!-- -->

!!! info "Info"
    `LLMTestCase`에 채우는 필드는 지표에 필요한 것과 일치해야 합니다. 예를 들어 `FaithfulnessMetric`에는 `retrieval_context`가 필요합니다. 전체 매개변수 목록은 [테스트 케이스](evaluation-test-cases.md#llm-test-cases)를 참고하세요.

### `evaluate()` 실행하기

이제 애플리케이션을 평가할 지표를 고르고, 테스트 케이스와 지표를 모두 `evaluate()`에 전달하세요.

!!! tip "권장하는 지표 조합"
    지표는 다음과 같이 구성해 **실행당 5개 이하**로 간결하게 유지하세요.

    - 애플리케이션 유형(에이전트형, RAG, 챗봇 등)을 위한 **일반 지표 2~3개**
    - 관심 있는 특정 사항을 위한 **사용자 지정 지표 1~2개**([`GEval`](metrics-llm-evals.md) 또는 [사용자 지정 지표](metrics-custom.md))

    50개 이상의 내장 지표는 [지표 섹션](metrics-introduction.md)을 참고하거나, [Discord](https://discord.com/invite/a3K9c8GRGt)에서 맞춤 추천을 요청하세요.

`evaluate()`에 지표를 전달하면 `EvaluationResult`를 반환합니다. `test_results`를 읽어 어떤 테스트 케이스가 통과했고 각 지표의 점수가 어떤지 확인하세요. Confident AI에 저장된 실행의 경우 결과에 `test_run_id`와 `confident_link`도 포함됩니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval import evaluate
    from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric
    ...

    result = evaluate(
        test_cases=dataset.test_cases,
        metrics=[AnswerRelevancyMetric(), FaithfulnessMetric()],
    )

    for case in result.test_results:
        print(case.name, case.success)
        for metric in case.metrics_data or []:
            print(metric.name, metric.score)
    ```

    종단 간 평가를 위해 `evaluate()`를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **6개**가 있습니다.

    - `test_cases`: `LLMTestCase` **또는** `ConversationalTestCase`의 리스트, 혹은 `EvaluationDataset`입니다. 같은 테스트 실행에 `LLMTestCase`와 `ConversationalTestCase`를 섞을 수 없습니다.
    - `metrics`: `BaseMetric` 타입의 지표 리스트입니다. `classifiers`를 제공하면 생략할 수 있습니다.
    - [선택 사항] `classifiers`: 지표와 함께 각 테스트 케이스에 레이블을 붙이는 [`Classifier`](classifiers-custom.md)의 리스트입니다. [분류기](classifiers-introduction.md)를 참고하세요.
    - [선택 사항] `identifier`: Confident AI에서 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `async_config`: 동시성을 제어하는 `AsyncConfig`입니다. [비동기 구성](evaluation-flags-and-configs.md#async-configs)을 참고하세요.
    - [선택 사항] `display_config`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `error_config`: 오류를 처리하는 방법을 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.
    - [선택 사항] `cache_config`: 캐싱 동작을 제어하는 `CacheConfig`입니다. [캐시 구성](evaluation-flags-and-configs.md#cache-configs)을 참고하세요.

=== "TypeScript"

    ```typescript title="main.ts"
    import { evaluate } from "deepeval";
    import { AnswerRelevancyMetric, FaithfulnessMetric } from "deepeval/metrics";

    const result = await evaluate(dataset.testCases, [
      new AnswerRelevancyMetric(),
      new FaithfulnessMetric(),
    ]);

    for (const testCase of result.testResults) {
      console.log(testCase.name, testCase.success);
      for (const metric of testCase.metricsData ?? []) {
        console.log(metric.name, metric.score);
      }
    }
    ```

    종단 간 평가를 위해 `evaluate()`를 호출할 때는 필수 매개변수 **2개**와 선택적 매개변수 **5개**가 있습니다. 필수 매개변수 두 개는 위치 인수이고, 선택적 매개변수는 세 번째 옵션 객체에 넣습니다.

    - `testCases`: `LLMTestCase` **또는** `ConversationalTestCase`의 배열입니다. 같은 테스트 실행에 `LLMTestCase`와 `ConversationalTestCase`를 섞을 수 없습니다.
    - `metrics`: `BaseMetric` 타입의 지표 배열입니다.
    - [선택 사항] `identifier`: Confident AI에서 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `hyperparameters`: 이 출력을 만들어 낸 모델, 프롬프트, 설정입니다. [하이퍼파라미터](#hyperparameters)를 참고하세요.
    - [선택 사항] `displayConfig`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `errorConfig`: 오류를 처리하는 방법을 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.
    - [선택 사항] `cacheConfig`: 캐싱 동작을 제어하는 `CacheConfig`입니다. [캐시 구성](evaluation-flags-and-configs.md#cache-configs)을 참고하세요.

<!-- -->

이는 `deepeval test run`이 사용하는 단언과 같으며, 대신 함수 호출로 제공됩니다.

<!-- -->

=== "Python"

    !!! info "동기 지표 실행과 비동기 지표 실행"
        기본적으로 `evaluate()`는 내부에서 `asyncio`를 사용해 지표를 **동시에** 실행합니다. 모든 테스트 케이스의 모든 지표가 병렬로 디스패치되며, 동시성은 `AsyncConfig.max_concurrent`로 제한됩니다. 지표를 순차적으로 실행하려면 `run_async=False`로 설정하세요.

        ```python
        from deepeval.evaluate import AsyncConfig

        evaluate(
            test_cases=test_cases,
            metrics=[AnswerRelevancyMetric()],
            async_config=AsyncConfig(
                run_async=False,     # run metrics one at a time
                max_concurrent=20,   # only used when run_async=True
                throttle_value=0,    # delay (in seconds) between dispatches
            ),
        )
        ```

        [TODO: 동기와 비동기는 각각 언제 선택해야 하나요? 절충 사항, 흔한 함정(예: Jupyter 이벤트 루프, 속도 제한이 있는 공급자), 권장 기본값]

    !!! info "분류기 추가하기"
        같은 실행에서 각 테스트 케이스에 레이블을 붙이려면 `classifiers=`를 전달하세요. 분류기는 테스트 케이스가 그 분류기에 대한 `expected_labels`를 설정했을 때만 테스트 케이스를 통과시키거나 실패시키며, 그렇지 않으면 분류가 기록되기만 합니다.

        ```python
        from deepeval.classifiers import Classifier
        from deepeval import evaluate

        topic = Classifier(name="topic", labels=["billing", "refund", "shipping"])

        evaluate(
            test_cases=test_cases,
            metrics=[AnswerRelevancyMetric()],
            classifiers=[topic],
        )
        ```

        분류기는 아직 `evals_iterator()`나 추적된 구성 요소에서 지원하지 않습니다. 기대 레이블의 동작 방식은 [분류기 소개](classifiers-introduction.md#expected-labels)를 참고하세요.

=== "TypeScript"

    !!! info "지표 실행은 항상 동시적입니다"
        `evaluate()`는 모든 테스트 케이스의 모든 지표를 동시에 디스패치하고 모두 완료되면 이행되므로 반드시 await해야 합니다. 선택할 수 있는 동기 모드는 없습니다.

<!-- -->

## 하이퍼파라미터

어떤 구성이 어떤 점수를 만들었는지 알 수 있도록 각 테스트 실행과 함께 모델, 프롬프트, 기타 구성 값을 기록하세요. 값은 `str | int | float` 또는 [`Prompt`](evaluation-prompts.md)여야 합니다.

<!-- -->

=== "Python"

    ```python
    import deepeval
    from deepeval.metrics import TaskCompletionMetric

    @deepeval.log_hyperparameters
    def hyperparameters():
        return {"model": "gpt-4.1", "system_prompt": "Be concise."}

    for golden in dataset.evals_iterator(metrics=[TaskCompletionMetric()]):
        my_ai_agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    import { TaskCompletionMetric } from "deepeval/metrics";

    const iterator = dataset.evalsIterator({
      metrics: [new TaskCompletionMetric()],
      hyperparameters: { model: "gpt-4.1", systemPrompt: "Be concise." },
    });

    for await (const golden of iterator) {
      await myAiAgent(golden.input);
    }
    ```

<!-- -->

기록한 값은 테스트 실행에 첨부되며, 로그인했다면 Confident AI에도 첨부됩니다.

[가장 좋은 모델을 찾기 위한 매개변수 인사이트](https://www.confident-ai.com/docs/llm-evaluation/dashboards/model-and-prompt-insights): 모델과 프롬프트별로 지표 점수를 비교해 승자를 고릅니다.

## CI/CD에서 실행하기

모든 PR에서 단일 턴 종단 간 평가를 실행하려면 `evaluate()`나 이터레이터를 `pytest` 테스트 안의 단언으로 바꾼 다음 `deepeval test run`으로 실행하세요.

<!-- -->

=== "Python"

    <!-- -->

    === "With tracing"

        ```python title="test_llm_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import Golden
        from deepeval.metrics import TaskCompletionMetric
        from your_app import my_ai_agent  # @observe-instrumented

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llm_app(golden: Golden):
            my_ai_agent(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

    === "Without tracing"

        ```python title="test_llm_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import Golden
        from deepeval.test_case import LLMTestCase
        from deepeval.metrics import AnswerRelevancyMetric
        from your_app import my_ai_agent

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llm_app(golden: Golden):
            output = my_ai_agent(golden.input)
            test_case = LLMTestCase(input=golden.input, actual_output=output)
            assert_test(test_case=test_case, metrics=[AnswerRelevancyMetric()])
        ```

    <!-- -->

    ```bash
    deepeval test run test_llm_app.py
    ```

=== "TypeScript"

    <!-- -->

    === "With tracing"

        ```typescript title="llm_app.test.ts"
        import { it, expect } from "vitest";
        import { Golden } from "deepeval/dataset";
        import { TaskCompletionMetric } from "deepeval/metrics";
        import { myAiAgent } from "./your-app"; // observe()-instrumented
        import "deepeval/vitest";

        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await myAiAgent(golden.input);
            await expect(golden).toPass([new TaskCompletionMetric()]);
          },
        );
        ```

    === "Without tracing"

        ```typescript title="llm_app.test.ts"
        import { it, expect } from "vitest";
        import { Golden } from "deepeval/dataset";
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import { myAiAgent } from "./your-app";
        import "deepeval/vitest";

        it.each(dataset.goldens as Golden[])(
          "answers the user's question #%$",
          async (golden) => {
            const output = await myAiAgent(golden.input);
            const testCase = new LLMTestCase({
              input: golden.input,
              actualOutput: output,
            });
            await expect(testCase).toPass([new AnswerRelevancyMetric()]);
          },
        );
        ```

    <!-- -->

    ```bash
    npx deepeval test run llm_app.test.ts
    ```

<!-- -->

단언 매개변수, YAML 파이프라인 예제, `deepeval test run` 플래그는 [CI/CD에서 단위 테스트하기](evaluation-unit-testing-in-ci-cd.md)를 참고하세요.

## 자주 묻는 질문

??? question "단일 턴 종단 간 평가란 무엇인가요?"
    LLM 앱을 블랙박스로 취급하고, 개별 내부 구성 요소에 점수를 매기는 대신 더 이상 나눌 수 없는 상호 작용 하나의 전체 입력과 출력에 점수를 매깁니다. 평가를 시작하는 가장 간단한 방법입니다.

??? question "추적을 사용하는 평가 이터레이터와 일반 `evaluate()` 중 무엇을 사용해야 하나요?"
    풍부한 실행 데이터를 포착하고 나중에 중첩된 구성 요소로 확장할 수 있으므로 추적을 사용하는 평가 이터레이터를 권장합니다. 앱을 계측하지 않고 테스트 케이스 리스트에 점수만 매기려면 일반 `evaluate()`를 사용하세요.

??? question "종단 간 평가를 실행하려면 앱을 추적으로 계측해야 하나요?"
    아니요. `LLMTestCase`를 직접 만들어 `evaluate()`에 전달할 수 있습니다. 추적은 선택 사항이며 주로 구성 요소 수준 평가로 나아가려 할 때 도움이 됩니다.

??? question "`deepeval`은 사용 중인 에이전트 프레임워크와 통합되나요?"
    네. 추적 방식은 LangChain, LangGraph, LlamaIndex, Pydantic AI, CrewAI 등을 위한 기본 [통합](../integrations/index.md)과 함께 동작하므로, 모든 것을 직접 계측하는 대신 이미 사용하는 프레임워크에 평가를 실행할 수 있습니다.

??? question "CI/CD에서 같은 평가를 실행하려면 어떻게 하나요?"
    `evaluate()`나 평가 이터레이터를 언어의 테스트 러너에 있는 테스트 안의 단언으로 바꾼 다음, 실패한 지표가 빌드를 실패시키도록 `deepeval test run`으로 실행하세요.

??? question "하이퍼파라미터는 무엇에 사용하나요?"
    테스트 실행과 함께 모델 이름, 프롬프트 템플릿, 온도 같은 임의의 설정을 기록할 수 있으므로, 어떤 구성이 가장 좋은 점수를 냈는지 비교할 수 있습니다.

??? question "테스트하지 않은 종단 간 실패는 어떻게 되나요?"
    운영 환경에서 나타납니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 모든 운영 추적에 평가를 실행하고, 실패한 것을 표시하고, 여기에서 평가하는 데이터셋에 추가할 수 있는 골든으로 바꿉니다. 전적으로 선택 사항입니다.
