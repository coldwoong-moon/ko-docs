<!-- 원문: https://docs.langchain.com/langsmith/trace-anthropic | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Anthropic 추적하기

Claude Platform에서, OpenTelemetry를 통해 Anthropic SDK에서, 또는 LangSmith SDK 래퍼를 사용해 Anthropic 트레이스를 LangSmith로 보냅니다.

Anthropic 서버나 자체 에이전트에서 Anthropic 트레이스를 LangSmith로 보낼 수 있습니다.

- **[Claude Platform에서](#trace-from-the-claude-platform)**: Claude Platform이 Anthropic 서버에서 직접 트레이스를 보냅니다. Claude Console에서 설정하며 에이전트 코드는 변경하지 않습니다.
- **[에이전트에서](#trace-from-your-application)**: 에이전트가 다음 두 가지 방법 중 하나로 트레이스를 보냅니다.

    - **[Anthropic SDK](#use-the-anthropic-sdk)**: Anthropic SDK가 OpenTelemetry(OTel) 스팬을 내보내고, OTel 내보내기 라이브러리가 이를 LangSmith로 보냅니다.
    - **[LangSmith SDK 래퍼](#use-the-langsmith-sdk-wrapper)**: LangSmith SDK(Python 또는 TypeScript)로 Anthropic 클라이언트를 감쌉니다. 트레이스를 나머지 코드의 `@traceable` 스팬과 하나의 트레이스로 결합할 수 있습니다.

서버 측 내보내기와 SDK 추적의 비교는 [Anthropic의 OpenTelemetry 개요](https://platform.claude.com/docs/en/manage-claude/opentelemetry)를 참고하세요.

!!! note

    트레이스를 보내기 전에 한 번 [에이전트를 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)으로 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## Claude Platform에서 추적하기

Claude Platform은 [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) 세션과 [Messages API](https://platform.claude.com/docs/en/api/messages) 요청의 OTel 트레이스를 내보냅니다. 트레이스는 Claude Console에 등록하는 OTel 엔드포인트인 *대상*(destination)으로 전송됩니다. LangSmith를 대상으로 추가하면 에이전트 코드를 변경하지 않고 이 트레이스를 볼 수 있습니다. 대상과 전송에 대한 자세한 내용은 Anthropic 문서의 [Claude API에서 OpenTelemetry 사용하기](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)를 참고하세요.

플랫폼 지원은 서버 측 내보내기와 클라이언트 측 추적이 서로 다릅니다. Anthropic 문서의 [서버 측 내보내기 지원 여부](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#feature-availability)와 [SDK 추적 지원 여부](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#feature-availability)를 참고하세요.

시작하기 전에 다음이 필요합니다.

- 대상을 추가하거나 편집하려면 Claude Console 조직의 관리자 역할 또는 이에 해당하는 권한이 필요합니다. Admin API 키를 포함한 Anthropic API 키로는 대상을 보고 테스트하는 것만 할 수 있습니다. 대상을 관리하는 다른 방법은 [Anthropic의 인증 안내](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#admin-api-and-cli)를 참고하세요.
- LangSmith로의 트레이스 전송을 승인할 LangSmith API 키. [개인 액세스 토큰](administration-overview.md#personal-access-tokens-pats)을 사용하거나, 추적이 사용자 계정과 독립적이어야 한다면 [서비스 키](administration-overview.md#service-keys)를 사용하세요. 키를 만들려면 [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요.
- 셀프 호스팅 LangSmith의 경우 Claude Platform이 접근할 수 있는 엔드포인트. 공인 IP 주소로 확인되는 호스트 이름에서 포트 443의 HTTPS여야 합니다.

베타 Admin API로 대상을 관리한다면 [Anthropic의 마이그레이션 안내](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#moving-from-the-beta)를 참고하세요.

### 1단계. LangSmith를 대상으로 추가하기

대상을 추가하려면 다음과 같이 합니다.

1. Claude Console에서 [Add LangSmith as a destination](https://platform.claude.com/settings/opentelemetry/new?provider=langsmith)을 엽니다. 양식에 **LangSmith**가 미리 선택되어 있습니다.

    또는 조직의 [OpenTelemetry 설정](https://platform.claude.com/settings/opentelemetry)을 열고 **Add destination**을 클릭한 다음 **Provider** 드롭다운에서 **LangSmith**를 선택하세요.

    ![LangSmith가 선택되어 있고 API 키 필드가 비어 있는 Claude Console 추가 양식](../../langsmith/img/claude-otel-add-destination.png.webp)

2. 필드를 작성합니다.

    - **Name**: (선택 사항) `LangSmith` 같은 대상의 이름표.
    - **Region**: LangSmith 배포의 리전: **US**, **EU**, **APAC**, **US on AWS**. 셀프 호스팅 LangSmith는 **Self-hosted**를 선택합니다. **LangSmith URL**에는 LangSmith API URL(`LANGSMITH_ENDPOINT`)에 `/otel`을 붙여 입력합니다. 배포 유형별 URL은 [OTLP 엔드포인트 찾기](trace-with-opentelemetry.md#find-your-otlp-endpoint)를 참고하세요.
    - **API key**: LangSmith API 키.
    - **Project**: (선택 사항) 트레이스를 보낼 LangSmith 프로젝트. 비워 두면 트레이스가 `default` 프로젝트로 전송됩니다. 트레이스를 에이전트 환경으로 보내려면 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 입력하세요.
    - **LangSmith workspace ID**: (선택 사항) 트레이스를 보낼 LangSmith 워크스페이스의 ID. 비워 두면 API 키가 속한 워크스페이스로 트레이스가 전송됩니다. 조직 범위 서비스 키에는 필수입니다. ID를 찾으려면 [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요.
    - **Workspaces**: 이 대상으로 트레이스를 보내는 Claude 워크스페이스: **All**, **Selected**, **All except**. 각 옵션에 대한 자세한 내용은 Anthropic 문서의 [대상의 워크스페이스 선택하기](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#choose-workspaces-for-a-destination)를 참고하세요.
    - **Span content**: 메시지와 도구 내용을 포함하려면 **Full content**를 선택합니다. 그 내용을 제외하려면 **Metadata only**를 선택합니다.

3. **Add destination**을 클릭합니다. Console이 저장된 대상 페이지를 엽니다.

### 2단계. 트레이스가 도착하는지 확인하기

1. 대상 페이지에서 **Send test**를 클릭합니다. Console이 성공을 보고하고 테스트 스팬이 설정한 LangSmith 프로젝트에 도착하는지 확인합니다. 테스트 스팬은 대상의 **Delivery** 상태를 업데이트하지 않습니다.
2. 대상을 사용하는 Claude 워크스페이스에서 Messages API 요청을 보내거나 Claude Managed Agents 세션을 실행합니다.
3. 대상이 **Healthy**로 표시되고 트레이스가 의도한 LangSmith 프로젝트나 에이전트 환경에 나타나는지 확인합니다.

![Healthy 전송 상태, Send test, 편집할 수 있는 요청 헤더가 표시된 저장된 Claude Console 대상](../../langsmith/img/claude-otel-edit-destination.png.webp)

### 대상 편집하기

[OpenTelemetry 설정 페이지](https://platform.claude.com/settings/opentelemetry)에서 **Workspace** 필터가 나타나면 **All**로 설정한 다음 대상을 선택합니다. 대상 페이지에는 제공자별 필드 대신 기본 **OTLP endpoint URL**과 **Request headers**가 표시됩니다.

- `x-api-key`: LangSmith의 **API key**.
- `Langsmith-Project`: 설정한 경우 **Project**.
- `X-Tenant-Id`: 설정한 경우 **LangSmith workspace ID**.

기존 헤더 값을 유지하려면 비워 두세요. 엔드포인트 호스트를 변경하면 헤더 값을 다시 입력하세요. **Advanced** 아래에서 **Traces endpoint URL** 재정의를 지우거나 같은 새 호스트를 사용하도록 업데이트하세요. 재정의는 기본 **OTLP endpoint URL**이 아니라 전체 트레이스 URL입니다.

**Save**를 클릭한 다음 **Send test**를 다시 클릭합니다. `Langsmith-Project`를 변경했다면 새 프로젝트에서 테스트 스팬을 확인하세요.

### 전송 문제 해결하기

Claude Console [OpenTelemetry 설정 페이지](https://platform.claude.com/settings/opentelemetry)의 **Delivery** 열에 **Failing**이 표시되면 포인터를 올려 마지막 오류를 확인하세요.

| 오류 | 원인 | 해결 방법 |
| --- | --- | --- |
| HTTP 401 | 대상이 API 키를 보내지 않습니다. | `x-api-key` 요청 헤더를 LangSmith API 키로 설정하세요. |
| HTTP 403 | API 키가 잘못되었거나, 만료되었거나, 삭제되었거나, 워크스페이스 ID가 없는 조직 범위 서비스 키입니다. | `x-api-key`를 유효한 키로 설정하세요. 조직 범위 서비스 키라면 `X-Tenant-Id`도 워크스페이스 ID로 설정하세요. |
| HTTP 404 | 기본 엔드포인트나 트레이스 재정의의 경로가 잘못되었습니다. | **OTLP endpoint URL**을 LangSmith API URL(`LANGSMITH_ENDPOINT`)에 `/otel`을 붙인 값으로 설정하고 `/v1/traces`는 빼세요. **Traces endpoint URL** 재정의를 설정했다면 전체 경로를 확인하거나 지우세요. [OTLP 엔드포인트 찾기](trace-with-opentelemetry.md#find-your-otlp-endpoint)를 참고하세요. |
| Invalid address | 호스트 이름이 공인 IP 주소로 확인되지 않습니다. | 공개 호스트 이름에서 포트 443의 HTTPS로 LangSmith 엔드포인트를 제공하세요. |

다른 오류는 Anthropic 문서의 [전송 오류](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#delivery-errors)를 참고하세요.

**Delivery** 열에 **Disabled**가 표시되면 포인터를 올려 이유를 확인하세요. 예를 들어 Claude Platform은 24시간 동안 모든 전송이 실패하거나 엔드포인트가 리디렉션을 보내면 대상을 비활성화하며, 대상이 비활성화된 동안에는 스팬을 버립니다. Anthropic 문서의 [전송과 상태](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#delivery-and-health)를 참고하세요.

<a id="trace-from-your-application"></a>

## 에이전트에서 추적하기

에이전트가 트레이스를 보내야 한다면 다음 방법 중 하나를 사용하세요. Anthropic 호출을 나머지 코드와 함께 하나의 트레이스로 추적하려면 LangSmith SDK 래퍼를 사용하세요.

<a id="use-the-claude-sdks"></a>

### Anthropic SDK 사용하기

Anthropic SDK는 보내는 각 요청과 도구 실행기가 실행하는 각 도구에 대해 OTel 스팬을 내보냅니다. OTel 내보내기 라이브러리가 스팬을 LangSmith로 보냅니다. SDK 옵션과 SDK가 내보내는 스팬에 대한 자세한 내용은 Anthropic 문서의 [SDK 추적 설정하기](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk)를 참고하세요.

Anthropic SDK 스팬을 LangSmith로 보내려면 다음과 같이 합니다.

1. [Anthropic SDK를 설치하거나 업그레이드하고](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#install-the-sdk) [추적기 제공자를 등록합니다](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#register-a-tracer-provider).
2. LangSmith API URL(`LANGSMITH_ENDPOINT`)에 `/otel`을 붙인 값을 기본 엔드포인트로 사용해 OTel 내보내기를 설정합니다. 배포 유형별 URL은 [OTLP 엔드포인트 찾기](trace-with-opentelemetry.md#find-your-otlp-endpoint)를 참고하세요.

    다음 요청 헤더를 설정합니다.

    - `x-api-key`: LangSmith API 키.
    - `Langsmith-Agent-Id`: 등록된 에이전트 식별자.
    - `Langsmith-Agent-Environment`: `local` 같은 환경.
    - `X-Tenant-Id`: (선택 사항) 트레이스를 보낼 LangSmith 워크스페이스의 ID. 이 헤더가 없으면 API 키가 속한 워크스페이스로 트레이스가 전송됩니다. 조직 범위 서비스 키에는 필수입니다.

    예를 들어 표준 OTel 환경 변수를 사용하면 다음과 같습니다.

    ```bash
    export OTEL_EXPORTER_OTLP_ENDPOINT=https://api.smith.langchain.com/otel
    export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your-langsmith-api-key>,Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=local"
    ```

    내보내기 설정에 대한 자세한 내용은 [LangChain이 아닌 에이전트 추적하기](trace-with-opentelemetry.md#trace-a-non-langchain-application)를 참고하세요.

3. (선택 사항) 기본적으로 Anthropic SDK는 메타데이터만 기록합니다. 스팬에 프롬프트와 응답을 포함하려면 콘텐츠 모드를 설정하세요. Anthropic 문서의 [SDK 설정하기](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#configure-the-sdk)를 참고하세요.

### LangSmith SDK 래퍼 사용하기

Python([`wrap_anthropic`](https://reference.langchain.com/python/langsmith/wrappers/_anthropic/wrap_anthropic))과 TypeScript([`wrapAnthropic`](https://reference.langchain.com/javascript/langsmith/wrappers/anthropic/wrapAnthropic))의 Anthropic 래퍼 메서드는 Anthropic 클라이언트를 감싸 트레이스를 자동으로 기록합니다. 래퍼를 사용하면 LangSmith가 도구 호출과 멀티모달 콘텐츠 블록을 포함한 메시지를 읽기 쉬운 형식으로 렌더링합니다. 래퍼는 `@traceable` 데코레이터(Python)나 `traceable` 함수(TypeScript)와 함께 동작하므로, 래퍼로 Anthropic 호출을 추적하고 데코레이터나 함수로 에이전트의 다른 부분을 추적할 수 있습니다.

!!! note

    `wrap_anthropic`이나 `wrapAnthropic`을 사용하더라도 LangSmith에 트레이스를 기록하려면 `LANGSMITH_TRACING` 환경 변수를 `'true'`로 설정하세요. 이렇게 하면 코드를 변경하지 않고 추적을 켜고 끌 수 있습니다.

    `LANGSMITH_API_KEY` 환경 변수도 API 키로 설정하세요. 키를 만들려면 [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요.

    래퍼는 OTLP가 아니라 LangSmith SDK를 통해 트레이스를 보내므로 `LANGSMITH_ENDPOINT`를 `/otel` 없이 LangSmith API URL로 설정하세요.

    `LANGSMITH_ENDPOINT`의 기본값은 `https://api.smith.langchain.com`(GCP US)입니다. [BYOC](https://docs.langchain.com/langsmith/byoc)에서는 데이터 플레인 URL로, [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)에서는 인스턴스 URL로, 다른 Cloud 리전에서는 [해당 리전의 API URL](create-account-api-key.md#configure-the-sdk)로 설정하세요.

    LangSmith API 키가 여러 워크스페이스에 연결되어 있다면 `LANGSMITH_WORKSPACE_ID` 환경 변수로 사용할 워크스페이스를 지정하세요.

    `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`를 등록된 에이전트와 환경으로 설정하세요. [에이전트의 추적 설정하기](create-an-agent.md#configure-tracing-for-the-agent)를 참고하세요.

=== "Python"

    ```python
    import anthropic
    from langsmith import traceable
    from langsmith.wrappers import wrap_anthropic

    client = wrap_anthropic(anthropic.Anthropic())

    @traceable(run_type="tool", name="Retrieve Context")
    def my_tool(question: str) -> str:
      return "During this morning's meeting, we solved all world conflict."

    @traceable(name="Chat Pipeline")
    def chat_pipeline(question: str):
      context = my_tool(question)
      messages = [
          { "role": "user", "content": f"Question: {question}\nContext: {context}"}
      ]
      message = client.messages.create(
          model="claude-sonnet-5-5",
          messages=messages,
          max_tokens=1024,
          system="You are a helpful assistant. Please respond to the user's request only based on the given context."
      )
      return message

    chat_pipeline("Can you summarize this morning's meetings?")
    ```

TypeScript `wrapAnthropic` 래퍼로 [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) 세션을 추적하려면 [Claude Managed Agents 추적하기](trace-with-claude-managed-agents.md)를 참고하세요.
