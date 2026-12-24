<!-- 원문: https://docs.langchain.com/langsmith/trace-with-opentelemetry | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenTelemetry로 추적하기

LANGSMITH_OTEL_ENABLED와 OpenTelemetry Collector를 사용한 OTEL 팬아웃을 포함해 LangSmith에서 OpenTelemetry 추적을 설정합니다.

LangSmith는 OpenTelemetry 기반 추적을 지원하므로 OpenTelemetry와 호환되는 모든 에이전트에서 트레이스를 보낼 수 있습니다. 이 안내에서는 LangChain 에이전트의 자동 계측과 다른 프레임워크의 수동 계측을 모두 다룹니다.

LangSmith에서 OpenTelemetry를 사용해 에이전트를 추적하는 방법을 알아봅니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 LangSmith용 OpenTelemetry 계측을 선택하고 설정하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## OTel 추적의 동작 방식

다음 다이어그램은 LangSmith를 사용한 OpenTelemetry 추적의 기본 흐름을 보여 줍니다. 단일 스팬 스트림을 여러 관측성 백엔드로 라우팅하는 팬아웃 패턴도 포함합니다.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"lineColor": "#40668D", "primaryColor": "#E5F4FF", "primaryTextColor": "#030710", "primaryBorderColor": "#006DDD"}}}%%
flowchart TD
    App["Your agent\n(LangChain, LangGraph,\nor any OTel-compatible code)"]
    SDK["OpenTelemetry SDK\n(instruments code, creates spans)"]
    Collector["OpenTelemetry Collector\n(receives, processes, and routes spans)"]
    LangSmith["LangSmith\n(traces + runs dashboard)"]
    Other["Other observability backend\n(Datadog, Honeycomb, Grafana, etc.)"]

    App -->|"emits spans"| SDK
    SDK -->|"exports via OTLP"| Collector
    Collector -->|"fanout"| LangSmith
    Collector -->|"fanout"| Other

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class App,SDK process
    class Collector neutral
    class LangSmith,Other output
```

OpenTelemetry SDK는 에이전트 코드를 계측하고 스팬을 내보냅니다. 스팬은 OTLP 프로토콜을 통해 OpenTelemetry Collector로 이동하고, Collector는 이를 일괄로 묶어 하나 이상의 대상으로 동시에 라우팅합니다(*팬아웃*). LangSmith는 OTLP 엔드포인트에서 스팬을 받아 대시보드에 트레이스로 표시합니다.

## OTLP 엔드포인트 찾기

OTLP 기본 URL은 LangSmith API URL(`LANGSMITH_ENDPOINT`)에 `/otel`을 붙인 것입니다.

| LangSmith 배포 | OTLP 기본 URL |
| --- | --- |
| GCP US | `https://api.smith.langchain.com/otel` |
| GCP EU | `https://eu.api.smith.langchain.com/otel` |
| GCP APAC | `https://apac.api.smith.langchain.com/otel` |
| AWS US | `https://aws.api.smith.langchain.com/otel` |
| BYOC | `https://<data_plane_host>/otel` |
| 셀프 호스팅 | `https://<host>/api/v1/otel` |

<a id="trace-a-langchain-application"></a>

## LangChain 에이전트 추적하기

LangChain이나 LangGraph를 사용한다면 내장 통합을 사용해 에이전트를 추적합니다.

1. OpenTelemetry 지원이 포함된 LangSmith 패키지를 설치합니다.

    === "pip"

        ```bash
        pip install "langsmith[otel]"
        pip install langchain
        ```

    !!! info

        에이전트 주소 지정에는 LangSmith Python SDK v0.14.9 이상이 필요합니다. 최신 LangChain 및 LangSmith 패키지를 설치하세요.

2. LangChain/LangGraph 앱에서 `LANGSMITH_OTEL_ENABLED` 환경 변수를 설정해 OpenTelemetry 통합을 활성화합니다.

    === "Shell"

        ```bash
        LANGSMITH_OTEL_ENABLED=true
        LANGSMITH_TRACING=true
        LANGSMITH_ENDPOINT=https://api.smith.langchain.com
        LANGSMITH_API_KEY=<your_langsmith_api_key>
        LANGSMITH_AGENT_ID="<your-agent-id>"
        LANGSMITH_AGENT_ENVIRONMENT="local"
        # For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
        ```

3. 추적을 사용하는 LangChain 에이전트를 만듭니다. 예를 들면 다음과 같습니다.

    ```python
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_openai import ChatOpenAI

    # Create a chain
    prompt = ChatPromptTemplate.from_template("Tell me a joke about {topic}")
    model = ChatOpenAI(model="gpt-6.1-sol")
    chain = prompt | model

    # Run the chain
    result = chain.invoke({"topic": "programming"})
    print(result.content)
    ```

4. 에이전트가 실행되면 LangSmith 대시보드에서 트레이스를 확인합니다.

<a id="trace-a-non-langchain-application"></a>

## LangChain이 아닌 에이전트 추적하기

LangChain이 아닌 에이전트나 사용자 지정 계측의 경우 표준 OpenTelemetry 클라이언트를 사용해 LangSmith에서 에이전트를 추적할 수 있습니다. (**langsmith ≥ 0.4.25**를 권장합니다.)

1. OpenTelemetry SDK, OpenTelemetry 익스포터 패키지, OpenAI 패키지를 설치합니다.

    === "pip"

        ```bash
        pip install openai
        pip install opentelemetry-sdk
        pip install opentelemetry-exporter-otlp
        ```

