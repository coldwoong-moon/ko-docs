<!-- 원문: https://docs.docker.com/ai/docker-agent/concepts/tools/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구

*도구는 에이전트에 파일 읽기, 명령 실행, 웹 검색, 데이터베이스 쿼리 등 외부 세계와 상호작용하는 능력을 부여합니다.*

## 도구의 동작 방식

에이전트는 작업을 수행해야 할 때 **도구 호출**을 합니다. Docker Agent 런타임은 도구를 실행하고 결과를 에이전트에 반환하며, 에이전트는 이 결과를 사용하여 작업을 계속할 수 있습니다.

1. 에이전트가 사용자 메시지를 받습니다.
2. 에이전트가 도구를 사용해야 한다고 판단합니다(예: 파일 읽기).
3. Docker Agent가 도구를 실행하고 결과를 반환합니다.
4. 에이전트가 결과를 반영하여 응답합니다.

!!! note "Note"

    **도구 확인**

    기본적으로 Docker Agent는 부작용이 있는 도구(셸 명령, 파일 쓰기)를 실행하기 전에 사용자에게 확인을 요청합니다. 모든 도구 호출을 자동으로 승인하려면 `--yolo`를 사용합니다.

## 내장 도구

에이전트의 `toolsets` 목록에 `type`을 추가하여 내장 도구 세트를 활성화합니다. 예를 들면 다음과 같습니다.

```yaml
toolsets:
  - type: filesystem
  - type: shell
  - type: todo
```

에이전트에 필요한 기능에 맞는 도구를 선택합니다.

- **파일 및 프로세스 작업:** [Filesystem](../../tools/filesystem/index.md) 및 [Shell](../../tools/shell/index.md).
- **계획 및 기억:** [Todo](../../tools/todo/index.md), [Memory](../../tools/memory/index.md), [RAG](../../tools/rag/index.md).
- **에이전트 조율:** [Transfer Task](../../tools/transfer-task/index.md) 및 [Background Agents](../../tools/background-agents/index.md).

각 도구 세트의 타입과 구성 레퍼런스를 포함한 전체 카탈로그는 [내장 도구](../../configuration/tools/index.md#built-in-tools)를 참고하세요.

## MCP 도구

Docker Agent는 외부 도구로 에이전트를 확장하기 위한 [Model Context Protocol(MCP)](https://modelcontextprotocol.io/)을 지원합니다. MCP 도구를 연결하는 방법은 세 가지입니다.

- **Docker MCP**(권장): [MCP Gateway](https://github.com/docker/mcp-gateway)를 통해 Docker 컨테이너에서 MCP 서버를 실행합니다. [Docker MCP Catalog](https://hub.docker.com/search?q=&type=mcp)를 살펴보세요.
- **로컬 MCP(stdio)**: 표준 입력/표준 출력으로 통신하는 로컬 프로세스로 MCP 서버를 실행합니다.
- **원격 MCP(Streamable HTTP / SSE)**: 네트워크에서 실행 중인 MCP 서버에 연결합니다. [원격 MCP 서버](../../features/remote-mcp/index.md)를 참고하세요.

```yaml
toolsets:
  - type: mcp
    ref: docker:duckduckgo
```

전체 MCP 구성 레퍼런스는 [도구 구성](../../configuration/tools/index.md#mcp-tools)을 참고하세요.

!!! tip "Tip"

    **함께 보기**

    전체 구성 레퍼런스는 [도구 구성](../../configuration/tools/index.md)을 참고하세요.
