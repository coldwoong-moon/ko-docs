<!-- 원문: https://py.sdk.modelcontextprotocol.io/client/oauth-customising/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# OAuth 맞춤 설정

[`BrowserAuth`](oauth.md)와 [`OAuthApp`](oauth-many-users.md)은 필요한 정보를 MCP 서버에서 알아내므로 대부분의 서버는 따로 설정할 필요가 없습니다.

다른 동작이 필요하다면 특정 서버의 설정, 사용자의 로그인 방식, 흐름의 어느 단계든 바꿀 수 있습니다.

## 서버별 설정

MCP 서버의 정확한 URL을 그 서버의 `ServerSettings`에 연결하는 매핑인 **`server_settings`** 인자를 전달하세요.

```python title="client.py" hl_lines="8-9"
from mcp import Client
from mcp.client.oauth import BrowserAuth, ServerSettings

SERVER_URL = "https://mcp.example.com/mcp"


async def main() -> None:
    settings = ServerSettings(scopes=["books:read"], authorization_params={"ui_locales": "en-GB"})
    auth = BrowserAuth("Bookshop Agent", server_settings={SERVER_URL: settings})
    async with Client(SERVER_URL, auth=auth) as client:
        result = await client.list_tools()
        print([tool.name for tool in result.tools])
```

* `scopes`는 MCP 서버가 제안하는 스코프를 대체합니다. 사용자의 로그인 상태는 리프레시 토큰으로 유지되는데, 인가 서버가 이 토큰을 발급할 때 `offline_access` 스코프를 요구한다면 이 스코프도 포함하세요. MCP 서버가 요청에 스코프가 더 필요하다고 알리면 SDK는 그 스코프도 요청합니다.
* `authorization_params`는 인가 URL에 매개변수를 추가하며, 값이 `None`이면 해당 매개변수를 제거합니다. 예를 들어 SDK는 `offline_access`를 요청할 때 `prompt=consent`를 보냅니다. 관리자만 동의할 수 있다면 `{"prompt": None}` 값을 지정해 제거하세요.
* 매핑에 없는 서버는 기본값을 사용합니다.

