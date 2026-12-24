<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-servers | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway에 MCP 서버 추가하기

워크스페이스나 자신을 위해 원격 MCP 서버를 Tool Gateway에 등록하고, 각 서버에 필요한 자격 증명을 선택하고, 내장 서버를 사용합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

MCP 서버는 [Tool Gateway](tool-gateway.md)가 에이전트에 제공하는 도구의 원천입니다. Tool Gateway는 두 종류의 서버를 지원합니다.

- **직접 추가하는 서버**: 필요한 자격 증명의 종류와 함께 등록하는 임의의 원격 MCP 서버입니다.
- **내장 서버**: LangSmith가 자주 쓰는 서비스를 위해 호스팅하는 서버입니다. 모든 워크스페이스에서 사용할 수 있으며 등록할 것이 없습니다. 워크스페이스 관리자는 워크스페이스에서 어떤 내장 서버든 끌 수 있습니다.

서버를 추가하면 어떤 자격 증명이 필요한지 선언할 뿐 자격 증명을 저장하지는 않습니다. API 키를 기대하는 워크스페이스 서버는 예외입니다. API로 이 서버를 추가할 때 관리자는 모든 호출자를 위한 공유 키 하나를 포함할 수 있습니다. 그런 다음 각 사용자, 에이전트, 프로필이 자신의 계정을 연결합니다. [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요.

## 자체 MCP 서버 추가하기

!!! warning

    에이전트가 LangSmith URL을 통해 접근하더라도, LangSmith는 추가한 MCP 서버를 검증하지 않습니다. 서버를 사용하는 에이전트는 그 서버의 서비스에서 데이터를 읽고 작업을 수행할 수 있습니다. 신뢰하는 서버만 추가하고, 위험한 도구 호출을 차단하거나 실행 전에 승인을 요구하는 [정책](tool-gateway-policies.md)을 설정하세요.

서버는 HTTPS를 통한 Streamable HTTP를 사용해야 합니다. 워크스페이스 관리자는 워크스페이스 전체를 위한 서버를 추가할 수 있습니다. 워크스페이스 편집자는 개인 서버만 추가할 수 있습니다.

UI에서는 다음과 같이 합니다.

1. **Tools** > **MCP servers**로 이동해 **Add MCP server**를 클릭합니다.
1. 이름과 서버의 URL을 입력합니다.
1. 다음 섹션의 설명에 따라 서버에 필요한 자격 증명을 선택한 다음 **Add server**를 클릭합니다.

API에서는 `name`, `upstream_url`, `connection`을 담아 `POST /v1/managed-tools/servers`를 보냅니다. 서비스 키로는 서버를 추가할 수 없으므로 개인 액세스 토큰을 사용하세요. 전체 요청은 [빠른 시작의 1단계](tool-gateway-quickstart.md#step-1-add-mcp-servers)를 참고하세요.

### 서버에 필요한 자격 증명 선택하기

각 서버는 호출마다 Tool Gateway에 무엇을 기대하는지 선언합니다. API에서는 `connection` 필드가 이 선언을 담습니다. API 키를 기대하는 워크스페이스 서버를 추가하면서 공유 키를 저장하려면 `credential` 필드도 함께 보내세요. [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요.

- **공개(Public)**: 서버에 로그인이 필요하지 않습니다.

    - UI: **Public**
    - API: `"connection": {"type": "none"}`

- **OAuth**: 각 소유자가 연결할 때 서비스에 로그인합니다.

    - **자동 OAuth**: LangSmith가 서버 자체의 OAuth 설정으로 OAuth를 구성합니다. UI에서는 **OAuth** > **Automatic OAuth**를 선택하세요. API에서는 `"connection": {"type": "oauth"}`를 사용하세요.
    - **수동 OAuth**: 자체 OAuth 앱처럼 기존 [Agent Auth](tool-gateway-connect-accounts.md) 연결을 사용합니다. 관리자만 가능합니다. UI에서는 **OAuth** > **Manual OAuth**를 선택한 다음 연결을 선택하세요. API에서는 `"connection": {"type": "oauth", "agent_auth_connection_slug": "<slug>"}`를 사용하세요.

- **API 키**: 서버가 요청 헤더로 API 키를 기대합니다. 헤더 이름을 지정하면 각 소유자가 연결할 때 자신의 키를 입력합니다.

    - UI: **API key**를 선택한 다음 `X-Api-Key` 같은 헤더 이름을 입력합니다.
    - API:

        ```json
        "connection": {
          "type": "secret",
          "fields": [{"name": "X-Api-Key", "injection": {"type": "header", "name": "X-Api-Key"}}]
        }
        ```

API 키를 기대하는 워크스페이스 서버의 경우, 관리자가 모든 호출자를 위한 공유 키 하나를 대신 저장할 수도 있습니다. [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요.

서버를 추가할 때 "This MCP server isn't supported yet"가 반환되면 Tool Gateway가 OAuth를 자동으로 설정하지 못한 것입니다. 응답의 `detail`이 이유를 알려 줍니다. 서버가 OAuth를 사용하지 않으면 **Public** 또는 **API key**로 추가하세요. 제공자에 등록한 OAuth 앱이 필요하면 **Manual OAuth**를 사용하세요.

### 옵션

- **개인 서버**: 서버를 추가하기 전에 **Personal**을 선택합니다(API: `"scope": "personal"`). 본인만 사용할 수 있으며 워크스페이스 도구 키트에는 포함할 수 없습니다.
- **프라이빗 네트워크**: 서버 URL로 [터널](https://docs.langchain.com/langsmith/tunnels) URL을 사용하고 **Manual OAuth** 또는 **API key**를 선택합니다.

## 내장 서버 사용하기

내장 서버는 **Tools** > **MCP servers**에 나열됩니다. API에서 내장 서버는 `"owner": "langsmith"`를 가지며, `id`는 `parallel` 같은 고정 키입니다.

| 자격 증명 | 내장 서버 |
|------------|------------------|
| 없음 | Base, Parallel |
| OAuth | Excel, GitHub, Gmail, Google BigQuery, Google Calendar, Google Docs, Google Drive, Google Meet, Google Sheets, Google Slides, Linear, LinkedIn, OneDrive, Outlook, PowerPoint, Salesforce, SharePoint, Slack, Teams, Word, X |
| API 키 | Apollo, Ashby, Exa, Pylon, Tavily |

자격 증명이 필요한 내장 서버에는 여전히 [연결된 계정](tool-gateway-connect-accounts.md)이 필요합니다.

## 서버 나열하기

```bash
curl -sS "$LANGSMITH_ENDPOINT/v1/managed-tools/servers" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
```

목록에는 워크스페이스 서버, 내 개인 서버, 내장 서버가 포함됩니다. `next_cursor`가 null이 아니면 다음 페이지를 가져오기 위해 이 값을 `cursor` 쿼리 매개변수로 전달하세요.

## 서버 제거하기

UI에서는 서버의 행 작업 메뉴를 열어 삭제합니다. API에서는 다음과 같이 합니다.

```bash
curl -sS -X DELETE "$LANGSMITH_ENDPOINT/v1/managed-tools/servers/<server-id>" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
```
