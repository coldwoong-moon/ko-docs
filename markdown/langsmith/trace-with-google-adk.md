<!-- 원문: https://docs.langchain.com/langsmith/trace-with-google-adk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Google ADK 에이전트 추적하기

이 안내에서는 LangSmith에서 [Google Agent Development Kit(ADK)](https://github.com/google/adk-python) 에이전트를 추적하는 방법을 보여 줍니다. 에이전트 호출, 도구 호출, LLM 상호작용을 수집하도록 ADK 에이전트의 자동 추적을 설정합니다.

!!! note

    이 안내에서는 ADK의 표준 실행 경로(텍스트 에이전트, 도구, 멀티 에이전트 워크플로)를 다룹니다. ADK의 `Runner.run_live` 스트리밍 루프를 사용하는 **Gemini Live** 음성 에이전트를 추적하려면 [Gemini Live 에이전트 추적하기](https://docs.langchain.com/langsmith/trace-gemini-live)를 참고하세요.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

선호하는 패키지 관리자를 사용해 필요한 패키지를 설치합니다.

=== "uv"

    ```bash
    uv add "langsmith[google-adk]"
    ```

=== "pip"

    ```bash
    pip install langsmith[google-adk]
    ```

## 설정

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

=== "shell"

    ```bash
    export LANGSMITH_TRACING=true
    export LANGSMITH_ENDPOINT=https://api.smith.langchain.com
    export LANGSMITH_API_KEY=<your_langsmith_api_key>
    export LANGSMITH_AGENT_ID="<your-agent-id>"
    export LANGSMITH_AGENT_ENVIRONMENT="local"

    export GOOGLE_API_KEY=<your_google_api_key>
    ```

=== ".env"

    ```dotenv
    LANGSMITH_TRACING=true
    LANGSMITH_ENDPOINT=https://api.smith.langchain.com
    LANGSMITH_API_KEY=<your_langsmith_api_key>
    LANGSMITH_AGENT_ID="<your-agent-id>"
    LANGSMITH_AGENT_ENVIRONMENT="local"

    GOOGLE_API_KEY=<your_google_api_key>
    ```

Google API 키를 만들려면 [Google AI Studio](https://aistudio.google.com/api-keys)를 참고하세요.

## 추적 설정하기

ADK 에이전트를 추적하려면 LangSmith SDK의 `configure_google_adk()`를 사용합니다. ADK 에이전트를 만들기 전에 이 함수를 한 번 호출하세요.

```python
from langsmith.integrations.google_adk import configure_google_adk

configure_google_adk()
```

이 함수는 다음 선택적 매개변수를 받습니다.

- `address`: `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`가 지정하는 주소 대신 트레이스를 보낼 에이전트 주소입니다. 예: `ls.agent_address("my-agent", "production")`. `project_name`과 함께 사용할 수 없습니다. `langsmith>=0.14.14`가 필요합니다.
- `project_name`: 이름을 지정한 추적 프로젝트로 트레이스를 보내는 호환성용 재정의입니다. 설정된 에이전트와 환경을 사용하려면 지정하지 마세요.
- `name`: 루트 트레이스의 이름입니다. 기본값은 `"google_adk.session"`입니다.
- `metadata`: 추가 컨텍스트를 위한 키-값 쌍의 딕셔너리입니다.
- `tags`: 트레이스를 분류하는 문자열의 리스트입니다.

## 예제

이 예제는 도구가 있는 날씨 에이전트를 만든 다음 추적을 활성화한 상태로 실행합니다.

```python
import asyncio

from dotenv import load_dotenv  # Optional
from google.adk.agents import Agent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types
from langsmith.integrations.google_adk import configure_google_adk

load_dotenv()  # Optional

async def main():
    # Configure LangSmith tracing
    configure_google_adk()

    # Define a tool
    def get_weather(city: str) -> dict:
        """Get weather for a city."""
        return {"city": city, "temperature": "72°F", "conditions": "Sunny"}

    # Create the agent
    agent = Agent(
        name="weather_agent",
        model="gemini-4-hydrogen",
        description="Provides weather information.",
        instruction="Use the get_weather tool to answer weather questions.",
        tools=[get_weather],
    )

    # Set up session and runner
    session_service = InMemorySessionService()
    session = await session_service.create_session(
        app_name="weather_app",
        user_id="user_123",
        session_id="session_456",
    )

    runner = Runner(
        agent=agent,
        app_name="weather_app",
        session_service=session_service,
    )

    # Run the agent
    async for event in runner.run_async(
        user_id="user_123",
        session_id=session.id,
        new_message=types.Content(
            role="user",
            parts=[types.Part(text="What's the weather in San Francisco?")],
        ),
    ):
        if event.is_final_response():
            print(event.content.parts[0].text)

if __name__ == "__main__":
    asyncio.run(main())
```

## LangSmith에서 트레이스 보기

에이전트를 실행한 뒤 [LangSmith UI](https://smith.langchain.com)에서 다음이 포함된 트레이스를 볼 수 있습니다.

- **에이전트 호출**: ADK 에이전트를 거치는 전체 흐름
- **도구 호출**: 에이전트가 수행한 개별 함수 호출
- **LLM 상호작용**: Gemini 모델의 요청과 응답
- **멀티 에이전트 워크플로**: 순차 및 병렬 에이전트 조합의 트레이스

## 사용자 지정 메타데이터와 태그

추적을 설정할 때 메타데이터와 태그를 추가해 트레이스를 분류하고 필터링합니다.

```python
from langsmith.integrations.google_adk import configure_google_adk

configure_google_adk(
    metadata={
        "environment": "production",
        "team": "ml-platform",
    },
    tags=["adk", "weather", "v2"],
)
```

## 멀티 에이전트 워크플로

이 통합은 순차 및 병렬 에이전트 조합을 포함한 멀티 에이전트 워크플로를 자동으로 추적합니다.

```python
import asyncio

from dotenv import load_dotenv  # Optional
from google.adk.agents import Agent, SequentialAgent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types
from langsmith.integrations.google_adk import configure_google_adk

load_dotenv()  # Optional

async def main():
    # Configure LangSmith tracing
    # Traces go to LANGSMITH_PROJECT env var by default.
    # Pass project_name="my-project" to override.
    configure_google_adk()

    # Create sub-agents
    translator = Agent(
        name="translator",
        model="gemini-4-hydrogen",
        description="Translates text to English.",
    )

    summarizer = Agent(
        name="summarizer",
        model="gemini-4-hydrogen",
        description="Summarizes text concisely.",
    )

    # Create a sequential agent that runs sub-agents in order
    pipeline = SequentialAgent(
        name="translate_and_summarize",
        sub_agents=[translator, summarizer],
        description="Translates text then summarizes it.",
    )

    # Set up and run
    session_service = InMemorySessionService()
    session = await session_service.create_session(
        app_name="pipeline_app",
        user_id="user_123",
        session_id="session_456",
    )

    runner = Runner(
        agent=pipeline,
        app_name="pipeline_app",
        session_service=session_service,
    )

    events = runner.run_async(
        user_id="user_123",
        session_id=session.id,
        new_message=types.Content(
            role="user",
            parts=[types.Part(text="Quelle est la plus haute tour de Paris?")],
        ),
    )

    async for event in events:
        if event.is_final_response():
            print(event.content.parts[0].text)

if __name__ == "__main__":
    asyncio.run(main())
```
