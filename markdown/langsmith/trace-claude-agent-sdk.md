<!-- 원문: https://docs.langchain.com/langsmith/trace-claude-agent-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Claude Agent SDK로 추적하기

[Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview)는 Claude로 에이전트를 만드는 SDK입니다. LangSmith는 Claude Agent SDK와의 네이티브 통합을 제공해 에이전트 실행, 도구 호출, Claude 모델과의 상호작용을 자동으로 추적합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

Claude Agent SDK용 LangSmith 통합을 설치합니다

=== "uv"

    ```bash
    uv add "langsmith[claude-agent-sdk]"
    ```

=== "pip"

    ```bash
    pip install langsmith[claude-agent-sdk]
    ```

## 설정

에이전트로 트레이스를 보내려면 Python에서는 `langsmith>=0.14.9`, TypeScript에서는 `langsmith@>=0.11.0`이 필요합니다.

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

=== "shell"

    ```bash
    export LANGSMITH_TRACING=true
    export LANGSMITH_ENDPOINT=https://api.smith.langchain.com
    export LANGSMITH_API_KEY=<your_langsmith_api_key>
    export LANGSMITH_AGENT_ID="<your-agent-id>"
    export LANGSMITH_AGENT_ENVIRONMENT="local"

    export ANTHROPIC_API_KEY=<your_anthropic_api_key>
    ```

=== ".env"

    ```dotenv
    LANGSMITH_TRACING=true
    LANGSMITH_ENDPOINT=https://api.smith.langchain.com
    LANGSMITH_API_KEY=<your_langsmith_api_key>
    LANGSMITH_AGENT_ID="<your-agent-id>"
    LANGSMITH_AGENT_ENVIRONMENT="local"

    ANTHROPIC_API_KEY=<your_anthropic_api_key>
    ```

