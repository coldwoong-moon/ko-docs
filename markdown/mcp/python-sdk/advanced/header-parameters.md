<!-- 원문: https://py.sdk.modelcontextprotocol.io/advanced/header-parameters/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 헤더 매개변수

대부분의 서버에는 이 기능이 필요하지 않습니다.

서버 앞단의 게이트웨이나 로드 밸런서는 본문을 파싱하지 않고 읽을 수 있는 정보로만 라우팅할 수 있습니다. 도구 인자에 `x-mcp-header`를 표시하면 `2026-07-28` **[프로토콜 버전](../protocol-versions.md)**을 사용하는 클라이언트가 그 값을 HTTP 헤더로도 보냅니다.

## 인자에 표시하기

표시는 인자의 JSON Schema에 키 하나를 추가하면 됩니다. `MCPServer`에서는 `Field`가 이 키를 넣어 줍니다.

```python title="server.py" hl_lines="13"
from typing import Annotated

from pydantic import Field

from mcp.server import MCPServer

mcp = MCPServer("Bookshop")


@mcp.tool()
def check_stock(
    title: str,
    region: Annotated[str, Field(json_schema_extra={"x-mcp-header": "Region"})],
) -> str:
    """Count the copies of a book in one region's warehouses."""
    return f"{title}: 3 copies in {region}."
```

* `2026-07-28` 버전의 Streamable HTTP에서는 클라이언트가 본문과 함께 `Mcp-Param-Region`을 보내고, 서버는 두 값이 일치하지 않는 호출을 거부합니다.
* 도구 목록을 조회하지 않은 클라이언트는 표시를 본 적이 없으므로 헤더를 보내지 않고, 호출은 거부됩니다. 이때 이 SDK의 `Client`는 도구 목록을 조회한 뒤 호출을 한 번 다시 보내므로, 목록을 먼저 조회해도 왕복 한 번이 줄어들 뿐입니다.
* 그 밖의 연결은 모두 이 어노테이션을 무시합니다.

함수는 바뀌지 않습니다. `region`은 여전히 인자로 전달됩니다.

## 표시할 수 있는 대상

`str`, `int`, `bool` 인자에 표시할 수 있습니다. 그 밖의 타입은 도구를 등록할 때 `InvalidSignature` 예외와 함께 거부됩니다.

타입이 하나로 정해지지 않는 `str | None`도 거부 대상입니다. 선택적 인자는 pydantic의 `WithJsonSchema`로 스키마를 직접 명시해야 합니다.

```python
region: Annotated[str | None, WithJsonSchema({"type": "string", "x-mcp-header": "Region"})] = None
```

## 저수준 `Server`에서 사용하기

여기서는 `input_schema`를 직접 작성하므로 키를 바로 넣으면 됩니다.

```python title="server.py" hl_lines="18"
from mcp.server import Server, ServerRequestContext
from mcp.types import (
    CallToolRequestParams,
    CallToolResult,
    ListToolsResult,
    PaginatedRequestParams,
    TextContent,
    Tool,
)

CHECK_STOCK = Tool(
    name="check_stock",
    description="Count the copies of a book in one region's warehouses.",
    input_schema={
        "type": "object",
        "properties": {
            "title": {"type": "string"},
            "region": {"type": "string", "x-mcp-header": "Region"},
        },
        "required": ["title", "region"],
    },
)


async def list_tools(ctx: ServerRequestContext, params: PaginatedRequestParams | None) -> ListToolsResult:
    return ListToolsResult(tools=[CHECK_STOCK])


async def call_tool(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:
    args = params.arguments or {}
    text = f"{args['title']}: 3 copies in {args['region']}."
    return CallToolResult(content=[TextContent(type="text", text=text)])


server = Server("Bookshop", on_list_tools=list_tools, on_call_tool=call_tool)
app = server.streamable_http_app()
```

* 어노테이션은 자동으로 검사되지 않습니다. 잘못된 어노테이션도 그대로 제공되며, `2026-07-28` 클라이언트는 해당 도구를 목록에서 제외합니다.

### 이름으로 스키마 조회하기

SDK가 헤더를 검사하려면 호출을 디스패치하기 전에 도구의 입력 스키마가 필요합니다. `get_tool_input_schema`가 없으면 표시된 도구가 있든 없든, 인자가 있는 호출마다 `on_list_tools` 핸들러를 실행해 스키마를 가져옵니다.

```python title="server.py" hl_lines="26 39-41 48"
from typing import Any

from mcp.server import Server, ServerRequestContext
from mcp.types import (
    CallToolRequestParams,
    CallToolResult,
    ListToolsResult,
    PaginatedRequestParams,
    TextContent,
    Tool,
)

CHECK_STOCK = Tool(
    name="check_stock",
    description="Count the copies of a book in one region's warehouses.",
    input_schema={
        "type": "object",
        "properties": {
            "title": {"type": "string"},
            "region": {"type": "string", "x-mcp-header": "Region"},
        },
        "required": ["title", "region"],
    },
)

TOOLS = {CHECK_STOCK.name: CHECK_STOCK}


async def list_tools(ctx: ServerRequestContext, params: PaginatedRequestParams | None) -> ListToolsResult:
    return ListToolsResult(tools=list(TOOLS.values()))


async def call_tool(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:
    args = params.arguments or {}
    text = f"{args['title']}: 3 copies in {args['region']}."
    return CallToolResult(content=[TextContent(type="text", text=text)])


def tool_input_schema(name: str) -> dict[str, Any] | None:
    tool = TOOLS.get(name)
    return tool.input_schema if tool else None


server = Server(
    "Bookshop",
    on_list_tools=list_tools,
    on_call_tool=call_tool,
    get_tool_input_schema=tool_input_schema,
)
app = server.streamable_http_app()
```

* 이미 가지고 있는 정보로 답하려면 이 함수를 전달하세요.
* 검사할 내용이 없는 도구라면 `None`을 반환하세요.

## 요약

* 도구 인자에 `x-mcp-header`를 표시하면 `2026-07-28` 클라이언트가 그 값을 `Mcp-Param-*` HTTP 헤더로도 보냅니다.
* 서버는 헤더와 본문이 일치하지 않는 호출을 거부합니다.
* `str`, `int`, `bool` 인자에만 표시할 수 있습니다. 그 밖의 타입이면 `MCPServer`가 `InvalidSignature`를 발생시킵니다.
* 저수준 `Server`는 아무것도 검사하지 않으며, 클라이언트는 어노테이션이 잘못된 도구를 제외합니다.
* `get_tool_input_schema`를 사용하면 저수준 `Server`가 호출마다 `on_list_tools`를 실행하지 않습니다.

직접 작성하는 `Server` API의 나머지 내용은 **[저수준 Server](low-level-server.md)**에서 확인하세요.
