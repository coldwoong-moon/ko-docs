<!-- 원문: https://deepeval.com/docs/evaluation-llm-tracing | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 추적

LLM 애플리케이션을 추적하면 처음부터 끝까지 전체 실행이 기록됩니다. 이를 통해 애플리케이션이 아무리 복잡해져도 AI 에이전트가 거친 전체 궤적을 평가하고, 개별 구성 요소를 디버깅하고, 모든 [LLM 상호 작용](evaluation-test-cases.md#what-is-an-llm-interaction)을 모니터링할 수 있습니다.

## 빠른 요약

LLM 추적은 여러 개별 스팬으로 이루어집니다. **스팬**은 평가나 디버깅을 위해 사용자가 유연하게 정의하는 범위입니다. 애플리케이션의 전체 **추적**에는 하나 이상의 스팬이 들어 있습니다.

![중첩된 에이전트, 검색기, 임베딩, LLM, 도구 호출 스팬이 있는 단일 LLM 추적으로, 그중 세 개가 LLM 테스트 케이스와 지표에 매핑된 그림](../../../deepeval/media/diagrams/in-house/tracing/trace-span-tree.webp)

가장 중요한 것은 추적과 스팬이 `deepeval`의 평가 범위에 어떻게 매핑되는지 이해하는 것입니다.

- **추적**은 전체 실행을 포착합니다. 최상위 [`LLMTestCase`](evaluation-test-cases.md) 필드는 [종단 간 평가](evaluation-end-to-end-llm-evals.md)를 지원하고, 순서가 있는 스팬 트리는 [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)를 지원합니다.
- **스팬**은 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 위한 `LLMTestCase`입니다. 같은 매개변수가 적용되지만, 검색기, 도구, LLM 호출, 에이전트 단계 같은 **그 한 구성 요소 안에서** 일어난 일을 설명합니다.

따라서 같은 추적이 관찰 가능한 결과, 전체 에이전트 궤적, 선택한 개별 구성 요소라는 세 가지 평가 범위를 담을 수 있습니다. 단위 테스트 방식의 평가에 이미 사용하는 기본 요소(`LLMTestCase`, [지표](metrics-introduction.md), 골든)가 이 모든 범위에서 동작합니다.

??? note "deepeval의 추적이 왜 비침습적인지 알아보기"

    `deepeval`의 추적은 **비침습적**입니다. **최소한의 코드 변경**만 필요하며 LLM 애플리케이션에 **지연 시간을 추가하지 않습니다**. 또한 다음과 같은 특징이 있습니다.

    - **이미 아는 개념을 사용합니다**: LLM 앱에서 구성 요소 하나를 추적하는 데는 평균적으로 코드 3줄이 필요하며, 이미 익숙한 것과 같은 `LLMTestCase`와 [지표](metrics-introduction.md)를 사용합니다.

    - **운영 코드에 영향을 주지 않습니다**: 추적이 운영 환경의 LLM 호출에 영향을 줄까 걱정된다면, 그렇지 않습니다. 추적을 위해 추가하는 `@observe` 데코레이터는 평가 중에 명시적으로 호출할 때만 실행되기 때문입니다.

    - **특정 방식을 강요하지 않습니다**: `deepeval`은 무엇을 "구성 요소"로 보는지 상관하지 않습니다. 사실 평가를 위해 그 범위 안에서 `LLMTestCase`를 설정할 수만 있다면, 구성 요소는 어떤 범위의 무엇이든 될 수 있습니다.

    추적은 원할 때만 실행되며 코드 3줄이면 됩니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.tracing import observe, update_current_span
        from deepeval.metrics import AnswerRelevancyMetric
        from openai import OpenAI

        client = OpenAI()

        @observe(metrics=[AnswerRelevancyMetric()])
        def get_res(query: str):
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": query}]
            ).choices[0].message.content

            update_current_span(input=query, output=response)
            return response
        ```

    === "TypeScript"

        ```typescript
        import { observe, updateCurrentSpan } from "deepeval/tracing";
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import OpenAI from "openai";

        const client = new OpenAI();

        const getRes = observe({
          metrics: [new AnswerRelevancyMetric()],
          fn: async (query: string) => {
            const response = (
              await client.chat.completions.create({
                model: "gpt-4o",
                messages: [{ role: "user", content: query }],
              })
            ).choices[0].message.content;

            updateCurrentSpan({ input: query, output: response });
            return response;
          },
        });
        ```

    <!-- -->

## 왜 추적하나요?

추적은 에이전트를 실행하고, 추적을 조사하고, 실패한 스팬을 찾고, 프롬프트나 코드를 고치고, 평가를 다시 실행하는 로컬 평가 루프를 사용자와 코딩 에이전트 모두가 맥락 전환 없이 이끌 수 있는 것으로 바꿔 줍니다.

[코딩 에이전트 터미널 그림(deepeval.com)](https://deepeval.com/docs/evaluation-llm-tracing)

구체적으로 LLM 애플리케이션을 추적하면 다음을 할 수 있습니다.

- **테스트 케이스를 동적으로 생성하기:** 많은 구성 요소가 상위 단계의 출력에 의존합니다. 추적을 사용하면 데이터가 시스템을 흐르는 동안 런타임에 `LLMTestCase`를 정의할 수 있습니다.

- **정밀하게 디버깅하기:** 도구 호출이든, 중간 출력이든, 컨텍스트 검색 단계든 어디에서 왜 실패하는지 정확히 확인합니다.

- **특정 구성 요소에 맞춘 지표 실행하기:** 앱을 재구성하지 않고도 에이전트, 도구, 검색기, LLM에 `LLMTestCase`를 연결하고 답변 관련성이나 컨텍스트 정밀도 같은 지표를 적용합니다.

- **전체 에이전트 궤적 평가하기:** `evals_iterator()`에 궤적 지표를 전달해 계획, 모델 호출, 도구, 핸드오프, 중간 단계가 함께 어떻게 동작하는지 분석합니다.

- **추적 데이터로 종단 간 평가 실행하기:** 추적의 관찰 가능한 입력과 출력에만 점수를 매기면 될 때는 블랙박스 지표를 사용합니다.

!!! info "궤적 기반 평가에는 추적이 필요합니다"
    출력만으로는 에이전트가 계획을 따랐는지, 효율적인 경로를 선택했는지, 실패한 단계에서 회복했는지 알 수 없습니다. 추적은 순서가 있는 실행 경로를 보존하므로, 실행이 끝난 뒤 [궤적 지표](evaluation-trajectory-based-llm-evals.md)가 이를 평가할 수 있습니다.

## 첫 추적 설정하기

LLM 앱에 추적을 설정하려면 두 가지 핵심 개념을 이해해야 합니다.

- **추적(trace)**: 앱의 전체 실행이며, 순서가 있는 스팬이 실행이 거친 궤적을 이룹니다.
- **스팬(span)**: LLM 호출, 도구 호출, 문서 검색 같은 특정 구성 요소 또는 작업 단위입니다.

추적은 계정 없이 로컬에서 동작합니다. 추적을 Confident AI로도 보내려면 로그인하세요.

```bash
deepeval login
```

마지막으로 앱을 계측할 방법을 고르세요. `deepeval`은 널리 쓰이는 에이전트 프레임워크를 위한 **일급 통합**도 제공하며, 이를 사용하면 설정 없이 또는 한 줄의 설정만으로 `deepeval`이 추적을 만듭니다.

<!-- -->

=== "Manual Instrumentation"

    LLM 앱의 어떤 함수든 `@observe`로 감싸세요. 각 호출은 **스팬**이 되고, 가장 바깥쪽 호출은 **추적**이 됩니다. `@observe`가 붙은 함수들이 서로 호출하면 스팬이 자연스럽게 중첩됩니다.

    <!-- -->

    === "Python"

        ```python title="main.py"
        from openai import OpenAI
        from deepeval.tracing import observe

        @observe()
        def retriever(query: str) -> list[str]:
            # Your retrieval logic
            return [f"Context for the given {query}"]

        @observe()
        def llm_app(query: str) -> str:
            context = retriever(query)
            return OpenAI().chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": f"{query}\n\n{context}"}],
            ).choices[0].message.content

        llm_app("Who founded DeepEval?")
        ```

    === "TypeScript"

        ```typescript title="main.ts"
        import { observe } from "deepeval/tracing";
        import OpenAI from "openai";

        const retriever = observe({
          fn: async (query: string) => {
            // Your retrieval logic
            return [`Context for the given ${query}`];
          },
        });

        const llmApp = observe({
          fn: async (query: string) => {
            const context = await retriever(query);
            const response = await new OpenAI().chat.completions.create({
              model: "gpt-4o",
              messages: [{ role: "user", content: `${query}\n\n${context}` }],
            });
            return response.choices[0].message.content;
          },
        });

        await llmApp("Who founded DeepEval?");
        ```

    <!-- -->

    `@observe`는 몇 가지 선택적 매개변수를 받습니다.

    - [선택 사항] `metrics`: [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 위해 연결할 `BaseMetric`의 리스트입니다.
    - [선택 사항] `name`: 추적 트리에서 이 스팬을 표시하는 이름입니다(기본값은 함수 이름).
    - [선택 사항] `type`: 스팬을 분류합니다. [유형별로 스팬 분류하기](#classify-spans-by-type)를 참고하세요.

=== "LangChain"

    `create_agent`로 에이전트를 만들고 `invoke` 메서드에 `deepeval`의 `CallbackHandler`를 전달합니다.

    ```python title="langchain_agent.py"
    from langchain.agents import create_agent
    from deepeval.integrations.langchain import CallbackHandler

    def multiply(a: int, b: int) -> int:
        """Multiply two numbers."""
        return a * b

    agent = create_agent(
        model="openai:gpt-4o-mini",
        tools=[multiply],
        system_prompt="Be concise.",
    )

    agent.invoke(
        {"messages": [{"role": "user", "content": "What is 3 * 12?"}]},
        config={"callbacks": [CallbackHandler()]},
    )
    ```

    전체 기능은 [LangChain 통합](../integrations/frameworks/langchain.md)을 참고하세요.

=== "LangGraph"

    `StateGraph`(LangGraph의 핵심 추상화)를 구성하고 `invoke` 메서드에 `deepeval`의 `CallbackHandler`를 전달합니다.

    ```python title="langgraph_agent.py"
    from langchain.chat_models import init_chat_model
    from langgraph.graph import StateGraph, MessagesState, START, END
    from deepeval.integrations.langchain import CallbackHandler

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

    graph.invoke(
        {"messages": [{"role": "user", "content": "What is 3 * 12?"}]},
        config={"callbacks": [CallbackHandler()]},
    )
    ```

    전체 기능은 [LangGraph 통합](../integrations/frameworks/langgraph.md)을 참고하세요.

=== "OpenAI"

    `from openai import OpenAI`를 `from deepeval.openai import OpenAI`로 그대로 바꿉니다. 모든 `chat.completions.create(...)`, `chat.completions.parse(...)`, `responses.create(...)` 호출이 자동으로 LLM 스팬이 됩니다.

    <!-- -->

    === "Python"

        ```python title="openai_app.py"
        from deepeval.openai import OpenAI

        client = OpenAI()
        client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "Hello"}],
        )
        ```

    === "TypeScript"

        ```typescript title="openai_app.ts"
        import { instrumentOpenAI } from "deepeval/openai";
        import OpenAI from "openai";

        const client = new OpenAI();
        instrumentOpenAI(client);
        await client.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: "Hello" }],
        });
        ```

    <!-- -->

    (비동기, 스트리밍, 도구 호출을 포함한) 전체 기능은 [OpenAI 통합](../integrations/frameworks/openai.md)을 참고하세요.

=== "Pydantic AI"

    `Agent`의 `instrument` 키워드에 `DeepEvalInstrumentationSettings()`를 전달합니다.

    ```python title="pydanticai.py"
    from pydantic_ai import Agent
    from deepeval.integrations.pydantic_ai import DeepEvalInstrumentationSettings

    agent = Agent(
        "openai:gpt-4.1",
        system_prompt="Be concise.",
        instrument=DeepEvalInstrumentationSettings(),
    )

    agent.run_sync("Greetings, AI Agent.")
    ```

    전체 기능은 [Pydantic AI 통합](../integrations/frameworks/pydanticai.md)을 참고하세요.

=== "AgentCore"

    AgentCore 앱을 만들기 전에 `instrument_agentcore()`를 호출합니다. 같은 호출이 AgentCore 안에서 실행되는 [Strands](https://strandsagents.com/) 에이전트도 계측합니다.

    ```python title="agentcore_agent.py"
    from bedrock_agentcore import BedrockAgentCoreApp
    from strands import Agent
    from deepeval.integrations.agentcore import instrument_agentcore

    instrument_agentcore()

    app = BedrockAgentCoreApp()
    agent = Agent(model="amazon.nova-lite-v1:0")

    @app.entrypoint
    def invoke(payload, context):
        return {"result": str(agent(payload.get("prompt")))}
    ```

    (Strands 전용 스팬을 포함한) 전체 기능은 [AgentCore 통합](https://deepeval.com/integrations/frameworks/agentcore)을 참고하세요.

=== "Strands"

    Strands 에이전트를 만들거나 호출하기 전에 `instrument_strands()`를 호출합니다. Strands를 직접 실행하는 경우(스크립트, 서비스, 노트북)에 사용하세요. 가장 바깥쪽 경계가 AgentCore 앱 진입점이라면 대신 AgentCore 탭을 사용하세요.

    ```python title="strands_agent.py"
    from strands import Agent
    from strands.models.openai import OpenAIModel

    from deepeval.integrations.strands import instrument_strands

    instrument_strands()

    agent = Agent(
        model=OpenAIModel(model_id="gpt-4o-mini"),
        system_prompt="You are a helpful assistant.",
    )

    agent("Help me return my order.")
    ```

    전체 기능은 [Strands 통합](https://deepeval.com/integrations/frameworks/strands)을 참고하세요.

=== "Anthropic"

    `from anthropic import Anthropic`을 `from deepeval.anthropic import Anthropic`으로 그대로 바꿉니다. 모든 `messages.create(...)` 호출이 자동으로 LLM 스팬이 됩니다.

    ```python title="anthropic_app.py"
    from deepeval.anthropic import Anthropic

    client = Anthropic()
    client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": "Hello"}],
    )
    ```

    (비동기, 스트리밍, 도구 사용을 포함한) 전체 기능은 [Anthropic 통합](../integrations/frameworks/anthropic.md)을 참고하세요.

=== "LlamaIndex"

    LlamaIndex의 계측 디스패처에 `deepeval`의 이벤트 핸들러를 등록합니다.

    ```python title="llamaindex.py"
    import asyncio
    from llama_index.llms.openai import OpenAI
    from llama_index.core.agent import FunctionAgent
    import llama_index.core.instrumentation as instrument

    from deepeval.integrations.llama_index import instrument_llama_index

    instrument_llama_index(instrument.get_dispatcher())

    def multiply(a: float, b: float) -> float:
        return a * b

    agent = FunctionAgent(
        tools=[multiply],
        llm=OpenAI(model="gpt-4o-mini"),
        system_prompt="You are a helpful calculator.",
    )

    asyncio.run(agent.run("What is 8 multiplied by 6?"))
    ```

    전체 기능은 [LlamaIndex 통합](https://deepeval.com/integrations/frameworks/llamaindex)을 참고하세요.

=== "OpenAI Agents"

    `DeepEvalTracingProcessor`를 한 번 등록한 다음, `deepeval`의 `Agent`와 `function_tool` 심으로 에이전트를 만듭니다.

    ```python title="openai_agents.py"
    from agents import Runner, add_trace_processor
    from deepeval.openai_agents import Agent, DeepEvalTracingProcessor, function_tool

    add_trace_processor(DeepEvalTracingProcessor())

    @function_tool
    def get_weather(city: str) -> str:
        return f"It's always sunny in {city}!"

    agent = Agent(
        name="weather_agent",
        instructions="Answer weather questions concisely.",
        tools=[get_weather],
    )

    Runner.run_sync(agent, "What's the weather in Paris?")
    ```

    전체 기능은 [OpenAI Agents 통합](../integrations/frameworks/openai-agents.md)을 참고하세요.

=== "Google ADK"

    `LlmAgent`를 만들기 전에 `instrument_google_adk()`를 한 번 호출합니다.

    ```python title="google_adk.py"
    import asyncio
    from google.adk.agents import LlmAgent
    from google.adk.runners import InMemoryRunner
    from google.genai import types

    from deepeval.integrations.google_adk import instrument_google_adk

    instrument_google_adk()

    agent = LlmAgent(model="gemini-2.0-flash", name="assistant", instruction="Be concise.")
    runner = InMemoryRunner(agent=agent, app_name="deepeval-quickstart")
    ```

    전체 기능은 [Google ADK 통합](https://deepeval.com/integrations/frameworks/google-adk)을 참고하세요.

=== "CrewAI"

    `instrument_crewai()`를 한 번 호출한 다음, `deepeval`의 `Crew`, `Agent`, `@tool` 심으로 크루를 만듭니다.

    ```python title="crewai.py"
    from crewai import Task
    from deepeval.integrations.crewai import instrument_crewai, Crew, Agent

    instrument_crewai()

    coder = Agent(
        role="Consultant",
        goal="Write a clear, concise explanation.",
        backstory="An expert consultant with a keen eye for software trends.",
    )

    task = Task(
        description="Explain the latest trends in AI.",
        agent=coder,
        expected_output="A clear and concise explanation.",
    )

    crew = Crew(agents=[coder], tasks=[task])
    crew.kickoff()
    ```

    전체 기능은 [CrewAI 통합](https://deepeval.com/integrations/frameworks/crewai)을 참고하세요.

<!-- -->

🎉🥳 **축하합니다!** 이제 계측한 앱을 호출하면 추적이 만들어집니다. 이 페이지의 나머지에서는 테스트 케이스 연결, 유형별 스팬 분류, 메타데이터 추가 등 추적으로 할 수 있는 일을 다룹니다.

!!! caution "Caution"
    이 문서의 나머지 예제는 수동으로 계측한 AI 에이전트에서 작업을 수행하는 방법을 보여 주지만, **모든 통합**에서도 똑같이 할 수 있습니다. 사용하는 통합에서 하는 방법은 [여기를 클릭](../integrations/index.md)해 알아보세요.

## 추적과 스팬에 테스트 케이스 설정하기

이것은 **이 페이지에서 가장 중요한 개념**입니다. 추적은 최상위 테스트 케이스와 순서가 있는 스팬 트리를 모두 보존하며, 모든 스팬은 자체 구성 요소 테스트 케이스를 담을 수 있습니다.

- **추적 = 종단 간 결과 + 에이전트 궤적**: 추적 수준의 `LLMTestCase`는 사용자가 무엇을 물었고 앱이 최종적으로 무엇을 만들어 냈는지 설명하고, 중첩된 스팬은 그 사이에 거친 경로를 보존합니다. 전자는 [종단 간 평가](evaluation-end-to-end-llm-evals.md)에, 순서가 있는 전체 추적은 [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)에 사용하세요. 추적 수준 필드는 `update_current_trace`로 설정합니다.
- **스팬 = 구성 요소 수준 `LLMTestCase`**: 매개변수는 같지만 검색기, 도구, 단일 LLM 호출 같은 **그 한 구성 요소 안에서** 일어난 일로 범위가 제한됩니다. [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)에 사용합니다. `update_current_span`으로 설정합니다.

두 함수는 **같은** `LLMTestCase` 매개변수를 받으며, 둘 다 `@observe`가 붙은 코드 안 어디에서나 호출할 수 있습니다. 전형적인 패턴은 개별적으로 평가하려는 구성 요소 안에서 스팬 수준 테스트 케이스를 설정하고, 그 스팬에서 추적 수준 데이터가 쌓이게 하고, 궤적 지표를 위해 전체 스팬 순서를 유지하는 것입니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from openai import OpenAI
    from deepeval.tracing import observe, update_current_trace, update_current_span

    @observe()
    def retriever(query: str) -> list[str]:
        chunks = ["List", "of", "text", "chunks"]
        update_current_span(input=query, retrieval_context=chunks)   # span test case
        update_current_trace(retrieval_context=chunks)               # contributes to trace test case
        return chunks

    @observe()
    def llm_app(query: str) -> str:
        chunks = retriever(query)
        res = OpenAI().chat.completions.create(
            model="gpt-4o", messages=[{"role": "user", "content": f"{query}\n\n{chunks}"}],
        ).choices[0].message.content

        update_current_span(input=query, output=res)       # span test case
        update_current_trace(input=query, output=res)      # finishes trace test case
        return res
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import {
      observe,
      updateCurrentTrace,
      updateCurrentSpan,
    } from "deepeval/tracing";
    import OpenAI from "openai";

    const retriever = observe({
      fn: async (query: string) => {
        const chunks = ["List", "of", "text", "chunks"];
        updateCurrentSpan({ input: query, retrievalContext: chunks });   // span test case
        updateCurrentTrace({ retrievalContext: chunks });                // contributes to trace test case
        return chunks;
      },
    });

    const llmApp = observe({
      fn: async (query: string) => {
        const chunks = await retriever(query);
        const res = (
          await new OpenAI().chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "user", content: `${query}\n\n${chunks}` }],
          })
        ).choices[0].message.content;

        updateCurrentSpan({ input: query, output: res });    // span test case
        updateCurrentTrace({ input: query, output: res });   // finishes trace test case
        return res;
      },
    });
    ```