[LangSmith UI](https://smith.langchain.com)의 **Settings**에서 LangSmith API 키를 발급받습니다. 설정 과정에서 선택한 에이전트 식별자와 환경을 사용하세요.

Anthropic API 키는 [Claude 콘솔](https://console.anthropic.com/settings/keys)을 참고하세요.

## 빠른 시작

Claude Agent SDK 코드의 LangSmith 추적을 활성화하려면 에이전트를 실행하기 전에 `configure_claude_agent_sdk()`를 호출합니다.

=== "Python"

    ```python
    import asyncio
    from typing import Any

    from claude_agent_sdk import (
        ClaudeAgentOptions,
        ClaudeSDKClient,
        create_sdk_mcp_server,
        tool,
    )
    from langsmith.integrations.claude_agent_sdk import configure_claude_agent_sdk

    configure_claude_agent_sdk()

    @tool(
        "get_weather",
        "Gets the current weather for a given city",
        {"city": str},
    )
    async def get_weather(args: dict[str, Any]) -> dict[str, Any]:
        city = args["city"]
        weather_data = {
            "San Francisco": "Foggy, 62°F",
            "New York": "Sunny, 75°F",
            "London": "Rainy, 55°F",
            "Tokyo": "Clear, 68°F",
        }
        weather = weather_data.get(city, "Weather data not available")
        return {"content": [{"type": "text", "text": f"Weather in {city}: {weather}"}]}

    async def main() -> None:
        weather_server = create_sdk_mcp_server(
            name="weather",
            version="1.0.0",
            tools=[get_weather],
        )

        options = ClaudeAgentOptions(
            model="claude-sonnet-5-5",
            system_prompt="You are a friendly travel assistant who helps with weather information.",
            mcp_servers={"weather": weather_server},
            allowed_tools=["mcp__weather__get_weather"],
        )

        async with ClaudeSDKClient(options=options) as client:
            await client.query("What's the weather like in San Francisco and Tokyo?")

            async for message in client.receive_response():
                print(message)

    if __name__ == "__main__":
        asyncio.run(main())
    ```

설정을 마치면 다음을 포함한 모든 Claude Agent SDK 작업이 자동으로 LangSmith에 추적됩니다.

- 에이전트 쿼리와 응답
- 도구 호출과 결과
- Claude 모델 상호작용
- MCP 서버 작업

## 개별 대화 추적하기

빠른 시작 설정은 하나의 공유 설정으로 프로세스의 모든 에이전트를 추적합니다. 대화별로 추적을 설정하면 각 대화에 고유한 트레이스 이름, 메타데이터, [스레드](threads.md)를 지정할 수 있습니다. 예를 들어 티켓의 후속 문의마다 새 Claude 세션을 여는 지원 애플리케이션은 그 세션을 모두 티켓 ID 아래에 그룹화할 수 있습니다.

!!! note

    대화별 추적에는 Python에서는 `langsmith>=0.18.2`, TypeScript에서는 `langsmith@>=0.16.2`가 필요합니다.

=== "Python"

    ```python
    from claude_agent_sdk import ClaudeSDKClient
    from langsmith.integrations.claude_agent_sdk import trace_claude_agent_sdk_client

    async def handle_ticket(ticket_id: str, topic: str, prompt: str) -> None:
        client = trace_claude_agent_sdk_client(
            ClaudeSDKClient(),
            name=f"Support: {topic}",
            metadata={"ticket_id": ticket_id},
            thread_id=ticket_id,
        )
        async with client:
            await client.query(prompt)
            async for message in client.receive_response():
                print(message)
    ```

스레드 ID를 설정하면 LangSmith는 이를 `thread_id`와 `session_id` 메타데이터 키에 모두 저장하고 Claude 세션 ID를 `claude_session_id`로 기록합니다. 설정하지 않으면 트레이스는 Claude 세션 ID로 그룹화됩니다. 스레드 ID는 트레이스가 그룹화되는 방식을 바꿀 뿐, Claude가 보는 대화 기록은 바꾸지 않습니다.

### Python

Python에서는 클라이언트가 연결되기 전에 `ClaudeSDKClient`를 `trace_claude_agent_sdk_client()`에 전달합니다. 그렇지 않으면 `ValueError`가 발생합니다. 이 함수는 같은 클라이언트를 반환하며 다음 옵션을 받습니다.

- **`name`**: 이 클라이언트 트레이스의 루트 실행 이름입니다. 생략하면 LangSmith는 `configure_claude_agent_sdk()`에 전달된 이름이나 `claude.conversation`을 사용합니다.
- **`metadata`**: 이 클라이언트의 트레이스에 추가할 메타데이터입니다. `configure_claude_agent_sdk()`에 전달된 메타데이터와 병합되며, 키가 같으면 이 값이 우선합니다.
- **`thread_id`**: 이 클라이언트의 트레이스를 그룹화하는 스레드입니다.

`trace_claude_agent_sdk_client()`에 전달하지 않은 클라이언트는 `configure_claude_agent_sdk()`도 호출하지 않는 한 추적되지 않습니다. 두 함수를 함께 사용할 수 있습니다.

- `configure_claude_agent_sdk()` 이후에 만든 모든 클라이언트가 추적됩니다.
- `trace_claude_agent_sdk_client()`에 전달한 클라이언트는 그 클라이언트에 설정된 이름, 메타데이터, 스레드를 사용합니다.
- 프로젝트, 태그, 훅 출력 수집은 `configure_claude_agent_sdk()`로만 설정할 수 있습니다. 이 설정은 추적되는 모든 클라이언트에 적용됩니다.
- 프로세스 내 MCP 도구 핸들러로 트레이스 컨텍스트를 전파하려면 도구를 만들기 전에 `configure_claude_agent_sdk()`를 호출하세요.

### TypeScript

TypeScript에서 `wrapClaudeAgentSDK()`는 반환하는 함수를 통해 수행되는 모든 쿼리에 설정을 적용합니다. 대화 하나를 설정하려면 그 대화를 위해 원본 SDK 모듈을 감싸고 `thread_id` 또는 `session_id` 메타데이터 키로 스레드 ID를 설정하세요. 생략하면 `name`의 기본값은 `claude.conversation`입니다.
