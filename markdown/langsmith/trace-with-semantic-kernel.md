<!-- 원문: https://docs.langchain.com/langsmith/trace-with-semantic-kernel | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Semantic Kernel 에이전트 추적하기

LangSmith는 [Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/overview/)의 내장 OpenTelemetry 지원을 사용해 Semantic Kernel이 생성한 트레이스를 수집할 수 있습니다. 이 안내에서는 Semantic Kernel 에이전트의 트레이스를 자동으로 수집해 모니터링과 분석을 위해 LangSmith로 보내는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

선호하는 패키지 관리자를 사용해 필요한 패키지를 설치합니다.

=== "pip"

    ```bash
    pip install langsmith semantic-kernel opentelemetry-instrumentation-openai
    ```

=== "uv"

    ```bash
    uv add langsmith semantic-kernel opentelemetry-instrumentation-openai
    ```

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

Semantic Kernel 에이전트에서 LangSmith OpenTelemetry 통합을 OpenAI 계측기와 함께 설정합니다.

```python
from langsmith.integrations.otel import configure
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Configure LangSmith tracing
configure()

# Instrument OpenAI calls
OpenAIInstrumentor().instrument()
```

!!! note

    OpenTelemetry 환경 변수를 설정하거나 익스포터를 수동으로 설정할 필요가 없습니다. `configure()`가 모든 것을 자동으로 처리합니다.

<a id="3-create-and-run-your-semantic-kernel-application"></a>

### 3. Semantic Kernel 에이전트를 만들고 실행하기

설정을 마치면 Semantic Kernel 에이전트가 자동으로 LangSmith에 트레이스를 보냅니다.

```python
import asyncio
from semantic_kernel import Kernel
from semantic_kernel.connectors.ai.open_ai import OpenAIChatCompletion
from semantic_kernel.prompt_template import InputVariable, PromptTemplateConfig
from langsmith.integrations.otel import configure
from opentelemetry.instrumentation.openai import OpenAIInstrumentor

# Configure LangSmith tracing
configure()

# Instrument OpenAI calls
OpenAIInstrumentor().instrument()

# Configure Semantic Kernel
kernel = Kernel()
kernel.add_service(OpenAIChatCompletion())

# Create a prompt template
code_analysis_prompt = """
Analyze the following code and provide insights:

Code: {{$code}}

Please provide:
1. A brief summary of what the code does
2. Any potential improvements
3. Code quality assessment
"""

prompt_template_config = PromptTemplateConfig(
    template=code_analysis_prompt,
    name="code_analyzer",
    template_format="semantic-kernel",
    input_variables=[
        InputVariable(name="code", description="The code to analyze", is_required=True),
    ],
)

# Add the function to the kernel
code_analyzer = kernel.add_function(
    function_name="analyzeCode",
    plugin_name="codeAnalysisPlugin",
    prompt_template_config=prompt_template_config,
)

async def main():
    sample_code = """
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)
    """

    result = await kernel.invoke(code_analyzer, code=sample_code)
    print("Code Analysis:")
    print(result)

if __name__ == "__main__":
    asyncio.run(main())
```

## 고급 사용법

### 사용자 지정 메타데이터와 태그

스팬 어트리뷰트를 설정해 트레이스에 사용자 지정 메타데이터를 추가할 수 있습니다.

```python
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

async def analyze_with_metadata(code: str):
    with tracer.start_as_current_span("semantic_kernel_workflow") as span:
        span.set_attribute("langsmith.metadata.workflow_type", "code_analysis")
        span.set_attribute("langsmith.metadata.user_id", "developer_123")
        span.set_attribute("langsmith.span.tags", "semantic-kernel,code-analysis")

        result = await kernel.invoke(code_analyzer, code=code)
        return result
```

### 다른 계측기와 결합하기

Semantic Kernel 추적을 다른 OpenTelemetry 계측기와 결합할 수 있습니다.

```python
from opentelemetry.instrumentation.openai import OpenAIInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor

# Initialize multiple instrumentors
OpenAIInstrumentor().instrument()
HTTPXClientInstrumentor().instrument()
```

## 자료

- [Semantic Kernel 문서](https://learn.microsoft.com/en-us/semantic-kernel/overview/)
- [Semantic Kernel 관측성 안내](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/observability/)
- [LangSmith OpenTelemetry 안내](trace-with-opentelemetry.md)
