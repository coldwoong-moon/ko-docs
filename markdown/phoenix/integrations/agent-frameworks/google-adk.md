<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/google-adk | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Google ADK

Python이나 Java에서 Google의 Agent Development Kit(ADK)로 만든 앱의 에이전트 실행, Gemini 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · Java | 에이전트, LLM, 도구 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-google-adk)과 [Java](https://github.com/Arize-ai/openinference/tree/main/java/instrumentation/openinference-instrumentation-adk-java)용 OpenInference |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-google-adk google-adk
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Google ADK입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "google-adk-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        `GOOGLE_API_KEY`를 설정합니다. 다른 인증 방법과 ADK가 읽는 다른 환경 변수는 [ADK 문서](https://google.github.io/adk-docs/)를 참고하세요.

        ```bash
        export GOOGLE_API_KEY=[your_key_here]
        ```

        평소처럼 에이전트를 실행하세요. 이 에이전트는 질문에 답하기 위해 도구를 호출합니다.

        ```python title="app.py"
        import asyncio

        from google.adk.agents import Agent
        from google.adk.runners import InMemoryRunner
        from google.genai import types

        def get_weather(city: str) -> dict[str, str]:
            """Retrieves the current weather report for a specified city.

            Args:
                city (str): The name of the city for which to retrieve the weather report.

            Returns:
                dict: status and result or error msg.
            """
            if city.lower() == "new york":
                return {
                    "status": "success",
                    "report": (
                        "The weather in New York is sunny with a temperature of 25 degrees"
                        " Celsius (77 degrees Fahrenheit)."
                    ),
                }
            return {
                "status": "error",
                "error_message": f"Weather information for '{city}' is not available.",
            }

        agent = Agent(
            name="test_agent",
            model="gemini-3.6-flash",
            description="Agent to answer questions using tools.",
            instruction="You must use the available tools to find an answer.",
            tools=[get_weather],
        )

        async def main() -> None:
            app_name = "test_instrumentation"
            user_id = "test_user"
            session_id = "test_session"
            runner = InMemoryRunner(agent=agent, app_name=app_name)
            await runner.session_service.create_session(
                app_name=app_name, user_id=user_id, session_id=session_id
            )
            async for event in runner.run_async(
                user_id=user_id,
                session_id=session_id,
                new_message=types.Content(
                    role="user", parts=[types.Part(text="What is the weather in New York?")]
                ),
            ):
                if event.is_final_response() and event.content and event.content.parts:
                    print((event.content.parts[0].text or "").strip())

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나이며, 실행에 대한 AGENT 스팬, Gemini 호출에 대한 LLM 스팬, 각 도구 호출에 대한 TOOL 스팬이 있습니다. ADK 문서에서도 [Phoenix 관측성](https://google.github.io/adk-docs/observability/phoenix/)을 설명합니다.

        !!! info

            계측의 최신 상태는 [`openinference-instrumentation-google-adk` 패키지 설명](https://pypi.org/project/openinference-instrumentation-google-adk/#description)을 참고하세요.

    ### Vertex AI Agent Engine에 배포하기

    !!! warning

        **Vertex AI Agent Engine**에 배포할 때는 메인 애플리케이션 코드가 아니라 **원격 에이전트 모듈에서** 계측을 설정하세요.

    Agent Engine은 전역 OpenTelemetry 상태를 관리합니다. Phoenix가 전역 `TracerProvider`를 사용하면 컨테이너가 시작될 때 Agent Engine이 Phoenix 내보내기 파이프라인을 종료합니다. 그러면 경고와 함께 트레이스가 버려집니다. 이를 막으려면 전역이 아닌 자체 제공자를 Phoenix에 지정하세요.

    위의 패키지에 더해 Agent Engine과 ADK 추가 기능이 포함된 Vertex AI SDK를 설치합니다.

    ```bash
    pip install 'google-cloud-aiplatform[agent_engines,adk]'
    ```

    메인 애플리케이션에서 에이전트 모듈을 배포합니다. `PHOENIX_COLLECTOR_ENDPOINT`를 `/v1/traces` 경로가 포함된 Phoenix의 전체 OTLP 트레이스 URL로 설정하세요. Agent Engine은 사용자의 머신이 아니라 Google Cloud에서 이 URL로 스팬을 보내므로 `localhost` URL은 동작하지 않습니다.

    ```python title="deploy.py"
    import os

    import vertexai
    from vertexai import agent_engines

    vertexai.init(
        project=os.environ["GOOGLE_CLOUD_PROJECT"],
        location=os.environ["GOOGLE_CLOUD_LOCATION"],
        staging_bucket=os.environ["GOOGLE_CLOUD_STAGING_BUCKET"],
    )

    remote_agent = agent_engines.create(
        agent_engine=agent_engines.ModuleAgent(
            module_name="adk_agent",
            agent_name="app",
            # The operations that AdkApp serves, by API mode.
            register_operations={
                "": ["get_session", "list_sessions", "create_session", "delete_session"],
                "async": [
                    "async_get_session",
                    "async_list_sessions",
                    "async_create_session",
                    "async_delete_session",
                    "async_add_session_to_memory",
                    "async_search_memory",
                ],
                "stream": ["stream_query"],
                "async_stream": ["async_stream_query", "streaming_agent_run_with_events"],
            },
        ),
        requirements=[
            "google-cloud-aiplatform[agent_engines,adk]",
            "arize-phoenix-otel",
            "openinference-instrumentation-google-adk",
        ],
        extra_packages=["adk_agent.py"],
        env_vars={
            # Agent Engine reaches this URL, not your machine, so localhost will not work here.
            # Full OTLP traces URL, including the /v1/traces path
            "PHOENIX_COLLECTOR_ENDPOINT": os.environ["PHOENIX_COLLECTOR_ENDPOINT"],
            "PHOENIX_API_KEY": os.environ["PHOENIX_API_KEY"],
        },
    )
    ```

    에이전트 모듈을 `adk_agent.py`로 저장합니다. 전역이 아닌 Phoenix 제공자를 등록하고 그 제공자로 ADK를 계측합니다.

    ```python title="adk_agent.py"
    """The agent module that Vertex AI Agent Engine imports and serves."""

    import os

    from google.adk.agents import Agent
    from openinference.instrumentation.google_adk import GoogleADKInstrumentor
    from phoenix.otel import register
    from vertexai.agent_engines import AdkApp

    tracer_provider = register(
        project_name=os.environ.get("PHOENIX_PROJECT_NAME", "adk-agent"),
        batch=False,  # Use sync export because Agent Engine pauses CPU after requests
        set_global_tracer_provider=False,  # Required: avoids conflict with Agent Engine's global provider
        protocol="http/protobuf",  # Export over HTTPS — Agent Engine cannot reach a self-hosted gRPC port
    )
    GoogleADKInstrumentor().instrument(tracer_provider=tracer_provider)

    root_agent = Agent(
        name="adk_agent",
        model="gemini-3.6-flash",
        instruction="Answer the user's question in one short sentence.",
    )
    app = AdkApp(agent=root_agent)
    ```

## 관련 문서

- **[Google](../llm-providers/google-gen-ai.md)**

- **[VertexAI](../llm-providers/vertexai.md)**
