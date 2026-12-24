<!-- 원문: https://py.sdk.modelcontextprotocol.io/fastmcp/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCPServer와 FastMCP

**`MCPServer`**는 이 SDK의 고수준 서버 클래스입니다. **[FastMCP](https://gofastmcp.com)**는 별개의 프로젝트입니다.

이 SDK의 v1에서는 `MCPServer`를 `FastMCP`라고 불렀으므로 둘을 혼동하기 쉽습니다.

## 어느 것을 사용하고 있는지 확인하기

임포트를 확인하세요.

| 임포트 | 프로젝트 | PyPI 패키지 |
| --- | --- | --- |
| `from mcp.server import MCPServer` | 이 SDK, v2 | `mcp` |
| `from mcp.server.mcpserver import MCPServer` | 이 SDK, v2 | `mcp` |
| `from mcp.server.fastmcp import FastMCP` | 이 SDK, v1 | `mcp` |
| `from fastmcp import FastMCP` | FastMCP | `fastmcp` |

두 프로젝트의 이슈 트래커는 별개입니다. [이 SDK의 이슈 트래커](https://github.com/modelcontextprotocol/python-sdk/issues)와 [FastMCP의 이슈 트래커](https://github.com/PrefectHQ/fastmcp/issues)가 있습니다.

## 이름이 바뀐 이유

`MCPServer`는 Jeremiah Lowin이 작성해 2024년에 이 SDK에 기여한 FastMCP 1.0에서 시작되었습니다. 이후 [FastMCP](https://gofastmcp.com)는 자체 프로젝트로 계속되었습니다. `FastMCP`라는 서로 다른 클래스가 두 개 있어 혼란스러웠으므로 v2에서 이 SDK의 클래스 이름을 바꾸었습니다.

## 튜토리얼이 `mcp.server.fastmcp`를 임포트하는 경우

그 튜토리얼은 이 SDK의 v1용으로 작성되었습니다. v2에서는 임포트가 `No module named 'mcp.server.fastmcp'`로 실패합니다.

임포트와 클래스 이름을 변경하세요.

```diff
-from mcp.server.fastmcp import FastMCP
+from mcp.server import MCPServer

-mcp = FastMCP("Bookshop")
+mcp = MCPServer("Bookshop")
```

튜토리얼이 `FastMCP(...)`에 `host`, `port`, `json_response`, `stateless_http`를 전달한다면 대신 `mcp.run(...)`에 전달하세요. `mcp.streamable_http_app()`을 호출한다면 `port`를 제외한 모두를 그 메서드에 전달하세요. 다른 변경 사항은 **[마이그레이션 가이드](migration.md#fastmcp-renamed-to-mcpserver)**에 나열되어 있습니다.
