<!-- 원문: https://docs.langchain.com/langsmith/trace-with-openai-agents-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAI Agents SDK로 추적하기

OpenAI Agents SDK로 만든 Python 및 JavaScript 에이전트를 LangSmith로 추적합니다.

OpenAI Agents SDK를 사용하면 OpenAI 모델로 구동되는 에이전트를 만들 수 있습니다.

LangSmith를 사용해 에이전트 단계, 모델 호출, 도구 호출, 핸드오프를 포함한 OpenAI Agents SDK 실행을 추적합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

=== "Python"

    ## 설치

    !!! info

        Python SDK 버전 `langsmith>=0.3.15`가 필요합니다.

    OpenAI Agents 지원이 포함된 LangSmith를 설치합니다.

    === "pip"

        ```bash
        pip install "langsmith[openai-agents]"
        ```

    === "uv"

        ```bash
        uv add "langsmith[openai-agents]"
        ```

    이 명령은 LangSmith 라이브러리와 OpenAI Agents SDK를 모두 설치합니다.

    ## 환경 설정

    에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

    ```bash title="Shell"
    export LANGSMITH_API_KEY=<your-api-key>
    export OPENAI_API_KEY=<your-openai-api-key>

    # Select the registered agent and environment
    export LANGSMITH_AGENT_ID="<your-agent-id>"
    export LANGSMITH_AGENT_ENVIRONMENT="local"

    # For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
    export LANGSMITH_WORKSPACE_ID=<your-workspace-id>
    ```

    ## 빠른 시작

    `OpenAIAgentsTracingProcessor` 클래스를 사용해 LangSmith 추적을 OpenAI Agents SDK와 통합합니다.

    ```python
    import asyncio

    from agents import Agent, Runner, set_trace_processors
    from langsmith.integrations.openai_agents_sdk import OpenAIAgentsTracingProcessor

    async def main():
        agent = Agent(
            name="Captain Obvious",
            instructions="You are Captain Obvious, the world's most literal technical support agent.",
        )

        question = "Why is my code failing when I try to divide by zero? I keep getting this error message."
        result = await Runner.run(agent, question)
        print(result.final_output)

    if __name__ == "__main__":
        set_trace_processors([OpenAIAgentsTracingProcessor()])
        asyncio.run(main())
    ```

    스팬과 그 세부 정보를 포함한 에이전트의 실행 흐름이 LangSmith에 기록됩니다.
