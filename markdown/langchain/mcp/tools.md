<!-- 원문: https://docs.langchain.com/oss/python/langchain/mcp/tools | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 도구

MCP 도구를 LangChain 에이전트에 불러오고, 실행을 제어하고, 서버의 결과와 요청을 처리합니다.

!!! note

    `langchain.mcp` 네임스페이스에는 `langchain[mcp]>=1.4.0`이 필요하며 베타입니다. API가 변경될 수 있습니다.

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 MCP 서버와 LangChain 에이전트를 이어 줍니다. 서버가 알리는 도구를 발견해 표준 LangChain 도구로 변환합니다. `list_tools()`에서 얻은 도구를 다른 LangChain 도구처럼 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달하세요.

이 페이지에서는 이 연결에 특화된 내용, 즉 MCP 도구 식별, 실행 제어, 출력 처리, 호출 중 서버에 입력이 필요할 때의 응답을 다룹니다. 도구 발견과 에이전트를 실행할 수 있는 예제는 [MCP 빠른 시작](index.md)을 참고하세요.

## 에이전트에서 MCP 도구 사용하기

[`MCPAdapter.list_tools`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter/list_tools)로 서버의 카탈로그를 발견한 다음, 반환된 도구를 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달합니다. 에이전트 입장에서는 LangChain 도구처럼 동작합니다. 모델이 도구를 선택하고, LangChain이 호출하고, 결과 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)가 모델로 돌아갑니다.

```python
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

async def run_agent(server) -> dict:
    # Discover the server's tools, then hand them to the agent like any other
    # LangChain tools. The tools hold the client, so the agent stays usable
    # for the life of the adapter context.
    async with MCPAdapter(server) as adapter:
        tools = await adapter.list_tools()
        agent = create_agent("claude-sonnet-5", tools)
        return await agent.ainvoke(
            {
                "messages": [
                    {"role": "user", "content": "What is the forecast for Oslo?"}
                ]
            }
        )
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/5df8adc8-98c3-4c68-977f-b82926c8f7f1/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

LangChain 도구를 정의하고 바인딩하고 사용하는 일반적인 안내는 [도구](../tools.md)를, 여러 MCP 서버와 네임스페이스가 지정된 도구 카탈로그는 [연결](connections.md#multiple-servers)을 참고하세요.

## 도구 출력 처리하기

MCP 도구 결과는 모델이 읽을 수 있는 콘텐츠, 애플리케이션 데이터를 위한 아티팩트, 성공이나 실패를 나타내는 상태가 있는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 객체가 됩니다.

### 멀티모달 콘텐츠

어댑터는 모델에 보이는 MCP 콘텐츠를 LangChain [콘텐츠 블록](../messages.md#standard-content-blocks)으로 변환합니다. 예를 들어 스크린샷이 있는 MCP 이미지 블록을 반환하는 도구의 결과는 모델에 `image` 블록으로 도달합니다.

```python hl_lines="19 20 21 22 23 24 25"
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter
from langchain.messages import ToolMessage

async def access_multimodal_tool_content(server) -> dict:
    async with MCPAdapter(server) as adapter:
        tools = await adapter.list_tools()
        agent = create_agent("claude-sonnet-5", tools)
        result = await agent.ainvoke(
            {"messages": [{"role": "user", "content": "Take a screenshot."}]}
        )

    # An MCP result arrives as LangChain content blocks. Image and file content
    # convert into standardized `image`/`file` blocks alongside `text`.
    for message in result["messages"]:
        if not isinstance(message, ToolMessage):
            continue
        for block in message.content_blocks:
            if block["type"] == "text":
                print(f"Text: {block['text']}")
            elif block["type"] == "image":
                preview = block.get("base64", "")[:20]
                print(f"Image mime type: {block.get('mime_type')}")
                print(f"Image base64: {preview}...")

    return result
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/7108b27d-d1b6-41c3-bb4d-8df1c396357e/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

### 구조화된 콘텐츠

도구가 구조화된 콘텐츠를 반환하면, 어댑터는 이를 모델에 보이는 텍스트에 넣지 않고 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)에 아티팩트로 첨부합니다. 에이전트를 실행한 다음 결과의 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 인스턴스에서 `artifact`를 읽으세요.

