<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/agentspec | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Agent Spec

Agent Spec Tracing을 내보내는 모든 런타임 어댑터에서, Open Agent Spec으로 정의한 에이전트와 플로를 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, LLM, 도구, 체인 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-agentspec) |

=== "Python"

    1. **설치**

        [Open Agent Spec(Agent Spec)](https://oracle.github.io/agent-spec/)은 에이전트 시스템을 정의하기 위한 이식 가능한 언어입니다. 독립형 에이전트와 구조화된 에이전트 워크플로의 구성 요소, 그리고 이를 다중 에이전트 시스템으로 조합하는 공통 방식을 정의합니다.

        [Agent Spec Tracing](https://oracle.github.io/agent-spec/development/agentspec/tracing.html)은 에이전트와 플로 실행이 트레이스를 내보내는 방식을 표준화하는 Agent Spec의 확장입니다. 런타임 어댑터는 서로 다른 프레임워크에서 일관된 트레이스를 내보내고, 관측 가능성 백엔드 같은 소비자는 생산자에 관계없이 한 가지 형식을 수집합니다. OpenInference `AgentSpecInstrumentor`는 이 트레이스를 스팬으로 바꾸어 Phoenix로 보냅니다.

        이렇게 하면 [LangGraph](https://www.langchain.com/langgraph)를 백엔드로 하여 Agent Spec 워크플로를 실행하는 Agent Spec용 [LangGraph 어댑터](https://oracle.github.io/agent-spec/development/adapters/langgraph.html)가 설치됩니다. 다른 어댑터와 설치 방법은 [Agent Spec 설치 안내](https://oracle.github.io/agent-spec/development/installation.html#extra-dependencies)를 참고하세요.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-agentspec 'pyagentspec[langgraph]'
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Agent Spec입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "agentspec-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        에이전트를 정의하세요. OpenAI 모델은 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from pyagentspec.agent import Agent
        from pyagentspec.llms import OpenAiConfig

        agent = Agent(
            name="assistant",
            description="A general purpose agent without tools",
            llm_config=OpenAiConfig(name="openai-gpt-5-mini", model_id="gpt-5-mini"),
            system_prompt="You are a helpful assistant. Help the user answering politely.",
        )
        ```

        LangGraph 어댑터로 에이전트를 로드한 다음 요청 하나를 실행하세요.

        ```python title="app.py"
        from langgraph.graph.state import CompiledStateGraph
        from pyagentspec.adapters.langgraph import AgentSpecLoader

        # Transform the Agent Spec agent into an executable LangGraph component.
        # An Agent loads as a compiled LangGraph graph.
        langgraph_agent = AgentSpecLoader().load_component(agent)
        assert isinstance(langgraph_agent, CompiledStateGraph)

        response = langgraph_agent.invoke(
            input={"messages": [{"role": "user", "content": "What is one benefit of tracing AI agents?"}]},
            config={"configurable": {"thread_id": "1"}},
        )
        print("AGENT >>>", response["messages"][-1].content.strip())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나이며, 에이전트에 대한 AGENT 스팬과 모델 호출에 대한 LLM 스팬이 있습니다. 도구 호출은 TOOL 스팬으로, 플로 같은 다른 단계는 CHAIN 스팬으로 나타납니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-agentspec/examples)를 참고하세요.

## 관련 문서

- **[LangGraph](langgraph.md)**

- **[OpenAI](../llm-providers/openai.md)**
