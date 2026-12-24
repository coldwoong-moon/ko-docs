<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-tools | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 사용자 지정 도구 추가하기

Managed Agents 프로젝트에서 직접 작성한 도구를 정의합니다.

사용자 지정 도구는 실시간 데이터 가져오기, 데이터베이스 쿼리, 코드 실행, 조치 수행을 위해 에이전트가 호출할 수 있는 애플리케이션 코드입니다. [지침](managed-agents-instructions.md)이나 [스킬](managed-agents-skills.md)과 달리 LangSmith Managed Agents는 사용자 지정 도구를 자동으로 찾지 않습니다.

원격 MCP 서버에서 도구를 로드하려면 [MCP 서버에 연결하기](managed-agents-mcp-connectors.md)를 참고하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

직접 작성한 도구를 `tools/` 아래에 넣고, 에이전트 엔트리에 임포트한 다음, 에이전트 정의에 전달합니다.

```text
my-agent/
  agent.py
  tools/
    customer.py
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

에이전트 엔트리에 임포트하지 않고 원격 MCP 서버의 도구를 로드하려면 대신 [MCP 커넥터](managed-agents-mcp-connectors.md)를 사용하세요.

MCP 커넥터도 `tools/` 아래에 선언하므로 `tools/mcp.py` 파일 이름은 그 선언을 위해 예약되어 있습니다.

## 도구 추가하기

비즈니스 로직, 비공개 API, 데이터베이스 접근, 그 밖에 에이전트 프로젝트에 속하는 코드에 직접 작성한 도구를 사용하세요.

1. **도구 모듈 정의하기**

    ```python title="tools/customer.py"
    from langchain.tools import tool

    @tool(parse_docstring=True)
    def lookup_customer(customer_id: str) -> str:
        """Look up a customer record by ID.

        Args:
            customer_id: Customer ID from the CRM.
        """
        return f"Customer {customer_id} is on the enterprise plan."
    ```

    충돌을 피하려면 명확하고 고유한 도구 이름을 사용하세요. LangChain 도구 정의에 대한 자세한 내용은 [도구](https://docs.langchain.com/oss/python/langchain/tools)를 참고하세요.

2. **에이전트에 도구 연결하기**

    프로젝트 루트의 에이전트 엔트리에 도구를 임포트하고 `tools` 리스트로 전달합니다.

    ```python title="agent.py"
    from managed_deepagents import define_deep_agent

    from tools.customer import lookup_customer

    agent = define_deep_agent(
        name="support-agent",
        model="openai:gpt-6.1-sol",
        tools=[lookup_customer],
    )
    ```

    임포트는 일반적인 로컬 Python 프로젝트에서와 같은 방식으로 동작해야 합니다.

3. **휴먼 인 더 루프 추가하기(선택)**

    민감한 도구 호출 전에 에이전트를 일시 중지해 사람이 승인하거나, 편집하거나, 거부할 수 있게 합니다.

    에이전트 정의에 `interrupt_on`을 설정하고, 필요하면 `permissions`를 설정해 도구와 파일 시스템 접근을 통제합니다.

    ```python title="agent.py"
    from managed_deepagents import define_deep_agent

    from tools.customer import lookup_customer

    agent = define_deep_agent(
        name="support-agent",
        model="openai:gpt-6.1-sol",
        tools=[lookup_customer],
        interrupt_on={"lookup_customer": True},
    )
    ```

    `interrupt_on` 필드는 LangChain의 [휴먼 인 더 루프 미들웨어](https://docs.langchain.com/oss/python/langchain/guardrails#human-in-the-loop)와 같은 인터럽트 동작을 적용합니다.

    결정 유형(승인, 편집, 거부), 조건부 인터럽트, 권한 규칙은 Deep Agents의 [휴먼 인 더 루프](https://docs.langchain.com/oss/python/deepagents/human-in-the-loop) 및 [권한](https://docs.langchain.com/oss/python/deepagents/permissions) 가이드를 참고하세요.

    일시 중지된 실행을 재개하려면 [인터럽트에 응답하기](#respond-to-an-interrupt)를 참고하세요.

    대신 자체 도구가 Slack에 게시하는 양식에서 일시 중지하려면 [에이전트 소유 인터럽트](managed-agents-agent-owned-interrupts.md)를 참고하세요.

    Slack 승인 흐름과 함께 도구를 사용하는 전체 프로젝트는 [Persistent Agent 템플릿](https://github.com/langchain-samples/Persistent-Agent)을 참고하세요.

## 시크릿과 컨텍스트 사용하기

도구는 리전이나 엔드포인트 URL 같은 고정된 구성을 환경 변수에서 읽습니다. `mda dev`에서 쓸 로컬 값은 `.env`에 넣으세요. `mda deploy`는 예약되지 않은 `.env` 값을 호스팅된 배포 시크릿으로 전달합니다.

자격 증명은 대신 [연결](managed-agents-connections.md)에 두어야 합니다. 연결은 값을 프로젝트가 아니라 LangSmith 워크스페이스에 보관합니다. 또한 호출자마다 다른 자격 증명을 확인할 수 있습니다. [인증이 필요한 도구 사용하기](#use-tools-that-require-authentication)를 참고하세요.

요청 메타데이터나 기능 플래그 같은 실행별 값은 [런타임 컨텍스트 접근하기](#access-runtime-context)를 참고하세요.

## 배포

`mda dev`와 `mda deploy`는 `tools/` 아래의 모듈을 포함한 프로젝트 파일을 컴파일된 빌드로 복사합니다. 도구는 Context Hub로 동기화되지 않고 에이전트 코드와 함께 배포됩니다.

## 도구를 사용하는 경우

| 개념 | 종류 | 에이전트에 전달되는 방식 |
| --- | --- | --- |
| **도구** | 애플리케이션 코드 | 에이전트 정의에서 임포트해 전달 |
| **[MCP 커넥터](managed-agents-mcp-connectors.md)** | 관리형 구성 | `tools/` 아래의 MCP 모듈에 선언하며 에이전트 엔트리에 임포트하지 않음 |
| **[스킬](managed-agents-skills.md)** | 관리형 컨텍스트 | 관련이 있을 때 에이전트가 로드하는 절차 |
| **[지침](managed-agents-instructions.md)** | 관리형 컨텍스트 | 항상 적용되는 시스템 프롬프트 |

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

## 인터럽트에 응답하기

실행이 인터럽트를 만나면 일시 중지하고 사람의 응답을 기다린 뒤 계속합니다.

- **로컬 개발 중**에는 `mda dev`가 LangSmith Studio에서 에이전트를 실행합니다. Studio가 인터럽트를 보여 주므로 대기 중인 도구 호출을 살펴보고 실행을 재개할 수 있습니다.
- **배포된 에이전트에서**는 `Command(resume=...)` 페이로드로 Agent Server API를 통해 일시 중지된 실행을 재개합니다. [서버 API를 사용한 휴먼 인 더 루프](add-human-in-the-loop.md)를 참고하세요.

휴먼 인 더 루프로 일시 중지하고 재개하려면 지속되는 스레드 상태가 필요합니다. 체크포인터는 관리형 런타임이 소유하므로 추가 설정이 필요하지 않습니다.

## 인증이 필요한 도구 사용하기

도구에 API 키나 OAuth 토큰이 필요하면 런타임에 [연결](managed-agents-connections.md)로 가져오세요. `connections.get(...)`은 연결 슬러그와 자격 증명 소유자를 받아 자격 증명을 문자열로 반환합니다.

두 번째 인수는 소유자를 선택합니다. 팀 검색 키처럼 배포 전체가 공유하는 자격 증명 하나에는 `{"type": "agent"}`를 전달합니다. 에이전트가 호출한 사람으로서 동작하도록 그 사람의 자격 증명을 쓰려면 `{"type": "user"}`를 전달합니다. 자세한 내용은 [자격 증명 소유자 선택하기](managed-agents-connections.md#choose-a-credential-owner)를 참고하세요.

다음 도구는 호출자 자신의 GitHub 자격 증명을 가져옵니다.

```python title="tools/get_github_user.py"
import httpx
from langchain.tools import tool
from managed_deepagents import connections