```python hl_lines="18 19"
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter
from langchain.messages import ToolMessage

async def run_agent_structured(server) -> dict:
    async with MCPAdapter(server) as adapter:
        tools = await adapter.list_tools()
        agent = create_agent("claude-sonnet-5", tools)
        result = await agent.ainvoke(
            {"messages": [{"role": "user", "content": "Look up user 42."}]}
        )

    # The adapter sets `artifact` only when the tool returned structured
    # content, so a non-None artifact always carries `structured_content`.
    for message in result["messages"]:
        if isinstance(message, ToolMessage) and message.artifact is not None:
            structured = message.artifact["structured_content"]
            print(f"Structured content: {structured}")

    return result
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/aadbf8a2-37bc-4b0b-a874-efb06dd1f3fc/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

아티팩트는 `MCPToolArtifact`이며, `structured_content` 필드에 도구 결과의 `structuredContent`가 담깁니다. 구조화된 콘텐츠를 반환하지 않는 도구의 `artifact`는 `None`입니다.

### 오류

MCP 도구 결과에는 `isError` 플래그가 있습니다. 서버가 `isError=True`를 보고하면, 어댑터는 이를 서버의 메시지를 담은 `status="error"`인 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)로 변환하므로 에이전트가 읽고 스스로 수정할 수 있습니다.

```python hl_lines="26"
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter
from langchain.messages import ToolMessage

async def divide_by_zero(server) -> dict:
    async with MCPAdapter(server) as adapter:
        tools = await adapter.list_tools()
        agent = create_agent("claude-sonnet-5", tools)
        result = await agent.ainvoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": "Use the divide tool to calculate 10 divided by 0.",
                    }
                ]
            }
        )

    # A server error (isError=True) reaches the model as a failed ToolMessage,
    # so the agent can read the server's own message and recover. Transport
    # failures still raise, because a model cannot act on those.
    for message in result["messages"]:
        if isinstance(message, ToolMessage) and message.status == "error":
            print(f"Tool reported: {message.text}")

    return result
```

!!! note

    타임아웃과 전송 오류 복구에는 `langchain[mcp]>=1.5.3`이 필요합니다.

`MCPAdapter`가 FastMCP 클라이언트를 만들 때는 요청당 타임아웃을 300초로 설정합니다. 도구 호출뿐 아니라 도구 발견에도 적용됩니다. 기존 FastMCP 클라이언트를 전달하면 어댑터는 그 타임아웃 설정을 유지합니다. 더 긴 요청을 허용하려면 `MCPAdapter`에 전달하기 전에 클라이언트의 `timeout`을 설정하세요.

도구 호출 중에 어댑터는 타임아웃, 끊어진 연결, 대부분의 JSON-RPC 오류를 `status="error"`인 `ToolMessage` 객체로 반환합니다. 모델은 재시도할지 도구 없이 계속할지 결정할 수 있습니다. 타임아웃된 호출은 서버에서 여전히 실행 중일 수 있으므로 재시도하면 작업이 반복될 수 있습니다.

## 도구 메타데이터

변환된 각 도구는 LangChain 도구 메타데이터의 `mcp` 네임스페이스 아래에 MCP 출처 정보를 담을 수 있습니다.

```python
tool.metadata
# {
#     "mcp": {
#         "tool": {
#             "annotations": {
#                 "destructive_hint": True,
#                 "read_only_hint": False,
#             },
#             "_meta": {"origin": "crm"},
#         },
#         "server": {
#             "name": "crm",
#             "version": "2.1.0",
#         },
#     },
# }
```

중첩된 모든 필드는 선택적입니다. 서버는 도구 어노테이션, `_meta`, 서버 식별 정보를 어떤 조합으로든 제공할 수 있고 전혀 제공하지 않을 수도 있습니다. `annotations`에는 `read_only_hint`와 `destructive_hint` 같은 MCP 힌트가, `_meta`에는 서버가 제공하는 불투명한 메타데이터가 들어 있으며, `server`는 도구를 알린 MCP 구현을 식별합니다.

필드가 없을 때 실패하지 않고 기본값을 반환하도록 선택적 메타데이터는 방어적으로 읽으세요.

```python
from langchain.tools import BaseTool

