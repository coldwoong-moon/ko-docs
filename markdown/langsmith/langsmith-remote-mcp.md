<!-- 원문: https://docs.langchain.com/langsmith/langsmith-remote-mcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Remote MCP

OAuth로 MCP 호환 클라이언트를 LangSmith에 연결하거나, LangSmith API 키로 프로그래밍 방식 클라이언트를 인증합니다.

LangSmith Remote MCP는 LangSmith가 호스팅하는 [Model Context Protocol](https://modelcontextprotocol.io/introduction)(MCP) 서버입니다. 별도로 배포하지 않아도 대화 기록, 프롬프트, 실행과 트레이스, 데이터셋, 실험, 요금, 샌드박스를 위한 도구를 제공합니다. 대화형 MCP 클라이언트는 API 키나 헤더 설정 없이 OAuth로 연결하고, 프로그래밍 방식 클라이언트는 `X-Api-Key` 헤더의 LangSmith API 키로 인증할 수 있습니다.

## 엔드포인트

MCP 클라이언트가 LangSmith가 실행되는 위치의 Remote MCP 엔드포인트를 가리키게 하세요. LangSmith Cloud는 리전마다 URL이 하나씩 있고, BYOC와 셀프 호스팅 LangSmith는 자체 호스트의 경로를 사용합니다.

### LangSmith Cloud

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.smith.langchain.com/mcp` |
| GCP EU | `https://eu.api.smith.langchain.com/mcp` |
| GCP APAC | `https://apac.api.smith.langchain.com/mcp` |
| AWS US | `https://aws.api.smith.langchain.com/mcp` |
| Azure US | `https://azure.api.smith.langchain.com/mcp` |

서버는 같은 호스트의 `/.well-known/oauth-authorization-server`에서 [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414)를 통해 나머지 OAuth 메타데이터를 검색하므로, 규격을 따르는 MCP 클라이언트에는 위의 URL만 있으면 됩니다.

### BYOC

`https://<data_plane_url>/api/mcp`. 여기서 `<data_plane_url>`은 [BYOC](https://docs.langchain.com/langsmith/byoc) 데이터 플레인의 URL입니다.

### 셀프 호스팅

`https://<your-langsmith-host>/api/mcp`. 여기서 `<your-langsmith-host>`는 LangSmith 인스턴스의 호스트 이름입니다. LangSmith v0.16 이상과 서명용 JWKS가 필요합니다. 켜려면 [Remote MCP 활성화하기](#enabling-remote-mcp)를 참고하세요. 이전 버전의 셀프 호스팅 배포에서는 [독립 실행형 LangSmith MCP Server](langsmith-mcp-server.md)를 계속 사용해야 합니다.

## 인증

Remote MCP는 두 가지 인증 방법을 지원합니다. 대화형 MCP 클라이언트(Claude Code, Cursor 등)에는 **OAuth**를, 브라우저 기반 로그인을 완료할 수 없는 프로그래밍 방식 또는 헤드리스 클라이언트에는 **API 키**를 사용하세요.

### OAuth

대화형 클라이언트의 기본값은 [Dynamic Client Registration(RFC 7591)](https://datatracker.ietf.org/doc/html/rfc7591)을 사용하는 OAuth 2.1입니다. 호환되는 MCP 클라이언트는 처음 사용할 때 자동으로 등록되므로, 프로비저닝할 클라이언트 ID도 관리할 API 키도 없습니다.

등록한 뒤에는 다음과 같이 진행됩니다.

1. 클라이언트가 브라우저에서 인가 URL을 엽니다.
2. LangSmith에 로그인하고(또는 기존 세션을 사용하고) 동의합니다.
3. 클라이언트가 액세스 토큰과 갱신 토큰을 받습니다.
4. 액세스 토큰이 만료되면 클라이언트가 자동으로 갱신합니다.

세션의 범위는 LangSmith 사용자와 워크스페이스 권한으로 한정됩니다. MCP 서버를 통한 호출은 계정이 볼 수 있도록 허용된 것만 볼 수 있습니다.

### API 키

모든 요청의 `X-Api-Key` 헤더에 [LangSmith API 키](create-account-api-key.md)를 보냅니다. 대화형 OAuth 흐름이 실용적이지 않은 백엔드 서비스, 스크립트, SDK(예: [AI SDK](#ai-sdk))에 적합합니다.

요청은 API 키를 소유한 사용자로 인가되며, 범위는 그 키의 워크스페이스와 권한으로 한정됩니다. LangSmith API의 다른 곳에서 키가 갖는 인가와 같습니다. `workspace_id` 인수를 받는 도구는 특정 워크스페이스를 대상으로 할 수 있고, 그렇지 않으면 키 자체의 워크스페이스가 사용됩니다.

!!! warning

    [BYOC](https://docs.langchain.com/langsmith/byoc)에서는 API 키가 LangSmith 워크스페이스에 할당되어 있어야 합니다.

!!! note

    `X-Api-Key` 헤더는 Remote MCP에만 해당합니다. [독립 실행형 LangSmith MCP Server](langsmith-mcp-server.md)는 다른 헤더인 `LANGSMITH-API-KEY`를 사용합니다.

## 빠른 시작

### Claude Code

프로젝트의 `.mcp.json`에 서버를 추가합니다(또는 `claude mcp add --transport http -s user langsmith https://api.smith.langchain.com/mcp`를 실행해 사용자 전체에 설치합니다).

```json
{
  "mcpServers": {
    "langsmith": {
      "type": "http",
      "url": "https://api.smith.langchain.com/mcp"
    }
  }
}
```

그런 다음 `/mcp`를 실행하고 **langsmith**를 선택해 OAuth 흐름을 완료합니다. 도구는 `mcp__langsmith__<tool_name>`으로 사용할 수 있게 됩니다.

### Deep Agents Code (`dcode`)

모든 Deep Agents Code 프로젝트에서 사용하려면 사용자 수준의 `~/.deepagents/.mcp.json` 파일에 서버를 추가하고, 해당 프로젝트에서만 사용하려면 프로젝트 수준의 `.mcp.json` 파일에 추가합니다. 검색 위치와 우선순위 규칙은 [Deep Agents Code MCP 도구 문서](https://docs.langchain.com/oss/python/deepagents/code/mcp-tools)를 참고하세요.

```json
{
  "mcpServers": {
    "langsmith": {
      "url": "https://api.smith.langchain.com/mcp",
      "transport": "http",
      "auth": "oauth"
    }
  }
}
```

그런 다음 두 방법 중 하나로 OAuth 로그인 흐름을 완료합니다.

- Deep Agents Code TUI에서 `/mcp`를 실행하고 **langsmith**를 선택한 다음 로그인 안내를 따릅니다.
- 셸에서 다음을 실행합니다.

    ```bash
    dcode mcp login langsmith
    ```

LangSmith MCP 도구를 불러오려면 `dcode`를 실행하거나 활성 세션을 다시 시작하세요. 대화형 세션에서 `/mcp`를 실행하면 서버 상태와 불러온 도구를 살펴볼 수 있습니다.

### Cursor

Cursor의 `mcp.json`에 추가합니다.

```json
{
  "mcpServers": {
    "LangSmith": {
      "url": "https://api.smith.langchain.com/mcp"
    }
  }
}
```

처음 사용할 때 Cursor가 OAuth 흐름을 완료하라고 안내합니다.

### LangSmith CLI

[LangSmith CLI](langsmith-cli.md)는 같은 OAuth 서버로 인증하므로, `langsmith auth login`은 API 키 없이 OAuth 기기 흐름으로 로그인합니다.

```bash
# LangSmith Cloud
langsmith auth login

# Self-hosted (point at your instance's /api base)
langsmith auth login --api-url https://<your-langsmith-host>/api
```

CLI가 활성화 URL을 출력합니다. URL을 열어 승인하면 CLI가 로그인을 완료하고 프로필별로 `~/.langsmith/config.json`에 토큰을 저장합니다. 그러면 Remote MCP 서버와 같은 프로젝트, 트레이스, 실행, 데이터셋, 실험, 스레드를 다룰 수 있습니다.

### AI SDK

[AI SDK](https://ai-sdk.dev/)에서 프로그래밍 방식으로 사용하려면 `X-Api-Key` 헤더의 API 키와 내장 `http`(Streamable HTTP) 전송으로 인증합니다.

```ts
import { createMCPClient } from "@ai-sdk/mcp";

const client = await createMCPClient({
  transport: {
    type: "http",
    url: "https://api.smith.langchain.com/mcp",
    headers: { "X-Api-Key": process.env.LANGSMITH_API_KEY! },
  },
});

const tools = await client.tools();
```

`tools`를 `streamText`나 `generateText`에 직접 전달하세요. Remote MCP는 상태가 없으며 표준 Streamable HTTP 전송으로 JSON을 응답하므로 내장 전송이 그대로 동작합니다. 사용자 지정 전송은 필요하지 않습니다.

### 기타 클라이언트

[Streamable HTTP 전송](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http)을 지원하는 모든 MCP 클라이언트는 위의 URL만으로 연결할 수 있습니다. 동적 클라이언트 등록을 사용하는 OAuth 2.1이나 `X-Api-Key` 헤더의 LangSmith API 키를 사용합니다.

## 알려진 클라이언트 비호환성

!!! note

    **OpenAI Codex CLI**는 LangSmith Remote MCP와 함께 동작하지 않습니다. Codex는 OAuth 흐름에서 [MCP 인가 명세](https://modelcontextprotocol.io/specification/draft/basic/authorization)가 요구하는 [RFC 8707](https://datatracker.ietf.org/doc/html/rfc8707) `resource` 매개변수를 생략합니다. 그래서 로그인은 성공한 것처럼 보이지만 발급된 토큰이 LangSmith MCP에 묶이지 않아 `initialize`가 인증 필요 오류로 실패합니다. Codex의 토큰 교환과 인가 요청에 영향을 주는 두 가지 업스트림 이슈가 있습니다([openai/codex#20729](https://github.com/openai/codex/issues/20729)와 [openai/codex#13891](https://github.com/openai/codex/issues/13891) 참고). 그동안은 Codex에서 [LangSmith CLI](langsmith-cli.md)를 사용하세요. LangSmith CLI는 네이티브 OAuth 로그인과 함께 MCP 서버와 같은 프로젝트, 트레이스, 실행, 데이터셋, 실험, 스레드를 지원합니다.

## 사용할 수 있는 도구

Remote MCP에는 [독립 실행형 서버](langsmith-mcp-server.md#available-tools)의 다음 도구가 포함되어 있습니다.

- **대화와 스레드:** `get_thread_history`
- **프롬프트 관리:** `list_prompts`, `get_prompt_by_name`, `push_prompt`
- **트레이스와 실행:** `fetch_runs`, `list_projects`
- **데이터셋과 예제:** `list_datasets`, `list_examples`, `read_dataset`, `read_example`, `create_dataset`, `update_examples`
- **실험과 평가:** `list_experiments`, `run_experiment`
- **요금:** `get_billing_usage`

이 도구의 매개변수와 페이지네이션에 대한 자세한 내용은 [독립 실행형 서버 레퍼런스](langsmith-mcp-server.md#available-tools)를 참고하세요.

### 샌드박스 관리하기

샌드박스 도구는 [샌드박스](https://docs.langchain.com/langsmith/sandboxes), [스냅샷](https://docs.langchain.com/langsmith/sandbox-snapshots), [서비스 URL](https://docs.langchain.com/langsmith/sandbox-service-urls), 명령을 관리합니다.

!!! note

    사용할 수 있는 도구는 배포와 릴리스에 따라 다릅니다. 이 절은 서버의 MCP `tools/list` 응답이 아래의 작업별 이름을 알릴 때만 적용됩니다. 셀프 호스팅 LangSmith v0.16 이상에서 Remote MCP를 사용할 수 있다고 해서 이 샌드박스 도구도 사용할 수 있는 것은 아닙니다. 서버가 이전 이름을 알린다면, 새 이름을 제공하는 릴리스로 업그레이드할 때까지 서버가 알리는 스키마를 사용하세요.

각 작업별 도구에는 `action` 인수가 없습니다. 이 도구를 알리는 서버에서 기존 호출을 마이그레이션하려면 다음 대응표를 사용하세요. `action`을 제거하고, 아래에 설명된 명령 분리를 제외한 나머지 인수는 유지합니다.

| 이전 도구 | 이전 action 또는 용도 | 도구 |
| --- | --- | --- |
| `sandbox_control` | `get` | `get_sandbox` |
| `sandbox_control` | `status` | `get_sandbox_status` |
| `sandbox_control` | `create` | `create_sandbox` |
| `sandbox_control` | `update` | `update_sandbox` |
| `sandbox_control` | `start` | `start_sandbox` |
| `sandbox_control` | `stop` | `stop_sandbox` |
| `sandbox_control` | `delete` | `delete_sandbox` |
| `sandbox_snapshot_control` | `get` | `get_sandbox_snapshot` |
| `sandbox_snapshot_control` | `create` | `create_sandbox_snapshot` |
| `sandbox_snapshot_control` | `capture` | `capture_sandbox_snapshot` |
| `sandbox_snapshot_control` | `delete` | `delete_sandbox_snapshot` |
| `sandbox_service_url` | `list` | `list_sandbox_service_urls` |
| `sandbox_service_url` | `create` | `create_sandbox_service_url` |
| `sandbox_service_url` | `delete` | `delete_sandbox_service_url` |
| `sandbox_exec_stream` | 실행 시작 | `start_sandbox_command` |
| `sandbox_exec_stream` | 출력 폴링 | `get_sandbox_command_output` |

#### 명령 시작하고 출력 읽기

명령 실행과 출력 폴링은 별도의 도구를 사용합니다. 폴링으로는 새 명령을 시작하거나 입력을 보낼 수 없지만, 중지된 샌드박스를 깨울 수는 있습니다. 제공한 오프셋은 출력을 확인했다는 표시이기도 해서, 소비된 출력 버퍼를 비우고 기존 명령의 차단을 풀 수 있습니다. 따라서 폴링은 쓰기 작업으로 표시됩니다.

- **실행 시작**: `sandbox_id`와 `command`로 `start_sandbox_command`를 호출합니다. `command_id`는 선택 사항이며 멱등성을 지원합니다. `shell`, `run_config`, `stdin`, `timeout_seconds`는 이 도구에만 전달하세요.
- **출력 읽기**: `sandbox_id`와 필수 `command_id`로 `get_sandbox_command_output`을 호출합니다. `stdout_offset`과 `stderr_offset`은 이 도구에만 전달하세요. 0 이상의 이 선택적 바이트 오프셋의 기본값은 0입니다. 이전 응답의 오프셋을 사용하세요. 오프셋이 더 크면 읽지 않은 출력이 버려질 수 있습니다.

두 도구 모두 `wait_seconds`, `max_output_bytes`, 선택적 `workspace_id` 컨텍스트를 받습니다. 명령 호출을 마이그레이션할 때 이 인수를 유지하세요.

## 다시 인증하기

클라이언트의 세션이 사라지면(예: LangSmith 계정에서 접근을 취소했거나 갱신 토큰이 무효화된 경우) 클라이언트에서 재인증을 시작하세요.

- **Claude Code:** `/mcp`를 실행하고 **langsmith**를 선택한 다음 재인증을 선택합니다.
- **Cursor:** MCP 설정에서 서버를 껐다가 다시 켭니다.
- **기타 클라이언트:** 클라이언트의 MCP 설정 UI를 참고하세요.

## 셀프 호스팅 LangSmith

v0.16 이상의 [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted) 배포는 `https://<your-langsmith-host>/api/mcp`에서 Remote MCP를 제공합니다. 활성화하면 인증은 LangSmith Cloud에서와 같이 동작합니다. 사용할 수 있는 도구는 설치된 릴리스에 따라 다르므로 서버의 MCP `tools/list` 응답을 확인하세요.

### Remote MCP 활성화하기

`config.hostname`이 설정되면 Remote MCP와 그 OAuth 인가 서버가 자동으로 연결되지만, 서명용 JWKS를 제공하기 전까지는 **비활성(404)** 상태로 남습니다. [서명용 JWKS 설정하기](https://docs.langchain.com/langsmith/kubernetes#configure-a-signing-jwks)를 따른 다음 LangSmith `values.yaml`에 설치 호스트 이름을 설정하세요.

```yaml
config:
  hostname: "your-langsmith-host"
```

업그레이드하고 나면 OAuth 검색 엔드포인트와 `/api/mcp`가 활성화됩니다. 다음으로 확인합니다.

```bash
curl https://<your-langsmith-host>/api/.well-known/oauth-protected-resource/mcp
```

이전 버전의 배포에서는 자체 환경에서 [독립 실행형 LangSmith MCP Server](langsmith-mcp-server.md)를 실행하고 `LANGSMITH_ENDPOINT`가 셀프 호스팅 인스턴스를 가리키게 하세요.
