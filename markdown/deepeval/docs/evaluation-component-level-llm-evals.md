<!-- 원문: https://deepeval.com/docs/evaluation-component-level-llm-evals | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구성 요소 수준 LLM 평가

구성 요소 수준 평가(때로는 **단계별 평가**라고도 함)는 전체 시스템을 블랙박스로 취급하는 대신 검색기, 도구 호출, LLM 생성, 하위 에이전트 같은 LLM 앱의 **내부 구성 요소**를 평가합니다. 평가 단위는 여전히 [`LLMTestCase`](evaluation-test-cases.md#llm-test-cases)이지만, 전체 추적이 아니라 스팬(`@observe`가 붙은 함수나 프레임워크가 내보낸 스팬)에 연결됩니다.

![중첩된 에이전트, 검색기, LLM, 도구 스팬의 추적으로, 일부는 자체 LLM 테스트 케이스와 지표에 연결되며 테스트 케이스 필드를 확대해 보여 주는 그림](../../../deepeval/media/diagrams/in-house/evaluation/component-level-evals.webp)

아직 읽지 않았다면 블랙박스 평가는 [종단 간 개요](evaluation-end-to-end-llm-evals.md)를, 에이전트의 전체 단계 사슬에 점수를 매기는 방법은 [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)를 읽어 보세요.

!!! caution "단일 턴 전용"
    구성 요소 수준 평가는 현재 단일 턴 전용입니다. 멀티턴 구성 요소 수준 평가는 로드맵에 있습니다.

!!! info "이미 종단 간 평가를 루프로 실행하고 있나요?"
    이미 [추적을 사용하는 평가 이터레이터](evaluation-end-to-end-single-turn.md#approach-1-evals_iterator-with-tracing-recommended)를 구성했다면, 구성 요소 수준으로 가기 위해 달라지는 것은 **관심 있는 스팬에 지표를 연결하는 것**뿐입니다. 아래 [계측하고 평가하기](#instrument-and-evaluate)의 통합 탭에서 이를 바로 보여 줍니다.

## 구성 요소 수준 평가의 동작 방식

구성 요소 수준 실행은 [단일 턴 종단 간](evaluation-end-to-end-single-turn.md#approach-1-evals_iterator-with-tracing-recommended)과 똑같은 이터레이터 + 추적 설정을 사용합니다. 유일한 차이는 **지표가 있는 위치**입니다. 전체 추적 대신(또는 추적과 함께) 개별 스팬에 있습니다.

1. 추적되는 LLM 앱은 실행될 때마다 여러 스팬이 있는 추적을 내보냅니다.
2. 평가하려는 특정 스팬(예: 검색기, 도구 호출, 내부 LLM 호출)에 지표를 연결합니다.
3. `dataset.evals_iterator()`가 테스트 실행을 열고 골든을 한 번에 하나씩 내어 줍니다.
4. 루프 안에서 추적되는 앱을 호출합니다. 지표가 연결된 채 내보내진 각 스팬은 테스트 케이스 하나로 점수가 매겨지므로, 앱을 한 번 실행할 때 여러 테스트 케이스가 생깁니다.
5. 추적 + 스팬별 테스트 케이스 + 지표 점수가 하나의 테스트 실행으로 함께 업로드됩니다.

```mermaid
sequenceDiagram
    participant You as Your loop
    participant Eval as Evals iterator
    participant App as Traced LLM app
    participant Metrics as Component metrics

    You->>Eval: Open a test run over the dataset
    loop For each golden
        Eval-->>You: yield golden
        You->>App: call with golden.input
        App-->>Eval: trace with metric-attached spans
        Eval->>Metrics: score each span test case
        Metrics-->>Eval: per-span scores
    end
    Eval-->>You: upload test run with traces + scores
```

같은 루프에서 범위를 섞을 수 있습니다. 전체 에이전트 경로에 점수를 매기려면 `metrics=[...]`에 [궤적 지표](evaluation-trajectory-based-llm-evals.md)를 전달하고, 구성 요소에 점수를 매기려면 개별 스팬에 지표를 연결하세요. 둘 다 같은 테스트 실행으로 들어갑니다.

## 단계별 안내

### 데이터셋 만들기

`deepeval`의 [데이터셋](evaluation-datasets.md)은 테스트 케이스의 전 단계인 [`Golden`](evaluation-datasets.md#what-are-goldens)을 저장합니다. 평가 시점에 골든을 순회하며 각각에 대해 LLM 앱을 실행하면, 프레임워크가 내보내진 각 스팬에서 테스트 케이스를 만듭니다.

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

기술 스택에 맞게 AI 에이전트를 계측하세요. 연결한 구성 요소 지표가 내부 스팬에 점수를 매길 수 있도록 루프가 골든마다 추적 하나를 포착합니다.

<!-- -->

=== "Python"

    각 통합은 **Async**(기본값, 가장 빠름)와 **Sync** 방식을 제공합니다.

    - **Async**는 `evals_iterator()`의 기본 비동기 디스패치를 유지하고, 각 호출을 `asyncio.create_task(...)` + `dataset.evaluate(task)`로 감싸 골든이 동시에 실행되게 합니다.
    - **Sync**는 `AsyncConfig(run_async=False)`를 전달하고 루프 본문을 한 번에 골든 하나씩 실행합니다. 디버깅, 속도 제한이 있는 공급자, 또는 (일부 Jupyter 환경처럼) asyncio가 방해가 되는 곳에서 유용합니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Manual Instrumentation"

        최상위 함수를 `@observe`로 감싸고, `update_current_trace(...)`로 추적 수준 필드를 설정하고, 평가하려는 내부 함수도 `@observe`로 감싸세요. `@observe`에 `metrics=[...]`를 전달하고 `update_current_span(test_case=...)`으로 테스트 케이스를 등록해 구성 요소 지표를 연결합니다.

        <!-- -->

        === "Async"

            ```python title="main.py"
            import asyncio
            from deepeval.tracing import observe, update_current_span, update_current_trace
            from deepeval.test_case import LLMTestCase
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            @observe()
            async def my_ai_agent(query: str) -> str:
                chunks = await retrieve(query)
                answer = await generate(query, chunks)
                update_current_trace(input=query, output=answer)
                return answer

            @observe()
            async def retrieve(query: str) -> list[str]:
                return ["..."]

            @observe(metrics=[AnswerRelevancyMetric()])
            async def generate(query: str, chunks: list[str]) -> str:
                response = "..."  # await your LLM call here with `query` and `chunks`
                update_current_span(
                    test_case=LLMTestCase(input=query, actual_output=response, retrieval_context=chunks),
                )
                return response

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(my_ai_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="main.py"
            from deepeval.evaluate import AsyncConfig
            from deepeval.tracing import observe, update_current_span, update_current_trace
            from deepeval.test_case import LLMTestCase
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            @observe()
            def my_ai_agent(query: str) -> str:
                chunks = retrieve(query)
                answer = generate(query, chunks)
                update_current_trace(input=query, output=answer)
                return answer

            @observe()
            def retrieve(query: str) -> list[str]:
                return ["..."]

            @observe(metrics=[AnswerRelevancyMetric()])
            def generate(query: str, chunks: list[str]) -> str:
                response = "..."  # call your LLM here with `query` and `chunks`
                update_current_span(
                    test_case=LLMTestCase(input=query, actual_output=response, retrieval_context=chunks),
                )
                return response

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                my_ai_agent(golden.input)
            ```

        <!-- -->

        같은 패턴이 검색기, 도구 래퍼, 하위 에이전트 등 `@observe`가 붙은 모든 함수에서 동작합니다. 전체 기능은 [추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        `create_agent`로 에이전트를 만든 다음, 루프 안에서 `invoke` / `ainvoke` 메서드에 `deepeval`의 `CallbackHandler`를 전달합니다. `next_llm_span(...)`으로 다음 LLM 호출에 쓸 구성 요소 지표를 준비합니다. `CallbackHandler`는 에이전트 실행 중에 LangChain이 여는 첫 번째 LLM 스팬에 이를 적용합니다.

        <!-- -->

        === "Async"

            ```python title="langchain_app.py"
            import asyncio
            from langchain.agents import create_agent
            from deepeval.tracing import next_llm_span
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import AnswerRelevancyMetric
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
                with next_llm_span(metrics=[AnswerRelevancyMetric()]):
                    return await agent.ainvoke(
                        {"messages": [{"role": "user", "content": prompt}]},
                        config={"callbacks": [CallbackHandler()]},
                    )

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="langchain_app.py"
            from langchain.agents import create_agent
            from deepeval.tracing import next_llm_span
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            def multiply(a: int, b: int) -> int:
                """Multiply two numbers."""
                return a * b

            agent = create_agent(
                model="openai:gpt-4o-mini",
                tools=[multiply],
                system_prompt="Be concise.",
            )

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with next_llm_span(metrics=[AnswerRelevancyMetric()]):
                    agent.invoke(
                        {"messages": [{"role": "user", "content": golden.input}]},
                        config={"callbacks": [CallbackHandler()]},
                    )
            ```

        <!-- -->

        `next_llm_span`은 일회성입니다. 에이전트 실행의 첫 번째 LLM 스팬만 지표를 받으므로 `create_agent` 루프 안의 이후 턴에는 점수가 매겨지지 않습니다. 모든 LLM 호출에 점수를 매기려면 루프를 직접 진행하거나(`agent.invoke(...)`마다 `next_llm_span`), `CallbackHandler(metrics=[...])`의 추적 수준 지표로 종단 간 점수를 매기세요. 검색기에는 같은 방식으로 `next_retriever_span(...)`을 사용하고, 결정론적인 도구 호출에는 `next_tool_span(...)` + `update_current_span(...)`을 권장합니다. 전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "LangGraph"

        `StateGraph`를 구성한 다음, 루프 안에서 `invoke` / `ainvoke` 메서드에 `deepeval`의 `CallbackHandler`를 전달합니다. `next_llm_span(...)`으로 다음 LLM 호출에 쓸 구성 요소 지표를 준비합니다. `CallbackHandler`는 그래프 실행 중에 LangGraph가 여는 첫 번째 LLM 스팬에 이를 적용합니다.

        <!-- -->

        === "Async"

            ```python title="langgraph_app.py"
            import asyncio
            from langchain.chat_models import init_chat_model
            from langgraph.graph import StateGraph, MessagesState, START, END
            from deepeval.tracing import next_llm_span
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import AnswerRelevancyMetric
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
                with next_llm_span(metrics=[AnswerRelevancyMetric()]):
                    return await graph.ainvoke(
                        {"messages": [{"role": "user", "content": prompt}]},
                        config={"callbacks": [CallbackHandler()]},
                    )

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_graph(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="langgraph_app.py"
            from langchain.chat_models import init_chat_model
            from langgraph.graph import StateGraph, MessagesState, START, END
            from deepeval.tracing import next_llm_span
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.langchain import CallbackHandler
            from deepeval.metrics import AnswerRelevancyMetric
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

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with next_llm_span(metrics=[AnswerRelevancyMetric()]):
                    graph.invoke(
                        {"messages": [{"role": "user", "content": golden.input}]},
                        config={"callbacks": [CallbackHandler()]},
                    )
            ```

        <!-- -->

        `next_llm_span`은 일회성입니다. 그래프가 내보내는 첫 번째 LLM 스팬만 지표를 받으므로 `chatbot` 노드를 거치는 이후 루프 턴에는 점수가 매겨지지 않습니다. 모든 LLM 호출에 점수를 매기려면 루프를 직접 진행하거나(`graph.invoke(...)`마다 `next_llm_span`), `CallbackHandler(metrics=[...])`의 추적 수준 지표로 종단 간 점수를 매기세요. 전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        `from openai import OpenAI`를 `from deepeval.openai import OpenAI`(또는 `AsyncOpenAI`)로 그대로 바꿉니다. 모든 `chat.completions.create(...)`, `chat.completions.parse(...)`, `responses.create(...)` 호출이 LLM 스팬이 됩니다. 구성 요소 지표를 준비하려면 호출을 `with trace(llm_span_context=LlmSpanContext(metrics=[...])):`로 감싸세요.

        <!-- -->

        === "Async"

            ```python title="openai_app.py"
            import asyncio
            from deepeval.openai import AsyncOpenAI
            from deepeval.tracing import trace, LlmSpanContext
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            client = AsyncOpenAI()

            async def call_openai(prompt: str):
                with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
                    return await client.chat.completions.create(
                        model="gpt-4o",
                        messages=[{"role": "user", "content": prompt}],
                    )

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(call_openai(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="openai_app.py"
            from deepeval.openai import OpenAI
            from deepeval.tracing import trace, LlmSpanContext
            from deepeval.evaluate import AsyncConfig
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            client = OpenAI()

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
                    client.chat.completions.create(
                        model="gpt-4o",
                        messages=[{"role": "user", "content": golden.input}],
                    )
            ```

        <!-- -->

        스트리밍과 도구 호출은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "Pydantic AI"

        `Agent`의 `instrument` 키워드에 `DeepEvalInstrumentationSettings()`를 전달합니다. Pydantic이 다음에 내보내는 스팬에 쓸 구성 요소 지표를 `next_llm_span(...)`(LLM 호출)이나 `next_agent_span(...)`(에이전트 스팬)으로 준비합니다.

        <!-- -->

        === "Async"

            ```python title="pydanticai_agent.py"
            import asyncio
            from pydantic_ai import Agent
            from deepeval.tracing import next_llm_span
            from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            agent = Agent(
                "openai:gpt-4.1",
                system_prompt="Be concise.",
                instrument=DeepEvalInstrumentationSettings(),
            )

            async def run_agent(prompt: str):
                with next_llm_span(metrics=[AnswerRelevancyMetric()]):
                    return await agent.run(prompt)

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="pydanticai_agent.py"
            from pydantic_ai import Agent
            from deepeval.tracing import next_llm_span
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            agent = Agent(
                "openai:gpt-4.1",
                system_prompt="Be concise.",
                instrument=DeepEvalInstrumentationSettings(),
            )

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with next_llm_span(metrics=[AnswerRelevancyMetric()]):
                    agent.run_sync(golden.input)
            ```

        <!-- -->

        전체 기능은 [Pydantic AI 통합](../integrations/frameworks/pydanticai.md)을 참고하세요.

    === "AgentCore"

        에이전트를 만들기 전에 `instrument_agentcore()`를 호출합니다. 같은 호출이 AgentCore 안에서 실행되는 [Strands](https://strandsagents.com/) 에이전트도 계측합니다. AgentCore가 다음에 내보내는 스팬에 쓸 구성 요소 지표를 `next_agent_span(...)`이나 `next_llm_span(...)`으로 준비합니다.

        <!-- -->

        === "Async"

            ```python title="agentcore_agent.py"
            import asyncio
            from strands import Agent
            from deepeval.tracing import next_agent_span
            from deepeval.integrations.agentcore import instrument_agentcore
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_agentcore()

            agent = Agent(model="amazon.nova-lite-v1:0")

            async def run_agent(prompt: str):
                with next_agent_span(metrics=[TaskCompletionMetric()]):
                    return await agent.invoke_async(prompt)

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="agentcore_agent.py"
            from strands import Agent
            from deepeval.tracing import next_agent_span
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.agentcore import instrument_agentcore
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_agentcore()

            agent = Agent(model="amazon.nova-lite-v1:0")

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with next_agent_span(metrics=[TaskCompletionMetric()]):
                    agent(golden.input)
            ```

        <!-- -->

        전체 기능(`BedrockAgentCoreApp` 진입점 패턴 포함)은 [AgentCore 통합](https://deepeval.com/integrations/frameworks/agentcore)을 참고하세요.

    === "Strands"

        Strands 에이전트를 호출하기 전에 `instrument_strands()`를 호출합니다(AgentCore에서 호스팅되는 Strands에는 대신 AgentCore 탭을 사용하세요). Strands가 다음에 내보내는 스팬에 쓸 구성 요소 지표를 `next_agent_span(...)`이나 `next_llm_span(...)`으로 준비합니다.

        <!-- -->

        === "Async"

            ```python title="strands_agent.py"
            import asyncio
            from strands import Agent
            from strands.models.openai import OpenAIModel
            from deepeval.tracing import next_agent_span
            from deepeval.integrations.strands import instrument_strands
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_strands()

            agent = Agent(
                model=OpenAIModel(model_id="gpt-4o-mini"),
                system_prompt="You are a helpful assistant.",
            )

            async def run_agent(prompt: str):
                with next_agent_span(metrics=[TaskCompletionMetric()]):
                    return await agent.invoke_async(prompt)

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="strands_agent.py"
            from strands import Agent
            from strands.models.openai import OpenAIModel
            from deepeval.tracing import next_agent_span
            from deepeval.evaluate import AsyncConfig
            from deepeval.integrations.strands import instrument_strands
            from deepeval.metrics import TaskCompletionMetric
            ...

            instrument_strands()

            agent = Agent(
                model=OpenAIModel(model_id="gpt-4o-mini"),
                system_prompt="You are a helpful assistant.",
            )

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with next_agent_span(metrics=[TaskCompletionMetric()]):
                    agent(golden.input)
            ```

        <!-- -->

        전체 기능은 [Strands 통합](https://deepeval.com/integrations/frameworks/strands)을 참고하세요.

    === "Anthropic"

        `from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`(또는 `AsyncAnthropic`)으로 그대로 바꿉니다. 호출의 LLM 스팬에 쓸 구성 요소 지표를 준비하려면 호출을 `with trace(llm_span_context=LlmSpanContext(metrics=[...])):`로 감싸세요.

        <!-- -->

        === "Async"

            ```python title="anthropic_app.py"
            import asyncio
            from deepeval.anthropic import AsyncAnthropic
            from deepeval.tracing import trace, LlmSpanContext
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            client = AsyncAnthropic()

            async def call_claude(prompt: str):
                with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
                    return await client.messages.create(
                        model="claude-sonnet-4-5",
                        max_tokens=1024,
                        messages=[{"role": "user", "content": prompt}],
                    )

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(call_claude(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="anthropic_app.py"
            from deepeval.anthropic import Anthropic
            from deepeval.tracing import trace, LlmSpanContext
            from deepeval.evaluate import AsyncConfig
            from deepeval.metrics import AnswerRelevancyMetric
            ...

            client = Anthropic()

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with trace(llm_span_context=LlmSpanContext(metrics=[AnswerRelevancyMetric()])):
                    client.messages.create(
                        model="claude-sonnet-4-5",
                        max_tokens=1024,
                        messages=[{"role": "user", "content": golden.input}],
                    )
            ```

        <!-- -->

        스트리밍과 도구 사용은 [Anthropic 통합](../integrations/frameworks/anthropic.md)을 참고하세요.

    === "LlamaIndex"

        LlamaIndex의 계측 디스패처에 `deepeval`의 이벤트 핸들러를 등록합니다. `with trace(...)` 안에서 `AgentSpanContext`로 에이전트 스팬에(또는 `LlmSpanContext`로 다음 LLM 스팬에) 쓸 구성 요소 지표를 준비합니다. `agent.run(...)`은 비동기 전용이므로 동기 방식은 `asyncio.run(...)`을 사용합니다.

        <!-- -->

        === "Async"

            ```python title="llamaindex_agent.py"
            import asyncio
            from llama_index.llms.openai import OpenAI
            from llama_index.core.agent import FunctionAgent
            import llama_index.core.instrumentation as instrument
            from deepeval.tracing import trace, AgentSpanContext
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

            async def run_agent(prompt: str):
                with trace(agent_span_context=AgentSpanContext(metrics=[TaskCompletionMetric()])):
                    return await agent.run(prompt)

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_agent(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="llamaindex_agent.py"
            import asyncio
            from llama_index.llms.openai import OpenAI
            from llama_index.core.agent import FunctionAgent
            import llama_index.core.instrumentation as instrument
            from deepeval.tracing import trace, AgentSpanContext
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

            async def run_agent(prompt: str):
                with trace(agent_span_context=AgentSpanContext(metrics=[TaskCompletionMetric()])):
                    return await agent.run(prompt)

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                asyncio.run(run_agent(golden.input))
            ```

        <!-- -->

        전체 기능은 [LlamaIndex 통합](https://deepeval.com/integrations/frameworks/llamaindex)을 참고하세요.

    === "OpenAI Agents"

        `DeepEvalTracingProcessor`를 한 번 등록한 다음, `deepeval`의 `Agent`와 `function_tool` 심으로 에이전트를 만듭니다. 구성 요소 지표는 `Agent`(에이전트 스팬에는 `agent_metrics`, LLM 스팬에는 `llm_metrics`)와 `@function_tool`(도구 스팬)에 직접 연결합니다.

        <!-- -->

        === "Async"

            ```python title="openai_agents_app.py"
            import asyncio
            from agents import Runner, add_trace_processor
            from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
            from deepeval.metrics import TaskCompletionMetric, AnswerRelevancyMetric, GEval
            from deepeval.test_case import LLMTestCaseParams
            ...

            add_trace_processor(DeepEvalTracingProcessor())

            @function_tool(metrics=[GEval(
                name="Helpful Weather Lookup",
                criteria="Output must be a clear weather summary for the requested city.",
                evaluation_params=[LLMTestCaseParams.INPUT, LLMTestCaseParams.ACTUAL_OUTPUT],
            )])
            def get_weather(city: str) -> str:
                return f"It's always sunny in {city}!"

            agent = Agent(
                name="weather_agent",
                instructions="Answer weather questions concisely.",
                tools=[get_weather],
                agent_metrics=[TaskCompletionMetric()],
                llm_metrics=[AnswerRelevancyMetric()],
            )

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(Runner.run(agent, golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="openai_agents_app.py"
            from agents import Runner, add_trace_processor
            from deepeval.evaluate import AsyncConfig
            from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool
            from deepeval.metrics import TaskCompletionMetric, AnswerRelevancyMetric, GEval
            from deepeval.test_case import LLMTestCaseParams
            ...

            add_trace_processor(DeepEvalTracingProcessor())

            @function_tool(metrics=[GEval(
                name="Helpful Weather Lookup",
                criteria="Output must be a clear weather summary for the requested city.",
                evaluation_params=[LLMTestCaseParams.INPUT, LLMTestCaseParams.ACTUAL_OUTPUT],
            )])
            def get_weather(city: str) -> str:
                return f"It's always sunny in {city}!"

            agent = Agent(
                name="weather_agent",
                instructions="Answer weather questions concisely.",
                tools=[get_weather],
                agent_metrics=[TaskCompletionMetric()],
                llm_metrics=[AnswerRelevancyMetric()],
            )

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                Runner.run_sync(agent, golden.input)
            ```

        <!-- -->

        `agent_metrics`는 (하위 에이전트로의 핸드오프를 포함해) 모든 실행에 적용됩니다. 전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Google ADK"

        `LlmAgent`를 만들기 전에 `instrument_google_adk()`를 한 번 호출합니다. Google ADK가 다음에 내보내는 스팬에 쓸 구성 요소 지표를 `next_agent_span(...)`이나 `next_llm_span(...)`으로 준비합니다. ADK의 `runner.run_async(...)`는 비동기 전용이므로 동기 방식은 `asyncio.run(...)`을 사용합니다.

        <!-- -->

        === "Async"

            ```python title="google_adk_agent.py"
            import asyncio
            from google.adk.agents import LlmAgent
            from google.adk.runners import InMemoryRunner
            from google.genai import types
            from deepeval.tracing import next_agent_span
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

            async def run_with_metric(prompt: str) -> str:
                with next_agent_span(metrics=[TaskCompletionMetric()]):
                    return await run_agent(prompt)

            for golden in dataset.evals_iterator():
                task = asyncio.create_task(run_with_metric(golden.input))
                dataset.evaluate(task)
            ```

        === "Sync"

            ```python title="google_adk_agent.py"
            import asyncio
            from google.adk.agents import LlmAgent
            from google.adk.runners import InMemoryRunner
            from google.genai import types
            from deepeval.tracing import next_agent_span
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

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                with next_agent_span(metrics=[TaskCompletionMetric()]):
                    asyncio.run(run_agent(golden.input))
            ```

        <!-- -->

        전체 기능은 [Google ADK 통합](https://deepeval.com/integrations/frameworks/google-adk)을 참고하세요.

    === "CrewAI"

        `instrument_crewai()`를 한 번 호출한 다음, `deepeval`의 `Crew`, `Agent`, `LLM`, `@tool` 심으로 크루를 만듭니다. 구성 요소 지표는 `Agent`(에이전트 스팬), `LLM`(LLM 스팬), `@tool`(도구 스팬)에 직접 연결합니다.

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
                metrics=[TaskCompletionMetric()],
            )
            answer_task = Task(
                description="{question}",
                expected_output="An accurate, concise answer.",
                agent=tutor,
            )
            crew = Crew(agents=[tutor], tasks=[answer_task])

            for golden in dataset.evals_iterator():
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
                metrics=[TaskCompletionMetric()],
            )
            task = Task(
                description="{question}",
                expected_output="An accurate, concise answer.",
                agent=tutor,
            )
            crew = Crew(agents=[tutor], tasks=[task])

            for golden in dataset.evals_iterator(async_config=AsyncConfig(run_async=False)):
                crew.kickoff({"question": golden.input})
            ```

        <!-- -->

        (`LLM`과 `@tool` 지표 연결을 포함한) 전체 기능은 [CrewAI 통합](https://deepeval.com/integrations/frameworks/crewai)을 참고하세요.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "Manual Instrumentation"

        최상위 함수를 `observe`로 감싸고, `updateCurrentTrace(...)`로 추적 수준 필드를 설정하고, 평가하려는 내부 함수도 `observe`로 감싸세요. `observe`에 `metrics`를 전달하고 `updateCurrentSpan({ testCase })`으로 테스트 케이스를 등록해 구성 요소 지표를 연결합니다.

        ```typescript title="main.ts"
        import {
          observe,
          updateCurrentSpan,
          updateCurrentTrace,
        } from "deepeval/tracing";
        ...

        const retrieve = observe({
          type: "retriever",
          fn: async (query: string): Promise<string[]> => ["..."],
        });

        const generate = observe({
          type: "llm",
          metrics: [new AnswerRelevancyMetric()],
          fn: async (query: string, chunks: string[]): Promise<string> => {
            const response = "..."; // await your LLM call here with `query` and `chunks`
            updateCurrentSpan({
              testCase: new LLMTestCase({
                input: query,
                actualOutput: response,
                retrievalContext: chunks,
              }),
            });
            return response;
          },
        });

        const myAiAgent = observe({
          type: "agent",
          fn: async (query: string): Promise<string> => {
            const chunks = await retrieve(query);
            const answer = await generate(query, chunks);
            updateCurrentTrace({ input: query, output: answer });
            return answer;
          },
        });

        for await (const golden of dataset.evalsIterator()) {
          await myAiAgent((golden as Golden).input);
        }
        ```

        같은 패턴이 검색기, 도구 래퍼, 하위 에이전트 등 관찰되는 모든 함수에서 동작합니다. 전체 기능은 [추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        `createAgent`로 에이전트를 만든 다음, `invoke` 메서드에 `deepeval`의 `DeepEvalCallbackHandler`를 전달합니다. `nextLlmSpan(...)`으로 다음 LLM 호출에 쓸 구성 요소 지표를 준비합니다. 핸들러는 에이전트 실행 중에 LangChain이 여는 첫 번째 LLM 스팬에 이를 적용합니다.

        ```typescript title="langchain-agent.ts"
        ...

        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          tools: [multiply],
          systemPrompt: "Be concise.",
        });

        const handler = new DeepEvalCallbackHandler({});

        const ask = (prompt: string) =>
          agent.invoke(
            { messages: [{ role: "user", content: prompt }] },
            { callbacks: [handler] },
          );

        for await (const golden of dataset.evalsIterator()) {
          await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
            ask((golden as Golden).input),
          );
        }
        ```

        `nextLlmSpan`은 일회성입니다. 에이전트 실행의 첫 번째 LLM 스팬만 지표를 받으므로 `createAgent` 루프 안의 이후 턴에는 점수가 매겨지지 않습니다. 모든 LLM 호출에 점수를 매기려면 `setTracingContext({ llmSpanContext: { metrics: [...] } }, ...)`를 사용하거나, `evalsIterator`의 추적 수준 지표로 종단 간 점수를 매기세요. 검색기에는 같은 방식으로 `nextRetrieverSpan(...)`을 사용하고, 결정론적인 도구 호출에는 도구 본문 안의 `updateCurrentSpan(...)`을 권장합니다. 전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "Mastra"

        `Mastra` 인스턴스의 `Observability` 구성에 `DeepEvalExporter`를 등록한 다음, `nextLlmSpan(...)`으로 다음 LLM 호출에 쓸 구성 요소 지표를 준비합니다.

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

        for await (const golden of dataset.evalsIterator()) {
          await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
            mastra.getAgent("weatherAgent").generate((golden as Golden).input),
          );
        }
        ```

        Mastra의 `MODEL_GENERATION` 스팬은 LLM 스팬으로, 도구 호출은 도구 스팬으로 들어오므로 `nextToolSpan(...)`도 같은 방식으로 동작합니다. 전체 기능은 [Mastra 통합](https://deepeval.com/integrations/frameworks/mastra)을 참고하세요.

    === "LangGraph"

        `StateGraph`를 구성한 다음, `invoke` 메서드에 `deepeval`의 `DeepEvalCallbackHandler`를 전달합니다. `nextLlmSpan(...)`으로 다음 LLM 호출에 쓸 구성 요소 지표를 준비합니다. 핸들러는 그래프가 내보내는 첫 번째 LLM 스팬에 이를 적용합니다.

        ```typescript title="langgraph-agent.ts"
        ...

        const graph = new StateGraph(MessagesAnnotation)
          .addNode("chatbot", chatbot)
          .addEdge(START, "chatbot")
          .addEdge("chatbot", END)
          .compile();

        const handler = new DeepEvalCallbackHandler({});

        const ask = (prompt: string) =>
          graph.invoke(
            { messages: [{ role: "user", content: prompt }] },
            { callbacks: [handler] },
          );

        for await (const golden of dataset.evalsIterator()) {
          await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
            ask((golden as Golden).input),
          );
        }
        ```

        `nextLlmSpan`은 일회성입니다. 그래프가 내보내는 첫 번째 LLM 스팬만 지표를 받으므로 `chatbot` 노드를 거치는 이후 루프 턴에는 점수가 매겨지지 않습니다. 전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        이미 만드는 클라이언트에 `instrumentOpenAI(client)`를 한 번 호출합니다. 모든 `chat.completions.create(...)`, `chat.completions.parse(...)`, `responses.create(...)` 호출이 LLM 스팬이 됩니다. `nextLlmSpan(...)`으로 호출 하나에 쓸 구성 요소 지표를 준비합니다.

        ```typescript title="openai-app.ts"
        ...

        const client = new OpenAI();
        instrumentOpenAI(client);

        const respond = (prompt: string) =>
          client.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "user", content: prompt }],
          });

        for await (const golden of dataset.evalsIterator()) {
          await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
            respond((golden as Golden).input),
          );
        }
        ```

        도구 호출과 범위 전체에 적용되는 `LlmSpanContext`는 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "OpenAI Agents"

        Agents SDK에 `DeepEvalTracingProcessor`를 한 번 등록한 다음, `nextLlmSpan(...)`으로 다음 LLM 호출에(또는 `nextAgentSpan(...)`으로 에이전트 스팬에) 쓸 구성 요소 지표를 준비합니다.

        ```typescript title="openai-agents-app.ts"
        ...

        addTraceProcessor(new DeepEvalTracingProcessor());

        const agent = new Agent({
          name: "weatherAgent",
          instructions: "Answer weather questions concisely.",
          model: "gpt-4o-mini",
          tools: [getWeather],
        });

        for await (const golden of dataset.evalsIterator()) {
          await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
            run(agent, (golden as Golden).input),
          );
        }
        ```

        전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Vercel AI SDK"

        `configureAiSdkTracing(...)`을 한 번 호출하고, 추적하려는 모든 호출의 `telemetry`에 있는 `@ai-sdk/otel`의 `OpenTelemetry` 통합에 그 트레이서를 전달한 다음, `nextLlmSpan(...)`으로 구성 요소 지표를 준비합니다.

        ```typescript title="ai-sdk-agent.ts"
        ...

        const telemetry = {
          integrations: [
            new OpenTelemetry({ tracer: configureAiSdkTracing({ name: "weather-app" }) }),
          ],
        };

        const ask = (prompt: string) =>
          generateText({
            model: openai("gpt-4o-mini"),
            prompt,
            telemetry,
          });

        for await (const golden of dataset.evalsIterator()) {
          await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
            ask((golden as Golden).input),
          );
        }
        ```

        AI SDK는 루트가 생성 호출 자체이므로 에이전트 스팬을 내보내지 않습니다. 따라서 `nextLlmSpan` / `nextToolSpan` / `nextRetrieverSpan`으로 지표를 준비하거나 실행에 종단 간으로 점수를 매기세요. 전체 기능은 [Vercel AI SDK 통합](https://deepeval.com/integrations/frameworks/ai-sdk)을 참고하세요.

    <!-- -->

=== "Python"

    `evals_iterator()`에는 선택적 매개변수가 **6개** 있습니다.

    - [선택 사항] `metrics`: **추적** 수준에 적용되는 `BaseMetric`의 리스트입니다. 순수한 구성 요소 수준 실행에서는 비워 두세요. 구성 요소 지표는 이미 스팬에 있습니다. 전체 에이전트 경로에도 점수를 매기려면 여기에 [궤적 지표](evaluation-trajectory-based-llm-evals.md)를 전달하세요.
    - [선택 사항] `identifier`: Confident AI에서 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `async_config`: 동시성을 제어하는 `AsyncConfig`입니다. [비동기 구성](evaluation-flags-and-configs.md#async-configs)을 참고하세요.
    - [선택 사항] `display_config`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `error_config`: 오류 처리를 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.
    - [선택 사항] `cache_config`: 캐싱을 제어하는 `CacheConfig`입니다. [캐시 구성](evaluation-flags-and-configs.md#cache-configs)을 참고하세요.

=== "TypeScript"

    `evalsIterator()`에는 선택적 매개변수가 **5개** 있으며, 모두 단일 옵션 객체로 전달합니다.

    - [선택 사항] `metrics`: **추적** 수준에 적용되는 `BaseMetric`의 배열입니다. 순수한 구성 요소 수준 실행에서는 비워 두세요. 구성 요소 지표는 이미 스팬에 있습니다. 전체 에이전트 경로에도 점수를 매기려면 여기에 [궤적 지표](evaluation-trajectory-based-llm-evals.md)를 전달하세요.
    - [선택 사항] `identifier`: Confident AI에서 이 테스트 실행에 붙이는 문자열 레이블입니다.
    - [선택 사항] `hyperparameters`: 이 출력을 만들어 낸 모델, 프롬프트, 설정입니다. [하이퍼파라미터](#hyperparameters)를 참고하세요.
    - [선택 사항] `displayConfig`: 콘솔 출력을 제어하는 `DisplayConfig`입니다. [표시 구성](evaluation-flags-and-configs.md#display-configs)을 참고하세요.
    - [선택 사항] `errorConfig`: 오류 처리를 제어하는 `ErrorConfig`입니다. [오류 구성](evaluation-flags-and-configs.md#error-configs)을 참고하세요.

    `evalsIterator()`는 비동기 제너레이터이므로 항상 동시에 실행됩니다. 동기 방식도, 구성할 `asyncConfig`도 없습니다.

<!-- -->

이터레이터의 모든 실행은 디스크에 스냅샷으로 저장되므로, 인수 없이 `deepeval inspect`를 실행하면 스팬별 점수와 지표 이유가 있는 추적 트리 TUI에서 열 수 있습니다. 자세한 내용은 [inspect 레퍼런스](command-line-interface.md#inspect)를 참고하세요.

CLI로 Confident AI에 로그인하면 테스트 실행과 추적이 그곳에도 나타납니다.

<!-- -->

=== "Python"

    ```bash
    deepeval login
    ```

=== "TypeScript"

    ```bash
    npx deepeval login
    ```

<!-- -->

[Confident AI의 스팬 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 추적의 모든 스팬에서 구성 요소 수준 점수를 조사합니다.

!!! tip "더 나아가기"
    - **전체 궤적에도 점수를 매기려면?** 구성 요소 지표는 **스팬**에 있습니다. 전체 사슬도 평가하려면 `metrics=[...]`에 [궤적 지표](evaluation-trajectory-based-llm-evals.md)를 전달하세요. 두 범위가 같은 테스트 실행에 공존합니다.
    - **더 깊은 통합 API.** 각 통합은 더 많은 기능(하위 에이전트 핸드오프, 검색기 채점, 스팬 컨텍스트 사용자 지정)을 제공합니다. 사용하는 스택의 [통합 문서](../integrations/frameworks/openai.md)를 읽고 무엇을 더 사용할 수 있는지 확인하세요.

## 하위 에이전트 평가하기

멀티 에이전트 시스템에서는 위임, 핸드오프, 중첩 호출 같은 모든 하위 에이전트 호출이 추적 안에 자체 **에이전트 스팬**을 내보냅니다. 하위 에이전트를 따로 평가하려면 추적 대신 해당 에이전트 스팬에 지표를 연결하세요.

<!-- -->

=== "Python"

    !!! note "Note"
        아래에는 에이전트 스팬을 내보내는 통합만 나와 있습니다. OpenAI와 Anthropic 클라이언트는 에이전트 스팬을 내보내지 않고 LLM 스팬만 만들며, 이는 대신 `LlmSpanContext`로 지정할 수 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Manual Instrumentation"

        하위 에이전트를 `@observe(type="agent")`로 표시하고 `metrics=[...]`를 전달합니다.

        ```python title="main.py"
        from deepeval.tracing import observe, update_current_trace
        from deepeval.metrics import TaskCompletionMetric
        ...

        @observe()
        def supervisor_agent(query: str) -> str:
            research = research_agent(query)
            answer = "..."  # synthesize final answer here
            update_current_trace(input=query, output=answer)
            return answer

        @observe(type="agent", metrics=[TaskCompletionMetric()])
        def research_agent(query: str) -> str:
            return "..."  # your sub-agent implementation
        ```

    === "LangChain"

        `next_agent_span(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. `CallbackHandler`는 실행 중에 다음으로 열리는 에이전트 스팬에 이를 적용합니다.

        ```python title="langchain_app.py"
        from deepeval.tracing import next_agent_span
        from deepeval.integrations.langchain import CallbackHandler
        from deepeval.metrics import TaskCompletionMetric
        ...

        def run_agent(prompt: str):
            with next_agent_span(metrics=[TaskCompletionMetric()]):
                return agent.invoke(
                    {"messages": [{"role": "user", "content": prompt}]},
                    config={"callbacks": [CallbackHandler()]},
                )
        ```

        `next_llm_span`과 마찬가지로 일회성입니다. 실행의 첫 번째 에이전트 스팬만 지표를 받습니다.

    === "LangGraph"

        `next_agent_span(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. `CallbackHandler`는 그래프 실행 중에 다음으로 열리는 에이전트 스팬(예: 하위 에이전트 노드나 서브그래프)에 이를 적용합니다.

        ```python title="langgraph_app.py"
        from deepeval.tracing import next_agent_span
        from deepeval.integrations.langchain import CallbackHandler
        from deepeval.metrics import TaskCompletionMetric
        ...

        def run_graph(prompt: str):
            with next_agent_span(metrics=[TaskCompletionMetric()]):
                return graph.invoke(
                    {"messages": [{"role": "user", "content": prompt}]},
                    config={"callbacks": [CallbackHandler()]},
                )
        ```

        `next_llm_span`과 마찬가지로 일회성입니다. 그래프 실행의 첫 번째 에이전트 스팬만 지표를 받습니다.

    === "Pydantic AI"

        `next_agent_span(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. 위임과 핸드오프는 자체 에이전트 스팬으로 중첩됩니다.

        ```python title="pydanticai_agent.py"
        from deepeval.tracing import next_agent_span
        from deepeval.metrics import TaskCompletionMetric
        ...

        async def run_agent(prompt: str):
            with next_agent_span(metrics=[TaskCompletionMetric()]):
                return await agent.run(prompt)
        ```

    === "AgentCore"

        `next_agent_span(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다.

        ```python title="agentcore_agent.py"
        from deepeval.tracing import next_agent_span
        from deepeval.metrics import TaskCompletionMetric
        ...

        def run_agent(prompt: str):
            with next_agent_span(metrics=[TaskCompletionMetric()]):
                return invoke({"prompt": prompt})
        ```

    === "Strands"

        `next_agent_span(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다.

        ```python title="strands_agent.py"
        from deepeval.metrics import TaskCompletionMetric
        from deepeval.tracing import next_agent_span
        ...

        def run_agent(prompt: str):
            with next_agent_span(metrics=[TaskCompletionMetric()]):
                return agent(prompt)
        ```

    === "LlamaIndex"

        `with trace(...)` 안에서 `AgentSpanContext(metrics=[...])`로 에이전트 스팬에 쓸 지표를 준비합니다.

        ```python title="llamaindex_agent.py"
        from deepeval.tracing import trace, AgentSpanContext
        from deepeval.metrics import TaskCompletionMetric
        ...

        async def run_agent(prompt: str):
            with trace(agent_span_context=AgentSpanContext(metrics=[TaskCompletionMetric()])):
                return await agent.run(prompt)
        ```

    === "OpenAI Agents"

        하위 에이전트의 `Agent` 심에 `agent_metrics=[...]`를 연결합니다. 핸드오프를 통해 도달한 경우를 포함해 모든 실행에서 그 에이전트의 스팬에 점수를 매깁니다.

        ```python title="openai_agents_app.py"
        from deepeval.openai_agents import Agent
        from deepeval.metrics import TaskCompletionMetric, AnswerRelevancyMetric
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

    === "Google ADK"

        `next_agent_span(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다.

        ```python title="google_adk_agent.py"
        from deepeval.tracing import next_agent_span
        from deepeval.metrics import TaskCompletionMetric
        ...

        async def run_agent_with_metric(prompt: str):
            with next_agent_span(metrics=[TaskCompletionMetric()]):
                return await run_agent(prompt)
        ```

    === "CrewAI"

        특정 `Agent` 심에 `metrics=[...]`를 연결합니다. 크루의 나머지와 관계없이 모든 실행에서 그 에이전트의 스팬에 점수를 매깁니다.

        ```python title="crewai_app.py"
        from deepeval.integrations.crewai import Agent
        from deepeval.metrics import TaskCompletionMetric
        ...

        reporter = Agent(
            role="Weather Reporter",
            goal="Provide accurate weather information.",
            backstory="An experienced meteorologist.",
            tools=[get_weather],
            metrics=[TaskCompletionMetric()],
        )
        ```

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "Manual Instrumentation"

        하위 에이전트를 `observe({ type: "agent" })`로 표시하고 `metrics`를 전달합니다.

        ```typescript title="main.ts"
        ...

        const researchAgent = observe({
          type: "agent",
          metrics: [new TaskCompletionMetric()],
          fn: async (query: string): Promise<string> => {
            return "..."; // your sub-agent implementation
          },
        });

        const supervisorAgent = observe({
          fn: async (query: string): Promise<string> => {
            await researchAgent(query);
            const answer = "..."; // synthesize final answer here
            updateCurrentTrace({ input: query, output: answer });
            return answer;
          },
        });
        ```

        중첩된 모든 `observe` 호출은 자체 스팬이 되므로, 하위 에이전트에 연결한 지표는 그 하위 에이전트에만 점수를 매깁니다.

    === "LangChain"

        `nextAgentSpan(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. `DeepEvalCallbackHandler`는 실행 중에 다음으로 열리는 에이전트 스팬에 이를 적용합니다.

        ```typescript title="langchain-agent.ts"
        ...

        const runAgent = (prompt: string) =>
          nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () => ask(prompt));
        ```

        `nextLlmSpan`과 마찬가지로 일회성입니다. 실행의 첫 번째 에이전트 스팬, 즉 `invoke(...)`가 여는 루트 스팬만 지표를 받습니다.

    === "Mastra"

        `nextAgentSpan(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. Mastra의 `AGENT_RUN`과 `WORKFLOW_RUN` 스팬은 모두 에이전트 스팬으로 들어오므로, 하위 에이전트나 워크플로 단계에 따로 점수를 매깁니다.

        ```typescript title="mastra-agent.ts"
        ...

        const runAgent = (prompt: string) =>
          nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () =>
            mastra.getAgent("weatherAgent").generate(prompt),
          );
        ```

    === "LangGraph"

        `nextAgentSpan(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. `DeepEvalCallbackHandler`는 그래프 실행 중에 다음으로 열리는 에이전트 스팬에 이를 적용합니다.

        ```typescript title="langgraph-agent.ts"
        ...

        const runGraph = (prompt: string) =>
          nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () => ask(prompt));
        ```

        `nextLlmSpan`과 마찬가지로 일회성입니다. 그래프 실행의 첫 번째 에이전트 스팬만 지표를 받습니다. 중첩된 그래프 노드는 계층 구조를 위해 기록되지만 자체 에이전트 스팬을 열지는 않으므로, 특정 노드에 점수를 매기려면 해당 서브그래프를 직접 호출해야 합니다.

    === "OpenAI Agents"

        `nextAgentSpan(...)`으로 다음 에이전트 스팬에 쓸 지표를 준비합니다. `DeepEvalTracingProcessor`는 핸드오프를 포함해 `Agent` 호출마다 에이전트 스팬 하나를 엽니다.

        ```typescript title="openai-agents-app.ts"
        ...

        const runAgent = (prompt: string) =>
          nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () =>
            run(agent, prompt),
          );
        ```

        이 역시 일회성입니다. 지표는 나중에 핸드오프로 넘겨받는 에이전트가 아니라 호출한 에이전트에 적용됩니다. 핸드오프 대상에 따로 점수를 매기려면 그 에이전트를 자체 평가로 직접 실행하세요.

    <!-- -->

    Vercel AI SDK는 루트가 생성 호출 자체이므로 여기에 탭이 없습니다. 준비한 지표를 적용할 에이전트 스팬이 없습니다. 이런 실행에는 종단 간으로 또는 `nextLlmSpan` / `nextToolSpan`으로 점수를 매기세요.

<!-- -->

그런 다음 앞에서와 똑같이 평가를 실행합니다. 스크립트에서는 `evals_iterator()`를, [CI/CD에서는](#in-cicd) `assert_test(golden=golden)`을 사용합니다. 지표가 이미 하위 에이전트 스팬에 있으므로 추적 수준 지표는 여기서 선택 사항입니다.

## 하이퍼파라미터

모든 점수가 그것을 만들어 낸 구성과 연결되도록 각 테스트 실행과 함께 모델, 프롬프트, 기타 구성 값을 기록하세요. 값은 `str | int | float` 또는 [`Prompt`](evaluation-prompts.md)여야 합니다.

<!-- -->

=== "Python"

    ```python
    import deepeval

    @deepeval.log_hyperparameters
    def hyperparameters():
        return {"model": "gpt-4.1", "system_prompt": "Be concise."}

    for golden in dataset.evals_iterator():
        my_ai_agent(golden.input)
    ```

=== "TypeScript"

    ```typescript
    const hyperparameters = { model: "gpt-4.1", systemPrompt: "Be concise." };

    for await (const golden of dataset.evalsIterator({ hyperparameters })) {
      await myAiAgent(golden.input);
    }
    ```

<!-- -->

이 값은 테스트 실행과 함께 저장되며, 로그인했다면 테스트 실행이 값을 Confident AI로도 전달합니다.

## CI/CD에서 실행하기

모든 PR에서 구성 요소 수준 평가를 실행하려면 `evals_iterator()`를 `pytest` 테스트 안의 단언으로 바꾸세요. 지표는 스팬에 연결된 채로 유지되므로 단언에는 활성 골든만 필요합니다.

<!-- -->

=== "Python"

    ```python title="test_my_ai_agent.py"
    import pytest
    from deepeval import assert_test
    from deepeval.dataset import Golden
    from your_app import my_ai_agent  # traced; spans carry metrics

    @pytest.mark.parametrize("golden", dataset.goldens)
    def test_my_ai_agent(golden: Golden):
        my_ai_agent(golden.input)
        assert_test(golden=golden)
    ```

    ```bash
    deepeval test run test_my_ai_agent.py
    ```

=== "TypeScript"

    ```typescript title="my_ai_agent.test.ts"
    import { it, expect } from "vitest";
    import { Golden } from "deepeval/dataset";
    import { myAiAgent } from "./your-app"; // traced; spans carry metrics
    import "deepeval/vitest";

    it.each(dataset.goldens as Golden[])(
      "completes the task #%$",
      async (golden) => {
        await expect(golden).toPass([], {
          task: (g) => myAiAgent(g.input),
        });
      },
    );
    ```

    ```bash
    npx deepeval test run my_ai_agent.test.ts
    ```

<!-- -->

단언 매개변수, YAML 파이프라인 예제, `deepeval test run` 플래그는 [CI/CD에서 단위 테스트하기](evaluation-unit-testing-in-ci-cd.md)를 참고하세요.

## 자주 묻는 질문

??? question "구성 요소 수준 평가란 무엇인가요?"
    최종 출력에만 점수를 매기는 대신, 추적되는 앱이 내보내는 스팬에 지표를 연결해 검색기, 도구, 에이전트, LLM 호출 같은 앱의 개별 구성 요소에 점수를 매깁니다.

??? question "종단 간 평가 대신 구성 요소 수준 평가는 언제 사용해야 하나요?"
    종단 간 점수 하나로는 *어디에서* 문제가 생겼는지 알기에 충분하지 않을 때 사용하세요. 예를 들어 검색기와 생성기를 따로 확인하거나, 한 번에 여러 구성 요소에 서로 다른 지표를 실행하는 경우입니다.

??? question "앱을 수동으로 계측해야 하나요, 아니면 `deepeval`이 사용 중인 프레임워크와 통합되나요?"
    앱을 수동으로 계측할 수도 있지만, `deepeval`은 LangChain, LangGraph, LlamaIndex, Pydantic AI, CrewAI 등을 위한 기본 [통합](../integrations/index.md)도 제공합니다. 이 통합은 프레임워크가 이미 내보내는 스팬에 구성 요소 지표를 연결하므로 수동 추적이 필요 없습니다.

??? question "구성 요소 수준 평가를 실행하려면 앱을 다시 작성해야 하나요?"
    아니요. 관심 있는 구성 요소를 옵저버로 감싸고(또는 [기본 프레임워크 통합](../integrations/index.md)을 사용하고) 그 안에서 현재 스팬의 입력과 출력을 보고하면 됩니다. 중간값을 위로 끌어올리려고 코드를 리팩터링할 필요가 없습니다.

??? question "CI/CD에서 추적되는 구성 요소의 단위 테스트는 어떻게 동작하나요?"
    지표가 스팬에 연결된 채로 유지되므로 단언에는 활성 골든만 필요합니다. 골든의 입력으로 추적되는 앱을 실행한 다음, 언어의 테스트 러너에 있는 테스트 안에서 그 골든에 대해 단언하세요.

??? question "운영 추적에서 실패한 구성 요소를 찾을 수 있나요?"
    네. 구성 요소 수준 평가는 로컬에서 실행되며, 서비스가 시작되면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 문제가 생긴 스팬까지 포함해 실패한 운영 추적을 드러내고, 실패 유형으로 묶고, 다음 평가로 바꿉니다. 선택 사항이며 추가 코드가 필요 없습니다.
