<!-- 원문: https://docs.langchain.com/oss/python/migrate/langchain-mcp-adapters | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# langchain-mcp-adapters에서 마이그레이션하기

독립형 langchain-mcp-adapters 패키지에서 내장 langchain.mcp 네임스페이스로 마이그레이션합니다.

이제 MCP 지원이 [FastMCP](https://gofastmcp.com)를 기반으로 한 `langchain.mcp` 네임스페이스로 LangChain 안에 포함됩니다. 이는 독립형 [`langchain-mcp-adapters`](https://github.com/langchain-ai/langchain-mcp-adapters) 패키지를 대체하며, 이 패키지의 `MultiServerMCPClient`는 단일 [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter) 클래스로 통합되었습니다.

전체 기능 문서는 [Model Context Protocol(MCP)](../mcp/index.md)을 참고하세요.

??? note "langchain-mcp-adapters에서 langchain.mcp로 마이그레이션하기"

    이 코드베이스를 독립형 `langchain-mcp-adapters` 패키지에서 내장 `langchain.mcp` 네임스페이스로 마이그레이션해.

    ## 1단계: 안내서 읽기

    https://docs.langchain.com/oss/python/migrate/langchain-mcp-adapters.md 를 가져와 패키지 변경, 임포트 경로, 클라이언트 API, 연결 설정, 콜백, 인터셉터, 인증, 아직 래핑되지 않은 기능에 대한 기준 정보로 삼아 따라. 마이그레이션 후의 현재 기능 문서가 필요하면 https://docs.langchain.com/oss/python/langchain/mcp.md 와 거기에 링크된 페이지도 가져와.

    ## 2단계: 패키지 업그레이드하기

    이 프로젝트에서 이미 사용하는 패키지 관리자(`uv` 또는 `pip`)로 `langchain-mcp-adapters`를 제거하고 `langchain[mcp]`를 `>=1.4.0`으로 설치해. 프로젝트가 이미 버전을 고정한다면 현재 안정 버전으로 고정하는 것을 우선해.

    ## 3단계: 마이그레이션 적용하기

    `langchain_mcp_adapters`에서 임포트하거나 `MultiServerMCPClient`를 사용하는 모든 호출 위치를 찾은 다음, 다음을 포함해 안내서의 변경 전/후 내용을 적용해.

    - `MultiServerMCPClient`를 `MCPAdapter`로 바꿔(비동기 컨텍스트 관리자이며 `list_tools()`를 사용).
    - 서버 설정을 표준 `MCPConfig` 형태(`mcpServers`)로 옮기고, 안내서에서 전송 방식이 추론된다고 하면 항목별 `transport` 키를 제거해.
    - 임포트 경로, 이름이 바뀐 헬퍼(예: `convert_mcp_tool_to_langchain_tool`은 `as_langchain_tool`로), 생성자 인수, 콜백, 도구 인터셉터, 인증을 페이지의 매핑에 맞게 업데이트해.
    - 안내서에서 유지된다고 표시한 동작(예: `MCPToolArtifact`와 멀티모달 콘텐츠)을 보존해.

    ## 4단계: 빈틈을 명시적으로 처리하기

    코드베이스가 프롬프트, 리소스, 샘플링, 루트, SSE/WebSocket 전송 방식, `to_fastmcp`, 또는 안내서에서 지원되지 않거나 프로토콜에서 사용 중단되었다고 표시한 API를 사용하면, 멈추고 사용자에게 어떻게 진행할지 물어봐. 대체 수단을 지어내지 마.

    ## 규칙

    - 이 마이그레이션의 범위를 벗어나지 마. 관련 없는 에이전트 코드를 다시 작성하지 마.
    - `langchain-mcp-adapters`를 유지하기보다 안내서의 `langchain.mcp` API를 우선해.
    - 호출 위치나 매개변수가 안내서에서 다뤄지지 않으면 추측하지 말고 물어봐.

!!! note

    `langchain.mcp` 네임스페이스에는 `langchain[mcp]>=1.4.0`이 필요하며 베타입니다. 여기서 임포트하면 `LangChainBetaWarning`이 발생합니다. API가 변경될 수 있습니다.

## 설치

독립형 패키지를 FastMCP를 함께 설치하는 `mcp` 추가 구성 요소로 바꿉니다.

=== "pip"

    ```bash
    pip uninstall langchain-mcp-adapters
    pip install "langchain[mcp]"
    ```

=== "uv"

    ```bash
    uv remove langchain-mcp-adapters
    uv add "langchain[mcp]"
    ```

## 임포트 경로

| `langchain-mcp-adapters` | `langchain.mcp` |
|---|---|
| `from langchain_mcp_adapters.client import MultiServerMCPClient` | `from langchain.mcp import MCPAdapter` |
| `from langchain_mcp_adapters.tools import load_mcp_tools` | `from langchain.mcp import MCPAdapter`(`MCPAdapter(...).list_tools()` 사용) |
| `from langchain_mcp_adapters.tools import convert_mcp_tool_to_langchain_tool` | `from langchain.mcp import as_langchain_tool`(이름 변경) |
| `from langchain_mcp_adapters.tools import MCPToolArtifact` | `from langchain.mcp import MCPToolArtifact` |

## 클라이언트

`MultiServerMCPClient`는 서버 설정 딕셔너리를 받고 여러 메서드를 노출했습니다. [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 대상에서 전송 방식을 추론하고 `list_tools()`를 노출하는 비동기 컨텍스트 관리자입니다.

변경 전은 다음과 같습니다.

```python
from langchain_mcp_adapters.client import MultiServerMCPClient

client = MultiServerMCPClient(
    {
        "math": {"transport": "stdio", "command": "python", "args": ["/path/to/math_server.py"]},
        "weather": {"transport": "http", "url": "http://localhost:8000/mcp"},
    }
)
tools = await client.get_tools()
```

변경 후는 다음과 같습니다.

```python
from langchain.mcp import MCPAdapter

config = {
    "mcpServers": {
        "math": {"command": "python", "args": ["/path/to/math_server.py"]},
        "weather": {"url": "http://localhost:8000/mcp"},
    }
}
async with MCPAdapter(config) as adapter:
    tools = await adapter.list_tools()
```

설정은 표준 [`MCPConfig`](https://gofastmcp.com/integrations/mcp-json-configuration) 형태(`mcpServers`)를 사용하며, 전송 방식은 `transport` 키로 지정하지 않고 각 항목에서 추론합니다. 서버가 하나이면 URL, 스크립트 경로, 인프로세스 서버를 직접 전달하세요. [연결](../mcp/connections.md#multiple-servers)을 참고하세요.

### 클라이언트 메서드

| `MultiServerMCPClient` 메서드 | `langchain.mcp` |
|---|---|
| `get_tools(server_name=...)` | `MCPAdapter(...).list_tools()`. 서버 하나로 범위를 지정하려면 어댑터가 그 서버를 가리키게 합니다. |
| `get_prompt(server_name, prompt_name, arguments=...)` | **지원하지 않음.** [프롬프트와 리소스](#prompts-and-resources)를 참고하세요. |
| `get_resources(server_name, uris=...)` | **지원하지 않음.** [프롬프트와 리소스](#prompts-and-resources)를 참고하세요. |
| `session(server_name, auto_initialize=...)` | 노출되지 않음. `list_tools()`가 세션을 관리하며, 반환된 각 도구는 호출마다 자체 세션을 엽니다. [연결 수명 주기](../mcp/connections.md#connection-lifecycle)를 참고하세요. |

### 생성자 인수

| `MultiServerMCPClient(...)` 인수 | `langchain.mcp` |
|---|---|
| `connections`(연결 설정의 딕셔너리) | 어댑터의 `target`: URL, `Path`, 인프로세스 서버, `MCPConfig` 딕셔너리, 미리 만든 `fastmcp.Client`, `ClientGroup`. |
| `tool_name_prefix` | 여러 서버의 `MCPConfig`나 `ClientGroup`에서는 접두사가 자동으로 붙습니다(`{server}_{tool}`). [여러 서버](../mcp/connections.md#multiple-servers)를 참고하세요. |
| `handle_tool_errors` | **플래그로서는 제거됨.** 어댑터가 실패를 보고하는 방법은 [오류 처리](#error-handling)를 참고하세요. |
| `callbacks`(`Callbacks`) | `fastmcp.Client`에 해당하는 처리기를 설정합니다. [콜백](#callbacks)을 참고하세요. |
| `tool_interceptors`(`ToolCallInterceptor`) | LangChain [`@wrap_tool_call`](#tool-interceptors) 미들웨어를 사용합니다. |

## 연결 설정

`langchain-mcp-adapters`는 타입이 지정된 연결 클래스를 사용했습니다. [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 전송 방식을 추론하며, 완전히 제어하려면 `fastmcp` 전송 객체를 전달할 수 있습니다.

| `langchain-mcp-adapters` | `langchain.mcp` |
|---|---|
| `StdioConnection` | `Path` 대상 또는 `command`/`args`가 있는 `MCPConfig` 항목. |
| `StreamableHttpConnection` | `http`/`https` URL 대상 또는 `url`이 있는 `MCPConfig` 항목. |
| `SSEConnection` | [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)에 전달하는 `Client(SSETransport(url))`. 지원되지만 이 전송 방식은 사용 중단되었습니다. [사용 중단된 전송 방식](#deprecated-transports)을 참고하세요. |
| `WebsocketConnection` | FastMCP 전송 방식 없음. 서버를 Streamable HTTP로 마이그레이션하세요. [사용 중단된 전송 방식](#deprecated-transports)을 참고하세요. |
| `httpx_client_factory` | `fastmcp` 전송 객체에 설정합니다. [공유 연결 풀](../mcp/connections.md#shared-connection-pool)을 참고하세요. |
| `auth`(연결별) | `fastmcp.Client`에 `auth`를 설정합니다. [인증](../mcp/auth.md)을 참고하세요. |
| `headers`(연결별) | `fastmcp` 전송 객체에 설정합니다(`StreamableHttpTransport(url, headers=...)`). |

### 사용 중단된 전송 방식

MCP 명세는 Streamable HTTP를 권장하면서 [HTTP+SSE 전송 방식을 사용 중단](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#backwards-compatibility)했습니다(프로토콜 버전 2024-11-05). FastMCP는 하위 호환성을 위해 여전히 `SSETransport`를 제공하므로 SSE 서버는 `MCPAdapter(Client(SSETransport(url)))`를 통해 계속 작동하지만, 서버를 Streamable HTTP로 마이그레이션하는 것이 좋습니다. WebSocket에는 FastMCP 전송 방식이 없습니다.

## 입력 요청

입력 요청(elicitation)은 클라이언트에 등록하는 콜백에서 LangGraph [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)로 옮겨졌으며, 이제 기본적으로 켜져 있습니다. [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 만드는 모든 클라이언트가 이 역량을 알리도록 준비하고 인터럽트 루프를 이끕니다. 실행이 일시 정지하면 서버의 요청에 답하고 `Command(resume={"responses": {key: answer}})`로 재개하세요.

| `langchain-mcp-adapters` | `langchain.mcp` |
|---|---|
| `Callbacks(on_elicitation=...)` | 자동. `MCPAdapter(target)`은 별도로 켜지 않아도 입력 요청을 준비합니다. 미리 만든 클라이언트에 자체 입력 요청 처리기가 있으면 그것을 대신 따릅니다. |

[입력 요청](../mcp/tools.md#elicitation)을 참고하세요.

## 샘플링과 루트

`langchain.mcp`는 인터럽트를 통해 **입력 요청**에 응답하지만, [샘플링](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling)(서버가 클라이언트에 LLM 완성을 실행하도록 요청하는 것)이나 [루트](https://modelcontextprotocol.io/specification/2025-06-18/client/roots)(서버가 클라이언트가 접근할 수 있는 로컬 경로를 묻는 것)에는 응답하지 않습니다. 둘 중 하나를 반환하는 도구 호출은 `NotImplementedError`를 발생시킵니다.

이는 프로토콜을 따른 것입니다. 최신 MCP 세대에는 세션이 없고 서버가 요청 도중 호출할 수 있는 실시간 백채널이 없으므로, 푸시 형태의 샘플링과 루트는 레거시 핸드셰이크 세대에만 존재합니다. FastMCP 4는 그러한 이유로 모든 세대에서 `ctx.sample()`과 `ctx.list_roots()`를 제거했습니다. LangChain을 통해 서버의 샘플링 요청이나 루트 요청에 응답해야 하면 [이슈를 열어](https://github.com/langchain-ai/langchain/issues) 주세요.

## 콜백

`langchain-mcp-adapters`의 `Callbacks` 객체는 없어졌지만 기반 처리기는 그대로입니다. FastMCP가 `Client`에서 직접 받습니다. 필요한 처리기로 `fastmcp.Client`를 만들어 [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)에 전달하세요.

| `Callbacks` 필드 | `langchain.mcp` |
|---|---|
| `on_elicitation` | 인터럽트로 자동 처리되므로 처리기가 필요 없습니다. 미리 만든 클라이언트에 자체 `elicitation_handler`가 있으면 그것을 대신 따릅니다. [입력 요청](../mcp/tools.md#elicitation)을 참고하세요. |
| `on_progress` | `Client(transport, progress_handler=...)`. |
| `on_logging_message` | `Client(transport, log_handler=...)`. |

```python
from fastmcp.client import Client

from langchain.mcp import MCPAdapter

client = Client("https://example.com/mcp", progress_handler=on_progress, log_handler=on_log)
async with MCPAdapter(client) as adapter:
    tools = await adapter.list_tools()
```

FastMCP 문서의 [콜백 처리기](https://gofastmcp.com/clients/client#callback-handlers)를 참고하세요.

## 도구 인터셉터

`langchain-mcp-adapters`의 인터셉터 타입(`tool_interceptors`, `ToolCallInterceptor`, `MCPToolCallRequest`, `MCPToolCallResult`)은 없어졌습니다. MCP 도구뿐 아니라 `create_agent`가 실행하는 모든 도구를 감싸는 LangChain [`@wrap_tool_call`](https://reference.langchain.com/python/langchain/agents/middleware/types/wrap_tool_call) 미들웨어로 에이전트 측에서 도구 호출을 가로채세요. MCP 출처는 도구 메타데이터의 `metadata["mcp"]`에서 확인할 수 있으므로, 인터셉터가 여전히 이를 기준으로 분기할 수 있습니다.

```python
from collections.abc import Callable

from langchain.agents import create_agent
from langchain.agents.middleware import wrap_tool_call
from langchain.mcp import MCPAdapter
from langchain.messages import ToolMessage
from langchain.tools.tool_node import ToolCallRequest

@wrap_tool_call
def log_mcp_calls(
    request: ToolCallRequest,
    handler: Callable[[ToolCallRequest], ToolMessage],
) -> ToolMessage:
    """Intercept every tool call, MCP or otherwise, before and after it runs."""
    # Inspect or rewrite the request here; MCP provenance is on the tool's
    # metadata under `request.tool.metadata["mcp"]`.
    print(f"calling {request.tool_call['name']}")
    result = handler(request)
    print(f"-> {request.tool_call['name']} done")
    return result

async def agent_with_interception(target):
    async with MCPAdapter(target) as adapter:
        tools = await adapter.list_tools()
        return create_agent("claude-sonnet-5", tools, middleware=[log_mcp_calls])
```

## 오류 처리

`MCPAdapter`에는 `handle_tool_errors` 플래그가 없습니다. MCP 도구가 `isError=True`를 보고하면 어댑터는 `status="error"`와 서버의 메시지가 있는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)를 반환합니다. 어댑터가 타임아웃과 전송 실패를 처리하는 방법은 [MCP 도구 오류](../mcp/tools.md#errors)를 참고하세요.

## 인증

인증은 `fastmcp.Client`로 옮겨졌습니다. 연결 설정의 `auth`와 `headers` 대신, `auth`를 베어러 토큰, 리터럴 `"oauth"`, 또는 임의의 `httpx.Auth`로 설정한 클라이언트를 만들어 [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)에 전달하세요. 서버별 인증과 사용자별 인증을 모두 지원합니다. [인증](../mcp/auth.md)을 참고하세요.

## 도구 결과

도구 결과 처리는 유지되고 확장되었습니다.

| `langchain-mcp-adapters` | `langchain.mcp` |
|---|---|
| `MCPToolArtifact`(구조화된 콘텐츠) | **유지됨.** `langchain.mcp`에서 내보냅니다. [구조화된 콘텐츠](../mcp/tools.md#structured-content)를 참고하세요. |
| 멀티모달 콘텐츠 블록 | **유지됨.** [멀티모달 콘텐츠](../mcp/tools.md#multimodal-content)를 참고하세요. |
| 도구 메타데이터 | **확장됨.** 어노테이션 및 서버 식별 정보와 함께 도구 메타데이터의 `mcp` 네임스페이스로 묶였습니다. [도구 메타데이터](../mcp/tools.md#tool-metadata)를 참고하세요. |
| `convert_mcp_tool_to_langchain_tool` | [`as_langchain_tool`](https://reference.langchain.com/python/langchain/mcp/tools/as_langchain_tool)로 이름이 변경되었으며 이제 코루틴입니다: `await as_langchain_tool(tool, client)`. |
| `to_fastmcp`(LangChain 도구 → FastMCP 도구) | 아직 `langchain.mcp`에 대응하는 기능이 없습니다. LangChain 도구를 MCP 도구로 변환한다면 [이슈를 열어](https://github.com/langchain-ai/langchain/issues) 사용 사례를 알려 주세요. |

## 프롬프트와 리소스

`langchain.mcp`는 도구에 초점을 맞추며 아직 MCP [프롬프트](https://modelcontextprotocol.io/specification/2025-06-18/server/prompts)나 [리소스](https://modelcontextprotocol.io/specification/2025-06-18/server/resources)를 래핑하지 않습니다. 다음 `langchain-mcp-adapters` 헬퍼는 현재 `langchain.mcp`에 대응하는 기능이 없습니다.

| `langchain-mcp-adapters` | `langchain.mcp` |
|---|---|
| `load_mcp_prompt`, `get_prompt`, `convert_mcp_prompt_message_to_langchain_message` | 아직 래퍼 없음 |
| `load_mcp_resources`, `get_resources`, `get_mcp_resource`, `convert_mcp_resource_to_langchain_blob` | 아직 래퍼 없음 |

아직은 정식 래퍼를 우선할 만큼 충분한 수요가 없었습니다. 사용 사례가 있으면 [이슈를 열어](https://github.com/langchain-ai/langchain/issues) 주세요. 진심으로 듣고 싶으며 우선순위를 정하는 데도 도움이 됩니다. 그동안은 FastMCP 클라이언트를 통해 `client.get_prompt(...)`와 `client.read_resource(...)`로 프롬프트와 리소스를 직접 읽을 수 있습니다. FastMCP 문서의 [리소스 읽기](https://gofastmcp.com/clients/resources)와 [프롬프트 가져오기](https://gofastmcp.com/clients/prompts)를 참고하세요.

## MCP 프로토콜에서 사용 중단된 것

일부 `langchain-mcp-adapters` 기능에 대체 수단이 없는 이유는 `langchain.mcp`가 빼기로 해서가 아니라, 그 기능이 의존하던 메커니즘을 MCP 프로토콜 자체가 사용 중단하거나 제거했기 때문입니다. `langchain.mcp`는 FastMCP 4를 통해 세션이 없는 최신 프로토콜 세대를 대상으로 합니다.

| 메커니즘 | 프로토콜 상태 | 마이그레이션에 미치는 영향 |
|---|---|---|
| HTTP+SSE 전송 방식 | Streamable HTTP를 권장하면서 [사용 중단됨](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#backwards-compatibility)(프로토콜 2024-11-05) | SSE는 FastMCP의 `SSETransport`를 통해 여전히 작동하지만 서버를 Streamable HTTP로 마이그레이션하는 것이 좋습니다. WebSocket에는 FastMCP 전송 방식이 없습니다. |
| 서버가 푸시하는 샘플링과 루트 | 최신 세대에서 제거됨. 세션이 없는 프로토콜에는 실시간 백채널이 없습니다. FastMCP 4는 모든 세대에서 `ctx.sample()`과 `ctx.list_roots()`를 제거했습니다 | `langchain.mcp`가 응답하지 않습니다. [샘플링과 루트](#sampling-and-roots)를 참고하세요. |
| 서버가 푸시하는 입력 요청 | 최신 세대는 푸시된 요청을 입력 필요 라운드로 대체합니다 | 콜백 대신 인터럽트로 응답합니다. [입력 요청](#elicitation)을 참고하세요. |
| JSON-RPC 일괄 처리 | [제거됨](https://modelcontextprotocol.io/specification/2025-06-18/changelog)(프로토콜 2025-06-18) | 해당 없음. 요청은 개별적으로 전송됩니다. |

## 함께 보기

- [Model Context Protocol(MCP)](../mcp/index.md)
- [FastMCP 클라이언트 문서](https://gofastmcp.com/clients/client)
- [MCP 명세](https://modelcontextprotocol.io)
