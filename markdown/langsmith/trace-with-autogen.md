<!-- 원문: https://docs.langchain.com/langsmith/trace-with-autogen | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AutoGen 에이전트 추적하기

LangSmith는 OpenTelemetry 계측을 사용해 [AutoGen](https://microsoft.github.io/autogen/stable/)이 생성한 트레이스를 수집할 수 있습니다. 이 안내에서는 AutoGen 멀티 에이전트 대화의 트레이스를 자동으로 수집해 모니터링과 분석을 위해 LangSmith로 보내는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

선호하는 패키지 관리자를 사용해 필요한 패키지를 설치합니다.

=== "pip"

    ```bash
    pip install langsmith autogen-agentchat autogen-ext opentelemetry-instrumentation-openai
    ```

=== "uv"

    ```bash
    uv add langsmith autogen-agentchat autogen-ext opentelemetry-instrumentation-openai
    ```

## 설정

### 1. 환경 변수 설정하기

에이전트로 트레이스를 보내려면 `langsmith>=0.14.9`가 필요합니다.

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

```bash
export LANGSMITH_API_KEY=<your_langsmith_api_key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export OPENAI_API_KEY=<your_openai_api_key>
```

### 2. OpenTelemetry 통합 설정하기

AutoGen 에이전트에서 LangSmith OpenTelemetry 통합을 OpenAI 계측기와 함께 설정합니다.

```python
from langsmith.integrations.otel import OtelSpanProcessor
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Set up tracer provider
tracer_provider = TracerProvider()
tracer_provider.add_span_processor(OtelSpanProcessor())
trace.set_tracer_provider(tracer_provider)

# Instrument OpenAI calls
OpenAIInstrumentor().instrument()
```

<a id="3-create-and-run-your-autogen-application"></a>

### 3. AutoGen 에이전트를 만들고 실행하기

설정을 마치면 AutoGen 에이전트가 자동으로 LangSmith에 트레이스를 보냅니다. 전체를 빠짐없이 추적하려면 트레이서 제공자를 런타임에 전달하세요.

```python
import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.conditions import MaxMessageTermination, TextMentionTermination
from autogen_agentchat.teams import SelectorGroupChat
from autogen_agentchat.ui import Console
from autogen_core import SingleThreadedAgentRuntime
from autogen_ext.models.openai import OpenAIChatCompletionClient
from langsmith.integrations.otel import OtelSpanProcessor
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Set up tracing
tracer_provider = TracerProvider()
tracer_provider.add_span_processor(OtelSpanProcessor())
trace.set_tracer_provider(tracer_provider)
OpenAIInstrumentor().instrument()

# Define a tool
def percentage_change(start: float, end: float) -> float:
    """Calculate percentage change between two values."""
    if start == 0:
        return float("inf")
    return ((end - start) / start) * 100

async def main():
    model_client = OpenAIChatCompletionClient(model="gpt-6-luna")
    tracer = trace.get_tracer("autogen-demo")

    with tracer.start_as_current_span("run_team"):
        planning_agent = AssistantAgent(
            "PlanningAgent",
            description="Plans tasks and delegates.",
            model_client=model_client,
            system_message=(
                "You are a planning agent. Plan and delegate tasks.\n"
                "When assigning tasks, use: 1. <agent> : <task>\n"
                'After tasks complete, summarize and end with "TERMINATE".'
            ),
        )

        data_analyst = AssistantAgent(
            "DataAnalystAgent",
            description="Performs calculations.",
            model_client=model_client,
            tools=[percentage_change],
            system_message="You are a data analyst. Use tools to compute results.",
        )

        termination = TextMentionTermination("TERMINATE") | MaxMessageTermination(max_messages=25)

        # Pass tracer_provider to the runtime
        runtime = SingleThreadedAgentRuntime(tracer_provider=trace.get_tracer_provider())
        runtime.start()

        team = SelectorGroupChat(
            [planning_agent, data_analyst],
            model_client=model_client,
            termination_condition=termination,
            allow_repeated_speaker=True,
            runtime=runtime,
        )

        task = "You started with 100 apples, now you have 120 apples. What is the percentage change?"
        await Console(team.run_stream(task=task))

        await runtime.stop()

    await model_client.close()

if __name__ == "__main__":
    asyncio.run(main())
```

## 고급 사용법

### 사용자 지정 메타데이터와 태그

스팬 어트리뷰트를 설정해 트레이스에 사용자 지정 메타데이터를 추가할 수 있습니다.

```python
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

async def run_with_metadata():
    with tracer.start_as_current_span("autogen_workflow") as span:
        span.set_attribute("langsmith.metadata.session_type", "multi_agent")
        span.set_attribute("langsmith.metadata.agent_count", "2")
        span.set_attribute("langsmith.span.tags", "autogen,planning")

        # Your AutoGen code here
        await Console(team.run_stream(task=task))
```

### 다른 계측기와 결합하기

AutoGen 추적을 다른 OpenTelemetry 계측기와 결합할 수 있습니다.

```python
from opentelemetry.instrumentation.openai import OpenAIInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor

# Initialize multiple instrumentors
OpenAIInstrumentor().instrument()
HTTPXClientInstrumentor().instrument()
```

## 자료

- [AutoGen 문서](https://microsoft.github.io/autogen/stable/)
- [LangSmith OpenTelemetry 안내](trace-with-opentelemetry.md)
