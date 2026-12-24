<!-- 원문: https://docs.langchain.com/langsmith/trace-with-mcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# MCP 서버 추적하기

Python 및 JavaScript SDK를 사용해, 호출하는 에이전트를 변경하지 않고 Model Context Protocol 서버의 모든 도구 호출을 LangSmith에서 추적합니다.

[Model Context Protocol(MCP)](https://modelcontextprotocol.io)은 서버가 노출하는 도구를 에이전트가 호출할 수 있게 하는 개방형 프로토콜입니다. MCP 서버를 만들 때 LangSmith는 프로덕션에서 에이전트가 도구를 어떻게 사용하는지 이해하도록 돕습니다. 각 도구 호출을 추적하고, 사용량과 신뢰성을 모니터링하고, 실패를 찾고, 도구 품질을 평가할 수 있습니다.

이 안내에서는 호출하는 에이전트를 변경하지 않고 LangSmith Python 또는 JavaScript SDK로 MCP 서버를 추적하는 방법을 보여 줍니다. 소유하지 않은 서버를 추적하려면 [소유하지 않은 서버 추적하기](#trace-servers-you-do-not-own)를 참고하세요.

## MCP 서버를 추적하는 이유

MCP 서버는 제품이고 에이전트는 그 사용자입니다. 서버를 추적하면 에이전트가 실제로 어떻게 사용하는지 알 수 있습니다.

- **모든 도구 호출 확인**: 에이전트가 보낸 인수와 서버가 반환한 결과입니다.
- **사용량과 신뢰성 추적**: 사전 구축된 [대시보드](dashboards.md)가 가장 많이 호출된 도구의 실행 수, 오류율, 지연 시간을 차트로 표시합니다.
- **실패 조기 발견**: MCP 오류 결과를 반환하는 호출은 오류로 표시됩니다. 오류율이나 지연 시간에 [알림](alerts.md)을 설정하세요.
- **도구 개선**: 도구 설명, 스키마, 응답을 변경하면서 [온라인 평가자](evaluation-concepts.md#online-evaluations)로 도구 결과를 채점합니다.

## 작동 방식

LangSmith SDK로 서버에 추적을 추가합니다. 어떤 에이전트나 클라이언트가 호출했든 서버가 실행하는 각 도구 호출은 LangSmith의 `tool` 실행이 됩니다. 서버를 호출하는 에이전트는 변경할 필요가 없습니다.

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, system-ui, sans-serif","lineColor":"#40668D","primaryColor":"#E5F4FF","primaryTextColor":"#030710","primaryBorderColor":"#006DDD","clusterBkg":"transparent"}}}%%
flowchart LR
    AG("<div style='padding:2px 6px'><b>Any agent or MCP client</b><br/>No changes needed</div>")
    SV("<div style='padding:2px 6px'><b>Your MCP server</b><br/>Traced with the LangSmith SDK</div>")
    LS("<div style='padding:2px 6px'><b>LangSmith</b><br/>Traces, dashboards, and alerts</div>")

    AG -->|"tools/call"| SV
    SV -->|"One tool run per call"| LS

    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68,rx:10,ry:10
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710,rx:10,ry:10
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33,rx:10,ry:10

    class AG neutral
    class SV process
    class LS output
```

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 추적 설정하기

SDK 통합은 [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk)와 [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)로 만든 서버를 지원합니다. 다른 MCP 라이브러리는 [도구 호출 수동 계측하기](#instrument-tool-calls-manually)를 참고하세요.

=== "Python"

    ### 패키지 설치하기

    !!! note

        `langsmith>=0.16.3`과 `mcp>=2`가 필요합니다. `configure_mcp`에는 `langsmith>=0.16.4`가 필요합니다. `mcp` 1.x를 사용하는 서버는 `mcp>=2`로 업그레이드하거나 [도구 호출을 수동으로 계측](#instrument-tool-calls-manually)하세요.

    === "pip"

        ```bash
        pip install "langsmith>=0.16.4" "mcp>=2"
        ```

    === "uv"

        ```bash
        uv add "langsmith>=0.16.4" "mcp>=2"
        ```

    ### 환경 설정하기

    서버 프로세스에 다음 변수를 설정합니다.

    ```bash title="Shell"
    export LANGSMITH_TRACING=true
    export LANGSMITH_API_KEY=<your-api-key>

    # Select the registered agent and environment
    export LANGSMITH_AGENT_ID="<your-agent-id>"
    export LANGSMITH_AGENT_ENVIRONMENT="local"

    # For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
    export LANGSMITH_WORKSPACE_ID=<your-workspace-id>
    ```

    ### 서버 추적하기

    `MCPServer`나 저수준 `mcp.server.lowlevel.Server`를 `wrap_mcp_server`에 전달합니다. 서버가 실행하는 각 도구 호출은 `tool` 실행이 됩니다.

    ```python title="server.py"
    from mcp.server.mcpserver import MCPServer

    from langsmith.integrations.mcp import wrap_mcp_server

    mcp = wrap_mcp_server(MCPServer("weather"))

    @mcp.tool()
    def get_weather(city: str) -> str:
        """Get the weather for a city."""
        return f"It is sunny in {city}."

    if __name__ == "__main__":
        mcp.run(transport="streamable-http")
    ```

    서버를 하나씩 감싸지 않고 프로세스의 모든 서버를 추적하려면, 대신 서버를 만들기 전에 시작 시점에 `configure_mcp`를 한 번 호출합니다.

    ```python
    from langsmith.integrations.mcp import configure_mcp

    configure_mcp()
    ```

    `configure_mcp`는 `mcp` 패키지를 패치하므로 호출 이후에 만든 모든 `MCPServer`나 저수준 `Server`가 추적됩니다. 같은 프로세스에 있는 `mcp.Client`나 `mcp.ClientSession`의 각 `call_tool`도 추적합니다. `mcp>=2`가 설치되어 있지 않으면 `False`를 반환합니다.

    ### 서버를 실행하고 도구 호출하기

    서버를 시작합니다. 서버는 `http://localhost:8000/mcp`에서 수신 대기합니다.

    ```bash
    python server.py
    ```

    에이전트 같은 아무 MCP 클라이언트에서 도구를 호출합니다. 이 클라이언트에는 추적 코드가 없습니다.

    ```python title="call_tool.py"
    import asyncio

    from mcp import Client

    async def main():
        async with Client("http://localhost:8000/mcp") as client:
            result = await client.call_tool("get_weather", {"city": "Paris"})
            print(result.content[0].text)

    asyncio.run(main())
    ```

## LangSmith에서 트레이스 보기

[LangSmith UI](https://smith.langchain.com)를 열고 에이전트 환경의 트레이스를 확인합니다. `get_weather`에 대한 각 호출은 `tool` 실행이 하나 있는 별도의 트레이스로 나타납니다.

```text
get_weather      tool run from your MCP server
```

각 도구 실행에는 다음이 표시됩니다.

- **입력과 출력**: 도구 인수와 전체 도구 결과입니다.
- **지연 시간**: 도구 호출에 걸린 시간입니다.
- **오류**: `isError`가 설정된 도구 결과는 `MCP tool returned an error` 메시지와 함께 오류로 나타납니다.

SDK 통합의 실행에는 `ls_integration: mcp` 메타데이터가 있습니다. 이를 기준으로 필터링하면 프로젝트의 MCP 도구 호출만 볼 수 있습니다. 여러 호출의 추세를 보려면 환경의 사전 구축된 [대시보드](dashboards.md)를 여세요. 가장 많이 호출된 도구 다섯 개의 실행 수, 오류율, 지연 시간이 포함됩니다.

상태 저장 스트리밍 가능 HTTP 서버처럼 서버가 MCP 세션 ID를 발급하면, 자체 트레이스를 시작하는 각 도구 실행은 그 세션에서 파생된 `thread_id`를 받으므로 세션의 호출이 하나의 [스레드](threads.md)로 그룹화됩니다. stdio를 통한 호출, 상태 비저장 요청, 클라이언트의 트레이스를 이어가는 실행은 서버에서 스레드 ID를 받지 않습니다. 이 페이지의 예제 서버는 세션 ID를 발급하지 않으므로 각 호출이 별도의 트레이스로 나타납니다.

## 고급 추적

서버를 추적하는 데는 위의 설정이면 충분합니다. MCP 클라이언트도 소유하고 있다면 함께 추적하고 클라이언트와 서버의 실행을 하나의 트레이스로 연결하세요. 클라이언트는 각 요청과 함께 트레이스 컨텍스트를 보내고 서버는 같은 트레이스를 이어가며, 둘이 별도의 프로세스에서 실행되더라도 마찬가지입니다.

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, system-ui, sans-serif","lineColor":"#40668D","primaryColor":"#E5F4FF","primaryTextColor":"#030710","primaryBorderColor":"#006DDD","clusterBkg":"transparent"}}}%%
flowchart LR
    AG("<div style='padding:2px 6px'><b>Your agent</b></div>")
    CL("<div style='padding:2px 6px'><b>MCP client</b><br/>Traced with the LangSmith SDK</div>")
    SV("<div style='padding:2px 6px'><b>MCP server</b><br/>Traced with the LangSmith SDK</div>")
    LS("<div style='padding:2px 6px'><b>LangSmith</b><br/>One trace</div>")

    AG --> CL
    CL -->|"tools/call + trace context"| SV
    CL -.->|"Client tool run"| LS
    SV -.->|"Server tool run"| LS

    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68,rx:10,ry:10
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710,rx:10,ry:10
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33,rx:10,ry:10

    class AG neutral
    class CL,SV process
    class LS output
```

양쪽을 추적하고 연결하면 `get_weather` 호출은 다음 트레이스를 만듭니다.

```text
weather_agent            your agent
└── get_weather          tool run from the MCP client
    └── get_weather      tool run from the MCP server
```

=== "Python"

    ### 클라이언트 추적하기

    `mcp.Client`나 `mcp.ClientSession`을 `wrap_mcp_client`에 전달합니다. 각 `call_tool`은 `tool` 실행이 됩니다. 호출이 추적되는 함수 안에서 발생하면 실행은 그 함수의 실행 아래에 중첩됩니다.

    ```python title="client.py"
    import asyncio

    from mcp import Client

    from langsmith import traceable
    from langsmith.integrations.mcp import wrap_mcp_client

    @traceable(name="weather_agent")
    async def main():
        async with Client("http://localhost:8000/mcp") as client:
            client = wrap_mcp_client(client)
            result = await client.call_tool("get_weather", {"city": "Paris"})
            print(result.content[0].text)

    asyncio.run(main())
    ```

    클라이언트 프로세스에도 [환경 설정하기](#configure-your-environment)의 `LANGSMITH_*` 변수를 설정하세요.

    ### 클라이언트와 서버 트레이스 연결하기

    기본적으로 클라이언트와 서버의 실행은 별도의 트레이스에 기록됩니다. 양쪽을 모두 소유하고 있다면 양쪽에 `distributed_tracing=True`를 설정하세요. 클라이언트는 요청의 `_meta` 필드에 트레이스 컨텍스트를 보내고 서버는 그 트레이스를 이어갑니다.

    ```python
    # client.py
    client = wrap_mcp_client(client, distributed_tracing=True)

    # server.py
    mcp = wrap_mcp_server(MCPServer("weather"), distributed_tracing=True)
    ```

    이렇게 변경하면 서버의 `get_weather` 실행이 `weather_agent` 트레이스 안에서 클라이언트의 `get_weather` 실행 아래에 나타납니다.

    `configure_mcp`도 `distributed_tracing`을 받으며, 이는 프로세스의 모든 서버와 클라이언트에 적용됩니다. `configure_mcp`에 더해 `wrap_mcp_server`나 `wrap_mcp_client`를 호출해도 각 도구 호출은 한 번만 기록되며, 이때 래퍼의 `distributed_tracing` 설정이 우선합니다.

    !!! warning

        트레이스 컨텍스트에는 클라이언트의 프로젝트, 태그, 메타데이터가 포함됩니다. 클라이언트에서는 자신이 소유한 서버에 대해서만 `distributed_tracing`을 켜세요. 서버에서는 기본적으로 꺼져 있으므로 클라이언트가 서버의 실행을 다른 트레이스나 프로젝트에 넣을 수 없습니다. 클라이언트도 소유하고 있을 때만 켜세요.

    요청에 파싱되지 않는 트레이스 컨텍스트가 있으면 서버는 이를 무시하고 새 트레이스를 시작합니다. 도구 호출은 그대로 실행됩니다. LangSmith가 트레이스 컨텍스트를 전파하는 방식은 [분산 추적 구현하기](distributed-tracing.md)를 참고하세요.

## 도구 호출 수동 계측하기

서버가 `mcp` 1.x처럼 SDK 통합이 지원하지 않는 MCP 라이브러리를 사용한다면 `traceable`로 도구 호출을 추적하세요. 도구의 작업을 `run_type="tool"`로 표시한 함수에 넣고 도구 핸들러에서 호출합니다. 이 예제는 설명을 위해 `MCPServer`를 사용합니다. 패턴은 어떤 라이브러리에서나 같습니다.

```python
from mcp.server.mcpserver import MCPServer

from langsmith import traceable

mcp = MCPServer("weather")

@traceable(run_type="tool", name="get_weather")
def lookup_weather(city: str) -> str:
    return f"It is sunny in {city}."

@mcp.tool()
def get_weather(city: str) -> str:
    """Get the weather for a city."""
    return lookup_weather(city)
```

도구 핸들러 자체에는 `traceable`을 붙이지 마세요. 함수 시그니처에 `config` 매개변수를 추가하며, 그러면 이 매개변수가 도구의 입력 스키마에 나타납니다. `traceable`에 대한 자세한 내용은 [사용자 지정 계측](annotate-code.md)을 참고하세요.

## 소유하지 않은 서버 추적하기

SDK 통합은 직접 실행하는 서버와 클라이언트를 추적합니다. 타사 MCP 서버에 대한 에이전트의 호출을 추적하려면 대신 다음 중 하나를 사용하세요.

- **[LangSmith CLI 프록시](langsmith-cli.md#trace-an-mcp-server)**: 로컬 또는 원격 MCP 서버 앞에서 `langsmith mcp proxy`를 실행합니다. 코드를 변경할 필요가 없습니다.
- **[Tool Gateway](https://docs.langchain.com/langsmith/tool-gateway-traces)**: Tool Gateway를 통해 MCP 서버를 호출하는 에이전트는 호출마다 트레이스를 얻습니다. 이 트레이스는 메타데이터만 기록하며 도구 인수나 결과는 기록하지 않습니다.

## 함께 보기

- [분산 추적 구현하기](distributed-tracing.md)
- [사용자 지정 계측](annotate-code.md)
- 도구 오류율이나 지연 시간에 [알림 설정하기](alerts.md)
- [온라인 평가자로 도구 결과 채점하기](evaluation-concepts.md#online-evaluations)
- 에이전트가 수행하는 MCP 도구 호출을 포함한 [Claude Code 세션 추적하기](trace-claude-code.md)
- `langchain-mcp-adapters`로 불러온 도구를 포함한 [LangChain 에이전트 추적하기](trace-with-langchain.md)
