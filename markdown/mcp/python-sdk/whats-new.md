<!-- 원문: https://py.sdk.modelcontextprotocol.io/whats-new/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# v2에서 달라진 점

v2에서는 두 가지 변화가 동시에 일어났습니다. 먼저 **SDK를 새로 만들었습니다**. 클라이언트와 서버 모두 새 엔진 위에서 동작하고, `Client`를 정식으로 제공하며, 여러 이름이 바뀌어 v1 코드베이스는 첫 임포트부터 그 영향을 받습니다. 그리고 **프로토콜이 바뀌었습니다**. v2는 MCP 2026-07-28 리비전을 사용합니다. 이 리비전에서는 연결 핸드셰이크, 세션, 서버가 시작하는 요청이 모두 제거되지만, 기존 클라이언트도 계속 사용할 수 있습니다.

이 페이지에서는 두 가지 변화를 모두 둘러봅니다. 주요 변경 사항마다 섹션이 하나씩 있고, 각 섹션 끝에서 해당 주제를 다루는 페이지를 안내합니다. 이 페이지는 포팅 설명서가 아닙니다. 그 역할은 호환성을 깨는 모든 변경 사항을 변경 전후 코드와 함께 정리한 **[마이그레이션 가이드](migration.md)**가 합니다.

!!! note "v2가 안정 버전입니다"
    `pip install mcp`를 실행하면 2.x가 설치되며, 그대로 복사해 쓸 수 있는 설치 명령은
    **[설치](get-started/installation.md)**에 있습니다. v2에서 동작하지 않거나, 예상과 다르거나, 작업을 더디게 하는 부분이 있다면
    [알려 주세요](https://github.com/modelcontextprotocol/python-sdk/issues/new?template=v2-feedback.yaml).

## SDK: v1에서 v2로

### `FastMCP`는 이제 `MCPServer`

고수준 서버 클래스와 그 모듈의 이름이 바뀌었습니다. 이전 임포트 경로는 사용 중단된 것이 아니라 사라졌으므로 모든 v1 서버가 가장 먼저 부딪히는 변경입니다.

```python
from mcp.server import MCPServer  # v1: from mcp.server.fastmcp import FastMCP

mcp = MCPServer("Demo")  # v1: FastMCP("Demo")
```

데코레이터로 만든 서버라면 이것이 포팅의 대부분이기도 합니다. `@mcp.tool()`, `@mcp.resource()`, `@mcp.prompt()`는 v1에서 받던 것을 그대로 받으며(`@mcp.resource()`에는 선택적 `security=` 키워드가, `@mcp.prompt()`에는 선택적 `meta=`가 추가됨), 입력 스키마는 여전히 타입 힌트에서 만들어집니다. 주변적인 변경으로는, `mcp.server.fastmcp.*` 아래의 모든 것이 이제 `mcp.server.mcpserver.*` 아래에 있고, `ctx.fastmcp`는 `ctx.mcp_server`이며, `get_context()`는 사라졌고(대신 `ctx: Context` 매개변수를 선언함), 예외 기본 클래스 `FastMCPError`는 `MCPServerError`입니다. 임포트 표는 **[마이그레이션 가이드](migration.md#fastmcp-renamed-to-mcpserver)**에 있습니다.

### `Resolve`: 사용자에게 입력을 요청하는 새로운 방법

도구에 필요한 모든 것이 모델에서 와야 하는 것은 아닙니다. v2에 새로 추가된 기능으로, `Resolve(fn)`으로 어노테이션을 추가한 도구 매개변수는 모델에 보이지 않게 직접 작성한 함수로 채워지며, 그 함수는 `Elicit(...)`을 반환해 사용자에게 질문을 표시할 수 있습니다. 호출 중에 클라이언트에서 무엇이든 얻는 데 권장되는 방법입니다. SDK는 연결이 지원하는 메커니즘(레거시 클라이언트에는 실시간 사용자 입력 요청, 2026-07-28에서는 다중 왕복)으로 질문을 전달하므로, 하나의 도구 본문으로 두 세대를 모두 처리합니다. 해당 페이지는 **[의존성](handlers/dependencies.md)**입니다.

!!! note "참고"
    필요하면 다른 두 가지 형태도 여전히 사용할 수 있습니다. `ctx.elicit()`은 레거시 연결의
    클라이언트에서 계속 동작하고(**[사용자 입력 요청](handlers/elicitation.md)**), 핸들러가 직접
    `InputRequiredResult`를 반환하고 라운드를 수동으로 진행할 수도 있습니다. 2026-07-28에서는
    샘플링 요청과 루트 요청도 이 방식으로 전달됩니다(**[다중 왕복 요청](handlers/multi-round-trip.md)**).

### 일급 `Client`

v1은 세 겹의 중첩된 계층을 제공했습니다. 원시 스트림을 산출하는 트랜스포트 컨텍스트 매니저, 이를 감싼 `ClientSession`, 직접 호출하는 `await session.initialize()`입니다. v2에는 객체가 하나입니다.

```python title="client.py" hl_lines="7-11"
import anyio

from mcp import Client


async def main() -> None:
    async with Client("http://localhost:8000/mcp") as client:
        print(client.server_info)
        print(client.server_capabilities)
        print(client.protocol_version)
        print(client.instructions)


if __name__ == "__main__":
    anyio.run(main)
```

`Client`는 URL(Streamable HTTP), `StdioServerParameters`(stdio 서브프로세스), `sse_client(...)` 같은 그 밖의 트랜스포트 컨텍스트 매니저, 또는 테스트에서는 서버 객체 자체(메모리 내, 트랜스포트 없음)를 받습니다. `async with`에 진입하면 서버가 어느 세대를 사용하든 연결하고 프로토콜 버전을 협상합니다. 그 뒤에는 `client.server_capabilities`와 `client.protocol_version`을 바로 사용할 수 있고, 서버가 자신을 식별하면 `client.server_info`도 사용할 수 있습니다(2026 세대에서는 신원이 선택 사항이므로 이제 `Implementation | None`임). v1에서 등록한 샘플링 콜백과 사용자 입력 요청 콜백은 여전히 동작하며(본문에는 이 페이지의 다른 모든 것과 같은 snake_case 어트리뷰트 이름 변경이 적용됨), 이제 2026 방식의 결과 안의 요청(아래)에도 답하고, 한 번에 하나씩이 아니라 동시에 실행됩니다. 저수준 인터페이스를 원하는 경우를 위해 `ClientSession`은 여전히 그 아래에 있으며 `client.session`으로 얻을 수 있습니다. 이 역시 변경되었으므로(새 디스패처 엔진에서 실행되고 일부 시그니처가 바뀜) 저수준으로 내려가기 전에 **[마이그레이션 가이드](migration.md#clientsession-now-runs-on-jsonrpcdispatcher-basesession-removed)**를 읽으세요.

**[클라이언트](client/index.md)**에서 이를 소개하고, **[클라이언트 트랜스포트](client/transports.md)**에서 네 가지 연결 형태를, **[클라이언트 콜백](client/callbacks.md)**에서 콜백 자체를 다루며, **[테스트](get-started/testing.md)**에서 v1의 `create_connected_server_and_client_session()` 헬퍼를 대체하는 메모리 내 패턴을 보여 줍니다.

### 이름만 바뀐 것이 아니라 다시 만들어진 저수준 `Server`

JSON-RPC 계층에서 작업한다면 v2에서 "모든 것이 달라진" 부분입니다. 다음은 도구가 하나인 같은 서버를 두 방식으로 작성한 것입니다. 표시를 클릭하면 무엇이 옮겨졌는지 볼 수 있습니다.

<!-- The v1 fence cannot be a tested docs_src file (nothing in CI can import the
1.x SDK). Its ground truth: this exact code was run verbatim against a real
mcp==1.28.1 install. If you edit it, re-validate it against 1.x. -->

```python title="v1"
from typing import Any

import mcp.types as types
from mcp.server.lowlevel import Server

server = Server("Bookshop")


@server.list_tools()  # (1)!
async def list_tools() -> list[types.Tool]:
    return [  # (2)!
        types.Tool(
            name="search_books",
            description="Search the catalog by title or author.",
            inputSchema={  # (3)!
                "type": "object",
                "properties": {"query": {"type": "string"}},
                "required": ["query"],
            },
        )
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict[str, Any]) -> list[types.ContentBlock]:  # (4)!
    if name != "search_books":
        raise ValueError(f"Unknown tool: {name}")  # (5)!
    ctx = server.request_context  # (6)!
    return [types.TextContent(type="text", text=f"Found 3 books matching {arguments['query']!r}.")]  # (7)!
```

1. 핸들러는 서버가 만들어진 뒤 언제든지 데코레이터(괄호를 붙여 호출함)로 등록합니다.
2. 순수한 `list[Tool]`을 반환하면 SDK가 `ListToolsResult`로 래핑합니다.
3. 필드는 Python에서 camelCase이고, 스키마는 **강제됩니다**. SDK는 함수가 실행되기 전에 스키마를 기준으로 `call_tool` 인수를 jsonschema로 검증하므로 아래의 `arguments["query"]`가 안전합니다.
4. 하나의 `call_tool` 핸들러가 모든 도구를 처리하며, 도구 이름과 이미 검증된 인수를 풀어서 받습니다. 인수는 절대 `None`이 아닙니다.
5. v1 도구는 예외를 발생시켜 실패를 알립니다. 모든 예외를 잡아 `str(e)`를 텍스트로 하는 `CallToolResult(isError=True)`로 반환하므로, 호출한 모델이 이 메시지를 읽고 재시도할 수 있습니다.
6. 컨텍스트는 요청 중에 서버 객체를 통해 접근하는 암시적 ContextVar에서 가져옵니다.
7. 순수한 콘텐츠 블록은 자동으로 `CallToolResult`로 래핑됩니다.

```python title="v2"
from mcp import MCPError
from mcp.server import Server, ServerRequestContext
from mcp.types import (
    INVALID_PARAMS,
    CallToolRequestParams,
    CallToolResult,
    ListToolsResult,
    PaginatedRequestParams,
    TextContent,
    Tool,
)

SEARCH_BOOKS = Tool(
    name="search_books",
    description="Search the catalog by title or author.",
    input_schema={  # (1)!
        "type": "object",
        "properties": {"query": {"type": "string"}},
        "required": ["query"],
    },
)


async def list_tools(ctx: ServerRequestContext, params: PaginatedRequestParams | None) -> ListToolsResult:  # (2)!
    return ListToolsResult(tools=[SEARCH_BOOKS])  # (3)!


async def call_tool(ctx: ServerRequestContext, params: CallToolRequestParams) -> CallToolResult:  # (4)!
    if params.name != "search_books":
        raise MCPError(INVALID_PARAMS, f"Unknown tool: {params.name}")  # (5)!
    args = params.arguments or {}  # (6)!
    text = f"Found 3 books matching {args['query']!r}."
    return CallToolResult(content=[TextContent(type="text", text=text)])  # (7)!


server = Server("Bookshop", on_list_tools=list_tools, on_call_tool=call_tool)  # (8)!
```

1. 필드는 이제 snake_case이고, 스키마는 **알리기만 하고 적용되지 않습니다**. 핸들러가 실행되기 전에 인수를 검사하는 것이 없습니다.
2. 모든 핸들러의 형태가 같습니다. `async (ctx, params) -> result`입니다. 컨텍스트가 첫 번째 인수이며(`ctx.session`, `ctx.request_id`, `ctx.protocol_version`이 여기에 있음), `server.request_context`가 이곳으로 옮겨졌습니다.
3. 전체 `ListToolsResult`를 직접 만듭니다. 순수한 리스트를 반환하면 이제 SDK가 래핑하지 않고 서버 측 `TypeError`가 발생합니다.
4. 타입이 지정된 params가 들어가고(`params.name`, `params.arguments`) 전체 결과가 나옵니다. 아무것도 자동으로 풀거나, 래핑하거나, 변환하지 않습니다.
5. 검사는 같지만 동작이 다릅니다. 여기서 `ValueError`는 모델에 불투명한 `-32603`으로 전달되므로(아래 참고), 의도적인 전송 오류는 `MCPError`로 발생시킵니다. 이 예외는 코드와 메시지가 그대로 전달되며, 이 텍스트가 있는 `-32602`는 알 수 없는 도구에 대해 명세가 정한 답입니다.
6. `params.arguments`는 `None`일 수 있습니다. v1은 코드가 보기 전에 기본값을 `{}`로 설정했습니다. 핸들러 앞에 유효성 검사가 없으므로 이 줄은 반드시 필요합니다.
7. 여기서 발생한 예상하지 못한 예외는 **정제된** 프로토콜 오류인 `-32603` `"Internal server error"`가 됩니다. 모델은 메시지를 절대 보지 못합니다. 모델이 읽고 대응해야 하는 실패에는 `CallToolResult(is_error=True, ...)`를 반환하세요.
8. 핸들러는 생성자 인수이므로 서버의 인터페이스는 만들어지는 순간 완성됩니다. `add_request_handler()`는 생성 후에 사용하는 비상구이자 사용자 정의 메서드로 가는 문입니다.

이 예제가 곧 패턴입니다. 더 일반적으로 말하면, 모든 핸들러는 타입이 지정된 params를 받고 전체 결과 타입을 내보내는 같은 형태이고, 도구 인수에 대한 이전의 jsonschema 검사는 사라졌으며, 예외는 프로토콜 오류이고 절대 `is_error=True` 도구 결과가 아니며, 암시적 `server.request_context` ContextVar는 사라졌습니다. 벤더 네임스페이스를 사용하는 사용자 정의 메서드는 `add_request_handler(method, params_type, handler)`를 통해 일급으로 지원되며, 핸들러가 실행되기 전에 들어오는 params를 모델을 기준으로 검증합니다. 그리고 (의도적으로 잠정적이라고 표시된) `middleware` 리스트가 들어오는 모든 메시지를 감싸, 사람들이 재정의하던 비공개 `_handle_*` 메서드를 대체합니다.

내부적으로 v1의 `BaseSession` 수신 루프는 이제 클라이언트와 서버가 공유하는 디스패처 엔진으로 대체되었으며, 이것이 이 페이지의 여러 사항을 동시에 가능하게 합니다. 하나의 `Server` 객체가 두 프로토콜 세대를 모두 처리하고, `Client(server)`는 JSON-RPC 프레이밍 없이 프로세스 안에서 디스패치하며, 타임아웃된 클라이언트 요청은 이제 실제로 서버 측 핸들러를 취소합니다.

해당 페이지는 **[저수준 Server](advanced/low-level-server.md)**이며, **[마이그레이션 가이드](migration.md#lowlevel-server-decorator-based-handlers-replaced-with-constructor-on_-params)**에서 제거된 모든 훅을 살펴봅니다. `MCPServer` 아래로 내려간 적이 없다면 이 내용은 영향을 주지 않습니다.

### `mcp-types`로 옮겨진 전송 타입과 snake_case 필드

프로토콜 타입은 이제 자체 배포판인 `mcp-types`에 있습니다. pydantic과 typing-extensions 외에는 아무것도 의존하지 않으므로, 게이트웨이, 프록시, 코드 생성기가 HTTP 스택을 설치하지 않고도 MCP의 전송 형태를 사용할 수 있습니다. 이러한 프로젝트는 `mcp-types`를 설치하고 `mcp_types`를 임포트합니다. `mcp` 자체는 정확한 버전으로 이 패키지에 의존하고 이를 다시 노출하므로, SDK에 의존하는 코드는 계속 `import mcp.types as types`와 `from mcp.types import Tool`(모든 이름이 같은 객체인 영구 별칭)을 작성하고 실제 의존성인 `mcp` 하나만 선언하면 됩니다. 실제로 의존하는 패키지를 통해 임포트하는 것이 기본 원칙입니다.

이 타입에서 모든 Python 어트리뷰트는 이제 snake_case입니다. `result.is_error`, `tool.input_schema`, `listing.next_cursor`와 같습니다. 전송되는 JSON은 이전과 똑같이 camelCase이며 어트리뷰트 표기만 바뀌었습니다. 더 엄격한 기본값 두 가지도 함께 적용됩니다. 알 수 없는 필드는 왕복되지 않고 무시되며(추가 항목은 `_meta`에 넣음), 양쪽 모두 협상한 프로토콜 버전을 기준으로 트래픽의 유효성을 검사합니다. 이름 변경 표는 **[마이그레이션 가이드](migration.md#field-names-changed-from-camelcase-to-snake_case)**를 참고하세요.

### `run()`으로 옮겨진 트랜스포트 설정

`MCPServer(...)`는 이름, 지침, lifespan, 인증처럼 서버가 *무엇인지*에 관한 것입니다. *어떻게 제공되는지*는 이제 `run()`과 앱 빌더에 속하며, `host`, `port`, `stateless_http`, `json_response`, 엔드포인트 경로, `transport_security`가 이곳으로 옮겨졌습니다(`MCPServer("x", port=9000)`은 `TypeError`임). 오버로드는 트랜스포트별로 타입이 지정되어 있어 `stdio`와 `streamable-http`가 각각 어떤 옵션을 받는지 편집기가 알려 줍니다. 알아 둘 만한 제거 사항이 하나 있습니다. `mount_path`는 사라졌으며, 접두사 아래에서 제공하는 지원되는 방법은 ASGI 앱을 마운트하는 것입니다.

**[서버 실행하기](run/index.md)**에서 옵션을, **[기존 앱에 추가하기](run/asgi.md)**에서 마운트를 다룹니다.

### HTTP를 통한 더 빠른 도구 호출

v2 서버는 v1 서버보다 Streamable HTTP에서 초당 더 많은 도구 호출을 처리합니다.

| 서버 설정 | v1.30.0 | v2.4.0 | 속도 향상 |
| --- | --- | --- | --- |
| 기본값 | 초당 670회 호출 | 초당 960회 호출 | 1.4배 |
| `stateless_http=True, json_response=True` | 초당 550회 호출 | 초당 1,230회 호출 | 2.2배 |

이 수치는 프로토콜 버전 2025-11-25로 두 정수를 더하는 도구를 호출하는 로컬 클라이언트 하나에서 측정했습니다. 도구 자체에 걸리는 시간이 길수록 속도 향상은 작아집니다.

### 임포트 오류 없이 바뀌는 동작

이름 변경은 스스로 드러납니다. 다음은 그렇지 않습니다.

* **동기 함수는 워커 스레드에서 실행됩니다.** `def` 도구(또는 리소스, 프롬프트, 리졸버)는 더 이상 이벤트 루프를 막지 않습니다. 대신 본문이 더 이상 이벤트 루프 스레드 *에서* 실행되지 않으며, 이는 특정 스레드에 묶인 코드에 중요합니다. `async def` 핸들러는 그대로입니다. **[마이그레이션 가이드](migration.md#sync-handler-functions-now-run-on-a-worker-thread)**.
* **도구 안에서 발생한 `MCPError`(v1의 `McpError`)는 이제 프로토콜 오류입니다.** 모델은 이를 절대 보지 못합니다. 다른 모든 예외는 여전히 `is_error=True` 결과가 되지만, `ToolError`의 메시지만 모델에 전달됩니다. 그 밖의 예외는 이제 `Error executing tool <name>`으로 표시되고 트레이스백은 서버 로그에 있습니다. 구분 기준은 **[오류 처리](servers/handling-errors.md)**에 있습니다.
* **결과는 나가기 전에 유효성 검사를 거칩니다.** `input_schema`가 `{}`인 직접 만든 `Tool`은 이제 `tools/list`에서 실패합니다(명세는 `"type": "object"`를 요구함). `@mcp.tool()`로 만든 서버에서는 SDK가 스키마를 작성하므로 이런 일이 없습니다.
* **클라이언트는 받은 것의 유효성을 검사합니다.** `list_tools()`와 `call_tool()`은 협상된 프로토콜 버전을 기준으로 서버의 응답을 검사하므로, v1의 관대한 파싱이 허용하던 완전히 유효하지는 않은 서버에서 이제 `pydantic.ValidationError`가 발생합니다. 직접 제어하지 않는 서버에 연결한다면 이런 서버를 발견하게 될 수 있습니다. 자세한 내용은 **[마이그레이션 가이드](migration.md#client-validates-inbound-traffic-against-the-protocol-schema)**에 있습니다.
* **URI 템플릿은 이제 실제 RFC 6570입니다.** `{+path}`, `{?query}` 등이 동작하고, 매칭은 느슨한 정규식 대신 정확하게 이루어지며, 추출된 값의 경로 순회는 기본적으로 거부됩니다. 더 엄격한 템플릿은 첫 번째 요청이 아니라 데코레이션 시점에 실패합니다. **[URI 템플릿](servers/uri-templates.md)**.
* **Streamable HTTP lifespan은 시작 시 한 번 실행되며**, 그 상태는 모든 세션과 요청이 공유합니다. v1에서는 세션마다 한 번, `stateless_http=True`에서는 요청마다 한 번 실행되었습니다. lifespan에서 만드는 풀과 캐시의 비용은 크게 줄어듭니다. 그곳에서 연결별 리소스를 획득하던 것은 이제 핸들러 본문으로 옮겨야 합니다. **[Lifespan](handlers/lifespan.md)**.
* **`mcp dev`와 `mcp install`은 생성하는 환경을** 설치된 SDK 버전으로 고정합니다. 두 명령 모두 새 `uv run --with ...` 환경에서 서버를 실행하는데, 이전에는 `mcp`가 개발에 사용하는 버전이 아니라 최신 안정 릴리스로 해석되었습니다. **[마이그레이션 가이드](migration.md#mcp-dev-and-mcp-install-pin-the-spawned-environment-to-your-sdk-version)**.
* **HTTP 클라이언트는 이제 `httpx`가 아니라 `httpx2`입니다.** 이 의존성 교체로 코드가 잡고 전달하는 대상이 바뀌고(`httpx2.AsyncClient`, `httpx2.ConnectError`), TLS 인증서를 검증하는 방식도 바뀝니다. `httpx2`는 certifi에 번들된 CA 목록 대신 `truststore`를 통해 운영 체제의 신뢰 저장소로 검증합니다. 대부분의 환경에서는 차이를 느끼지 못하지만, 시스템 CA 저장소가 없는 최소 컨테이너나 certifi 번들만 알고 있던 사설 CA에서는 TLS 핸드셰이크가 실패하기 시작합니다. `SSL_CERT_FILE`/`SSL_CERT_DIR`를 설정하거나 클라이언트에 `verify=ssl_context`를 전달하세요. **[마이그레이션 가이드](migration.md#httpx-and-httpx-sse-replaced-by-httpx2)**.

### 완전히 제거된 항목

다음 항목은 각각 **[마이그레이션 가이드](migration.md)**의 섹션입니다.

* 양쪽의 **WebSocket 트랜스포트**와 `mcp[ws]` extra. MCP 명세의 일부였던 적이 없습니다.
* **실험적 Tasks** API(`mcp.*.experimental`). 2026-07-28은 작업을 핵심 프로토콜에서 공식 확장으로 옮겼으며([SEP-2663](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2663)), 이 SDK는 아직 이를 구현하지 않습니다.
* 임포트 경로로서의 `mcp.shared.version`, `mcp.shared.progress`, `mcp.shared.session`(v1 `message_handler` 어노테이션이 임포트하던 `RequestResponder` 스텁 포함). (`mcp.types`는 제거되지 *않았습니다*. 독립 `mcp_types` 패키지의 영구 별칭으로 남아 있습니다.)
* 사용 중단된 `streamablehttp_client` 표기와 `streamable_http_client`의 `get_session_id` 콜백(이제 정확히 두 개의 스트림을 산출함).
* 직접적인 `(code, message, data)` 생성자를 갖춘 **`MCPError`**로 이름이 바뀐 `McpError`.
* `MCPServer.get_context()`, `mount_path=`, 저수준 `Server`의 데코레이터 메서드, ContextVar, 핸들러 딕셔너리.

## 프로토콜: 2025-11-25에서 2026-07-28로

v2는 2026-07-28 리비전을 구현하며, 두 리비전을 **모두** 동시에 지원합니다. 같은 `streamable_http_app()`(stdio 서버도 마찬가지)이 2025-11-25 이하 버전 클라이언트의 `initialize`에도, 2026-07-28 클라이언트의 요청에도 응답합니다. 설정할 것도, 바꿀 플래그도, 별도의 배포도 없습니다. 새 리비전을 지원해도 이전 리비전을 쓰는 클라이언트는 계속 동작합니다. 아래에서는 새 리비전 자체에서 달라진 점을 설명합니다.

### 핸드셰이크와 세션 없음

2026-07-28 클라이언트는 연결을 열고 협상한 뒤에 통신하는 절차를 거치지 않습니다. 모든 요청이 프로토콜 버전, 클라이언트 정보, 클라이언트 지원 기능을 `_meta`에 담아 보내며, 유일한 탐색 호출인 `server/discover`도 다른 요청과 똑같은 일반 요청입니다. `Client`는 기본 설정으로 알맞게 동작합니다. `server/discover`를 한 번 시도해 보고, 서버가 이전 버전이면 `initialize` 핸드셰이크로 전환합니다.

Streamable HTTP의 2026-07-28 경로에는 `Mcp-Session-Id`가 없으며, 운영 면에서는 이것이 가장 큰 변화입니다. **2026-07-28 요청은 특정 워커에 묶이지 않으므로** 단순한 라운드 로빈 로드 밸런서 뒤의 어느 레플리카든 응답할 수 있습니다. 주의할 점이 두 가지 있습니다. 2025-11-25 이하 버전 클라이언트(현재는 대부분의 클라이언트가 여기에 해당합니다)는 여전히 세션을 열고, v1에서 필요했던 세션 고정도 그대로 필요합니다. 이런 클라이언트에는 달라지는 것이 없습니다. 또한 **다중 왕복** 재시도가 워커 사이에서 전달해야 하는 유일한 값은 봉인된 `request_state`인데, 그 기본 키는 프로세스마다 생성되므로 수평 확장한 배포에서는 `RequestStateSecurity(keys=[...])` 객체를 전달합니다. (`stateless_http=True`는 이와 무관합니다. 2025-11-25 이하 버전 클라이언트를 지원하는 방식에만 영향을 주며, 2026-07-28 트래픽은 이 값을 전혀 읽지 않습니다. v1에서 이미 설정했다면 달라지는 것은 없습니다.)

클라이언트 쪽 내용은 **[프로토콜 버전](protocol-versions.md)**에서, 운영자용 체크리스트(Host 허용 목록, `request_state` 키, 레플리카 간 알림)는 **[배포와 확장](run/deploy.md)**에서, 양쪽 프로토콜 버전을 동시에 지원하는 방법은 **[레거시 클라이언트 지원](run/legacy-clients.md)**에서 다룹니다.

### 서버에서 클라이언트 호출 불가: 다중 왕복 요청

2026-07-28 사양부터 서버가 시작하는 요청은 모두 제거되었습니다. 푸시 입력 요청, 샘플링, `roots/list`가 여기에 해당합니다. 2026-07-28 연결에는 이런 요청을 보낼 채널이 없으므로 `ctx.elicit()`과 `ctx.session.create_message()`는 `NoBackChannelError`로 실패합니다(레거시 클라이언트에서는 여전히 동작합니다).

이를 대체하는 방식은 호출 방향을 뒤집습니다. 사용자의 입력이 필요한 도구가 질문(`InputRequiredResult`)을 **반환**하면, 클라이언트는 기존과 같은 콜백으로 답하고 그 답을 첨부해 호출을 재시도합니다. 이 루프는 `Client`가 알아서 진행합니다. 서버에서는 **[의존성](handlers/dependencies.md)**이 결과를 만들어 주므로 직접 만들 일이 거의 없습니다. 매개변수에 `Resolve(ask_quantity)` 어노테이션을 붙이면(`ask_quantity`는 직접 작성하는 평범한 함수입니다) SDK가 해당 연결이 지원하는 메커니즘으로 질문합니다. 레거시 세션에서는 실시간 사용자 입력 요청을, 2026-07-28 버전에서는 다중 왕복을 사용합니다. 도구 본문 하나로 양쪽 프로토콜 버전을 모두 지원합니다.

```python title="server.py" hl_lines="21"
from typing import Annotated

from pydantic import BaseModel

from mcp.server import MCPServer
from mcp.server.mcpserver import AcceptedElicitation, Elicit, ElicitationResult, Resolve

mcp = MCPServer("Bookshop")


class Quantity(BaseModel):
    copies: int


async def ask_quantity() -> Elicit[Quantity]:
    """Resolver: ask the user how many copies to put aside."""
    return Elicit("How many copies?", Quantity)


@mcp.tool()
async def reserve(title: str, quantity: Annotated[ElicitationResult[Quantity], Resolve(ask_quantity)]) -> str:
    """Reserve copies of a book, asking the user how many."""
    if isinstance(quantity, AcceptedElicitation):
        return f"Reserved {quantity.data.copies} of {title!r}."
    return "Nothing reserved."
```

```python title="client.py" hl_lines="14-15"
import anyio

from mcp import Client
from mcp.client import ClientRequestContext
from mcp.types import ElicitRequestParams, ElicitResult


async def answer(context: ClientRequestContext, params: ElicitRequestParams) -> ElicitResult:
    return ElicitResult(action="accept", content={"copies": 2})


async def main() -> None:
    async with (
        Client("http://localhost:8000/mcp", mode="legacy", elicitation_callback=answer) as legacy,
        Client("http://localhost:8000/mcp", elicitation_callback=answer) as modern,
    ):
        for client in (legacy, modern):
            result = await client.call_tool("reserve", {"title": "Dune"})
            print(client.protocol_version, result.structured_content)


if __name__ == "__main__":
    anyio.run(main)
```

이 두 파일에 핵심이 모두 담겨 있습니다. 서버 하나에 `Resolve` 기반 도구가 하나 있고, 레거시 클라이언트와 2026-07-28 클라이언트가 모두 실행 중인 같은 서버에서 답을 받습니다(두 파일은 **[레거시 클라이언트 지원](run/legacy-clients.md)**에서 차례로 설명합니다). **[다중 왕복 요청](handlers/multi-round-trip.md)**에서는 메커니즘(SDK가 대신 봉인하고 검증하는 `request_state` 포함)을 설명하고, **[사용자 입력 요청](handlers/elicitation.md)**에서는 질문하는 방법을 다룹니다.

!!! warning "포팅한 v1 서버의 동작이 달라지는 유일한 지점입니다"
    직접 작성한 테스트에서 가장 먼저 드러납니다. `Client(mcp)`는 기본적으로 v2 서버와 2026-07-28 버전으로
    협상하므로, `ctx.elicit()`을 호출하는 도구는 v1에서 통과하던 테스트에서 실패합니다. 질문을
    `Resolve(...)` 매개변수(프로토콜 버전과 무관하게 동작)로 옮기거나, 푸시 동작이 정말로 필요하다면 테스트 클라이언트를
    `mode="legacy"`로 고정하세요.

### 루트, 샘플링, 프로토콜 로깅 지원 중단 예정 및 `ping` 제거

[SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577)에 따라 모든 프로토콜 버전에서 세 가지 **지원 기능** 전체가 지원 중단 예정이 되었습니다. 루트, 샘플링, MCP 수준 로깅(`ctx.info()` 등)입니다. 이는 앞에서 설명한 역방향 채널이 없어진 것과는 별개의 문제입니다. 지원 중단 예정은 권고일 뿐이어서 2025-11-25 이하 버전 세션에서는 모든 것이 계속 동작하고, 실제로 주고받는 메시지도 달라지지 않습니다. 눈에 띄는 변화는 `MCPDeprecationWarning`입니다. 이 경고는 `UserWarning`이어서 기본적으로 출력되므로, 업그레이드 후 `ctx.info(...)`를 처음 호출할 때 보게 됩니다.

`ping`은 더 엄격합니다. 지원 중단 예정이 아니라 프로토콜에서 제거되었습니다. 지원 중단 예정 기능의 독립 메서드 중 `logging/setLevel`과 클라이언트의 `notifications/roots/list_changed` 두 가지도 2026-07-28 사양부터 마찬가지로 제거되었으며, 진행 상황 알림은 이제 서버에서 클라이언트로만 보냅니다.

**[지원 중단 예정 기능](deprecated.md)**에는 전체 표와 기능별 대안이 있으며, 레거시 클라이언트를 지원하는 동안 로그에서 경고를 숨기고 싶을 때 쓸 한 줄짜리 필터도 있습니다.

### 하나의 스트림으로 통합된 변경 알림

2026-07-28 사양부터 독립 HTTP GET 스트림과 `resources/subscribe`는 `subscriptions/listen`으로 대체됩니다. 클라이언트는 오래 유지되는 스트림 하나를 열고 원하는 알림 종류를 지정합니다. `MCPServer`는 이 메서드를 기본적으로 처리합니다. 알림은 `await ctx.notify_resource_updated(uri)`(그 밖에 `notify_tools_changed()` 등)로 발행하고, 미들웨어는 호출자별로 listen 요청을 거부할 수 있으며, 다중 레플리카 배포에서는 공유 `SubscriptionBus`를 연결합니다. 클라이언트에서는 `async with client.listen(...)`으로 스트림을 엽니다. 필터를 키워드 인자로 전달하면 타입이 지정된 변경 이벤트가 돌아오며, `sub.honored`에는 그중 서버가 전달하기로 한 항목이 담깁니다.

발행과 요청 처리는 **[구독](handlers/subscriptions.md)**에서, 수신하는 쪽은 **[클라이언트 섹션의 구독 페이지](client/subscriptions.md)**에서, 버스는 **[배포와 확장](run/deploy.md)**에서 다룹니다.

### 나머지 변경 사항 훑어보기

* **신원 정보는 선택적인 메시지별 메타데이터입니다.** 요청 쪽 `_meta`의 `clientInfo` 키는 선택 사항이고(필수인 두 키는 `protocolVersion` + `clientCapabilities`입니다), `serverInfo`는 `server/discover` 결과 본문에서 빠졌습니다. 대신 서버가 모든 2026-07-28 결과의 `_meta`에 이 정보를 붙입니다([사양 #3002](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3002)). SDK는 항상 신원 정보를 붙입니다. 서버가 신원을 밝히지 않으면(예를 들어 미들웨어가 키를 제거한 경우) `client.server_info`는 `None`입니다. 실제로 주고받는 메시지에 담긴 신원 정보는 **[저수준 Server](advanced/low-level-server.md)**에서 볼 수 있습니다.
* **본문을 파싱하지 않고도 요청을 라우팅할 수 있습니다.** 2026-07-28 HTTP 요청에는 `Mcp-Method`가 담깁니다(도구 성격의 호출 세 가지에는 `Mcp-Name`도 담깁니다). 도구 입력 스키마에서 `x-mcp-header` 어노테이션을 붙인 속성은 `Mcp-Param-*` 헤더에도 복사되고, 서버가 두 값을 대조합니다([SEP-2243](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2243)). 게이트웨이와 요청 속도 제한기는 헤더만으로 라우팅할 수 있습니다. 인자에 표시하는 방법은 **[헤더 매개변수](advanced/header-parameters.md)**에서 보여 줍니다.
* **결과에 캐시 힌트가 담깁니다.** 목록 결과와 읽기 결과는 `ttlMs`와 `cacheScope`를 선언합니다([SEP-2549](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2549)). `cache_hints=` 인자로 메서드별로 설정하면 `Client`가 내장 응답 캐시로 이 힌트를 따릅니다. 힌트를 보내지 않는 서버(2026-07-28 이전 버전의 모든 서버)는 캐시 없이 기존과 똑같은 트래픽을 받습니다. **[캐싱 힌트](client/caching.md)**를 참고하세요.
* **확장을 정식으로 지원합니다.** 서버와 클라이언트는 선택적인 지원 기능 묶음을 역방향 DNS 식별자로 선언합니다([SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2133)). 내장된 `Apps` 확장(MCP Apps)이 참조 구현입니다. **[확장](advanced/extensions.md)**과 **[MCP Apps](advanced/apps.md)**를 참고하세요.
* **오류 코드가 표준화되었습니다.** 리소스가 없으면 `error.data`에 URI를 담은 `-32602` 오류가 발생하며, 사양에서 새로 예약한 코드는 `-32020`(헤더 불일치), `-32021`(필수 지원 기능 누락), `-32022`(지원하지 않는 프로토콜 버전)입니다. **[문제 해결](troubleshooting.md)**은 정확한 오류 메시지별로 정리되어 있습니다.
* **인가를 잘못 사용할 여지가 줄었습니다.** 클라이언트는 인가 코드와 함께 반환된 `iss`를 검증하고([RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207), `callback_handler`는 이제 `AuthorizationCodeResult`를 반환합니다), 등록할 때 `application_type`을 보내며, 자격 증명을 다른 인가 서버에 절대 재사용하지 않습니다. 엔터프라이즈용으로는 [SEP-990](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/990) 신원 어서션 흐름이 추가되었습니다. OAuth 변경 사항은 모두 **[마이그레이션 가이드](migration.md)**에 나와 있습니다. 자세한 내용은 **[클라이언트용 OAuth](client/oauth-clients.md)**와 **[신원 어서션](client/identity-assertion.md)**에서 확인하세요.
* **모든 서버를 추적할 수 있습니다.** OpenTelemetry가 기본적으로 활성화된 미들웨어로 제공됩니다. 모든 요청에 서버 스팬이 생기며, 프로세스에서 익스포터를 설정하기 전까지는 비용이 들지 않습니다. 양쪽 모두 SDK를 사용하면 클라이언트가 `_meta`로 W3C 트레이스 컨텍스트도 전파하므로 트레이스가 하나로 이어집니다. **[OpenTelemetry](run/opentelemetry.md)**를 참고하세요.

## v1에서 업그레이드하기

* 바꿔야 할 내용은 **[마이그레이션 가이드](migration.md)**에 빠짐없이 정확하게 정리되어 있습니다. 이 페이지에서는 그 이유를 설명했습니다.
* **v1.x는 사라지지 않습니다.** 유지 보수 단계로 전환되어 중대한 버그 수정과 보안 패치를 계속 받으며, 2026-07-28 사양 릴리스 때문에 동작하지 않게 되는 부분은 없습니다. 문서는 [/v1/](https://py.sdk.modelcontextprotocol.io/v1/)에 있습니다. `mcp`에 의존하는 라이브러리를 배포하는데 아직 마이그레이션할 준비가 되지 않았다면, 버전을 고정하지 않고 의존성을 해석해도 1.x에 머물도록 상한(예: `mcp>=1.28,<2`)을 유지하세요.
* 불편하거나, 헷갈리거나, 동작하지 않는 부분이 있다면 **[v2 피드백을 남겨 주세요](https://github.com/modelcontextprotocol/python-sdk/issues/new?template=v2-feedback.yaml)**. 모든 피드백을 빠짐없이 읽습니다.
