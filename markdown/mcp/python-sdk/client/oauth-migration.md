<!-- 원문: https://py.sdk.modelcontextprotocol.io/client/oauth-migration/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# OAuthClientProvider에서 마이그레이션하기

`OAuthClientProvider`를 비롯한 `mcp.client.auth`의 provider는 지원 중단 예정(deprecated)이며, **[`mcp.client.oauth`](oauth.md)** 모듈이 이를 대체합니다. 기존 provider도 여전히 동작하므로 애플리케이션을 한 부분씩 마이그레이션할 수 있습니다.

| 기존 방식 | 대체 방식 |
| --- | --- |
| 스크립트, CLI, 데스크톱 애플리케이션의 `OAuthClientProvider` | [`BrowserAuth`](#a-cli) |
| 웹 애플리케이션의 `OAuthClientProvider` | [`OAuthApp`](#a-web-application) |
| `ClientCredentialsOAuthProvider` | [`ClientCredentialsAuth`](#a-background-job) |
| `PrivateKeyJWTOAuthProvider` | [`assertion_provider`를 사용하는 `ClientCredentialsAuth`](#with-a-private-key) |
| `IdentityAssertionOAuthProvider` | [`jwt_bearer`를 사용하는 `OAuthApp`](#identity-assertion) |

`OAuthClientProvider`를 교체한 뒤 [토큰을 복사](#keeping-users-signed-in)하지 않으면 각 사용자가 한 번 더 로그인하게 됩니다. 어느 경우든 마지막에는 `TokenStorage`가 저장한 토큰을 삭제하세요.

## CLI

다음 CLI는 서점을 검색하고, 다시 실행할 때도 쓸 수 있도록 사용자의 토큰을 저장합니다.

```python title="cli.py (before)"
import httpx2
from anyio import Path
from pydantic import AnyUrl

from mcp import Client
from mcp.client.auth import AuthorizationCodeResult, OAuthClientProvider
from mcp.client.streamable_http import streamable_http_client
from mcp.shared.auth import OAuthClientInformationFull, OAuthClientMetadata, OAuthToken

SERVER_URL = "https://mcp.example.com/mcp"


class FileTokenStorage:
    def __init__(self, directory: Path) -> None:
        self.tokens = directory / "tokens.json"
        self.client = directory / "client.json"

    async def get_tokens(self) -> OAuthToken | None:
        if await self.tokens.exists():
            return OAuthToken.model_validate_json(await self.tokens.read_bytes())

    async def set_tokens(self, tokens: OAuthToken) -> None:
        await self.tokens.write_text(tokens.model_dump_json(), encoding="utf-8")

    async def get_client_info(self) -> OAuthClientInformationFull | None:
        if await self.client.exists():
            return OAuthClientInformationFull.model_validate_json(await self.client.read_bytes())

    async def set_client_info(self, client_info: OAuthClientInformationFull) -> None:
        await self.client.write_text(client_info.model_dump_json(), encoding="utf-8")


async def show_link(authorization_url: str) -> None:
    print(f"Sign in at {authorization_url}")


async def read_callback() -> AuthorizationCodeResult:
    params = httpx2.URL(input("Paste the URL you were redirected to: ")).params
    return AuthorizationCodeResult(code=params["code"], state=params["state"], iss=params.get("iss"))


async def search(query: str) -> None:
    directory = await Path("~/.bookshop").expanduser()
    await directory.mkdir(mode=0o700, exist_ok=True)
    auth = OAuthClientProvider(
        server_url=SERVER_URL,
        client_metadata=OAuthClientMetadata(
            client_name="Bookshop CLI",
            redirect_uris=[AnyUrl("http://localhost:3030/callback")],
        ),
        storage=FileTokenStorage(directory),
        redirect_handler=show_link,
        callback_handler=read_callback,
    )
    async with httpx2.AsyncClient(auth=auth) as http_client:
        transport = streamable_http_client(SERVER_URL, http_client=http_client)
        async with Client(transport) as client:
            result = await client.call_tool("search_books", {"query": query})
    print(result.structured_content)
```

provider와 핸들러 두 개는 **`BrowserAuth`**로, 저장소 클래스는 **`FileOAuthStore`**로 교체하세요.

```python title="cli.py (after)" hl_lines="10-12"
import os

from mcp import Client
from mcp.client.oauth import BrowserAuth, FileOAuthStore

SERVER_URL = "https://mcp.example.com/mcp"


async def search(query: str) -> None:
    store = FileOAuthStore("~/.bookshop", encryption_key=os.environ["BOOKSHOP_STORE_KEY"])
    auth = BrowserAuth("Bookshop CLI", store=store)
    async with Client(SERVER_URL, auth=auth) as client:
        result = await client.call_tool("search_books", {"query": query})
    print(result.structured_content)
```

* `BrowserAuth`는 브라우저를 열고 리디렉션을 기다립니다. 로컬 콜백 서버를 직접 작성했다면 삭제하세요.
* `FileOAuthStore`는 토큰을 암호화합니다. 키를 만들어 사용자의 키체인에 보관하는 방법은 [암호화 키](oauth.md#the-encryption-key)에서 설명합니다.
* CLI를 SSH로 실행한다면 [사용자에게 URL을 붙여 넣도록 요청하는 방식을 유지](oauth-customising.md#your-own-sign-in-interface)할 수 있습니다.

## 웹 애플리케이션

다음 채팅 어시스턴트는 여러 사용자를 대신해 서점을 검색합니다. `Chat`은 애플리케이션에서 사용하는 세션 클래스로 바꾸세요.

`OAuthClientProvider`를 사용하면 사용자가 로그인하는 동안 검색이 대기하므로, 콜백이 같은 프로세스에 도달해야 합니다.

```python title="assistant.py (before)"
import asyncio
from typing import Protocol

import httpx2
from pydantic import AnyUrl

from mcp import Client
from mcp.client.auth import AuthorizationCodeResult, OAuthClientProvider, TokenStorage
from mcp.client.streamable_http import streamable_http_client
from mcp.shared.auth import OAuthClientMetadata

SERVER_URL = "https://mcp.example.com/mcp"

waiting: dict[str, asyncio.Future[AuthorizationCodeResult]] = {}


class Chat(Protocol):
    session_id: str
    token_storage: TokenStorage

    async def send(self, message: str) -> None: ...


async def search(chat: Chat, query: str) -> None:
    async def send_link(authorization_url: str) -> None:
        waiting[chat.session_id] = asyncio.Future()
        await chat.send(f"Connect your Bookshop account: {authorization_url}")

    async def wait_for_callback() -> AuthorizationCodeResult:
        try:
            return await asyncio.wait_for(waiting[chat.session_id], timeout=300)
        finally:
            del waiting[chat.session_id]

    auth = OAuthClientProvider(
        server_url=SERVER_URL,
        client_metadata=OAuthClientMetadata(
            client_name="Bookshop Assistant",
            redirect_uris=[AnyUrl("https://app.example.com/oauth/callback")],
        ),
        storage=chat.token_storage,
        redirect_handler=send_link,
        callback_handler=wait_for_callback,
    )
    async with httpx2.AsyncClient(auth=auth) as http_client:
        transport = streamable_http_client(SERVER_URL, http_client=http_client)
        async with Client(transport) as client:
            result = await client.call_tool("search_books", {"query": query})
    await chat.send(f"Found {result.structured_content}")


# Called by your /oauth/callback route.
async def callback(chat: Chat, url: str) -> None:
    params = httpx2.URL(url).params
    result = AuthorizationCodeResult(code=params["code"], state=params["state"], iss=params.get("iss"))
    waiting[chat.session_id].set_result(result)
```

**`OAuthApp`**을 사용하면 검색이 대기하는 대신 `AuthorizationRequiredError`를 발생시킵니다. 링크를 보내고, 콜백을 받은 뒤 검색을 다시 실행하면 됩니다.

```python title="assistant.py (after)" hl_lines="9-13 24 28-33 41-45 49-50"
import os
from typing import Protocol

from mcp import Client
from mcp.client.oauth import AuthorizationFailedError, AuthorizationRequiredError, FileOAuthStore, OAuthApp

SERVER_URL = "https://mcp.example.com/mcp"

oauth = OAuthApp(
    "Bookshop Assistant",
    store=FileOAuthStore("~/.bookshop-web", encryption_key=os.environ["BOOKSHOP_STORE_KEY"]),
    redirect_uri="https://app.example.com/oauth/{issuer_hash}/callback",
)


class Chat(Protocol):
    session_id: str
    user_id: str

    async def send(self, message: str) -> None: ...


async def search(chat: Chat, query: str) -> None:
    auth = oauth.auth(SERVER_URL, user_id=chat.user_id)
    try:
        async with Client(SERVER_URL, auth=auth) as client:
            result = await client.call_tool("search_books", {"query": query})
    except AuthorizationRequiredError as error:
        authorization = await error.start_authorization(
            session_id=chat.session_id,
            data={"query": query},
        )
        await chat.send(f"Connect your Bookshop account: {authorization.url}")
    else:
        await chat.send(f"Found {result.structured_content}")


# Called by your /oauth/{issuer_hash}/callback route.
async def callback(chat: Chat, url: str) -> None:
    try:
        result = await oauth.finish_authorization(
            url,
            user_id=chat.user_id,
            session_id=chat.session_id,
        )
    except AuthorizationFailedError:
        await chat.send("Your Bookshop account wasn't connected.")
        return
    if not result.repeated:
        await search(chat, result.data["query"])
```

* 사용자마다 두었던 provider와 `TokenStorage`를 `OAuthApp` 하나와 저장소 하나가 대체합니다. 토큰을 데이터베이스에 보관하려면 [`OAuthStore`를 작성](oauth-many-users.md#writing-a-store)하세요.
* 저장소를 공유하는 프로세스라면 어디서든 콜백을 처리할 수 있습니다. `start_authorization()`에 전달한 `data`는 `result.data`로 돌아옵니다.
* 사용자가 콜백 페이지를 새로 고치면 `result.repeated`가 참이 됩니다. 도구가 두 번 실행되지 않도록 이 값을 확인하세요.
* 이제 리디렉션 URI의 경로에 [`{issuer_hash}`](oauth.md#redirect-uris)가 있어야 합니다. SDK가 인가 서버마다 다른 값을 채워 넣으므로, 콜백 라우트에서 이 부분을 경로 매개변수로 지정하세요.
* 인가 URL은 MCP 서버가 정하므로, 해당 URL로 리디렉션하지 말고 링크로 표시하세요.

라우트를 포함한 전체 애플리케이션은 **[여러 사용자를 위한 OAuth](oauth-many-users.md)**에서 확인하세요.

## 백그라운드 작업

다음 작업은 매일 밤 실행되어 품절된 책을 보고합니다. 이 작업에는 전용 클라이언트 ID와 시크릿이 있습니다.

```python title="job.py (before)"
import os

import httpx2

from mcp import Client
from mcp.client.auth import TokenStorage
from mcp.client.auth.extensions.client_credentials import ClientCredentialsOAuthProvider
from mcp.client.streamable_http import streamable_http_client

SERVER_URL = "https://mcp.example.com/mcp"


async def report_stock(storage: TokenStorage) -> None:
    auth = ClientCredentialsOAuthProvider(
        server_url=SERVER_URL,
        storage=storage,
        issuer="https://auth.example.com",
        client_id="stock-report",
        client_secret=os.environ["BOOKSHOP_CLIENT_SECRET"],
    )
    async with httpx2.AsyncClient(auth=auth) as http_client:
        transport = streamable_http_client(SERVER_URL, http_client=http_client)
        async with Client(transport) as client:
            result = await client.call_tool("search_books", {"query": "stock:0"})
    print(f"Out of stock: {result.structured_content}")
```

토큰을 메모리에 보관하는 **`ClientCredentialsAuth`**로 provider를 교체하세요.

```python title="job.py (after)" hl_lines="10-17"
import os

from mcp import Client
from mcp.client.oauth import ClientCredentialsAuth

SERVER_URL = "https://mcp.example.com/mcp"


async def report_stock() -> None:
    auth = ClientCredentialsAuth(
        SERVER_URL,
        issuer="https://auth.example.com",
        client_id="stock-report",
        client_secret=os.environ["BOOKSHOP_CLIENT_SECRET"],
        scopes=["books:read"],
    )
    async with Client(SERVER_URL, auth=auth) as client:
        result = await client.call_tool("search_books", {"query": "stock:0"})
    print(f"Out of stock: {result.structured_content}")
```

* `issuer`는 클라이언트 ID를 발급한 인가 서버의 URL입니다. `scopes`에는 작업에 필요한 권한을 나열합니다. 기존 provider는 이 목록을 MCP 서버에서 가져왔습니다.
* `token_endpoint_auth_method`를 전달하고 있었다면 제거하세요. 인증 방식은 SDK가 선택합니다.
* SDK는 `SERVER_URL`용 토큰을 요청합니다. MCP 서버가 다른 URL용 토큰을 요구하면 `OAuthError`가 발생합니다. [`resource`를 전달해야 하는 경우](oauth.md#machine-to-machine)를 참고하세요.

### 개인 키 사용

`ClientCredentialsAuth`는 `PrivateKeyJWTOAuthProvider`도 대체합니다. 시크릿 대신 기존 `assertion_provider`를 전달하세요.

```python title="auth.py" hl_lines="11"
from mcp.client.auth.extensions.client_credentials import SignedJWTParameters
from mcp.client.oauth import ClientCredentialsAuth


def create_auth(private_key: str) -> ClientCredentialsAuth:
    jwt = SignedJWTParameters(issuer="stock-report", subject="stock-report", signing_key=private_key)
    return ClientCredentialsAuth(
        "https://mcp.example.com/mcp",
        issuer="https://auth.example.com",
        client_id="stock-report",
        assertion_provider=jwt.create_assertion_provider(),
        scopes=["books:read"],
    )
```

`SignedJWTParameters`와 `static_assertion_provider`는 지원 중단 예정이 아닙니다.

## 신원 어설션

**[신원 어설션](identity-assertion.md)**의 경우, `IdentityAssertionOAuthProvider`를 **`jwt_bearer`** 그랜트를 사용하는 `OAuthApp`으로 교체하세요.

```python title="auth.py" hl_lines="13-14 25-27"
import os

from mcp.client.oauth import GrantContext, InMemoryOAuthStore, OAuthApp, RegisteredClient, ServerSettings, jwt_bearer

SERVER_URL = "https://mcp.example.com/mcp"
ISSUER = "https://auth.example.com"


async def fetch_id_jag(user_id: str, audience: str, resource: str) -> str:
    raise NotImplementedError  # Your existing request to your identity provider.


async def get_assertion(context: GrantContext) -> str:
    return await fetch_id_jag(context.user_id, context.issuer, context.resource)


def create_oauth_app() -> OAuthApp:
    settings = ServerSettings(
        issuer=ISSUER,
        client=RegisteredClient(
            issuer=ISSUER,
            client_id="purchasing-agent",
            client_secret=os.environ["BOOKSHOP_CLIENT_SECRET"],
        ),
        grant=jwt_bearer(get_assertion),
        resource=SERVER_URL,
        scopes=["books:read"],
    )
    return OAuthApp("Purchasing Agent", store=InMemoryOAuthStore(), server_settings={SERVER_URL: settings})
```

* `get_assertion`이 기존 `assertion_provider`를 대체합니다. audience는 `context.issuer`에서, 리소스는 `context.resource`에서 읽으세요.
* `OAuthApp`은 한 번만 만드세요. 사용자마다 `oauth.auth(SERVER_URL, user_id=...)` 값을 `Client`에 `auth`로 전달하세요.
* SDK는 MCP 서버가 요구하는 스코프를 추가하지 않으므로, 필요한 스코프를 모두 나열하세요.

## 기타 옵션

일부 옵션은 이제 [`ServerSettings`](oauth-customising.md#settings-for-one-server)에 있습니다. 이런 옵션은 `server_settings={SERVER_URL: ServerSettings(...)}` 형태로 `BrowserAuth`나 `OAuthApp`에 전달하세요.

| 기존 방식 | 대체 방식 |
| --- | --- |
| 수동으로 등록해 `get_client_info()`에서 반환하는 클라이언트 ID | [`ServerSettings(client=...)`](oauth.md#a-pre-registered-client) |
| `client_metadata_url` | [동일한 인자](oauth.md#a-client-id-metadata-document)(인가 서버가 `iss`를 지원할 때만 사용됩니다) |
| `redirect_uris` | 경로에 [`{issuer_hash}`](oauth.md#redirect-uris)를 넣은 `redirect_uri` |
| `scope="read write"` | `ServerSettings(scopes=["read", "write"])` |
| `logo_uri` 등 그 밖의 `OAuthClientMetadata` 필드 | `registration_params={"logo_uri": ...}` |
| `select_scopes` | [`OAuthSteps.select_scopes`](oauth-customising.md#changing-a-step) |
| `generate_state` | `start_authorization(data=...)` |
| `validate_resource_url` | `ServerSettings(resource=...)` |
| `OAuthClientProvider`의 서브클래스 | [`OAuthSteps`의 서브클래스](oauth-customising.md#changing-a-step) |

## 배포 전 확인 사항

* **새 리디렉션 URI를 등록하세요.** [클라이언트를 수동으로 등록](oauth.md#a-pre-registered-client)했거나 [클라이언트 ID 메타데이터 문서](oauth.md#a-client-id-metadata-document)를 게시하고 있다면 그곳에 새 URI를 추가하세요. URI를 바꿀 수 없다면 [고정된 리디렉션 URI](oauth.md#a-fixed-redirect-uri)를 참고하세요.
* **프록시와 TLS 설정을 전달하세요.** 이제 OAuth 요청은 별도의 HTTP 클라이언트를 사용합니다. 이 클라이언트는 `http_client_factory=lambda: httpx2.AsyncClient(...)` 인자로 설정하세요.
* **[`OAuthError`](oauth.md#handling-errors)를 잡아 처리하세요.** 이 예외는 OAuth 요청에서 발생하던 `httpx2` 예외와 `OAuthFlowError`를 대체합니다.
* **[`SessionNotFoundError`](oauth.md#handling-errors)가 발생하면 다시 연결하세요.** 동적 클라이언트 등록을 사용하면 이제 다시 로그인할 때 스코프 추가 등의 이유로 클라이언트 ID가 바뀔 수 있습니다. 그러면 열려 있던 2025-11-25 이하 버전의 세션이 종료될 수 있습니다.
* **`http://` URL이 있는지 확인하세요.** `localhost` 같은 루프백 주소가 아니라면 이런 URL에는 `ServerSettings` 또는 `ClientCredentialsAuth`의 `allow_insecure_http=True` 설정이 필요합니다. 인가 서버가 `http://` 주소를 사용한다면 `issuer`도 설정하세요.
* **각 MCP 서버에 로그인해 보세요.** SDK는 [PKCE를 지원한다고 알리지 않는](oauth-customising.md#servers-that-dont-advertise-pkce) 인가 서버를 거부합니다.

## 사용자 로그인 상태 유지

MCP 서버를 신뢰하고 저장된 토큰을 어느 인가 서버가 발급했는지 알고 있다면 **`set_tokens`**로 토큰을 새 저장소에 복사할 수 있습니다. 그렇지 않다면(예를 들어 사용자가 MCP 서버를 직접 추가하는 경우) 사용자가 다시 로그인하게 하세요.

```python title="migrate.py" hl_lines="4 29"
from mcp.client.auth import TokenStorage
from mcp.client.oauth import RegisteredClient, Tokens, UserAuth

ISSUER = "https://auth.example.com"


async def copy_tokens(storage: TokenStorage, auth: UserAuth) -> None:
    token, info = await storage.get_tokens(), await storage.get_client_info()
    if token is None or info is None:
        return
    if any(saved and saved.rstrip("/") != ISSUER.rstrip("/") for saved in (token.bound_issuer, info.issuer)):
        return

    discovery = await auth.discover()
    tokens = Tokens(
        access_token=token.access_token,
        refresh_token=token.refresh_token,
        scopes=tuple((token.scope or "").split()),
        authorization_server=discovery.authorization_server,
        resource=discovery.resource,
        client=RegisteredClient(
            kind="dynamic",
            issuer=ISSUER,
            client_id=info.client_id,
            client_secret=info.client_secret,
            token_endpoint_auth_method=info.token_endpoint_auth_method,
        ),
    )
    await auth.set_tokens(tokens, overwrite=False)
```

* 사용자와 MCP 서버의 조합마다 `copy_tokens`를 한 번씩 호출하세요. `auth`를 얻으려면 `BrowserAuth`의 `.for_server(url)` 메서드나 `OAuthApp`의 `.auth(url, user_id=...)` 메서드를 호출하세요.
* `ISSUER`는 토큰을 발급한 인가 서버입니다. 이 값은 `discovery`에서 읽지 말고 직접 설정하세요. 그래야 MCP 서버가 현재 다른 인가 서버를 사용하는 경우 `set_tokens`가 `OAuthError`를 발생시킵니다. 예제에서는 다른 발급자로 저장된 토큰과 클라이언트를 건너뜁니다.
* 예제는 동적으로 등록된 클라이언트를 기준으로 합니다. 클라이언트를 `ServerSettings`에 지정했다면 `client`를 생략하세요.
* `overwrite=False` 옵션은 새 저장소에 이미 있는 토큰을 그대로 유지합니다.

리프레시 토큰은 한 번만 유효할 수도 있으므로, 토큰을 복사하기 전에 기존 provider 사용을 중단하고 복사한 뒤에는 기존 사본을 삭제하세요.

## 요약

* 사용자가 한 명이면 `BrowserAuth`를, 여러 명이면 `OAuthApp`을, 작업이나 서비스에는 `ClientCredentialsAuth`를 사용하세요.
* 웹 애플리케이션은 콜백을 기다리는 대신 `AuthorizationRequiredError`를 잡아 처리합니다.
* 리디렉션 URI가 바뀌므로 등록해 둔 모든 곳에서 업데이트하세요.
* `set_tokens`로 토큰을 복사하지 않으면 사용자가 한 번 더 로그인하게 됩니다.
