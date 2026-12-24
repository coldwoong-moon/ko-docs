<!-- 원문: https://docs.langchain.com/oss/python/langchain/mcp/auth | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 인증

LangChain에서 베어러 토큰, OAuth 2.1, 사용자별 자격 증명으로 MCP 연결을 인증합니다.

대부분의 원격 MCP 서버에는 인증이 필요합니다. [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 인증을 FastMCP에 위임하므로 `fastmcp.Client`가 받는 자격 증명이면 무엇이든 작동합니다. 정적 [베어러 토큰](#bearer-token), 전체 [OAuth 2.1](#oauth-authentication) 흐름, 임의의 [`httpx.Auth`](https://www.python-httpx.org/advanced/authentication/)를 사용할 수 있습니다. 미리 만든 클라이언트에 자격 증명을 전달하고 그 클라이언트를 어댑터에 넘기세요. 하나의 에이전트가 여러 서버와 통신할 때는 [서버별 인증](#per-server-authentication)을 사용하고, 배포 환경에서는 각 실행이 호출자로서 서버에 접근하도록 [사용자별 인증](#per-user-authentication)을 사용하세요.

!!! note

    `langchain.mcp` 네임스페이스에는 `langchain[mcp]>=1.4.0`이 필요하며 베타입니다. API가 변경될 수 있습니다.

## 베어러 토큰

가장 간단한 경우로, 미리 발급한 토큰을 `Authorization: Bearer <token>` 헤더에 추가하고 서버가 이를 검증합니다. 발견, 브라우저, 갱신 과정이 없습니다. 토큰을 클라이언트의 `auth`로 전달합니다.

```python
from fastmcp.client import Client
from langchain.mcp import MCPAdapter

async def load_tools_with_bearer(url: str, token: str) -> list:
    # `auth` accepts a bearer-token string, the literal "oauth" (full OAuth 2.1
    # with dynamic client registration), or any `httpx.Auth`.
    async with MCPAdapter(Client(url, auth=token)) as adapter:
        return await adapter.list_tools()
```

`auth` 인수는 베어러 토큰 문자열, 리터럴 `"oauth"`, 임의의 `httpx.Auth`를 받습니다. `MCPConfig` 묶음에서는 각 서버가 같은 키를 받습니다.

## OAuth 인증

자체 자격 증명을 발급하는 서버에는 리터럴 문자열 `"oauth"`를 전달합니다. FastMCP는 발견, [동적 클라이언트 등록](https://modelcontextprotocol.io/specification/draft/basic/authorization), 브라우저 리디렉션, 토큰 교환으로 이루어진 전체 OAuth 2.1 흐름을 실행합니다. 동적 클라이언트 등록이란 클라이언트 ID를 미리 발급받는 대신 클라이언트가 런타임에 스스로 등록하는 것입니다.

```python
async def load_tools_with_oauth(url: str) -> list:
    # "oauth" runs discovery, dynamic client registration, the browser redirect,
    # and the token exchange. Pass `OAuth(..., token_storage=...)` to persist
    # tokens across runs instead of repeating the browser step each time.
    async with MCPAdapter(Client(url, auth="oauth")) as adapter:
        return await adapter.list_tools()
```

기본적으로 토큰은 메모리에 보관되므로 실행할 때마다 브라우저 단계를 반복합니다. 실행에 걸쳐 토큰을 유지하려면 토큰 저장소가 있는 미리 만든 `OAuth` 제공자를 전달하세요.

```python
from fastmcp.client import Client
from fastmcp.client.auth import OAuth

oauth = OAuth(mcp_url="https://example.com/mcp", token_storage=...)
client = Client("https://example.com/mcp", auth=oauth)
```

FastMCP는 흔히 쓰이는 ID 제공자(Auth0, WorkOS, Okta 등)를 위한 제공자를 함께 제공하며, 클라이언트가 실행하는 흐름은 모두 동일합니다. FastMCP 문서의 [OAuth 인증](https://gofastmcp.com/clients/auth/oauth)을 참고하세요.

## 서버별 인증

하나의 에이전트가 여러 서버와 통신할 때 각 서버에 자체 자격 증명이 필요할 수 있습니다. [`ClientGroup`](connections.md#independent-connections-with-clientgroup)으로 각 서버에 자체 연결을 제공하고 클라이언트마다 `auth`를 설정해 모든 서버가 독립적으로 인증하게 하세요.

```python
from fastmcp.client.group import ClientGroup

async def load_with_per_server_auth(
    billing_url: str, docs_token: str, docs_url: str
) -> list:
    # Each server carries its own credential. A `ClientGroup` keeps one
    # connection per server, so each authenticates independently.
    group = ClientGroup(
        {
            "billing": Client(billing_url, auth="oauth"),
            "docs": Client(docs_url, auth=docs_token),
        }
    )
    async with MCPAdapter(group) as adapter:
        return await adapter.list_tools()
```

## 사용자별 인증

배포 환경에서는 각 실행이 하나의 공유 자격 증명이 아니라 실행을 시작한 사용자로서 MCP 서버에 접근해야 합니다. 이 패턴은 두 부분으로 이루어집니다.

1. **LangSmith Agent Server에서 호출자를 인증합니다.** [사용자 지정 인증 핸들러](https://docs.langchain.com/langsmith/auth)가 들어오는 요청에서 사용자 ID를 확인하고, 각 실행은 런타임에서 이를 읽습니다.
2. **그 사용자를 위한 자격 증명을 발급하거나 교환합니다.** [그래프 팩토리](connections.md#scale-a-deployment) 안에서 사용자의 ID를 읽고 사용자별 토큰으로 MCP 클라이언트를 만들어, 연결에 그 사용자의 권한이 담기게 합니다.

```python
from fastmcp.client import Client
from fastmcp.client.auth import BearerAuth

CONFIG = {
    "mcpServers": {
        "docs": { "url": "https://example.com/mcp" }
    }
}

async def make_graph(runtime):
    user = runtime.user.identity if runtime.user is not None else "anonymous"
    auth = BearerAuth(token_for(user))  # exchange for a per-user token
    async with MCPAdapter(Client(CONFIG, auth=auth)) as adapter:
        tools = await adapter.list_tools()
        return create_agent("claude-sonnet-5", tools)
```

프로덕션에서 `token_for`는 배포에 이미 있는 것을 대신합니다. 세션을 사용자별 토큰으로 교환하는 OAuth 게이트웨이일 수도 있고, ID마다 인가 코드 흐름을 실행하는 `fastmcp.client.auth` 제공자일 수도 있습니다. [캐싱된 응답](connections.md#caching)은 검증된 ID를 키로 사용해 사용자별로 격리하세요. 그러면 한 사용자가 다른 사용자의 캐싱된 도구 목록을 보는 일이 없습니다.

## 함께 보기

- [FastMCP OAuth 인증](https://gofastmcp.com/clients/auth/oauth)
- [FastMCP 베어러 토큰 인증](https://gofastmcp.com/clients/auth/bearer)
- [FastMCP 머신 간 인증](https://gofastmcp.com/clients/auth/client-credentials)
- [FastMCP 클라이언트 그룹](https://gofastmcp.com/clients/client-groups): 서버별 인증을 위한 독립적인 연결
- [FastMCP 서버 인증 제공자](https://gofastmcp.com/servers/auth/authentication)
- [MCP 인가 명세](https://modelcontextprotocol.io/specification/draft/basic/authorization)
- [Agent Server의 사용자 지정 인증](https://docs.langchain.com/langsmith/auth)
