<!-- 원문: https://docs.langchain.com/langsmith/fleet/mcp-framework | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Tool Server

LangSmith Tool Server는 내장된 인증과 인가를 갖춘 도구를 빌드하고 배포하기 위한 독립형 MCP 프레임워크입니다. 다음을 하려는 경우 Tool Server를 사용하세요.

- [OAuth](#oauth-for-third-party-apis)를 사용하여 서드파티 API를 호출하는 [사용자 지정 도구 만들기](#create-a-custom-toolkit)
- (Fleet 외부에서) 직접 빌드하는 에이전트를 위한 [MCP 게이트웨이 빌드하기](#use-as-an-mcp-gateway)

!!! note

    [Fleet](index.md)을 사용한다면 Tool Server와 직접 상호작용할 필요가 없습니다. Fleet은 [기본 제공 도구](tools.md)를 제공하며 Tool Server 설정 없이 [원격 MCP 서버](remote-mcp-servers.md)를 지원합니다.

    다만 연결된 도구 서버 인스턴스를 MCP 서버로 구성할 수 있으며, 이렇게 하면 에이전트에서 사용자 지정 MCP 서버를 사용할 수 있습니다.

시작하려면 [PyPI 패키지](https://pypi.org/project/langsmith-tool-server/)를 다운로드하세요.

## 사용자 지정 툴킷 만들기

LangSmith Tool Server와 LangChain CLI를 설치합니다.

```bash
pip install langsmith-tool-server
pip install langchain-cli-v2
```

새 툴킷을 만듭니다.

```bash
langchain tools new my-toolkit
cd my-toolkit
```

그러면 다음 구조의 툴킷이 만들어집니다.

```
my-toolkit/
├── pyproject.toml
├── toolkit.toml
└── my_toolkit/
    ├── __init__.py
    ├── auth.py
    └── tools/
        ├── __init__.py
        └── ...
```

`@tool` 데코레이터를 사용하여 도구를 정의합니다. 도구 스키마, 반환값, 오류 처리, `ToolRuntime`에 대한 자세한 내용은 [도구 가이드](https://docs.langchain.com/oss/python/langchain/tools)를 참고하세요.

```python
from langsmith_tool_server import tool

@tool
def hello(name: str) -> str:
    """Greet someone by name."""
    return f"Hello, {name}!"

@tool
def add(x: int, y: int) -> int:
    """Add two numbers."""
    return x + y

TOOLS = [hello, add]
```

서버를 실행합니다.

```bash
langchain tools serve
```

도구 서버가 `http://localhost:8000`에서 시작됩니다.

## MCP 프로토콜로 도구 호출하기

다음은 사용 가능한 도구를 나열하고 `add` 도구를 호출하는 예시입니다.

```python
import asyncio
import aiohttp

async def mcp_request(url: str, method: str, params: dict = None):
    async with aiohttp.ClientSession() as session:
        payload = {"jsonrpc": "2.0", "method": method, "params": params or {}, "id": 1}
        async with session.post(f"{url}/mcp", json=payload) as response:
            return await response.json()

async def main():
    url = "http://localhost:8000"

    tools = await mcp_request(url, "tools/list")
    print(f"Tools: {tools}")

    result = await mcp_request(url, "tools/call", {"name": "add", "arguments": {"a": 5, "b": 3}})
    print(f"Result: {result}")

asyncio.run(main())
```

## MCP 게이트웨이로 사용하기

LangSmith Tool Server는 여러 MCP 서버의 도구를 단일 엔드포인트로 집계하는 MCP 게이트웨이 역할을 할 수 있습니다. `toolkit.toml`에서 MCP 서버를 구성합니다.

```toml
[toolkit]
name = "my-toolkit"
tools = "./my_toolkit/__init__.py:TOOLS"

[[mcp_servers]]
name = "weather"
transport = "streamable_http"
url = "http://localhost:8001/mcp/"

[[mcp_servers]]
name = "math"
transport = "stdio"
command = "python"
args = ["-m", "mcp_server_math"]
```

연결된 MCP 서버의 모든 도구는 서버의 `/mcp` 엔드포인트를 통해 노출됩니다. 충돌을 피하기 위해 MCP 도구에는 서버 이름이 접두사로 붙습니다(예: `weather_get_forecast`, `math_add`).

## 인증

### 서드파티 API용 OAuth

서드파티 API(Google, GitHub, Slack 등)에 접근해야 하는 도구에는 Agent Auth와 함께 OAuth 인증을 사용할 수 있습니다.

도구에서 OAuth를 사용하기 전에 LangSmith 워크스페이스 설정에서 OAuth 제공자를 구성해야 합니다. 설정 방법은 [OAuth 제공자 등록하기](remote-mcp-servers.md#register-an-oauth-provider)를 참고하세요.

구성한 후 도구 데코레이터에 `auth_provider`를 지정합니다.

```python
from langsmith_tool_server import tool, Context
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

@tool(
    auth_provider="google",
    scopes=["https://www.googleapis.com/auth/gmail.readonly"],
    integration="gmail"
)
async def read_emails(context: Context, max_results: int = 10) -> str:
    """Read recent emails from Gmail."""
    credentials = Credentials(token=context.token)
    service = build('gmail', 'v1', credentials=credentials)
    # ... Gmail API calls
    return f"Retrieved {max_results} emails"
```

`auth_provider`가 있는 도구는 다음을 충족해야 합니다.

- 첫 번째 매개변수로 `context: Context`를 둡니다
- 스코프를 하나 이상 지정합니다
- `context.token`을 사용하여 인증된 API 호출을 수행합니다

### 사용자 지정 요청 인증

사용자 지정 인증을 사용하면 요청을 검증하고 ID 제공자와 통합할 수 있습니다. `auth.py` 파일에 인증 핸들러를 정의합니다.

```python
from langsmith_tool_server import Auth

auth = Auth()

@auth.authenticate
async def authenticate(authorization: str = None) -> dict:
    """Validate requests and return user identity."""
    if not authorization or not authorization.startswith("Bearer "):
        raise auth.exceptions.HTTPException(
            status_code=401,
            detail="Unauthorized"
        )

    token = authorization.replace("Bearer ", "")
    # Validate token with your identity provider
    user = await verify_token_with_idp(token)

    return {"identity": user.id}
```

핸들러는 모든 요청에서 실행되며 `identity`(및 선택적으로 `permissions`)가 포함된 딕셔너리를 반환해야 합니다.
