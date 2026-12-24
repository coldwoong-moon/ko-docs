<!-- 원문: https://deepeval.com/docs/getting-started-agents | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 에이전트 평가 빠른 시작

멀티 에이전트 시스템과 도구를 사용하는 에이전트를 포함해, `deepeval`로 AI 에이전트를 평가하는 방법을 알아봅니다.

## 개요

에이전트형 워크플로는 복잡하고 도구, 연쇄된 LLM 호출, RAG 모듈처럼 **상호 작용하는 여러 구성 요소로 이루어지므로**, AI 에이전트 평가는 다른 유형의 평가와 다릅니다. 따라서 각 부분이 어떻게 동작하는지 이해하려면 AI 에이전트를 종단 간과 구성 요소 수준 모두에서 평가하는 것이 중요합니다.

**이 5분 빠른 시작에서는 다음 방법을 배웁니다.**

- CI/CD에서 에이전트를 종단 간으로 평가하기
- 하위 에이전트를 포함해 에이전트의 개별 구성 요소 평가하기

## 동작 방식

`deepeval`의 에이전트 평가는 **추적**으로 구동됩니다.

1. **에이전트를 한 번 계측합니다.** `@observe`나 [프레임워크 통합](../integrations/frameworks/openai.md)을 사용합니다.
2. **모든 실행이 추적을 내보냅니다.** LLM 호출, 도구, 검색기, 하위 에이전트 등 구성 요소마다 스팬이 하나씩 있습니다.
3. **평가하고 싶은 곳에 지표를 연결합니다.** 종단 간이면 추적에, 구성 요소 수준이면 개별 스팬에 연결합니다.

![중첩된 에이전트, 검색기, LLM, 도구 스팬의 추적으로, 일부는 자체 LLM 테스트 케이스와 지표에 연결되며 테스트 케이스 필드를 확대해 보여 주는 그림](../../../deepeval/media/diagrams/in-house/evaluation/component-level-evals.webp)

테스트 케이스는 추적에서 자동으로 만들어지며, CI/CD, `evals_iterator()`, 하위 에이전트 등 이 빠른 시작의 모든 것이 이 하나의 설정으로 실행됩니다.

