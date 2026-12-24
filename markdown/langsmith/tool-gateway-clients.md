<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-clients | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# MCP 클라이언트를 도구 키트에 연결하기

Claude Code, Cursor, LangSmith Managed Agents 또는 다른 MCP 클라이언트를 Tool Gateway 도구 키트에 연결하고, 큰 키트에는 검색 모드를 사용합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

모든 [도구 키트](tool-gateway-tool-kits.md)는 표준 MCP 엔드포인트입니다. 따라서 어떤 MCP 클라이언트든 그 도구를 호출할 수 있습니다. 클라이언트는 LangSmith API 키를 보내고, [Tool Gateway](tool-gateway.md)는 각 서버에 대해 저장된 자격 증명을 첨부합니다. 이렇게 하면 클라이언트는 서비스 토큰이나 API 키를 직접 보관하지 않습니다.

## 클라이언트 요구 사항

클라이언트는 Streamable HTTP를 지원하고 사용자 지정 요청 헤더를 설정할 수 있어야 합니다. 헤더에는 LangSmith API 키가 담기며, 이 키가 각 호출에 누구의 자격 증명을 사용할지 결정합니다.

- **개인 액세스 토큰**: 호출이 [연결한](tool-gateway-connect-accounts.md) 계정을 사용해 본인으로 실행됩니다. 자신의 코딩 어시스턴트에 사용하세요.
- **서비스 키 또는 에이전트 키**: 호출이 추가 헤더나 키 자체로 선택된 사용자, 에이전트, 프로필로 실행됩니다. [사용자와 에이전트로 동작하기](tool-gateway-identity.md)를 참고하세요.

조직 범위 API 키를 사용한다면 `X-Tenant-Id` 헤더에 워크스페이스 ID도 보내세요.

## 키트의 MCP URL 찾기

키트의 MCP URL은 `<langsmith-api-url>/v1/managed-tools/kits/<kit-id>/mcp` 형식입니다. 예를 들어 US LangSmith Cloud에서는 `https://api.smith.langchain.com/v1/managed-tools/kits/<kit-id>/mcp`입니다.

복사하려면 **Tools** > **Tool kits**로 이동해 키트를 여세요. 키트의 패널에는 다음이 표시됩니다.