def is_destructive(tool: BaseTool) -> bool:
    """Read the MCP destructive hint off the adapter's tool metadata."""
    # Chain `.get` with defaults so a tool missing any nested field returns
    # False rather than raising.
    annotations = (
        (tool.metadata or {}).get("mcp", {}).get("tool", {}).get("annotations", {})
    )
    return annotations.get("destructive_hint", False)
```

## 휴먼 인 더 루프

어노테이션을 읽으면 도구 이름을 하드코딩하지 않고 서버가 도구에 대해 선언한 내용에 따라 도구를 통제할 수 있습니다. MCP 어노테이션이 도구를 분류하고, LangChain의 휴먼 인 더 루프 미들웨어가 승인 정책을 강제합니다.

도구를 발견할 때 메타데이터에서 파괴적 힌트를 한 번 읽습니다. 그런 다음 휴먼 인 더 루프 설정에 `when` 조건 함수를 제공합니다. 이 함수는 대기 중인 각 도구 호출을 받아 승인이 필요한지 반환합니다.

```python
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langchain.agents.middleware.human_in_the_loop import InterruptOnConfig
from langchain.tools import BaseTool
from langchain.tools.tool_node import ToolCallRequest

def is_destructive(tool: BaseTool) -> bool:
    """Read the MCP destructive hint off the adapter's tool metadata."""
    annotations = (
        (tool.metadata or {}).get("mcp", {}).get("tool", {}).get("annotations", {})
    )
    return annotations.get("destructive_hint", False)

async def gate_destructive_tools(server):
    async with MCPAdapter(server) as adapter:
        tools = await adapter.list_tools()

        # Read the destructive hint from metadata once, then let a callable
        # decide per call. One config covers whatever destructive tools a
        # server exposes, without hardcoding tool names.
        destructive = {tool.name for tool in tools if is_destructive(tool)}

        def needs_approval(request: ToolCallRequest) -> bool:
            return request.tool_call["name"] in destructive

        gate = InterruptOnConfig(
            allowed_decisions=["approve", "reject"], when=needs_approval
        )
        interrupt_on: dict[str, bool | InterruptOnConfig] = {
            tool.name: gate for tool in tools
        }
        return create_agent(
            "claude-sonnet-5",
            tools,
            middleware=[HumanInTheLoopMiddleware(interrupt_on=interrupt_on)],
            checkpointer=InMemorySaver(),
        )
```

조건 함수가 통제하는 도구를 에이전트가 호출하면 실행이 일시 정지합니다. 호출을 승인해 실행하거나, 거부해 도구를 건너뛰고 모델에 알리세요.

```python
from langgraph.types import Command

# Approve the pending destructive call and resume.
resumed = await agent.ainvoke(
    Command(resume={"decisions": [{"type": "approve"}]}), config
)
```

조건 함수는 호출의 인수도 살펴볼 수 있습니다. 이렇게 하면 안전한 입력에는 도구를 자유롭게 실행하고, 보호된 경로를 대상으로 하는 `delete_file` 호출처럼 위험한 입력에만 일시 정지할 수 있습니다.

`request.tool_call["args"]`로 인수에 접근하세요.

메타데이터 분류와 인수 검사를 결합하면 도구의 종류와 입력이 승인을 필요로 할 때만 도구를 통제할 수 있습니다. 전체 승인 워크플로는 [휴먼 인 더 루프](../human-in-the-loop.md)를 참고하세요.

## 도구 실행 중의 서버 요청

대부분의 도구는 호출 도중에 클라이언트에 아무것도 요청하지 않고 끝납니다. 서버에 입력이 필요하면 [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 [입력 요청(elicitation)](https://modelcontextprotocol.io/specification/draft/client/elicitation)을 LangGraph [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)로 드러냅니다.

### 입력 요청

[입력 요청](https://modelcontextprotocol.io/specification/draft/client/elicitation)을 사용하면 MCP 서버가 도구 호출 중에 입력을 요청할 수 있습니다. 어댑터는 LangGraph 인터럽트로 실행을 일시 정지합니다. 애플리케이션은 요청을 사용자에게 보여 주고 답으로 실행을 재개합니다. MCP 엔드포인트를 통해 노출된 에이전트가 일시 정지할 때 Agent Server도 이 방식으로 입력을 요청합니다. 자세한 내용은 [MCP를 통한 휴먼 인 더 루프](https://docs.langchain.com/langsmith/server-mcp-elicitation)를 참고하세요.

에이전트에 [체크포인터](../short-term-memory.md)를 붙이고, 호출할 때와 재개할 때 같은 `thread_id`를 사용하세요.

이 예제는 예약 도구가 날짜 하나를 묻고 한 번 일시 정지한다고 가정합니다. 예시 날짜를 사용자의 답으로 바꾸세요.

```python
from typing import Any

