<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/openai-agents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenAI Agents

Python이나 TypeScript로 작성한 OpenAI Agents SDK 앱의 에이전트 실행, 모델 호출, 도구 호출, 핸드오프, 가드레일을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | 에이전트, LLM, 도구, 가드레일 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai-agents)과 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-openai-agents)용 OpenInference |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai-agents openai-agents
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI Agents SDK입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "openai-agents-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 에이전트를 실행하세요. SDK는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from agents import Agent, Runner

        agent = Agent(name="Assistant", instructions="You are a helpful assistant")
        result = Runner.run_sync(agent, "Write a haiku about recursion in programming.")
        print(result.final_output)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 실행은 트레이스 하나이며, 에이전트에 대한 AGENT 스팬과 모델 호출에 대한 LLM 스팬이 있습니다.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Google ADK](google-adk.md)**
