<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/beeai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# BeeAI

Python이나 TypeScript에서 BeeAI Framework로 만든 앱의 에이전트 실행, 모델 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | 에이전트, LLM, 도구 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-beeai)과 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-beeai)용 OpenInference |

=== "Python"

    1. **설치**

        [BeeAI](https://github.com/i-am-bee/beeai-framework)는 AI 에이전트와 다중 에이전트 시스템을 만들기 위한 오픈 소스 프레임워크입니다. zsh에서는 요구 사항을 따옴표로 묶으세요: `"beeai-framework[duckduckgo,wikipedia]"`.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-beeai 'beeai-framework[duckduckgo,wikipedia]'
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 BeeAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "beeai-agent"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 에이전트를 만들고 실행하세요. 이 ReAct 에이전트는 Wikipedia, 날씨, DuckDuckGo 검색 도구를 사용하여 질문에 답합니다. OpenAI 백엔드는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import asyncio

        from beeai_framework.agents.react import ReActAgent
        from beeai_framework.backend.chat import ChatModel
        from beeai_framework.backend.types import ChatModelParameters
        from beeai_framework.memory import TokenMemory
        from beeai_framework.tools.search.duckduckgo import DuckDuckGoSearchTool
        from beeai_framework.tools.search.wikipedia import WikipediaTool
        from beeai_framework.tools.tool import AnyTool
        from beeai_framework.tools.weather.openmeteo import OpenMeteoTool

        llm = ChatModel.from_name(
            "openai:gpt-4o-mini",
            ChatModelParameters(temperature=0),
        )

        tools: list[AnyTool] = [
            WikipediaTool(),
            OpenMeteoTool(),
            DuckDuckGoSearchTool(),
        ]

        agent = ReActAgent(llm=llm, tools=tools, memory=TokenMemory(llm))

        prompt = "What's the current weather in Las Vegas?"

        async def main() -> None:
            response = await agent.run(
                prompt,
                max_retries_per_step=3,
                total_max_retries=10,
                max_iterations=20,
            )

            print("Agent: ", response.last_message.text)

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나입니다. 실행에 대한 AGENT 스팬이 있고, 모델 호출에 대한 LLM 스팬과 각 도구 호출에 대한 TOOL 스팬이 있습니다.

        ![Phoenix 트레이스 뷰의 BeeAI Python 에이전트 스팬](../../../../phoenix/img/assets_images_beeai-phoenix-python.png.webp)

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**