<!-- -->

서로 다른 스팬에서 두 함수 중 하나를 **여러 번** 호출할 수 있습니다. 값은 호출 전반에 걸쳐 병합되며, 나중 호출이 이전 호출을 재정의합니다.

덕분에 데이터가 앱을 흐르는 동안 추적 수준 테스트 케이스가 점진적으로 만들어질 수 있습니다. 검색기 스팬은 `retrieval_context`를, 생성기 스팬은 `output`을 제공하며, 실행이 끝날 때쯤에는 완전한 `LLMTestCase`와 평가할 수 있는 에이전트 궤적을 갖게 됩니다.

## 테스트 케이스 매개변수를 추적과 스팬에 매핑하기

`update_current_trace`와 `update_current_span`은 모두 같은 `LLMTestCase` 매개변수 집합을 키워드 인수로 풀어서 받습니다. 이름은 [`LLMTestCase`](evaluation-test-cases.md)와 일대일로 대응합니다. 이름이 바뀐 것은 `actual_output`뿐이며, 추적/스팬에서는 단순히 `output`이 됩니다(더 짧을 뿐 같은 필드입니다).

| `LLMTestCase` 매개변수 | `update_current_trace` / `update_current_span` |
| ----------------------- | ---------------------------------------------- |
| `input`                 | `input`                                        |
| `actual_output`         | `output`                                       |
| `expected_output`       | `expected_output`                              |
| `retrieval_context`     | `retrieval_context`                            |
| `context`               | `context`                                      |
| `tools_called`          | `tools_called`                                 |
| `expected_tools`        | `expected_tools`                               |
| `tags`                  | `tags` *(추적 전용)*                          |
| `metadata`              | `metadata`                                     |

