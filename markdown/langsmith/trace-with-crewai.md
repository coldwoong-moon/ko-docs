<!-- 원문: https://docs.langchain.com/langsmith/trace-with-crewai | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# CrewAI 에이전트 추적하기

LangSmith는 OpenTelemetry 계측을 사용해 [CrewAI](https://github.com/crewAIInc/crewAI)가 생성한 트레이스를 수집할 수 있습니다. 이 안내에서는 CrewAI 멀티 에이전트 워크플로의 트레이스를 자동으로 수집해 모니터링과 분석을 위해 LangSmith로 보내는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

선호하는 패키지 관리자를 사용해 필요한 패키지를 설치합니다.

=== "pip"

    ```bash
    pip install langsmith crewai opentelemetry-instrumentation-crewai opentelemetry-instrumentation-openai
    ```

=== "uv"

    ```bash
    uv add langsmith crewai opentelemetry-instrumentation-crewai opentelemetry-instrumentation-openai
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

CrewAI 에이전트에서 LangSmith OpenTelemetry 통합을 CrewAI 및 OpenAI 계측기와 함께 설정합니다.

```python
from langsmith.integrations.otel import OtelSpanProcessor
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.instrumentation.crewai import CrewAIInstrumentor
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Get or create tracer provider
current_provider = trace.get_tracer_provider()
if isinstance(current_provider, TracerProvider):
    tracer_provider = current_provider
else:
    tracer_provider = TracerProvider()
    trace.set_tracer_provider(tracer_provider)

# Add OtelSpanProcessor to the tracer provider
tracer_provider.add_span_processor(OtelSpanProcessor())

# Instrument CrewAI and OpenAI
CrewAIInstrumentor().instrument(tracer_provider=tracer_provider)
OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
```

<a id="3-create-and-run-your-crewai-application"></a>

### 3. CrewAI 에이전트를 만들고 실행하기

설정을 마치면 CrewAI 에이전트가 자동으로 LangSmith에 트레이스를 보냅니다.

```python
from crewai import Agent, Crew, Task
from crewai.llm import LLM
from langsmith.integrations.otel import OtelSpanProcessor
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.instrumentation.crewai import CrewAIInstrumentor
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Configure OpenTelemetry
current_provider = trace.get_tracer_provider()
if isinstance(current_provider, TracerProvider):
    tracer_provider = current_provider
else:
    tracer_provider = TracerProvider()
    trace.set_tracer_provider(tracer_provider)

tracer_provider.add_span_processor(OtelSpanProcessor())

# Instrument CrewAI and OpenAI
CrewAIInstrumentor().instrument(tracer_provider=tracer_provider)
OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)

# Define your agent
llm = LLM(model="gpt-6-luna")

coder = Agent(
    role="Software developer",
    goal="Write clear, concise code on demand",
    backstory="An expert coder with a keen eye for software trends.",
    verbose=True,
    llm=llm,
)

# Define your task
task = Task(
    description="Write a Python function that checks if a number is prime.",
    expected_output="A clear and concise Python function with documentation.",
    agent=coder,
)

# Create and run the crew
crew = Crew(
    agents=[coder],
    tasks=[task],
    verbose=True,
)

def run_crew():
    result = crew.kickoff()
    return result

if __name__ == "__main__":
    output = run_crew()
    print(output)
```

## 고급 사용법

### 사용자 지정 메타데이터와 태그

스팬 어트리뷰트를 설정해 트레이스에 사용자 지정 메타데이터를 추가할 수 있습니다.

```python
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

def run_crew_with_metadata():
    with tracer.start_as_current_span("crewai_workflow") as span:
        span.set_attribute("langsmith.metadata.crew_type", "code_generation")
        span.set_attribute("langsmith.metadata.agent_count", "1")
        span.set_attribute("langsmith.span.tags", "crewai,code-generation")

        result = crew.kickoff()
        return result
```

### 다른 계측기와 결합하기

CrewAI 계측을 다른 OpenTelemetry 계측기와 결합할 수 있습니다.

```python
from opentelemetry.instrumentation.crewai import CrewAIInstrumentor
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Initialize multiple instrumentors
CrewAIInstrumentor().instrument(tracer_provider=tracer_provider)
OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
```

## 자료

- [CrewAI 문서](https://docs.crewai.com/)
- [LangSmith OpenTelemetry 안내](trace-with-opentelemetry.md)
