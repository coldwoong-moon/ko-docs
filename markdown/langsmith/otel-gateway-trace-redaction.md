<!-- 원문: https://docs.langchain.com/langsmith/otel-gateway-trace-redaction | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenTelemetry Gateway 아키텍처로 민감한 데이터 가리기

OpenTelemetry 컬렉터를 사용해 트레이스가 LangSmith에 도달하기 전에 민감한 데이터를 가립니다.

[LangChain](trace-with-langchain.md), [LangGraph](trace-with-langgraph.md), [Deep Agents](trace-deep-agents.md)로 만든 에이전트는 [OpenTelemetry 기반 추적](trace-with-opentelemetry.md)을 지원합니다. 트레이스를 LangSmith로 직접 보내는 대신 직접 관리하는 OpenTelemetry 컬렉터를 거치게 하고, 민감한 필드를 제거하는 가림 규칙을 적용한 다음, 정제된 트레이스를 LangSmith로 전달할 수 있습니다.

트레이스는 OTLP/HTTP를 통해 에이전트에서 컬렉터로 흐릅니다. 컬렉터는 프롬프트 입력과 모델 완성 같은 민감한 스팬 어트리뷰트를 가리는 transform 프로세서를 실행한 뒤 정제된 스팬을 LangSmith API로 전달합니다.

