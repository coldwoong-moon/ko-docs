<!-- 원문: https://docs.langchain.com/langsmith/trace-with-microsoft-agent-framework | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Microsoft Agent Framework로 추적하기

LangSmith는 [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/overview/agent-framework-overview)의 내장 OpenTelemetry 계측을 사용해 이 프레임워크가 생성한 트레이스를 수집할 수 있습니다. 이 안내에서는 Microsoft Agent Framework 에이전트의 트레이스를 자동으로 수집해 모니터링과 분석을 위해 LangSmith로 보내는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

필요한 패키지를 설치합니다.

=== "pip"

    ```bash
    pip install agent-framework opentelemetry-exporter-otlp-proto-http
    ```

=== "uv"

    ```bash
    uv add agent-framework opentelemetry-exporter-otlp-proto-http
    ```

## 설정

### 1. 환경 변수 설정하기

에이전트의 OpenTelemetry 계측을 활성화하고 LangSmith OTEL 엔드포인트를 가리키도록 OpenTelemetry 환경 변수를 설정합니다.

```bash
export ENABLE_INSTRUMENTATION=true
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://api.smith.langchain.com/otel/v1/traces
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your_langsmith_api_key>,Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=local"
```

<a id="2-enable-opentelemetry-in-your-application"></a>

### 2. 에이전트에서 OpenTelemetry 활성화하기

Microsoft Agent Framework 코드에서 내장 `configure_otel_providers` 함수를 사용해 OpenTelemetry 추적을 활성화합니다.

```python
from agent_framework.observability import configure_otel_providers

# Enable OpenTelemetry tracing
configure_otel_providers(enable_sensitive_data=True)
```

!!! note

    `enable_sensitive_data=True`를 설정하면 트레이스에 입력과 출력 콘텐츠를 수집할 수 있습니다. 트레이스에서 민감한 데이터를 제외하려면 `False`로 설정하세요.

### 3. 에이전트를 만들고 실행하기

설정을 마치면 Microsoft Agent Framework 에이전트가 자동으로 LangSmith에 트레이스를 보냅니다.

```python
from agent_framework import ChatAgent
from agent_framework.observability import configure_otel_providers
from agent_framework.openai import OpenAIChatClient

# Enable OpenTelemetry tracing
configure_otel_providers(enable_sensitive_data=True)

agent = ChatAgent(
    chat_client=OpenAIChatClient(model_id="gpt-6-luna"),
)

result = await agent.run("What's the capital of Bavaria?")
print(result.text)
```
