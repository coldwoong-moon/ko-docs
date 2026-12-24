<!-- 원문: https://docs.langchain.com/oss/python/langchain/mcp/connections | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 연결

LangChain에서 MCP의 연결 수명 주기, 여러 서버, 배포 확장, 프로토콜 세대, 캐싱.

!!! note

    `langchain.mcp` 네임스페이스에는 `langchain[mcp]>=1.4.0`이 필요하며 베타입니다. API가 변경될 수 있습니다.

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 MCP 연결을 열고, 도구를 발견하고, 에이전트가 호출할 수 있는 LangChain 도구를 반환합니다. 서버를 어떻게 전달하고 어댑터를 얼마나 오래 열어 둘지는 앱의 형태에 따라 달라집니다. 연결 자체는 FastMCP의 것입니다. 이 페이지는 LangChain 패턴을 다루고, 전송 방식과 클라이언트의 세부 사항은 FastMCP로 연결합니다.

여러 서버에 연결하거나 많은 동시 실행을 배포하는 경우가 아니라면 [기본 수명 주기](#connection-lifecycle)를 사용하는 것이 좋습니다. 단일 대상으로 사용할 수 있는 것(URL, 스크립트 경로, 프로세스 내 서버)은 [전송 방식](index.md#transports)을 참고하세요.

## 패턴 선택하기

각 표에서 행을 하나씩 고르세요. 서버 형태와 연결 수명은 서로 독립적이므로 어떤 형태든 어떤 수명과도 함께 쓸 수 있습니다.

**서버 형태**

| 필요한 것 | 사용할 것 | 이동 |
| --- | --- | --- |
| 서버 하나 | URL, `Path`, 프로세스 내 대상 | [전송 방식](index.md#transports) |
| 하나의 연결 뒤에 있는 여러 서버 | `MCPConfig` dict | [MCPConfig](#one-aggregate-connection-with-mcpconfig) |
| 인증, 프로토콜 세대, 풀이 각각 분리된 여러 서버 | [`ClientGroup`](https://gofastmcp.com/clients/client-groups) | [ClientGroup](#independent-connections-with-clientgroup) |

**연결 수명**

| 상황 | 패턴 | 이동 |
| --- | --- | --- |
| 스크립트, 노트북, 대부분의 에이전트 | `async with` 안에서 발견한 다음 종료 | [연결 수명 주기](#connection-lifecycle) |
| 한 실행에서 여러 도구 호출에 걸쳐 세션 하나 유지 | 에이전트 호출 동안 어댑터를 열어 둠 | [호출당 세션 하나](#one-session-per-invocation) |
| 배포 환경의 많은 동시 실행 | 실행마다 발견하고 [공유 풀](#shared-connection-pool)과 [캐시](#caching)를 재사용 | [배포 확장하기](#scale-a-deployment) |

## 연결 수명 주기

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 비동기 컨텍스트 관리자입니다. 컨텍스트에 들어가면 내부 클라이언트가 연결되고, 나오면 연결이 해제됩니다. 발견은 컨텍스트 안에서 이루어지지만, 반환되는 도구가 클라이언트를 보유하므로 컨텍스트가 종료된 뒤에도 계속 호출할 수 있습니다.

도구를 발견하고 에이전트를 만들려면 다음과 같이 합니다(기본 패턴).

```python
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

async def build_agent(target):
    # Discover and build the agent inside the adapter's context. The tools hold
    # the client, so the agent stays usable after the context exits.
    async with MCPAdapter(target) as adapter:
        tools = await adapter.list_tools()
        return create_agent("claude-sonnet-5", tools)
```

에이전트가 살아 있는 동안 어댑터를 계속 열어 둘 필요는 없습니다. [세션을 열어 두거나](#one-session-per-invocation) [배포를 확장하는](#scale-a-deployment) 경우가 아니라면 이 패턴을 사용하는 것이 좋습니다.

### 호출당 세션 하나

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)가 반환하는 도구는 재진입할 수 있습니다. 도구가 호출될 때마다 다른 곳에서 이미 연결을 보유하고 있는지와 관계없이 클라이언트를 열고, MCP 호출을 실행하고, 해제합니다. 따라서 에이전트 실행 한 번은 전체 실행 동안 세션을 열어 두지 않고, 도구 호출마다 세션 하나를 열고 호출이 반환되면 닫습니다. 이렇게 하면 오래 실행되는 에이전트가 도구 호출 사이에 유휴 연결을 붙잡고 있지 않으며, 발견 컨텍스트가 종료된 뒤에도 도구를 계속 호출할 수 있는 이유이기도 합니다.

여러 호출에 걸쳐 세션을 열어 두려면 에이전트를 호출할 때 어댑터의 컨텍스트를 열어 두세요. 재진입 가능한 클라이언트는 두 번째 연결을 열지 않고 기존 연결을 재사용합니다.

## 여러 서버

하나의 에이전트에 여러 서버의 도구를 제공하려면, 단일 집계 연결로 충분할 때는 `MCPConfig`를, 각 서버에 자체 연결이 필요할 때는(서로 다른 [프로토콜 세대](#protocol-eras), [서버별 인증](auth.md#per-server-authentication), 클라이언트별로 설정한 [공유 풀](#shared-connection-pool)) `ClientGroup`을 선택하세요.

### `MCPConfig`로 집계 연결 하나 만들기

어댑터에 `MCPConfig` dict를 전달하면 하나의 집계 엔드포인트 뒤에 있는 여러 서버에 연결합니다. FastMCP는 모든 도구 이름 앞에 설정 키를 붙이므로, 두 서버가 같은 도구 이름을 노출하더라도 모델에 전달되는 목록에서 구별할 수 있습니다.

```python
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

CONFIG = {
    "mcpServers": {
        "weather": {"command": "python", "args": ["/path/to/weather_server.py"]},
        "calc": {"command": "python", "args": ["/path/to/calc_server.py"]},
    }
}

async def fleet_agent(config):
    async with MCPAdapter(config) as adapter:
        # Every tool is prefixed with its config key (`weather_...`, `calc_...`),
        # so two servers exposing the same tool name stay distinguishable.
        tools = await adapter.list_tools()
        return create_agent("claude-sonnet-5", tools)
```

각 백엔드는 독립적으로 지정되므로 서버 묶음 안에서 전송 방식을 섞을 수 있습니다. 한 서버는 stdio로, 다른 서버는 HTTP로 연결할 수 있습니다. 다만 `MCPConfig` 묶음은 협상된 하나의 [프로토콜 세대](#protocol-eras)를 모든 백엔드가 공유합니다. 레거시 전용 서버를 추가하면 묶음 전체가 레거시 세대로 내려갑니다.

### `ClientGroup`으로 독립적인 연결 만들기

각 서버를 자체 연결로 유지하려면 [`ClientGroup`](https://gofastmcp.com/clients/client-groups)을 전달합니다. 각 멤버는 협상된 프로토콜 세대, 인증, 핸들러를 독립적으로 유지하고, 그룹은 각 호출을 그 도구를 알린 클라이언트로 라우팅합니다. 덕분에 레거시 서버와 최신 서버를 나란히 실행할 수 있으며, 같은 방식으로 도구에 네임스페이스를 지정하므로 여러 서버의 동일한 도구 이름이 절대 충돌하지 않습니다.

```python
from fastmcp.client import Client
from fastmcp.client.group import ClientGroup
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

async def agent_from_group(legacy_url: str, modern_url: str):
    # One connection per server: a `ClientGroup` keeps each server on its own
    # negotiated protocol era, so a legacy and a modern server run side by side.
    # It also namespaces every tool as `{server}_{tool}`, so two servers exposing
    # the same tool name stay distinct.
    group = ClientGroup(
        {
            "weather": Client(legacy_url, mode="legacy"),
            "calc": Client(modern_url, mode="auto"),
        }
    )
    async with MCPAdapter(group) as adapter:
        tools = await adapter.list_tools()
        return create_agent("claude-sonnet-5", tools)
```

## 배포 확장하기

많은 실행을 처리하는 배포에서는 실행마다 MCP 도구를 발견하고 실행에 걸쳐 연결을 재사용해야 합니다. 아래의 `make_graph` 함수가 그래프 팩토리입니다. [`langgraph dev`](https://docs.langchain.com/oss/python/langgraph/local-server)가 이 함수를 호출하면 함수는 현재 도구 카탈로그를 발견하고 에이전트를 반환합니다. 발견 비용을 줄이려면 [공유 연결 풀](#shared-connection-pool)과 [응답 캐시](#caching)를 사용하세요.

```python
SERVERS = {
    "weather": "http://localhost:8001/mcp",
    "calc": "http://localhost:8002/mcp",
}

async def make_graph():
    """Build an agent over an MCP fleet. Called once per run by `langgraph dev`."""
    config = {"mcpServers": {name: {"url": url} for name, url in SERVERS.items()}}
    # A long-lived deployment discovers per run, but reuses one HTTP connection
    # pool underneath. `cache_mode="use"` serves a cached tool list within the
    # server's TTL instead of re-listing on every run.
    async with MCPAdapter(config) as adapter:
        tools = await adapter.list_tools(cache_mode="use")
        return create_agent("claude-sonnet-5", tools)
```

!!! note

    `langgraph dev` 그래프 팩토리에서는 어노테이션된 매개변수 타입과 반환 타입을 `TYPE_CHECKING`에서만이 아니라 런타임에도 임포트할 수 있어야 합니다. `langgraph-api`는 `typing.get_type_hints()`로 팩토리를 분류하며, 어노테이션을 해석할 수 없으면 런타임 대신 config dict를 주입합니다.

[Agent Server](https://docs.langchain.com/langsmith/agent-server)에서는 `langgraph.json`의 `graphs` 항목이 `make_graph`를 가리키게 하세요. 예를 들어 함수가 `my_project.agents`에 있으면 `my_project.agents:make_graph`입니다. `list_tools()`에서 얻은 도구는 어댑터 컨텍스트가 종료된 뒤에도 호출할 수 있으므로, 대부분의 MCP 구성에서는 발견한 뒤 에이전트를 반환하는 것으로 충분합니다. 실행 전후로 정리 작업이 필요하거나, `execution_runtime`으로 스키마와 상태를 읽을 때 비용이 큰 MCP 작업을 건너뛰는 경우에는 [컨텍스트 관리자 팩토리](https://docs.langchain.com/langsmith/graph-rebuild#context-manager-factory)를 사용하세요.

각 호출자를 위한 토큰을 발급하는 사용자별 인증을 포함해 완전히 작동하는 배포 예제는 [인증](auth.md#per-user-authentication)을 참고하세요.

### 공유 연결 풀

기본적으로 각 FastMCP 클라이언트는 자체 HTTP 연결을 관리합니다. 여러 서버 묶음이나 많은 동시 실행에서는 독립적인 풀이 많아진다는 뜻입니다. 풀 하나를 공유하려면 단일 전송 객체에서 가져오는 `httpx_client_factory`를 전달하고, 어떤 클라이언트도 그것을 닫지 못하게 하면서 빌려주세요.

```python
import httpx2
from fastmcp.client import Client
from fastmcp.client.group import ClientGroup
from fastmcp.client.transports import StreamableHttpTransport
from langchain.mcp import MCPAdapter

# One connection pool, shared by every server the deployment talks to.
_POOL = httpx2.AsyncHTTPTransport()

class _SharedPool(httpx2.AsyncBaseTransport):
    """Lend `_POOL` to each client without letting any client close it."""

    handle_async_request = _POOL.handle_async_request

    async def aclose(self) -> None: ...

def _client_factory(**kwargs: object) -> httpx2.AsyncClient:
    return httpx2.AsyncClient(transport=_SharedPool(), **kwargs)

async def load_over_shared_pool(servers: dict[str, str]) -> list:
    # Every client draws HTTP connections from the same pool, so a fleet of
    # servers does not each open its own.
    group = ClientGroup(
        {
            name: Client(
                StreamableHttpTransport(url, httpx_client_factory=_client_factory)
            )
            for name, url in servers.items()
        }
    )
    async with MCPAdapter(group) as adapter:
        return await adapter.list_tools()
```

모든 클라이언트가 `_POOL`에서 빌리므로, 배포는 서버마다 하나씩이 아니라 전체 묶음에 대해 하나의 HTTP 연결 집합을 엽니다.

## 캐싱

FastMCP는 `list_tools`의 결과를 캐싱할 수 있으므로 반복된 발견에서 네트워크 왕복을 피할 수 있습니다. 캐싱은 직접 켜야 하고 서버 자체의 캐시 힌트를 따르므로, 힌트를 알리는 최신 세대 서버에서만 효과가 있습니다.

`list_tools()`는 발견이 설정된 캐시를 읽는 방식을 선택하는 `cache_mode`를 받습니다.

- **`use`**(기본값): 캐싱된 도구 목록이 있고 아직 서버의 TTL 힌트 안에 있으면 제공하고, 그렇지 않으면 가져와 저장합니다.
- **`refresh`**: 서버에서 새 목록을 가져와 캐시를 다시 채웁니다.
- **`bypass`**: 캐시를 완전히 건너뜁니다.

```python
tools = await adapter.list_tools(cache_mode="refresh")
```

캐시와 주체별 격리는 `Client(cache=...)`로 클라이언트 자체에 설정합니다. 여러 복제본에 걸친 공유 저장소나 사용자별로 캐싱된 응답을 분할하는 방법은 FastMCP 문서의 [응답 캐싱](https://gofastmcp.com/clients/client#response-caching)을 참고하세요.

## 프로토콜 세대

MCP는 클라이언트와 서버가 서로 지원하는 것에 합의하는 방식을 변경했습니다. **레거시** 세대는 모든 연결을 `initialize` 핸드셰이크로 시작합니다. **최신** 세대(프로토콜 버전 `2026-07-28` 이상)는 서버의 `server/discover` 엔드포인트를 조사해 지원 여부를 발견합니다. FastMCP가 연결마다 세대를 협상하므로 LangChain 쪽에서는 특정 서버가 어느 세대를 사용하는지 알 필요가 없습니다.

세대가 다른 서버의 도구를 하나의 에이전트에 담으려면, [`ClientGroup`](#independent-connections-with-clientgroup)을 사용하거나 서버마다 어댑터를 하나씩 사용해 각 서버에 자체 연결을 제공하세요. 그러면 각 서버가 지원하는 가장 좋은 세대를 유지합니다. 미리 만든 `fastmcp.Client`는 `mode` 매개변수로 세대를 선택합니다.

```python
from fastmcp.client import Client

async def agent_across_eras(legacy_target, modern_target):
    # MCP has two protocol eras. FastMCP negotiates per connection, so a
    # separate adapter per server lets each keep the best era its own server
    # supports. `mode="legacy"` pins the handshake era; `mode="auto"` (the
    # default) negotiates the newest the server understands.
    legacy = Client(legacy_target, mode="legacy")
    modern = Client(modern_target, mode="auto")
    async with (
        MCPAdapter(legacy) as legacy_adapter,
        MCPAdapter(modern) as modern_adapter,
    ):
        tools = await legacy_adapter.list_tools() + await modern_adapter.list_tools()
        return create_agent("claude-sonnet-5", tools)
```

대신 두 서버를 하나의 `MCPConfig` 묶음으로 전달하면 묶음에 있는 모든 서버에 대해 하나의 세대를 협상하므로, 멤버가 요구하는 가장 오래된 세대로 모든 서버가 내려갑니다.

전체 협상 규칙은 FastMCP 문서의 [프로토콜 협상](https://gofastmcp.com/clients/client#protocol-negotiation)을 참고하세요.

## 함께 보기

- [인증](auth.md): 베어러, OAuth, 사용자별 자격 증명.

- [로컬 Agent Server 실행하기](https://docs.langchain.com/oss/python/langgraph/local-server): 오래 실행되는 배포를 위한 그래프 팩토리.
- [런타임에 그래프 다시 빌드하기](https://docs.langchain.com/langsmith/graph-rebuild): 컨텍스트 관리자 패턴을 포함한 Agent Server용 팩토리 형식.
- [FastMCP 연결 수명 주기](https://gofastmcp.com/clients/client#connection-lifecycle)
- [MCP 설정 형식](https://gofastmcp.com/integrations/mcp-json-configuration)
