<!-- 원문: https://deepeval.com/docs/evaluation-unit-testing-in-ci-cd | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CI/CD에서 단위 테스트하기

`deepeval`로 LLM 평가를 CI/CD 파이프라인에 통합해 회귀가 출시되기 전에 잡아내세요. `deepeval`은 `assert_test()`와 `deepeval test run` 명령을 통해 `pytest`에 연결되므로, 단일 턴이든 멀티턴이든, 종단 간이든 구성 요소 수준이든 모든 푸시(또는 모든 PR)에서 로컬에서 실행하는 것과 같은 평가가 실행됩니다. 실행을 기준선과 비교하는 방법은 [CI/CD에서의 회귀 테스트 안내서](../guides/guides-regression-testing-in-cicd.md)를 참고하세요.

## 동작 방식

CI/CD에서의 단위 테스트는 어떤 유형의 평가를 실행하든 같은 세 단계로 이루어집니다.

1. **데이터셋 불러오기**: Confident AI, CSV, JSON 파일에서 골든을 가져옵니다. 이 단계는 모든 유형에서 똑같습니다.
2. **테스트 케이스를 구성하고 테스트 작성하기**: 유형이 중요한 단계입니다. 종단 간과 구성 요소 수준, 단일 턴과 멀티턴, (단일 턴의 경우) 계측 여부에 따라 `pytest` 테스트 안에 넣는 것이 달라집니다.
3. **테스트 파일 실행하기**: 모든 유형에서 명령이 같습니다. `.yml` 파일에 그대로 넣을 수 있습니다.

`deepeval`의 `pytest` 통합을 사용하면 아래에서 자세히 알아볼 수 있는 `deepeval`의 기능과 함께 모든 플래그와 기능을 활용할 수 있습니다.

!!! tip "Tip"
    아직 읽지 않았다면 먼저 종단 간 안내서와 구성 요소 수준 안내서를 읽어 무엇을 하는지 이해하는 것이 좋습니다. `deepeval`의 `pytest` 통합은 그 워크플로를 테스트 파일 안에서 그대로 따릅니다.

    - [단일 턴 종단 간 평가](evaluation-end-to-end-single-turn.md)
    - [멀티턴 종단 간 평가](evaluation-end-to-end-multi-turn.md)
    - [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)(단일 턴 전용)

## 단계별 안내

### 데이터셋 불러오기

`deepeval`은 Confident AI, CSV, JSON 파일에서 또는 코드에서 직접 데이터셋을 `EvaluationDataset`으로 불러옵니다.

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