컬렉터로 트레이스를 보내는 방법은 두 가지입니다. [LangChain, LangGraph 또는 Deep Agents 통합을 사용](#trace-with-langchain-langgraph-or-deep-agents)하거나, [OpenTelemetry SDK를 직접 설정](#trace-with-the-opentelemetry-sdk-directly)합니다.

```mermaid
flowchart TD
    A["Agent code<br/>(LangChain / LangGraph / Deep Agents)"]

    subgraph collector[":4318"]
        B["Receiver<br/>OTLP/HTTP"]
        C["Transform Processor<br/>PII Redaction<br/>(email, phone, SSN, CC)"]
        D["OTLP/HTTP Exporter"]
        B --> C --> D
    end

    E["LangSmith API<br/>api.smith.langchain.com"]

    A -->|"OTLP/HTTP"| B
    D -->|"OTLP/HTTP"| E
```

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 사전 준비

두 방법 모두 다음 환경 변수가 필요합니다. `OTEL_EXPORTER_OTLP_ENDPOINT`를 컬렉터의 주소로 설정하세요.

```bash
LANGSMITH_OTEL_ENABLED="true"
LANGSMITH_TRACING="true"
LANGSMITH_OTEL_ONLY="true"
LANGSMITH_AGENT_ID="<your-agent-id>"
LANGSMITH_AGENT_ENVIRONMENT="production"
OTEL_EXPORTER_OTLP_ENDPOINT="http://<my-otel-collector-endpoint>:4318"
```

`LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`는 트레이스가 속하는 에이전트와 환경을 지정합니다. 자세한 내용은 [에이전트에 트레이스 기록하기](log-traces-to-agent.md)를 참고하세요.

## 컬렉터 설정하기

두 방법 모두 에이전트와 LangSmith 사이에서 중개 역할을 하는 OpenTelemetry 컬렉터가 실행 중이어야 합니다. 다음 설정은 포트 `4318`의 OTLP 리시버, `gen_ai.prompt`와 `gen_ai.completion` 스팬 어트리뷰트를 가리는 transform 프로세서, 정제된 트레이스를 LangSmith API로 전달하는 익스포터를 구성합니다.

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  transform/redact:
    error_mode: ignore
    trace_statements:
      - context: span
        statements:
          - replace_pattern(attributes["gen_ai.completion"], "[\\s\\S]*", "[REDACTED]")
          - replace_pattern(attributes["gen_ai.prompt"], "[\\s\\S]*", "[REDACTED]")

exporters:
  otlphttp/langsmith:
    traces_endpoint: "https://api.smith.langchain.com/otel/v1/traces"
    headers:
      x-api-key: "${env:LANGSMITH_API_KEY}"
      Langsmith-Agent-Id: "${env:LANGSMITH_AGENT_ID}"
      Langsmith-Agent-Environment: "${env:LANGSMITH_AGENT_ENVIRONMENT}"
      x-Tenant-Id: "${env:LANGSMITH_TENANT_ID}" # Required if API key is not scoped to a specific workspace

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [transform/redact]
      exporters: [otlphttp/langsmith]
```

컬렉터는 `LANGSMITH_API_KEY`, `LANGSMITH_AGENT_ID`, `LANGSMITH_AGENT_ENVIRONMENT`를 애플리케이션의 환경이 아니라 자신의 환경에서 읽습니다. 컬렉터가 실행되는 곳에 설정하고, API 키의 범위가 특정 워크스페이스로 한정되지 않았다면 `LANGSMITH_TENANT_ID`도 함께 설정하세요.

### 에이전트로 트레이스 보내기

어떤 에이전트와 환경이 트레이스를 받을지는 애플리케이션이 아니라 컬렉터가 결정합니다. 컬렉터는 자체 헤더를 LangSmith로 보내며, 기본적으로 애플리케이션이 보낸 헤더는 전달하지 않습니다. 앞 설정의 `otlphttp/langsmith` 익스포터는 두 에이전트 헤더를 모두 설정합니다.

- **`Langsmith-Agent-Id`**: 에이전트의 식별자입니다. 소문자, 숫자, 하이픈으로 이루어진 1~63자여야 하고, 문자로 시작해 문자나 숫자로 끝나야 합니다.
- **`Langsmith-Agent-Environment`**: 트레이스가 속하는 환경입니다. `local`, `development`, `staging`, `production` 중 하나입니다.

두 에이전트 헤더는 모두 보내거나 모두 보내지 마세요. LangSmith는 하나만 설정하거나 둘 중 하나를 `Langsmith-Project`와 함께 설정한 요청을 `400` 오류로 거부합니다.

헤더는 익스포터가 보내는 모든 스팬에 적용됩니다. 둘 이상의 에이전트나 환경으로 트레이스를 보내려면 각각에 대해 익스포터를 하나씩 정의하고 각 에이전트의 스팬을 해당 익스포터로 라우팅하세요. `gen_ai.agent.name`을 포함한 스팬 어트리뷰트로는 트레이스를 에이전트로 보낼 수 없습니다. 에이전트로 트레이스를 보내는 방법을 자세히 알아보려면 [에이전트에 트레이스 기록하기](log-traces-to-agent.md)를 참고하세요.

## LangChain, LangGraph 또는 Deep Agents로 추적하기

에이전트가 이미 [LangChain](trace-with-langchain.md), [LangGraph](trace-with-langgraph.md) 또는 [Deep Agents](trace-deep-agents.md)를 사용한다면 이 방법을 사용하세요. 추적 통합이 환경 변수에 따라 스팬 생성을 자동으로 처리하므로 추가 계측 코드가 필요하지 않습니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langchain_openai import ChatOpenAI

@tool
def tell_joke(topic: str) -> str:
   llm = ChatOpenAI()
   response = llm.invoke(f"Tell me a short, funny joke about {topic}.")
   return response.content

agent = create_agent(
   model=ChatOpenAI(),
   tools=[tell_joke],
   system_prompt="When the user asks for jokes, use the tell_joke tool for each topic.",
)

topics = ["programming", "python", "kubernetes", "machine learning"]

result = agent.invoke(
   {"messages": [{"role": "user", "content": f"Tell me jokes about these topics: {', '.join(topics)}"}]}
)

print(result["messages"][-1].content)
```

## OpenTelemetry SDK로 직접 추적하기

어떤 스팬 프로세서를 실행할지, 익스포터가 스팬을 어디로 보낼지처럼 트레이서 제공자와 익스포터를 프로그래밍 방식으로 제어해야 한다면 이 방법을 사용하세요. 환경 변수에만 의존하지 않고 코드에서 제공자를 명시적으로 설정합니다. 어떤 에이전트가 트레이스를 받을지는 코드가 아니라 컬렉터의 익스포터가 결정합니다.

```python
import os

from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

otlp_endpoint = os.environ["OTEL_EXPORTER_OTLP_ENDPOINT"]

provider = TracerProvider()
provider.add_span_processor(
   BatchSpanProcessor(
       OTLPSpanExporter(
           endpoint=otlp_endpoint+"/v1/traces",
       )
   )
)
trace.set_tracer_provider(provider)

chain = ChatPromptTemplate.from_template("Tell me a joke about {topic}") | ChatOpenAI()

for topic in ["programming", "python", "databases", "kubernetes", "machine learning"]:
   print(f"Asking about {topic}...")
   result = chain.invoke({"topic": topic})
   print(f"  {result.content[:100]}\n")

provider.force_flush()
provider.shutdown()
```

!!! note

    컬렉터를 거치지 않고 민감한 데이터를 가리려면 [트레이스에 민감한 데이터가 기록되지 않게 하기](mask-inputs-outputs.md)를 참고하세요.