!!! tip "평가에 `tags`와 `metadata` 사용하기"
    `tags`와 `metadata`는 필터링과 시각화만을 위한 것이 아닙니다. [`GEval`](metrics-llm-evals.md) 같은 사용자 지정 지표가 읽을 수 있는 실제 테스트 케이스 필드입니다. 평가 기준이 사용자 등급이나 검색 소스 등에 따라 달라진다면, `tags` / `metadata`로 추적/스팬에 설정하고 `GEval` 기준에서 참조하세요.

## 코딩 에이전트를 위해 추적 다듬기

추적은 사람만 읽는 것이 아닙니다. 로컬에서 평가를 실행하다 지표가 실패하면, **Claude Code, Codex, Cursor** 같은 코딩 에이전트도 실패한 추적을 컨텍스트로 불러와 어떤 프롬프트, 검색기, 도구가 실제로 회귀를 일으켰는지 알아냅니다.

추적 트리가 자신을 더 잘 설명할수록 에이전트가 함수 이름에서 추측할 일이 줄고, 일반적인 수정 대신 실제 수정을 더 빨리 제안할 수 있습니다.

### 추적 이름

기본적으로 추적에는 이름이 없습니다. 실패한 실행이 "`llm_app` failed at `retrieve`" 대신 "Customer support flow failed at retriever"로 읽히도록 런타임에 `update_current_trace(name=...)`로 이름을 설정하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.tracing import observe, update_current_trace

    @observe()
    def llm_app(query: str):
        update_current_trace(name="Customer support flow")
        # ...
    ```

=== "TypeScript"

    ```typescript
    import { observe, updateCurrentTrace } from "deepeval/tracing";

    const llmApp = observe({
      fn: async (query: string) => {
        updateCurrentTrace({ name: "Customer support flow" });
        // ...
      },
    });
    ```

<!-- -->

스팬 이름의 기본값은 데코레이터가 붙은 함수의 이름이며 보통 충분히 설명적입니다. 그러나 함수 이름이 스팬이 실제로 하는 일을 반영하지 않는다면 언제든 `update_current_span(name=...)`으로 재정의할 수 있습니다.

### 스팬 유형

`@observe`의 `type` 매개변수는 평가 입력이 아니라 **레이블**입니다. 점수에는 영향을 주지 **않으며**, `metrics`는 스팬의 범위에만 관심이 있습니다. 이 매개변수는 추적 트리를 일반적인 호출 그래프에서 유형이 있는 그래프로 바꿔 줍니다. 따라서 "이 `retriever` 스팬이 입력 `X`에 대해 청크 0개를 반환했다"를 읽는 코딩 에이전트는 함수 이름에서 역할을 추론하지 않고도 바로 이해합니다.

네 가지 내장 유형과 사용자 지정 대체 유형이 있습니다. 각 유형은 몇 가지 유형별 키워드 인수를 받습니다.

| `type`                  | 용도                              | 유형별 키워드 인수                                                                                                                  |
| ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `"llm"`                 | 언어 모델 호출           | `model`, `cost_per_input_token`, `cost_per_output_token`(데코레이터); `update_llm_span`을 통한 `input_token_count`, `output_token_count` |
| `"retriever"`           | 벡터 저장소에서 청크를 가져옴   | `embedder`(데코레이터); `update_retriever_span`을 통한 `top_k`, `chunk_size`                                                             |
| `"tool"`                | LLM/에이전트가 호출하는 함수     | `description`                                                                                                                         |
| `"agent"`               | 자율적인 의사 결정 단계   | `available_tools`, `handoff_agents`                                                                                                   |
| 그 밖의 모든 것(기본값) | 사용자 지정(묶기 또는 범용) | 없음                                                                                                                                     |

<!-- -->

=== "Python"

    ```python
    from deepeval.tracing import observe

    @observe(type="retriever", embedder="text-embedding-3-small")
    def retrieve(query: str) -> list[str]: ...

    @observe(type="llm", model="gpt-4o")
    def generate(prompt: str) -> str: ...

    @observe(type="tool", description="Search the web for a query.")
    def web_search(query: str) -> str: ...

    @observe(type="agent", available_tools=["search", "calculator"])
    def supervisor_agent(query: str) -> str: ...
    ```

=== "TypeScript"

    ```typescript
    import { observe } from "deepeval/tracing";

    const retrieve = observe({
      type: "retriever",
      embedder: "text-embedding-3-small",
      fn: async (query: string) => { /* ... */ },
    });

    const generate = observe({
      type: "llm",
      model: "gpt-4o",
      fn: async (prompt: string) => { /* ... */ },
    });

    const webSearch = observe({
      type: "tool",
      description: "Search the web for a query.",
      fn: async (query: string) => { /* ... */ },
    });

    const supervisorAgent = observe({
      type: "agent",
      availableTools: ["search", "calculator"],
      fn: async (query: string) => { /* ... */ },
    });
    ```

<!-- -->

!!! tip "스팬 유형은 그대로 이어집니다"
    추적을 [Confident AI](#evaluating-production-traces)로도 보낸다면 스팬 유형이 그대로 이어집니다. LLM 스팬에는 모델 + 토큰 비용이, 검색기 스팬에는 청크 크기와 top-k가, 도구 스팬에는 도구 설명이 표시됩니다. 같은 `type` 매개변수를 쓰며 추가 코드가 필요 없습니다.

## 런타임에 골든 참조하기

`deepeval`에서 **골든**은 실제 출력과 기대 출력을 비교하는 등 지표가 사용하는 참조 테스트 케이스입니다. 평가 중에 활성 골든을 읽어 그 `expected_output`을 스팬이나 추적에 전달할 수 있습니다.

```python
from deepeval.dataset import get_current_golden
from deepeval.tracing import observe, update_current_span, update_current_trace

