<!-- 원문: https://py.sdk.modelcontextprotocol.io/client/session-groups/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 세션 그룹

`Client`는 서버 하나에 연결합니다. 실제 애플리케이션에는 서버가 여러 개(검색 서버, 데이터베이스 서버, 내부 API) 필요한 경우가 많아, 결국 서버마다 연결과 도구 목록을 따로 관리하게 됩니다.

**`ClientSessionGroup`** 객체는 여러 연결을 한곳에 담고, 각 연결이 노출하는 모든 항목을 하나의 뷰로 합쳐 줍니다.

## 두 개의 서버

평범한 서버 두 개로 시작하세요. 두 서버는 서로 아무 관련이 없어서 둘 다 자연스럽게 도구 이름을 `search`로 정했습니다.

```python title="library_server.py" hl_lines="7"
from mcp.server import MCPServer

mcp = MCPServer("Library")


@mcp.tool()
def search(query: str) -> str:
    """Search the library catalog."""
    return f"3 books match {query!r}."


@mcp.resource("library://hours")
def hours() -> str:
    """When the library is open."""
    return "Mon-Fri 09:00-17:00"
```

```python title="web_server.py" hl_lines="7"
from mcp.server import MCPServer

mcp = MCPServer("Web")


@mcp.tool()
def search(query: str) -> str:
    """Search the web."""
    return f"12 pages match {query!r}."
```

## 하나의 그룹

`ClientSessionGroup`을 만들고 서버마다 **`connect_to_server`** 메서드를 한 번씩 호출하세요.

```python title="client.py" hl_lines="10-12"
import asyncio

from mcp import ClientSessionGroup, StdioServerParameters


async def main() -> None:
    library = StdioServerParameters(command="uv", args=["run", "mcp", "run", "library_server.py"])
    web = StdioServerParameters(command="uv", args=["run", "mcp", "run", "web_server.py"])

    async with ClientSessionGroup() as group:
        await group.connect_to_server(library)
        await group.connect_to_server(web)

        result = await group.call_tool("search", {"query": "model context protocol"})
        print(result.structured_content)


if __name__ == "__main__":
    asyncio.run(main())
```

* `connect_to_server`는 서버 객체가 아니라 트랜스포트 매개변수를 받습니다. 하위 프로세스를 실행하려면 `StdioServerParameters`(`mcp`에 있음)를, 이미 URL에서 수신 대기 중인 서버에는 `StreamableHttpParameters` / `SseServerParameters`(`mcp.client.session_group`에 있음)를 사용합니다.
* `group.tools`는 연결된 모든 서버의 도구를 담은 `dict[str, Tool]`입니다. `group.resources`와 `group.prompts`도 같은 형태입니다.
* `group.call_tool(name, arguments)` 메서드는 이름을 조회하고, 그 이름을 소유한 세션을 찾아 호출을 전달합니다. 어느 서버인지 지정할 일은 없습니다.

!!! check "Check"
    `client.py` 파일을 두 서버와 같은 위치에 두고 실행하세요. 두 번째 `connect_to_server` 호출이 거부됩니다.

    ```text
    mcp.shared.exceptions.MCPError: {'search'} already exist in group tools.
    ```

    이 예외는 `MCPError`이며, 두 번째 서버의 항목이 하나라도 등록되기 전에 발생합니다. 이름은
    그룹 **전체**에서 고유해야 하는데, 직접 관리하지 않는 두 서버는 언젠가 이름이 충돌하기 마련입니다.

## `component_name_hook`

이 문제는 서버가 아니라 그룹에서 해결합니다. `(name, server_info)`를 받는 함수를 전달하면 그룹이 등록하는 모든 이름에 이 함수를 적용합니다.

```python title="client.py" hl_lines="7-8 15"
import asyncio

from mcp import ClientSessionGroup, StdioServerParameters
from mcp.types import Implementation


def by_server(name: str, server_info: Implementation) -> str:
    return f"{server_info.name}.{name}"


async def main() -> None:
    library = StdioServerParameters(command="uv", args=["run", "mcp", "run", "library_server.py"])
    web = StdioServerParameters(command="uv", args=["run", "mcp", "run", "web_server.py"])

    async with ClientSessionGroup(component_name_hook=by_server) as group:
        await group.connect_to_server(library)
        await group.connect_to_server(web)

        print(sorted(group.tools))
        result = await group.call_tool("Web.search", {"query": "model context protocol"})
        print(result.structured_content)


if __name__ == "__main__":
    asyncio.run(main())
```