@tool
async def get_github_user() -> str:
    """Get the authenticated caller's GitHub login."""
    # Replace `frontend-github` with the name of your connection.
    access_token = await connections.get("frontend-github", {"type": "user"})
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            "https://api.github.com/user",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        response.raise_for_status()
        return response.json()["login"]
```

사용자 소유 연결에는 각 호출자의 권한 부여가 필요합니다. 서비스를 인가하지 않은 사람의 첫 실행은 [`credential_authorization_required` 인터럽트](managed-agents-connections.md#handle-the-authorization-interrupt)에서 일시 중지됩니다. Slack과 LangSmith Studio는 호출자를 위해 이 인터럽트를 완료합니다.

연결 자체는 `mda connections create`로 만듭니다. 생성 모드, 로컬 개발, 인가 인터럽트는 [연결 관리하기](managed-agents-connections.md)를 참고하세요.

## 런타임 컨텍스트 접근하기

요청 메타데이터나 기능 플래그 같은 실행별 값에는 도구에 대한 일반적인 LangChain 런타임 컨텍스트 패턴을 사용하세요. [도구 안에서 컨텍스트에 접근하는 방법](https://docs.langchain.com/oss/python/langchain/tools#access-context)을 참고하세요.

LangSmith Managed Agents가 추가하는 호출자, 채널, 샌드박스 필드는 [런타임](managed-agents-runtime.md)을 참고하세요.

도구에서 스레드의 샌드박스에 있는 파일을 읽거나 쓰려면 `runtime.backend`를 사용합니다. [코드에서 샌드박스 파일 읽고 쓰기](managed-agents-sandboxes.md#read-and-write-sandbox-files-from-code)를 참고하세요.