@observe()
def tool(input: str):
    result = ...  # produce your model or tool output

    golden = get_current_golden()                  # active golden for this test
    expected = golden.expected_output if golden else None

    # set on the span (component-level)
    update_current_span(input=input, output=result, expected_output=expected)

    # or set on the trace (end-to-end)
    update_current_trace(input=input, output=result, expected_output=expected)
    return result
```

데이터셋의 `expected_output`을 사용하지 않으려면 대신 직접 만든 문자열을 전달하세요.

---

## 종료 전에 추적 플러시하기

추적은 백그라운드 스레드에서 묶음으로 Confident AI에 내보내지므로, 마지막으로 추적된 호출 직후 종료되는 프로세스는 추적을 보내기 전에 끝날 수 있습니다. 추적이 전송되기를 기다리려면 `flush_traces()`를 호출하세요.

```python title="main.py"
import deepeval

def main():
    run_agent()

    if not deepeval.flush_traces(timeout=30.0):
        print("Some traces were not sent before shutdown")
```

보낼 것이 남아 있지 않으면 `True`를, 추적이 아직 대기 중인 상태로 `timeout`(기본값 30초)이 지나면 `False`를 반환합니다. `async` 코드에서는 기다리는 동안 이벤트 루프가 계속 실행되도록 `a_flush_traces()`를 사용하세요.

```python title="main.py"
import deepeval

