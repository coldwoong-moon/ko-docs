<!-- 원문: https://docs.langchain.com/oss/python/langchain/mcp | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# Model Context Protocol(MCP)

MCPAdapter로 LangChain 에이전트를 MCP 서버에 연결합니다.

[Model Context Protocol(MCP)](https://modelcontextprotocol.io)은 애플리케이션이 언어 모델에 도구와 컨텍스트를 제공하는 방식을 표준화한 개방형 프로토콜입니다. LangChain 에이전트는 [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)를 통해 MCP 서버에 정의된 도구를 호출합니다. 이 어댑터는 서버의 도구를 발견하고, [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 바로 전달할 수 있는 LangChain 도구로 변환합니다.

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 전송 방식 추론, 프로토콜 협상, 연결 관리, 인증을 처리하는 [FastMCP](https://gofastmcp.com) 위에 만들어졌습니다. 이 섹션은 LangChain에 특화된 계층을 다루고, 그 아래의 연결에 대한 세부 사항은 FastMCP 클라이언트 문서로 연결합니다.

!!! note

    `langchain.mcp` 네임스페이스에는 `langchain[mcp]>=1.4.0`이 필요하며 베타입니다. 이 네임스페이스에서 임포트하면 프로세스당 한 번 `LangChainBetaWarning`이 발생합니다. API가 변경될 수 있습니다.

    v1.4.0 이전에 MCP를 사용했다면 [`langchain-mcp-adapters`에서 마이그레이션하기](../migrate/langchain-mcp-adapters.md)를 참고하세요.

## 설치

FastMCP를 함께 가져오는 `mcp` 엑스트라로 LangChain을 설치합니다.

=== "pip"

    ```bash
    pip install "langchain[mcp]"
    ```

=== "uv"

    ```bash
    uv add "langchain[mcp]"
    ```

## 빠른 시작

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)를 열고, `list_tools()`로 서버의 도구를 발견하고, 컨텍스트 안에서 에이전트를 만듭니다. 도구가 클라이언트를 보유하므로 컨텍스트가 종료된 뒤에도 에이전트를 계속 사용할 수 있습니다.

```python
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

async def main():
    async with MCPAdapter("https://example.com/mcp") as adapter:
        tools = await adapter.list_tools()
        agent = create_agent("claude-sonnet-5", tools)
        return await agent.ainvoke({"messages": [{"role": "user", "content": "..."}]})
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/e569af83-e54d-4eab-af08-38bcc512b630/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

??? note "LangChain 문서 MCP 서버"

    [LangChain 문서 MCP 서버](https://docs.langchain.com/use-these-docs)는 `https://docs.langchain.com/mcp`에 있는 공개 HTTP 엔드포인트입니다.

    에이전트를 연결하면 사용자 지정 도구를 작성하지 않고 문서를 검색하고 읽을 수 있습니다.

    ```python hl_lines="6"
    from langchain.agents import create_agent
    from langchain.mcp import MCPAdapter

    async def main():
        async with MCPAdapter("https://docs.langchain.com/mcp") as adapter:
            tools = await adapter.list_tools()
            agent = create_agent("claude-sonnet-5", tools)
            return await agent.ainvoke(
                {
                    "messages": [
                        {
                            "role": "user",
                            "content": "How do I add short-term memory to a LangChain agent?",
                        }
                    ]
                }
            )
    ```

    !!! note

        문서 MCP 서버는 공개되어 있으며 API 키가 필요하지 않습니다. IDE와 코딩 에이전트(Claude Code, Cursor 등) 설정은 [프로그램에서 문서 사용하기](https://docs.langchain.com/use-these-docs)를 참고하세요.

    서버는 다음 도구를 제공합니다.

    | 도구 | 설명 |
    |------|-------------|
    | `search_docs_by_lang_chain` | 관련 안내서, 방법 안내, 예제를 문서에서 검색합니다. |
    | `query_docs_filesystem_docs_by_lang_chain` | 가상 파일 시스템(`rg`, `head`, `cat` 및 관련 명령)을 통해 문서를 읽거나 검색합니다. |
    | `submit_feedback` | 문서 페이지의 문제를 보고합니다. |

## 전송 방식

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 제공한 대상에서 전송 방식을 추론합니다. 프로세스 내 서버, stdio를 통한 로컬 스크립트, 원격 URL의 차이는 대상뿐입니다.

```python
from pathlib import Path

from langchain.mcp import MCPAdapter

# An in-process FastMCP server: no subprocess, no socket. Ideal for tests.
in_memory = MCPAdapter(server)  # a FastMCP instance

# A script path is launched over stdio, one subprocess per adapter.
stdio = MCPAdapter(Path("weather_server.py"))

# A string must be an http(s) URL, reached over streamable HTTP.
http = MCPAdapter("https://example.com/mcp")
```

대상은 다음 중 하나일 수 있습니다.

- **`http`/`https` URL**(`str`): Streamable HTTP로 연결합니다.
- **스크립트 경로**(`Path`): 서브프로세스로 시작해 stdio로 연결합니다.
- **전송 객체**(`StreamableTransport`): 미리 설정한 전송 객체. [클라이언트 전송 방식](https://gofastmcp.com/clients/transports)을 참고하세요.
- **프로세스 내 `FastMCP` 서버**: 서브프로세스나 소켓 없이 메모리에서 연결합니다.
- **`MCPConfig` dict**(`{"mcpServers": {...}}`): 하나의 어댑터 뒤에 있는 여러 서버. [연결](connections.md#multiple-servers)을 참고하세요.
- **미리 만든 `fastmcp.Client`**: 전송 방식, [캐싱](https://gofastmcp.com/clients/client#response-caching), [프로토콜 협상](https://gofastmcp.com/clients/client#protocol-negotiation)을 완전히 제어할 때 사용합니다.

!!! warning

    `str` 대상은 `http` 또는 `https` URL이어야 합니다. FastMCP는 문자열을 URL인지 검사하기 전에 파일 시스템 경로인지 먼저 검사하므로, 존재하는 `.py`나 `.js` 파일의 이름인 문자열은 그 파일을 서브프로세스로 실행하게 됩니다. 문자열은 설정이나 모델에서 대상이 전달되는 가장 흔한 형태이므로, [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 URL 형태와 일치하지 않는 문자열을 거부합니다.

## 다음 단계

- **[도구](tools.md)**

    MCP 도구를 에이전트에 불러오고, 실행을 제어하고, 출력을 처리합니다.

- **[연결](connections.md)**

    연결 수명 주기, 여러 서버, 프로토콜 세대, 캐싱.

- **[인증](auth.md)**

    베어러 토큰, OAuth 2.1, 사용자별 서버 인증.
