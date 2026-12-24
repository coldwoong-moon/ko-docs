<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/agno | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Agno

Agno 에이전트의 실행, 모델 호출, 도구 호출, 팀 협업을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, LLM, 도구, 체인 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-agno) |

=== "Python"

    1. **설치**

        [Agno](https://www.agno.com/)는 도구, 메모리, 지식, 추론을 갖춘 에이전트를 위한 Python 프레임워크입니다. 에이전트는 많은 모델 제공자를 사용할 수 있고 다중 에이전트 팀으로 함께 일할 수 있습니다. 아래 예제는 OpenAI를 사용합니다. 다른 제공자를 사용하려면 `openai` 대신 그 제공자의 클라이언트 패키지를 설치하세요.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-agno agno openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Agno입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "agno-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 에이전트를 실행하세요. `OpenAIChat`은 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from agno.agent import Agent
        from agno.models.openai import OpenAIChat

        agent = Agent(
            model=OpenAIChat(id="gpt-4o-mini"),
            markdown=True,
        )

        response = agent.run("Say hello in one short sentence.")
        print(response.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나이며, 실행에 대한 AGENT 스팬, 모델 호출에 대한 LLM 스팬, 도구 호출에 대한 TOOL 스팬이 있습니다. 팀 실행과 팀원의 실행도 AGENT 스팬입니다. 워크플로 실행은 CHAIN 스팬입니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-agno/examples)를 참고하세요.

        ![Phoenix에서 모델 스팬을 선택한 Agno 에이전트 트레이스](../../../../phoenix/img/assets_images_phoenix-docs-images_agno-example-trace.png.webp)

        *Phoenix의 Agno 트레이스*

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[CrewAI](crewai.md)**
