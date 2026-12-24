<!-- 원문: https://docs.langchain.com/langsmith/trace-with-pydantic-ai | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# PydanticAI 에이전트 추적하기

LangSmith는 PydanticAI의 내장 OpenTelemetry 계측을 사용해 PydanticAI가 생성한 트레이스를 수집할 수 있습니다. 이 안내에서는 PydanticAI 에이전트의 트레이스를 자동으로 수집해 모니터링과 분석을 위해 LangSmith로 보내는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

필요한 패키지를 설치합니다.

=== "pip"

    ```bash
    pip install langsmith pydantic-ai opentelemetry-exporter-otlp
    ```

=== "uv"

    ```bash
    uv add langsmith pydantic-ai opentelemetry-exporter-otlp
    ```

!!! info

    최적의 OpenTelemetry 지원을 위해 LangSmith Python SDK 버전 `langsmith>=0.4.26`이 필요합니다.

## 설정

### 1. 환경 변수 설정하기

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

```bash
export LANGSMITH_API_KEY=<your_langsmith_api_key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export OPENAI_API_KEY=<your_openai_api_key>
```

### 2. OpenTelemetry 통합 설정하기

PydanticAI 에이전트에서 LangSmith OpenTelemetry 통합을 설정합니다.

```python
from langsmith.integrations.otel import configure
from pydantic_ai import Agent

# Configure LangSmith tracing
configure()

# Instrument all PydanticAI agents
Agent.instrument_all()
```

!!! note

    OpenTelemetry 환경 변수를 설정하거나 익스포터를 수동으로 설정할 필요가 없습니다. `configure()`가 모든 것을 자동으로 처리합니다.

### 3. PydanticAI 에이전트를 만들고 실행하기

설정을 마치면 PydanticAI 에이전트가 자동으로 LangSmith에 트레이스를 보냅니다.

```python
from langsmith.integrations.otel import configure
from pydantic_ai import Agent

# Configure LangSmith tracing
configure()

# Instrument all PydanticAI agents
Agent.instrument_all()

# Create and run an agent
agent = Agent('openai:gpt-6-luna')
result = agent.run_sync('What is the capital of France?')
print(result.output)
#> Paris
```

## 고급 사용법

### 사용자 지정 메타데이터와 태그

OpenTelemetry 스팬 어트리뷰트를 사용해 트레이스에 사용자 지정 메타데이터를 추가할 수 있습니다.

```python
from opentelemetry import trace
from pydantic_ai import Agent
from langsmith.integrations.otel import configure

configure()
Agent.instrument_all()

tracer = trace.get_tracer(__name__)

agent = Agent('openai:gpt-6-luna')

with tracer.start_as_current_span("pydantic_ai_workflow") as span:
    span.set_attribute("langsmith.metadata.user_id", "user_123")
    span.set_attribute("langsmith.metadata.workflow_type", "question_answering")
    span.set_attribute("langsmith.span.tags", "pydantic-ai,production")

    result = agent.run_sync('Explain quantum computing in simple terms')
    print(result.output)
```
