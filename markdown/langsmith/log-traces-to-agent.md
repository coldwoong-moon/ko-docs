<!-- 원문: https://docs.langchain.com/langsmith/log-traces-to-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트에 트레이스 기록하기

코드에서 LangSmith로 트레이스를 보내도록 에이전트 식별자와 환경을 설정합니다.

각 트레이스는 워크스페이스 안의 [에이전트](agent-registry.md#agent)와 그 [환경](agent-environments.md) 중 하나에 속합니다. 코드나 환경 변수에서 에이전트 식별자와 환경을 설정하세요. LangSmith는 이 값을 사용해 각 트레이스를 선택한 환경으로 보냅니다.

!!! note

    에이전트로 트레이스를 보내는 기능은 다음에서 지원됩니다.

    - Python SDK: `langsmith>=0.14.9`부터
    - TypeScript SDK: `langsmith>=0.11.0`부터
    - Go SDK: `github.com/langchain-ai/langsmith-go@v0.28.0`부터
    - Java SDK: `com.langchain.smith:langsmith-java:0.1.0-beta.26`부터

    `project_name`이 필요한 통합에는 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 사전 준비

- **기존 에이전트.** 추적 예제를 실행하기 전에 대상 워크스페이스에서 한 번 [에이전트를 만드세요](create-an-agent.md). 예제에서는 식별자 `checkout`을 사용합니다. 자신의 식별자로 바꾸세요.
- 그 워크스페이스의 **API 키**. [API 키 만들기](create-account-api-key.md)를 참고하세요.
- **SDK.** 에이전트로 트레이스를 보내려면 Python은 `langsmith>=0.14.9`, TypeScript는 `langsmith@>=0.11.0`, Go는 `github.com/langchain-ai/langsmith-go` v0.28.0 이상, Java는 `com.langchain.smith:langsmith-java` 0.1.0-beta.26 이상이 필요합니다.

    === "uv"

        ```bash
        uv add "langsmith>=0.14.9"
        ```

    === "pip"

        ```bash
        pip install -U "langsmith>=0.14.9"
        ```

## 에이전트로 트레이스 보내기

코드나 환경 변수로 에이전트와 환경을 함께 지정합니다. 코드에서 지정한 에이전트가 변수보다 우선합니다. SDK는 코드에서 대상을 지정하지 않았을 때만 변수를 읽으며, 이때는 두 변수가 모두 필요합니다.

- **에이전트 ID**: 에이전트의 식별자입니다. 브라우저 주소 표시줄에 있으며, 에이전트 Overview의 **ID** 필드에서 복사할 수 있습니다. 표시 이름이 아닙니다. [표시 이름은 별도로 편집할 수 있는 값](agent-registry.md#identifiers-and-display-names)이고 식별자와 일치하지 않아도 되므로, 에이전트의 이름에서 유추하지 말고 에이전트에서 식별자를 확인하세요. 식별자가 따라야 하는 규칙은 [식별자 규칙](create-an-agent.md#identifier-rules)을 참고하세요. 식별자를 사용하기 전에 에이전트를 만들어야 합니다. 보관된 에이전트도 식별자를 계속 유지하며, LangSmith는 그 에이전트로 보낸 실행을 `409`로 거부합니다.
- **환경**: 실행이 속하는 환경으로, `local`, `development`, `staging`, `production` 중 하나입니다. 환경 이름은 대소문자를 구분하지 않으며 UI의 Local, Development, Staging, Production 레이블에 대응합니다. 에이전트나 환경 중 하나만으로는 대상을 지정할 수 없으므로 기본값은 없습니다.

### 환경 변수 사용하기

두 변수를 모두 설정합니다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID=checkout
export LANGSMITH_AGENT_ENVIRONMENT=local
```

처음 두 개는 에이전트를 지정하는 설정이 아니라 일반적인 추적 사전 준비입니다. 두 에이전트 변수 중 하나만 설정하면 SDK가 경고를 기록합니다. SDK는 환경을 대신 골라 주지 않고, 코드에서 대상을 지정하지 않은 모든 호출을 추적하지 않습니다. 따라서 그 호출들은 LangSmith에 아무것도 전달하지 않습니다.

### 코드 사용하기

에이전트 주소를 전달합니다.

=== "Python"

    `ls.agent_address("checkout", "local")`을 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable)의 `address` 인수로 전달하거나, 블록 안에서 추적되는 모든 것에 적용하려면 [`tracing_context`](https://reference.langchain.com/python/langsmith/run_helpers/tracing_context)의 같은 인수로 전달합니다.

    ```python
    import langsmith as ls
    from langsmith import traceable

    @traceable(address=ls.agent_address("checkout", "local"))
    def handle_order(order_id: str) -> dict:
        return {"order_id": order_id, "status": "charged"}
    ```

    ```python
    import langsmith as ls
    from langsmith import traceable, tracing_context

    @traceable
    def handle_order(order_id: str) -> dict:
        return {"order_id": order_id, "status": "charged"}

    with tracing_context(address=ls.agent_address("checkout", "local")):
        handle_order("A-1")
    ```

### OpenTelemetry 사용하기

OTLP 트레이스를 에이전트로 보내려면 `Langsmith-Project` 대신 `Langsmith-Agent-Id`와 `Langsmith-Agent-Environment` 헤더를 설정하세요. `langsmith>=0.14.9`에서는 `OTEL_EXPORTER_OTLP_HEADERS`가 설정되지 않았을 때 Python SDK의 OpenTelemetry 익스포터가 에이전트 변수에서 두 헤더를 모두 설정합니다. Go에서는 `langsmith-go` v0.28.2 이상의 OpenTelemetry 트레이서가 에이전트 변수를 읽습니다. 그 이전 버전의 트레이서는 Go SDK의 나머지 부분이 v0.28.0부터 에이전트를 지원하더라도 이 변수를 무시합니다. 헤더 규칙과 LangSmith가 반환하는 오류는 [OpenTelemetry로 추적하기](trace-with-opentelemetry.md#trace-a-non-langchain-application)를 참고하세요.

## 첫 트레이스 보내기

에이전트를 실행해 트레이스를 하나 이상 보냅니다. LangSmith의 위쪽 막대에서 에이전트를 선택하고 **Tracing**으로 이동한 다음, 환경 컨트롤을 트레이스를 보낸 환경으로 설정합니다. 그곳에 트레이스가 나타납니다.

<a id="find-an-agents-project"></a>

## 에이전트 환경 쿼리하기

트레이스를 쿼리하려면 [에이전트 식별자와 환경](resolve-an-agent.md)으로 `session_id`를 확인하세요. 그 값을 `project_id`나 `project_ids`가 필요한 쿼리 API에 전달합니다.

<a id="send-to-an-agent-or-a-project-not-both"></a>

## 충돌하는 대상 설정 제거하기

에이전트 주소 지정을 이전 방식의 대상 설정과 함께 사용하지 마세요. SDK는 충돌하는 설정을 다음과 같이 처리합니다.

- **에이전트 변수와 이전 방식 변수를 함께 설정한 경우**: 허용되지 않습니다. 에이전트 변수와 함께 `LANGSMITH_PROJECT`, `LANGCHAIN_PROJECT` 또는 `LANGCHAIN_SESSION`을 설정하면 트레이스의 대상이 두 개가 되며, SDK는 그중 하나를 고르지 않습니다. 클라이언트가 시작할 때 경고를 기록하고, 코드에서 대상을 지정하지 않은 호출은 추적하지 않습니다. 한 호출에 `address`와 `project_name`을 모두 전달하면 SDK는 오류를 발생시키고 아무것도 보내지 않습니다. Python에서는 `@traceable`이나 `tracing_context()`에서 `LangSmithUserError`가, TypeScript에서는 `traceable`에서 `Error`가 발생합니다. LangSmith는 두 주소 유형을 모두 담은 수집 요청도 거부합니다.
- **코드에서 `project_name`으로 재정의한 경우**: 에이전트 변수를 재정의합니다. Python에서 `@traceable`이나 `tracing_context()`에, TypeScript에서 `traceable` 설정에 `project_name`을 전달하면 실행이 재정의된 대상으로 추적되고 에이전트 변수는 오류 없이 무시됩니다. 덕분에 프로세스의 나머지 부분에서 에이전트 변수가 설정된 상태를 유지하면서도 [평가](evaluation.md)가 자체 실험 대상을 사용할 수 있습니다.

## 문제 해결

추적에서 에이전트가 존재하지 않는다고 보고하면 워크스페이스와 식별자를 확인하세요. UI나 설정용 자격 증명으로 [에이전트를 등록](create-an-agent.md)한 다음 다시 시도하세요.

## 함께 보기

- [Agent Registry](agent-registry.md)
- [에이전트 환경](agent-environments.md)
- [이전 방식의 통합 설정하기](create-an-agent.md#use-an-environment-project)
- [에이전트 환경 확인하기](resolve-an-agent.md)
- [OpenTelemetry로 추적하기](trace-with-opentelemetry.md)
- [관측 개념](observability-concepts.md)
