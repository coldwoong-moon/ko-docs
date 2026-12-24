<!-- 원문: https://docs.langchain.com/langsmith/fleet/remote-mcp-servers | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 원격 MCP 서버

Fleet을 널리 사용되는 원격 MCP 서버에 연결합니다

LangSmith Fleet을 원격 MCP 서버에 연결하여 추가 도구와 통합으로 에이전트를 확장할 수 있습니다. 이 페이지에서는 사용자 지정 MCP 서버를 추가하는 방법을 다루고 널리 사용되는 원격 서버의 구성 세부 정보를 제공합니다.

[MCP(Model Context Protocol) 서버](https://modelcontextprotocol.io/docs/getting-started/intro)는 에이전트가 런타임에 호출할 수 있는 도구를 노출합니다.

원격 MCP 서버는 다음과 같습니다.

- LangSmith 외부에서 실행됩니다(보통 HTTPS 사용).
- 자체 인증과 인가를 담당합니다.
- 에이전트와 외부 시스템 사이의 다리 역할을 합니다.

LangSmith Fleet은 이 도구를 직접 실행하지 않고, 요청을 MCP 서버로 전달하고 결과를 에이전트에 반환합니다.

### 동작 방식

- Fleet은 표준 MCP 프로토콜을 통해 원격 MCP 서버에서 도구를 검색합니다.
- 워크스페이스에 구성된 헤더는 도구를 가져오거나 호출할 때 자동으로 첨부됩니다. 헤더는 MCP 서버에 대한 모든 HTTP 요청과 함께 전송되는 키-값 쌍입니다. 인증(API 키나 bearer 토큰 등)에 흔히 사용되지만, 구성 정보, 콘텐츠 유형, 사용자 지정 메타데이터를 제공할 수도 있습니다.
- 원격 서버의 도구는 Fleet의 기본 제공 도구와 함께 사용할 수 있습니다.

**런타임**: Fleet은 MCP 서버에 자동으로 연결하여 도구를 사용합니다.

```mermaid
sequenceDiagram
    participant Agent as Fleet
    participant MCP as Remote MCP Server

    Agent->>MCP: Discover available tools<br/>(with configured headers)
    MCP-->>Agent: Return tool list

    Note over Agent,MCP: Later, when agent needs a tool...

    Agent->>MCP: Call tool<br/>(with configured headers)
    MCP-->>Agent: Return result
```

## 원격 MCP 서버 추가하기

에이전트에서 직접 또는 워크스페이스 설정에서 MCP 서버를 추가할 수 있습니다.

!!! note

    MCP 서버를 추가하려면 **MCP Server Create** 권한이 필요합니다. 워크스페이스 관리자는 워크스페이스 설정에서 사용자에게 이 권한을 부여할 수 있습니다.

### 특정 에이전트에 추가하기

특정 에이전트에 원격 MCP 서버를 추가하는 방법은 다음과 같습니다.

1. **Connections 서랍 열기**

    에이전트를 연 다음 사이드바에서 **Connections** 서랍을 펼칩니다.

2. **MCP 서버 추가하기**

    1. **Add connection**을 클릭한 다음 **+ Add custom MCP**를 클릭합니다.
    1. 서버 이름과 URL을 입력한 다음 인증을 구성합니다([인증 유형](#authentication-types) 참고).

3. **도구 검색하기**

    Fleet이 MCP 서버에서 사용 가능한 도구를 검색하여 이 에이전트에서 사용할 수 있게 합니다.

### 워크스페이스의 모든 에이전트에 추가하기

워크스페이스의 모든 에이전트에 원격 MCP 서버를 추가하는 방법은 다음과 같습니다.

=== "From Fleet > Integrations"

    1. **Fleet > Integrations로 이동하기**

        LangSmith UI에서 [**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools) 탭으로 이동합니다.

    2. **서버 추가하기**

        1. 왼쪽 사이드바 아래쪽의 **+ Custom MCP**를 클릭합니다.
        1. MCP 서버의 **Name**을 추가합니다.
        1. MCP **URL**을 추가합니다(예: `https://api.example.com/mcp`)
        1. **Authentication** 유형을 선택합니다. 자세한 내용은 [인증 유형](#authentication-types)을 참고하세요.

    3. **서버 저장하기**

        **Save server**를 클릭합니다. Fleet이 MCP 서버에서 사용 가능한 도구를 자동으로 검색하여 에이전트에서 사용할 수 있게 합니다. 구성된 헤더는 도구 검색 요청과 도구 실행 요청에 모두 적용됩니다.

=== "From workspace settings"

    1. **MCP 서버 설정으로 이동하기**

        LangSmith UI에서 [Settings > MCP servers](https://smith.langchain.com/settings/workspaces/mcp-servers) 탭으로 이동합니다.

    2. **서버 추가하기**

        **Add server**를 클릭하고 서버 이름과 URL을 입력한 다음 인증을 구성합니다([인증 유형](#authentication-types) 참고).

    3. **서버 저장하기**

        **Save server**를 클릭합니다. Fleet이 MCP 서버에서 사용 가능한 도구를 자동으로 검색하여 에이전트에서 사용할 수 있게 합니다. 구성된 헤더는 도구 검색 요청과 도구 실행 요청에 모두 적용됩니다.

### 인증 유형

서버의 요구 사항에 따라 인증 유형을 선택합니다.

- **Static Headers**: 모든 요청과 함께 전송되는 키-값 쌍을 추가합니다. 가장 일반적인 패턴은 Authorization bearer 토큰을 사용하는 것입니다.

    - **Key**: `Authorization`
    - **Value**: `Bearer API_KEY`

    !!! info

        MCP 서버에 추가 인증이나 구성 매개변수가 필요하면 여러 헤더를 추가할 수 있습니다. 각 헤더 키-값 쌍은 서버에 대한 모든 요청과 함께 전송됩니다.

- **OAuth 2.1 (Auto)**: 동적 클라이언트 등록(DCR)을 통한 OAuth를 지원하는 서버에 선택합니다. Fleet이 클라이언트를 대신 등록하고 해당 서비스의 계정으로 로그인하도록 안내합니다. 설정이 필요하지 않으므로 서버가 지원하면 이 옵션을 우선 사용하세요.
- **OAuth 2.1 (Manual)**: OAuth를 지원하지만 동적 클라이언트 등록은 지원하지 않는 서버에 선택합니다. 클라이언트 ID와 시크릿으로 미리 [등록](#register-an-oauth-provider)한 OAuth 제공자를 선택합니다. 제공자는 두 가지 그랜트 유형 중 하나를 사용합니다.

    - **Authorization Code**: 각 사용자가 해당 서비스의 자기 계정으로 로그인합니다. 제공자에 **PKCE**가 활성화되어 있어야 합니다.
    - **Client Credentials**: 에이전트가 앱으로서 머신 간(machine-to-machine) 인증을 하므로 사용자가 로그인하지 않습니다. Fleet은 서버를 호출할 때 제공자의 토큰 URL에서 새 액세스 토큰을 요청합니다.

### OAuth 제공자 등록하기

OAuth 제공자는 OAuth 애플리케이션의 클라이언트 ID, 시크릿, 엔드포인트를 조직 수준에 저장합니다. 제공자를 한 번 등록한 다음, **OAuth 2.1 (Manual)**로 MCP 서버를 추가할 때마다 선택하세요.

!!! note

    OAuth 제공자를 등록하려면 `deployments:create`, 편집하려면 `deployments:update`, 삭제하려면 `deployments:delete`가 필요합니다. UI에서 삭제하려면 `organization:integrations:manage`도 필요합니다. [Workspace Admin](../rbac.md#workspace-admin) 및 [Workspace Editor](../rbac.md#workspace-editor) 역할에 `deployments:*` 권한이 포함됩니다.

!!! note

    셀프 호스팅 LangSmith v0.17에서 Client Credentials 그랜트를 사용하려면 v0.17.32 이상(Helm 차트 0.17.5 이상)이 필요합니다. 또한 `hostBackend.deployment.extraEnv`와 `platformBackend.deployment.extraEnv` 등을 통해 `hostBackend`와 `platformBackend` 모두에 `FF_FLEET_OAUTH_CLIENT_CREDENTIALS_ENABLED=true`를 설정하세요.

OAuth 제공자를 등록하는 방법은 다음과 같습니다.

1. **ID 제공자에서 OAuth 애플리케이션 만들기**

    ID 제공자(예: GitHub 또는 Google)에서 OAuth 애플리케이션을 만듭니다. 클라이언트 ID와 클라이언트 시크릿을 기록해 두세요.

    Authorization Code 그랜트의 경우 애플리케이션의 리디렉션(콜백) URL을 다음으로 설정합니다.

    ```text
    https://<your-langsmith-host>/host-oauth-callback/<provider-id>
    ```

    `<provider-id>`를 다음 단계에서 선택하는 Provider ID로 바꾸세요. Client Credentials 그랜트는 리디렉션 URL을 사용하지 않습니다.

2. **LangSmith에 제공자 등록하기**

    **Settings** > **OAuth providers**로 이동하여 **OAuth Provider**를 클릭합니다. 모든 제공자에 공통으로 다음 필드를 입력합니다.

    - **Provider ID**: 문자, 숫자, 하이픈, 밑줄을 사용하는 짧은 식별자입니다(예: `github`). 이 값은 리디렉션 URL에 나타납니다.
    - **Display Name**: 사람이 읽을 수 있는 이름입니다(예: `GitHub OAuth`).
    - **Client ID** 및 **Client Secret**: 앞에서 만든 OAuth 애플리케이션의 값입니다.
    - **Grant Type**: **Authorization Code** 또는 **Client Credentials**.
    - **Token URL**: 제공자의 토큰 엔드포인트입니다(예: `https://example.com/oauth/token`).

    **Authorization Code**의 경우 다음도 설정합니다.

    - **Authorization URL**: 제공자의 인가 엔드포인트입니다(예: `https://example.com/oauth/authorize`).
    - **Enable PKCE**: 켜세요. 수동 OAuth MCP 서버를 추가할 때는 PKCE가 활성화된 제공자만 나타납니다.
    - **Scope**(**Advanced** 아래): 선택 사항입니다. 인가 URL로 전송되는 `scope` 매개변수를 재정의합니다.

    **Client Credentials**의 경우 다음도 설정합니다.

    - **Token Authentication**: Fleet이 클라이언트 ID와 시크릿을 토큰 URL로 보내는 방식이며, **HTTP Basic**(기본값) 또는 **Request body**입니다.
    - **Scope**(**Advanced** 아래): 선택 사항입니다. 토큰 요청과 함께 전송되는 공백으로 구분된 스코프입니다.
    - **Audience**(**Advanced** 아래): 선택 사항입니다. Auth0 같은 일부 제공자에 필요합니다.

3. **서버를 추가할 때 제공자 선택하기**

    [MCP 서버를 추가](#add-a-remote-mcp-server)할 때 **OAuth 2.1 (Manual)**을 선택하고 등록한 제공자를 선택합니다. Authorization Code 제공자의 경우 각 사용자가 자신의 계정을 연결합니다. Client Credentials 제공자의 경우 Fleet이 에이전트로서 인가하므로 사용자에게 연결을 요청하지 않습니다.

## MCP 서버 URL 업데이트하기

!!! warning

    사용자 지정 MCP 서버의 URL을 변경하면 해당 서버의 도구를 사용하는 모든 에이전트가 동작하지 않게 됩니다.

Fleet은 MCP 서버 URL을 기준으로 도구 참조를 저장합니다. 사용자 지정 MCP 서버의 URL을 업데이트하면 저장된 URL이 더 이상 일치하지 않으므로 기존 에이전트가 해당 도구를 호출할 때 실패합니다.

MCP 서버 URL을 업데이트하는 방법은 다음과 같습니다.

1. 워크스페이스 설정에서 MCP 서버 URL을 업데이트합니다.
2. 해당 서버의 도구를 사용하는 각 에이전트에서 다음을 수행합니다.

    - 에이전트 구성에서 영향을 받는 도구를 제거합니다.
    - 도구를 다시 추가합니다(이제 새 URL을 참조합니다).

3. 에이전트를 테스트하여 도구가 올바르게 동작하는지 확인합니다.

## 지원되는 서버

사용 가능한 모든 MCP 서버와 구성 세부 정보를 보려면 [Fleet > Integrations 탭](https://smith.langchain.com/agents/tools)으로 이동하세요.