다시 실행하세요. 이제 `print(sorted(group.tools))` 출력에 두 도구가 모두 나타납니다.

```text
['Library.search', 'Web.search']
```

* **키**는 원하는 대로 정할 수 있습니다. `by_server`는 `server_info.name`, 즉 각 `MCPServer(...)`를 생성할 때 지정한 이름으로 키를 만들었습니다.
* 안에 든 `Tool`은 그대로입니다. `group.tools["Web.search"].name`은 여전히 `"search"`이며, `call_tool`이 실제로 주고받는 메시지에 담는 것도 이 이름입니다. 접두사는 프로세스 밖으로 나가지 않습니다.
* 도구에만 적용되는 것은 아닙니다. 도서관 서버의 `hours` 리소스는 `Library.hours`로 등록됩니다.

!!! tip "Tip"
    훅은 충돌이 있을 때만이 아니라 **모든** 서버의 **모든** 이름에 적용됩니다. 충돌할 때만
    접두사를 붙이는 모드는 없습니다. 규칙을 하나 정해 모든 곳에 적용하세요.

## 서버 추가와 제거

`connect_to_server`는 새로 연 `ClientSession`을 반환합니다. 나중에 해당 서버를 제거할 일이 있다면 이 세션을 보관해 두세요. `await group.disconnect_from_server(session)`을 호출하면 그 서버의 도구, 리소스, 프롬프트가 그룹에서 제거됩니다.

서버에 연결할 수 없으면 `connect_to_server`가 예외를 발생시키고, 그룹의 나머지는 계속 동작합니다. 나중에 [네트워크 오류](index.md#network-errors)가 발생해도 그룹이 계속 동작하게 하려면 해당 서버의 `StreamableHttpParameters`에 `keep_open_on_network_error=True`를 설정하세요.

이미 연결된 `ClientSession`(예: `Client.session`)이 있다면 새 트랜스포트를 여는 대신 `await group.connect_with_session(server_info, session)`에 전달하세요. 이 세션도 같은 방식으로 합쳐집니다. 그룹은 직접 열지 않은 세션을 절대 닫지 않습니다. `server_info`는 구성 요소 접두사에 쓸 서버 이름을 지정합니다. 2026-07-28 버전 연결에서는 `client.server_info`가 `None`일 수 있으므로(신원 정보는 선택 사항입니다), 이 경우에는 `Implementation(name=..., version=...)` 객체를 직접 만들어 전달하세요.

## 기존 핸드셰이크

`ClientSessionGroup`은 `Client`가 아니라 `ClientSession`을 기반으로 합니다. `connect_to_server`는 호출할 때마다 기존 `initialize` 핸드셰이크를 수행합니다. **[프로토콜 버전](../protocol-versions.md)**에서 설명하는 `server/discover` 프로브는 보내지 않습니다. 모든 MCP 서버가 이 핸드셰이크를 이해하므로 호환성에서 잃는 것은 없습니다. 더 나은 방식을 지원하는 서버에도 그룹은 더 오래되고 느린 방식으로 연결한다는 뜻일 뿐입니다.

## 요약

* `ClientSessionGroup`은 여러 서버 연결을 담고, 도구, 리소스, 프롬프트를 각각 하나의 `dict`로 합칩니다.
* 서버마다 `connect_to_server(params)`를 호출합니다. 이 메서드는 트랜스포트 매개변수를 받으며, `Client`가 받는 URL이나 `Transport`는 받지 않습니다.
* `group.call_tool(name, arguments)` 메서드는 도구를 소유한 서버로 호출을 알아서 전달합니다.
* 이름은 그룹 전체에서 고유해야 합니다. `search` 도구가 있는 두 서버는 별도 조치 없이는 공존할 수 없습니다.
* `component_name_hook=` 옵션은 등록되는 모든 이름을 바꿉니다. 딕셔너리 키는 바뀌지만 프로토콜상 이름은 바뀌지 않습니다.
* `connect_with_session`은 이미 가지고 있는 세션을 추가하고, `disconnect_from_server`는 세션을 제거합니다.

그룹이 사용하는 핸드셰이크와 `Client`가 우선 사용하는 더 빠른 핸드셰이크는 **[프로토콜 버전](../protocol-versions.md)**에서 다룹니다.