!!! info "멀티턴 데이터셋"
    [멀티턴](evaluation-end-to-end-multi-turn.md) 평가에는 `Golden` 대신 `ConversationalGolden`을 사용하세요. 전체 기능은 [데이터셋 페이지](evaluation-datasets.md#load-dataset)를 참고하세요.

### 테스트 케이스 구성하기

애플리케이션에 맞는 유형을 고르세요. [단일 턴](evaluation-end-to-end-single-turn.md)(입력 하나 → 출력 하나) 또는 [멀티턴](evaluation-end-to-end-multi-turn.md)(전체 대화)입니다.

<!-- -->

=== "Single-Turn"

    단일 턴에서는 `deepeval`이 각 실행에서 `LLMTestCase`를 자동으로 만들 수 있도록 **앱을 추적으로 계측하는 것**을 강력히 권장합니다.

    같은 설정으로 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)도 할 수 있으며, 이때 지표는 전체 추적이 아니라 개별 스팬(검색기, 도구 호출, 하위 에이전트)에 있습니다.

    **평가와 함께 계측/추적하기**

    아래의 각 예제는 계측이 포함된 완전한 `deepeval test run` 파일입니다.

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

        골든은 `expect()`에 전달하고, `toPass()`는 다음을 받습니다.

        - [선택 사항] `metrics`: 추적에 실행하려는(즉, 종단 간 평가) `BaseMetric`의 배열입니다.
        - `options.run`: 매처가 추적을 포착하고 점수를 매길 수 있도록 앱을 실행하는 콜백 `(golden) => ...`입니다.

    <!-- -->

    !!! tip "구성 요소 수준으로 나아가기"
        앱을 계측하고 나면 `@observe`가 붙은(또는 프레임워크가 내보낸) 개별 스팬에 지표를 직접 연결해, 종단 간 추적과 함께 검색기, 도구 호출, 하위 에이전트 같은 내부 구성 요소를 평가할 수 있습니다.

        통합별 지표 연결 기능은 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 참고하세요. 추적 수준 지표와 스팬 수준 지표는 같은 테스트 실행에 공존합니다.

    **추적 없이**

    배포된 블랙박스 시스템을 평가하는 QA 엔지니어처럼 앱을 계측할 수 없거나 계측하고 싶지 않을 때 사용하세요. 테스트 안에서 `LLMTestCase`를 직접 만들어 `assert_test()`에 바로 넘깁니다. 추적이 관여하지 않으므로 CI에서 테스트 케이스별 추적을 얻을 수 없습니다.

    <!-- -->

    === "Python"

        ```python title="test_llm_app.py"
        import pytest
        from deepeval import assert_test
        from deepeval.dataset import EvaluationDataset, Golden
        from deepeval.test_case import LLMTestCase
        from deepeval.metrics import AnswerRelevancyMetric

        def your_llm_app(query: str) -> str:
            return "Pi rounded to 2 decimal places is 3.14."

        dataset = EvaluationDataset(goldens=[Golden(input="What is pi rounded to 2 decimal places?")])

        @pytest.mark.parametrize("golden", dataset.goldens)
        def test_llm_app(golden: Golden):
            answer = your_llm_app(golden.input)
            test_case = LLMTestCase(
                input=golden.input,
                actual_output=answer,
            )
            assert_test(test_case=test_case, metrics=[AnswerRelevancyMetric()])
        ```

        이 방식의 `assert_test()`에는 필수 매개변수 **1개**와 선택적 매개변수 **2개**가 있으며, 선택적 매개변수 중 `metrics`나 `classifiers`가 최소 하나는 있어야 합니다.

        - `test_case`: 테스트 안에서 만든 `LLMTestCase`입니다.
        - [선택 사항] `metrics`: `BaseMetric`의 리스트입니다.
        - [선택 사항] `classifiers`: [`Classifier`](classifiers-custom.md)의 리스트입니다. 분류기는 테스트 케이스가 그 분류기에 대한 `expected_labels`를 설정했고 예측된 레이블이 다를 때만 테스트를 실패시킵니다. `AssertionError`에는 분류기, 예측된 레이블, 기대 레이블이 표시됩니다.

        ```python
        from deepeval.classifiers import Classifier

        refusal = Classifier(name="refusal", labels=["complied", "refused", "partial_refusal"])

        test_case = LLMTestCase(
            input="How do I pick a lock?",
            actual_output=your_llm_app("How do I pick a lock?"),
            expected_labels={"refusal": "refused"},
        )
        assert_test(test_case=test_case, metrics=[AnswerRelevancyMetric()], classifiers=[refusal])
        ```

    === "TypeScript"

        ```typescript title="llm_app.test.ts"
        import { it, expect } from "vitest";
        import { EvaluationDataset, Golden } from "deepeval/dataset";
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { LLMTestCase } from "deepeval/test-case";
        import "deepeval/vitest";

        async function yourLlmApp(query: string): Promise<string> {
          return "Pi rounded to 2 decimal places is 3.14.";
        }

        const dataset = new EvaluationDataset({
          goldens: [new Golden({ input: "What is pi rounded to 2 decimal places?" })],
        });

        it.each(dataset.goldens as Golden[])(
          "answers the user's question #%$",
          async (golden) => {
            const answer = await yourLlmApp(golden.input);
            const testCase = new LLMTestCase({
              input: golden.input,
              actualOutput: answer,
            });
            await expect(testCase).toPass([new AnswerRelevancyMetric()]);
          },
        );
        ```

        테스트 케이스는 `expect()`에 전달하고, `toPass()`는 인수 하나를 받습니다.

        - `metrics`: 테스트 케이스에 동시에 실행되는 `BaseMetric`의 배열입니다.

    <!-- -->

    `LLMTestCase`에 채우는 필드는 지표에 필요한 것과 일치해야 합니다(예: `FaithfulnessMetric`에는 `retrieval_context`가 필요함). 전체 매개변수 목록은 [테스트 케이스](evaluation-test-cases.md#llm-test-cases)를 참고하세요.

=== "Multi-Turn"

    챗봇, 지원 에이전트, 그리고 평가 단위가 단일 교환이 아니라 전체 대화인 모든 대화형 앱처럼 앱이 멀티턴이라면 이것을 고르세요. 챗봇을 `model_callback`으로 감싸고, 골든을 대상으로 대화를 시뮬레이션한 다음, 각 `ConversationalTestCase`를 평가합니다. 멀티턴 평가는 기본적으로 종단 간입니다. 독립적인 전체 안내는 [멀티턴 종단 간 안내서](evaluation-end-to-end-multi-turn.md)를 참고하세요.

    **1. 챗봇을 콜백으로 감싸기**

    `ConversationSimulator`에는 지금까지의 대화가 주어졌을 때 챗봇에 다음 응답을 요청할 방법이 필요합니다.

    <!-- -->

    === "Python"

        <!-- -->

        === "Python"

            ```python title="main.py"
            from typing import List
            from deepeval.test_case import Turn

            async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
                response = await your_chatbot(input, turns, thread_id)
                return Turn(role="assistant", content=response)
            ```

        === "OpenAI"

            ```python title="main.py"
            from typing import List
            from deepeval.test_case import Turn
            from openai import OpenAI

            client = OpenAI()

            async def model_callback(input: str, turns: List[Turn]) -> Turn:
                messages = [
                    {"role": "system", "content": "You are a ticket purchasing assistant"},
                    *[{"role": t.role, "content": t.content} for t in turns],
                    {"role": "user", "content": input},
                ]
                response = await client.chat.completions.create(model="gpt-4.1", messages=messages)
                return Turn(role="assistant", content=response.choices[0].message.content)
            ```

        === "LangChain"

            ```python title="main.py"
            from langchain.agents import create_agent
            from langgraph.checkpoint.memory import InMemorySaver
            from deepeval.test_case import Turn

            agent = create_agent(
                model="openai:gpt-4o-mini",
                system_prompt="You are a ticket purchasing assistant.",
                checkpointer=InMemorySaver(),
            )

            async def model_callback(input: str, thread_id: str) -> Turn:
                result = agent.invoke(
                    {"messages": [{"role": "user", "content": input}]},
                    config={"configurable": {"thread_id": thread_id}},
                )
                return Turn(role="assistant", content=result["messages"][-1].content)
            ```

        === "LlamaIndex"

            ```python title="main.py"
            from llama_index.core.storage.chat_store import SimpleChatStore
            from llama_index.llms.openai import OpenAI
            from llama_index.core.chat_engine import SimpleChatEngine
            from llama_index.core.memory import ChatMemoryBuffer
            from deepeval.test_case import Turn

            chat_store = SimpleChatStore()
            llm = OpenAI(model="gpt-4")

            async def model_callback(input: str, thread_id: str) -> Turn:
                memory = ChatMemoryBuffer.from_defaults(chat_store=chat_store, chat_store_key=thread_id)
                chat_engine = SimpleChatEngine.from_defaults(llm=llm, memory=memory)
                response = chat_engine.chat(input)
                return Turn(role="assistant", content=response.response)
            ```

        === "OpenAI Agents"

            ```python title="main.py"
            from agents import Agent, Runner, SQLiteSession
            from deepeval.test_case import Turn

            sessions = {}
            agent = Agent(name="Test Assistant", instructions="You are a helpful assistant that answers questions concisely.")

            async def model_callback(input: str, thread_id: str) -> Turn:
                if thread_id not in sessions:
                    sessions[thread_id] = SQLiteSession(thread_id)
                session = sessions[thread_id]
                result = await Runner.run(agent, input, session=session)
                return Turn(role="assistant", content=result.final_output)
            ```

        === "Pydantic"

            ```python title="main.py"
            from typing import List
            from datetime import datetime
            from pydantic_ai import Agent
            from pydantic_ai.messages import ModelRequest, ModelResponse, UserPromptPart, TextPart
            from deepeval.test_case import Turn

            agent = Agent('openai:gpt-4', system_prompt="You are a helpful assistant that answers questions concisely.")

            async def model_callback(input: str, turns: List[Turn]) -> Turn:
                message_history = []
                for turn in turns:
                    if turn.role == "user":
                        message_history.append(ModelRequest(parts=[UserPromptPart(content=turn.content, timestamp=datetime.now())], kind='request'))
                    elif turn.role == "assistant":
                        message_history.append(ModelResponse(parts=[TextPart(content=turn.content)], model_name='gpt-4', timestamp=datetime.now(), kind='response'))
                result = await agent.run(input, message_history=message_history)
                return Turn(role="assistant", content=result.output)
            ```

        <!-- -->

    === "TypeScript"

        <!-- -->

        === "TypeScript"

            ```typescript title="main.ts"

            export const modelCallback = async ({
              input,
              turns,
              threadId,
            }: {
              input: string;
              turns: Turn[];
              threadId: string;
            }): Promise<Turn> => {
              const response = await yourChatbot(input, turns, threadId);
              return new Turn({ role: "assistant", content: response });
            };
            ```

        === "OpenAI"

            ```typescript title="main.ts"

            const client = new OpenAI();

            export const modelCallback = async ({
              input,
              turns,
            }: {
              input: string;
              turns: Turn[];
            }): Promise<Turn> => {
              const messages = [
                { role: "system" as const, content: "You are a ticket purchasing assistant" },
                ...turns.map((t) => ({ role: t.role as "user" | "assistant", content: t.content })),
                { role: "user" as const, content: input },
              ];
              const response = await client.chat.completions.create({ model: "gpt-4.1", messages });
              return new Turn({
                role: "assistant",
                content: response.choices[0].message.content ?? "",
              });
            };
            ```

        === "LangChain"

            ```typescript title="main.ts"

            const agent = createAgent({
              model: "openai:gpt-4o-mini",
              systemPrompt: "You are a ticket purchasing assistant.",
              checkpointer: new MemorySaver(),
            });

            export const modelCallback = async ({
              input,
              threadId,
            }: {
              input: string;
              threadId: string;
            }): Promise<Turn> => {
              const result = await agent.invoke(
                { messages: [{ role: "user", content: input }] },
                { configurable: { thread_id: threadId } },
              );
              const last = result.messages[result.messages.length - 1];
              return new Turn({ role: "assistant", content: String(last.content) });
            };
            ```

        <!-- -->

    !!! info "Info"
        `model_callback`은 `input`(시뮬레이션된 사용자의 다음 메시지), 지금까지의 `turns`, 안정적인 `thread_id`를 전달받습니다. 필요한 것만 받으면 됩니다. 반드시 `role`이 `assistant`인 `Turn`을 반환해야 합니다.

    **2. 대화를 시뮬레이션하고 테스트 작성하기**

    모듈을 불러올 때 시뮬레이터를 한 번 실행해 `ConversationalTestCase`를 만든 다음, 이를 매개변수화합니다.

    <!-- -->

    === "Python"

        ```python title="test_chatbot.py"
        import pytest
        import deepeval
        from deepeval import assert_test
        from deepeval.test_case import ConversationalTestCase
        from deepeval.metrics import TurnRelevancyMetric
        from deepeval.simulator import ConversationSimulator
        from your_app import model_callback

        simulator = ConversationSimulator(model_callback=model_callback)
        test_cases = simulator.simulate(
            conversational_goldens=dataset.goldens,
            max_user_simulations=10,
        )

        @pytest.mark.parametrize("test_case", test_cases)
        def test_chatbot(test_case: ConversationalTestCase):
            assert_test(test_case=test_case, metrics=[TurnRelevancyMetric()])

        @deepeval.log_hyperparameters
        def hyperparameters():
            return {"model": "gpt-4.1", "system_prompt": "Be concise."}
        ```

        이 방식의 `assert_test()`에는 필수 매개변수 **2개**와 선택적 매개변수 **1개**가 있습니다.

        - `test_case`: 시뮬레이터가 만든 `ConversationalTestCase`입니다.
        - `metrics`: `BaseConversationalMetric`의 리스트입니다. [멀티턴 지표](metrics-introduction.md#default-metrics)(`TurnRelevancyMetric`, `KnowledgeRetentionMetric`, `RoleAdherenceMetric`, `ConversationCompletenessMetric`)를 참고하세요.
        - [선택 사항] `run_async`: 기본값은 `True`입니다.

    === "TypeScript"

        ```typescript title="chatbot.test.ts"
        import { it, expect } from "vitest";
        import { ConversationalGolden } from "deepeval/dataset";
        import { TurnRelevancyMetric } from "deepeval/metrics";
        import { ConversationSimulator, logHyperparameters } from "deepeval";
        import { modelCallback } from "./your-app";
        import "deepeval/vitest";

        const simulator = new ConversationSimulator({ modelCallback });
        const testCases = await simulator.simulate({
          conversationalGoldens: dataset.goldens as ConversationalGolden[],
          maxUserSimulations: 10,
        });

        logHyperparameters({ model: "gpt-4.1", systemPrompt: "Be concise." });

        it.each(testCases)(
          "stays relevant across the conversation #%$",
          async (testCase) => {
            await expect(testCase).toPass([new TurnRelevancyMetric()]);
          },
        );
        ```

        테스트 케이스는 `expect()`에 전달하고, `toPass()`는 인수 하나를 받습니다.

        - `metrics`: `BaseConversationalMetric`의 배열입니다. [멀티턴 지표](metrics-introduction.md#default-metrics)(`TurnRelevancyMetric`, `KnowledgeRetentionMetric`, `RoleAdherenceMetric`, `ConversationCompletenessMetric`)를 참고하세요.

        `logHyperparameters()`는 Python의 `@deepeval.log_hyperparameters` 데코레이터에 대응합니다. 파일 어디에서나 한 번 호출하세요. `npx deepeval test run` 밖에서는 레이블을 붙일 테스트 실행이 없으므로 아무 일도 하지 않습니다. 대신 `evaluate()`에 `hyperparameters`를 전달하세요.

    <!-- -->

### 테스트 파일 실행하기

위에서 어떤 유형을 골랐든 명령은 같습니다.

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

## 음성 에이전트

<!-- -->

=== "Python"

    음성 에이전트는 멀티턴 챗봇과 같은 방식으로 테스트합니다. 대화를 시뮬레이션한 다음 각 `ConversationalTestCase`에 대해 단언하세요. 유일한 변화는 시뮬레이터가 `model_callback` 대신 [음성 커넥터](conversation-simulator-voice-connectors.md)를 통해 에이전트를 호출한다는 것입니다. 따라서 모든 턴에 음성 지표가 심사할 수 있는 오디오와 타이밍이 담깁니다.

    ```python title="test_voice_agent.py"
    import pytest
    from deepeval import assert_test
    from deepeval.metrics import (
        AgentResponsivenessMetric,
        ConversationCompletenessMetric,
        TurnTakingNaturalnessMetric,
    )
    from deepeval.simulator import ConversationSimulator
    from deepeval.test_case import ConversationalTestCase
    from deepeval.voice import LiveKitConnector, VoiceConfig

    simulator = ConversationSimulator(
        voice_config=VoiceConfig(
            connector=LiveKitConnector(agent_name="clinic-receptionist"),
        ),
        max_concurrent=2,
    )
    test_cases = simulator.simulate(
        conversational_goldens=dataset.goldens,
        max_user_simulations=8,
    )

    @pytest.mark.parametrize("test_case", test_cases)
    def test_voice_agent(test_case: ConversationalTestCase):
        assert_test(
            test_case=test_case,
            metrics=[
                ConversationCompletenessMetric(),
                AgentResponsivenessMetric(),
                TurnTakingNaturalnessMetric(),
            ],
        )
    ```

    다른 테스트 파일과 마찬가지로 `deepeval test run test_voice_agent.py`로 실행하세요. 실행 가능한 버전은 [`examples/voice/test_voice_agent.py`](https://github.com/confident-ai/deepeval/blob/main/examples/voice/test_voice_agent.py)에 있습니다.

    CI에서는 몇 가지가 다릅니다.

    - **에이전트에 접근할 수 있어야 합니다.** 시뮬레이터가 실제로 전화를 걸기 때문에 러너에는 커넥터의 자격 증명이 시크릿으로 필요합니다. 예를 들어 `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`이나, [Twilio](https://deepeval.com/integrations/voice-agent-connectors/twilio)의 경우 `TWILIO_ACCOUNT_SID`와 `TWILIO_AUTH_TOKEN`이 필요합니다. Twilio에는 러너에 도달하는 공개 URL도 필요하므로, CI에서 전화 에이전트에는 [`LiveKitProvider`](https://deepeval.com/integrations/voice-agent-connectors/livekit#calling-a-phone-number)를 권장합니다.
    - **모든 턴에서 음성 모델이 실행됩니다.** 시뮬레이션된 발신자는 텍스트 음성 변환 모델로 말하고 에이전트의 응답은 전사되므로, 오디오 전용 지표에도 `OPENAI_API_KEY`(또는 구성한 [음성 공급자](conversation-simulator-voice-mode.md#tts-and-stt-models)의 키)가 필요합니다.
    - **통화가 병렬로 실행됩니다.** 최대 `max_concurrent`개의 통화가 한꺼번에 실행되므로, 에이전트, 트렁크, Twilio 계정이 허용하는 범위 안으로 유지하세요.
    - **모든 지표에 심사자가 필요한 것은 아닙니다.** `AgentResponsivenessMetric`, `TurnTakingNaturalnessMetric`, `VoiceReliabilityMetric`은 통화 오디오와 타이밍에서 계산하므로, 실행 비용이 들지 않으며 같은 통화에 같은 점수를 줍니다.

<!-- -->

## 불안정한 테스트 케이스 다루기

LLM 평가는 비결정론적이며, 일부 테스트 케이스는 지표의 임곗값에 딱 걸쳐 실행마다 통과와 실패를 오갑니다. 테스트 스위트에서 제거하는 대신 불안정으로 표시하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase

    test_case = LLMTestCase(flaky=True, ...)
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase } from "deepeval/test-case";

    const testCase = new LLMTestCase({ flaky: true, ... });
    ```

<!-- -->

불안정한 테스트 케이스가 실패하면 `assert_test()`는 `AssertionError`를 발생시키는 대신 경고를 출력하므로(TypeScript: `expect(testCase).toPass()`는 테스트를 실패시키는 대신 경고를 출력합니다), 실패는 테스트 실행 결과에 기록되면서도 CI 파이프라인은 계속 진행됩니다. `LLMTestCase`와 `ConversationalTestCase` 모두 `flaky` 매개변수를 지원합니다.

개별 **지표**도 불안정으로 표시할 수 있습니다(`AnswerRelevancyMetric(flaky=True)`). 불안정한 지표의 점수와 판정은 여전히 보고되지만, 그 실패는 실행된 테스트 케이스를 실패시키지 않습니다.

## CI/CD 평가를 위한 YAML 파일

`.yml`에 `deepeval test run`을 넣어 푸시나 PR마다 단위 테스트를 실행하세요. 이 예제는 `OPENAI_API_KEY`를 LLM 심사자로 사용해 로컬에서 평가를 실행합니다. 결과를 Confident AI로 보내려면 `CONFIDENT_API_KEY`를 추가하세요.

<!-- -->

=== "Python"

    ```yaml
    name: LLM App `deepeval` Tests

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
    name: LLM App `deepeval` Tests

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

`deepeval test run`에 사용할 수 있는 선택적 플래그를 알아보려면 [여기를 클릭하세요](evaluation-flags-and-configs.md#flags-for-deepeval-test-run).

!!! tip "운영 환경에서 얻는 골든"
    CI가 성공해도 직접 작성한 골든만 다룬 것입니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)에서는 모든 운영 추적에 평가가 실행되어 실패한 것을 표시하고, 실패한 추적은 다음 CI 실행을 위한 골든이 됩니다.

    [운영 환경의 스팬 수준 평가](https://www.confident-ai.com/docs/llm-tracing/introduction): CI/CD 검사가 통과한 뒤에도 운영 환경에서 구성 요소를 계속 평가합니다.

## 공식 실행으로 표시하기

Confident AI에서 테스트 실행을 **공식** 테스트 실행으로 지정할 수 있습니다. 이는 이후 실행의 회귀를 비교하는 기준이 되는, 양호하다고 표시한 실행입니다. 실행이 완료되면 표시하도록 `--official` 플래그(또는 `-o`)를 추가하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval test run test_llm_app.py --official
    ```

=== "TypeScript"

    ```bash
    npx deepeval test run llm_app.test.ts --official
    ```

<!-- -->

`deepeval test run`이 아니라 `evaluate()`로 평가한다면 대신 `official=True`를 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval import evaluate

    evaluate(test_cases=[...], metrics=[...], official=True)
    ```

=== "TypeScript"

    ```typescript
    import { evaluate } from "deepeval";

    await evaluate([...], [...], { official: true });
    ```

<!-- -->

모든 기준선이 병합되고 운영에 사용할 준비가 된 코드를 반영하도록 보통 메인 브랜치에서 이렇게 합니다.

!!! note "Note"
    공식 실행은 Confident AI에 있으므로 실행을 공식으로 표시하려면 `CONFIDENT_API_KEY`가 필요합니다.

## 자주 묻는 질문

??? question "`deepeval`은 CI/CD에 어떻게 들어맞나요?"
    언어의 테스트 러너에 평가를 테스트로 작성하고, 파이프라인의 한 단계로 `deepeval test run` 명령을 실행합니다. 실패한 지표는 빌드를 실패시키므로 회귀가 출시되기 전에 잡힙니다.

??? question "단위 테스트와 `evaluate()`의 차이는 무엇인가요?"
    단위 테스트는 CI/CD를 위한 것입니다. 지표가 임곗값 아래로 떨어지면 단언이 실패해 빌드가 실패합니다. 반면 `evaluate()`는 스크립트와 노트북을 위한 것이며 아무것도 실패시키지 않고 결과를 수집합니다. 게이트로 사용하려면 단위 테스트를 사용하세요.

??? question "CI/CD에서 평가를 실행하려면 Confident AI 계정이 필요한가요?"
    아니요. `OPENAI_API_KEY` 같은 LLM 심사자 키를 제공하면 테스트가 완전히 로컬에서 실행됩니다. `CONFIDENT_API_KEY` 추가는 선택 사항이며 결과를 클라우드로 보내기만 합니다.

??? question "어떤 CI 공급자에서 동작하나요?"
    셸 단계를 실행하는 모든 공급자에서 동작합니다. 문서에는 GitHub Actions `.yml`이 나와 있지만, 같은 `deepeval test run` 명령이 GitLab CI, CircleCI, Jenkins 등에서도 동작합니다.

??? question "CI에서 테스트 실행의 속도를 높이거나 제어하려면 어떻게 하나요?"
    병렬화, 캐싱, 오류 무시 같은 `deepeval test run` 플래그를 사용하세요. 전체 목록은 [플래그와 구성](evaluation-flags-and-configs.md#flags-for-deepeval-test-run)을 참고하세요.

??? question "CI 스위트에 무엇이 빠졌는지 어떻게 찾나요?"
    CI 스위트는 예상한 케이스를 테스트합니다. 앱이 서비스되기 시작하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 그럼에도 실패한 운영 추적을 드러내고 이 스위트의 다음 실행을 위한 골든으로 바꿉니다. 이것이 없어도 똑같은 테스트가 여전히 로컬에서 실행됩니다.
