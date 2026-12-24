<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/autogen | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# AutoGen

AutoGen AgentChat 앱의 팀, 에이전트, 도구 호출, 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 체인, 에이전트, 도구, LLM 스팬 | [AutoGen AgentChat](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-autogen-agentchat)과 [OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai)용 OpenInference |

[AutoGen AgentChat](https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/index.html)은 Microsoft의 AutoGen에 있는 다중 에이전트 애플리케이션용 프레임워크입니다.

!!! note

    앱이 `autogen`(현재 AG2 Classic으로 유지 관리되는 AutoGen 0.2 API)을 임포트한다면 [AG2 통합](ag2.md)을 사용하세요. `openinference-instrumentation-autogen`은 `AG2Instrumentor`에 위임하는 사용 중단된 호환용 파사드입니다. 새 애플리케이션에는 `openinference-instrumentation-ag2`를 설치하세요.

=== "Python"

    1. **설치**

        OpenAI 계측기는 에이전트가 OpenAI를 통해 수행하는 모델 호출을 기록합니다. 에이전트가 다른 모델 제공자를 사용한다면 대신 그 제공자의 OpenInference 계측기를 설치하세요.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-autogen-agentchat openinference-instrumentation-openai autogen-agentchat autogen-ext openai tiktoken
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 AutoGen AgentChat과 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "autogen-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        주 에이전트와 비평 에이전트 두 개로 된 팀을 실행합니다. `OpenAIChatCompletionClient`는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import asyncio

        from autogen_agentchat.agents import AssistantAgent
        from autogen_agentchat.conditions import MaxMessageTermination, TextMentionTermination
        from autogen_agentchat.teams import RoundRobinGroupChat
        from autogen_ext.models.openai import OpenAIChatCompletionClient

        async def main() -> None:
            model_client = OpenAIChatCompletionClient(
                model="gpt-5.6-sol",
                # AutoGen's built-in model table stops at GPT-5, so describe newer models yourself.
                model_info={
                    "vision": True,
                    "function_calling": True,
                    "json_output": True,
                    "structured_output": True,
                    "family": "unknown",
                },
            )

            # Create two agents: a primary and a critic
            primary_agent = AssistantAgent(
                "primary",
                model_client=model_client,
                system_message="You are a helpful AI assistant.",
            )

            critic_agent = AssistantAgent(
                "critic",
                model_client=model_client,
                system_message="""
                Provide constructive feedback.
                Respond with 'APPROVE' when your feedbacks are addressed.
                """,
            )

            # Termination condition: stop when the critic says "APPROVE"
            text_termination = TextMentionTermination("APPROVE")

            # Create a team with both agents
            team = RoundRobinGroupChat(
                [primary_agent, critic_agent],
                termination_condition=text_termination | MaxMessageTermination(4),
            )

            # Run the team on a task
            result = await team.run(task="Write a short poem about the fall season.")
            await model_client.close()
            print(result)

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 팀 실행은 트레이스 하나이며, 팀에 대한 CHAIN 스팬, 에이전트의 턴에 대한 AGENT 스팬, 도구 호출에 대한 TOOL 스팬, 프롬프트와 응답이 있는 모델 호출에 대한 LLM 스팬이 있습니다.

        ![Phoenix의 AutoGen AgentChat 스팬과 모델 출력](../../../../phoenix/img/assets_images_agentchat-phoenix.png.webp)

## 관련 문서

- **[AG2](ag2.md)**

- **[OpenAI](../llm-providers/openai.md)**