- 해당 리전의 API URL이 채워진 **MCP URL**.
- 각 스니펫에 키트의 URL이 이미 들어 있는 **Claude Code**, **LangSmith Managed Agents**, **Cursor**용 설정.
- URL과 모든 스니펫을 [검색 모드](#use-search-mode-for-large-kits)로 바꾸는 **Search mode** 스위치.

클라이언트에 자신이 사용할 수 있는 모든 도구를 제공하려면 선별한 키트 대신 [me 키트](tool-gateway-tool-kits.md#use-the-me-kit)를 사용하세요. 경로는 `/v1/managed-tools/kits/me/mcp`이며, 다음 단계 어디에서나 키트 URL을 대신합니다.

## 클라이언트에 키트 추가하기

모든 클라이언트에는 키트의 MCP URL과 LangSmith API 키라는 같은 두 값이 필요합니다. 입력하는 위치만 다릅니다. 아래에서 클라이언트를 선택하거나 [그 밖의 MCP 클라이언트](#other-mcp-clients)의 방식을 따르세요.

### Claude Code

키트의 URL과 `X-Api-Key` 헤더의 API 키를 지정해 프로젝트에서 `claude mcp add`를 실행하세요. 이 페이지의 명령은 [빠른 시작](tool-gateway-quickstart.md#before-you-begin)의 환경 변수를 사용합니다.

```bash
claude mcp add --transport http support-agent \
  "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>/mcp" \
  --header "X-Api-Key: $LANGSMITH_API_KEY"
```

`claude mcp list`를 실행해 서버가 연결된 것으로 표시되는지 확인하세요. Claude Code에 MCP 서버를 추가하는 자세한 방법은 [Claude Code MCP 문서](https://code.claude.com/docs/en/mcp)를 참고하세요.

Claude Code는 아직 연결하지 않은 서버의 도구를 포함해 키트의 모든 도구를 나열합니다. 그런 도구를 처음 호출하면 Claude Code가 서버를 연결하는 링크를 보여 줍니다.

### Cursor

`mcp.json` 파일에 키트를 추가하고 `<langsmith-api-key>`를 API 키로 바꾸세요.

```json
{
  "mcpServers": {
    "support-agent": {
      "url": "https://api.smith.langchain.com/v1/managed-tools/kits/<kit-id>/mcp",
      "headers": {
        "X-Api-Key": "<langsmith-api-key>"
      }
    }
  }
}
```

`mcp.json`을 저장한 다음 Cursor에서 **Settings** > **MCPs**를 열고 **Reload**를 클릭해 Cursor가 키트를 인식하게 하세요.

### LangSmith Managed Agents

[Managed Agents](https://docs.langchain.com/langsmith/managed-agents) 프로젝트는 `"auth": "langsmith"`로 키트를 MCP 서버로 선언합니다. 그러면 에이전트가 호출마다 배포의 LangSmith API 키와 워크스페이스를 보냅니다. Tool Gateway는 에이전트를 실행하는 사람의 자격 증명을 사용하며, 에이전트 소유 스케줄에서는 에이전트의 자격 증명을 사용합니다.

!!! note

    Managed Agents와 함께 Tool Gateway를 사용하려면 Python과 TypeScript 패키지 모두 `managed-deepagents` 버전 0.10.5 이상이 필요합니다.

`tools/mcp.py` 또는 `tools/mcp.ts`에서 `servers` 맵에 키트를 추가하세요.

=== "Python"

    ```python
    from managed_deepagents import define_mcp

    mcp = define_mcp(
        servers={
            "support-agent": {
                "transport": "http",
                "url": "https://api.smith.langchain.com/v1/managed-tools/kits/<kit-id>/mcp",
                "auth": "langsmith",
            },
        },
    )
    ```

프로젝트마다 `mcp`를 한 번 정의하고, 각 키트나 서버를 `servers` 맵의 항목으로 추가하세요. Studio에서 에이전트를 로컬로 실행하려면 환경에서 `LANGSMITH_WORKSPACE_ID`를 워크스페이스 ID로, `LANGSMITH_API_KEY`를 개인 액세스 토큰으로 설정하세요.

`"auth": "langsmith"`는 `connection`이나, 누구의 자격 증명을 사용할지 선택하는 헤더와 함께 사용할 수 없습니다. 대신 모든 실행에서 [프로필](tool-gateway-connect-accounts.md#connect-an-account-for-a-profile)을 사용하려면 `"auth": {"type": "langsmith", "profile": "<profile-id>"}`를 설정하세요. 다른 MCP 서버 옵션은 [MCP 커넥터](managed-agents-mcp-connectors.md)를 참고하세요.

### 그 밖의 MCP 클라이언트

[요구 사항](#client-requirements)을 충족하는 클라이언트는 모두 같은 방식으로 작동합니다. 키트의 URL과 `X-Api-Key` 헤더를 지정하세요. 예를 들어 LangChain 에이전트와 `langchain-mcp-adapters`를 사용하는 경우는 다음과 같습니다.

=== "Python"

    ```python
    import asyncio

    from langchain.agents import create_agent
    from langchain_mcp_adapters.client import MultiServerMCPClient

    client = MultiServerMCPClient(
        {
            "support-agent": {
                "transport": "streamable_http",
                "url": "https://api.smith.langchain.com/v1/managed-tools/kits/<kit-id>/mcp",
                "headers": {
                    "X-Api-Key": "<langsmith-api-key>",
                    "X-Tenant-Id": "<workspace-id>",
                },
            }
        }
    )

    async def main():
        tools = await client.get_tools()
        agent = create_agent("anthropic:claude-sonnet-5-5", tools=tools)
        result = await agent.ainvoke({"messages": [{"role": "user", "content": "List my open issues."}]})
        print(result["messages"][-1].content)

    asyncio.run(main())
    ```

각 도구 호출을 에이전트의 트레이스 아래에 중첩하려면 [에이전트 실행 아래에 도구 호출 중첩하기](tool-gateway-traces.md#nest-tool-calls-under-your-agent-run)를 참고하세요. 클라이언트 없이 MCP 요청을 보내려면 [도구 호출하기](tool-gateway-call-tools.md)를 참고하세요.

## 큰 키트에 검색 모드 사용하기

많은 클라이언트는 서버가 나열하는 모든 도구를 모델의 프롬프트에 넣습니다. 도구가 많은 키트는 프롬프트를 도구 정의로 가득 채우고 도구 선택의 정확도를 떨어뜨릴 수 있습니다. 검색 모드에서는 키트가 대신 세 개의 도구를 나열하고, 모델이 이를 사용해 필요한 도구를 찾아 호출합니다.

검색 모드는 키트 설정이 아닙니다. 클라이언트가 `?mode=search`를 추가한 키트 URL로 연결할 때 사용됩니다. 키트 패널의 **Search mode** 스위치는 패널에 표시되는 URL과 스니펫에 이를 추가할 뿐입니다.

```text
https://api.smith.langchain.com/v1/managed-tools/kits/<kit-id>/mcp?mode=search
```

셸은 `?`를 와일드카드로 읽으므로 셸 명령에서는 URL을 따옴표로 묶으세요.

```bash
claude mcp add --transport http support-agent \
  "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>/mcp?mode=search" \
  --header "X-Api-Key: $LANGSMITH_API_KEY"
```

검색 모드는 저장된 키트와 me 키트에서 작동합니다. 단일 서버의 엔드포인트에서는 사용할 수 없습니다.

키트는 다음 도구를 나열합니다.

| 도구 | 인수 | 반환값 |
|------|-----------|---------|
| `search_tools` | `query`(필수), `limit`(기본값 10, 최대 50), `full_results`(기본값 `false`) | 가장 잘 일치하는 항목. 각각 이름, 서버, 설명, 호출자가 해당 서버를 연결했는지 여부를 포함합니다. `full_results`를 `true`로 설정하면 각 항목에 입력 스키마도 포함됩니다. |
| `get_tool` | `search_tools`에서 얻은 `name` | 입력 스키마를 포함한 도구 하나의 전체 정의. 호출자가 도구의 서버를 연결하지 않았으면 대신 연결하도록 요청합니다. |
| `call_tool` | `name`과, 도구의 입력 스키마에 맞는 `arguments` | 직접 호출이 반환하는 것과 같은 도구의 결과. |

모델은 보통 `search_tools`, `get_tool`, `call_tool` 순서로 호출합니다. `get_tool`을 건너뛰려면 모델이 `full_results`를 `true`로 설정해 `search_tools`를 호출하면 됩니다. Claude Code 같은 클라이언트는 추가 설정 없이 세 도구를 사용합니다.

검색 모드는 키트가 나열하는 내용만 바꿉니다.

- **연결하지 않은 서버**: 해당 도구도 `connected`가 `false`로 설정된 채 검색 결과에 나타나며, 이름만으로 일치 여부를 판단합니다. 이를 호출하면 직접 호출과 마찬가지로 연결하도록 요청합니다.
- **직접 호출**: `linear_list_issues`처럼 키트 이름으로 도구를 호출하는 것은 검색 모드에서도 여전히 작동합니다.
- **정책**: [정책](tool-gateway-policies.md)은 직접 호출과 마찬가지로 `call_tool`이 실행하는 도구에 적용됩니다.

## 함께 보기

- [도구 키트 만들기](tool-gateway-tool-kits.md)
- [계정 연결하기](tool-gateway-connect-accounts.md)
- [사용자와 에이전트로 동작하기](tool-gateway-identity.md)
- [도구 호출하기](tool-gateway-call-tools.md)
- [LangSmith Managed Agents의 MCP 커넥터](managed-agents-mcp-connectors.md)
