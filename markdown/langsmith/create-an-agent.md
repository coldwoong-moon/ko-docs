<!-- 원문: https://docs.langchain.com/langsmith/create-an-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 만들기

추적하기 전에 에이전트를 등록하고, 식별자를 정하고, UI, Python SDK, REST API로 환경을 설정합니다.

LangSmith에서 [에이전트](agent-registry.md#agent)를 만들면 식별자와 트레이스를 위한 [환경](agent-environments.md)이 생깁니다. 한 번 만든 다음 식별자와 환경을 사용해 코드에서 트레이스를 보냅니다.

에이전트가 LangSmith 외부에서 실행된다면 먼저 UI, SDK, API를 사용해 LangSmith에 레코드를 만드세요. 이 레코드가 트레이스를 정리합니다. 코드는 여전히 호스팅하는 곳에서 실행됩니다. LangChain의 `create_agent` 같은 프레임워크 함수는 코드에서 실행되는 에이전트를 만듭니다. LangSmith 레코드를 만들지는 않습니다.

## 네 가지 경로 비교하기

에이전트는 네 가지 방법으로 만들 수 있으며, 식별자를 설정하는 방식과 에이전트가 처음에 갖는 환경이 서로 다릅니다.

| 방법 | 하는 일 | 식별자 | 만들 때의 환경 |
| --- | --- | --- | --- |
| [Studio의 LangSmith Managed Agents](https://docs.langchain.com/langsmith/build-an-agent) | 에이전트를 설명하면 [Engine](https://docs.langchain.com/langsmith/ask-engine)이 LangSmith 안에서 만듭니다 | 자동 생성 | 프로덕션만 |
| [UI](#name-an-agent-traced-from-outside-langsmith) | LangSmith에 이름과 ID를 입력해 에이전트 레코드를 만듭니다 | 직접 설정 | 네 가지 모두 |
| [SDK 또는 API](#create-an-agent-programmatically) | SDK 호출이나 API 요청으로 에이전트 레코드를 만듭니다 | 직접 설정 | 네 가지 모두 |
| [배포](https://docs.langchain.com/langsmith/deploy-to-agent-environment) | 에이전트 코드를 LangSmith에 배포합니다 | 전달한 에이전트 ID 또는 배포 이름에서 파생 | 네 가지 모두 |

모든 에이전트가 [배포](deploy-overview.md)를 가질 수 있는 것은 아닙니다. 에이전트 코드를 배포하면 처음부터 배포가 있는 에이전트가 만들어집니다. SDK나 API 또는 [**Connect an agent**](#name-an-agent-traced-from-outside-langsmith) 대화 상자로 만든 에이전트는 처음에는 배포가 없지만 나중에 [배포할](https://docs.langchain.com/langsmith/deploy-to-agent-environment) 수 있습니다. Studio에서 만든 에이전트는 Studio 런타임에서 실행되므로 배포를 가질 수 없습니다. 배포된 에이전트의 Agent Server와 환경을 살펴보려면 Overview 머리글에서 **Agent Server**를 선택하세요.

Studio에서 만든 에이전트는 다른 환경으로 트레이스가 처음 전송될 때 그 환경을 얻습니다. 네 가지 환경이 무엇인지는 [에이전트 환경](agent-environments.md#environment-names)을 참고하세요.

LangSmith가 이러한 흐름으로 에이전트를 만들거나 배포하면 등록도 처리합니다. 추적에는 그 에이전트를 재사용하세요. 같은 배포에 대해 별도의 외부 에이전트를 만들지 마세요.

## 식별자 규칙

식별자는 1~63자이며 소문자, 숫자, 하이픈을 사용합니다. 문자로 시작하고 문자나 숫자로 끝나야 하므로 `support-agent`와 `billing-v2`는 유효합니다. 그 밖의 값은 거부됩니다.

이 규칙은 **Agent ID** 필드, SDK와 API 생성 요청, 배포 대상 에이전트 ID 등 값을 제공하는 모든 곳에 적용됩니다. Studio는 대신 식별자를 생성합니다. 에이전트 ID가 없는 배포는 배포 이름에서 식별자를 파생하며, 그 값이 이미 사용 중이면 접미사를 덧붙입니다. 따라서 배포된 에이전트의 식별자는 배포 이름과 같지 않고 비슷할 수 있습니다.

식별자는 에이전트를 만든 뒤에 바꿀 수 없습니다. 표시 이름은 바꿀 수 있습니다. 어떤 값이 무엇인지는 [식별자와 표시 이름](agent-registry.md#identifiers-and-display-names)을 참고하세요.

## 새 에이전트 메뉴에서 시작하기

새 에이전트 메뉴는 세 가지 방법으로 열 수 있습니다.

1. LangSmith 머리글에서 **+ New agent**를 선택합니다. 창이 좁으면 버튼에 더하기 아이콘만 표시됩니다.
1. 선택된 에이전트가 없을 때 **Overview** 페이지에서 **+ Agent**를 선택합니다.
1. 에이전트 전환기에서 검색 상자 옆의 **+**를 선택합니다. 전환기 버튼은 `projects:create` 권한이 있는 사용자에게만 나타납니다.

메뉴에는 두 가지 옵션이 있습니다.

- **Build new agent**: [Studio](https://docs.langchain.com/langsmith/build-an-agent)를 엽니다. 여기에서 에이전트를 설명하면 [Engine](https://docs.langchain.com/langsmith/ask-engine)이 LangSmith 안에서 만듭니다.
- **Connect an existing agent**: LangSmith 외부에서 추적되는 에이전트의 이름을 지정하는 **Connect an agent** 대화 상자를 엽니다. 다음 절을 참고하세요.

## LangSmith 외부에서 추적되는 에이전트의 이름 지정하기

UI에서 외부 에이전트를 만들려면 `projects:create` 권한이 필요합니다. 등록하려면 다음 두 곳 중 하나에서 **Connect an agent** 대화 상자를 엽니다.

- 새 에이전트 메뉴의 **Connect an existing agent**.
- 선택된 에이전트가 없을 때 Tracing의 에이전트 목록 아래에 있는 **Connect an agent**.

대화 상자는 **Agent name**과 별도 필드의 **Agent ID**를 받으며, ID는 URL과 API 호출에 사용되고 나중에 바꿀 수 없다는 안내가 표시됩니다. **Connect agent**를 클릭합니다. LangSmith가 에이전트를 만들고 엽니다. 새 에이전트 메뉴에서 시작하면 에이전트의 추적 페이지가 열립니다. 첫 트레이스를 보내려면 [추적 빠른 시작](observability-quickstart.md)을 참고하세요.

만든 뒤에는 [에이전트와 환경으로 트레이스를 보내도록](log-traces-to-agent.md) 코드를 설정합니다. `project_name`이 필요한 통합에는 [호환성 설정](#use-an-environment-project)을 사용하세요.

## 프로그램으로 에이전트 만들기

에이전트 생성 API는 네 가지 환경을 모두 갖춘 에이전트 레코드를 LangSmith에 만듭니다. 에이전트가 실행될 때마다가 아니라 트레이스를 보내기 전에 한 번 호출하세요.

[`projects:create` 권한](https://docs.langchain.com/langsmith/organization-workspace-operations#projects)이 있는 [개인 액세스 토큰이나 서비스 키](create-account-api-key.md)를 사용하세요. 추적 키는 에이전트 생성 API를 호출할 수 없습니다. 에이전트를 만든 뒤에는 코드에서 추적 키를 사용해 트레이스를 제출할 수 있습니다.

`LANGSMITH_API_KEY`를 설정용 자격 증명으로 설정합니다. `LANGSMITH_WORKSPACE_ID`는 대상 워크스페이스 ID로, `LANGSMITH_ENDPOINT`는 [리전의 API URL](create-account-api-key.md#configure-the-sdk)로 설정합니다.

=== "Python"

    LangSmith v0.14.12 이상을 설치합니다.

    ```bash
    pip install -U "langsmith>=0.14.12"
    ```

    에이전트를 만들고 식별자를 출력합니다.

    ```python
    from langsmith import Client

    client = Client()
    agent = client.agents.create(
        id="support-agent",
        name="Support agent",
        source_type="EXTERNAL",
    )
    print(agent.id)  # Use as LANGSMITH_AGENT_ID
    ```

=== "REST"

    어떤 언어에서든 REST API를 사용해 에이전트를 등록합니다. `source_type: "EXTERNAL"`을 포함하세요.

    ```bash
    curl --fail-with-body --request POST "$LANGSMITH_ENDPOINT/api/v1/agents" \
      --header "x-api-key: $LANGSMITH_API_KEY" \
      --header "x-tenant-id: $LANGSMITH_WORKSPACE_ID" \
      --header "Content-Type: application/json" \
      --data '{"id":"support-agent","name":"Support agent","source_type":"EXTERNAL"}'
    ```

`id`는 변경할 수 없는 에이전트 식별자입니다. `name`은 편집할 수 있는 표시 이름입니다. 생성 응답에는 각 환경의 `tracer_session_name`과 `tracer_session_id`가 있는 `environments`가 포함됩니다.

식별자가 이미 있으면 생성 시 `409`가 반환됩니다. 기존 에이전트가 맞는지 확인한 뒤 재사용하거나 다른 식별자를 선택하세요. 생성은 설정 단계에 두세요. 코드에서 설정이 필요하면 기존 에이전트를 조회하세요.

## 에이전트의 추적 설정하기

에이전트 식별자와 환경을 추적 대상으로 사용합니다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="<your-tracing-api-key>"
export LANGSMITH_AGENT_ID="support-agent"
export LANGSMITH_AGENT_ENVIRONMENT="local"
```

표시 이름이 아니라 생성 시 반환된 식별자를 사용하세요. 코드가 실행되는 환경에서 레거시 대상 변수(`LANGSMITH_PROJECT`, `LANGCHAIN_PROJECT`, `LANGCHAIN_SESSION`)를 제거하세요. SDK 버전과 코드 기반 설정은 [에이전트에 트레이스 기록하기](log-traces-to-agent.md)를 참고하세요.

<a id="use-an-environment-project"></a>

## 프로젝트 이름이 필요한 통합 설정하기

일부 통합은 여전히 `project_name`이나 `LANGSMITH_PROJECT` 설정이 필요합니다. 이러한 통합에는 선택한 에이전트 환경의 `tracer_session_name`을 사용하세요. 이는 LangSmith가 반환하는 호환성 값이며, 따로 만들어야 하는 리소스가 아닙니다.

환경을 읽을 수 있는 자격 증명으로 에이전트를 조회합니다. Python SDK에서는 다음과 같이 합니다.

```python
from langsmith import Client

client = Client()
agent = client.agents.retrieve("support-agent")
production = next(env for env in agent.environments if env.environment == "PRODUCTION")
print(production.tracer_session_name)  # Use as LANGSMITH_PROJECT
```

REST에서는 생성 요청과 같은 인증 헤더로 `GET /api/v1/agents/support-agent`를 호출합니다. `environments`에서 `PRODUCTION`, `STAGING`, `DEVELOPMENT`, `LOCAL` 중 하나를 선택하고 `tracer_session_name`을 읽습니다. 대신 프로젝트 ID를 받는 API는 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

선택한 환경의 `tracer_session_name`을 통합의 대상 설정에 복사합니다.

```bash
export LANGSMITH_PROJECT="<environment-tracer-session-name>"
```

에이전트 ID나 표시 이름에서 파생하지 말고 반환된 값을 사용하세요. 예를 들어 통합에서는 이 설정을 `project_name`, `projectName`, `LANGCHAIN_PROJECT`, `Langsmith-Project`라고 부를 수 있습니다. 코드의 재정의와 복제 대상을 포함해 모든 예제 대상을 대상 워크스페이스에서 선택한 환경의 `tracer_session_name`으로 바꾸세요.

통합이 [에이전트 주소 지정](log-traces-to-agent.md)을 지원한다면 대신 에이전트 ID와 환경을 설정하세요(예: `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`). 이 변수를 레거시 대상 변수와 함께 사용하지 마세요.

## 설정 문제 해결하기

- **생성 시 `403`이 반환됨**: 대상 워크스페이스에서 `projects:create` 권한이 있는 PAT나 서비스 키를 사용하세요. 추적 키는 에이전트 생성 API를 호출할 수 없습니다.
- **추적에서 에이전트가 없다고 보고됨**: 먼저 에이전트를 만든 다음 정확한 식별자와 환경으로 추적을 다시 시도하세요.
- **생성 시 `409`가 반환됨**: 식별자가 이미 사용 중입니다. 보관된 에이전트도 식별자를 유지합니다.
- **트레이스가 잘못된 곳에 나타남**: 워크스페이스, 리전, 환경, 코드의 대상 재정의를 확인하세요. 표시 이름이 아니라 에이전트 식별자를 사용하세요.

## 함께 보기

- [에이전트 레지스트리](agent-registry.md)
- [에이전트 환경](agent-environments.md)
- [Studio 시작하기](https://docs.langchain.com/langsmith/build-an-agent)
- [로컬에서 시작하기](https://docs.langchain.com/langsmith/python/managed-agents-quickstart)
- [에이전트 환경에 배포하기](https://docs.langchain.com/langsmith/deploy-to-agent-environment)
- [에이전트에 트레이스 기록하기](log-traces-to-agent.md)
