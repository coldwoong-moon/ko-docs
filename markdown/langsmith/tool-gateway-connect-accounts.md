<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-connect-accounts | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway에 계정 연결하기

Tool Gateway가 MCP 서버를 호출할 때 사용하는 자격 증명을 자신, 에이전트, 프로필 또는 워크스페이스 전체를 위해 저장합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

계정을 연결하면 [Tool Gateway](tool-gateway.md)가 MCP 서버를 호출할 때 첨부하는 자격 증명이 저장됩니다. 자격 증명은 서버가 기대하는 것에 따라 OAuth 토큰이나 API 키입니다. Tool Gateway는 에이전트가 외부 서비스를 호출할 때 사용하는 자격 증명을 보관하는 LangSmith 서비스인 Agent Auth에 자격 증명을 저장합니다.

!!! tip

    워크스페이스의 Agent Auth 연결을 보려면 **Settings** > **Workspace** > **Agent Connections**로 이동하세요.

각 자격 증명은 하나의 소유자에게 속합니다. 따라서 같은 서버라도 호출하는 사용자, 에이전트, 프로필마다 다른 계정으로 실행될 수 있습니다. Tool Gateway가 호출마다 소유자를 고르는 방식은 [자격 증명 소유자](tool-gateway-how-it-works.md#credential-owners)를 참고하세요.

서버가 추가된 다음에 계정을 연결하세요. 공개 서버에는 자격 증명이 필요하지 않으므로 연결할 것이 없습니다. 서버를 추가하려면 [MCP 서버 추가하기](tool-gateway-servers.md)를 참고하세요.

| 소유자 | 연결하는 사람 | 위치 |
|-------|-----------------|-------|
| [나](#connect-your-own-account) | 서버를 호출할 수 있는 모든 사용자 | **Connected as** > **You** |
| [에이전트](#connect-an-account-for-an-agent) | 워크스페이스 관리자 | **Connected as** > **Agent** |
| [프로필](#connect-an-account-for-a-profile) | 워크스페이스 관리자 | **Connected as** > **Profile** |
| [워크스페이스](#connect-one-api-key-for-the-workspace) | 워크스페이스 관리자 | 서버를 추가할 때 또는 API |

**Connected as** 선택기는 **Tools** > **MCP servers**의 **Workspace** 보기에 있습니다.

이 페이지의 API 예제는 [빠른 시작](tool-gateway-quickstart.md#before-you-begin)의 환경 변수를 사용합니다. 다른 소유자의 자격 증명을 관리하려면 서비스 키가 아니라 개인 액세스 토큰 같은 사용자 자격 증명이 필요합니다.

## 자신의 계정 연결하기

예를 들어 자신의 API 키를 사용하는 MCP 클라이언트에서처럼 본인으로 서버를 호출하려면 자신의 계정을 연결하세요. 각 사용자는 따로 연결합니다. 다른 사용자는 내 자격 증명을 사용할 수 없습니다. 이를 사용할 수 있는 다른 호출자는 나를 지정하는 서비스 키처럼 나로 동작할 권한이 있는 호출자뿐입니다. [사용자와 에이전트로 동작하기](tool-gateway-identity.md)를 참고하세요.

=== "UI"

    1. **Tools** > **MCP servers**로 이동합니다.
    1. 서버의 행에서 **Connect**를 클릭합니다.
    1. 서버의 자격 증명 유형에 맞는 단계를 완료합니다.

        - **OAuth**: 열리는 탭에서 서비스의 접근을 승인합니다. LangSmith 페이지에서 인증이 성공했음을 확인해 줍니다.
        - **API 키**: 키를 입력한 다음 **Save and connect**를 클릭합니다.

    서버의 상태가 **Connected**로 바뀝니다.

=== "API"

    OAuth 서버의 경우 연결을 시작하고 로그인 링크를 출력하세요.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/me/connections/<server-id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      | jq -r '.verification_url'
    ```

    링크를 열고 접근을 승인하세요. 이미 연결되어 있거나 서버에 자격 증명이 필요하지 않으면 요청이 링크 없이 `204`를 반환합니다.

    API 키를 기대하는 서버의 경우 키를 직접 저장하세요. `fields`의 키는 서버가 선언한 헤더 이름입니다. 각 값은 `Bearer ` 같은 접두사를 포함한 전체 헤더 값입니다.

    ```bash
    curl -sS -X PUT "$LANGSMITH_ENDPOINT/v1/managed-tools/servers/<server-id>/credential" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"fields": {"X-Api-Key": "<your-service-api-key>"}}'
    ```

    요청을 다시 보내면 저장된 키가 교체됩니다. Tool Gateway는 저장된 값을 절대 반환하지 않습니다.

처음 필요할 때 연결할 수도 있습니다. 연결하지 않은 서버에서 도구를 호출하면 로그인 링크가 반환됩니다. [도구 호출하기](tool-gateway-call-tools.md)를 참고하세요.

## 에이전트용 계정 연결하기

에이전트의 자격 증명을 사용하면 에이전트의 환경에 바인딩된 API 키로 수행한 호출에서 에이전트가 자기 자신으로 서버를 호출할 수 있습니다. 각 [에이전트 환경](agent-environments.md)은 자체 자격 증명을 보관하므로 에이전트의 개발 환경과 프로덕션 환경이 서로 다른 계정을 사용할 수 있습니다.

에이전트용으로 연결하려면 `workspaces:credentials:manage` 권한과, 에이전트 환경의 추적 프로젝트에 대한 `projects:update` 권한이 필요합니다.

=== "UI"

    1. **Tools** > **MCP servers**로 이동해 **Connected as**를 **Agent**로 설정합니다.
    1. 에이전트를 선택한 다음 환경을 선택합니다.
    1. 서버의 행에서 **Connect**를 클릭하고, 에이전트용으로 로그인을 완료하거나 API 키를 입력합니다.

=== "API"

    `GET /api/v1/agents/<agent-id>`로 에이전트 환경 ID를 찾거나 UI에서 **Copy agent environment ID**로 복사하세요. 그런 다음 에이전트의 자격 증명 세션을 시작하세요.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/servers/<server-id>/credential-sessions?credential_owner_type=agent_identity&credential_owner_id=<agent-environment-id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

    응답의 `verification_url`을 열고 에이전트가 사용할 계정으로 로그인하거나 API 키를 입력하세요. 링크는 한 번만 사용할 수 있으며 10분 뒤에 만료됩니다. 클라이언트 자격 증명을 사용하는 OAuth 서버의 경우 Tool Gateway가 요청 중에 연결하므로 응답에 `"status": "completed"`가 담기고 링크는 없습니다.

    API 키를 기대하는 서버의 경우 같은 쿼리 매개변수로 `PUT /v1/managed-tools/servers/<server-id>/credential`을 보내 에이전트의 키를 직접 저장할 수도 있습니다.

에이전트는 자신의 자격 증명을 연결할 수 없습니다. 자격 증명이 없으면 관리자가 연결할 때까지 에이전트의 도구 호출이 `409`를 반환합니다.

에이전트가 호출에 사용하는 API 키를 바인딩하려면 [에이전트로 호출하기](tool-gateway-identity.md#call-as-an-agent)를 참고하세요.

## 프로필용 계정 연결하기

프로필은 로그인한 사람 없이 실행되는 에이전트나 다른 호출자를 위해 관리자가 한 번 연결하는, 이름이 있는 자격 증명 집합입니다. 호출자는 `X-LangSmith-Profile` 헤더에 프로필의 ID를 보내 프로필을 선택합니다. [사용자와 에이전트로 동작하기](tool-gateway-identity.md)를 참고하세요.

프로필을 만들고 자격 증명을 연결하려면 `workspaces:credentials:manage` 권한이 필요합니다. 서버를 연결하려면 해당 서버를 호출할 권한도 필요합니다.

=== "UI"

    1. **Tools** > **MCP servers**로 이동해 **Connected as**를 **Profile**로 설정합니다.
    1. **Add profile**을 클릭하고 `Support agent` 같은 이름을 입력한 다음 **Create profile**을 클릭합니다.
    1. 각 서버의 행에서 **Connect**를 클릭하고, 프로필용으로 로그인을 완료하거나 API 키를 입력합니다.

    프로필을 선택하는 헤더를 복사하려면 **Copy profile header**를 클릭하세요.

=== "API"

    프로필을 만들고 ID를 저장하세요.

    ```bash
    export PROFILE_ID=$(curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/profiles" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"name": "Support agent"}' \
      | jq -r '.id')
    ```

    프로필에 필요한 서버마다 자격 증명 세션을 시작하세요.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/profiles/$PROFILE_ID/servers/<server-id>/credential-sessions" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

    응답의 `verification_url`을 열고 프로필을 대신해 로그인하거나 API 키를 입력하세요. 에이전트와 마찬가지로 링크는 한 번만 사용할 수 있고 10분 뒤에 만료되며, 클라이언트 자격 증명을 사용하는 OAuth 서버는 링크 없이 연결됩니다.

    API 키를 기대하는 서버의 경우 `fields` 본문을 담아 `PUT /v1/managed-tools/profiles/$PROFILE_ID/servers/<server-id>/credential`을 보내 키를 직접 저장할 수 있습니다.

프로필을 사용하는 호출자는 없는 자격 증명을 연결할 수 없습니다. 관리자가 연결할 때까지 도구 호출이 `409`를 반환합니다.

프로필의 이름을 바꾸거나 삭제하려면 UI에서 프로필의 작업 메뉴를 사용하거나 `PATCH` 또는 `DELETE /v1/managed-tools/profiles/<profile-id>`를 사용하세요. 프로필을 삭제하면 연결된 모든 자격 증명이 삭제되고 제공자에서 OAuth 토큰이 취소됩니다. 그 프로필을 사용하는 에이전트는 작동을 멈춥니다.

## 워크스페이스용 API 키 하나 연결하기

워크스페이스 자격 증명은 워크스페이스의 에이전트를 포함해 서버의 모든 호출자가 사용하는 API 키 하나입니다. 모든 사람이 계정 하나를 공유하는 서비스에 사용하면 사용자가 각자 키를 연결할 필요가 없습니다.

워크스페이스 자격 증명은 API 키를 기대하고, 개인 서버가 아니라 워크스페이스 전체용으로 추가된 서버에만 설정할 수 있습니다. Exa나 Tavily처럼 API 키를 받는 내장 서버의 경우에는 대신 `EXA_API_KEY` 같은 [워크스페이스 시크릿](workspace-secrets.md)으로 키를 추가하세요. 워크스페이스 자격 증명을 설정하려면 `workspaces:credentials:manage` 권한이 필요합니다.

!!! warning

    워크스페이스 자격 증명을 저장하면 모든 사용자, 에이전트, 프로필에 대해 해당 서버의 다른 모든 자격 증명이 영구적으로 삭제됩니다. 워크스페이스 자격 증명이 저장되어 있는 동안에는 다른 소유자가 자격 증명을 연결할 수 없습니다.

**Add MCP server** 폼에서는 워크스페이스 키를 받지 않습니다. API에서는 `POST /v1/managed-tools/servers` 요청에 `"credential": {"owner_type": "workspace", "fields": {...}}`를 포함하세요. 또는 나중에 다음 `PUT` 요청으로 키를 설정하세요. [MCP 서버 추가하기](tool-gateway-servers.md)를 참고하세요.

이미 존재하는 서버의 키를 설정하거나 교체하려면 API를 사용하세요.

```bash
curl -sS -X PUT "$LANGSMITH_ENDPOINT/v1/managed-tools/servers/<server-id>/credential?credential_owner_type=workspace&credential_owner_id=$LANGSMITH_WORKSPACE_ID" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
  -H "Content-Type: application/json" \
  -d '{"fields": {"X-Api-Key": "<shared-service-api-key>"}}'
```

내장 서버나 API 키를 기대하지 않는 서버에는 요청이 `409`를 반환합니다. 개인 서버에는 `404`를 반환합니다.

OAuth 앱(클라이언트 자격 증명)으로 로그인하는 워크스페이스 서버도 워크스페이스 자격 증명을 받습니다. 이 경우 자격 증명은 앱의 토큰이며 키가 필요하지 않습니다. 워크스페이스용으로 연결하려면 `POST /v1/managed-tools/servers/<server-id>/credential-sessions?credential_owner_type=workspace&credential_owner_id=$LANGSMITH_WORKSPACE_ID`를 보내세요. 다른 소유자의 자격 증명은 유지됩니다.

## 계정 연결 해제하기

연결을 해제하면 한 소유자의 자격 증명이 삭제되고, 서버와 다른 모든 소유자의 자격 증명은 유지됩니다. 해당 자격 증명에 의존하던 호출은 소유자가 다시 연결할 때까지 실패합니다. 연결을 해제하면 제공자에서 OAuth 토큰이 취소됩니다.

자신의 계정 연결을 해제하려면 다음과 같이 합니다.

- **UI**: **Tools** > **MCP servers**에서 서버를 연 다음 **Disconnect**를 클릭합니다. 행의 삭제 작업은 모든 사람에 대해 서버를 삭제하므로 사용하지 마세요.
- **API**:

    ```bash
    curl -sS -X DELETE "$LANGSMITH_ENDPOINT/v1/managed-tools/servers/<server-id>/credential" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

다른 소유자의 연결을 해제하려면 UI에서 **Connected as**를 그 소유자로 설정하고 서버의 행에서 **Disconnect**를 클릭하세요. API에서는 소유자를 지정해 같은 요청을 보내세요.

- **에이전트**: `?credential_owner_type=agent_identity&credential_owner_id=<agent-environment-id>`를 추가합니다.
- **프로필**: `DELETE /v1/managed-tools/profiles/<profile-id>/servers/<server-id>/credential`을 보냅니다.
- **워크스페이스**: `?credential_owner_type=workspace&credential_owner_id=$LANGSMITH_WORKSPACE_ID`를 추가합니다. 그러면 호출자는 자신의 자격 증명을 연결할 때까지 해당 서버에 대한 자격 증명이 없습니다.

소유자의 연결이 이미 해제되어 있으면 요청이 `204`를 반환합니다.

서버가 [수동 OAuth](tool-gateway-servers.md#choose-what-credentials-the-server-needs)를 사용하면 자격 증명은 공유 Agent Auth 연결에 있습니다. 연결을 해제하면 그 연결을 사용하는 모든 서버와 통합에서 자격 증명이 제거됩니다.

## 함께 보기

- [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)
- [MCP 서버 추가하기](tool-gateway-servers.md)
- [사용자와 에이전트로 동작하기](tool-gateway-identity.md)
- [도구 호출하기](tool-gateway-call-tools.md)
