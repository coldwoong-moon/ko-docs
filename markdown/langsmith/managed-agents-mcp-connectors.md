<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-mcp-connectors | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# MCP 서버에 연결하기

원격 MCP 서버의 도구를 관리형 에이전트에 추가합니다.

관리형 에이전트를 원격 [Model Context Protocol(MCP)](https://docs.langchain.com/oss/python/deepagents/mcp) 서버에 연결해 그 도구를 에이전트에 추가합니다. LangSmith Managed Agents가 MCP 클라이언트를 만들고 도구를 로드합니다.

대부분의 원격 MCP 서버는 인증을 요구합니다. 인증은 [연결](managed-agents-connections.md)이 제공하며, 연결을 사용자 소유로 선언하면 각 호출자가 자신의 계정을 인가합니다. 워크스페이스가 이미 [Tool Gateway](tool-gateway.md)에서 관리하는 도구는 [Tool Gateway 도구 사용하기](#use-tool-gateway-tools)를 참고하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

`tools/mcp.py`에 MCP 서버를 선언합니다.

```text
my-agent/
  agent.py
  tools/
    mcp.py
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

대신 프로젝트 안에서 애플리케이션 로직을 구현하려면 [직접 작성한 도구](managed-agents-tools.md)를 사용하세요.

## MCP 서버 추가하기

도구가 이미 원격 MCP 서버에 있고, 에이전트 정의에 임포트하지 않고 LangSmith Managed Agents가 로드하게 하려면 MCP 서버를 사용하세요.

1. **서버 선언하기**

    `define_mcp`를 사용해 원격 서버를 하나 이상 선언합니다.

    ```python title="tools/mcp.py"
    from managed_deepagents import define_mcp

    mcp = define_mcp(
        servers={
            "langchainDocs": {
                "transport": "http",
                "url": "https://docs.langchain.com/mcp",
            },
        },
    )
    ```

    모듈은 모듈 수준의 `mcp`를 내보내야 합니다. 프로젝트에는 MCP 선언이 하나이므로 모든 서버를 그 안에 선언하세요.

    Managed Agents는 Streamable HTTP(`"http"`)와 레거시 SSE(`"sse"`) 전송을 지원합니다. stdio MCP 서버는 지원되지 않습니다. stdio 서버를 HTTP로 노출하거나, 대신 그 작업을 [직접 작성한 도구](managed-agents-tools.md)로 구현하세요.

    연결 옵션은 [연결 관리하기](managed-agents-connections.md)를 참고하세요.

2. **도구 선택하기(선택)**

    기본적으로 Managed Agents는 각 서버의 모든 도구를 노출합니다. 선택한 도구만 노출하려면 해당 서버의 구성 안에 허용 목록을 설정하세요.

    ```python
    {
        "transport": "http",
        "url": "https://docs.langchain.com/mcp",
        "include_tools": ["search_docs_by_lang_chain"],
    }
    ```

    선택한 도구를 제외한 모든 도구를 노출하려면 `include_tools`를 `exclude_tools`로 바꾸세요.

    두 옵션을 함께 사용할 수 있습니다. 거부 목록은 허용 목록 다음에 적용되며, 같은 도구가 두 목록에 모두 있을 수는 없습니다.

    선택에는 Managed Agents가 접두사를 붙이기 전의 원래 MCP 도구 이름을 사용합니다. 충돌을 피하기 위해 기본적으로 도구 이름 앞에 서버 이름이 붙습니다. 예를 들어 `langchainDocs` 서버의 `search_docs_by_lang_chain` 도구는 `langchainDocs_search_docs_by_lang_chain`으로 노출됩니다.

3. **자격 증명 전달하기(선택)**

    MCP 서버가 자격 증명을 요구하면 서버 구성에 연결을 선언하고 워크스페이스에 그 연결을 만드세요.

    - **MCP OAuth**: OAuth를 알리고 자동 클라이언트 등록을 지원하는 서버의 경우 `mda connections create <slug>`(MCP 선언에서 추론) 또는 `mda connections create <slug> --mcp <url>`로 만듭니다. 클라이언트 ID나 시크릿을 제공하지 않습니다.
    - **불투명 시크릿 또는 일반 OAuth**: 정적 API 키나 직접 등록한 BYOT OAuth 앱의 경우, 불투명 시크릿 연결 또는 일반 OAuth 연결을 만든 다음 서버의 `connection` 옵션을 `connections.get(...)`으로 설정합니다.

    생성 모드, 소유자, 런타임 인가는 [연결 관리하기](managed-agents-connections.md)를 참고하세요.

    Tool Gateway 서버나 도구 키트에는 연결 대신 `auth`를 설정하세요. [Tool Gateway 도구 사용하기](#use-tool-gateway-tools)를 참고하세요.

## Tool Gateway 도구 사용하기

[Tool Gateway](tool-gateway.md)는 LangSmith 워크스페이스가 관리하는 도구와 연결된 계정을 제공합니다. `"auth": "langsmith"`로 Tool Gateway 키트나 서버를 선언하면, 에이전트는 에이전트를 실행하는 사람의 자격 증명으로, 에이전트 소유 스케줄에서는 에이전트의 자격 증명으로 그 도구를 호출합니다. 따로 만들 연결은 없습니다.

!!! note

    LangSmith Managed Agents에서 Tool Gateway를 사용하려면 Python과 TypeScript 패키지 모두 `managed-deepagents` 버전 0.10.5 이상이 필요합니다.

예를 들어 호출자가 사용할 수 있는 모든 도구를 에이전트에 제공하려면 [검색 모드](tool-gateway-clients.md#use-search-mode-for-large-kits)로 [me 키트](tool-gateway-tool-kits.md#use-the-me-kit)를 선언합니다.

```python title="tools/mcp.py"
from managed_deepagents import define_mcp

mcp = define_mcp(
    servers={
        "tool_gateway": {
            "transport": "http",
            "url": "https://api.smith.langchain.com/v1/managed-tools/kits/me/mcp?mode=search",
            "auth": "langsmith",
        },
    },
)
```

URL은 배포의 LangSmith API 오리진에 있어야 합니다. 저장된 키트, 프로필, 버전 요구 사항, 로컬 개발은 [Managed Agents를 Tool Gateway에 연결하기](tool-gateway-clients.md#langsmith-managed-agents)를 참고하세요.

## MCP 서버 구성하기

각 서버는 다음 핵심 옵션을 지원합니다.

| 옵션 | 설명 |
| --- | --- |
| `transport` | 필수. Streamable HTTP에는 `http`를, 레거시 SSE에는 `sse`를 사용합니다. |
| `url` | 필수. 원격 MCP 엔드포인트 URL입니다. |
| `headers` | 서버에 보낼 정적 헤더입니다. |
| `auth` | [Tool Gateway](#use-tool-gateway-tools) 서버나 키트에는 `"langsmith"`로 설정합니다. `connection`과 함께 사용할 수 없습니다. `managed-deepagents` 0.10.5 이상이 필요합니다. |
| `include_tools` / `includeTools` | 노출할 원래 MCP 도구 이름입니다. |
| `exclude_tools` / `excludeTools` | 숨길 원래 MCP 도구 이름입니다. |
| `default_tool_timeout` / `defaultToolTimeout` | 각 도구 호출의 타임아웃입니다. Python에서는 초, TypeScript에서는 밀리초 단위입니다. |
| `automatic_sse_fallback` / `automaticSSEFallback` | HTTP에서 클라이언트가 SSE로 폴백하도록 허용합니다. |
| `reconnect` | SSE에서 재연결 동작을 구성합니다. |

MCP 정의는 다음 옵션도 받습니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `throw_on_load_error` | `True` | 일부 도구만으로 시작하지 않고 로드를 실패시킵니다. |

## 배포

`mda dev`와 `mda deploy`는 `tools/` 아래의 MCP 선언을 찾아 관리형 구성에 포함합니다. 이 선언은 Context Hub로 동기화되지 않습니다.

## MCP 커넥터를 사용하는 경우

| 개념 | 종류 | 에이전트에 전달되는 방식 |
| --- | --- | --- |
| **MCP 서버** | 관리형 구성 | `tools/` 아래의 MCP 모듈에 선언하며 에이전트 엔트리에 임포트하지 않음 |
| **[Tool Gateway](tool-gateway.md)** | 워크스페이스 도구 | `auth: "langsmith"`를 지정한 MCP 서버로 선언 |
| **[MCP 엔드포인트](managed-agents-mcp-endpoint.md)** | 배포 API | 에이전트를 MCP 클라이언트에 도구로 노출 |
| **[직접 작성한 도구](managed-agents-tools.md)** | 애플리케이션 코드 | 에이전트 정의에서 임포트해 전달 |
| **[채널](managed-agents-channels.md)** | 관리형 구성 | 에이전트 실행을 시작하는 외부 메시지를 받고 응답을 전달 |

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.
