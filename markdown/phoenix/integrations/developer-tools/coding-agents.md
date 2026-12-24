<!-- 원문: https://arize.com/docs/phoenix/integrations/developer-tools/coding-agents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코딩 에이전트 연결하기

코딩 에이전트를 Phoenix에 연결하면 앱을 계측하고, 돌아온 트레이스를 읽고, 발견한 내용에 따라 조치할 수 있습니다.

Claude Code, Codex, Cursor를 비롯한 모든 코딩 에이전트에서 동작합니다. 연결한 뒤에는 평범한 말로 요청합니다.

```text
Show me the latest traces in my default project and summarize any errors
```

## 에이전트 연결하기

에이전트마다 권장 설정이 하나씩 있습니다. 모든 설정은 에이전트를 Phoenix에 내장된 [MCP 서버](../mcp.md#remote-mcp-server)에 연결하며, 이를 통해 Phoenix 데이터와 Phoenix [스킬](skills.md)을 제공합니다.

| 에이전트 | 권장 설정 |
| --- | --- |
| Claude Code | [Claude Code 플러그인](#plugins)을 설치합니다. |
| Codex | [Codex 플러그인](#plugins)을 설치합니다. |
| Cursor | [MCP 서버](../mcp.md#connect)를 추가합니다. Teams 또는 Enterprise 플랜에서는 관리자가 대신 팀 마켓플레이스에 [Cursor 플러그인](#plugins)을 추가할 수 있습니다. |
| VS Code, Gemini CLI, OpenCode, Claude Desktop, 기타 MCP 클라이언트 | 클라이언트의 단계에 따라 [MCP 서버](../mcp.md#connect)를 추가합니다. |
| MCP를 지원하지 않는 에이전트 | [Phoenix CLI](cli.md)와 그 스킬을 설치합니다: `npx skills add Arize-ai/phoenix --skill phoenix-cli`. |

그런 다음 *List my Phoenix projects* 같은 질문을 에이전트에 하세요.

에이전트에 MCP 서버가 있으면 CLI는 필요하지 않습니다. 에이전트가 터미널에서 `px` 명령을 실행하고 각 명령을 직접 보고 다시 실행할 수 있기를 원한다면 추가하세요. [CLI와 MCP 서버 중 무엇을 사용할까요?](cli.md#cli-or-mcp-server)를 참고하세요.

## 프롬프트 예시

앱을 계측하려면 앱의 디렉터리에서 [`px setup`](cli.md#connect-a-project-with-px-setup)을 실행하세요. 작업을 에이전트에 넘기고 첫 번째 트레이스가 도착할 때까지 기다립니다. 또는 에이전트에 직접 요청하세요.

```text
Use the Phoenix tracing skill to instrument this application. First inspect the codebase and identify the LLM providers, frameworks, package manager, and existing OpenTelemetry setup. Then propose the Phoenix instrumentation plan before changing code.
```

[실험 빠른 시작](../../get-started/get-started-experiments.md)을 처음부터 끝까지 실행합니다.

```text
Follow https://arize.com/docs/phoenix/get-started/get-started-experiments. Create its dataset, run the baseline and with-policy experiments, and compare their scores.
```

기준선은 프롬프트가 매장의 정책을 모르므로 모든 예제에서 0점을 받습니다. 정책이 있는 실행은 1점을 받습니다.

## Phoenix 엔드포인트 찾기

모든 설정에는 Phoenix **엔드포인트**가 필요합니다. 엔드포인트는 Phoenix를 여는 기본 URL이며, 끝에 슬래시나 경로가 없습니다.

| 배포 | 엔드포인트 | 도구가 여기에서 만드는 MCP 서버 URL |
| ---------- | -------- | --------------------------------------- |
| 로컬 Phoenix(`phoenix serve`) | `http://localhost:6006` | `http://localhost:6006/mcp` |
| 배포된 Phoenix | `https://phoenix.example.com`(배포의 호스트 이름) | `https://phoenix.example.com/mcp` |

플러그인과 `px`는 `/mcp`를 스스로 덧붙입니다. 직접 작성한 MCP 설정에만 전체 `/mcp` URL을 사용합니다.

Codex 플러그인과 `px`는 셸에서 엔드포인트를 읽습니다.

```bash
export PHOENIX_ENDPOINT=http://localhost:6006    # Your Phoenix endpoint
export PHOENIX_PROJECT=my-project                # Project name
export PHOENIX_API_KEY=your-api-key              # API key (if auth enabled)
```

## 플러그인

각 플러그인은 Phoenix MCP 서버를 등록하고 모든 공개 [Phoenix 스킬](skills.md)을 파일로 설치합니다. 한 번에 설치되며 플러그인과 함께 업데이트됩니다. 플러그인에는 Phoenix 19.0.0 이상이 필요합니다.

??? note "Claude Code 플러그인"

    1, 2, 4단계는 Claude Code 세션 안에서 사용하는 슬래시 명령입니다. `/plugin`이 인식되지 않으면 Claude Code를 업데이트하세요.

    1. **마켓플레이스 추가**

        ```bash
        /plugin marketplace add Arize-ai/phoenix
        ```

    2. **플러그인 설치**

        ```bash
        /plugin install arize-phoenix@arize-phoenix
        ```

        Claude Code가 범위를 묻습니다. 모든 프로젝트에 적용하려면 **user**, `.claude/settings.json`으로 협업자와 공유하려면 **project**, 이 저장소에만 적용하려면 **local**을 선택합니다.

    3. **Phoenix 엔드포인트 설정**

        Claude Code는 플러그인을 활성화할 때 **Phoenix endpoint** 설정 하나를 묻습니다. [Phoenix 엔드포인트](#find-your-phoenix-endpoint)를 입력하거나 기본값 `http://localhost:6006`을 유지하세요. 플러그인이 `/mcp`를 스스로 덧붙이므로 끝에 슬래시가 있거나 `/mcp`를 붙여 넣으면 잘못된 URL(`…//mcp` 또는 `…/mcp/mcp`)이 됩니다. 이 설정은 사용자 설정에 저장되며 모든 프로젝트에 적용됩니다.

    4. **확인**

        `/mcp`를 실행하고 **phoenix**를 선택합니다. Phoenix에 인증이 활성화되어 있으면 Phoenix 계정으로 로그인하는 브라우저 창이 열립니다. 인증이 없으면 바로 연결됩니다.

        `claude plugin details arize-phoenix@arize-phoenix`는 추가된 내용을 나열합니다.

    셸에서는 `claude plugin marketplace add Arize-ai/phoenix`를 실행한 다음 `claude plugin install arize-phoenix@arize-phoenix`를 실행합니다(범위를 좁히려면 `--scope project`나 `--scope local`을 추가하세요).

    **등록되는 내용**

    | 구성 요소 | 설명 |
    | --------- | ---------- |
    | `phoenix` MCP 서버 | `<your-endpoint>/mcp`로 연결하는 스트리밍 가능한 HTTP, 즉 [원격 MCP 서버](../mcp.md#remote-mcp-server). |
    | 스킬 | `phoenix-cli`를 포함해 [`skills/`](https://github.com/Arize-ai/phoenix/tree/main/skills)에 있는 모든 공개 스킬. [스킬](skills.md)을 참고하세요. |

    `phoenix-cli` 스킬은 선택 사항인 `px` CLI를 실행합니다. 플러그인은 `px`를 설치하지 않습니다. 이 스킬을 사용하려면 [CLI를 설치하세요](cli.md#install).

    **엔드포인트 변경.** 설치할 때는 `claude plugin install arize-phoenix@arize-phoenix --config endpoint=https://phoenix.example.com`을, 설치한 뒤에는 `/plugin configure`를 사용하거나 `~/.claude/settings.json`을 편집합니다.

    ```json
    {
      "pluginConfigs": {
        "arize-phoenix@arize-phoenix": {
          "options": { "endpoint": "https://phoenix.example.com" }
        }
      }
    }
    ```

    **인증.** 인증이 켜져 있으면 처음 사용할 때 브라우저 로그인이 열립니다. 헤드리스로 사용하려면 대신 [API 키](../mcp.md#fallback-api-keys)로 서버를 직접 등록하세요.

    **업데이트 또는 제거**

    ```bash
    claude plugin update arize-phoenix@arize-phoenix     # pull the latest version
    claude plugin disable arize-phoenix@arize-phoenix    # keep it installed, turn it off
    claude plugin uninstall arize-phoenix@arize-phoenix  # remove the plugin
    ```

    설치한 범위(예: `--scope local`)를 `disable`과 `uninstall`에 전달하세요.

??? note "Codex 플러그인"

    `phoenix` MCP 서버를 등록하고 공개 Phoenix 스킬을 설치합니다.

    **사전 준비:** Phoenix 19.0.0 이상과 Node.js. 플러그인은 `npx`로 MCP 브리지를 시작합니다. 아래의 `codex plugin` 명령은 셸에서 실행합니다.

    1. **마켓플레이스 추가**

        ```bash
        codex plugin marketplace add Arize-ai/phoenix
        ```

        Codex는 저장소를 복제하고 `.agents/plugins/marketplace.json`에서 카탈로그를 읽습니다. 소스는 `owner/repo` 축약형, `owner/repo@ref`, HTTPS 또는 SSH Git URL, 로컬 경로가 될 수 있습니다. Git ref를 고정하려면 `--ref`를 전달하세요.

    2. **플러그인 설치**

        ```bash
        codex plugin add arize-phoenix@arize-phoenix
        ```

        Codex는 플러그인을 `~/.codex/plugins/cache/arize-phoenix/arize-phoenix/<version>` 아래에 캐시하고 `~/.codex/config.toml`에서 활성화합니다. Codex 안의 `/plugins` 브라우저에서 살펴보고 설치할 수도 있습니다.

    3. **Phoenix 엔드포인트 내보내기**

        플러그인은 Codex를 실행하는 셸에서 `PHOENIX_ENDPOINT`를 읽습니다.

        ```bash
        export PHOENIX_ENDPOINT=https://phoenix.example.com   # base URL only; the plugin appends /mcp
        export PHOENIX_API_KEY=your-api-key                   # only if auth is enabled
        ```

        설정하지 않으면 기본값은 `http://localhost:6006`입니다.

    4. **확인**

        ```bash
        codex mcp list
        ```

        `phoenix` 서버가 활성화된 것으로 표시됩니다. 그런 다음 `codex`를 실행하고 `/mcp`를 실행해 연결되는지 확인합니다. Phoenix에 인증이 활성화되어 있고 `PHOENIX_API_KEY`가 설정되어 있지 않으면 처음 사용할 때 로그인 브라우저 창이 열립니다. 키가 설정되어 있거나 인증이 비활성화되어 있으면 로그인하지 않습니다.

    | 변수 | 효과 |
    | -------- | ------ |
    | `PHOENIX_ENDPOINT` | 기본 URL. `/mcp`는 자동으로 덧붙습니다. |
    | `PHOENIX_API_KEY` | 선택 사항. 베어러 토큰으로 전송되므로 브라우저 로그인이 없습니다. |

    **비활성화 또는 제거.** `~/.codex/config.toml`에서 다음과 같이 합니다.

    ```toml
    [plugins."arize-phoenix@arize-phoenix"]
    enabled = true
    ```

    ```bash
    codex plugin marketplace upgrade arize-phoenix   # refresh the catalog snapshot
    codex plugin remove arize-phoenix@arize-phoenix  # uninstall and clear the cache
    codex plugin marketplace remove arize-phoenix    # drop the marketplace
    ```

??? note "Cursor 플러그인"

    Cursor 플러그인은 Cursor의 공개 마켓플레이스에 없습니다. Teams 또는 Enterprise 플랜에서는 관리자가 팀 마켓플레이스에 추가합니다. 그렇지 않으면 [MCP 서버](../mcp.md#connect)를 직접 추가하세요. MCP 서버는 다섯 개 스킬 중 네 개를 제공합니다.

    1. **팀 마켓플레이스에 플러그인 추가**

        Cursor 대시보드에서 관리자가 **Plugins & MCPs**를 열고 **Team Marketplaces**에서 **Add Marketplace**를 선택한 다음 `https://github.com/Arize-ai/phoenix` 저장소를 가져옵니다.

    2. **Phoenix 엔드포인트 설정**

        플러그인의 **Phoenix endpoint** 변수를 [Phoenix 엔드포인트](#find-your-phoenix-endpoint)로 설정하거나 기본값 `http://localhost:6006`을 유지하세요. 팀 마켓플레이스에서는 관리자가 모두를 위해 한 번 설정합니다. 플러그인이 `/mcp`를 덧붙입니다.

    3. **플러그인 설치**

        Cursor에서 사이드바의 **Customize**를 열고 **Arize Phoenix**를 찾아 **Install**을 선택합니다.

    4. **확인**

        예를 들어 *List my Phoenix projects*라고 요청해 Phoenix MCP 도구를 한 번 사용합니다. Phoenix에 인증이 활성화되어 있으면 로그인 브라우저 창이 열립니다.

    **등록되는 내용**

    | 구성 요소 | 설명 |
    | --------- | ---------- |
    | `phoenix` MCP 서버 | `<your-endpoint>/mcp`로 연결하는 스트리밍 가능한 HTTP, 즉 [원격 MCP 서버](../mcp.md#remote-mcp-server). |
    | `phoenix-docs` MCP 서버 | Phoenix 문서 검색. [Phoenix 문서 MCP](../mcp.md#phoenix-docs-mcp)를 참고하세요. |
    | 스킬 | `phoenix-cli`를 포함해 [`skills/`](https://github.com/Arize-ai/phoenix/tree/main/skills)에 있는 모든 공개 스킬. |

    **인증.** 플러그인은 브라우저로 로그인하며 API 키 설정이 없습니다. 헤드리스로 사용하려면 대신 [API 키](../mcp.md#fallback-api-keys)로 서버를 직접 추가하세요.

    **이미 서버를 직접 추가했나요?** 플러그인은 같은 서버 이름인 `phoenix`와 `phoenix-docs`를 사용합니다. 각 서버가 한 번만 나타나도록 `~/.cursor/mcp.json`이나 `.cursor/mcp.json`에서 직접 추가한 항목을 제거하세요.

    로컬 체크아웃에서 플러그인을 설치하려면 [Cursor 플러그인 README](https://github.com/Arize-ai/phoenix/blob/main/.cursor-plugin/README.md#local-development)를 참고하세요.

## 다음 단계

- [추적 설정하기](../../get-started/get-started-tracing.md): 고객 지원 에이전트를 추적하고 첫 번째 트레이스를 Phoenix로 보냅니다.
- [Claude Code](https://arize.com/docs/phoenix/integrations/coding-agents/claude-code): Claude Code의 턴, 도구 호출, 토큰 비용을 Phoenix에 기록합니다.