[`ServerSettings`](https://py.sdk.modelcontextprotocol.io/api/mcp/client/oauth/#mcp.client.oauth.ServerSettings)에는 [사전 등록된 클라이언트](oauth.md#a-pre-registered-client)를 비롯해 더 많은 필드가 있습니다.

설정이 데이터베이스에 있다면 매핑 대신 비동기 함수를 전달하세요. 이 함수는 `server_url`과 `user_id`가 담긴 `AuthContext`를 받아 `ServerSettings`를 반환하고, 기본값을 쓸 때는 `None`을 반환합니다. SDK가 요청마다 호출하므로 빠르게 실행되도록 작성하세요.

SDK는 반환된 설정을 그대로 신뢰합니다. 서비스 이용자가 설정을 직접 입력한다면 어떤 필드를 입력하게 해도 안전한지 `ServerSettings` 레퍼런스에서 확인하세요.

## PKCE 지원을 알리지 않는 서버

**PKCE**는 로그인을 시작한 애플리케이션만 그 로그인을 완료할 수 있도록 보장합니다. MCP 사양에 따르면 클라이언트는 메타데이터에 PKCE가 명시되지 않은 인가 서버를 거부해야 합니다. 그래서 SDK는 이런 서버를 만나면 "does not advertise PKCE with S256" 메시지가 담긴 `OAuthError`를 발생시킵니다.

일부 인가 서버는 PKCE를 지원하면서도 이를 명시하지 않습니다. 이런 서버에는 **`assume_pkce_support`** 옵션을 설정하세요.

```python title="client.py" hl_lines="5"
from mcp.client.oauth import BrowserAuth, ServerSettings

SERVER_URL = "https://mcp.example.com/mcp"

settings = ServerSettings(assume_pkce_support=True)
auth = BrowserAuth("Bookshop Agent", server_settings={SERVER_URL: settings})
```

Microsoft Entra ID는 발급자 URL이 `/v2.0` 경로로 끝나는 경우 이 설정이 필요합니다.

!!! warning "Warning"
    인가 서버 문서에 `S256` 방식의 PKCE를 지원한다고 나와 있을 때만 설정하세요. SDK는
    항상 PKCE 매개변수를 보내지만, 서버가 이를 무시하더라도 알아챌 수 없습니다.

## 자체 로그인 인터페이스

SSH로 실행하는 CLI에는 열 수 있는 브라우저가 없습니다. 자체 로그인 인터페이스를 사용하려면 `OAuthApp`에 **`authorization_handler`** 인자를 전달하세요.

```python title="client.py" hl_lines="9-13 21"
from anyio import to_thread

from mcp import Client
from mcp.client.oauth import Challenge, InMemoryOAuthStore, OAuthApp, UserAuth

SERVER_URL = "https://mcp.example.com/mcp"


async def authorize_in_terminal(auth: UserAuth, challenge: Challenge | None) -> None:
    authorization = await auth.start_authorization(challenge)
    prompt = f"Open {authorization.url} and paste the URL you are redirected to: "
    callback_url = await to_thread.run_sync(input, prompt)
    await auth.finish_authorization(callback_url.strip())


async def main() -> None:
    oauth = OAuthApp(
        "Bookshop Agent",
        store=InMemoryOAuthStore(),
        redirect_uri="http://127.0.0.1:3030/{issuer_hash}/callback",
        authorization_handler=authorize_in_terminal,
    )
    auth = oauth.auth(SERVER_URL, user_id="local")
    async with Client(SERVER_URL, auth=auth) as client:
        result = await client.list_tools()
        print([tool.name for tool in result.tools])
```

요청에 사용자의 인가가 필요하면 SDK는 `AuthorizationRequiredError`를 발생시키는 대신 핸들러를 호출합니다. 핸들러가 반환하면 요청을 다시 보냅니다.

* `auth`는 `Client`에 전달한 객체입니다.
* `challenge`는 MCP 서버의 `WWW-Authenticate` 헤더를 파싱한 값이거나 `None`입니다. 이 헤더는 요청에 무엇이 필요한지 알려 줍니다. 받은 값을 `start_authorization()`에 전달하세요.
* `finish_authorization()`은 브라우저가 리디렉션된 URL을 받습니다. 3030번 포트에서 수신 대기하는 프로그램이 없으므로 페이지는 로드되지 않고, 사용자는 주소 표시줄에서 URL을 복사합니다.
* 사용자가 한 명뿐이라면 `user_id`에는 고정된 이름을 아무거나 쓸 수 있습니다. `BrowserAuth`와 토큰을 공유하려면 `"local"`을 지정하고 같은 저장소를 사용하세요.

데스크톱 애플리케이션에서는 핸들러가 대화 상자를 표시한 다음 SDK의 `authorize_in_browser(auth, challenge)` 호출을 await할 수 있습니다. 이 함수는 `BrowserAuth`처럼 전체 흐름을 사용자의 브라우저에서 실행합니다. 일부 인가 서버는 애플리케이션에 내장된 브라우저에서 로그인하는 것을 차단합니다.

## JWT를 토큰으로 교환하기

플랫폼이 이미 워크로드에 서명된 JWT를 제공한다면 **JWT 베어러 그랜트**([RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523))를 사용해 이 JWT를 액세스 토큰으로 교환할 수 있습니다. 아무도 로그인할 필요가 없습니다.

```python title="client.py" hl_lines="11-13 17"
import os

import anyio

from mcp import Client
from mcp.client.oauth import GrantContext, InMemoryOAuthStore, OAuthApp, ServerSettings, jwt_bearer

SERVER_URL = "https://mcp.example.com/mcp"


async def read_jwt(context: GrantContext) -> str:
    jwt = await anyio.Path(os.environ["WORKLOAD_JWT_FILE"]).read_text(encoding="utf-8")
    return jwt.strip()


async def main() -> None:
    settings = ServerSettings(issuer="https://auth.example.com", grant=jwt_bearer(read_jwt), scopes=["books:read"])
    oauth = OAuthApp("Stock Report", store=InMemoryOAuthStore(), server_settings={SERVER_URL: settings})
    auth = oauth.auth(SERVER_URL, user_id="stock-report")
    async with Client(SERVER_URL, auth=auth) as client:
        result = await client.list_tools()
        print([tool.name for tool in result.tools])
```

`grant=jwt_bearer(read_jwt)` 설정이 로그인을 대신합니다. SDK는 새 액세스 토큰이 필요할 때마다 `read_jwt`를 호출하고 JWT를 `issuer`로 보냅니다. 사용자가 없으므로 `user_id`에는 고정된 이름을 아무거나 쓸 수 있습니다.

**[신원 어설션](identity-assertion.md)**도 같은 그랜트를 사용합니다. 이 경우 `client`에 `RegisteredClient`를 지정하고, identity provider가 `context.user_id`, `context.issuer`, `context.resource`에 맞춰 발급하는 JWT(ID-JAG)를 함수에서 반환하세요.

## 단계 변경하기

**`OAuthSteps`** 클래스에는 흐름의 단계마다 메서드가 하나씩 있습니다. 바꾸려는 메서드를 오버라이드하고 인스턴스를 `steps`로 전달하세요.

```python title="client.py" hl_lines="5-8 12"
from mcp import Client
from mcp.client.oauth import BrowserAuth, Discovery, OAuthSteps, StepContext


class BookScopesOnly(OAuthSteps):
    async def select_scopes(self, ctx: StepContext, discovery: Discovery) -> list[str]:
        scopes = await super().select_scopes(ctx, discovery)
        return ["books:read"] + [scope for scope in scopes if scope in ("books:write", "offline_access")]


async def main() -> None:
    auth = BrowserAuth("Bookshop Agent", steps=BookScopesOnly())
    async with Client("https://mcp.example.com/mcp", auth=auth) as client:
        result = await client.list_tools()
        print([tool.name for tool in result.tools])
```

`super().select_scopes()`는 SDK가 원래 요청할 스코프를 반환하며, `discovery`는 `discover` 단계의 결과입니다. 여기서 오버라이드한 메서드는 `books:read`를 항상 요청하고, 스코프 두 개를 추가로 허용하며, `billing:admin` 같은 나머지 스코프는 제외합니다. 빈 리스트를 반환하면 인가 서버는 자체 기본 스코프를 사용합니다.

| 메서드 | 역할 |
| --- | --- |
| `discover` | 인가 서버와 그 엔드포인트를 찾습니다. |
| `select_scopes` | 요청할 스코프를 선택합니다. |
| `get_client` | 클라이언트를 선택하거나 등록합니다. |
| `start_authorization` | 인가 URL을 만듭니다. |
| `finish_authorization` | 콜백을 검증하고, 콜백의 코드를 토큰으로 교환합니다. |
| `refresh` | 리프레시 토큰을 새 토큰으로 교환합니다. |
| `request_tokens` | 로그인이 필요 없는 그랜트로 토큰을 받습니다. |
| `revoke` | 토큰을 폐기합니다. |

인스턴스 하나가 모든 사용자와 MCP 서버를 담당합니다. 호출의 대상이 어느 사용자와 서버인지는 `ctx.user_id`와 `ctx.server_url`로 알 수 있습니다.

## 단계 직접 호출하기

각 단계는 아무것도 저장하지 않습니다. 토큰을 저장하고 갱신하는 시스템이 이미 있다면 `OAuthApp`을 거치지 않고 단계를 직접 호출하세요.

```python title="tokens.py" hl_lines="12-15 19 23"
from mcp.client.oauth import OAuthSteps, PendingAuthorization, ServerSettings, StepContext, Tokens

steps = OAuthSteps()
ctx = StepContext(
    server_url="https://mcp.example.com/mcp",
    client_name="Bookshop Assistant",
    settings=ServerSettings(redirect_uri="https://app.example.com/oauth/{issuer_hash}/callback"),
)


async def start() -> PendingAuthorization:
    discovery = await steps.discover(ctx)
    scopes = await steps.select_scopes(ctx, discovery)
    client = await steps.get_client(ctx, discovery, scopes)
    return await steps.start_authorization(ctx, discovery, client, scopes)


async def finish(pending: PendingAuthorization, callback_url: str) -> Tokens:
    return await steps.finish_authorization(ctx, pending, callback_url)


async def refresh_if_needed(tokens: Tokens) -> Tokens:
    return await steps.refresh(ctx, tokens) if tokens.expires_soon else tokens
```

`PendingAuthorization`과 `Tokens`는 Pydantic 모델이므로 `model_dump_json()`으로 저장하고 `model_validate_json()`으로 불러올 수 있습니다. 나머지는 직접 처리하세요.

* 사용자에게는 `pending.url` 링크를 보여 주고, `pending` 자체는 서버에 보관하세요. 이 객체는 해당 인가를 시작한 브라우저 세션에 한해 한 번만 사용하세요.
* 리프레시 토큰은 일회용일 수 있으므로, 토큰을 불러올 때부터 새 토큰 저장을 마칠 때까지 잠금을 유지하세요.
* [`BearerAuth`](oauth.md#a-token-you-already-have)를 사용해 `tokens.access_token`을 `Client`에 전달하세요.

## 요약

* `ServerSettings`는 MCP 서버 하나를 설정합니다. 매핑이나 비동기 함수를 `server_settings`로 전달하세요.
* `authorization_handler`는 요청이 대기하는 동안 자체 인터페이스로 사용자 로그인을 진행합니다.
* `grant=jwt_bearer(...)` 설정은 JWT를 액세스 토큰으로 교환합니다.
* 단계를 바꾸려면 `OAuthSteps`를 상속하고, 토큰을 직접 관리하려면 이 클래스의 메서드를 호출하세요.