## 설치

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval[inspect]
    ```

    ??? note "`[inspect]` 하위 모듈이 필요한가요?"

        `[inspect]` 하위 모듈은 선택 사항이며 `deepeval`의 패키지 크기를 부풀릴 수 있으므로, 개발 환경이 아닌 곳에서는 `[inspect]`와 함께 `deepeval`을 설치하지 않는 것을 강력히 권장합니다.

=== "TypeScript"

    ```bash
    npm install deepeval
    ```

    추적 트리 TUI는 패키지에 함께 들어 있으므로 추가로 설치할 하위 모듈이 없습니다.

<!-- -->

원한다면 로그인해 테스트 실행을 Confident AI로도 보낼 수 있습니다.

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

!!! info "Info"
    이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 에이전트 추적을 드러내고 다음 평가를 위한 골든으로 바꿉니다. 방법은 [다음 단계](#next-steps) 섹션에서 보여 줍니다.

    [운영 환경의 에이전트 추적](https://www.confident-ai.com/docs/llm-tracing/introduction): 실패한 에이전트 궤적이 LLM, 도구, 검색기 호출의 추적으로 드러납니다.

## CI/CD에서 에이전트 단위 테스트하기

에이전트 평가를 시작하는 가장 빠른 방법은 단위 테스트입니다. `deepeval`은 `assert_test(golden=golden)`과 `deepeval test run` 명령을 통해 `pytest`에 연결되므로, 에이전트 평가가 다른 테스트 스위트처럼 개발 중에는 로컬에서, 그리고 푸시나 PR마다 실행됩니다.

### 데이터셋 만들기

`deepeval`의 [데이터셋](evaluation-datasets.md)은 테스트 시점에 에이전트를 호출할 입력인 [`Golden`](evaluation-datasets.md#what-are-goldens)을 저장합니다.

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

### 테스트 파일 작성하기

기술 스택에 맞게 에이전트를 계측한 다음, 골든을 순회하는 `pytest` 테스트를 만들고 `assert_test(golden=golden)`을 호출하세요. 에이전트가 추적되므로 `deepeval`이 각 테스트 케이스를 자동으로 만듭니다. 입력과 출력을 직접 추출할 필요가 없습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Manual Instrumentation"

        ```python title="test_llm_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric
        from deepeval.tracing import observe, update_current_trace

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        @observe()
        def my_ai_agent(query: str) -> str:
            answer = "Pi rounded to 2 decimal places is 3.14."
            update_current_trace(input=query, output=answer)
            return answer

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llm_app(golden: Golden):
            my_ai_agent(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        에이전트의 최상위 함수를 `@observe`로 감싸고 `update_current_trace(...)`로 추적 수준의 테스트 케이스 필드를 설정합니다. 전체 기능은 [LLM 추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        ```python title="test_langchain_app.py"
        import pytest
        from langchain.agents import create_agent
        from deepeval import assert_test
        from deepeval.integrations.langchain import CallbackHandler
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        agent = create_agent(
            model="openai:gpt-4o-mini",
            tools=[],
            system_prompt="Answer math questions concisely.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_langchain_app(golden: Golden):
            agent.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `deepeval`의 `CallbackHandler`를 에이전트의 `invoke` 메서드에 전달합니다. 전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "LangGraph"

        ```python title="test_langgraph_app.py"
        import pytest
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START, END
        from deepeval import assert_test
        from deepeval.integrations.langchain import CallbackHandler
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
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

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_langgraph_app(golden: Golden):
            graph.invoke(
                {"messages": [{"role": "user", "content": golden.input}]},
                config={"callbacks": [CallbackHandler()]},
            )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `deepeval`의 `CallbackHandler`를 `StateGraph`의 `invoke` 메서드에 전달합니다. 전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        ```python title="test_openai_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.openai import OpenAI
        from deepeval.tracing import trace
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent (drop-in replace `from openai import OpenAI`)
        client = OpenAI()

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_openai_app(golden: Golden):
            with trace():
                client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[
                        {"role": "system", "content": "Answer in one short sentence."},
                        {"role": "user", "content": golden.input},
                    ],
                )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `from openai import OpenAI`를 `from deepeval.openai import OpenAI`로 그대로 바꾸면 모든 완성 호출이 자동으로 LLM 스팬이 됩니다. 전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "Pydantic AI"

        ```python title="test_pydantic_ai_app.py"
        import pytest
        from pydantic_ai import Agent
        from deepeval import assert_test
        from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        agent = Agent(
            "openai:gpt-5",
            system_prompt="Answer in one short sentence.",
            instrument=DeepEvalInstrumentationSettings(),
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_pydantic_ai_app(golden: Golden):
            agent.run_sync(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `Agent`의 `instrument` 키워드에 `DeepEvalInstrumentationSettings()`를 전달합니다. 전체 기능은 [Pydantic AI 통합](../integrations/frameworks/pydanticai.md)을 참고하세요.

    === "AgentCore"

        ```python title="test_agentcore_app.py"
        import pytest
        from bedrock_agentcore import BedrockAgentCoreApp
        from strands import Agent
        from deepeval import assert_test
        from deepeval.integrations.agentcore import instrument_agentcore
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_agentcore()

        app = BedrockAgentCoreApp()
        agent = Agent(model="amazon.nova-lite-v1:0")

        @app.entrypoint
        def invoke(payload):
            result = agent(payload["prompt"])
            return {"result": result.message}

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_agentcore_app(golden: Golden):
            invoke({"prompt": golden.input})
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        AgentCore 앱을 만들기 전에 `instrument_agentcore()`를 호출합니다. 이 호출은 AgentCore 안에서 실행되는 [Strands](https://strandsagents.com/) 에이전트도 계측합니다. 전체 기능은 [AgentCore 통합](https://deepeval.com/integrations/frameworks/agentcore)을 참고하세요.

    === "Strands"

        ```python title="test_strands_agent.py"
        import pytest
        from strands import Agent
        from strands.models.openai import OpenAIModel
        from deepeval import assert_test
        from deepeval.integrations.strands import instrument_strands
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="Help me return my order.")])

        # 2. Instrument your agent
        instrument_strands()

        agent = Agent(
            model=OpenAIModel(model_id="gpt-4o-mini"),
            system_prompt="You are a helpful assistant.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_strands_agent(golden: Golden):
            agent(golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        에이전트를 만들거나 호출하기 전에 `instrument_strands()`를 호출합니다(AgentCore에서 호스팅되는 Strands에는 AgentCore 탭을 사용하세요). 전체 기능은 [Strands 통합](https://deepeval.com/integrations/frameworks/strands)을 참고하세요.

    === "Anthropic"

        ```python title="test_anthropic_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.anthropic import Anthropic
        from deepeval.tracing import trace
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent (drop-in replace `from anthropic import Anthropic`)
        client = Anthropic()

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_anthropic_app(golden: Golden):
            with trace():
                client.messages.create(
                    model="claude-sonnet-4-5",
                    max_tokens=1024,
                    system="Answer in one short sentence.",
                    messages=[{"role": "user", "content": golden.input}],
                )
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`으로 그대로 바꾸면 모든 `messages.create(...)` 호출이 자동으로 LLM 스팬이 됩니다. 전체 기능은 [Anthropic 통합](../integrations/frameworks/anthropic.md)을 참고하세요.

    === "LlamaIndex"

        ```python title="test_llamaindex_app.py"
        import asyncio
        import pytest
        from llama_index.llms.openai import OpenAI
        from llama_index.core.agent import FunctionAgent
        import llama_index.core.instrumentation as instrument
        from deepeval import assert_test
        from deepeval.integrations.llama_index import instrument_llama_index
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_llama_index(instrument.get_dispatcher())

        agent = FunctionAgent(
            tools=[],
            llm=OpenAI(model="gpt-4o-mini"),
            system_prompt="Answer math questions concisely.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llamaindex_app(golden: Golden):
            asyncio.run(agent.run(golden.input))
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        LlamaIndex의 계측 디스패처에 `deepeval`의 이벤트 핸들러를 등록합니다. 전체 기능은 [LlamaIndex 통합](https://deepeval.com/integrations/frameworks/llamaindex)을 참고하세요.

    === "OpenAI Agents"

        ```python title="test_openai_agents_app.py"
        import pytest
        from agents import Runner, add_trace_processor
        from deepeval import assert_test
        from deepeval.openai_agents import Agent, DeepEvalTracingProcessor
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        add_trace_processor(DeepEvalTracingProcessor())

        agent = Agent(
            name="math_agent",
            instructions="Answer math questions concisely.",
        )

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_openai_agents_app(golden: Golden):
            Runner.run_sync(agent, golden.input)
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `DeepEvalTracingProcessor`를 한 번 등록한 다음, `deepeval`의 `Agent` 심(shim)으로 에이전트를 만듭니다. 전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Google ADK"

        ```python title="test_google_adk_app.py"
        import asyncio
        import pytest
        from google.adk.agents import LlmAgent
        from google.adk.runners import InMemoryRunner
        from google.genai import types
        from deepeval import assert_test
        from deepeval.integrations.google_adk import instrument_google_adk
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_google_adk()

        agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Answer math questions concisely.")
        runner = InMemoryRunner(agent=agent, app_name="deepeval-google-adk")

        async def run_agent(prompt: str) -> str:
            session = await runner.session_service.create_session(app_name="deepeval-google-adk", user_id="demo-user")
            message = types.Content(role="user", parts=[types.Part(text=prompt)])
            async for event in runner.run_async(user_id="demo-user", session_id=session.id, new_message=message):
                if event.is_final_response() and event.content:
                    return "".join(part.text for part in event.content.parts if getattr(part, "text", None))
            return ""

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_google_adk_app(golden: Golden):
            asyncio.run(run_agent(golden.input))
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `LlmAgent`를 만들기 전에 `instrument_google_adk()`를 한 번 호출합니다. 전체 기능은 [Google ADK 통합](https://deepeval.com/integrations/frameworks/google-adk)을 참고하세요.

    === "CrewAI"

        ```python title="test_crewai_app.py"
        import pytest
        from crewai import Task
        from deepeval import assert_test
        from deepeval.integrations.crewai import instrument_crewai, Crew, Agent
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.metrics import TaskCompletionMetric

        # 1. Load your dataset of goldens
        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        # 2. Instrument your agent
        instrument_crewai()

        tutor = Agent(
            role="Math Tutor",
            goal="Answer math questions accurately and concisely.",
            backstory="An experienced tutor who explains simple math clearly.",
        )
        task = Task(
            description="{question}",
            expected_output="Pi rounded to 2 decimal places is 3.14.",
            agent=tutor,
        )
        crew = Crew(agents=[tutor], tasks=[task])

        # 3. Evaluate end-to-end on each golden
        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_crewai_app(golden: Golden):
            crew.kickoff({"question": golden.input})
            assert_test(golden=golden, metrics=[TaskCompletionMetric()])
        ```

        `instrument_crewai()`를 한 번 호출한 다음, `deepeval`의 `Crew`와 `Agent` 심으로 크루를 만듭니다. 전체 기능은 [CrewAI 통합](https://deepeval.com/integrations/frameworks/crewai)을 참고하세요.

    <!-- -->

=== "TypeScript"

    아래의 모든 탭은 같은 매처를 사용합니다. 골든이 대상이고, `task`는 그에 대해 판정할 추적을 만들어 냅니다. `deepeval/vitest`를 임포트하면 `toPass()`가 등록되며, `npx deepeval test run`은 이를 대신 주입합니다.

    <!-- -->

    === "Manual Instrumentation"

        ```typescript title="llm-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        const myAiAgent = observe({
          type: "agent",
          fn: async (query: string): Promise<string> => {
            const answer = "Pi rounded to 2 decimal places is 3.14.";
            updateCurrentTrace({ input: query, output: answer });
            return answer;
          },
        });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => myAiAgent(g.input),
            });
          },
        );
        ```

        에이전트의 최상위 함수를 `observe`로 감싸고 `updateCurrentTrace(...)`로 추적 수준의 테스트 케이스 필드를 설정합니다. 전체 기능은 [LLM 추적](evaluation-llm-tracing.md)을 참고하세요.

    === "LangChain"

        ```typescript title="langchain-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        const agent = createAgent({
          model: "openai:gpt-4o-mini",
          tools: [],
          systemPrompt: "Answer math questions concisely.",
        });

        const handler = new DeepEvalCallbackHandler({});

        const ask = (prompt: string) =>
          agent.invoke(
            { messages: [{ role: "user", content: prompt }] },
            { callbacks: [handler] },
          );

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        `deepeval`의 `DeepEvalCallbackHandler`를 에이전트의 `invoke` 메서드에 전달합니다. 전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

    === "Mastra"

        ```typescript title="mastra-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        const mastra = new Mastra({
          agents: { mathAgent },
          observability: new Observability({
            configs: {
              deepeval: {
                serviceName: "math-app",
                exporters: [new DeepEvalExporter()],
              },
            },
          }),
        });

        const ask = (prompt: string) => mastra.getAgent("mathAgent").generate(prompt);

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        `toPass()`는 채점하기 전에 익스포터가 마무리되기를 기다리므로 테스트 안에서 직접 플러시할 필요가 없습니다. 전체 기능은 [Mastra 통합](https://deepeval.com/integrations/frameworks/mastra)을 참고하세요.

    === "LangGraph"

        ```typescript title="langgraph-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your graph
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

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        LangGraph는 LangChain의 콜백 시스템에서 실행되므로 같은 `DeepEvalCallbackHandler`가 LangGraph도 처리합니다. 전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

    === "OpenAI"

        ```typescript title="openai-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your client
        const client = new OpenAI();
        instrumentOpenAI(client);

        const respond = (prompt: string) =>
          client.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "user", content: prompt }],
          });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "answers the question #%$",
          async (golden) => {
            await expect(golden).toPass([new AnswerRelevancyMetric()], {
              task: (g) => respond(g.input),
            });
          },
        );
        ```

        `instrumentOpenAI`는 클라이언트를 제자리에서 패치하므로, 클라이언트가 하는 모든 호출이 LLM 스팬이 됩니다. 전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

    === "OpenAI Agents"

        ```typescript title="openai-agents-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your agent
        addTraceProcessor(new DeepEvalTracingProcessor());

        const agent = new Agent({
          name: "mathAgent",
          instructions: "Answer math questions concisely.",
          model: "gpt-4o-mini",
        });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => run(agent, g.input),
            });
          },
        );
        ```

        프로세서를 한 번 등록하면 모든 `run(...)`이 추적이 됩니다. 전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

    === "Vercel AI SDK"

        ```typescript title="ai-sdk-app.test.ts"

        // 1. Load your dataset of goldens
        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        // 2. Instrument your app
        const telemetry = {
          integrations: [
            new OpenTelemetry({ tracer: configureAiSdkTracing({ name: "math-app" }) }),
          ],
        };

        const ask = (prompt: string) =>
          generateText({
            model: openai("gpt-4o-mini"),
            prompt,
            telemetry,
          });

        // 3. Evaluate end-to-end on each golden
        it.each(dataset.goldens as Golden[])(
          "completes the task #%$",
          async (golden) => {
            await expect(golden).toPass([new TaskCompletionMetric()], {
              task: (g) => ask(g.input),
            });
          },
        );
        ```

        원격 측정은 호출마다 명시적으로 켜야 합니다. `isEnabled`와 `tracer`가 없는 호출은 추적되지 않습니다. 전체 기능은 [Vercel AI SDK 통합](https://deepeval.com/integrations/frameworks/ai-sdk)을 참고하세요.

    <!-- -->

=== "Python"

    이 방식의 `assert_test()`에는 필수 매개변수 **1개**와 선택적 매개변수 **1개**가 있습니다.

    - `golden`: 테스트 함수를 통해 전달하는 `Golden`입니다.
    - [선택 사항] `metrics`: 추적에 실행하려는(즉, 종단 간 평가) `BaseMetric`의 리스트입니다.

=== "TypeScript"

    골든은 `expect()`에 전달하고, `toPass()`는 선택적 인수 하나를 받습니다.

    - [선택 사항] `metrics`: 추적에 실행하려는(즉, 종단 간 평가) `BaseMetric`의 배열입니다.

<!-- -->

### 테스트 파일 실행하기

<!-- -->

=== "Python"

    ```bash
    deepeval test run test_llm_app.py
    ```

    !!! caution "Caution"
        일반 `pytest` 명령도 동작하지만 전혀 권장하지 않습니다. `deepeval test run`은 LLM 단위 테스트를 위해 Pytest 위에 비동기 동작, 오류 처리, 반복, 식별자 등 다양한 기능을 추가하며, 이는 [8개 이상의 선택적 플래그](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)로 활성화합니다.

=== "TypeScript"

    ```bash
    npx deepeval test run llm_app.test.ts
    ```

    !!! caution "Caution"
        일반 `vitest` 명령도 동작하지만 전혀 권장하지 않습니다. `npx deepeval test run`은 LLM 단위 테스트를 위해 Vitest 위에 오류 처리, 반복, 식별자 등 다양한 기능을 추가하며, 이는 [8개 이상의 선택적 플래그](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)로 활성화합니다. `toPass()` 매처도 대신 주입해 줍니다.

<!-- -->

모든 테스트 실행은 로컬에도 저장됩니다. `deepeval inspect`를 실행하면 스팬별 점수와 지표 이유를 포함한 에이전트의 전체 실행 추적을 터미널에서 바로 볼 수 있습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval inspect
    ```

=== "TypeScript"

    ```bash
    npx deepeval inspect
    ```

<!-- -->

![왼쪽에는 에이전트 추적의 스팬 트리, 오른쪽에는 오케스트레이터의 Task Completion 점수와 이유가 표시된 deepeval inspect TUI](../../../deepeval/media/screenshots/deepeval/inspect-trace-tree.webp)

<!-- -->

=== "Python"

    앞에서 설치한 `[inspect]` 하위 모듈이 바로 이를 위한 것입니다. 자세한 내용은 [`deepeval inspect` 레퍼런스](command-line-interface.md#inspect)에 있습니다.

<!-- -->

### CI/CD 파이프라인에 추가하기

`.yml`에 `deepeval test run`을 넣어 푸시나 PR마다 에이전트를 단위 테스트하세요. 이 예제는 `OPENAI_API_KEY`를 LLM 심사자로 사용해 로컬에서 평가를 실행합니다. 결과를 Confident AI로 보내려면 `CONFIDENT_API_KEY`를 추가하세요.

<!-- -->

=== "Python"

    ```yaml
    name: AI Agent `deepeval` Tests

    on:
      push:
        branches: [main]
      pull_request:
        branches: [main]

    jobs:
      test:
        runs-on: ubuntu-latest
        steps:
          - name: Checkout Code
            uses: actions/checkout@v2

          - name: Set up Python
            uses: actions/setup-python@v4
            with:
              python-version: "3.10"

          - name: Install Poetry
            run: |
              curl -sSL https://install.python-poetry.org | python3 -
              echo "$HOME/.local/bin" >> $GITHUB_PATH

          - name: Install Dependencies
            run: poetry install --no-root

          - name: Run `deepeval` Unit Tests
            env:
              OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
              CONFIDENT_API_KEY: ${{ secrets.CONFIDENT_API_KEY }}
            run: poetry run deepeval test run test_llm_app.py
    ```

=== "TypeScript"

    ```yaml
    name: AI Agent `deepeval` Tests

    on:
      push:
        branches: [main]
      pull_request:
        branches: [main]

    jobs:
      test:
        runs-on: ubuntu-latest
        steps:
          - name: Checkout Code
            uses: actions/checkout@v2

          - name: Set up Node
            uses: actions/setup-node@v4
            with:
              node-version: "20"

          - name: Install Dependencies
            run: npm ci

          - name: Run `deepeval` Unit Tests
            env:
              OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
              CONFIDENT_API_KEY: ${{ secrets.CONFIDENT_API_KEY }}
            run: npx deepeval test run llm_app.test.ts
    ```

<!-- -->

✅ 완료했습니다. 이제 실패한 지표가 빌드를 실패시키므로, 에이전트 회귀가 출시되기 전에 잡힙니다.

## 루프에서 에이전트 평가하기

단위 테스트는 CI/CD를 위한 것이지만, 개발 중에는 보통 스크립트나 노트북에서 에이전트를 반복 개선합니다. `dataset.evals_iterator()`는 이를 평범한 `for` 루프로 수행합니다. 각 골든을 내어 주고, 포착한 추적에서 테스트 케이스를 만들고, 지표로 점수를 매기고, 추적과 점수를 하나의 테스트 실행으로 묶습니다.

### 데이터셋 재사용하기

`evals_iterator()`는 [앞에서](#create-a-dataset) 만든 것과 같은 골든의 `EvaluationDataset`으로 동작합니다.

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
    import { EvaluationDataset, Golden } from "deepeval/dataset";

    const goldens = [
      new Golden({ input: "What is your name?" }),
      new Golden({ input: "Choose a number between 1 and 100" }),
      // ...
    ];

    const dataset = new EvaluationDataset({ goldens });
    ```

<!-- -->

### 에이전트를 추적하고 루프 실행하기

아래에서 기술 스택을 고르고 `evals_iterator(metrics=[...])`로 순회하세요. 포착한 각 추적은 하나의 종단 간 테스트 케이스로 점수가 매겨집니다.

<!-- -->

=== "Python"

    모든 통합에는 **Async**와 **Sync** 방식이 있습니다.

    - **Async**(기본값, 가장 빠름): 각 호출을 `asyncio.create_task(...)` + `dataset.evaluate(task)`로 감싸 골든이 동시에 실행되게 합니다.
    - **Sync**: `AsyncConfig(run_async=False)`를 전달해 한 번에 골든 하나씩 실행합니다. 디버깅, 속도 제한이 있는 공급자, Jupyter 이벤트 루프의 특이한 동작을 다룰 때 편리합니다.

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

✅ 완료했습니다. `evals_iterator()`에 전달한 `metrics`는 각 추적에 종단 간으로 점수를 매깁니다. 그 밖의 선택적 인수는 [단일 턴 종단 간 안내서](evaluation-end-to-end-single-turn.md#approach-1-evals_iterator-with-tracing-recommended)를 참고하세요.

`deepeval test run`과 마찬가지로 모든 `evals_iterator()` 실행은 로컬에 저장됩니다. 같은 추적 트리 TUI에서 전체 실행 추적을 볼 수 있습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval inspect
    ```

=== "TypeScript"

    ```bash
    npx deepeval inspect
    ```

<!-- -->

## 하위 에이전트 평가하기

멀티 에이전트 시스템에서는 위임, 핸드오프, 중첩 호출 같은 모든 하위 에이전트 호출이 추적 안에 자체 **에이전트 스팬**을 내보냅니다. 하위 에이전트를 따로 평가하려면 추적 대신 해당 에이전트 스팬에 지표를 연결하세요.

<!-- -->

=== "Python"

    !!! note "Note"
        아래에는 에이전트 스팬을 내보내는 통합만 나와 있습니다. OpenAI와 Anthropic 클라이언트는 에이전트 스팬을 내보내지 않고 LLM 스팬만 만들며, 이는 대신 `LlmSpanContext`로 지정할 수 있습니다. [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 참고하세요.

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

그런 다음 앞에서와 똑같이 평가를 실행합니다. 스크립트에서는 [`evals_iterator()`](#evaluate-agents-in-a-loop)를, CI/CD에서는 [`assert_test(golden=golden)`](#unit-test-agents-in-cicd)을 사용합니다. 지표가 이미 하위 에이전트 스팬에 있으므로 추적 수준 지표는 여기서 선택 사항입니다.

## 다음 단계

첫 에이전트 평가를 실행했으니 이제 다음을 해야 합니다.

1. **지표 사용자 지정하기**: 각 구성 요소의 [지표 목록](metrics-introduction.md)을 업데이트합니다.
2. **추적 사용자 지정하기**: 에이전트 궤적의 각 구성 요소를 따로 평가할 수 있도록 스팬에 이름과 유형을 지정합니다.
3. **통합 문서 살펴보기**: 각 [프레임워크 통합](../integrations/frameworks/openai.md)에는 종단 간 패턴과 구성 요소 수준 패턴을 다루는 자체 페이지가 있습니다.

이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 드러내고, 실패 유형으로 묶고, 다음 평가를 위한 골든으로 바꿉니다. 그 평가가 생기면 **추적**(종단 간)과 **스팬**(구성 요소 수준)에 실행되어 실패한 것을 표시합니다.

<!-- -->

=== "End-to-end (traces) in prod"

    추적에 대한 평가는 단일 LLM 상호 작용을 평가하는 [종단 간 평가](evaluation-end-to-end-llm-evals.md)입니다.

    [운영 환경의 추적 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 모든 운영 추적에서 전체 에이전트 궤적에 종단 간으로 점수를 매깁니다.

=== "Component-level (spans) in prod"

    스팬은 추적을 이루며, 스팬에 대한 평가는 LLM 앱의 개별 구성 요소를 평가하는 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 나타냅니다.

    [운영 환경의 스팬 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): 각 추적 안의 도구 호출이나 검색 같은 개별 구성 요소를 평가합니다.

<!-- -->
