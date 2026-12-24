<!-- 원문: https://docs.langchain.com/langsmith/server-mcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server의 MCP 엔드포인트

Model Context Protocol(MCP)은 도구와 데이터 소스를 모델에 구애받지 않는 형식으로 기술하는 개방형 프로토콜로, LLM이 구조화된 API를 통해 이를 발견하고 사용할 수 있게 합니다.

[Agent Server](agent-server.md)는 [Streamable HTTP 전송 방식](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http)으로 MCP를 구현합니다. 이를 통해 LangGraph **에이전트**를 **MCP 도구**로 노출할 수 있으며, Streamable HTTP를 지원하는 모든 MCP 호환 클라이언트에서 사용할 수 있습니다.

MCP 엔드포인트는 [Agent Server](agent-server.md)의 `/mcp`에서 사용할 수 있습니다.

Agent Server는 `2024-11-05`부터 `2026-07-28`까지의 MCP 프로토콜 리비전을 지원합니다. `2025-11-25`까지의 리비전을 사용하는 클라이언트는 `initialize` 핸드셰이크로 시작합니다. `2026-07-28`에서는 각 요청이 `_meta`와 `MCP-Protocol-Version` 헤더에 자체 프로토콜 메타데이터를 담으므로 클라이언트가 핸드셰이크 없이 연결합니다. 에이전트가 입력을 받으려고 일시 중지하면 Agent Server는 elicitation을 지원하는 클라이언트에 입력을 요청합니다. 자세한 내용은 [MCP를 통한 휴먼 인 더 루프](https://docs.langchain.com/langsmith/server-mcp-elicitation)를 참고하세요.

!!! note

    이 페이지에서 설명하는 프로토콜 리비전, 도구 필드, 결과 형식, 세션 동작, `Origin` 검사에는 `langgraph-api>=0.18.0`이 필요합니다.

LangSmith Managed Agents 배포는 Agent Server에서 실행되므로 같은 `/mcp` 엔드포인트를 노출합니다. Managed Agents의 URL 확인 방법과 ID 헤더는 [MCP 클라이언트를 관리형 에이전트에 연결하기](https://docs.langchain.com/langsmith/python/managed-agents-mcp-endpoint)를 참고하세요.

[사용자 지정 인증 미들웨어](custom-auth.md)를 설정해 MCP 서버에서 사용자를 인증하고 LangSmith 배포 안에서 사용자 범위 도구에 접근할 수 있습니다.

이 흐름의 아키텍처 예시는 다음과 같습니다.

```mermaid
sequenceDiagram
  %% Actors
  participant ClientApp as Client
  participant AuthProv  as Auth Provider
  participant LangGraph as Agent Server
  participant SecretStore as Secret Store
  participant MCPServer as MCP Server

  %% Platform login / AuthN
  ClientApp  ->> AuthProv: 1. Login (username / password)
  AuthProv   -->> ClientApp: 2. Return token
  ClientApp  ->> LangGraph: 3. Request with token

  Note over LangGraph: 4. Validate token (@auth.authenticate)
  LangGraph  -->> AuthProv: 5. Fetch user info
  AuthProv   -->> LangGraph: 6. Confirm validity

  %% Fetch user tokens from secret store
  LangGraph  ->> SecretStore: 6a. Fetch user tokens
  SecretStore -->> LangGraph: 6b. Return tokens

  Note over LangGraph: 7. Apply access control (@auth.on.*)

  %% MCP round-trip
  Note over LangGraph: 8. Build MCP client with user token
  LangGraph  ->> MCPServer: 9. Call MCP tool (with header)
  Note over MCPServer: 10. MCP validates header and runs tool
  MCPServer  -->> LangGraph: 11. Tool response

  %% Return to caller
  LangGraph  -->> ClientApp: 12. Return resources / tool output
```

## 요구 사항

MCP를 사용하려면 다음 의존성이 설치되어 있어야 합니다.

* `langgraph-api >= 0.2.3`
* `langgraph-sdk >= 0.1.61`

다음 명령으로 설치합니다.

=== "pip"

    ```bash
    pip install "langgraph-api>=0.2.3" "langgraph-sdk>=0.1.61"
    ```

=== "uv"

    ```bash
    uv add "langgraph-api>=0.2.3" "langgraph-sdk>=0.1.61"
    ```

`langgraph-api` 0.18.0 이상에서는 `langgraph-api`가 요구하는 버전 범위의 `mcp` 패키지도 엔드포인트에 필요합니다. `langgraph-api`를 설치하면 함께 제공됩니다. 의존성이 다른 버전의 `mcp`를 고정하고 있으면 Agent Server는 엔드포인트 없이 시작되고 `MCP endpoint disabled: the installed MCP SDK is not supported`를 로그로 남깁니다. 이때 `/info` 응답은 `flags` 아래에 `"mcp": false`를 보고합니다.

## 사용 방법 개요

MCP를 활성화하려면 다음과 같이 합니다.

* langgraph-api>=0.2.3을 사용하도록 업그레이드합니다. LangSmith를 배포하는 경우 새 리비전을 만들면 자동으로 처리됩니다.
* MCP 도구(에이전트)는 자동으로 노출됩니다.
* Streamable HTTP를 지원하는 MCP 호환 클라이언트로 연결합니다.

### 클라이언트

MCP 호환 클라이언트를 사용해 Agent Server에 연결합니다. 다음 예제는 여러 프로그래밍 언어로 연결하는 방법을 보여 줍니다.

=== "Python"

    MCP extra를 포함해 LangChain을 설치합니다.

    === "pip"

        ```bash
        pip install "langchain[mcp]"
        ```

    === "uv"

        ```bash
        uv add "langchain[mcp]"
        ```

    원격 MCP 엔드포인트에 연결하고 에이전트를 도구로 사용합니다.

    ```python
    import asyncio
    import os

    from fastmcp.client import Client
    from fastmcp.client.transports import StreamableHttpTransport
    from langchain.agents import create_agent
    from langchain.mcp import MCPAdapter

    async def main():
        async with MCPAdapter(
            Client(
                StreamableHttpTransport(
                    "https://mcp-finance-agent.xxx.us.langgraph.app/mcp",
                    headers={"X-Api-Key": os.environ["LANGSMITH_API_KEY"]},
                )
            )
        ) as adapter:
            # Load the remote graph as if it was a tool
            tools = await adapter.list_tools()

            agent = create_agent("gpt-6.1-sol", tools)
            agent_response = await agent.ainvoke(
                {"messages": "What can the finance agent do for me?"}
            )
            print(agent_response)

    if __name__ == "__main__":
        asyncio.run(main())
    ```

## 에이전트를 MCP 도구로 노출하기

배포하면 에이전트가 다음 구성의 도구로
MCP 엔드포인트에 나타납니다.

* **도구 이름**: 에이전트의 이름입니다. Agent Server는 앞뒤 공백을 제거하고 연속된 공백을 각각 `_`로 바꿉니다. 또한 MCP가 도구 이름에 허용하지 않는 문자를 제거하고 이름을 128자로 자릅니다.
* **도구 제목**: 에이전트의 이름입니다.
* **도구 설명**: 에이전트의 설명이며, 에이전트에 설명이 없으면 `Tool based on the <name> assistant`입니다.
* **도구 입력 스키마**: 에이전트의 입력 스키마입니다.
* **도구 주석**: `readOnlyHint`, `destructiveHint`, `idempotentHint`는 `false`이고 `openWorldHint`는 `true`입니다.

입력 스키마를 생성할 수 없는 에이전트는 도구 목록에서 제외됩니다.

도구는 에이전트의 최종 출력을 JSON 텍스트로 반환합니다. 실행이 실패하면 결과는 오류이며, 그 텍스트에는 예외 타입과 메시지가 콜론으로 구분되어 표시됩니다.

에이전트의 [런타임 컨텍스트](https://docs.langchain.com/oss/python/langgraph/graph-api#runtime-context)를 설정하려면 `tools/call` 매개변수에 `arguments`와 나란히 `context` 객체를 추가합니다.

### 이름과 설명 설정하기

에이전트의 이름과 설명은 `langgraph.json`에서 설정할 수 있습니다.

```json
{
    "graphs": {
        "my_agent": {
            "path": "./my_agent/agent.py:graph",
            "description": "A description of what the agent does"
        }
    },
    "env": ".env"
}
```

배포한 뒤에는 LangGraph SDK로 이름과 설명을 업데이트할 수 있습니다.

### 스키마

불필요한 내부 복잡성이 LLM에 노출되지 않도록 명확하고 최소한인 입력 및 출력 스키마를 정의하세요.

기본 [MessagesState](https://docs.langchain.com/oss/python/langgraph/graph-api#messagesstate)는 `AnyMessage`를 사용합니다. 이는 많은 메시지 타입을 지원하지만 LLM에 직접 노출하기에는 너무 일반적입니다.

대신 명시적으로 타입을 지정한 입력 및 출력 구조를 사용하는 **사용자 지정 에이전트나 워크플로**를 정의하세요.

예를 들어 문서 관련 질문에 답하는 워크플로는 다음과 같을 수 있습니다.

```python
from langgraph.graph import StateGraph, START, END
from typing_extensions import TypedDict

# Define input schema
class InputState(TypedDict):
    question: str

# Define output schema
class OutputState(TypedDict):
    answer: str

# Combine input and output
class OverallState(InputState, OutputState):
    pass

# Define the processing node
def answer_node(state: InputState):
    # Replace with actual logic and do something useful
    return {"answer": "bye", "question": state["question"]}

# Build the graph with explicit schemas
builder = StateGraph(OverallState, input_schema=InputState, output_schema=OutputState)
builder.add_node(answer_node)
builder.add_edge(START, "answer_node")
builder.add_edge("answer_node", END)
graph = builder.compile()

# Run the graph
print(graph.invoke({"question": "hi"}))
```

자세한 내용은 [저수준 개념 안내](https://docs.langchain.com/oss/python/langgraph/graph-api#state)를 참고하세요.

## 배포에서 사용자 범위 MCP 도구 사용하기

!!! tip

    **사전 준비 사항**
    `langgraph_auth_user` 객체를 채우는 [사용자 지정 인증 미들웨어](custom-auth.md)를 직접 추가해, 그래프의 모든 노드에서 configurable 컨텍스트를 통해 이 객체에 접근할 수 있어야 합니다.

LangSmith 배포에서 사용자 범위 도구를 사용할 수 있게 하려면 다음과 같은 코드 조각을 구현하는 것부터 시작하세요.

```python
from fastmcp.client import Client
from langchain.mcp import MCPAdapter

async def mcp_tools_node(state, config):
    user = config["configurable"].get("langgraph_auth_user")
    # user includes github_token, email, etc.

    async with MCPAdapter(
        Client(
            "https://my-github-mcp-server/mcp",  # (1)
            auth=user["github_token"],  # (2)
        )
    ) as adapter:
        tools = await adapter.list_tools()  # (3)

    # Your tool-calling logic here

    tool_messages = ...
    return {"messages": tool_messages}
```

1. MCP 서버 URL입니다. URL 대상은 Streamable HTTP를 사용합니다.
2. `Client`에서 `auth=`로 bearer 토큰을 전달합니다. bearer가 아닌 헤더(예: `x-api-key`)에는 대신 `StreamableHttpTransport(url, headers=...)`를 사용합니다. [인증](https://docs.langchain.com/oss/python/langchain/mcp/auth)을 참고하세요.
3. MCP 서버에서 도구를 찾습니다.

*[런타임에 그래프를 다시 빌드](graph-rebuild.md)해 새 실행마다 다른 구성을 사용하는 방법으로도 할 수 있습니다.*

## 세션 동작

MCP 엔드포인트는 세션을 사용하지 않습니다. 각 `/mcp` 요청은 독립적이며, Agent Server는 이벤트 스트림이 아니라 JSON으로 응답합니다. 엔드포인트는 `POST` 요청만 받습니다. 입력을 받으려고 일시 중지한 도구 호출은 요청 사이에 서버에 상태를 유지하며, `requestState`로 연결됩니다. 자세한 내용은 [MCP를 통한 휴먼 인 더 루프](https://docs.langchain.com/langsmith/server-mcp-elicitation)를 참고하세요.

## 인증

`/mcp` 엔드포인트는 LangGraph API의 나머지 부분과 같은 인증을 사용합니다. 설정 방법은 [인증 안내](auth.md)를 참고하세요.

브라우저에서 보낸 요청처럼 `Origin` 헤더가 포함된 요청은 허용된 출처에서 와야 합니다. Agent Server는 [`http.cors` 구성](cli.md#customizing-http-middleware-and-headers)의 `allow_origins`나 `allow_origin_regex`, 또는 `CORS_ALLOW_ORIGINS` 환경 변수에서 허용된 출처를 읽습니다. 이 엔드포인트에서는 와일드카드(`*`)가 어떤 출처도 허용하지 않습니다. Agent Server는 `localhost`, `127.0.0.1`, `[::1]`의 출처를 항상 허용하고, 그 밖의 출처에서 온 요청은 HTTP 403으로 거부합니다.

## MCP 비활성화하기

MCP 엔드포인트를 비활성화하려면 `langgraph.json` 구성 파일에서 `disable_mcp`를 `true`로 설정합니다.

```json
{
  "$schema": "https://langgra.ph/schema.json",
  "http": {
    "disable_mcp": true
  }
}
```

그러면 서버가 `/mcp` 엔드포인트를 노출하지 않습니다.

엔드포인트는 각 도구 호출을 실행(runs) API를 통해 실행합니다. `disable_runs`가 `true`이면 모든 도구 호출이 JSON-RPC 오류 `-32602`로 실패합니다.