from langchain.agents import create_agent
from langchain.mcp import MCPAdapter
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

async def book_with_elicitation(server) -> dict:
    # Elicitation is handled automatically: when a server needs input mid-call,
    # the adapter surfaces the question as a LangGraph `interrupt()`, so the
    # person already reviewing the agent's work answers it and the run resumes.
    async with MCPAdapter(server) as adapter:
        tools = await adapter.list_tools()

        # Resuming a paused run needs persistence, so the interrupted run has
        # somewhere to wait.
        agent = create_agent("claude-sonnet-5", tools, checkpointer=InMemorySaver())
        config: Any = {"configurable": {"thread_id": "booking-1"}}

        paused = await agent.ainvoke(
            {"messages": [{"role": "user", "content": "Book a table for 4."}]}, config
        )
        [interrupt] = paused["__interrupt__"]
        [question] = interrupt.value["requests"]

        # Answers are keyed by the server's own request key, so nothing has to
        # be tracked across the pause. `decline` or `cancel` would refuse.
        answer = {"action": "accept", "content": {"date": "2026-09-14"}}
        return await agent.ainvoke(
            Command(resume={"responses": {question["key"]: answer}}), config
        )
```

입력 요청은 기본으로 켜져 있습니다. 어댑터가 이 기능을 알리고 인터럽트 루프를 진행합니다. 이미 자체 입력 요청 핸들러가 있는 미리 만든 클라이언트는 재정의하지 않고 존중합니다.

`Command(resume={"responses": {key: answer}})`로 재개합니다. 인터럽트 페이로드와 답의 타입은 `langchain.mcp.elicitation`에 있습니다.

!!! note

    재개하면 도구가 처음부터 다시 실행됩니다. 서버가 입력을 요청하기 전에 수행한 작업은 반복될 수 있습니다. 부수 효과가 중복되지 않고 안전하게 반복할 수 있도록 그 작업을 만드세요.

각 답은 다음 동작 중 하나를 사용합니다.

- **`accept`**: 요청의 스키마와 일치하는 양식 `content`를 제공하거나, `content` 없이 URL 상호작용의 완료를 확인합니다.
- **`decline`**: 요청한 정보의 제공을 거부합니다.
- **`cancel`**: 사용자가 상호작용을 취소했음을 나타냅니다.

어댑터가 답을 서버에 전달하고, 도구 호출을 어떻게 끝낼지는 서버가 결정합니다.

입력 요청만 이렇게 답할 수 있습니다. 대신 [샘플링](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling)이나 [루트](https://modelcontextprotocol.io/specification/2025-06-18/client/roots)를 요청하는 서버는 오류를 발생시킵니다. 세션이 없는 최신 프로토콜에는 이런 요청을 위한 실시간 백채널이 없기 때문입니다. [샘플링과 루트](../migrate/langchain-mcp-adapters.md#sampling-and-roots)를 참고하세요.

!!! note

    인터럽트 기반 입력 요청은 요청을 `InputRequiredResult`로 반환하는 서버에 답합니다. 레거시 핸드셰이크 세션을 통해서만 입력 요청을 푸시하는 서버에는 이 방식으로 답할 수 없습니다.

## 함께 보기

- [콘텐츠 블록](../messages.md#standard-content-blocks)
- [도구](../tools.md)
- [휴먼 인 더 루프](../human-in-the-loop.md)

- [FastMCP 도구 호출](https://gofastmcp.com/clients/tools)
- [FastMCP 클라이언트 입력 요청](https://gofastmcp.com/clients/elicitation)
- [FastMCP 서버 입력 요청](https://gofastmcp.com/servers/elicitation)

- [MCP 입력 요청 명세](https://modelcontextprotocol.io/specification/draft/client/elicitation)
- [MCP 도구 어노테이션](https://modelcontextprotocol.io/specification/draft/server/tools)
