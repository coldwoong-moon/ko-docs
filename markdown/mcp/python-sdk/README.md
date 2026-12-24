<!-- 원문: https://github.com/modelcontextprotocol/python-sdk/blob/v2.4.1/README.md | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP Python SDK

<strong>MCP 서버와 클라이언트를 만들기 위한 공식 Python SDK</strong>

[![PyPI][pypi-badge]][pypi-url]
[![MIT licensed][mit-badge]][mit-url]
[![Python Version][python-badge]][python-url]
[![Documentation][docs-badge]][docs-url]
[![Protocol][protocol-badge]][protocol-url]
[![Specification][spec-badge]][spec-url]

**[문서](https://py.sdk.modelcontextprotocol.io/)** · [시작하기](https://py.sdk.modelcontextprotocol.io/get-started/) · [API 레퍼런스](https://py.sdk.modelcontextprotocol.io/api/mcp/) · [마이그레이션 가이드](https://py.sdk.modelcontextprotocol.io/migration/)

## MCP란?

[Model Context Protocol](https://modelcontextprotocol.io)을 사용하면 데이터와 기능을 안전하고 표준화된 방식으로 LLM 애플리케이션에 노출하는 서버를 만들 수 있습니다. 웹 API와 비슷하지만 LLM 상호작용을 위해 설계되었다고 생각하면 됩니다. 이 SDK로 다음을 수행할 수 있습니다.

- 모든 MCP 호스트에 도구, 리소스, 프롬프트를 노출하는 **MCP 서버를 만듭니다**
- 모든 MCP 서버에 연결하는 **MCP 클라이언트를 만듭니다**
- 모든 표준 트랜스포트(stdio, Streamable HTTP, SSE)를 사용합니다

## 기능

- **타입 힌트에서 만드는 스키마.** [도구](https://py.sdk.modelcontextprotocol.io/servers/tools/), [리소스](https://py.sdk.modelcontextprotocol.io/servers/resources/), [프롬프트](https://py.sdk.modelcontextprotocol.io/servers/prompts/)를 Python 함수로 작성합니다. SDK가 스키마를 생성하고 인수의 유효성을 검사합니다.
- **모든 MCP 호스트와 동작.** Claude, Cursor, VS Code 등에 [서버를 연결](https://py.sdk.modelcontextprotocol.io/get-started/real-host/)합니다. 서버는 현재 프로토콜 버전과 [이전 버전](https://py.sdk.modelcontextprotocol.io/run/legacy-clients/)을 지원합니다.
- **로컬 또는 원격.** stdio나 Streamable HTTP로 [서버를 실행](https://py.sdk.modelcontextprotocol.io/run/)하거나 [FastAPI 또는 Starlette 앱에 추가](https://py.sdk.modelcontextprotocol.io/run/asgi/)합니다.
- **OAuth를 갖춘 클라이언트.** [모든 MCP 서버에 연결](https://py.sdk.modelcontextprotocol.io/client/)합니다. [OAuth 클라이언트](https://py.sdk.modelcontextprotocol.io/client/oauth/)가 액세스 토큰을 대신 가져오고, 저장하고, 갱신합니다.
- **프로덕션 준비 완료.** [인가](https://py.sdk.modelcontextprotocol.io/run/authorization/)를 요구하고, [OpenTelemetry](https://py.sdk.modelcontextprotocol.io/run/opentelemetry/)로 요청을 추적하고, [여러 워커를 실행](https://py.sdk.modelcontextprotocol.io/run/deploy/)합니다.
- **확장.** [MCP Apps](https://py.sdk.modelcontextprotocol.io/advanced/apps/)로 대화형 UI를 추가하거나, [스킬](https://py.sdk.modelcontextprotocol.io/advanced/skills/)을 제공하거나, [자체 확장을 작성](https://py.sdk.modelcontextprotocol.io/advanced/writing-extensions/)합니다.
- **쉬운 테스트.** 서브프로세스나 포트 없이 메모리 안에서 [pytest로 서버를 호출](https://py.sdk.modelcontextprotocol.io/get-started/testing/)합니다.

이 SDK는 하루 평균 1,000만 회 넘게 다운로드됩니다. 이 SDK를 사용하는 프로젝트로는 [Claude Agent SDK](https://github.com/anthropics/claude-agent-sdk-python), [FastMCP](https://github.com/PrefectHQ/fastmcp), [Google ADK](https://github.com/google/adk-python), [OpenAI Agents SDK](https://github.com/openai/openai-agents-python), [Strands Agents](https://github.com/strands-agents/harness-sdk)가 있습니다.

SDK가 유용하다면 [GitHub에서 별표를 눌러 주세요](https://github.com/modelcontextprotocol/python-sdk).

## 요구 사항

Python 3.11 이상이 필요합니다.

## 설치

```bash
uv add "mcp[cli]"      # or: pip install "mcp[cli]"
```

`cli` extra는 SDK에 `mcp` 명령줄 도구(`mcp dev`, `mcp run`, `mcp install`)를 추가합니다. 필요하지 않으면 일반 `mcp`를 설치하세요. 일회성 명령의 경우 프로젝트 없이도 `uv run --with "mcp[cli]" mcp ...`가 동작합니다.

## 15줄로 만드는 서버

`server.py`를 만듭니다.

```python
from mcp.server import MCPServer

mcp = MCPServer("Demo")


@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers."""
    return a + b


@mcp.resource("greeting://{name}")
def greeting(name: str) -> str:
    """Greet someone by name."""
    return f"Hello, {name}!"
```

*전체 예제: [docs_src/index/tutorial001.py](https://github.com/modelcontextprotocol/python-sdk/blob/main/docs_src/index/tutorial001.py)*

이것이 도구 하나와 템플릿 리소스 하나를 갖춘 완전한 MCP 서버입니다. [MCP Inspector](https://github.com/modelcontextprotocol/inspector)에서 열어 보세요.

```bash
uv run mcp dev server.py
```

`a=1`, `b=2`로 `add`를 호출하면 `3`이 반환됩니다.

작성하지 **않은** 것에 주목하세요. JSON 스키마도 없고(`a: int, b: int`가 *곧* 스키마임), 요청 파싱도, 유효성 검사 코드도, 프로토콜 처리도 없습니다. 타입 힌트가 있는 Python 함수 두 개와 독스트링뿐입니다.

여기서부터는 [시작하기](https://py.sdk.modelcontextprotocol.io/get-started/)에서 이어집니다.

## 10줄로 만드는 클라이언트

같은 패키지가 완전한 MCP **클라이언트**이기도 합니다. `server.py`를 HTTP로 제공합니다.

```bash
uv run mcp run server.py --transport streamable-http
```

그런 다음 `Client`가 이를 가리키게 합니다.

```python
import asyncio

from mcp import Client


async def main() -> None:
    async with Client("http://localhost:8000/mcp") as client:
        result = await client.call_tool("add", {"a": 1, "b": 2})
        print(result.structured_content)  # {'result': 3}


asyncio.run(main())
```

URL은 배포에 사용하는 트랜스포트인 Streamable HTTP를 의미합니다. `Client`는 로컬 서버를 stdio 서브프로세스로 실행하거나 사용자 정의 트랜스포트를 받을 수도 있습니다. 나머지는 [클라이언트](https://py.sdk.modelcontextprotocol.io/client/)에 있습니다.

## v1에서 업그레이드하기

v2는 2026-07-28 프로토콜 버전을 지원하며 v1보다 [HTTP를 통한 도구 호출을 더 빠르게 처리](https://py.sdk.modelcontextprotocol.io/whats-new/#faster-tool-calls-over-http)합니다. [v2에서 달라진 점](https://py.sdk.modelcontextprotocol.io/whats-new/)을 읽은 뒤 [마이그레이션 가이드](https://py.sdk.modelcontextprotocol.io/migration/)를 따르세요.

## 기여하기

모든 경험 수준의 기여자를 지원하는 데 열정을 가지고 있으며, 프로젝트 참여를 환영합니다. 시작하려면 [기여 가이드](https://github.com/modelcontextprotocol/python-sdk/blob/main/CONTRIBUTING.md)를 참고하세요.

## 라이선스

이 프로젝트에는 MIT 라이선스가 적용됩니다. 자세한 내용은 [LICENSE](https://github.com/modelcontextprotocol/python-sdk/blob/main/LICENSE) 파일을 참고하세요.

[pypi-badge]: https://img.shields.io/pypi/v/mcp.svg
[pypi-url]: https://pypi.org/project/mcp/
[mit-badge]: https://img.shields.io/pypi/l/mcp.svg
[mit-url]: https://github.com/modelcontextprotocol/python-sdk/blob/main/LICENSE
[python-badge]: https://img.shields.io/pypi/pyversions/mcp.svg
[python-url]: https://www.python.org/downloads/
[docs-badge]: https://img.shields.io/badge/docs-python--sdk-blue.svg
[docs-url]: https://py.sdk.modelcontextprotocol.io/
[protocol-badge]: https://img.shields.io/badge/protocol-modelcontextprotocol.io-blue.svg
[protocol-url]: https://modelcontextprotocol.io
[spec-badge]: https://img.shields.io/badge/spec-spec.modelcontextprotocol.io-blue.svg
[spec-url]: https://modelcontextprotocol.io/specification/latest
