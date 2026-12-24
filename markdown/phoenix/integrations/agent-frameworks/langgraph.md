<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/langgraph | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LangGraph

OpenInference LangChain 계측기로 LangGraph 앱의 모든 그래프 실행, 노드, 모델 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 체인, LLM, 도구 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-langchain) |

=== "Python"

    1. **설치**

        OpenInference LangChain 계측기는 LangChain 앱과 [LangGraph](https://www.langchain.com/langgraph) 그래프를 모두 추적합니다. 이미 [LangChain 통합](langchain.md)을 설정했다면 LangGraph 실행도 추적되므로 이 설정을 건너뛸 수 있습니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-langchain langgraph langchain-openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 LangChain입니다. 애플리케이션 코드보다 먼저 실행하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "langgraph-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 그래프를 만들고 호출하세요. `ChatOpenAI`는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from langchain_core.messages import HumanMessage, SystemMessage
        from langchain_openai import ChatOpenAI
        from langgraph.graph import START, MessagesState, StateGraph

        model = ChatOpenAI(model="gpt-4o-mini")

        def call_model(state: MessagesState) -> MessagesState:
            system_message = SystemMessage("You are a helpful assistant.")
            return {"messages": [model.invoke([system_message, *state["messages"]])]}

        builder = StateGraph(MessagesState)
        builder.add_node("call_model", call_model)
        builder.add_edge(START, "call_model")
        graph = builder.compile()

        result = graph.invoke({"messages": [HumanMessage("Say hello.")]})
        print(result["messages"][-1].content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 그래프 호출은 트레이스 하나이며, 그래프에 대한 CHAIN 스팬, 실행된 각 노드에 대한 CHAIN 스팬, 모델 호출에 대한 LLM 스팬이 있습니다. LangGraph 에이전트를 추적하고 평가하는 과정은 [Tracing and Evaluating LangGraph](https://arize.com/blog/langgraph/)를 읽어 보세요.

## 관련 문서

- **[LangChain](langchain.md)**

- **[OpenAI](../llm-providers/openai.md)**