async def main():
    await run_agent()

    await deepeval.a_flush_traces(timeout=30.0)
```

이는 수명이 짧은 작업, 서버리스 핸들러, 필요에 따라 제거되는 샌드박스에 알맞은 도구입니다. 대기 중인 추적은 인터프리터가 종료될 때도 전송되지만, 그 경우에는 전송이 완료되었는지 알 방법이 없습니다.

## 운영 추적 평가하기

위의 모든 것은 완전히 로컬에서 실행되며 계정이 필요하지 않습니다. 앱이 서비스되기 시작하면 같은 추적을 [Confident AI](https://www.confident-ai.com/products/llm-observability)로 보낼 수 있습니다. Confident AI는 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내고, 실패 유형으로 묶고, 추적 전반에 걸친 사용자 감정과 행동을 보여 줍니다.

[Confident AI를 위한 LLM 추적 설정 방법 알아보기](https://www.confident-ai.com/docs/llm-tracing/introduction): @observe가 붙은 앱에서 추적을 실시간으로 스트리밍합니다.

**추가 코드 없이** 이를 얻을 수 있습니다. 로그인하기만 하면 됩니다.

```bash
deepeval login
```

로그인하면 `@observe`가 붙은 같은 앱이 추적을 실시간으로 스트리밍합니다. 실패한 추적은 적절한 주석자에게 전달되어 다음 평가를 위한 골든이 될 수 있으며, 추적이 들어오는 대로 전체 궤적이나 개별 스팬에 [온라인 평가](https://www.confident-ai.com/docs/llm-tracing/online-evals)가 실행됩니다.

## 다음 단계

추적이 생겼으니 이제 관찰 가능한 결과를 종단 간으로, 또는 전체 에이전트 궤적이나 개별 구성 요소를 평가할 수 있습니다.

  - [**종단 간 평가**](evaluation-end-to-end-llm-evals.md): 관찰 가능한 입력과 출력을 블랙박스로 보고 점수를 매깁니다.

  - [**궤적 기반 평가**](evaluation-trajectory-based-llm-evals.md): AI 에이전트가 거친, 순서가 있는 전체 경로에 점수를 매깁니다.

  - [**구성 요소 수준 평가**](evaluation-component-level-llm-evals.md): 추적 안에서 선택한 스팬에 점수를 매깁니다.

## 자주 묻는 질문

??? question "추적이란 무엇이며 왜 평가에 사용하나요?"
    추적은 LLM 앱의 실행을 스팬(검색기, 도구, LLM 호출, 에이전트)의 트리로 기록합니다. 순서가 있는 이 트리로 전체 에이전트 경로에 대한 [궤적 기반 평가](evaluation-trajectory-based-llm-evals.md)를 할 수 있고, 개별 스팬은 중간값을 위로 끌어올리려고 코드를 다시 작성하지 않아도 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 지원합니다.

??? question "추적을 설정하는 데 코드가 얼마나 필요한가요?"
    보통 구성 요소마다 `@observe` 데코레이터 하나면 됩니다. 함수 안에서 `update_current_span()`으로 지표와 테스트 케이스를 추가하면 나머지는 `deepeval`이 처리합니다.

??? question "반드시 `@observe`를 사용해야 하나요, 아니면 사용 중인 프레임워크에서 추적이 자동으로 동작하나요?"
    둘 다입니다. `@observe`를 사용한 수동 계측 외에도, `deepeval`은 프레임워크가 내보내는 스팬을 자동으로 추적하는 LangChain, LangGraph, LlamaIndex, Pydantic AI, CrewAI 등을 위한 기본 [통합](../integrations/index.md)을 제공합니다. 보통 설정 호출 한 번으로 전체 궤적과 개별 구성 요소가 모두 보존됩니다.

??? question "추적하면 운영 환경에서 지표가 실행되나요?"
    기본적으로는 아닙니다. `evaluate()`나 `assert_test()` 밖에서 `@observe`가 붙은 앱을 실행하면 지표가 실행되지 않습니다.

??? question "추적을 사용하려면 계정이 필요한가요?"
    아니요. 스팬, 스팬의 테스트 케이스, 스팬 유형, 메타데이터, 토큰 비용 등 모든 것이 완전히 로컬에서 실행됩니다. 계정은 추적을 Confident AI로 보내려는 경우에만 필요합니다.

??? question "이 추적으로 운영 환경의 실패를 잡아낼 수 있나요?"
    네. [Confident AI](https://www.confident-ai.com/products/llm-observability)에 로그인하면 추가 코드 없이 같은 추적이 전송됩니다. 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내고, 적절한 주석자에게 전달하고, 다음 평가를 위한 골든으로 바꿉니다. 선택 사항이며 이것이 없어도 로컬 추적은 똑같이 동작합니다.
