<!-- 원문: https://docs.langchain.com/langsmith/trace-with-strands-agents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Strands Agents로 추적하기

LangSmith로 Strands Agents를 추적합니다.

[Strands Agents](https://strandsagents.com/)는 모델 주도 에이전트를 만드는 SDK입니다. LangSmith는 에이전트 실행, 모델 호출, 도구 호출, 프롬프트, 완성, 토큰 사용량을 포함한 Strands OpenTelemetry 스팬을 LangSmith 호환 형식으로 내보내는 Strands Agents 통합을 제공합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

Strands Agents 지원이 포함된 LangSmith를 설치합니다.

=== "pip"

    ```bash
    pip install "langsmith[strands-agents]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[strands-agents]"
    ```

이 명령은 LangSmith, Strands Agents, Strands Agents 도구, OpenTelemetry OTLP HTTP 익스포터를 설치합니다.

## 설정

### 1. 환경 변수 설정하기

[LangSmith API 키](create-account-api-key.md)와 에이전트 식별자, 환경을 설정합니다. Strands Agents의 모델 제공자로 Amazon Bedrock을 사용한다면 선호하는 AWS 인증 방식으로 AWS 자격 증명도 설정하세요.

```bash
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://api.smith.langchain.com/otel/v1/traces
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your_langsmith_api_key>,Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=local"

# Required when using Amazon Bedrock.
export AWS_REGION=<your_aws_region>
```

!!! note

    Strands Agents 통합은 표준 OpenTelemetry OTLP 익스포터를 사용합니다. `setup_langsmith_telemetry()`를 호출하기 전에 LangSmith 엔드포인트와 헤더를 설정하세요.

### 2. Strands Agents 텔레메트리 활성화하기

프로세스가 시작될 때, 에이전트를 만들거나 호출하기 전에 `setup_langsmith_telemetry()`를 한 번 호출합니다.

```python
from langsmith.integrations.strands_agents import setup_langsmith_telemetry

setup_langsmith_telemetry()
```

로컬에서 디버깅하려면 `console=True`를 전달해 변환된 스팬을 stdout에도 출력합니다.

```python
setup_langsmith_telemetry(console=True)
```

### 3. 에이전트를 만들고 실행하기

설정을 마치면 Strands Agents 트레이스가 자동으로 LangSmith로 내보내집니다.

```python
from langsmith.integrations.strands_agents import setup_langsmith_telemetry
from strands import Agent

setup_langsmith_telemetry()

agent = Agent(
    system_prompt="You are a concise assistant.",
)

response = agent("Explain what LangSmith tracing is in one sentence.")
print(response)
```

## LangSmith에서 트레이스 보기

에이전트를 실행한 뒤 LangSmith에서 에이전트와 환경을 선택하고 **Tracing**을 열어 다음이 포함된 트레이스를 확인합니다.

- 에이전트 호출 스팬
- 이벤트 루프 주기 스팬
- 프롬프트, 완성, 토큰 사용량이 있는 LLM 호출 스팬
- 에이전트가 도구를 사용할 때 도구 입력과 출력이 있는 도구 호출 스팬

## OTLP 익스포터 사용자 지정하기

기반 OpenTelemetry 익스포터에 사용자 지정 옵션을 전달해야 한다면 `create_langsmith_exporter()`로 `LangSmithSpanExporter`를 만들고 Strands 트레이서 제공자에 직접 연결합니다.

```python
from langsmith.integrations.strands_agents import create_langsmith_exporter
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from strands.telemetry import StrandsTelemetry

telemetry = StrandsTelemetry()
exporter = create_langsmith_exporter(
    endpoint="https://api.smith.langchain.com/otel/v1/traces",
    headers={
        "x-api-key": "<your_langsmith_api_key>",
        "Langsmith-Agent-Id": "<your-agent-id>",
        "Langsmith-Agent-Environment": "local",
    },
)
telemetry.tracer_provider.add_span_processor(BatchSpanProcessor(exporter))
```

환경 변수 대신 코드에서 익스포터 옵션을 설정하려는 경우 이 방식을 사용하세요.

## 자료

- [Strands Agents 문서](https://strandsagents.com/)
- [LangSmith OpenTelemetry 안내](trace-with-opentelemetry.md)
