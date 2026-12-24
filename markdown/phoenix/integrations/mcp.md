<!-- 원문: https://arize.com/docs/phoenix/integrations/mcp | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# MCP 서버

Claude Code, Cursor, VS Code 또는 모든 MCP 클라이언트를 실시간 Phoenix 데이터에 연결합니다.

원격 [MCP](https://modelcontextprotocol.io/) 서버(베타)는 Phoenix의 `/mcp`에 내장되어 있으므로 모든 MCP 클라이언트가 아무것도 설치하지 않고 Phoenix 데이터를 읽고 작업할 수 있습니다. Phoenix 버전과 맞는 Phoenix [스킬](developer-tools/skills.md)도 제공합니다. 코딩 에이전트를 연결하는 권장 방법입니다. [Phoenix CLI](developer-tools/cli.md)는 선택 사항입니다. [CLI와 MCP 서버 중 무엇을 사용할까요?](developer-tools/cli.md#cli-or-mcp-server)를 참고하세요.

## 원격 MCP 서버

URL은 [Phoenix 엔드포인트](developer-tools/coding-agents.md#find-your-phoenix-endpoint)에 `/mcp`를 더한 것입니다. 로컬 Phoenix에서는 `http://localhost:6006/mcp`입니다. Phoenix 19.0.0 이상이 필요합니다.

### 연결하기

Claude Code나 Codex에서는 대신 [플러그인](developer-tools/coding-agents.md#plugins)을 설치하세요. 한 번에 이 서버를 등록하고 스킬을 설치합니다.

다른 클라이언트에서는 `http://localhost:6006` 자리에 자신의 엔드포인트를 넣어 아래 단계를 따르세요.

??? note "Claude Code"

    [Claude Code 플러그인](developer-tools/coding-agents.md#plugins)은 이 서버와 스킬을 함께 등록합니다. 서버만 추가하려면 다음과 같이 합니다.

    ```bash
    claude mcp add --transport http phoenix http://localhost:6006/mcp
    ```

    그런 다음 Claude Code에서 `/mcp`를 실행하고 **phoenix**를 선택해 로그인합니다.

??? note "Codex (OpenAI)"

    [Codex 플러그인](developer-tools/coding-agents.md#plugins)이 이 서버를 등록해 줍니다. 직접 하려면 [Phoenix API 키](../settings/api-keys.md)를 만들고 `PHOENIX_API_KEY`로 내보낸 다음 `~/.codex/config.toml`에 다음을 추가하세요.

    ```toml
    [mcp_servers.phoenix]
    url = "http://localhost:6006/mcp"
    bearer_token_env_var = "PHOENIX_API_KEY"
    ```

    Codex에서 `/mcp`를 실행해 연결되었는지 확인합니다.

??? note "Cursor, VS Code, OpenCode"

    클라이언트의 MCP 설정에 서버를 추가합니다. 각 클라이언트는 처음 사용할 때 브라우저 로그인을 요청합니다.

    **Cursor**에서는 `~/.cursor/mcp.json`이나 프로젝트의 `.cursor/mcp.json`에 추가합니다. Teams 또는 Enterprise 플랜에서는 [Cursor 플러그인](developer-tools/coding-agents.md#plugins)이 대신 등록할 수 있습니다.

    ```json
    {
      "mcpServers": {
        "phoenix": {
          "url": "http://localhost:6006/mcp"
        }
      }
    }
    ```

    **VS Code**에서는 `.vscode/mcp.json`에 추가하거나 명령 팔레트에서 `MCP: Add Server`를 실행합니다.

    ```json
    {
      "servers": {
        "phoenix": {
          "type": "http",
          "url": "http://localhost:6006/mcp"
        }
      }
    }
    ```

    **OpenCode**에서는 `~/.config/opencode/opencode.json`이나 프로젝트의 `opencode.json`에 추가합니다.

    ```json
    {
      "$schema": "https://opencode.ai/config.json",
      "mcp": {
        "phoenix": {
          "type": "remote",
          "url": "http://localhost:6006/mcp",
          "enabled": true
        }
      }
    }
    ```

??? note "Gemini CLI"

    Gemini CLI의 `mcp add`는 Claude Code의 플래그와 같습니다.

    ```bash
    gemini mcp add --scope user --transport http phoenix http://localhost:6006/mcp
    ```

    `--scope project`는 대신 현재 디렉터리의 `.gemini/settings.json`에 씁니다.

    Gemini는 신뢰할 수 없는 폴더에서 모든 MCP 서버를 비활성화하므로 메시지가 나타나면 폴더를 신뢰하세요. 그런 다음 `gemini mcp list`에 **phoenix**가 연결된 것으로 표시됩니다. Gemini CLI 안에서 `/mcp`를 실행해 로그인하세요.

    !!! note

        **Antigravity**는 역시 `~/.gemini/` 아래에 쓰는 다른 도구입니다. 아래의 **Antigravity와 기타 클라이언트**를 참고하세요.

??? note "Claude Desktop"

    Claude Desktop은 Anthropic의 클라우드에서 연결하므로 Phoenix가 공용 인터넷에서 접근 가능해야 합니다. `localhost`는 접근할 수 없습니다. 커넥터 설정에서 사용자 지정 커넥터를 추가하세요.

    - **이름**: `Phoenix`
    - **URL**: `https://your-phoenix.example.com/mcp`

    처음 사용할 때 브라우저 로그인이 열립니다.

??? note "Antigravity와 기타 클라이언트"

    스트리밍 가능한 HTTP와 OAuth를 지원하는 모든 클라이언트에서 동작합니다. URL을 `<your-phoenix-endpoint>/mcp`로 설정하고 처음 사용할 때 로그인하세요. OAuth가 없는 클라이언트는 [API 키](#fallback-api-keys)를 사용합니다.

    Antigravity가 그중 하나입니다. [Phoenix API 키](../settings/api-keys.md)를 만들고 `~/.gemini/config/mcp_config.json`(또는 **Manage MCP Servers → View raw config**)에 다음을 추가하세요.

    ```json
    {
      "mcpServers": {
        "phoenix": {
          "serverUrl": "http://localhost:6006/mcp",
          "headers": {
            "Authorization": "Bearer <your-api-key>"
          }
        }
      }
    }
    ```

    Phoenix에 인증이 없으면 `headers`를 생략하세요.

Claude Code나 Codex에서 `/mcp`로, 또는 `claude mcp list`로 확인하세요. `phoenix`가 연결된 것으로 표시됩니다. 인증이 켜져 있으면 처음 사용할 때 브라우저 로그인이 열립니다.

### 에이전트가 할 수 있는 일

[Phoenix REST API](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/overview)가 할 수 있는 모든 일을 할 수 있으며, 에이전트는 필요한 작업을 한 번의 호출로 조합합니다. 다음을 시도해 보세요.

```text
Which experiments ran on my agent-inputs dataset this week, and how did their scores compare?
```

새 Phoenix에서 프로젝트를 나열해 달라고 요청하면 `default` 하나를 반환합니다.

서버는 `phoenix-cli`를 제외한 모든 공개 스킬인 Phoenix [스킬](developer-tools/skills.md)도 제공합니다. 스킬은 Phoenix와 함께 배포되므로 연결한 서버의 버전과 맞습니다. 에이전트가 [MCP 스킬](#skills)을 지원하면 스스로 나열하고 불러옵니다. 그렇지 않으면 작업에 필요할 때 `load_skill`로 불러옵니다.

## 더 알아보기

- [코딩 에이전트 연결하기](developer-tools/coding-agents.md): 각 에이전트의 설치 방법과 이 서버를 등록하는 [플러그인](developer-tools/coding-agents.md#plugins).
- [Phoenix CLI](developer-tools/cli.md): 선택 사항. 터미널, 스크립트, CI에서 `px` 명령을 실행할 때 사용합니다.
- [스킬](developer-tools/skills.md): 이 서버가 제공하는 스킬.
- [API 키](../settings/api-keys.md): 브라우저로 로그인할 수 없는 클라이언트용.

## 레퍼런스

### 대안: API 키

CI, 샌드박스, 브라우저로 로그인할 수 없는 클라이언트에서는 [Phoenix API 키](../settings/api-keys.md)를 Bearer 헤더로 전달합니다.

```bash
claude mcp add --transport http phoenix http://localhost:6006/mcp \
  --header 'Authorization: Bearer ${PHOENIX_API_KEY}'
```

작은따옴표를 유지하세요. 클라이언트가 런타임에 `${PHOENIX_API_KEY}`를 확장하므로 키가 설정에 들어가지 않습니다. JSON 설정에서는 다음과 같습니다.

```json
{
  "mcpServers": {
    "phoenix": {
      "url": "http://localhost:6006/mcp",
      "headers": {
        "Authorization": "Bearer <your-api-key>"
      }
    }
  }
}
```

### 동작 방식

기본적으로 서버는 Phoenix 작업을 찾고 조합하기 위한 **코드 모드** 도구 일곱 개를 노출합니다.

| 도구         | 용도                                                              |
| ------------ | -------------------------------------------------------------------- |
| `search`     | 쿼리로 사용할 수 있는 작업을 찾아 관련성 순으로 정렬              |
| `tags`       | 범주별(프로젝트, 스팬, 데이터셋 등)로 작업 살펴보기         |
| `list_tools` | 전체 작업 카탈로그 나열                                      |
| `get_schema` | 호출하기 전에 특정 작업의 매개변수 스키마 가져오기  |
| `execute`    | `await call_tool(name, params)`로 작업을 연결하는 Python 실행 |
| `load_skill` | 해당 영역에서 작업하기 전에 Phoenix [스킬](developer-tools/skills.md)의 지시 불러오기 |
| `load_skill_reference` | `load_skill`로 이미 불러온 스킬에서 참조 파일 불러오기 |

카탈로그는 [Phoenix REST API](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/overview)에서 생성되므로 항상 Phoenix 버전과 맞습니다. 이러한 작업과 함께 두 가지 쿼리 표면이 있습니다. `describeSqlSchema`와 `executeSql`은 텔레메트리, 데이터셋, 실험에 대해 읽기 전용 분석 SQL을 실행하고, `describeGraphqlSchema`와 `executeGraphqlQuery`는 Phoenix의 GraphQL 스키마에 읽기 전용 쿼리를 실행해 REST API가 다루지 않는 데이터에 접근합니다. 쓰기가 가능한 배포에서는 `executeGraphqlMutation`이 GraphQL 뮤테이션도 실행합니다. [보안](#security-and-troubleshooting)을 참고하세요. `execute`는 Pydantic의 샌드박스 인터프리터인 [Monty](https://github.com/pydantic/monty)에서 Python을 실행합니다. 제한은 [보안](#security-and-troubleshooting)을 참고하세요. `PHOENIX_ENABLE_MCP_CODE_MODE=false`는 코드 모드를 끄고 각 작업을 자체 도구로 노출합니다.

### 스킬

서버는 두 가지 방법으로 스킬을 제공합니다.

- **MCP 스킬 확장.** 2026-07-28 프로토콜에서 서버는 [`io.modelcontextprotocol/skills`](https://modelcontextprotocol.io/extensions/skills/overview) 확장을 선언합니다. 각 스킬은 `SKILL.md`와 `references/` 아래의 파일을 제공합니다. `skills/list`와 `skills/get`은 이러한 각 파일을 SHA-256 다이제스트 및 크기와 함께 나열하며, 각 파일은 `skill://<name>/...` 리소스입니다. [VS Code](https://code.visualstudio.com/updates/v1_147)와 [Claude Code](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers)처럼 확장을 지원하는 에이전트는 이러한 스킬을 스스로 나열하고 불러옵니다. 버전, 설정, 플랜 요구 사항은 해당 문서를 참고하세요.
- **`load_skill` 도구.** 다른 에이전트에서는 `load_skill`이 같은 `SKILL.md`를 반환하고 `load_skill_reference`가 `references/` 아래의 같은 파일을 반환합니다. 서버 지시는 각 스킬을 설명과 함께 나열하고, `skill://` 위치를 제공하며, 에이전트에 자체 스킬 지원을 먼저 사용하라고 알립니다.

### 서버 설정

`PHOENIX_ENABLE_MCP_SERVER=false`는 `/mcp`를 제거하고, `PHOENIX_ENABLE_MCP_CODE_MODE=false`는 `execute`를 제외합니다. 둘 다 [셀프 호스팅 설정](https://arize.com/docs/phoenix/self-hosting/configuration)에 나와 있습니다. `PHOENIX_SKILLS_PATHS`는 [자체 스킬](developer-tools/skills.md#add-your-own-skills)을 제공합니다.

### 보안과 문제 해결

??? note "보안"

    클라이언트는 인증을 스스로 찾습니다. `/mcp`는 Phoenix의 인가 서버를 가리키는 [RFC 9728](https://www.rfc-editor.org/rfc/rfc9728) 메타데이터를 `/.well-known/oauth-protected-resource/mcp`에서 알립니다. [에이전트 인증 검색](https://arize.com/docs/phoenix/self-hosting/features/authentication#agent-authentication-discovery)을 참고하세요.

    - **브라우저 로그인**은 Phoenix에 내장된 [OAuth2 인가 서버](https://arize.com/docs/phoenix/self-hosting/features/authentication#oauth2-authorization-server)를 사용하며, 자체 스위치(`PHOENIX_ENABLE_OAUTH2_AUTHORIZATION_SERVER`), 승인 만료, 등록 모드, 리디렉션 허용 목록, 속도 제한이 있습니다.
    - **토큰**은 대상(audience)이 `/mcp`로 한정되어 다른 곳에서 재사용할 수 없습니다. API 키는 만든 사람의 권한을 가집니다.
    - **코드는 샌드박스에서 실행됩니다.** Monty는 파일 시스템이나 네트워크에 접근할 수 없으며 워커 하위 프로세스에서 실행됩니다. 제한된 표준 라이브러리(`json`, `re`, `datetime`)를 허용하고 `subprocess`, `socket`, `importlib`, 서드파티 패키지를 차단합니다. 각 `execute`는 코드 30초, 100 MB, 작업 호출 50회, 전체 5분으로 제한됩니다. 에이전트가 작성한 코드를 완전히 금지하려면 `PHOENIX_ENABLE_MCP_CODE_MODE=false`로 설정하세요.
    - **GraphQL 뮤테이션은 호출자의 권한으로 실행됩니다.** `executeGraphqlMutation`은 호출자의 역할이 허용하는 모든 뮤테이션을 실행하며, 클라이언트 자체의 확인 외에 서버 측 확인은 없습니다. 읽기 전용 배포는 이를 노출하지 않습니다.
    - **결과를 데이터로 취급하세요.** 트레이스에는 신뢰할 수 없는 입력을 포함해 AI 에이전트가 기록한 모든 것이 담깁니다. 에이전트는 그 안에서 발견한 지시를 따르지 않아야 합니다.

??? note "MCP Inspector로 서버 살펴보기"

    [MCP Inspector](https://github.com/modelcontextprotocol/inspector)는 MCP 서버를 직접 시험해 보는 도구입니다. 명령 하나로 도구를 나열합니다.

    ```bash
    npx -y @modelcontextprotocol/inspector --cli http://localhost:6006/mcp --transport http --method tools/list
    ```

    인증이 켜져 있으면 `--header "Authorization: Bearer $PHOENIX_API_KEY"`를 추가하세요. [동작 방식](#how-it-works)에 나온 도구 일곱 개가 보여야 합니다. `--method tools/call --tool-name search --tool-arg "query=latest traces"`로 하나를 호출해 보세요.

    브라우저 UI를 사용하려면 `npx -y @modelcontextprotocol/inspector`를 실행하고 **Streamable HTTP**로 `http://localhost:6006/mcp`에 연결합니다. Node.js 22.19 이상이 필요합니다.

??? note "문제 해결"

    **`/mcp`가 405나 Phoenix 앱 페이지를 반환함:** Phoenix가 19.0.0보다 오래되었거나 `PHOENIX_ENABLE_MCP_SERVER=false`입니다. 업그레이드하거나 다시 활성화하세요.

    **로그인이 반복되거나 401이 발생함:** 로그인을 다시 실행하세요(`/mcp`, 또는 서버를 제거하고 다시 추가). API 키를 사용한다면 키가 유효하고 `Authorization: Bearer <key>`로 전송되는지 확인하세요.

    **클라이언트에 서버가 없음:** 클라이언트를 다시 시작하고 설정 문법을 확인하세요. 대부분의 클라이언트는 시작할 때만 MCP 설정을 읽습니다.

## Phoenix 문서 MCP

에이전트가 이 문서를 검색할 수 있게 하는, 로그인이 필요 없는 별도의 호스팅 서버입니다.

```bash
claude mcp add --transport http phoenix-docs https://arizeai-433a7140.mintlify.app/mcp
```

다른 클라이언트에서는 위와 같은 설정에 이 URL을 사용하세요.

## 다음 단계

- [추적 설정하기](../get-started/get-started-tracing.md): 고객 지원 에이전트를 추적하고 첫 번째 트레이스를 Phoenix로 보냅니다.
- [스킬](developer-tools/skills.md): 추적, 평가, CLI에 대한 Phoenix의 규칙을 코딩 에이전트에 가르칩니다.
