<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-mcp-endpoint | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# MCP 클라이언트를 Managed Agent에 연결하기

배포된 LangSmith Managed Agent를 Claude Code 같은 MCP 클라이언트에 도구로 노출합니다.

LangSmith Managed Agents 배포는 [LangSmith Agent Server](agent-server.md)에서 실행되므로, 모든 배포는 `/mcp`에서 Agent Server의 [Model Context Protocol](https://modelcontextprotocol.io/introduction)(MCP) 엔드포인트를 제공합니다. Streamable HTTP 전송을 지원하는 MCP 클라이언트라면 배포된 에이전트를 도구로 호출할 수 있으므로, 다른 어시스턴트나 에이전트가 배포 API를 직접 호출하지 않고도 작업을 위임할 수 있습니다.

이 페이지에서는 Managed Agents URL을 찾고 인증하는 방법을 다룹니다. 프로토콜 동작과 일반적인 Agent Server 클라이언트 설정은 [Agent Server의 MCP 엔드포인트](server-mcp.md)를 참고하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

이 엔드포인트는 밖으로 나가는 방향입니다. [MCP 커넥터](managed-agents-mcp-connectors.md)는 반대 방향으로, 원격 MCP 서버의 도구를 에이전트에 추가합니다. 하나의 배포에서 둘 다 사용할 수 있습니다.

## 엔드포인트 URL 찾기

엔드포인트는 배포의 API URL에 `/mcp`를 붙인 주소입니다.

```text
<DEPLOYMENT_API_URL>/mcp
```

`mda deploy`는 API URL이 아니라 LangSmith 배포 대시보드 URL을 출력합니다. 대시보드를 열고 배포 세부 정보 보기에서 **API URL**을 복사한 다음 `/mcp`를 덧붙이세요.

[`mda dev`](managed-agents-local-development.md)로 시작한 로컬 서버도 같은 엔드포인트를 제공합니다. CLI가 출력하는 로컬 서버 URL에 `/mcp`를 덧붙이세요.

## 요청 인증하기

MCP 엔드포인트는 배포의 다른 모든 라우트와 마찬가지로 배포의 [신원](managed-agents-identity.md) 구성을 사용합니다. 구성된 모드에 맞는 자격 증명을 보내세요.

| 신원 모드 | 헤더 |
| --- | --- |
| LangSmith API 키(기본값) | `x-api-key: <LANGSMITH_API_KEY>` |
| Supabase | `Authorization: Bearer <access_token>` |

기본값인 LangSmith API 키의 경우, 키는 배포를 소유한 워크스페이스에 속해야 합니다. 다른 워크스페이스에서 유효한 키는 거부됩니다.

인증에 실패하면 다음 세 가지 응답 중 하나가 반환됩니다.

| 상태 | 본문 | 원인 |
| --- | --- | --- |
| 401 | `{"detail":"missing x-api-key"}` | 요청에 자격 증명 헤더가 없습니다. |
| 403 | `{"detail":"API key is forbidden"}` | 키가 유효하지 않거나, 폐기되었거나, 만료되었습니다. |
| 403 | `{"detail":"API key tenant mismatch"}` | 키는 유효하지만 배포와 다른 워크스페이스에 속합니다. |

`mda dev`로 시작한 로컬 서버에는 자격 증명이 필요하지 않습니다. 모든 호출자에게 범위가 한정되지 않은 로컬 서비스 주체를 부여하므로, 그 컴퓨터의 모든 클라이언트가 `/mcp`와 다른 모든 라우트를 호출할 수 있습니다. 헤더는 배포에서만 강제됩니다.

!!! warning

    LangSmith API 키를 가진 사람은 누구나 배포에 접근할 수 있으며, MCP 클라이언트는 헤더를 자체 구성에 저장합니다. 클라이언트 구성에 추가한 키는 워크스페이스 전체의 공유 시크릿으로 취급하세요.

!!! note

    Supabase 신원은 사람이 앱에 로그인해 얻은 액세스 토큰을 요구합니다. 정적 헤더만 저장하는 MCP 클라이언트는 이 토큰을 발급할 수 없으므로, MCP 클라이언트가 호출하는 배포에는 기본값인 LangSmith API 키를 사용하세요.

## 에이전트가 노출하는 것 이해하기

Agent Server는 에이전트를 MCP 도구로 노출합니다.

- **도구 이름**: [에이전트 정의](managed-agents-agent-definition.md#parameters)에 설정한 에이전트의 `name`.
- **도구 입력 스키마**: 에이전트의 입력 스키마.

전송 세부 사항과 그 밖의 Agent Server MCP 동작은 [Agent Server의 MCP 엔드포인트](server-mcp.md)를 참고하세요.

## Claude Code에 에이전트 추가하기

엔드포인트를 HTTP MCP 서버로 등록합니다.

```bash
claude mcp add --transport http persistent-agent \
  <DEPLOYMENT_API_URL>/mcp \
  --header "x-api-key: $LANGSMITH_API_KEY"
```

서버가 연결되면 Claude Code가 에이전트를 도구로 나열합니다.

JSON 구성에서 Claude Code는 헤더 값의 `${VAR}`를 확장하므로, 키가 구성 파일이 아니라 환경에 남습니다.

```json
"headers": { "x-api-key": "${LANGSMITH_API_KEY}" }
```

## 다른 MCP 클라이언트에 에이전트 추가하기

`mcpServers` 구성을 읽는 클라이언트는 엔드포인트와 헤더를 직접 받습니다.

```json
{
  "mcpServers": {
    "persistent-agent": {
      "type": "http",
      "url": "<DEPLOYMENT_API_URL>/mcp",
      "headers": {
        "x-api-key": "<LANGSMITH_API_KEY>"
      }
    }
  }
}
```

URL만 받아 OAuth를 협상하는 클라이언트는 헤더 자격 증명을 요구하는 이 엔드포인트에 인증할 수 없습니다. 헤더를 명시적으로 구성하세요. 헤더가 없으면 클라이언트가 OAuth로 폴백해, 헤더가 없다는 사실 대신 동적 클라이언트 등록(Dynamic Client Registration) 실패를 보고할 수 있어 실제 원인이 가려집니다.

## 코드에서 엔드포인트 호출하기

MCP 클라이언트 라이브러리로 에이전트의 도구를 로드한 다음, 도구를 모델이나 다른 에이전트에 전달합니다.

```python
import os

from fastmcp.client import Client
from fastmcp.client.transports import StreamableHttpTransport
from langchain.mcp import MCPAdapter

async with MCPAdapter(
    Client(
        StreamableHttpTransport(
            "<DEPLOYMENT_API_URL>/mcp",
            headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]},
        )
    )
) as adapter:
    tools = await adapter.list_tools()
```

자격 증명은 환경에서 읽으세요. 클라이언트 코드에 하드코딩하지 마세요.

## 세션 동작 이해하기

Agent Server MCP 요청은 [세션](server-mcp.md#session-behavior)을 사용하지 않으므로, 서로 다른 도구 호출은 스레드 상태를 공유하지 않습니다. 입력을 받으려고 일시 중지한 도구 호출은 클라이언트가 응답할 때까지 자체 상태를 유지합니다. 자세한 내용은 [MCP를 통한 휴먼 인 더 루프](server-mcp-elicitation.md)를 참고하세요.

호출 간에 지식을 유지하려면 [지속 메모리를 사용하도록 설정](managed-agents-memory.md)하세요. 지속 메모리는 선택 사항이며 배포의 모든 호출자가 공유합니다. MCP 클라이언트가 서로 영향을 주지 않아야 한다면 활성화하지 마세요.

## MCP 엔드포인트를 사용하는 경우

| 개념 | 종류 | 에이전트에 전달되는 방식 |
| --- | --- | --- |
| **MCP 엔드포인트** | 배포 API | 에이전트를 MCP 클라이언트에 도구로 노출 |
| **[MCP 커넥터](managed-agents-mcp-connectors.md)** | 관리형 구성 | 원격 MCP 서버가 호스팅하는 도구를 에이전트에 추가 |
| **[채널](managed-agents-channels.md)** | 관리형 구성 | 에이전트 실행을 시작하는 메시지를 외부 메시징 서비스에서 받고 응답을 전달 |

## 다음 단계

- **[Agent Server](agent-server.md)**

    모든 LangSmith Managed Agents 배포를 호스팅하는 런타임을 살펴봅니다.

- **[Agent Server MCP](server-mcp.md)**

    Agent Server MCP 프로토콜 레퍼런스를 읽습니다.

- **[MCP 커넥터](managed-agents-mcp-connectors.md)**

    원격 MCP 서버의 도구를 에이전트에 추가합니다.

- **[신원](managed-agents-identity.md)**

    배포의 호출자를 인증합니다.
