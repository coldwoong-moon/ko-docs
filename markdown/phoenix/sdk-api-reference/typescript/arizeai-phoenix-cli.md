<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# @arizeai/phoenix-cli

Arize Phoenix 프로젝트에서 트레이스 데이터를 가져오는 명령줄 인터페이스입니다.

<a href="https://www.npmjs.com/package/@arizeai/phoenix-cli"><img src="https://img.shields.io/npm/v/%40arizeai%2Fphoenix-cli" className='inline' alt="Phoenix CLI npm package version"/></a>

- **[phoenix/js/packages/phoenix-cli(main 브랜치) · Arize-ai/phoenix](https://github.com/Arize-ai/phoenix/tree/main/js/packages/phoenix-cli)**

    GitHub

Phoenix CLI는 Phoenix 프로젝트를 위한 명령줄 인터페이스입니다. 터미널에서 직접 트레이스를 가져오고, 데이터셋을 나열하고, 실험 결과를 내보내고, 프롬프트에 접근하세요. 또는 이들을 Claude Code, Codex, Cursor, OpenCode 같은 AI 코딩 에이전트로 파이프하세요.

Phoenix CLI는 다음 용도로 사용할 수 있습니다.

* **즉각적인 디버깅**: 실패했거나 예상과 다른 실행의 가장 최근 트레이스를 명령 하나로 가져옵니다
* **대량 내보내기**: 오프라인 분석을 위해 많은 수의 트레이스나 실험 결과를 JSON 파일로 내보냅니다
* **데이터셋과 실험 접근**: 데이터셋을 나열하고 실행, 평가, 트레이스 ID를 포함한 전체 실험 데이터를 가져옵니다
* **프롬프트 살펴보기**: 분석, 최적화, 다른 도구에서의 사용을 위해 프롬프트 템플릿을 보고 내보냅니다
* **터미널 워크플로**: 출력을 `jq` 같은 Unix 유틸리티로 파이프해 트레이스와 실험 데이터를 기존 도구에 통합합니다
* **AI 코딩 어시스턴트**: Claude Code, Cursor, Windsurf나 다른 AI 기반 도구와 함께 사용해 트레이스와 실험을 분석하고 프롬프트를 최적화합니다

찾는 사용 사례가 없나요? `@arizeai/phoenix-cli`는 [오픈 소스](https://github.com/Arize-ai/phoenix)입니다! 이슈와 PR을 환영합니다.

## 설치

```bash
npm install -g @arizeai/phoenix-cli
```

또는 npx로 직접 실행합니다.

```bash
npx @arizeai/phoenix-cli
```

## 빠른 시작

```bash
# Configure your Phoenix instance
export PHOENIX_ENDPOINT=http://localhost:6006
export PHOENIX_PROJECT=coding-agent
export PHOENIX_API_KEY=<your-api-key>  # if authentication is enabled

# Fetch the most recent trace
px trace list --limit 1

# Fetch a specific trace by ID
px trace get <trace-id>

# Fetch recent LLM spans
px span list --span-kind LLM --limit 10

# Export traces to a directory
px trace list ./traces --limit 50
```

## 환경 변수

| 변수 | 설명 |
|---|---|
| `PHOENIX_ENDPOINT` | Phoenix API 엔드포인트(예: `http://localhost:6006`) |
| `PHOENIX_PROJECT` | 프로젝트 이름 또는 ID |
| `PHOENIX_API_KEY` | 인증용 API 키(필요한 경우) |
| `PHOENIX_CLIENT_HEADERS` | JSON 문자열로 된 사용자 지정 헤더 |

CLI 플래그는 환경 변수보다 우선합니다.

## 프로필

프로필은 Phoenix 인스턴스의 엔드포인트, 프로젝트, API 키, 헤더를 `prod`나 `staging` 같은 이름으로 저장합니다. 프로필을 활성화하면 환경 변수를 다시 내보내지 않아도 모든 `px` 명령이 그 설정을 사용합니다. 환경 변수와 CLI 플래그는 여전히 활성 프로필을 재정의하므로 기존 스크립트는 계속 동작합니다.

### `px profile create <name>`

새 프로필을 만듭니다.

```bash
px profile create prod \
  --endpoint https://prod.phoenix.example.com \
  --project coding-agent \
  --api-key <your-api-key> \
  --activate
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `<name>` | 프로필 이름(영숫자, 하이픈, 밑줄) | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | — |
| `--project <name>` | 기본 프로젝트 이름 | — |
| `--api-key <key>` | Phoenix API 키 | — |
| `--header <key=value>` | 사용자 지정 HTTP 헤더(반복 가능) | — |
| `--activate` | 만든 뒤 이 프로필을 활성 프로필로 설정합니다 | 꺼짐 |

### `px profile list`

모든 프로필을 나열합니다. 활성 프로필은 `current` 열에 표시됩니다(kubectl 방식).

```bash
px profile list
px profile list --format json
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--format <format>` | 출력 형식: `pretty`, `json` 또는 `raw` | `pretty` |

### `px profile show [name]`

프로필을 표시합니다(기본값은 활성 프로필).

```bash
px profile show           # active profile
px profile show staging   # specific profile
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `[name]` | 프로필 이름 | 활성 프로필 |
| `--format <format>` | 출력 형식: `pretty`, `json` 또는 `raw` | `pretty` |

### `px profile use <name>`

활성 프로필을 설정합니다. 전환 내용(`Switched active profile: staging → prod`)을 알려 주며, 프로필이 이미 활성 상태이면 아무 작업도 하지 않습니다.

```bash
px profile use prod
```

### `px profile edit <name>`

설정되어 있으면 `$PHOENIX_EDITOR`에서, 아니면 `$EDITOR`에서 프로필을 열고, 둘 다 없으면 `vi`를 사용합니다. CLI는 저장할 때 JSON을 검증하고 검증에 실패하면 편집기를 다시 엽니다. 편집기가 0이 아닌 코드로 종료되면 편집 내용은 버려집니다.

```bash
px profile edit prod
```

### `px profile delete <name>`

프로필을 삭제합니다. 활성 프로필을 삭제하면 활성 프로필이 없는 상태가 됩니다. `px profile use <name>`으로 새 활성 프로필을 설정하세요.

```bash
px profile delete staging
px profile delete staging --yes  # skip confirmation
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--yes` | 확인 프롬프트를 건너뜁니다 | — |

### JSON Schema를 사용한 편집기 자동 완성

`@arizeai/phoenix-cli`는 설정 파일용 JSON Schema를 게시합니다. JSON Schema를 지원하는 편집기에서 자동 완성과 유효성 검사를 활성화하려면 `$schema` 키를 추가하세요.

```json
{
  "$schema": "https://raw.githubusercontent.com/Arize-ai/phoenix/main/schemas/phoenix-cli-settings.json",
  "activeProfile": "prod",
  "profiles": {
    "prod": {
      "endpoint": "https://prod.phoenix.example.com",
      "apiKey": "<your-api-key>",
      "project": "coding-agent"
    }
  }
}
```

## 명령

### `px setup`

앱을 Phoenix에 연결합니다. 앱의 루트 디렉터리에서 실행하세요. 설정은 연결(엔드포인트, 프로젝트, 인증)을 구성해 gitignore 처리된 `.env.phoenix` 파일에 저장한 다음, 선택에 따라 코딩 에이전트(Claude Code, Codex, Cursor, OpenCode)에 계측 작업을 넘기고 실제 트레이스가 도착할 때까지 기다립니다. 그 후 `px`가 새 프로젝트를 가리키게 하고, 캡처한 내용을 에이전트가 쿼리할 수 있도록 Phoenix 스킬을 설치할 수 있습니다.

```bash
px setup                                          # Interactive
px setup --endpoint https://phoenix.example.com   # Skip the endpoint prompt
npx -y @arizeai/phoenix-cli setup                 # Run without installing
```

CI나 비대화형 에이전트에서는 프롬프트에 답하는 대신 플래그를 전달하세요.

```bash
# Connection only — write .env.phoenix, no source changes
px setup --no-input --endpoint http://localhost:6006 --project coding-agent

# Instrument too — requires --agent when there's no TTY to choose one
px setup --no-input --instrument --agent claude --yolo --language python --format raw
```

설정의 완료 기준은 작업 넘기기의 완료가 아니라 API가 도착을 확인한 트레이스이며, 종료 코드는 어떤 일이 일어났는지 알려 줍니다.

| 종료 코드 | 의미 |
|---|---|
| `0` | 확인됨, 등록만 함, 또는 프롬프트에서 "나중에 확인"을 선택함 |
| `6` | 트레이스 없이 대기 시간이 끝남. 추적이 동작하는지 확인되지 않음 |

다른 코드는 CLI 전체의 규약을 따릅니다. `2`는 취소됨, `3`은 잘못된 플래그, `4`는 인증, `5`는 연결할 수 없는 엔드포인트입니다. `--format json|raw`에서 `verification`은 `verified`, `notVerified`, `deferred` 중 하나이며, 확인할 것이 없었으면 나타나지 않습니다. `tracesVerified`는 `verification ==
"verified"`의 불리언 축약형입니다. 작업을 넘겨받은 에이전트 자체의 종료 코드로 실행을 평가하지 마세요. 에이전트가 앱을 올바르게 편집하고도 비정상 종료할 수 있고, 아무것도 전달하지 않은 채 정상 종료할 수도 있습니다.

나중에 하위 명령으로 개별 단계를 다시 실행하세요.

```bash
px setup instrument --agent codex   # Instrument and verify again
px setup skills                     # Install coding-agent skills only
px setup mcp --agent claude         # Register the Phoenix MCP server with an agent
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--project <name>` | 대상 프로젝트 이름 | 환경 변수 |
| `--no-input` | 프롬프트를 표시하지 않습니다. 묻는 대신 실패합니다(CI/에이전트용) | — |
| `--instrument` / `--no-instrument` | 계측을 코딩 에이전트에 넘길지 여부 | 프롬프트로 물음 |
| `--agent <agent>` | 작업을 넘길 코딩 에이전트: `claude`, `codex`, `cursor`, `opencode` | 프롬프트로 물음 |
| `--language <lang...>` | 계측할 언어(반복 가능) | 감지됨 |
| `--skills` / `--no-skills` | Phoenix 코딩 에이전트 스킬을 설치할지 여부 | 프롬프트로 물음 |
| `--docs-mcp` / `--no-docs-mcp` | 문서를 다운로드하는 대신 Phoenix 문서 MCP 서버를 에이전트에 연결합니다 | 프롬프트로 물음 |
| `--yolo` | 단계별 확인 없이 에이전트를 실행하게 합니다 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |

### `px setup mcp`

Phoenix **원격 MCP 서버**(`<endpoint>/mcp`)를 코딩 에이전트에 등록해, 에이전트가 Phoenix 데이터를 검색하고, 쿼리하고, 조작할 수 있게 합니다. 엔드포인트는 `--endpoint`, 활성 프로필, `PHOENIX_ENDPOINT`에서 추론하므로 다시 입력할 필요가 없습니다. 서버가 노출하는 내용은 [원격 MCP 서버](../../integrations/mcp.md#remote-mcp-server)를 참고하세요.

```bash
px setup mcp                        # Pick scope + agent interactively
px setup mcp --agent codex          # Configure one agent
px setup mcp --agent claude --local # Write this repo's config (.mcp.json)
```

에이전트가 `mcp add`를 제공하면(Claude, Codex, Gemini, VS Code 전역) CLI가 이를 실행하고, 나머지는 구성 파일(`~/.cursor/mcp.json`, `~/.config/opencode/opencode.json`, `.vscode/mcp.json`)에 병합합니다.

인증의 기본값은 **OAuth**입니다. 구성에는 URL만 있고 에이전트가 처음 사용할 때 Phoenix의 브라우저 로그인을 엽니다. 헤드리스 클라이언트에서는 `--header`로 API 키 베어러 헤더를 전달하세요.

```bash
px setup mcp --agent codex --no-input --format raw
px setup mcp --agent claude --header 'Authorization: Bearer ${PHOENIX_API_KEY}'
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--agent <agent>` | 설정할 에이전트: `claude`, `codex`, `gemini`, `cursor`, `opencode`, `vscode` | 프롬프트로 물음 |
| `--global` / `--local` | 사용자 전체 구성 또는 이 저장소의 구성(Codex는 전역만 지원) | `--global` |
| `--endpoint <url>` | Phoenix 기본 URL(추론을 건너뜀) | 추론됨 |
| `--profile <name>` | 엔드포인트를 추론할 프로필 | 활성 프로필 |
| `--header <header>` | API 키 대체 방식을 위한 `Name: value` 헤더(반복 가능) | OAuth(없음) |
| `--no-input` | 헤드리스 모드. `--agent`가 필요하며 범위의 기본값은 전역입니다 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |

### `px setup doctor`

`px`가 Phoenix 서버와 동작하지 않는 이유를 진단합니다. 네 가지 확인이 순서대로 실행되며, 각각 통과, 실패, 건너뜀을 해결 힌트와 함께 알려 줍니다.

1. **config**: 설정 파일이 파싱되고, `--profile`이 존재하며, 엔드포인트가 유효한 URL입니다
2. **connectivity**: 서버가 응답합니다
3. **version**: 서버가 Phoenix로서 응답하고 버전을 알려 줍니다
4. **auth**: 서버가 자격 증명을 수락하거나 익명 접근을 허용합니다

config, connectivity, version이 실패하면 그 뒤의 확인은 건너뛰므로, 처음 실패한 항목이 고쳐야 할 항목입니다.

```bash
px setup doctor
px setup doctor --profile staging
px setup doctor --format raw
```

```
✓ config        Using http://localhost:6006
✗ connectivity  Could not reach http://localhost:6006: TypeError: fetch failed
    fix: Start the Phoenix server, or point px at it with --endpoint or PHOENIX_ENDPOINT
- version       Skipped: connectivity check failed
- auth          Skipped: connectivity check failed
```

`--format json|raw`는 `{ "checks": [{ "name", "status", "message", "fix"? }] }`를 출력합니다. 종료 코드는 첫 번째 실패를 반영합니다. `3`은 잘못된 구성, `5`는 서버에 연결할 수 없거나 Phoenix가 아님, `4`는 자격 증명이 없거나 거부됨, `1`은 그 밖의 문제, `0`은 실패가 없음을 뜻합니다.

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 확인된 구성 |
| `--api-key <key>` | Phoenix API 키 | 확인된 구성 |
| `--profile <name>` | 확인할 프로필 | 활성 프로필 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |

### `pxi`

AI 엔지니어링 에이전트인 **PXI**(Phoenix Intelligence)를 실행 중인 Phoenix 서버에 연결된 대화형 터미널 채팅으로 시작합니다. 브라우저 내 어시스턴트를 구동하는 것과 같은 서버 측 에이전트이므로 모델, 스킬, 권한은 서버에서 설정됩니다. 채팅 안에서 도구 호출은 도구별 아이콘, 상태 기호, 짧은 명령 발췌와 함께 렌더링되고, 슬래시 명령(`/help`, `/new`, `/temporary`, `/sessions`, `/model`, `/compact`, `/exit`)은 로컬에서 처리됩니다. 전체 가이드는 [PXI](../../pxi.md)를 참고하세요.

```bash
pxi                                                # uses PHOENIX_ENDPOINT / PHOENIX_API_KEY
pxi --endpoint http://localhost:6006 --provider OPENAI --model gpt-5.4
npx -y @arizeai/phoenix-cli pxi                    # run without installing
```

`pxi`에는 **20.0.0 이상**의 Phoenix 서버가 필요하며, 채팅이 열리기 전에 서버의 모델 카탈로그와 자격 증명에 대한 사전 점검을 실행합니다.

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix 기본 URL | `PHOENIX_ENDPOINT` |
| `--api-key <key>` | Phoenix API 키 | `PHOENIX_API_KEY` |
| `--profile <name>` | 연결 설정을 읽을 저장된 Phoenix CLI 프로필 | 활성 프로필 |
| `--provider <provider>` | 내장 모델 제공자(예: `ANTHROPIC`, `OPENAI`, `GOOGLE`) | `ANTHROPIC` |
| `--model <model>` | 모델 이름 | `claude-opus-5` |
| `--custom-provider-id <id>` | **Settings → Models**의 사용자 지정 제공자(`--model` 필요) | — |
| `--bypass-edits` | 수동 승인 없이 편집을 적용합니다 | 수동 승인 |
| `--enable-web-access` | PXI가 근거 확보를 위해 웹을 참고하도록 허용합니다 | 꺼짐 |
| `--enable-subagents` | 서버가 하위 에이전트(서버 측 bash 포함)를 연결하도록 허용합니다 | 꺼짐 |
| `--enable-graphql-mutations` | PXI가 상태를 변경하는 GraphQL 뮤테이션을 실행하도록 허용합니다 | 꺼짐 |
| `--ingest-traces` | 이 세션의 PXI 트레이스를 Phoenix에 로컬로 저장합니다 | 꺼짐 |
| `--export-remote-traces` | 이 세션의 PXI 트레이스를 설정된 원격 수집기로 내보냅니다 | 꺼짐 |
| `--attach-user-id` | 인증된 Phoenix 사용자를 PXI 트레이스에 첨부합니다 | 꺼짐 |
| `--skip-model-preflight` | 시작 전에 모델 카탈로그와 자격 증명 확인을 건너뜁니다 | — |

### `px project list`

사용할 수 있는 모든 프로젝트를 나열합니다.

```bash
px project list
px project list --format raw  # JSON output for piping
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | 출력 형식: `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |
| `--limit <number>` | 페이지당 가져올 최대 프로젝트 수 | 100 |

### `px project get <name>`

정확한 이름으로 단일 프로젝트를 가져옵니다. 출력은 배열이 아니라 단일 레코드입니다. 이름이 일치하지 않으면 명령은 실패 코드로 종료되고, `--format json`/`raw`에서는 구조화된 오류를 stderr에 씁니다.

```bash
px project get coding-agent
px project get coding-agent --format raw --no-progress | jq -r '.id'  # Resolve name to ID
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `<name>` | 정확한 프로젝트 이름 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--limit <number>` | 내부 조회의 페이지 크기 | 100 |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px trace list [directory]`

설정된 프로젝트에서 최근 트레이스를 가져옵니다. `--format json`이나 `raw`에서는 일치하는 트레이스가 없으면 `[]`를 출력합니다.

```bash
px trace list --limit 10                          # Output to stdout
px trace list ./traces --limit 10                 # Save to directory
px trace list --last-n-minutes 60 --limit 20      # Filter by time
px trace list --since 2026-01-13T10:00:00Z        # Since timestamp
px trace list --error --last-n-minutes 60         # Only traces with an ERROR span
px trace list --format raw --no-progress | jq     # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `[directory]` | 트레이스를 디렉터리에 JSON 파일로 저장합니다 | stdout |
| `-n, --limit <number>` | 가져올 트레이스 수(최신순) | 10 |
| `--last-n-minutes <number>` | 최근 N분 동안의 트레이스만 가져옵니다 | — |
| `--since <timestamp>` | ISO 타임스탬프 이후의 트레이스를 가져옵니다 | — |
| `--error` | ERROR 스팬이 하나 이상 있는 트레이스만 가져옵니다. Phoenix 서버 >= 20.12.0이 필요합니다 | — |
| `--no-error` | ERROR 스팬이 없는 트레이스만 가져옵니다. Phoenix 서버 >= 20.12.0이 필요합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--project <name>` | 프로젝트 이름 또는 ID | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 상황 출력을 끕니다 | — |
| `--include-annotations` | 트레이스와 스팬의 주석을 포함합니다 | — |
| `--include-notes` | 트레이스와 스팬의 노트를 포함합니다 | — |
| `--max-concurrent <number>` | 동시에 가져올 최대 수 | 10 |

### `px trace get <trace-id>`

ID로 특정 트레이스를 가져옵니다.

```bash
px trace get <trace-id>
px trace get <trace-id> --file trace.json                # Save to file
px trace get <trace-id> --include-notes --format raw | jq # Include notes
px trace get <trace-id> --format raw | jq                # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--file <path>` | stdout 대신 파일에 저장합니다 | stdout |
| `--include-annotations` | 트레이스와 스팬의 주석을 포함합니다 | — |
| `--include-notes` | 트레이스와 스팬의 노트를 포함합니다 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--project <name>` | 프로젝트 이름 또는 ID | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px trace annotate <trace-id>`

OpenTelemetry 트레이스 ID로 트레이스 주석을 만들거나 업데이트합니다. `--identifier`를 전달하면 특정 주석 인스턴스를 업서트하므로, 같은 식별자로 반복 호출하면 추가하지 않고 덮어씁니다. 이는 되돌릴 수 있는 스크립트 기반 코딩 세션의 핵심 기본 요소입니다.

```bash
px trace annotate <trace-id> --name tests-pass --label pass
px trace annotate <trace-id> --name tests-pass --score 1 --format raw --no-progress
px trace annotate <trace-id> --name wasted-tool-calls --label yes --annotator-kind LLM
px trace annotate <trace-id> --name reviewer --explanation "Changed the test instead of the refund code"
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `<trace-id>` | OpenTelemetry 트레이스 ID | — |
| `--name <name>` | 주석 이름(측정하는 대상) | 필수 |
| `--label <label>` | 범주형 결과(예: `pass`, `fail`) | — |
| `--score <number>` | 숫자 점수 | — |
| `--explanation <text>` | 자유 텍스트로 된 근거 | — |
| `--annotator-kind <kind>` | `HUMAN`, `LLM` 또는 `CODE` | `HUMAN` |
| `--identifier <id>` | 주석 식별자. 같은 값으로 반복 호출하면 같은 자리에 업서트합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

`--label`, `--score`, `--explanation` 중 하나 이상이 필요합니다.

### `px trace add-note <trace-id>`

OpenTelemetry 트레이스 ID로 트레이스에 자유 텍스트 노트를 추가합니다. 노트는 예약된 주석 유형입니다. 트레이스에는 여러 노트가 있을 수 있으며, `--identifier`를 전달하면 추가하는 대신 특정 노트를 업서트합니다.

```bash
px trace add-note <trace-id> --text "Ran the same test three times before reading the code"
px trace add-note <trace-id> --text "Reviewed in agent triage" --format raw --no-progress
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `<trace-id>` | OpenTelemetry 트레이스 ID | — |
| `--text <text>` | 트레이스에 첨부할 노트 텍스트 | 필수 |
| `--identifier <id>` | 노트 식별자. 같은 값으로 반복 호출하면 같은 자리에 업서트합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px trace-annotations delete`

설정된 프로젝트의 트레이스 주석을 대량 삭제합니다. `--all`(일치하는 모든 행 삭제), **또는** 삭제를 `[start_time, end_time)` 구간으로 한정하는 `--start-time`과 `--end-time` 둘 다가 필요합니다. `--name`, `--identifier`, `--annotator-kind`는 범위를 좁히는 필터이며 그것만으로는 요청을 승인하지 않습니다. 삭제는 기본적으로 비활성화되어 있습니다. 먼저 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`를 설정하세요.

```bash
px trace-annotations delete --identifier "$PHOENIX_CODING_IDENTIFIER" --all -y
px trace-annotations delete --start-time 2026-01-01T00:00:00Z --end-time 2026-01-02T00:00:00Z -y
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--all` | 일치하는 모든 행을 삭제합니다(요청을 승인함) | — |
| `--start-time <timestamp>` | 삭제 구간의 시작(`--end-time`과 함께 요청을 승인함) | — |
| `--end-time <timestamp>` | 삭제 구간의 끝(미포함) | — |
| `--name <name>` | 이 이름의 주석으로 좁힙니다 | — |
| `--identifier <id>` | 이 식별자의 주석으로 좁힙니다 | — |
| `--annotator-kind <kind>` | `HUMAN`, `LLM` 또는 `CODE`로 좁힙니다 | — |
| `-y, --yes` | 확인 프롬프트를 건너뜁니다 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

이 명령을 활성화하려면 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`를 설정하세요.

### `px span list [file]`

설정된 프로젝트에서 폭넓은 필터링으로 개별 스팬을 가져옵니다.

```bash
px span list --limit 20                                    # Recent spans (table view)
px span list --last-n-minutes 60 --limit 50                # Spans from last hour
px span list --span-kind LLM --limit 10                    # Only LLM spans
px span list --status-code ERROR --limit 20                # Only errored spans
px span list --span-kind LLM TOOL --status-code OK         # Combine filters
px span list --name run_tests --limit 10                   # Filter by span name
px span list --trace-id <trace-id> --format raw | jq       # All spans for a trace
px span list --attribute llm.model_name:gpt-5-codex        # Filter by attribute
px span list --attribute llm.model_name:gpt-5-codex --attribute metadata.repo:shopfront-api  # AND filters
px span list --include-annotations --limit 10              # Include annotation scores
px span list output.json --limit 100                       # Save to JSON file
px span list --format raw --no-progress | jq               # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `[file]` | 스팬을 파일에 JSON으로 저장합니다 | stdout |
| `-n, --limit <number>` | 가져올 최대 스팬 수(최신순) | 100 |
| `--last-n-minutes <number>` | 최근 N분 동안의 스팬만 가져옵니다 | — |
| `--since <timestamp>` | ISO 타임스탬프 이후의 스팬을 가져옵니다 | — |
| `--span-kind <kinds...>` | 스팬 종류로 필터링합니다(`LLM`, `CHAIN`, `TOOL`, `RETRIEVER`, `EMBEDDING`, `AGENT`, `RERANKER`, `GUARDRAIL`, `EVALUATOR`, `DECISION`, `UNKNOWN`) | — |
| `--status-code <codes...>` | 상태 코드로 필터링합니다(`OK`, `ERROR`, `UNSET`) | — |
| `--name <names...>` | 스팬 이름으로 필터링합니다 | — |
| `--trace-id <ids...>` | 트레이스 ID로 필터링합니다 | — |
| `--parent-id <id>` | 부모 스팬 ID로 필터링합니다(루트 스팬에는 `"null"` 사용) | — |
| `--attribute <filters...>` | 어트리뷰트 키-값 쌍으로 필터링합니다. 형식: `key:value`. 반복하면 여러 필터를 AND로 결합합니다. 콜론이 포함된 값도 지원합니다(첫 번째 `:`에서만 분리). 숫자나 불리언처럼 보이는 문자열 어트리뷰트와 일치시키려면 값을 JSON 따옴표로 감싸세요(예: `'user.id:"12345"'`). Phoenix 서버 ≥ 14.9.0이 필요합니다. | — |
| `--include-annotations` | 출력에 스팬 주석을 포함합니다 | 꺼짐 |
| `--include-notes` | 출력에 스팬 노트를 포함합니다 | 꺼짐 |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--project <name>` | 프로젝트 이름 또는 ID | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px span annotate <span-id>`

OpenTelemetry 스팬 ID로 스팬 주석을 만들거나 업데이트합니다. `px trace annotate`와 마찬가지로, `--identifier`를 전달하면 특정 주석 인스턴스를 업서트하므로 반복 호출하면 추가하지 않고 덮어씁니다.

```bash
px span annotate <span-id> --name reviewer --label pass
px span annotate <span-id> --name reviewer --score 0.9 --format raw --no-progress
px span annotate <span-id> --name tests-pass --score 1 --annotator-kind CODE
px span annotate <span-id> --name reviewer --explanation "Read the file before editing it"
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `<span-id>` | OpenTelemetry 스팬 ID | — |
| `--name <name>` | 주석 이름(측정하는 대상) | 필수 |
| `--label <label>` | 범주형 결과(예: `pass`, `fail`) | — |
| `--score <number>` | 숫자 점수 | — |
| `--explanation <text>` | 자유 텍스트로 된 근거 | — |
| `--annotator-kind <kind>` | `HUMAN`, `LLM` 또는 `CODE` | `HUMAN` |
| `--identifier <id>` | 주석 식별자. 같은 값으로 반복 호출하면 같은 자리에 업서트합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

`--label`, `--score`, `--explanation` 중 하나 이상이 필요합니다.

### `px span add-note <span-id>`

노트는 예약된 주석 유형입니다. 다른 주석과 달리 노트는 형식이 자유로우며 같은 스팬에 여러 노트를 첨부할 수 있습니다. `--identifier`를 전달하면 추가하는 대신 특정 노트를 업서트합니다.

```bash
px span add-note <span-id> --text "pytest hung; the agent retried with a 10 s timeout"
px span add-note <span-id> --text "Reviewed by on-call" --format json
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `<span-id>` | OpenTelemetry 스팬 ID | — |
| `--text <text>` | 스팬에 첨부할 노트 텍스트 | **필수** |
| `--identifier <id>` | 노트 식별자. 같은 값으로 반복 호출하면 같은 자리에 업서트합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px span-annotations delete`

설정된 프로젝트의 스팬 주석을 대량 삭제합니다. `px trace-annotations delete`와 승인 조건이 같습니다. `--all`, 또는 `--start-time`과 `--end-time` 둘 다가 필요하며 `--name`/`--identifier`/`--annotator-kind`는 범위를 좁히는 필터입니다. 활성화하려면 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`를 설정하세요.

```bash
px span-annotations delete --identifier "$PHOENIX_CODING_IDENTIFIER" --all -y
```

`px trace-annotations delete`와 같은 옵션을 받습니다.

### `px session list`

프로젝트의 세션(멀티턴 대화)을 나열합니다.

```bash
px session list                                              # List recent sessions
px session list --limit 20                                   # More sessions
px session list --order asc                                  # Oldest first
px session list --include-annotations --include-notes        # With annotations and notes
px session list --format raw --no-progress | jq              # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `-n, --limit <number>` | 반환할 최대 세션 수 | 10 |
| `--order <order>` | 정렬 순서: `asc` 또는 `desc` | `desc` |
| `--include-annotations` | 노트를 제외한 세션 주석을 포함합니다 | — |
| `--include-notes` | 세션 노트가 있으면 포함합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--project <name>` | 프로젝트 이름 또는 ID | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px session get <session-id>`

세션의 모든 트레이스(턴)를 포함해 세션의 대화 흐름을 봅니다.

```bash
px session get <session-id>                              # By session_id
px session get <session-global-id>                       # By GlobalID
px session get <session-id> --include-annotations        # With annotations
px session get <session-id> --include-notes              # With notes
px session get <session-id> --file session.json          # Save to file
px session get <session-id> --format raw | jq            # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--include-annotations` | 노트를 제외한 세션 주석을 포함합니다 | 꺼짐 |
| `--include-notes` | 세션 노트가 있으면 포함합니다 | 꺼짐 |
| `--file <path>` | stdout 대신 파일에 저장합니다 | stdout |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--project <name>` | 프로젝트 이름 또는 ID | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px session annotate <session-id>`

세션에 주석을 추가하거나 업데이트합니다. GlobalID나 사용자가 제공한 `session_id`로 세션을 지정하세요.

```bash
px session annotate <session-id> --name tests-pass --label pass
px session annotate <session-id> --name tests-pass --score 1 --format raw --no-progress
px session annotate <session-id> --name wasted-tool-calls --label no --annotator-kind LLM
px session annotate <session-id> --name tests-pass --explanation "Passed after the user rejected the mutex version"
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--name <name>` | 주석 이름(측정하는 대상) | 필수 |
| `--label <label>` | 범주형 결과(예: `pass`, `fail`) | — |
| `--score <number>` | 숫자 점수 | — |
| `--explanation <text>` | 자유 텍스트로 된 근거 | — |
| `--annotator-kind <kind>` | `HUMAN`, `LLM` 또는 `CODE` | `HUMAN` |
| `--identifier <id>` | 주석 식별자. 같은 값으로 반복 호출하면 같은 자리에 업서트합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

`--label`, `--score`, `--explanation` 중 하나 이상이 필요합니다.

### `px session add-note <session-id>`

세션에 자유 텍스트 노트를 추가합니다. GlobalID나 사용자가 제공한 `session_id`로 세션을 지정하세요. 세션에는 여러 노트가 있을 수 있으며, `--identifier`를 전달하면 추가하는 대신 특정 노트를 업서트합니다. Phoenix 서버 `>= 14.17.0`이 필요합니다.

```bash
px session add-note <session-id> --text "User had to correct the batching design"
px session add-note <session-id> --text "Reviewed in agent triage" --format raw --no-progress
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--text <text>` | 추가할 노트 텍스트 | 필수 |
| `--identifier <id>` | 노트 식별자. 같은 값으로 반복 호출하면 같은 자리에 업서트합니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px session-annotations delete`

설정된 프로젝트의 세션 주석을 대량 삭제합니다. 트레이스와 스팬의 해당 명령과 승인 조건이 같습니다. `--all`, 또는 `--start-time`과 `--end-time` 둘 다가 필요합니다. 활성화하려면 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`를 설정하세요.

```bash
px session-annotations delete --identifier "$PHOENIX_CODING_IDENTIFIER" --all -y
```

`px trace-annotations delete`와 같은 옵션을 받습니다.

### `px dataset list`

사용할 수 있는 모든 데이터셋을 나열합니다.

```bash
px dataset list
px dataset list --format json                    # JSON output
px dataset list --format raw --no-progress | jq  # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |
| `--limit <number>` | 최대 데이터셋 수 | — |

### `px dataset get <dataset-identifier>`

데이터셋에서 예제를 가져옵니다.

```bash
px dataset get docs-assistant-qa                        # Fetch all examples
px dataset get docs-assistant-qa --split train          # Filter by split
px dataset get docs-assistant-qa --split train --split test  # Multiple splits
px dataset get docs-assistant-qa --version <version-id> # Specific version
px dataset get docs-assistant-qa --file dataset.json    # Save to file
px dataset get docs-assistant-qa --format raw | jq '.examples[].input'
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--split <name>` | 스플릿으로 필터링합니다(반복해서 사용 가능) | — |
| `--version <id>` | 특정 데이터셋 버전에서 가져옵니다 | 최신 |
| `--file <path>` | stdout 대신 파일에 저장합니다 | stdout |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px dataset upload <file>`

CSV, JSONL, JSON, Arrow 파일로 데이터셋을 만듭니다. `--append`를 사용하면 `--name`으로 지정한 데이터셋에 예제를 추가하고, 필요하면 데이터셋을 만듭니다. 데이터셋에 이미 있는 예제와 동일한 행은 건너뛰므로, 변경되지 않은 파일을 추가하면 아무것도 만들어지지 않고 출력에 그 사실이 표시됩니다. 행이 없는 파일은 빈 데이터셋을 만드는 대신 거부됩니다. `.json` 파일에는 행 객체의 배열이 있어야 합니다. `.arrow` 파일은 Arrow IPC 스트림 형식이어야 합니다. 명령은 데이터셋 ID, 버전 ID, 그리고 생성, 업데이트, 삭제된 예제의 수를 출력합니다. 진행 상황 출력에는 업로드 전에 행 수와 파일 크기가, 업로드 후에 경과 시간이 표시됩니다.

```bash
px dataset upload examples.csv --name docs-assistant-qa --input-keys question --input-keys context --output-keys answer
px dataset upload more.jsonl --name docs-assistant-qa --input-keys question --input-keys context --output-keys answer --append
px dataset upload rows.txt --name docs-assistant-qa --input-keys question --file-format jsonl
px dataset upload examples.csv --name docs-assistant-qa --input-keys question --format raw --no-progress | jq .dataset_id
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--name <name>` | 데이터셋 이름(필수) | — |
| `--input-keys <column>` | 입력 열(필수. 열마다 반복) | — |
| `--output-keys <column>` | 출력 열(열마다 반복) | — |
| `--metadata-keys <column>` | 메타데이터 열(열마다 반복) | — |
| `--split-key <column>` | 값이 스플릿 이름이거나 스플릿 이름의 JSON 목록인 열 | — |
| `--file-format <format>` | `csv`, `jsonl`, `json` 또는 `arrow` | 확장자에서 결정 |
| `--append` | `--name`으로 지정한 데이터셋에 추가하고, 필요하면 데이터셋을 만듭니다. 데이터셋에 이미 있는 행은 건너뜁니다 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px dataset-labels list|add|remove|replace --dataset <name-or-id>`

데이터셋에 대한 기존 레이블의 할당을 관리합니다. 이 명령에는 Phoenix 서버 17.16.0 이상이 필요합니다.
데이터셋 식별자는 이름이나 GlobalID일 수 있습니다. 레이블 식별자는 GlobalID여야 합니다.

`GET /v1/dataset_labels`로 레이블 GlobalID를 찾거나, 인증된 다음 CLI 쿼리를 실행하세요.

```bash
px api graphql '{ datasetLabels(first: 50) { edges { node { id name } } pageInfo { hasNextPage endCursor } } }'
```

반환된 `node.id` 값을 `--label`에 사용하세요. `hasNextPage`가 true이면 `after: "<endCursor>"`로 쿼리를 반복하세요.

```bash
px dataset-labels list --dataset docs-assistant-qa
px dataset-labels add --dataset docs-assistant-qa --label <label-id>
px dataset-labels remove --dataset docs-assistant-qa --label <label-id>
px dataset-labels replace --dataset docs-assistant-qa --label <label-id> --label <other-label-id>
px dataset-labels replace --dataset docs-assistant-qa --clear
px dataset-labels list --dataset docs-assistant-qa --format raw --no-progress | jq '.[].name'
```

추가와 제거는 멱등적입니다. 할당을 제거해도 전역 레이블과 데이터셋은 유지됩니다.
교체는 전체 할당 집합을 설정합니다. 반복된 `--label` 플래그나 `--clear`를 사용하세요. 둘을 함께 사용할 수는 없습니다.

모든 명령은 `--format pretty|json|raw`, `--endpoint`, `--api-key`, `--no-progress`를 받습니다.
JSON/raw 출력은 나열/교체에서는 레이블 배열을, 추가에서는 레이블 객체 하나를 반환합니다.
제거는 API 응답에 본문이 없으므로 `dataset_identifier`와 `label_id`가 있는 확인 응답을 반환합니다.
pretty 모드에서 나열/추가/교체는 레이블 테이블을 표시하고, 제거는 확인 메시지를 표시합니다.
HTTP 오류에는 잘못된 데이터셋이나 레이블을 식별할 수 있도록, 가능한 경우 서버의 JSON 또는 일반 텍스트 세부 정보가 포함됩니다.

### `px experiment list --dataset <name-or-id>`

데이터셋의 실험을 나열하고, 선택에 따라 전체 데이터를 파일로 내보냅니다.

```bash
px experiment list --dataset docs-assistant-qa                 # List experiments
px experiment list --dataset docs-assistant-qa --format json   # JSON output
px experiment list --dataset docs-assistant-qa ./experiments   # Export to directory
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--dataset <name-or-id>` | 데이터셋 이름 또는 ID(필수) | — |
| `[directory]` | 실험 JSON 파일을 디렉터리로 내보냅니다 | stdout |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |
| `--limit <number>` | 최대 실험 수 | — |

### `px experiment get <experiment-id>`

입력, 출력, 평가, 트레이스 ID를 포함한 모든 실행 데이터와 함께 단일 실험을 가져옵니다.

```bash
px experiment get <experiment-id>
px experiment get <experiment-id> --file exp.json   # Save to file
px experiment get <experiment-id> --format json     # JSON output
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--file <path>` | stdout 대신 파일에 저장합니다 | stdout |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px experiment export <experiment-id>`

실험의 실행을 JSON이나 CSV로 stdout 또는 파일에 내보냅니다.

```bash
px experiment export <experiment-id>                       # JSON to stdout
px experiment export <experiment-id> --format csv          # CSV to stdout
px experiment export <experiment-id> --format csv --output exp.csv   # Write to file
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--format <format>` | `csv` 또는 `json` | `json` |
| `--output <path>` | stdout 대신 파일에 씁니다. `-`는 stdout에 씁니다 | stdout |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px prompt list`

사용할 수 있는 모든 프롬프트를 나열합니다.

```bash
px prompt list
px prompt list --format json                    # JSON output
px prompt list --format raw --no-progress | jq  # Pipe to jq
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--no-progress` | 진행 표시를 끕니다 | — |
| `--limit <number>` | 최대 프롬프트 수 | — |

### `px prompt create`

JSON 파일, 메시지 플래그, 또는 둘 다로 프롬프트 버전을 만듭니다. 프롬프트 이름이 이미 있으면 CLI는 이 버전을 새 최신 버전으로 추가합니다. 대신 기존 최신 버전을 출력하려면 `--if-not-exists`를 전달하세요. 명령은 만들어진 프롬프트 버전이나 기존 프롬프트 버전을 출력합니다.

```bash
px prompt create --name docs-assistant --template 'Documentation excerpts: {{context}} Question: {{question}}'
px prompt create --name docs-assistant --system 'Answer only from the documentation excerpts.' --template 'Documentation excerpts: {{context}} Question: {{question}}' --param temperature=0.2
px prompt create --name docs-assistant --model-provider ANTHROPIC --model-name claude-sonnet-5-5 --message 'user={{question}}' --param max_tokens=1024
px prompt get docs-assistant --format json --no-progress > docs-assistant.json   # Edit the file, then save it as a new version
px prompt create --name docs-assistant --file docs-assistant.json
cat docs-assistant.json | px prompt create --name docs-assistant --file - --if-not-exists --format raw --no-progress | jq -r '.id'
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--name <name>` | 프롬프트 이름(필수) | — |
| `--if-not-exists` | 프롬프트가 있으면 버전을 추가하는 대신 최신 버전을 출력합니다 | — |
| `--file <path>` | `px prompt get --format json`의 출력 같은 프롬프트 버전 JSON, 또는 stdin을 뜻하는 `-` | — |
| `--system <text>` | 시스템 메시지. 맨 앞에 배치됩니다 | — |
| `--messages-file <path>` | 메시지의 JSON 배열, 또는 stdin을 뜻하는 `-` | — |
| `--message <role=text>` | `user={{question}}` 같은 메시지 하나. 이 플래그는 여러 번 사용할 수 있습니다 | — |
| `--template <text>` | 사용자 메시지. 맨 뒤에 배치됩니다 | — |
| `--template-file <path>` | 사용자 메시지를 파일에서 읽거나, `-`로 stdin에서 읽습니다 | — |
| `--model-provider <provider>` | `OPENAI`, `ANTHROPIC`, `GOOGLE` 같은 모델 제공자 | 파일의 제공자, 그다음 `OPENAI` |
| `--model-name <name>` | 모델 이름. 적용되는 기본값이 없으면 필수입니다 | 제공자가 바뀌지 않았으면 파일의 모델, 그다음 `OPENAI`의 경우 `gpt-5.6-luna` |
| `--invocation-parameters <json>` | JSON 객체로 된 호출 매개변수 | — |
| `--param <key=value>` | `temperature=0` 같은 호출 매개변수 하나. `invocation_parameters.<provider>` 안의 필드를 설정합니다. CLI는 값을 JSON으로 파싱합니다. 값이 유효한 JSON이 아니면 CLI는 텍스트를 문자열로 사용합니다. 이 플래그는 여러 번 사용할 수 있습니다 | — |
| `--tools-file <path>` | 도구 JSON: 도구 객체, `[{"type": "function", "function": {"name": "search", "parameters": {...}}}]` 같은 함수 도구의 배열, 또는 stdin을 뜻하는 `-` | — |
| `--response-format-file <path>` | 응답 형식 JSON, 또는 stdin을 뜻하는 `-` | — |
| `--template-format <format>` | `MUSTACHE`, `F_STRING` 또는 `NONE` | 파일의 형식, 그다음 `MUSTACHE` |
| `--description <text>` | 버전 설명. 새 프롬프트인 경우 서버가 프롬프트에도 사용합니다 | — |
| `--metadata <json>` | JSON 객체로 된 프롬프트 메타데이터. 서버는 새 프롬프트에만 사용합니다 | — |
| `--format <format>` | `pretty`, `json`, `raw` 또는 `text` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

CLI는 메시지를 `--system`, `--messages-file`, 각 `--message`, `--template` 순서로 배치합니다. 메시지 플래그는 `--file`의 메시지를 대체합니다. 다른 플래그는 `--file`의 해당 필드를 대체합니다. 호출 매개변수는 `--file`, `--invocation-parameters`, 각 `--param` 순서로 병합됩니다. `--model-provider`가 매개변수가 다른 제공자로 바뀌면(예: `ANTHROPIC`에서 `OPENAI`로) CLI는 `--file`의 매개변수를 버립니다.

서버는 제공자와 호출 매개변수를 검증합니다. 예를 들어 `ANTHROPIC`에는 `max_tokens`가 필요합니다. `--template`과 `--template-file` 중 최대 하나만 전달하세요. stdin에서 읽을 수 있는 플래그는 하나뿐입니다. 이름에는 소문자, 숫자, `-`, `_`만 사용할 수 있습니다. `docs-assistant`처럼 문자나 숫자로 시작하고 끝나야 합니다.

### `px prompt get <prompt_identifier>`

Phoenix 프롬프트를 표시합니다.
AI 코딩 어시스턴트로 파이프하는 데 최적화된 `text` 형식을 포함해 여러 출력 형식을 지원합니다.

```bash
px prompt get docs-assistant                         # Latest version (pretty)
px prompt get docs-assistant --tag production        # Get by tag
px prompt get docs-assistant --version <version-id>  # Specific version
px prompt get docs-assistant --format json           # JSON output
px prompt get docs-assistant --format text           # Plain text for piping
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--tag <name>` | 태그 이름으로 프롬프트 버전을 가져옵니다 | — |
| `--version <id>` | ID로 특정 프롬프트 버전을 가져옵니다 | 최신 |
| `--format <format>` | `pretty`, `json`, `raw` 또는 `text` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

`text` 형식은 XML 방식의 역할 태그와 함께 프롬프트 내용을 출력하므로 AI 어시스턴트로 파이프하기에 이상적입니다.

```xml
<system>You are the documentation assistant for our developer platform. Answer only from the documentation excerpts...</system>
<user>Documentation excerpts:
{{context}}

Question: {{question}}</user>
```

### `px evaluator`

평가자를 관리합니다. 평가자는 [프로젝트 평가자](../../evaluation/project-evaluators/overview.md)나 [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)가 실행하는 프롬프트나 코드를 담습니다. 평가자를 변경하면 그 평가자를 사용하는 모든 프로젝트 평가자와 데이터셋 평가자에 적용됩니다.

`px evaluator`, `px project evaluator`, `px dataset evaluator` 명령에는 Phoenix 서버 23.0.0 이상이 필요합니다. 이 명령과 `px decision`은 `--endpoint`, `--api-key`, `--format pretty|json|raw`, `--no-progress`를 받습니다. 삭제 명령은 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`가 설정된 경우에만 실행되며, `--yes`를 전달하지 않으면 확인을 요청합니다.

| 명령 | 설명 |
|---|---|
| `px evaluator list` | 평가자를 최신순으로 나열합니다. `--type llm\|code\|builtin`, `--name`(정확한 이름), `--limit`으로 필터링합니다. |
| `px evaluator get <evaluator-id>` | 평가자 하나를 표시합니다. |
| `px evaluator create` | LLM 또는 코드 평가자를 만듭니다. |
| `px evaluator update <evaluator-id>` | 평가자를 변경합니다. 평가자와 일치해야 하는 `--type`을 전달하세요. 전달한 플래그만 변경됩니다. |
| `px evaluator delete <evaluator-id>` | 어떤 프로젝트 평가자나 데이터셋 평가자도 사용하지 않는 LLM 또는 코드 평가자를 삭제합니다. LLM 평가자의 프롬프트는 유지됩니다. |
| `px evaluator version list <evaluator-id>` | 코드 평가자의 버전을 최신순으로 나열합니다. 첫 번째가 현재 버전입니다. |
| `px evaluator version create <evaluator-id>` | 코드의 버전을 추가합니다. 코드가 현재 버전과 같으면 명령은 `was_created: false`와 함께 현재 버전을 반환합니다. |
| `px sandbox-config list` | 코드 평가자가 실행되는 샌드박스를 나열합니다. `--language PYTHON\|TYPESCRIPT`로 필터링합니다. `is_usable: true`인 샌드박스의 `id`를 사용하세요. |

```bash
px evaluator list --name cites-policy --format raw --no-progress | jq -r '.[0].id'
px evaluator create --type code --name response-length --file evaluator.py --language PYTHON \
  --sandbox-config-id <sandbox-config-id> \
  --input-mapping '{"literal_mapping":{},"path_mapping":{"output":"output"}}' \
  --output-configs '[{"type":"CONTINUOUS","name":"score","optimization_direction":"MAXIMIZE"}]'
px evaluator version create <evaluator-id> --file evaluator.py \
  --expected-current-version <current-version-id>
```

| 옵션 | 설명 |
|---|---|
| `--type <llm\|code>` | `create`와 `update`에 필수입니다. |
| `--name <name>` | 평가자 사이에서 고유합니다. `create`에 필수입니다. |
| `--prompt-version-id <id>` | LLM 평가자. 실행할 프롬프트 버전. `create`에 필수입니다. |
| `--file <path>` 또는 `--source-code <text>` | 코드 평가자. 코드. `create`와 `version create`에 필수입니다. |
| `--language <language>` | 코드 평가자. `PYTHON` 또는 `TYPESCRIPT`. `create`에 필수입니다. |
| `--sandbox-config-id <id>` | 코드 평가자. 샌드박스. `create`에 필수입니다. `update --clear-sandbox-config`로 제거합니다. |
| `--input-mapping <json>` | 코드 평가자. `{"literal_mapping": {...}, "path_mapping": {...}}`. `create`에 필수입니다. |
| `--output-configs <json>` | 출력이 하나 이상 있는 JSON 배열. `create`에 필수입니다. LLM 평가자는 `CATEGORICAL` 출력만 받습니다. |
| `--description <text>` | 설명. `update --clear-description`으로 제거합니다. |
| `--if-not-exists` | `create` 전용. 이름이 사용 중이면 실패하는 대신 그 평가자를 출력합니다. |
| `--expected-current-version <id>` | `version create` 전용. 이 버전 이후에 다른 버전이 추가되었으면 거부합니다. |

`version create`는 `--description`, `--sandbox-config-id`, `--input-mapping`, `--output-configs`도 받아 새 코드와 함께 적용합니다.

`px evaluator create`는 결정 평가자를 만들지 않습니다. Phoenix UI에서 만드세요.

실패한 서버 요청은 코드 `1`로 종료됩니다. `--format raw`나 `json`에서는 stderr의 오류가 JSON입니다. 여기에는 `status`, `problem_code`(예: `already_exists`), `problem_reason`(예: `still_bound`), 그리고 이름이 사용 중인 경우 `existing_id`가 있습니다.

### `px project evaluator`

프로젝트의 [프로젝트 평가자](../../evaluation/project-evaluators/overview.md)를 관리합니다. `<project>`는 프로젝트 이름 또는 ID입니다.

| 명령 | 설명 |
|---|---|
| `px project evaluator list <project>` | 프로젝트의 프로젝트 평가자를 나열합니다. `--limit`으로 개수를 제한합니다. |
| `px project evaluator get <project-evaluator-id>` | 프로젝트 평가자 하나를 표시합니다. |
| `px project evaluator create <project>` | 프로젝트에 평가자를 추가합니다. |
| `px project evaluator update <project-evaluator-id>` | 프로젝트 평가자를 변경합니다. 전달한 플래그만 변경됩니다. |
| `px project evaluator delete <project-evaluator-id>...` | 프로젝트 평가자와 그 트레이스를 삭제합니다. 평가자, 평가자의 프롬프트, 주석은 유지됩니다. ID가 둘 이상이면 `--project`를 전달하세요. 모두 삭제되거나 하나도 삭제되지 않습니다. |

LLM 프로젝트 평가자를 추가하는 방법은 다음과 같습니다.

1. `px prompt create`로 프롬프트를 만듭니다. `--tools-file`로 각 출력에 대한 도구를 전달하세요. 도구는 출력의 이름을 가진 함수이며, 레이블을 나열하는 `label` 매개변수가 있습니다. 모델은 도구를 호출해 답합니다. `px prompt create`로는 사용자 지정 AI 제공자를 선택할 수 없습니다. 사용자 지정 제공자를 사용하려면 UI나 클라이언트로 프롬프트를 만드세요.
2. `px evaluator create --type llm`으로 평가자를 만듭니다.
3. `px project evaluator create`로 프로젝트에 평가자를 추가합니다.

```bash
cat > tools.json <<'EOF'
{
  "type": "tools",
  "tools": [{
    "type": "function",
    "function": {
      "name": "cites-policy",
      "parameters": {
        "type": "object",
        "properties": {
          "label": {"type": "string", "enum": ["yes", "no"]},
          "explanation": {"type": "string"}
        },
        "required": ["label"]
      }
    }
  }],
  "tool_choice": {"type": "one_or_more"}
}
EOF

PROMPT_VERSION_ID=$(px prompt create --name cites-policy-judge --model-name gpt-4o-mini \
  --template 'Does this support reply cite the policy it relies on? Reply: {{output}}' --tools-file tools.json \
  --format raw --no-progress | jq -r '.id')

EVALUATOR_ID=$(px evaluator create --type llm --name cites-policy \
  --prompt-version-id "$PROMPT_VERSION_ID" \
  --output-configs '[{"type":"CATEGORICAL","name":"cites-policy","optimization_direction":"MAXIMIZE","values":[{"label":"yes","score":1},{"label":"no","score":0}]}]' \
  --format raw --no-progress | jq -r '.id')

px project evaluator create support-agent --name cites-policy --evaluator-id "$EVALUATOR_ID" \
  --evaluation-target SPAN --sampling-rate 0.25 --filter-condition "span_kind == 'AGENT'"
```

| 옵션 | 설명 | 기본값 |
|---|---|---|
| `--name <name>` | 소문자, 숫자, `-`, `_`. 문자나 숫자로 시작하고 끝납니다. 프로젝트에서 고유합니다. 주석의 이름이기도 합니다. `create`에 필수입니다. | |
| `--evaluator-id <id>` | LLM, 코드 또는 결정 평가자. `create`에 필수입니다. | |
| `--evaluation-target <target>` | `SPAN`, `TRACE` 또는 `SESSION`. `create`에 필수입니다. 나중에 변경할 수 없습니다. | |
| `--sampling-rate <number>` | 0~1. `create`에 필수입니다. | |
| `--filter-condition <expr>` | 대상에 대한 [필터 표현식](../../tracing/how-to-tracing/filter-expressions.md). | 비어 있음(모든 데이터 선택) |
| `--evaluation-delay-seconds <n>` | `TRACE`와 `SESSION` 전용. 10 이상. | 300 |
| `--input-mapping <json>` | 평가자의 각 입력에 대한 경로 또는 고정 값. | 평가자의 매핑 |
| `--enabled`, `--disabled` | 프로젝트 평가자를 켜거나 끕니다. 끄면 대기열에 있는 평가가 제거됩니다. | 켜짐 |
| `--tracing`, `--no-tracing` | 각 평가의 트레이스를 저장하거나 주석만 저장합니다. 트레이스가 없으면 Phoenix는 비용이나 평가 시간을 측정하지 않습니다. | 켜짐 |
| `--inherit-input-mapping` | `update` 전용. 매핑을 제거해 평가자의 매핑이 적용되게 합니다. | |
| `--default-evaluation-delay` | `update` 전용. 기본 지연을 복원합니다. | |

- UI에서 새 스팬 평가자는 `parent_id is None` 필터로 시작합니다. CLI는 필터를 설정하지 않습니다. `--filter-condition`이 없으면 스팬 평가자는 모든 스팬을 평가합니다.
- LLM 평가자에는 자체 매핑이 없습니다. `{{output}}`이나 `{{metadata.turns}}`처럼 `input`, `output`, `metadata` 아래의 프롬프트 변수는 그 경로를 읽습니다.
- UI에서 각 설정의 이름은 [설정](../../evaluation/project-evaluators/reference.md#settings)을 참고하세요.

LLM 프로젝트 평가자와 그것이 사용하는 객체를 삭제하려면 다음 순서로 삭제하세요. Phoenix는 프로젝트 평가자가 사용하는 평가자와, 평가자가 사용하는 프롬프트의 삭제를 거부합니다.

```bash
export PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true
px project evaluator delete <project-evaluator-id> --yes
px evaluator delete <evaluator-id> --yes
px prompt delete cites-policy-judge --yes
```

#### 상태

`px project evaluator`는 프로젝트 평가자의 상태나 대기열을 표시하지 않습니다. `px project evaluator list`의 ID를 사용해 `px api graphql`로 읽으세요.

```bash
$ px api graphql '{ node(id: "<project-evaluator-id>") { ... on ProjectEvaluator {
    name runSummary { status evaluatedCount failedCount queuedCount lastError } } } }' | \
    jq '.data.node'
{
  "name": "cites-policy",
  "runSummary": {
    "status": "ERROR",
    "evaluatedCount": 0,
    "failedCount": 1,
    "queuedCount": 0,
    "lastError": "The server has no OpenAI API key. Ask an admin to add one, or choose another model."
  }
}
```

| `status` | **Evaluators** 탭의 상태 |
|---|---|
| `HEALTHY` | **Healthy** |
| `STARTING` | **Queued** |
| `NEVER_RUN` | **Waiting for spans**, **traces** 또는 **sessions**. `runSummary.allArrivalsDeclined`가 `true`이면 **No matching spans**, **traces** 또는 **sessions**. |
| `DEGRADED` | **Degraded** |
| `ERROR` | **Error**. 샌드박스가 꺼져 있거나 삭제된 코드 평가자의 경우 **Blocked**. |
| `DISABLED` | **Disabled** |

각 상태의 의미는 [평가자 상태](../../evaluation/project-evaluators/monitor.md#evaluator-status)를 참고하세요.

### `px dataset evaluator`

데이터셋의 [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)를 관리합니다. 데이터셋 평가자는 플레이그라운드에서 데이터셋에 대해 실행하는 실험에서 실행됩니다. `<dataset>`은 데이터셋 이름 또는 ID입니다.

| 명령 | 설명 |
|---|---|
| `px dataset evaluator list <dataset>` | 데이터셋의 데이터셋 평가자를 나열합니다. `--limit`으로 개수를 제한합니다. |
| `px dataset evaluator get <dataset-evaluator-id>` | 데이터셋 평가자 하나를 표시합니다. |
| `px dataset evaluator create <dataset>` | 데이터셋에 평가자를 추가합니다. `--name`, `--evaluator-id`, `--input-mapping`이 필요합니다. 평가자는 LLM, 코드, 내장, 결정 평가자일 수 있습니다. |
| `px dataset evaluator update <dataset-evaluator-id>` | 데이터셋 평가자를 변경합니다. 전달한 플래그만 변경됩니다. |
| `px dataset evaluator delete <dataset-evaluator-id>...` | 데이터셋 평가자와 그 트레이스를 삭제합니다. 평가자와 평가자의 프롬프트는 유지됩니다. ID가 둘 이상이면 `--dataset`을 전달하세요. 모두 삭제되거나 하나도 삭제되지 않습니다. |

```bash
px dataset evaluator create support-agent-regression --name response-length --evaluator-id <evaluator-id> \
  --input-mapping '{"literal_mapping":{},"path_mapping":{"output":"output"}}'
```

`--description`과 `--output-configs`는 이 데이터셋에 대해 평가자의 값을 재정의합니다. `update --inherit-description`과 `update --inherit-output-configs`는 재정의를 제거합니다.

### `px decision`

저장된 [결정](../../prompt-engineering/how-to-prompts/create-a-decision.md)을 읽고 삭제합니다. 결정 평가자는 결정을 실행합니다. 결정은 Phoenix UI에서 만드세요.

| 명령 | 설명 |
|---|---|
| `px decision list` | 결정을 최신순으로 나열합니다. `--name`(포함, 대소문자 무관), `--label`(이름 또는 ID, 반복 가능), `--limit`으로 필터링합니다. |
| `px decision get <decision>` | 결정의 최신 버전, `--tag <tag>`가 가리키는 버전, 또는 `--version <version-id>`를 표시합니다. |
| `px decision delete <decision>` | 결정을 버전, 태그, 레이블과 함께 삭제합니다. 평가자가 실행하는 결정은 `409`로 거부됩니다. 먼저 평가자를 삭제하세요. |

`<decision>`은 결정 이름 또는 ID입니다.

### `px annotation-config list`

Phoenix 인스턴스에 정의된 주석 설정을 나열합니다.

```bash
px annotation-config list                                            # Table view
px annotation-config list --limit 10                                 # At most 10 configs
px annotation-config list --format raw --no-progress | jq -r '.[].name'  # Names as JSON
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |
| `--limit <number>` | 최대 설정 수 | — |

### `px annotation-config get <config-identifier>`

이름이나 ID로 단일 주석 설정을 가져옵니다.

```bash
px annotation-config get response-quality                                    # Look up by name
px annotation-config get response-quality --format raw --no-progress | jq -r '.id'  # Resolve name to ID
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px annotation-config create`

`POST /v1/annotation_configs`를 통해 새 주석 설정을 만듭니다. 설정에는 세 가지 유형이 있습니다. `CATEGORICAL`(고정된 레이블 집합이며 각 레이블에 선택적 숫자 점수가 있음), `CONTINUOUS`(숫자 범위), `FREEFORM`(자유 텍스트)입니다.

```bash
# Categorical config with scored labels
px annotation-config create --type CATEGORICAL --name response-quality \
  --value good=1 --value bad=0 --optimization-direction MAXIMIZE

# Continuous config bounded between 0 and 1
px annotation-config create --type CONTINUOUS --name confidence --lower-bound 0 --upper-bound 1

# Free-text config
px annotation-config create --type FREEFORM --name reviewer-notes --description 'Free-form reviewer feedback'

# Categorical labels as a JSON payload (bulk/agent alternative to --value)
px annotation-config create --type CATEGORICAL --name response-quality \
  --values '[{"label":"good","score":1},{"label":"bad","score":0}]'
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--type <type>` | `CATEGORICAL`, `CONTINUOUS` 또는 `FREEFORM`(필수) | — |
| `--name <name>` | 주석 설정 이름(필수) | — |
| `--description <description>` | 설명 | — |
| `--optimization-direction <dir>` | `MINIMIZE`, `MAXIMIZE` 또는 `NONE` | `NONE` |
| `--value <label[=score]>` | 범주형 레이블(반복 가능. CATEGORICAL 설정) | — |
| `--values <json>` | JSON으로 된 범주형 값(CATEGORICAL 설정) | — |
| `--lower-bound <number>` | 하한(CONTINUOUS/FREEFORM 설정) | — |
| `--upper-bound <number>` | 상한(CONTINUOUS/FREEFORM 설정) | — |
| `--threshold <number>` | 임계값(FREEFORM 설정) | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

`--value`와 `--values`는 함께 사용할 수 없습니다. `--type`과 `--optimization-direction`은 대소문자를 구분하지 않습니다. 선택한 유형에 적용되지 않는 플래그를 포함해 잘못된 입력은 `INVALID_ARGUMENT`로 종료됩니다.

### `px annotation-config update <config-identifier>`

이름이나 ID로 주석 설정을 업데이트합니다. 전달한 필드만 변경됩니다. 명령은 기존 설정을 가져와 플래그를 병합하고, `PUT /v1/annotation_configs/{id}`를 통해 결과를 다시 씁니다. 설정의 `type`은 변경할 수 없습니다. 변경하려면 설정을 삭제하고 다시 만드세요.

```bash
# Change only the description
px annotation-config update response-quality --description 'Pass/fail rating from human review'

# Rename and set optimization direction
px annotation-config update response-quality --name answer-quality --optimization-direction MAXIMIZE

# Replace the label set of a categorical config
px annotation-config update response-quality --value good=1 --value acceptable=0.5 --value bad=0
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--name <name>` | 새 이름 | — |
| `--description <description>` | 새 설명 | — |
| `--optimization-direction <dir>` | `MINIMIZE`, `MAXIMIZE` 또는 `NONE` | — |
| `--value <label[=score]>` | 범주형 레이블(반복 가능. CATEGORICAL 설정) | — |
| `--values <json>` | JSON으로 된 범주형 값(CATEGORICAL 설정) | — |
| `--lower-bound <number>` | 하한(CONTINUOUS/FREEFORM 설정) | — |
| `--upper-bound <number>` | 상한(CONTINUOUS/FREEFORM 설정) | — |
| `--threshold <number>` | 임계값(FREEFORM 설정) | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

필드 플래그가 하나 이상 필요합니다. 설정의 유형에 적용되지 않는 플래그를 포함해 잘못된 입력은 `INVALID_ARGUMENT`로 종료됩니다.

### `px annotation-config delete <config-id>`

ID로 주석 설정을 삭제합니다. 모든 삭제 명령과 마찬가지로 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`가 설정되지 않으면 비활성화되며, `--yes`를 전달하지 않으면 확인을 요청합니다.

```bash
px annotation-config delete <config-id>          # Interactive confirmation
px annotation-config delete <config-id> --yes    # Skip the prompt (scripts/agents)
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `-y, --yes` | 확인 프롬프트를 건너뜁니다 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--no-progress` | 진행 표시를 끕니다 | — |

### `px auth login`

브라우저 기반 OAuth 흐름으로 로그인하고 선택한 프로필에 토큰을 저장합니다. 로그인 URL은 항상 stderr에 출력되므로 SSH 사용자와 헤드리스 사용자는 수동으로 열 수 있습니다. OAuth CLI 세션은 로그인한 사용자의 권한으로 동작하며, CLI는 REST, GraphQL, PXI 요청에 대해 만료되는 액세스 토큰을 자동으로 갱신합니다.

```bash
px auth login                          # browser-based OAuth login into the active profile
px auth login --no-browser             # print the URL instead of opening a browser
px auth login --profile staging        # log in to a named profile
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수/프로필 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--profile <name>` | OAuth 토큰을 저장할 프로필 | 활성 프로필 |
| `--no-browser` | 브라우저를 열지 않고 로그인 URL을 출력합니다 | — |
| `--no-input` | 붙여 넣은 리디렉션 URL을 묻지 않습니다 | — |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |

명령은 브라우저를 열기 전에 서버의 OAuth 인가 서버를 사전 점검하므로, 서버에 연결할 수 없거나 서버가 OAuth 인가 서버를 실행하지 않으면 깔끔하게 실패합니다. 대상 프로필에 API 키도 있으면, 키를 제거할 때까지 키가 OAuth 세션보다 우선합니다.

### `px auth logout`

선택한 프로필에서 OAuth 토큰을 지웁니다. 로그아웃은 서버에서 리프레시 토큰을 폐기하려고 최선을 다하며(토큰을 발급한 엔드포인트를 대상으로), 설정된 API 키는 건드리지 않습니다.

```bash
px auth logout                         # clear the stored session
px auth logout --profile staging       # clear a named profile's session
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--profile <name>` | OAuth 토큰을 지울 프로필 | 활성 프로필 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |

### `px auth status`

현재 Phoenix 인증 상태를 표시합니다. 설정된 엔드포인트, 자격 증명 출처, 신원, 그리고 해당하는 경우 OAuth 접근 수준/만료 시각을 포함합니다.

```bash
px auth status                         # show the current session/identity
px auth status --profile staging       # inspect a named profile
```

| 옵션 | 설명 | 기본값 |
|--------|-------------|---------|
| `--endpoint <url>` | Phoenix API 엔드포인트 | 환경 변수 |
| `--api-key <key>` | Phoenix API 키 | 환경 변수 |
| `--profile <name>` | 사용할 프로필 | 활성 프로필 |
| `--format <format>` | `pretty`, `json` 또는 `raw` | `pretty` |

### `px api graphql <query>`

Phoenix API에 인증된 GraphQL 쿼리를 보냅니다. 출력은 `{"data": {...}}` JSON입니다. 값을 추출하려면 `jq '.data.<field>'`로 파이프하세요. 쿼리만 허용되며, 뮤테이션과 구독은 서버에 도달하기 전에 거부됩니다.

`projects`, `datasets`, `evaluators` 같은 목록 필드는 결과를 페이지로 반환합니다. 페이지 크기인 `first`가 필요하며 최댓값은 1000입니다. 다음 페이지를 가져오려면 `pageInfo { endCursor }` 값을 `after`로 전달하세요.

```bash
px api graphql '<query>' [--endpoint <url>] [--api-key <key>]
```

| 인수/옵션 | 설명 | 기본값 |
|-----------------|-------------|---------|
| `<query>` | GraphQL 쿼리 문자열 | — |
| `--endpoint <url>` | Phoenix API 엔드포인트 | `$PHOENIX_ENDPOINT` |
| `--api-key <key>` | Phoenix API 키 | `$PHOENIX_API_KEY` |

#### 인트로스펙션으로 스키마 살펴보기

인트로스펙션을 사용하면 터미널을 떠나지 않고 어떤 필드와 타입을 사용할 수 있는지 살펴볼 수 있습니다.

```bash
$ px api graphql '{ __schema { queryType { fields { name } } } }' | \
    jq '.data.__schema.queryType.fields[].name'
"projects"
"datasets"
"prompts"
"evaluators"
"projectCount"
"datasetCount"
"promptCount"
"evaluatorCount"
"serverStatus"
"viewer"
...

$ px api graphql '{ __type(name: "Experiment") { fields { name type { name } } } }' | \
    jq '.data.__type.fields[] | {name, type: .type.name}'
{"name": "id", "type": "ID"}
{"name": "name", "type": "String"}
{"name": "runCount", "type": "Int"}
{"name": "errorRate", "type": "Float"}
{"name": "averageRunLatencyMs", "type": "Float"}
```

#### 프로젝트

```bash
$ px api graphql '{ projects(first: 50) { edges { node { name traceCount tokenCountTotal } } } }'
{
  "data": {
    "projects": {
      "edges": [
        { "node": { "name": "coding-agent", "traceCount": 28, "tokenCountTotal": 122262 } },
        { "node": { "name": "default", "traceCount": 0, "tokenCountTotal": 0 } },
        { "node": { "name": "support-agent", "traceCount": 29, "tokenCountTotal": 66771 } }
      ]
    }
  }
}

$ px api graphql '{ projects(first: 50) { edges { node { name traceCount } } } }' | \
    jq '.data.projects.edges[].node'
{"name": "coding-agent", "traceCount": 28}
{"name": "default", "traceCount": 0}
{"name": "support-agent", "traceCount": 29}
```

사용할 수 있는 필드: `id`, `name`, `traceCount`, `recordCount`, `tokenCountTotal`, `tokenCountPrompt`, `tokenCountCompletion`, `createdAt`, `updatedAt`.

#### 데이터셋

```bash
$ px api graphql '{ datasets(first: 50) { edges { node { name exampleCount experimentCount } } } }' | \
    jq '.data.datasets.edges[].node'
{"name": "docs-assistant-qa", "exampleCount": 24, "experimentCount": 2}
{"name": "support-agent-regression", "exampleCount": 40, "experimentCount": 5}

$ px api graphql '{ datasetCount }' | jq '.data.datasetCount'
2
```

사용할 수 있는 필드: `id`, `name`, `description`, `exampleCount`, `experimentCount`, `evaluatorCount`, `createdAt`, `updatedAt`.

#### 실험

GraphQL 스키마에서 실험은 데이터셋 아래에 중첩되어 있습니다.

```bash
$ px api graphql '{
  datasets(first: 50) {
    edges {
      node {
        name
        experiments(first: 50) {
          edges {
            node { name runCount errorRate averageRunLatencyMs }
          }
        }
      }
    }
  }
}' | jq '.data.datasets.edges[].node | {dataset: .name, experiments: [.experiments.edges[].node]}'

# Find experiments with non-zero error rate
$ px api graphql '{
  datasets(first: 50) { edges { node { name experiments(first: 50) { edges { node { name errorRate runCount } } } } } }
}' | jq '.. | objects | select(.errorRate? > 0)'
```

개별 실행의 출력, 오류, 트레이스 ID를 살펴보려면 다음과 같이 합니다.

```bash
$ px api graphql '{
  datasets(first: 1) {
    edges { node { experiments(first: 1) { edges { node {
      name
      runs(first: 100) { edges { node { traceId output error latencyMs } } }
    } } } } }
  }
}' | jq '.data.datasets.edges[0].node.experiments.edges[0].node.runs.edges[].node'
{"traceId": "dde0b86b...", "output": {"answer": "The Team plan allows 600 requests per minute..."}, "error": null, "latencyMs": 1792.654}
```

사용할 수 있는 실행 필드: `traceId`, `output`, `error`, `latencyMs`, `startTime`, `endTime`.

#### 평가자

```bash
$ px api graphql '{ evaluators(first: 50) { edges { node { name kind description isBuiltin } } } }' | \
    jq '.data.evaluators.edges[].node'
{"name": "cites-policy", "kind": "LLM", "description": null, "isBuiltin": false}
{"name": "response-length", "kind": "CODE", "description": null, "isBuiltin": false}
```

이 쿼리는 내장 평가자를 반환하지 않습니다. 프로젝트 평가자의 상태는 [상태](#status)를 참고하세요.

#### 인스턴스 요약

```bash
$ px api graphql '{ projectCount datasetCount promptCount evaluatorCount }'
{
  "data": {
    "projectCount": 3,
    "datasetCount": 2,
    "promptCount": 2,
    "evaluatorCount": 2
  }
}
```

## 출력 형식

**`pretty`**(기본값): 사람이 읽기 쉬운 트리 보기입니다.

```
┌─ Trace: 0c0e5fcbd17469986606fee40da6d84b
│
│  Input: Wait, groceries are tax-exempt in Texas. Does compute_tax handle that?
│  Output: No. compute_tax accepts category and checkout passes line.product.category (checkout.py:88), but the function never reads it, so groceries in TX are taxed at 6.25%. Fixing it needs a list of exempt ca…
│
│  Spans:
│  └─ ✓ coding_agent (AGENT) - 5166ms
│     ├─ ✓ ChatCompletion (LLM) - 1832ms
│     ├─ ✓ search_code (TOOL) - 191ms
│     └─ ✓ ChatCompletion (LLM) - 3141ms
└─
```

**`json`**: 들여쓰기가 있는 형식화된 JSON입니다.

**`raw`**: `jq`나 다른 도구로 파이프하기 위한 압축된 JSON입니다.

## JSON 구조

```json
{
  "traceId": "0c0e5fcbd17469986606fee40da6d84b",
  "spans": [
    {
      "name": "ChatCompletion",
      "context": {
        "trace_id": "0c0e5fcbd17469986606fee40da6d84b",
        "span_id": "df344c319ef52de8"
      },
      "span_kind": "LLM",
      "parent_id": "50ff9a4f1b54b177",
      "start_time": "2026-12-11T17:00:57.872365+00:00",
      "end_time": "2026-12-11T17:01:01.013556+00:00",
      "status_code": "OK",
      "attributes": {
        "llm.model_name": "gpt-5-codex",
        "llm.token_count.prompt": 605,
        "llm.token_count.completion": 161,
        "llm.output_messages.0.message.content": "No. compute_tax accepts category and checkout passes line.product.category...",
        "session.id": "0c6b3e85-d1f4-47a2-9b3e-58f1a7c2d964"
      }
    }
  ],
  "rootSpan": { ... },
  "startTime": "2026-12-11T17:00:55.847Z",
  "endTime": "2026-12-11T17:01:01.013Z",
  "duration": 5166,
  "status": "OK"
}
```

스팬에는 `llm.model_name`, `llm.token_count.*`, `input.value`, `output.value`, `tool.name`, `exception.*` 같은 [OpenInference](https://github.com/Arize-ai/openinference) 시맨틱 어트리뷰트가 포함됩니다.

## 예제

### 실패한 트레이스 디버깅하기

```bash
px trace list --error --limit 20 --format raw --no-progress | jq .
```

### 가장 느린 트레이스 찾기

```bash
px trace list --limit 10 --format raw --no-progress | jq 'sort_by(-.duration) | .[0:3]'
```

### 오류가 발생한 스팬 찾기

```bash
px span list --status-code ERROR --limit 50 --format raw --no-progress | jq '.[] | {name, status_message}'
```

### 주석과 함께 LLM 스팬 살펴보기

```bash
px span list --span-kind LLM --include-annotations --limit 20
```

### 사용한 LLM 모델 추출하기

```bash
px trace list --limit 50 --format raw --no-progress | \
  jq -r '.[].spans[] | select(.span_kind == "LLM") | .attributes["llm.model_name"]' | sort -u
```

### 오류 수 세기

```bash
px trace list --error --limit 100 --format raw --no-progress | jq length
```

### 데이터셋과 실험 나열하기

```bash
# List all datasets
px dataset list --format raw --no-progress | jq '.[].name'
# Output: "docs-assistant-qa"

# List experiments for a dataset
px experiment list --dataset docs-assistant-qa --format raw --no-progress | \
  jq '.[] | {id, successful_run_count, failed_run_count}'
# Output: {"id":"RXhwZXJpbWVudDox","successful_run_count":23,"failed_run_count":1}

# Export all experiment data for a dataset to a directory
px experiment list --dataset docs-assistant-qa ./experiments/
```

### 실험 결과 분석하기

```bash
# Get input questions and latency from an experiment
px experiment get <experiment-id> --format raw --no-progress | \
  jq '.[] | {question: .input.question, latency_ms, trace_id}'

# Find failed runs in an experiment
px experiment get <experiment-id> --format raw --no-progress | \
  jq '.[] | select(.error != null) | {question: .input.question, error}'
# Output: {"question":"How long are deployment logs kept?","error":"peer closed connection..."}

# Calculate average latency across runs
px experiment get <experiment-id> --format raw --no-progress | \
  jq '[.[].latency_ms] | add / length'
```

### 프롬프트 다루기

```bash
# List all prompts
px prompt list --format raw --no-progress | jq '.[].name'

# Get prompt template content
px prompt get docs-assistant --format text --no-progress

# View prompt with all metadata
px prompt get docs-assistant --format json --no-progress | jq '.template'

# Get a specific tagged version
px prompt get docs-assistant --tag production --format text --no-progress
```

### GraphQL API 직접 쿼리하기

```bash
# Quick instance summary
$ px api graphql '{ projectCount datasetCount promptCount evaluatorCount }'
{"data": {"projectCount": 3, "datasetCount": 2, "promptCount": 2, "evaluatorCount": 2}}

# Discover all available query fields
$ px api graphql '{ __schema { queryType { fields { name } } } }' | \
    jq '.data.__schema.queryType.fields[].name'

# Projects with stats
$ px api graphql '{ projects(first: 50) { edges { node { name traceCount tokenCountTotal } } } }' | \
    jq '.data.projects.edges[].node'

# Datasets with counts
$ px api graphql '{ datasets(first: 50) { edges { node { name exampleCount experimentCount } } } }' | \
    jq '.data.datasets.edges[].node'

# Find experiments with errors
$ px api graphql '{
  datasets(first: 50) { edges { node { name experiments(first: 50) { edges { node { name errorRate runCount } } } } } }
}' | jq '.. | objects | select(.errorRate? > 0)'

# Drill into run outputs
$ px api graphql '{
  datasets(first: 1) { edges { node {
    experiments(first: 1) { edges { node {
      runs(first: 100) { edges { node { traceId output error latencyMs } } }
    } } }
  } } }
}' | jq '.data.datasets.edges[0].node.experiments.edges[0].node.runs.edges[].node'

# Get viewer info (authenticated instances)
$ px api graphql '{ viewer { username email } }'
```

## AI 코딩 어시스턴트와 함께 사용하기

Phoenix CLI는 Claude Code, Cursor, Windsurf 같은 AI 코딩 어시스턴트와 잘 어울립니다. 손을 대지 않고 접근하게 하려면 [`px setup mcp`](#px-setup-mcp)로 에이전트를 Phoenix에 한 번 연결하거나 [Phoenix 스킬](../../integrations/developer-tools/coding-agents.md)을 설치하세요. 아래 예제는 대신 CLI를 직접 실행합니다.

### Claude Code

Claude Code에 다음과 같이 요청하세요.

```
Use px to fetch the last 3 traces from the coding-agent project and find the tool calls the agent did not need
```

Claude Code는 `px --help`로 CLI를 파악하고 분석을 위해 트레이스를 가져옵니다.

#### Claude Code로 프롬프트 최적화하기

Phoenix 프롬프트를 Claude Code로 직접 파이프해 분석과 최적화 제안을 받으세요.

```bash
# Get prompt optimization ideas
px prompt get cites-policy-judge --format text --no-progress | claude -p "Review this prompt and suggest improvements for clarity and effectiveness"

# Analyze prompt for edge cases
px prompt get docs-assistant --format text --no-progress | claude -p "What edge cases might this prompt fail to handle?"

# Generate test cases for a prompt
px prompt get docs-assistant --format text --no-progress | claude -p "Generate 5 diverse test inputs to evaluate this prompt"
```

Claude Code에 프롬프트를 대화형으로 다루도록 요청할 수도 있습니다.

```
Fetch the "cites-policy-judge" prompt from Phoenix and suggest how to make the rubric more specific
```

### Cursor / Windsurf

터미널에서 CLI를 실행하고 AI에 해석을 요청하세요.

```
Fetch the recent coding-agent traces using px and explain why some runs end with failing tests
```

프롬프트 작업의 경우 다음과 같습니다.

```
List my Phoenix prompts with px and help me improve the system prompt of docs-assistant
```

## 관련 문서

- **[Phoenix CLI](../../integrations/developer-tools/cli.md)**

    px를 설치하고 코딩 에이전트에 연결하기

- **[@arizeai/phoenix-client](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-client)**

    Phoenix API용 TypeScript 클라이언트

## 라이선스

Apache 2.0
