<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-quickstart | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway 빠른 시작

Tool Gateway에 MCP 서버 두 개를 추가하고, 계정을 연결하고, 도구 키트를 만들고, MCP 클라이언트에서 그 도구를 호출합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

[Tool Gateway](tool-gateway.md)는 원하는 수의 MCP 서버의 도구를 하나의 MCP URL에서 제공합니다. LangSmith가 대신 저장한 자격 증명으로 각 도구를 호출합니다. 이 빠른 시작에서는 MCP 서버 두 개를 추가하고 계정을 연결합니다. 그런 다음 그 도구 중 일부를 도구 키트에 넣고 MCP 클라이언트에서 호출합니다.

## 시작하기 전에

다음이 필요합니다.

- **모든 [요금제](https://www.langchain.com/pricing)의 LangSmith 계정.**
- **Workspace Admin [역할](rbac.md#workspace-roles).** 이 빠른 시작은 워크스페이스 전체를 위한 서버와 도구 키트를 추가하므로 Workspace Admin이 필요합니다. Workspace Editor는 개인 서버와 키트만 추가할 수 있습니다. 여기에 해당한다면 아래 안내에서 개인용 옵션을 따르세요.
- **[개인 액세스 토큰](create-account-api-key.md).** 서버와 도구 키트를 만들려면 사용자 자격 증명이 필요합니다. 이 단계에서는 서비스 키가 작동하지 않습니다.
- **워크스페이스 ID**. 모든 API 요청이 `X-Tenant-Id` 헤더로 이를 보냅니다.
- **원격 MCP 서버를 제공하는 두 서비스의 계정.** 이 빠른 시작은 Linear와 Notion을 사용합니다. 다른 서비스를 사용하려면 해당 서비스의 MCP URL과 도구 이름으로 바꾸세요. Linear 예제를 따른다면 키트에 이슈를 만들 수 있는 도구가 포함되므로 테스트용 Linear 워크스페이스를 사용하세요.
- **Streamable HTTP를 지원하고 사용자 지정 헤더를 설정할 수 있는 MCP 클라이언트**. 이 헤더에 LangSmith API 키가 담깁니다. 이 빠른 시작은 [Claude Code](https://code.claude.com/docs/en/overview)를 사용합니다. 클라이언트 없이 도구를 호출하려면 대신 `curl`로 HTTP 요청을 보낼 수 있습니다.
- API 단계를 따른다면 **[jq](https://jqlang.org/)**. 명령이 각 응답에서 ID를 저장하는 데 사용합니다.

!!! tip

    Linear나 Notion 계정이 없다면 대신 공개 [LangChain 문서 MCP 서버](https://docs.langchain.com/use-these-docs)를 사용하세요. URL `https://docs.langchain.com/mcp`를 사용해 **Public** 서버(`"connection": {"type": "none"}`)로 추가하세요. 로그인이 필요하지 않으므로 이 서버에 대해서는 2단계를 건너뛰고, `search_docs_by_lang_chain` 도구를 키트에 추가하세요.

이 페이지의 명령을 그대로 붙여 넣을 수 있도록 다음 환경 변수를 설정하세요. 조직이 GCP US 리전에 있지 않다면 `LANGSMITH_ENDPOINT`를 [기본 URL](tool-gateway-api-ref.md#base-url)에 나온 해당 리전의 URL로 설정하세요.

```bash
export LANGSMITH_API_KEY="<your-personal-access-token>"
export LANGSMITH_WORKSPACE_ID="<your-workspace-id>"
export LANGSMITH_ENDPOINT="https://api.smith.langchain.com"
```

키와 워크스페이스 ID가 작동하는지 확인하려면 MCP 서버 목록을 요청하고 HTTP 상태 코드만 출력하세요.

```bash
curl -sS -o /dev/null -w "%{http_code}\n" \
  "$LANGSMITH_ENDPOINT/v1/managed-tools/servers" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
```

설정이 작동하면 명령이 `200`을 출력합니다.

## 1단계. MCP 서버 추가하기

필요한 자격 증명의 종류와 함께 각 MCP 서버를 워크스페이스 전체에 한 번 등록하세요. 예제 서버인 Linear와 Notion은 모두 OAuth를 사용합니다.

=== "UI"

    1. [LangSmith](https://smith.langchain.com)에서 **Tools** > **MCP servers**로 이동합니다.
    1. **You**와 **Workspace** 옵션이 선택되어 있는지 확인합니다.
    1. **Add MCP server**를 클릭합니다.
    1. 이름으로 `Linear`를, URL로 `https://mcp.linear.app/mcp`를 입력합니다.
    1. **OAuth**를 선택하고 **Add server**를 클릭합니다.
    1. URL `https://mcp.notion.com/mcp`를 사용해 Notion에도 반복합니다.

    두 서버 모두 Status 열에 **Connect** 버튼과 함께 나타납니다.

=== "API"

    Linear와 Notion을 OAuth로 로그인하는 워크스페이스 서버로 등록하세요. 각 명령은 다음 단계를 위해 새 서버의 ID를 환경 변수에 저장합니다.

    ```bash
    export LINEAR_SERVER_ID=$(curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/servers" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"name": "Linear", "upstream_url": "https://mcp.linear.app/mcp", "scope": "workspace", "connection": {"type": "oauth"}}' \
      | jq -r '.id')

    export NOTION_SERVER_ID=$(curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/servers" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"name": "Notion", "upstream_url": "https://mcp.notion.com/mcp", "scope": "workspace", "connection": {"type": "oauth"}}' \
      | jq -r '.id')

    echo "$LINEAR_SERVER_ID $NOTION_SERVER_ID"
    ```

    마지막 줄은 두 ID를 모두 출력합니다. 둘 중 하나가 `null`을 출력하면 오류를 확인하기 위해 `| jq` 줄 없이 해당 `curl` 명령을 실행하세요.

!!! tip

    서버 이름과 URL은 워크스페이스에서 고유해야 합니다. 누군가 이미 Linear나 Notion을 워크스페이스 서버로 추가했다면 다시 추가할 수 없습니다. 혼자서 빠른 시작을 진행하려면 대신 두 서버를 개인 서버로 추가하세요. UI에서 **Workspace** 대신 **Personal**을 선택하거나 API에서 `"scope": "personal"`을 보내세요.

## 2단계. 계정 연결하기

각 서비스에 한 번 로그인하세요. Tool Gateway는 토큰을 저장하고, 이후 본인으로 동작하는 모든 호출에 첨부합니다. 자신의 API 키를 사용하는 MCP 클라이언트의 호출은 본인으로 동작합니다.

=== "UI"

    1. **Tools** > **MCP servers**에서 Linear 행의 **Connect**를 클릭합니다.
    1. 열리는 브라우저 탭에서 Linear 접근을 승인합니다. LangSmith 페이지에서 인증이 성공했음을 확인해 줍니다.
    1. Notion에도 반복합니다.

    이제 두 서버 모두 **Connected** 상태로 표시됩니다.

=== "API"

    Linear 연결을 시작하고 로그인 링크를 출력하세요.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/me/connections/$LINEAR_SERVER_ID" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      | jq -r '.verification_url'
    ```

    링크를 열고 접근을 승인하세요. 그런 다음 인증이 성공했음을 확인하는 LangSmith 페이지가 나타날 때까지 기다리세요. `$NOTION_SERVER_ID`로 반복하세요. 명령이 아무것도 출력하지 않으면 이미 연결된 것입니다.

## 3단계. 도구 키트 만들기

도구 키트는 원하는 수의 서버에서 골라 모은 도구 집합으로, Tool Gateway가 하나의 MCP URL에서 에이전트에 제공합니다.

=== "UI"

    1. **Tools** > **Tool kits**로 이동합니다.
    1. **Workspace** 옵션을 선택한 상태에서 **Create tool kit**을 클릭합니다.
    1. 이름으로 `Quickstart kit`을 입력하고, 사용할 수 있는 사람을 **Workspace**로 설정합니다. 1단계에서 개인 서버를 추가했다면 대신 **Personal**을 선택합니다.
    1. 도구 선택기에서 서버로 필터링해 Linear의 `list_issues`와 `save_issue`, Notion의 `notion-search`를 선택합니다.
    1. **Review tool selection**을 클릭한 다음 **Create tool kit**을 클릭합니다.
    1. 만든 도구 키트를 열어 살펴봅니다.

    키트의 패널에는 에이전트에 보이는 대로 도구가 나열되고 키트의 MCP URL이 표시됩니다. 키트 ID는 그 URL에서 `/kits/`와 `/mcp` 사이에 있는 UUID입니다. 다음 단계를 위해 저장하세요.

    ```bash
    export KIT_ID="<kit-id>"
    ```

=== "API"

    키트를 만들고 ID를 저장하세요.

    ```bash
    export KIT_ID=$(curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d "{
        \"name\": \"Quickstart kit\",
        \"scope\": \"workspace\",
        \"tools\": [
          {\"server_id\": \"$LINEAR_SERVER_ID\", \"tool_name\": \"list_issues\"},
          {\"server_id\": \"$LINEAR_SERVER_ID\", \"tool_name\": \"save_issue\"},
          {\"server_id\": \"$NOTION_SERVER_ID\", \"tool_name\": \"notion-search\"}
        ]
      }" \
      | jq -r '.id')

    echo "$KIT_ID"
    ```

    1단계에서 개인 서버를 추가했다면 `"scope"`를 `"personal"`로 바꾸세요. 명령이 `null`을 출력하면 오류를 확인하기 위해 `| jq` 줄 없이 실행하세요.

워크스페이스의 모든 사용자가 워크스페이스 키트를 보고 사용할 수 있습니다. [사용자 지정 역할](rbac.md)을 가진 사용자에게는 MCP 서버를 보고 호출할 권한도 필요합니다. 워크스페이스 키트 이름은 워크스페이스에서 고유해야 합니다. `Quickstart kit`이 이미 사용 중이면 다른 이름을 선택하세요.

!!! tip

    에이전트에는 각 도구가 서버 이름을 접두사로 하여 보입니다. 예를 들면 `linear_list_issues`, `linear_save_issue`, `notion_notion-search`입니다. 도구 이름과 다른 키트 설정은 [도구 키트 만들기](tool-gateway-tool-kits.md)를 참고하세요.

## 4단계. MCP 클라이언트에서 도구 호출하기

도구 키트는 표준 Streamable HTTP MCP 엔드포인트입니다. 에이전트나 코딩 어시스턴트는 MCP 클라이언트로서 여기에 연결합니다. 클라이언트는 LangSmith API 키를 보내고, Tool Gateway는 저장된 Linear 및 Notion 토큰을 각 호출에 첨부합니다.

=== "Claude Code"

    `X-Api-Key` 헤더에 API 키를 담아 키트를 Claude Code에 추가하세요.

    ```bash
    claude mcp add --transport http quickstart-kit \
      "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/$KIT_ID/mcp" \
      --header "X-Api-Key: $LANGSMITH_API_KEY" \
      --header "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

    `claude mcp list`를 실행해 `quickstart-kit`이 연결된 것으로 표시되는지 확인하세요. 그런 다음 Claude Code를 시작해 Notion에서 주제를 검색하거나 Linear 이슈를 나열해 달라고 요청하세요. 각 호출은 자신의 계정으로 서비스에서 실행됩니다.

    **Tools** > **Tool kits**의 키트 패널에는 키트의 URL이 채워진 이 명령이 표시됩니다. Cursor와 LangSmith Managed Agents의 설정도 표시됩니다. 다른 클라이언트는 [MCP 클라이언트 연결하기](tool-gateway-clients.md)를 참고하세요.

=== "HTTP"

    키트의 MCP 엔드포인트로 JSON-RPC 요청을 보내세요. 이 예제처럼 프로토콜 `2026-07-28`에서는 `Mcp-Method` 헤더를 보내고, `tools/call`의 경우 도구 이름을 담은 `Mcp-Name`도 보내세요. `params._meta`에는 `io.modelcontextprotocol/protocolVersion`과 `io.modelcontextprotocol/clientCapabilities`도 넣으세요. 이 중 하나라도 빠진 요청은 `400`을 반환합니다. `2025-06-18`의 요청에서는 이 모두를 생략합니다. [도구 호출하기](tool-gateway-call-tools.md#send-an-mcp-request)를 참고하세요.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/$KIT_ID/mcp" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json, text/event-stream" \
      -H "MCP-Protocol-Version: 2026-07-28" \
      -H "Mcp-Method: tools/call" \
      -H "Mcp-Name: notion_notion-search" \
      -d '{
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {
          "name": "notion_notion-search",
          "arguments": {"query": "onboarding"},
          "_meta": {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientCapabilities": {}
          }
        }
      }'
    ```

    응답의 `result.content`에는 Notion의 검색 결과가 변경 없이 그대로 담깁니다. 원시 요청에 대한 자세한 내용은 [도구 호출하기](tool-gateway-call-tools.md)를 참고하세요.

## 다음 단계

이제 두 서비스의 도구를 제공하는 하나의 MCP URL이 생겼습니다. 각 도구는 자신의 계정으로 호출되며 클라이언트에는 인증 코드가 전혀 없습니다.

테스트를 마치면 이후 테스트하는 사람에게 오류가 발생하지 않도록 추가한 키트와 서버를 삭제하세요.

!!! warning

    서버를 삭제하면 그 서버에 연결된 모든 계정이 삭제됩니다. 워크스페이스 서버를 추가했다면 워크스페이스의 모든 사람에게서 사라집니다. 다른 사람이 사용하지 않는 경우에만 삭제하세요.

=== "UI"

    1. Claude Code에 키트를 추가했다면 `claude mcp remove quickstart-kit`으로 제거합니다.
    1. **Tools** > **Tool kits**로 이동해 `Quickstart kit`을 엽니다. **Delete**를 클릭한 다음 확인합니다.
    1. **Tools** > **MCP servers**로 이동합니다. Linear 행의 작업 메뉴를 열어 서버를 삭제합니다(테스트용이었던 경우).
    1. Notion에도 반복합니다.

=== "API"

    Claude Code에 키트를 추가했다면 제거하세요.

    ```bash
    claude mcp remove quickstart-kit
    ```

    키트를 삭제한 다음 두 서버를 삭제하세요(테스트용이었던 경우).

    ```bash
    curl -sS -X DELETE "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/$KIT_ID" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"

    for SERVER_ID in "$LINEAR_SERVER_ID" "$NOTION_SERVER_ID"; do
      curl -sS -X DELETE "$LANGSMITH_ENDPOINT/v1/managed-tools/servers/$SERVER_ID" \
        -H "X-Api-Key: $LANGSMITH_API_KEY" \
        -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    done
    ```

    각 요청은 성공하면 빈 본문과 함께 `204`를 반환합니다.

이 설정을 바탕으로 다음을 진행해 보세요.

1. [서버를 더 추가](tool-gateway-servers.md)하거나 내장 서버를 켭니다.
1. 필요한 도구만 담은 [키트를 각 에이전트에 제공](tool-gateway-tool-kits.md)합니다.
1. [모든 사용자나 에이전트가 자신의 계정을 연결](tool-gateway-connect-accounts.md)하게 하고 [호출마다 누구의 자격 증명을 사용할지 선택](tool-gateway-identity.md)합니다.
1. [정책을 설정](tool-gateway-policies.md)하고 [트레이스를 기록](tool-gateway-traces.md)해 모든 도구 호출을 제어하고 검토합니다.