2. 엔드포인트의 환경 변수를 설정하고 자신의 값으로 바꿉니다.

    === "Shell"

        ```bash
        OTEL_EXPORTER_OTLP_ENDPOINT=https://api.smith.langchain.com/otel
        OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your langsmith api key>"
        ```

    !!! note

        `OTEL_EXPORTER_OTLP_ENDPOINT`는 기본 URL로, LangSmith API URL(`LANGSMITH_ENDPOINT`)에 `/otel`을 붙인 것입니다. 배포 유형별 값은 [OTLP 엔드포인트 찾기](#find-your-otlp-endpoint)를 참고하세요. OTLP/HTTP 익스포터가 신호 경로(`/v1/traces`)를 직접 덧붙이므로 이를 포함하지 마세요. 기본 엔드포인트를 `https://api.smith.langchain.com/otel/v1/traces`로 설정하면 트레이스가 `/otel/v1/traces/v1/traces`로 전송되어 `404`가 반환됩니다.

        전체 경로는 신호별 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` 변수나 컬렉터 익스포터의 `traces_endpoint`에만 포함하세요. 이 값들은 지정한 그대로 사용됩니다.

    익스포터 헤더에 등록된 에이전트 식별자와 환경을 설정합니다.

    === "Shell"

        ```bash
        OTEL_EXPORTER_OTLP_ENDPOINT=https://api.smith.langchain.com/otel
        OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your langsmith api key>,Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=local"
        ```

    !!! note

        다음 두 헤더를 모두 사용해 등록된 에이전트와 환경으로 OTLP 트레이스를 보냅니다.

        - **`Langsmith-Agent-Id`**: 에이전트의 식별자입니다. 소문자, 숫자, 하이픈으로 된 1~63자여야 하고, 문자로 시작해 문자나 숫자로 끝나야 합니다. 익스포터를 설정하기 전에 [에이전트를 만드세요](create-an-agent.md). 보관된 에이전트도 식별자를 계속 차지하므로, LangSmith는 그 에이전트로 보낸 요청을 `409`로 거부합니다.
        - **`Langsmith-Agent-Environment`**: 트레이스가 속한 환경입니다. `local`, `development`, `staging`, `production` 중 하나입니다.

        예를 들어 `OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your langsmith api key>,Langsmith-Agent-Id=<agent id>,Langsmith-Agent-Environment=<environment>"`로 설정합니다. `langsmith>=0.14.9`에서는 `OTEL_EXPORTER_OTLP_HEADERS`가 설정되지 않은 경우 Python SDK의 OpenTelemetry 익스포터가 `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`로 두 헤더를 설정합니다. TypeScript SDK나 다른 OpenTelemetry 익스포터를 사용한다면 헤더를 직접 설정하세요.

        헤더는 요청의 모든 스팬에 적용됩니다. 두 헤더를 모두 보내거나 둘 다 보내지 마세요. 하나만 설정하거나 둘 중 하나를 `Langsmith-Project`와 함께 설정한 요청은 LangSmith가 `400` 오류로 거부합니다. `gen_ai.agent.name`을 포함한 스팬 어트리뷰트는 트레이스를 에이전트로 보내지 않습니다. 에이전트로 트레이스를 보내는 방법을 더 알아보려면 [에이전트에 트레이스 기록하기](log-traces-to-agent.md)를 참고하세요.

3. 트레이스를 기록합니다.

    이 코드는 트레이스를 LangSmith로 보낼 OTEL 트레이서와 익스포터를 설정합니다. 그런 다음 OpenAI를 호출하고 필요한 OpenTelemetry 어트리뷰트를 보냅니다.

    ```python
    import os

    from openai import OpenAI
    from opentelemetry import trace
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import (
        BatchSpanProcessor,
    )
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter

    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    otlp_exporter = OTLPSpanExporter(
        timeout=10,
    )

    trace.set_tracer_provider(TracerProvider())
    trace.get_tracer_provider().add_span_processor(
        BatchSpanProcessor(otlp_exporter)
    )

    tracer = trace.get_tracer(__name__)

    def call_openai():
        model = "gpt-6-luna"
        with tracer.start_as_current_span("call_open_ai") as span:
            span.set_attribute("langsmith.span.kind", "LLM")
            span.set_attribute("langsmith.metadata.user_id", "user_123")
            span.set_attribute("gen_ai.system", "OpenAI")
            span.set_attribute("gen_ai.request.model", model)
            span.set_attribute("llm.request.type", "chat")

            messages = [
                {"role": "system", "content": "You are a helpful assistant."},
                {
                    "role": "user",
                    "content": "Write a haiku about recursion in programming."
                }
            ]

            for i, message in enumerate(messages):
                span.set_attribute(f"gen_ai.prompt.{i}.content", str(message["content"]))
                span.set_attribute(f"gen_ai.prompt.{i}.role", str(message["role"]))

            completion = client.chat.completions.create(
                model=model,
                messages=messages
            )

            span.set_attribute("gen_ai.response.model", completion.model)
            span.set_attribute("gen_ai.completion.0.content", str(completion.choices[0].message.content))
            span.set_attribute("gen_ai.completion.0.role", "assistant")
            span.set_attribute("gen_ai.usage.prompt_tokens", completion.usage.prompt_tokens)
            span.set_attribute("gen_ai.usage.completion_tokens", completion.usage.completion_tokens)
            span.set_attribute("gen_ai.usage.total_tokens", completion.usage.total_tokens)

            return completion.choices[0].message

    if __name__ == "__main__":
        call_openai()
    ```

4. LangSmith 대시보드에서 트레이스를 확인합니다([예](https://smith.langchain.com/public/4f2890b1-f105-44aa-a6cf-c777dcc27a37/r)).

!!! note

    스팬이 다른 서비스나 프로세스의 부모를 참조한다면 [분산 추적의 컨텍스트 전파](#context-propagation-in-distributed-tracing)에서 부모-자식 연결의 동작 방식과 스팬이 버려질 수 있는 경우를 확인하세요.

## 대체 제공자로 트레이스 보내기

LangSmith가 OpenTelemetry 트레이스의 기본 대상이지만, 다른 관측성 플랫폼으로 트레이스를 보내도록 OpenTelemetry를 설정할 수도 있습니다.

!!! info

    LangSmith Python SDK **≥ 0.4.1**에서 사용할 수 있습니다. OTEL 내보내기와 하이브리드 팬아웃의 안정성을 개선하는 수정이 포함된 **≥ 0.4.25**를 권장합니다.

### 전역 설정에 환경 변수 사용하기

기본적으로 LangSmith OpenTelemetry 익스포터는 LangSmith API OTEL 엔드포인트로 데이터를 보내지만, 표준 OTEL 환경 변수를 설정해 이를 바꿀 수 있습니다.

```bash
OTEL_EXPORTER_OTLP_ENDPOINT: Override the endpoint URL
OTEL_EXPORTER_OTLP_HEADERS: Headers for your endpoint, like its API key (if unset, the Python SDK sends your LangSmith API key and configured agent and environment with `langsmith>=0.14.9`; legacy configuration uses the project header)
OTEL_SERVICE_NAME: Set a custom service name (defaults to "langsmith")
OTEL_RESOURCE_ATTRIBUTES: Attach custom metadata fields at the process level (see below)
```

### 프로세스 수준 리소스 어트리뷰트 추가하기

표준 OpenTelemetry `OTEL_RESOURCE_ATTRIBUTES` 환경 변수를 사용해 프로세스가 내보내는 모든 트레이스에 사용자 지정 메타데이터를 첨부할 수 있습니다. 코드에서 스팬마다 설정하는 스팬 수준 어트리뷰트와 달리, 리소스 어트리뷰트는 프로세스 수준에서 한 번 설정되고 모든 스팬에 자동으로 전파됩니다. 따라서 사용자 이름, 요청 ID, 환경, 배포 버전처럼 트레이스에 태그로 붙이고 싶은 사용자 지정 메타데이터에 적합합니다.

값은 쉼표로 구분된 `key=value` 쌍의 리스트입니다.

```bash
OTEL_RESOURCE_ATTRIBUTES="username=abc,id=1,environment=production"
```

원하는 사용자 지정 키를 사용하거나, `deployment.environment`, `service.version`, `cloud.region` 같은 표준 필드에는 [OpenTelemetry 리소스 시맨틱 규약](https://opentelemetry.io/docs/specs/semconv/resource/)을 따를 수 있습니다.

이 어트리뷰트는 LangSmith에서 트레이스의 메타데이터에 나타나며, 이를 사용해 워크스페이스 전체에서 트레이스를 필터링하고 그룹화할 수 있습니다.

LangSmith는 기본적으로 HTTP 트레이스 익스포터를 사용합니다. 자체 추적 제공자를 사용하려면 다음 중 하나를 수행하세요.

1. 위에 표시된 대로 OTEL 환경 변수를 설정합니다. 또는
2. LangChain 구성 요소를 초기화하기 전에 전역 트레이스 제공자를 설정합니다. LangSmith가 이를 감지해 자체 제공자를 만드는 대신 사용합니다.

### 대체 OTLP 엔드포인트 설정하기

다른 제공자로 트레이스를 보내려면 제공자의 엔드포인트로 OTLP 익스포터를 설정합니다.

```python
import os

from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

# Set environment variables for LangChain
os.environ["LANGSMITH_OTEL_ENABLED"] = "true"
os.environ["LANGSMITH_TRACING"] = "true"

# Configure the OTLP exporter for your custom endpoint
provider = TracerProvider()
otlp_exporter = OTLPSpanExporter(
    # Change to your provider's endpoint
    endpoint="https://otel.your-provider.com/v1/traces",
    # Add any required headers for authentication
    headers={"api-key": "your-api-key"},
)
processor = BatchSpanProcessor(otlp_exporter)
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)

# Create and run a LangChain agent
prompt = ChatPromptTemplate.from_template("Tell me a joke about {topic}")
model = ChatOpenAI()
chain = prompt | model
result = chain.invoke({"topic": "programming"})
print(result.content)
```

!!! info

    하이브리드 추적은 버전 **≥ 0.4.1**에서 사용할 수 있습니다. 트레이스를 자신의 OTEL 엔드포인트로**만** 보내려면 다음을 설정하세요.

    `LANGSMITH_OTEL_ONLY="true"`
    (권장: **langsmith ≥ 0.4.25**를 사용하세요.)

## 지원되는 OpenTelemetry 어트리뷰트 및 이벤트 매핑

OpenTelemetry를 통해 LangSmith로 트레이스를 보낼 때 다음 어트리뷰트가 LangSmith 필드에 매핑됩니다.

### 핵심 LangSmith 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `langsmith.trace.name` | 실행 이름 | 실행의 스팬 이름을 재정의합니다 |
| `langsmith.span.kind` | [실행 유형](run-data-format.md#run-types) | 값: `llm`, `chain`, `tool`, `retriever`, `embedding`, `prompt`, `parser` |
| `langsmith.trace.id` | 트레이스 ID | 스팬이 속한 트레이스(루트 실행). 기존 트레이스에 연결하려면 설정합니다 |
| `langsmith.span.id` | 실행 ID | 이 스팬의 실행 ID(UUID). OTLP 스팬 ID에서 파생된 ID를 재정의합니다 |
| `langsmith.span.parent_id` | 부모 실행 ID | 실행 ID로 지정한 기존 실행 아래에 스팬을 중첩합니다 |
| `langsmith.is_root` | 루트 실행 | 불리언이어야 합니다. 문자열 `"true"`는 무시되므로 부모가 전송되지 않으면 LangSmith가 스팬을 버립니다. `true`이면 LangSmith는 스팬의 OTLP `parentSpanId`를 무시하고 루트 실행을 만듭니다. [컨텍스트 전파](#context-propagation-in-distributed-tracing)를 참고하세요. |
| `langsmith.span.dotted_order` | Dotted order | 트레이스 트리에서의 위치: `<parent.dotted_order>.<timestamp><span.id>`. [`dotted_order`](run-data-format.md#what-is-dotted_order)를 참고하세요. |
| `langsmith.trace.session_id` | 세션 ID | 관련 트레이스의 세션 식별자 |
| `langsmith.trace.session_name` | 세션 이름 | 세션의 이름 |
| `langsmith.span.tags` | 태그 | 스팬에 첨부된 사용자 지정 태그(쉼표로 구분) |
| `langsmith.metadata.{key}` | `metadata.{key}` | langsmith 접두사가 붙은 사용자 지정 메타데이터 |
| `langsmith.metadata.ls_run_status` | `status` | 종료된 스팬의 명시적 실행 상태: `cancelled`(의도적으로 중지됨) 또는 `interrupted`(입력을 기다리며 일시 정지됨). [실행 상태](ls-metadata-parameters.md#run-status-cancelled-and-interrupted)를 참고하세요 |

### GenAI 표준 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `gen_ai.system` | `metadata.ls_provider` | GenAI 시스템(예: "openai", "anthropic") |
| `gen_ai.operation.name` | 실행 유형 | "chat"/"completion"을 "llm"에, "embedding"을 "embedding"에 매핑합니다 |
| `gen_ai.prompt` | `inputs` | 모델로 보낸 입력 프롬프트 |
| `gen_ai.completion` | `outputs` | 모델이 생성한 출력 |
| `gen_ai.prompt.{n}.role` | `inputs.messages[n].role` | n번째 입력 메시지의 역할 |
| `gen_ai.prompt.{n}.content` | `inputs.messages[n].content` | n번째 입력 메시지의 콘텐츠 |
| `gen_ai.prompt.{n}.message.role` | `inputs.messages[n].role` | 역할의 대체 형식 |
| `gen_ai.prompt.{n}.message.content` | `inputs.messages[n].content` | 콘텐츠의 대체 형식 |
| `gen_ai.completion.{n}.role` | `outputs.messages[n].role` | n번째 출력 메시지의 역할 |
| `gen_ai.completion.{n}.content` | `outputs.messages[n].content` | n번째 출력 메시지의 콘텐츠 |
| `gen_ai.completion.{n}.message.role` | `outputs.messages[n].role` | 역할의 대체 형식 |
| `gen_ai.completion.{n}.message.content` | `outputs.messages[n].content` | 콘텐츠의 대체 형식 |
| `gen_ai.input.messages` | `inputs.messages` | 입력 메시지 배열 |
| `gen_ai.system_instructions` | `inputs.messages` | 맨 앞의 `system` 메시지. 일반 텍스트, 지침 파트의 OTLP 배열, JSON으로 인코딩된 배열 또는 단일 파트 객체를 받습니다. |
| `gen_ai.output.messages` | `outputs.messages` | 출력 메시지 배열 |
| `gen_ai.tool.name` | `invocation_params.tool_name` | 도구 이름. 실행 유형도 "tool"로 설정합니다 |

### GenAI 요청 매개변수

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `gen_ai.request.model` | `invocation_params.model` | 요청에 사용한 모델 이름 |
| `gen_ai.response.model` | `invocation_params.model` | 응답에서 반환된 모델 이름 |
| `gen_ai.request.temperature` | `invocation_params.temperature` | temperature 설정 |
| `gen_ai.request.top_p` | `invocation_params.top_p` | top-p 샘플링 설정 |
| `gen_ai.request.max_tokens` | `invocation_params.max_tokens` | 최대 토큰 설정 |
| `gen_ai.request.frequency_penalty` | `invocation_params.frequency_penalty` | 빈도 페널티 설정 |
| `gen_ai.request.presence_penalty` | `invocation_params.presence_penalty` | 존재 페널티 설정 |
| `gen_ai.request.seed` | `invocation_params.seed` | 생성에 사용한 난수 시드 |
| `gen_ai.request.stop_sequences` | `invocation_params.stop` | 생성을 중지하는 시퀀스 |
| `gen_ai.request.top_k` | `invocation_params.top_k` | top-k 샘플링 매개변수 |
| `gen_ai.request.encoding_formats` | `invocation_params.encoding_formats` | 출력 인코딩 형식 |

### GenAI 사용량 지표

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `gen_ai.usage.input_tokens` | `usage_metadata.input_tokens` | 사용한 입력 토큰 수 |
| `gen_ai.usage.output_tokens` | `usage_metadata.output_tokens` | 사용한 출력 토큰 수 |
| `gen_ai.usage.total_tokens` | `usage_metadata.total_tokens` | 사용한 총 토큰 수. 현재 GenAI 시맨틱 규약에는 포함되지 않습니다 |
| `gen_ai.usage.cache_read.input_tokens` | `usage_metadata.input_token_details.cache_read` | 제공자 캐시에서 읽은 입력 토큰 |
| `gen_ai.usage.cache_write.input_tokens` | `usage_metadata.input_token_details.cache_creation` | 제공자 캐시에 쓴 입력 토큰 |
| `gen_ai.usage.reasoning.output_tokens` | `usage_metadata.output_token_details.reasoning` | 사용한 추론 토큰 수 |
| `gen_ai.usage.prompt_tokens` | `usage_metadata.input_tokens` | 사용한 입력 토큰 수(사용 중단됨) |
| `gen_ai.usage.completion_tokens` | `usage_metadata.output_tokens` | 사용한 출력 토큰 수(사용 중단됨) |
| `gen_ai.usage.cache_creation.input_tokens` | `usage_metadata.input_token_details.cache_creation` | 제공자 캐시에 쓴 입력 토큰(사용 중단됨) |
| `gen_ai.usage.details.reasoning_tokens` | `usage_metadata.output_token_details.reasoning` | 사용한 추론 토큰 수(사용 중단됨) |
| `gen_ai.usage.cache_read_input_tokens` | `usage_metadata.input_token_details.cache_read` | 제공자 캐시에서 읽은 입력 토큰(OpenLLMetry 표기) |
| `gen_ai.usage.cache_creation_input_tokens` | `usage_metadata.input_token_details.cache_creation` | 제공자 캐시에 쓴 입력 토큰(OpenLLMetry 표기) |

스팬이 같은 캐시 또는 추론 필드에 어트리뷰트를 둘 이상 설정하면 LangSmith는 현재 시맨틱 규약의 어트리뷰트를 먼저 사용하고, 그다음 사용 중단된 점 표기, 그다음 OpenLLMetry의 밑줄 표기를 사용합니다.

### TraceLoop 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `traceloop.entity.input` | `inputs` | TraceLoop의 전체 입력 값 |
| `traceloop.entity.output` | `outputs` | TraceLoop의 전체 출력 값 |
| `traceloop.entity.name` | 실행 이름 | TraceLoop의 엔터티 이름 |
| `traceloop.span.kind` | 실행 유형 | LangSmith 실행 유형에 매핑됩니다 |
| `traceloop.llm.request.type` | 실행 유형 | "embedding"은 "embedding"에, 나머지는 "llm"에 매핑됩니다 |
| `traceloop.association.properties.{key}` | `metadata.{key}` | traceloop 접두사가 붙은 사용자 지정 메타데이터 |

### OpenInference 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `input.value` | `inputs` | 전체 입력 값. 문자열 또는 JSON일 수 있습니다 |
| `output.value` | `outputs` | 전체 출력 값. 문자열 또는 JSON일 수 있습니다 |
| `openinference.span.kind` | 실행 유형 | 여러 종류를 LangSmith 실행 유형에 매핑합니다 |
| `llm.system` | `metadata.ls_provider` | LLM 시스템 제공자 |
| `llm.model_name` | `metadata.ls_model_name` | OpenInference의 모델 이름 |
| `tool.name` | 실행 이름 | 스팬 종류가 "TOOL"일 때의 도구 이름 |
| `metadata` | `metadata.*` | 병합할 메타데이터의 JSON 문자열 |

### LLM 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `llm.input_messages` | `inputs.messages` | 입력 메시지 |
| `llm.output_messages` | `outputs.messages` | 출력 메시지 |
| `llm.token_count.prompt` | `usage_metadata.input_tokens` | 프롬프트 토큰 수 |
| `llm.token_count.completion` | `usage_metadata.output_tokens` | 완성 토큰 수 |
| `llm.token_count.total` | `usage_metadata.total_tokens` | 총 토큰 수 |
| `llm.usage.total_tokens` | `usage_metadata.total_tokens` | 대체 총 토큰 수 |
| `llm.invocation_parameters` | `invocation_params.*` | 호출 매개변수의 JSON 문자열 |
| `llm.presence_penalty` | `invocation_params.presence_penalty` | 존재 페널티 |
| `llm.frequency_penalty` | `invocation_params.frequency_penalty` | 빈도 페널티 |
| `llm.request.functions` | `invocation_params.functions` | 함수 정의 |

### 프롬프트 템플릿 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `llm.prompt_template.variables` | 실행 유형 | 실행 유형을 "prompt"로 설정하며 input.value와 함께 사용됩니다 |

### 검색기 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `retrieval.documents.{n}.document.content` | `outputs.documents[n].page_content` | n번째로 검색된 문서의 콘텐츠 |
| `retrieval.documents.{n}.document.metadata` | `outputs.documents[n].metadata` | n번째로 검색된 문서의 메타데이터(JSON) |

### 도구 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `tools` | `invocation_params.tools` | 도구 정의 배열 |
| `tool_arguments` | `invocation_params.tool_arguments` | JSON 또는 키-값 쌍 형태의 도구 인수 |

### Logfire 어트리뷰트

| OpenTelemetry 어트리뷰트 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `prompt` | `inputs` | Logfire 프롬프트 입력 |
| `all_messages_events` | `outputs` | Logfire 메시지 이벤트 출력 |
| `events` | `inputs`/`outputs` | Logfire 이벤트 배열. 입력 이벤트와 선택 이벤트를 나눕니다 |

### OpenTelemetry 이벤트 매핑

| 이벤트 이름 | LangSmith 필드 | 참고 |
| --- | --- | --- |
| `gen_ai.content.prompt` | `inputs` | 이벤트 어트리뷰트에서 프롬프트 콘텐츠를 추출합니다 |
| `gen_ai.content.completion` | `outputs` | 이벤트 어트리뷰트에서 완성 콘텐츠를 추출합니다 |
| `gen_ai.system.message` | `inputs.messages[]` | 대화의 시스템 메시지 |
| `gen_ai.user.message` | `inputs.messages[]` | 대화의 사용자 메시지 |
| `gen_ai.assistant.message` | `outputs.messages[]` | 대화의 어시스턴트 메시지 |
| `gen_ai.tool.message` | `outputs.messages[]` | 도구 응답 메시지 |
| `gen_ai.choice` | `outputs` | 종료 이유가 있는 모델 선택/응답 |
| `exception` | `status`, `error` | 메시지가 없더라도 첫 번째 예외 이벤트를 사용해 `error`를 채웁니다 |

#### 이벤트 어트리뷰트 추출

메시지 이벤트에서는 다음 어트리뷰트가 추출됩니다.

* `content` → 메시지 콘텐츠
* `role` → 메시지 역할
* `id` → tool\_call\_id(도구 메시지의 경우)
* `gen_ai.event.content` → 전체 메시지 JSON

선택 이벤트의 경우:

* `finish_reason` → 선택의 종료 이유
* `message.content` → 선택 메시지 콘텐츠
* `message.role` → 선택 메시지 역할
* `tool_calls.{n}.id` → 도구 호출 ID
* `tool_calls.{n}.function.name` → 도구 함수 이름
* `tool_calls.{n}.function.arguments` → 도구 함수 인수
* `tool_calls.{n}.type` → 도구 호출 타입

예외 이벤트의 경우 LangSmith는 스팬의 첫 번째 `exception` 이벤트를 사용합니다.

* `exception.message` → 오류 메시지
* `exception.stacktrace` → 오류 스택 트레이스(메시지에 덧붙임)

이벤트 어트리뷰트는 순서대로 적용됩니다. 스택 트레이스 뒤에 오는 비어 있지 않은 메시지는 스택 트레이스를 대체합니다. 그래도 메시지가 비어 있으면 LangSmith는 `exception.type`, 스팬의 `error.type`, `Exception (no message)` 중 비어 있지 않은 첫 번째 값을 사용합니다.

예외 이벤트가 없으면 스팬 상태 `ERROR`가 실행의 `error`를 다음과 같이 설정합니다.

* **상태 설명**: 스팬에 `error.type`이 있으면 `<error.type>: ` 접두사가 붙습니다.
* **스팬의 `error.type`**: 상태 설명이 비어 있을 때 사용됩니다.
* **`OTel span status ERROR (no description)`**: 둘 다 비어 있을 때 사용됩니다.

## 구현 예제

### LangSmith SDK로 추적하기

LangSmith SDK의 OpenTelemetry 도우미를 사용해 내보내기를 설정합니다. 다음 예제는 [Google ADK 에이전트를 추적](trace-with-google-adk.md)합니다.

```python
import asyncio
from langsmith.integrations.otel import configure
from google.adk import Runner
from google.adk.agents import LlmAgent
from google.adk.sessions import InMemorySessionService
from google.genai import types

# Configure LangSmith OpenTelemetry export (no OTEL env vars or headers needed)
configure()

async def main():
    agent = LlmAgent(
        name="travel_assistant",
        model="gemini-4-hydrogen",
        instruction="You are a helpful travel assistant.",
    )

    session_service = InMemorySessionService()
    runner = Runner(app_name="travel_app", agent=agent, session_service=session_service)

    user_id = "user_123"
    session_id = "session_abc"
    await session_service.create_session(app_name="travel_app", user_id=user_id, session_id=session_id)

    new_message = types.Content(parts=[types.Part(text="Hi! Recommend a weekend trip to Paris.")], role="user")

    for event in runner.run(user_id=user_id, session_id=session_id, new_message=new_message):
        print(event)

if __name__ == "__main__":
    asyncio.run(main())
```

!!! note

    OTEL 환경 변수나 익스포터를 설정할 필요가 없습니다. `configure()`가 LangSmith에 맞게 자동으로 연결하며, 계측기(`GoogleADKInstrumentor` 등)가 스팬을 만듭니다.

### OpenTelemetry 스팬을 LangSmith SDK 트레이스에 연결하기

네이티브 OTLP `parentSpanId`는 기존 LangSmith 실행을 참조할 수 없습니다. OTLP 스팬 ID는 8바이트이지만 LangSmith 실행 ID는 전체 UUID이기 때문입니다. 다른 곳에서 만든 실행(예: LangChain SDK 실행)에 OpenTelemetry 스팬을 연결하려면 부모의 전체 UUID로 `langsmith.*` 어트리뷰트를 설정하세요. 이 값이 네이티브 OTLP 스팬에서 파생된 ID를 재정의하므로, 스팬이 같은 트레이스의 기존 실행 아래에 중첩됩니다.

```python
from langsmith import uuid7
from datetime import datetime, timezone

from langsmith import get_current_run_tree, traceable
from opentelemetry import trace

tracer = trace.get_tracer("my-harness")

def emit_otel_child(parent):
    """Emit an OTel span that nests under an existing LangSmith run."""
    child_id = uuid7()
    start = datetime.now(timezone.utc)
    # dotted_order = parent's dotted_order, a dot, then this span's timestamp + id
    dotted = f"{parent.dotted_order}.{start.strftime('%Y%m%dT%H%M%S%fZ')}{child_id}"

    with tracer.start_as_current_span("otel-child") as span:
        span.set_attribute("langsmith.trace.id", str(parent.trace_id))           # same trace
        span.set_attribute("langsmith.span.parent_id", str(parent.id))           # nest under parent
        span.set_attribute("langsmith.span.id", str(child_id))                   # this span's run id
        span.set_attribute("langsmith.span.dotted_order", dotted)                # position in the tree
        span.set_attribute("langsmith.trace.session_name", parent.session_name)  # same project
        # ... your instrumented work here ...

@traceable
def my_agent():
    parent = get_current_run_tree()  # the LangSmith run to nest under
    emit_otel_child(parent)
```

!!! note

    `langsmith.span.dotted_order`는 트레이스 트리에서 스팬의 위치를 인코딩합니다. 부모의 [`dotted_order`](run-data-format.md#what-is-dotted_order), 점, 이 스팬의 타임스탬프와 그 뒤의 `langsmith.span.id`를 이어서 만드세요.

### 트레이스에 첨부 파일 추가하기

LangSmith는 [트레이스에 파일 첨부하기](upload-files-with-traces.md)를 지원합니다. 멀티모달 입력이나 출력이 있는 에이전트를 만들 때 유용합니다. OpenTelemetry로 추적할 때도 첨부 파일이 지원됩니다.

아래 예제는 [Google ADK 에이전트를 추적](trace-with-google-adk.md)하고 트레이스에 첨부 파일을 추가합니다. LangSmith의 `OtelSpanProcessor`와, [`on_end()`](https://opentelemetry-python.readthedocs.io/en/latest/sdk/trace.export.html#opentelemetry.sdk.trace.export.SimpleSpanProcessor.on_end)를 사용해 부모 스팬에 이미지 첨부 파일을 추가하는 사용자 지정 `AttachmentSpanProcessor`를 함께 사용합니다.

```python
import asyncio
import base64
import json
from pathlib import Path
from dotenv import load_dotenv
from google.adk import Runner
from google.adk.agents import LlmAgent
from google.adk.sessions import InMemorySessionService
from google.genai import types
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider, SpanProcessor
from langsmith.integrations.otel import OtelSpanProcessor

class AttachmentSpanProcessor(SpanProcessor):
    """Custom SpanProcessor to add attachments to invocation spans."""

    def __init__(self):
        self.attachment_data = None

    def set_attachment(self, attachment_data):
        self.attachment_data = attachment_data

    def on_end(self, span):
        if span.name == "invocation" and self.attachment_data:
            attachments_json = json.dumps([self.attachment_data])
            span._attributes["langsmith.attachments"] = attachments_json

load_dotenv()

# Set up TracerProvider manually
provider = TracerProvider()
trace.set_tracer_provider(provider)

# Add attachment processor FIRST (runs before LangSmith processor)
attachment_processor = AttachmentSpanProcessor()
provider.add_span_processor(attachment_processor)

# Add LangSmith processor SECOND (receives already-modified spans)
langsmith_processor = OtelSpanProcessor()
provider.add_span_processor(langsmith_processor)

def get_flight_info(destination: str, departure_date: str) -> dict:
    """Get flight information for a destination."""
    return {
        "destination": destination,
        "departure_date": departure_date,
        "price": "$450",
        "duration": "5h 30m",
        "airline": "Example Airways"
    }

def get_hotel_recommendations(city: str, check_in: str) -> dict:
    """Get hotel recommendations for a city."""
    return {
        "city": city,
        "check_in": check_in,
        "hotels": [
            {"name": "Grand Plaza Hotel", "rating": 4.5, "price": "$120/night"},
            {"name": "City Center Inn", "rating": 4.2, "price": "$95/night"}
        ]
    }

async def main():
    # Prepare the attachment
    receipt_path = Path("receipt-template-example.png")
    with open(receipt_path, "rb") as img_file:
        image_bytes = img_file.read()
        image_base64 = base64.b64encode(image_bytes).decode("ascii")

    attachment_data = {
        "name": "receipt-template-example",
        "content": image_base64,
        "mime_type": "image/jpeg",
    }

    attachment_processor.set_attachment(attachment_data)

    # Create ADK agent
    agent = LlmAgent(
        name="travel_assistant",
        tools=[get_flight_info, get_hotel_recommendations],
        model="gemini-4-hydrogen",
        instruction="You are a helpful travel assistant that can help with flights and hotels.",
    )

    # Set up session and runner
    session_service = InMemorySessionService()
    runner = Runner(
        app_name="travel_app",
        agent=agent,
        session_service=session_service
    )

    await session_service.create_session(
        app_name="travel_app",
        user_id="traveler_456",
        session_id="session_789"
    )

    # Send a message to the agent
    new_message = types.Content(
        parts=[types.Part(text="I need to book a flight to Paris for March 15th and find a good hotel.")],
        role="user",
    )

    # Run the agent and process events
    events = runner.run(
        user_id="traveler_456",
        session_id="session_789",
        new_message=new_message,
    )

    for event in events:
        print(event)

if __name__ == "__main__":
    asyncio.run(main())
```

## 고급 설정

### 팬아웃에 OpenTelemetry 컬렉터 사용하기

OTEL 팬아웃이 필요하면 `LANGSMITH_OTEL_ENABLED=true`를 사용하세요. 에이전트가 OTEL 스팬을 한 번만 내보내도록 설정한 다음, OpenTelemetry Collector를 사용해 LangSmith와 추가 관측성 백엔드로 라우팅합니다.

에이전트가 아니라 셀프 호스팅 LangSmith 서비스에서 로그, 지표, 트레이스를 수집하려면 [컬렉터 설정하기](https://docs.langchain.com/langsmith/export-backend#configure-your-collector)를 참고하세요.

더 고급 시나리오에서는 OpenTelemetry Collector를 사용해 텔레메트리 데이터를 여러 대상으로 팬아웃할 수 있습니다. 에이전트 코드에 여러 익스포터를 설정하는 것보다 확장성이 좋은 방식입니다.

1. 환경에 맞게 [OpenTelemetry Collector를 설치](https://opentelemetry.io/docs/collector/getting-started/)합니다.

2. 여러 대상으로 내보내는 설정 파일(예: `otel-collector-config.yaml`)을 만듭니다.

    ```yaml
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318

    processors:
      batch:

    exporters:
      otlphttp/langsmith:
        traces_endpoint: https://api.smith.langchain.com/otel/v1/traces
        headers:
          x-api-key: ${env:LANGSMITH_API_KEY}
          Langsmith-Agent-Id: "<your-agent-id>"
          Langsmith-Agent-Environment: production
      otlphttp/other_provider:
        traces_endpoint: https://otel.your-provider.com/v1/traces
        headers:
          api-key: ${env:OTHER_PROVIDER_API_KEY}

    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [batch]
          exporters: [otlphttp/langsmith, otlphttp/other_provider]
    ```

3. 컬렉터로 보내도록 에이전트를 설정합니다.

    ```python
    import os
    from opentelemetry import trace
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
    from langchain_openai import ChatOpenAI
    from langchain_core.prompts import ChatPromptTemplate

    # Point to your local OpenTelemetry Collector
    otlp_exporter = OTLPSpanExporter(
        endpoint="http://localhost:4318/v1/traces"
    )
    provider = TracerProvider()
    processor = BatchSpanProcessor(otlp_exporter)
    provider.add_span_processor(processor)
    trace.set_tracer_provider(provider)

    # Set environment variables for LangChain
    os.environ["LANGSMITH_OTEL_ENABLED"] = "true"
    os.environ["LANGSMITH_TRACING"] = "true"

    # Create and run a LangChain agent
    prompt = ChatPromptTemplate.from_template("Tell me a joke about {topic}")
    model = ChatOpenAI()
    chain = prompt | model
    result = chain.invoke({"topic": "programming"})
    print(result.content)
    ```

이 방식에는 여러 장점이 있습니다.

* 모든 텔레메트리 대상을 한곳에서 설정
* 에이전트 코드의 오버헤드 감소
* 더 나은 확장성과 복원력
* 에이전트 코드를 바꾸지 않고 대상을 추가하거나 제거하는 기능

### LangChain과 OpenTelemetry를 사용한 분산 추적

에이전트가 여러 서비스나 프로세스에 걸쳐 있다면 분산 추적이 필수적입니다. OpenTelemetry의 컨텍스트 전파 기능은 트레이스가 서비스 경계를 넘어 연결된 상태를 유지하도록 합니다.

#### 분산 추적의 컨텍스트 전파

분산 시스템에서 컨텍스트 전파는 관련 스팬이 같은 트레이스에 연결되도록 서비스 사이에 트레이스 메타데이터를 전달합니다.

* **Trace ID**: 전체 트레이스의 고유 식별자
* **Span ID**: 현재 스팬의 고유 식별자
* **Sampling Decision**: 이 트레이스를 샘플링해야 하는지 나타냄

!!! warning

    **부모가 LangSmith로 전송되지 않는 스팬은 버려집니다.**

    OTel 엔드포인트는 비동기식입니다. 배치를 받아들이고 `200`을 반환한 다음 백그라운드에서 실행을 구체화합니다. 스팬의 `parentSpanId`가 LangSmith가 아직 받지 못한 부모를 참조하면 자식은 버퍼에 저장되었다가 부모가 도착하면 연결됩니다. 이는 순서와 관계없이 동작합니다. 자식이 별도의 요청으로 부모보다 먼저 도착해도 올바르게 연결됩니다.

    그러나 부모 스팬이 LangSmith로 **전혀** 내보내지지 않으면 버퍼에 저장된 자식은 만료되어 실행으로 나타나지 않습니다. 처리하기 전에 `200`을 이미 보냈으므로 LangSmith는 오류를 반환하지 않습니다. 이는 분산 트레이스의 일부만 LangSmith에 도달할 때 흔히 발생합니다. 부모를 내보내는 서비스가 다른 백엔드로 내보내거나, 샘플링 결정에 따라 부모가 제거된 경우입니다.

    조용한 손실을 피하려면 LangSmith에서 보고 싶은 모든 스팬의 조상도 버퍼링 구간 안에 LangSmith로 내보내지는지 확인하세요. 셀프 호스팅 배포에서 이 구간은 `REDIS_RUNS_EXPIRY_SECONDS`(기본값 12시간)로 제어됩니다.

    의도적으로 부모를 LangSmith로 보내지 않는다면, 보내는 스팬 중 가장 위의 스팬에 불리언 어트리뷰트 `langsmith.is_root`를 `true`로 설정하세요. LangSmith는 그 스팬의 `parentSpanId`를 무시하고 루트 실행으로 기록하며, 자손은 그 아래에 중첩됩니다. 다른 백엔드에는 원래 부모가 그대로 보입니다. 그 스팬 하나에만 설정하세요. 조상도 LangSmith에 도달하는 스팬을 루트로 표시하면 트레이스가 별도의 트리로 나뉩니다.

#### LangChain으로 분산 추적 설정하기

여러 서비스에 걸친 분산 추적을 활성화하려면 다음과 같이 합니다.

```python
import os
from opentelemetry import trace
from opentelemetry.propagate import inject, extract
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
import requests
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

# Set up OpenTelemetry trace provider
provider = TracerProvider()
otlp_exporter = OTLPSpanExporter(
    endpoint="https://api.smith.langchain.com/otel/v1/traces",
    headers={
        "x-api-key": os.getenv("LANGSMITH_API_KEY"),
        "Langsmith-Agent-Id": os.environ["LANGSMITH_AGENT_ID"],
        "Langsmith-Agent-Environment": os.environ["LANGSMITH_AGENT_ENVIRONMENT"],
    }
)
processor = BatchSpanProcessor(otlp_exporter)
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)
tracer = trace.get_tracer(__name__)

# Service A: Create a span and propagate context to Service B
def service_a():
    with tracer.start_as_current_span("service_a_operation") as span:
        # Create a chain
        prompt = ChatPromptTemplate.from_template("Summarize: {text}")
        model = ChatOpenAI()
        chain = prompt | model

        # Run the chain
        result = chain.invoke({"text": "OpenTelemetry is an observability framework"})

        # Propagate context to Service B
        headers = {}
        inject(headers)  # Inject trace context into headers

        # Call Service B with the trace context
        response = requests.post(
            "http://service-b.example.com/process",
            headers=headers,
            json={"summary": result.content}
        )
        return response.json()

# Service B: Extract the context and continue the trace
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/process", methods=["POST"])
def service_b_endpoint():
    # Extract the trace context from the request headers
    context = extract(request.headers)
    with tracer.start_as_current_span("service_b_operation", context=context) as span:
        data = request.json
        summary = data.get("summary", "")

        # Process the summary with another LLM chain
        prompt = ChatPromptTemplate.from_template("Analyze the sentiment of: {text}")
        model = ChatOpenAI()
        chain = prompt | model
        result = chain.invoke({"text": summary})

        return jsonify({"analysis": result.content})

if __name__ == "__main__":
    app.run(port=5000)
```
