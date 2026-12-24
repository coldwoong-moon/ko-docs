<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/restate | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Restate

Restate에서 실행되는 내구성 있는 AI 에이전트를 추적합니다. 에이전트의 LLM 및 도구 스팬과 Restate의 워크플로 단계가 트레이스 하나에 있습니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | Restate의 워크플로 스팬 아래에 있는 에이전트, LLM, 도구 스팬 | [Restate 추적](https://docs.restate.dev/ai/ecosystem-integrations/arize-phoenix)과 [OpenInference](https://github.com/Arize-ai/openinference) 계측기 |

=== "Python"

    1. **설치**

        [Restate](https://restate.dev/)는 AI 에이전트와 워크플로를 복원력 있고 재개 가능하게 만드는 내구성 있는 실행 플랫폼입니다. 재시도, 복구, 오케스트레이션, 에이전트 간 통신, 사람이 개입하는 승인, 작업 제어(취소, 강제 종료, 롤백)를 처리합니다. Restate는 워크플로 단계, 내구성 있는 도구 단계, 사람의 승인 같은 실행 트레이스를 OpenTelemetry 스팬으로 내보냅니다.

        이 예제는 Restate와 함께 [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)를 사용합니다. `restate-sdk`의 `serve` extra는 `restate.serve`가 사용하는 HTTP/2 서버를 설치합니다. zsh에서는 요구 사항을 따옴표로 묶으세요: `"restate-sdk[serve]"`.

        ```bash
        pip install 'restate-sdk[serve]' openai-agents arize-phoenix-otel openinference-instrumentation-openai-agents
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. 에이전트 스팬이 Restate의 스팬 아래에 중첩되도록, Phoenix 트레이서 제공자를 감싸는 `RestateTracerProvider`를 계측기에 제공하세요.

        ```python title="app.py"
        import os

        from openinference.instrumentation.openai_agents import OpenAIAgentsInstrumentor
        from phoenix.otel import register
        from restate.ext.tracing import RestateTracerProvider

        # Initialize Phoenix (sets up the global OTel tracer provider + exporter)
        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "restate-app"),
        )

        # Nest the OpenAI Agents SDK spans under Restate's spans
        OpenAIAgentsInstrumentor().instrument(
            tracer_provider=RestateTracerProvider(tracer_provider),
        )
        ```

        !!! info

            Phoenix의 트레이스 계층은 실제 실행 흐름을 그대로 반영합니다. 에이전트 단계(LLM 호출, 도구 호출)와 내구성 있는 워크플로 단계(부수 효과, 상태 업데이트, 재시도)가 같은 트레이스에 나타납니다.

    3. **앱 실행**

        [Restate의 OpenAI Agents SDK 통합](https://docs.restate.dev/ai/sdk-integrations/openai-agents-sdk)을 통해 내구성 있는 도구 실행을 갖춘 에이전트 서비스를 정의하세요. 에이전트는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import asyncio

        import restate
        from agents import Agent
        from restate.ext.openai import DurableRunner, durable_function_tool, restate_context

        # Durable tool — retried and recovered on failure
        @durable_function_tool
        async def get_weather(city: str) -> dict:
            """Get the current weather for a given city."""

            # Do durable steps using the Restate context
            async def call_weather_api(city: str) -> dict:
                return {"temperature": 23, "description": "Sunny and warm."}

            return await restate_context().run_typed("Get weather", call_weather_api, city=city)

        weather_agent = Agent(
            name="WeatherAgent",
            instructions="You are a helpful agent that provides weather updates.",
            tools=[get_weather],
        )

        agent_service = restate.Service("agent")

        # Serve your agent as an HTTP handler
        @agent_service.handler()
        async def run(_ctx: restate.Context, message: str) -> str:
            result = await DurableRunner.run(weather_agent, message)
            return result.final_output

        # Run the agent as an ASGI app
        app = restate.app(services=[agent_service])

        if __name__ == "__main__":
            try:
                # Serves on port 9080 (or $PORT) until you stop it
                asyncio.run(restate.serve(app))
            finally:
                tracer_provider.force_flush()
        ```

        `python app.py`를 실행하여 에이전트를 제공하세요. 그런 다음 [Restate Phoenix 문서](https://docs.restate.dev/ai/ecosystem-integrations/arize-phoenix#run-the-example)에 나온 대로 Restate 서버를 시작하고, 서비스를 등록하고, 요청을 보내세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 호출은 트레이스 하나이며, 호출과 내구성 있는 단계에 대한 Restate의 스팬이 있고 그 아래에 에이전트, LLM, 도구 스팬이 있습니다. 각 LLM 호출에 대해 Restate 실행 저널의 항목 옆에서 입력, 출력, 모델 구성, 토큰 사용량을 살펴볼 수 있습니다.

    ### 다른 에이전트 프레임워크 사용하기

    Restate는 Pydantic AI와 Google ADK 같은 다른 에이전트 프레임워크도 지원합니다. 프레임워크에 맞는 [OpenInference 계측기](https://github.com/Arize-ai/openinference/tree/main)를 설치하고 같은 `RestateTracerProvider`를 전달하세요. 프레임워크의 전체 목록은 [Restate AI 문서](https://docs.restate.dev/ai)를 참고하세요. 전체 프로젝트는 [Restate와 Phoenix 예제](https://github.com/restatedev/ai-examples/tree/main/openai-agents/examples/arize_phoenix)를 참고하세요.

## 관련 문서

- **[OpenAI Agents](openai-agents.md)**

- **[Temporal](temporal.md)**
