<!-- 원문: https://docs.langchain.com/langsmith/langsmith-cli | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith CLI

터미널이나 코딩 에이전트에서 에이전트 트레이스, 실행, 데이터셋, 평가자, 실험, 인사이트, 스레드를 쿼리하고 관리합니다

LangSmith CLI는 LangSmith 데이터를 쿼리하고 관리하는 명령줄 도구입니다. 개발자와 AI 코딩 에이전트 모두를 위해 설계되었으며, 기본적으로 사람이 읽기 쉬운 표를 출력하고 스크립팅용으로 `--format json` 옵션을 제공합니다. 대량 내보내기, 자동화, 코딩 에이전트에 [트레이스, 실행, 데이터셋](observability-concepts.md)에 대한 직접 접근 권한을 주는 경우처럼 스크립트로 LangSmith 데이터에 접근해야 할 때 사용하세요.

## 설치

=== "macOS / Linux (recommended)"

    ```bash
    curl -fsSL https://cli.langsmith.com/install.sh | sh
    ```

=== "Windows"

    ```powershell
    irm https://cli.langsmith.com/install.ps1 | iex
    ```

=== "Homebrew"

    ```bash
    brew install langchain-ai/tap/langsmith-cli
    ```

=== "Scoop"

    ```powershell
    scoop install langsmith-cli
    ```

=== "GitHub Releases"

    ```bash
    # Download the latest binary for your platform:
    # https://github.com/langchain-ai/langsmith-cli/releases
    ```

=== "PyPI"

    ```bash
    # As a standalone tool
    uv tool install langchain-langsmith-cli
    pipx install langchain-langsmith-cli

    # Into the current Python environment
    pip install langchain-langsmith-cli
    ```

=== "Go install"

    ```bash
    go install github.com/langchain-ai/langsmith-cli/cmd/langsmith@latest
    ```

PyPI 패키지인 `langchain-langsmith-cli`는 다른 설치 방법과 같은 사전 빌드된 바이너리를 플랫폼별 휠 하나씩으로 제공합니다. JFrog Artifactory PyPI 원격 저장소나 Nexus PyPI 프록시 같은 모든 PyPI 프록시를 통해 설치되므로, 내부 패키지 인덱스에만 접근할 수 있는 곳에도 설치할 수 있습니다.

!!! warning

    `pip install langsmith-cli`는 다른 서드파티 패키지를 설치합니다. 대신 `langchain-langsmith-cli`를 설치하세요.

언제든지 업그레이드하려면 다음을 실행합니다.

```bash
langsmith self-update
```

설치하지 않고 업데이트를 미리 보려면 `--dry-run` 플래그를 사용합니다.

설치 스크립트나 GitHub Releases로 설치한 경우 `self-update`는 바이너리를 제자리에서 교체합니다. 패키지 관리자가 CLI를 설치했다면 `self-update`는 바이너리를 그대로 두고 대신 실행할 명령을 출력합니다.

| 설치 방법 | 업그레이드 명령 |
| --- | --- |
| Homebrew | `brew upgrade langchain-ai/tap/langsmith-cli` |
| Scoop | `scoop update langsmith-cli` |
| `uv tool install` | `uv tool upgrade langchain-langsmith-cli` |
| `pipx install` | `pipx upgrade langchain-langsmith-cli` |
| `pip install` | `python -m pip install --upgrade langchain-langsmith-cli`. CLI가 설치된 환경의 Python을 사용합니다 |
| `uv pip install` | `uv pip install --python <python> --upgrade langchain-langsmith-cli` |
| `uv add` (uv 프로젝트) | `uv lock --upgrade-package langchain-langsmith-cli && uv sync`. 프로젝트 안에서 실행합니다 |
| `go install` | `go install github.com/langchain-ai/langsmith-cli/cmd/langsmith@latest` |

그래도 바이너리를 제자리에서 교체하려면 `--force`를 전달합니다.

!!! note

    [SmithDB](https://docs.langchain.com/langsmith/smithdb-sdk-migration) 기반 배포에 쿼리하려면 LangSmith CLI `v0.2.44` 이상이 필요합니다.

## 인증

CLI는 `--project`나 `LANGSMITH_PROJECT`로 에이전트 환경을 선택합니다. [그 환경의 `tracer_session_name`을 가져와](create-an-agent.md#use-an-environment-project) 이 옵션에 사용하세요. `project list`처럼 이름이 `project`인 명령은 에이전트가 아니라 각 에이전트 환경의 기반이 되는 [트레이스 저장소](observability-concepts.md#agents-and-environments)를 다룹니다.

`langsmith auth login`에는 LangSmith CLI `v0.2.30` 이상이 필요합니다. `langsmith profile` 명령에는 LangSmith CLI `v0.2.26` 이상이 필요합니다.

권장하는 로컬 설정은 OAuth로 인증하는 것입니다.

!!! note

    `langsmith auth login`은 LangSmith CLI `v0.2.46` 이상부터 셀프 호스팅 인스턴스에서도 동작합니다. 단, 배포가 LangSmith `0.16` 이상이고 OAuth 인가 서버가 활성화되어 있어야 합니다(서명용 JWKS 설정 필요). [셀프 호스팅 인스턴스](#self-hosted-instances)를 참고하세요. 이전 배포이거나 서명용 JWKS가 없다면 API 키로 인증하거나 API 키 프로필을 만드세요.

```bash
langsmith auth login
```

이 명령은 브라우저 기반 인가 흐름을 열고, 선택한 [프로필](profile-configuration.md) 아래 `~/.langsmith/config.json`에 OAuth 토큰을 저장합니다. `--profile`이나 `LANGSMITH_PROFILE`로 프로필을 선택합니다.

```bash
langsmith auth login --profile dev
langsmith --profile dev project list
```

헤드리스 환경에서는 `--no-browser`를 전달하고 출력된 URL을 직접 여세요.

```bash
langsmith auth login --no-browser --workspace-id <workspace-id>
```

저장된 프로필을 관리하려면 다음과 같이 합니다.

```bash
langsmith profile list
langsmith profile create dev --workspace-id <workspace-id> --set-current
langsmith profile use dev
langsmith profile set-workspace <workspace-id>
```

전체 프로필 설정 레퍼런스는 [프로필 설정](profile-configuration.md)을 참고하세요.

API 키로 직접 인증할 수도 있습니다.

[API 키](create-account-api-key.md)를 환경 변수로 설정합니다.

```bash
export LANGSMITH_API_KEY="lsv2_..."
```

선택적으로, 기본으로 쿼리할 에이전트 환경을 그 `tracer_session_name`으로 설정합니다.

```bash
export LANGSMITH_PROJECT="<environment-tracer-session-name>"
```

[셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) LangSmith를 사용한다면 엔드포인트도 설정합니다.

```bash
export LANGSMITH_ENDPOINT="https://your-langsmith-instance.com"
```

또는 명령마다 플래그로 전달합니다.

```bash
langsmith --api-key lsv2_... trace list --project "<environment-tracer-session-name>"
```

### 셀프 호스팅 인스턴스

`--api-url`이나 `LANGSMITH_ENDPOINT`로 CLI가 자신의 인스턴스를 가리키게 합니다. 브라우저 기반 로그인과 API 키를 모두 지원합니다.

=== "OAuth"

    LangSmith CLI `v0.2.46` 이상과, OAuth 인가 서버가 활성화된 LangSmith `0.16` 이상의 배포가 필요합니다. 차트는 OAuth 인가 서버를 `/api` 아래에 노출하지만, [서명용 JWKS를 설정](https://docs.langchain.com/langsmith/kubernetes#configure-a-signing-jwks)하기 전까지 이 엔드포인트는 비활성 상태로 남습니다.

    Helm 차트에 `config.hostname`이 설정되어 있고 서명용 JWKS가 설정되어 있으면(`config.signingJwks` 또는 `config.existingSecretName`의 `langsmith_signing_jwks` 키 사용) OAuth 인가 서버가 자동으로 활성화됩니다. **두 조건이 모두** 필요합니다. 서명용 JWKS가 없으면 OAuth 엔드포인트가 비활성 상태이고 CLI는 `404`를 받으므로, 대신 API 키 탭을 사용하세요.

    ```bash
    langsmith auth login --api-url https://langsmith.example.com --profile self-hosted
    ```

    인스턴스의 기본 URL을 전달합니다. CLI는 배포의 인가 서버 메타데이터를 읽어 OAuth 엔드포인트를 찾으므로 `https://langsmith.example.com`과 `https://langsmith.example.com/api` 모두 동작합니다.

    토큰은 이름이 있는 프로필 아래에 저장되므로 이후 명령에는 `--profile`만 필요합니다.

    ```bash
    langsmith --profile self-hosted project list
    ```

=== "API key"

    모든 LangSmith 버전에서 동작합니다.

    ```bash
    export LANGSMITH_ENDPOINT="https://langsmith.example.com"
    export LANGSMITH_API_KEY="lsv2_..."

    langsmith project list
    ```

    대신 엔드포인트와 키를 재사용 가능한 프로필로 저장하려면 다음과 같이 합니다.

    ```bash
    LANGSMITH_API_KEY="lsv2_..." langsmith profile create self-hosted \
      --api-url https://langsmith.example.com --set-current
    ```

!!! warning

    `LANGSMITH_ENDPOINT`는 프로필의 `api_url`보다 우선합니다. 셸에 설정되어 있으면 선택한 모든 프로필이 그 엔드포인트로 연결됩니다. 셀프 호스팅 프로필이 활성화된 상태에서 명령이 예기치 않게 LangSmith Cloud로 연결되는 흔한 원인입니다. 프로필을 사용할 때는 이 변수를 해제하거나 `--api-url`을 명시적으로 전달하세요.

## 코딩 에이전트 설정하기

`langsmith setup`은 Claude Code, Cursor, Codex에 LangSmith [스킬](skills.md)과 호스팅된 [LangSmith MCP 서버](langsmith-remote-mcp.md)를 제공합니다. 컴퓨터에 설치된 에이전트를 감지해 변경할 내용을 보여 주고, 쓰기 전에 확인을 요청합니다. 다시 실행해도 이미 설정된 것은 바뀌지 않습니다.

!!! note

    `langsmith setup`에는 LangSmith CLI `v0.5.0` 이상이 필요합니다. `v0.6.0`부터는 [`langchain-skills`](https://github.com/langchain-ai/langchain-skills) 플러그인을 설치하고, 이전에 사용 중단된 `langsmith-skills` 패키지에서 설치한 스킬을 교체합니다.

```bash
langsmith setup                        # detect agents, preview, confirm
langsmith setup --dry-run              # show the plan only
langsmith setup --agent cursor --yes   # one agent, no prompt
langsmith setup --no-skills            # MCP server only (or --no-mcp for skills only)
```

| 에이전트 | 스킬 | MCP 서버 |
| --- | --- | --- |
| Claude Code | `langchain-skills` 플러그인 | `langsmith`, 사용자 범위 |
| Cursor | `~/.cursor/skills/<skill>` | `~/.cursor/mcp.json`의 `langsmith` |
| Codex | `~/.codex/skills/<skill>` | `~/.codex/config.toml`의 `[mcp_servers.langsmith]` |

API 키는 기록되지 않습니다. 각 에이전트는 OAuth로 MCP 서버에 로그인합니다. `setup`은 `--force`를 전달하지 않는 한 `langsmith`라는 이름의 MCP 항목이나 자신이 쓰지 않은 스킬 디렉터리를 교체하지 않습니다.

## 빠른 시작

다음 명령은 핵심 리소스 타입을 다룹니다.

```bash
# List tracing projects
langsmith project list

# List recent traces in a project
langsmith trace list --project "<environment-tracer-session-name>" --limit 5

# Get a specific trace with full detail
langsmith trace get <trace-id> --project "<environment-tracer-session-name>" --full

# List LLM runs with token counts
langsmith run list --project "<environment-tracer-session-name>" --run-type llm --include-metadata

# Datasets and experiments
langsmith dataset list
langsmith experiment list --dataset my-eval-set

# Conversation threads
langsmith thread list --project "<environment-tracer-session-name>"

# Find what broke, then check that a fix worked
langsmith investigate --project "<environment-tracer-session-name>"
langsmith verify --project "<environment-tracer-session-name>" --since 2026-11-30T14:00:00Z

# Turn a failing run into an example, run an experiment, and compare it with a baseline
langsmith example create --dataset regressions --from-run <run-id>
langsmith experiment run --dataset regressions --name candidate -- python app.py
langsmith experiment compare baseline candidate

# Sandboxes
langsmith sandbox list
langsmith sandbox tunnel my-vm --remote-port 5432
```

## AI로 검색하기

[AI 검색](filter-traces.md#search-with-ai)은 자연어 설명으로 실행, 트레이스, 스레드를 찾습니다. LangSmith가 설명을 필터, 시간 범위, 대화에 대한 조건으로 바꿉니다. 터미널에서 검색하려면 스트리밍 쿼리 명령에 `--ai-search`를 사용하세요.

!!! note

    이 명령에는 LangSmith CLI v0.3.9 이상과, [AI 검색을 활성화](filter-traces.md#enable-ai-search)할 조직 관리자가 필요합니다. UI와 같은 데이터 처리 및 PHI 제한이 적용됩니다. 릴리스 단계와 제공 여부는 [AI로 검색하기](filter-traces.md#search-with-ai)를 참고하세요. 이 명령에는 `--project-id`가 필요하며 `--project` 이름은 확인하지 않습니다.

```bash
langsmith threads streaming query --project-id <project-id> --ai-search "threads with more than 5 turns where the user got confused"
langsmith traces streaming query --project-id <project-id> --ai-search "traces where the agent didn't complete the task"
langsmith runs streaming query-v2 --project-id <project-id> --ai-search "llm calls that errored in the last 2 days" --max-items 20
```

각 서버 전송 이벤트는 JSON 패치로 출력되며, `--max-items`는 일치한 실행, 트레이스, 스레드가 아니라 이벤트 수를 셉니다.

최대 2,000 UTF-8 바이트의 비어 있지 않은 설명을 전달하고, 구조화된 조건은 설명 자체에 넣으세요. `--ai-search`를 `--filter`, `--trace-filter`, `--tree-filter`, `--thread-filter`와 결합하면 HTTP `400`이 반환됩니다. 설명에 있는 기간은 `--min-start-time`과 `--max-start-time`을 대체합니다.

스트리밍이 아닌 `traces query`와 `threads query` 명령도 `--ai-search`를 받지만, AI 검색에는 스트리밍이 필요하므로 서버가 HTTP `406`으로 요청을 거부합니다. 일반 목록 명령은 AI 검색을 지원하지 않습니다.

## 출력 형식

**기본값**

사람이 읽기 쉬운 표:

```bash
langsmith trace list --project "<environment-tracer-session-name>"
```

**JSON**

출력을 파이프로 전달하거나, 스크립트에서 쓰거나, 에이전트에 공급하려면 `--format json`을 사용합니다. `v0.6.0`부터 `--json`은 `--format json`의 축약형입니다.

```bash
langsmith --format json trace list --project "<environment-tracer-session-name>"
langsmith trace list --project "<environment-tracer-session-name>" --json
```

`jq`를 설치하지 않고 JSON 출력을 필터링하려면 `--jq`에 jq 표현식을 전달합니다. 이 플래그는 `--format json`을 함께 적용합니다.

```bash
langsmith trace list --project "<environment-tracer-session-name>" --jq '.[].trace_id'
```

**파일에 쓰기**

`-o <path>`:

```bash
langsmith trace list --project "<environment-tracer-session-name>" -o traces.json
```

표준 출력에는 결과만 나옵니다. `v0.6.0`부터 결과에 대한 안내는 표준 오류로 출력됩니다. 프로필이 둘 이상일 때 사용 중인 프로필과 워크스페이스, 더 많은 항목이 일치하는데 `--limit`에서 멈춘 목록, 기본 7일 범위만 검색한 실행 또는 트레이스 목록이 이에 해당합니다. `--format json`이나 `--jq`를 사용하면 각 안내는 `notice` 필드가 있는 JSON 객체입니다.

!!! note

    현재 파이프나 리디렉션된 출력은 사람이 읽기 쉬운 형식을 유지하며, CLI가 표준 오류로 경고합니다. `v1.0.0`부터 파이프나 리디렉션된 출력의 기본값은 JSON입니다. 변경 전후로 같은 출력을 유지하려면 스크립트에서 `--format`을 명시적으로 전달하세요.

## 스크립트와 에이전트에서 CLI 사용하기

CLI는 스크립트나 에이전트가 답할 수 없는 프롬프트에서 대기하지 않으며, 오류 메시지는 해결 방법을 알려 줍니다.

- **파괴적인 명령에는 `--yes`가 필요합니다.** 데이터를 삭제하거나 덮어쓰는 명령은 터미널에서 확인을 요청합니다. 터미널이 없으면 `--yes`를 전달하세요. `v0.6.0`부터 `v1.0.0` 전까지는, 터미널도 `--yes`도 없는 실행은 이전에 확인을 요청한 적이 없는 명령이거나 표준 입력이 `y`를 제공할 때만 사용 중단 경고와 함께 진행되고, 그렇지 않으면 거부됩니다. `v1.0.0`부터는 항상 거부됩니다. 에이전트는 사용자에게 확인한 다음 `--yes`로 다시 실행해야 합니다.
- **재시도해도 안전한 생성.** `v0.6.0`부터 `dataset create`, `prompt create`, `agents create`는 `--if-not-exists`를 받습니다. 리소스가 이미 있으면 실패하는 대신 기존 리소스를 반환합니다.
- **해결 방법을 알려 주는 오류.** `v0.6.0`부터 알 수 없는 하위 명령은 제안과 함께 실패하고, 찾을 수 없음, 워크스페이스, 권한 오류는 `langsmith workspaces list`처럼 다음에 실행할 명령을 알려 줍니다.
- **종료 코드.** `v1.0.0` 전까지 모든 실패는 `1`로 종료됩니다. `v0.6.0`부터는 `LANGSMITH_EXIT_CODES=detailed`를 설정해 상세 코드를 지금 사용할 수 있습니다.

| 코드 | 의미 |
| --- | --- |
| `1` | 잘못된 입력 |
| `2` | 인증 |
| `3` | 찾을 수 없음 |
| `4` | 충돌 또는 플랜 한도 |
| `5` | `--wait` 시간 초과 |
| `6` | 서버 오류 또는 연결 불가 |
| `7` | 속도 제한 |

`langsmith docs agents`는 설치된 CLI 버전에서 생성한, 코딩 에이전트를 위한 작업 중심 명령 레퍼런스를 출력합니다.

## 명령

각 명령 그룹은 특정 LangSmith 리소스를 대상으로 합니다. 대부분의 명령은 `--limit`, `--offset`, 공통 [필터 플래그](#filter-flags)를 지원합니다.

<a id="list-projects"></a>

### 트레이스 저장소 대상 나열하기

레거시 `project list` 명령은 에이전트 환경과 연결된 것을 포함해 기반이 되는 트레이스 저장소 대상을 나열합니다. 기본적으로 최근 활동 순으로 최대 20개를 반환합니다. 평가 실험을 나열하려면 [`experiment list`](#view-experiments)를 사용하세요.

```bash
langsmith project list
langsmith project list --limit 50 --name-contains chatbot
langsmith --format json project list
```

### 트레이스 쿼리하기

기본값은 지난 7일이며 최신순입니다. 시간 범위를 바꾸려면 `--since`나 `--last-n-minutes`를 사용하세요.

```bash
langsmith trace list --project "<environment-tracer-session-name>" --limit 50 --last-n-minutes 60
langsmith trace list --project "<environment-tracer-session-name>" --error                     # errors only
langsmith trace list --project "<environment-tracer-session-name>" --min-latency 5             # slow traces (>5s)
langsmith trace list --project "<environment-tracer-session-name>" --tags production           # filter by tag
langsmith trace list --project "<environment-tracer-session-name>" --full                      # all fields
langsmith trace list --project "<environment-tracer-session-name>" --show-hierarchy --limit 3  # include full run tree
langsmith trace get <trace-id> --project "<environment-tracer-session-name>" --full
langsmith trace export ./traces --project "<environment-tracer-session-name>" --limit 20 --full
```

### 실행 쿼리하기

기본값은 결과 50개입니다(다른 대부분의 명령은 기본값이 20개). 같은 7일 시간 범위가 적용됩니다. 재정의하려면 `--since`나 `--last-n-minutes`를 사용하세요.

```bash
langsmith run list --project "<environment-tracer-session-name>" --run-type llm
langsmith run list --project "<environment-tracer-session-name>" --run-type tool --name search
langsmith run list --project "<environment-tracer-session-name>" --min-tokens 1000 --include-metadata
langsmith run get <run-id> --full
langsmith run export llm_calls.jsonl --project "<environment-tracer-session-name>" --run-type llm --full
```

### 스레드 쿼리하기

모든 스레드 명령에는 `--project`가 필요합니다.

```bash
langsmith thread list --project "<environment-tracer-session-name>" --last-n-minutes 120
langsmith thread get <thread-id> --project "<environment-tracer-session-name>" --full
```

### 조사하고, 재생하고, 수정 확인하기

!!! note

    LangSmith CLI `v0.5.0` 이상이 필요합니다.

`investigate`와 `verify`는 각각 정해진 읽기 작업 모음을 실행하고 간결한 보고서 하나를 반환하므로, 에이전트는 목록 및 통계 명령을 연결하는 대신 한 번만 호출하면 됩니다. `--format json`을 사용하면 제안된 후속 명령이 `.next`에 들어 있습니다.

`investigate`는 한 기간(기본값: 지난 24시간)을 바로 이전의 기준 기간(`--baseline`, 기본값 `7d`)과 비교합니다. 트레이스 수, 오류율, p50 및 p99 지연 시간, 비용이 비교 대상입니다. 가장 최근에 실패한 실행을 단계와 오류별로 그룹화하고, 각 그룹을 새로 발생한 것 또는 진행 중인 것으로 표시하고, 근거 트레이스 ID와 관련된 열린 이슈를 나열합니다.

```bash
langsmith investigate --project "<environment-tracer-session-name>"
langsmith investigate --project "<environment-tracer-session-name>" --last-n-minutes 60 --baseline 24h --format json
```

`replay`는 수정 사항을 배포하기 전에 확인합니다. LangSmith CLI `v0.7.0` 이상이 필요합니다. 같은 기간의 `investigate`에서와 같이 번호가 매겨진 해당 기간 발견 항목의 근거 트레이스(`--finding`으로 하나를 선택)나, `--trace-ids`로 전달한 프로젝트의 트레이스를 사용합니다. 트레이스마다 한 번씩 `--` 뒤의 명령을 셸 밖에서 실행하며, 트레이스의 루트 입력은 표준 입력에 JSON으로, `LANGSMITH_REPLAY=1`과 `LANGSMITH_REPLAY_TRACE_ID`는 환경에 제공합니다.

- 종료 코드 `0`은 프로덕션에서 트레이스의 루트 실행이 실패했다면 `fixed`로, 자식 실행만 실패하고 앱이 복구되었다면 `passes`로 집계됩니다.
- 0이 아닌 종료 코드는 출력의 마지막 줄에 프로덕션 실패의 예외 타입이나 유력한 원인이 나오면 `still_failing`으로, 그렇지 않으면 `fails_differently`로 집계됩니다.

전체 판정은 `fixed`, `partially_fixed`, `not_fixed`, `not_run` 중 하나입니다. CI에서 `--fail-on partially_fixed`(또는 `not_fixed`)를 사용하면 판정이 그 수준이거나 더 나쁠 때 `1`로 종료됩니다.

재생은 앱을 실제로 실행하므로 먼저 `--dry-run`으로 사례를 확인하세요. 재생된 실행은 `--trace-project`로만 추적됩니다. 지정하지 않으면 명령에 대해 추적이 꺼지므로 내보낸 `LANGSMITH_PROJECT`에는 절대 도달하지 않습니다.

```bash
langsmith replay --project "<environment-tracer-session-name>" --finding 1 --dry-run
langsmith replay --project "<environment-tracer-session-name>" --finding 1 -- python replay.py
langsmith replay --project "<environment-tracer-session-name>" --trace-ids <trace-id>,<trace-id> --fail-on not_fixed -- python replay.py
```

`verify`는 수정 후 실패가 멈췄는지 확인합니다. `--since`에 수정이 적용된 시각을 전달하고, `--match`로 대상 실패를 좁히세요. 각 대상은 `fixed`, `still_failing`, `inconclusive`(판단하기에 실행이 너무 적음), `no_traffic`으로 보고되고, 수정 후에만 나타나는 오류는 `new_failures`로 나열됩니다.

```bash
langsmith verify --project "<environment-tracer-session-name>" --since 2026-11-30T14:00:00Z --match RateLimitError
```

### 데이터셋 관리하기

`dataset export`는 데이터셋 메타데이터 자체가 아니라 데이터셋 안의 예제(행)를 내보냅니다.

```bash
langsmith dataset list
langsmith dataset list --name-contains eval
langsmith dataset get my-dataset
langsmith dataset create --name my-eval-set --description "QA pairs for v2"
langsmith dataset create --name my-eval-set --if-not-exists   # v0.6.0+: returns the dataset if it exists
langsmith dataset delete my-old-dataset --yes
langsmith dataset export my-dataset ./data.json --limit 500
langsmith dataset upload data.json --name new-dataset
```

### 예제 관리하기

생성하거나 나열할 때 `--split`을 사용해 예제를 이름이 있는 분할(`test`나 `train` 등)에 할당합니다.

```bash
langsmith example list --dataset my-dataset --limit 50
langsmith example list --dataset my-dataset --split test
langsmith example create --dataset my-dataset \
  --inputs '{"question": "What is LangSmith?"}' \
  --outputs '{"answer": "A platform for LLM observability"}' \
  --split test
langsmith example delete <example-id> --yes
```

`v0.6.0`부터 `--from-run`은 실행을 예제로 바꿉니다. 각 예제는 실행의 입력, 출력, 첨부 파일을 복사하고 그 실행을 원본으로 유지합니다. `--from-run`은 반복할 수 있고, `--from-run -`는 표준 입력에서 실행 ID를 읽으며, `--skip-duplicates`는 입력이 데이터셋의 예제와 이미 일치하는 실행을 건너뜁니다. 채팅 및 LLM 데이터셋에서는 서버가 각 실행을 데이터셋의 형식으로 변환합니다.

```bash
langsmith example create --dataset regressions --from-run <run-id> --skip-duplicates
langsmith run list --project "<environment-tracer-session-name>" --error --jq '.[].run_id' \
  | langsmith example create --dataset regressions --from-run - --skip-duplicates
```

### 평가자 관리하기

평가자는 오프라인(실험 중 데이터셋에 대해 실행)이거나 온라인(에이전트 환경에 대해 실행)일 수 있습니다. 프로덕션 실행의 일부만 평가하려면 `--sampling-rate`를, 이름으로 기존 평가자를 덮어쓰려면 `--replace`를 사용하세요.

`v0.6.0`부터 `evaluator upload`는 파일 전체를 변경 없이 보내므로 임포트와 도우미가 유지됩니다. 파일은 `perform_eval`(Python) 또는 `performEval`(JavaScript나 TypeScript)을 정의해야 합니다. 이전 버전에는 `--function`이 필요합니다.

```bash
langsmith evaluator list
langsmith evaluator upload evals.py --name accuracy --dataset my-eval-set
langsmith evaluator upload evals.py --name latency-check \
  --project "<environment-tracer-session-name>" --sampling-rate 0.5
langsmith evaluator upload evals.py --name accuracy --dataset my-eval-set --replace --yes
langsmith evaluator delete <evaluator-id> --delete-rules --yes
```

!!! warning

    `v0.6.0`부터 단일 함수를 `perform_eval`로 이름을 바꿔 업로드하는 `--function`은 사용 중단되었으며 `v1.0.0`에서 제거됩니다. 대신 파일에 `perform_eval`이나 `performEval`을 정의하세요.

<a id="view-experiments"></a>

### 실험 실행하고 비교하기

`experiment list`는 평가 실험을 표시합니다. 에이전트 환경과 연결된 트레이스 저장소 대상에는 [`project list`](#list-projects)를 사용하세요.

```bash
langsmith experiment list
langsmith experiment list --dataset my-eval-set
langsmith experiment get my-experiment-2024-01-15
```

!!! note

    `experiment run`과 `experiment compare`에는 LangSmith CLI `v0.6.0` 이상이 필요합니다.

`experiment run`은 데이터셋의 모든 예제에 대해 앱을 실행하고 결과를 실험으로 기록합니다. `--` 뒤의 명령은 예제마다 한 번씩 셸 밖에서 실행됩니다. 명령은 표준 입력에서 예제의 입력을 JSON 객체로 읽고, 환경에서 `LANGSMITH_EXAMPLE_ID`와 `LANGSMITH_RUN_ID`를 받으며, 출력을 표준 출력에 하나의 JSON 값으로 출력해야 합니다. 0이 아닌 종료 코드, 타임아웃(`--timeout`, 기본값 5분), JSON이 아닌 출력이 발생하면 해당 예제는 오류로 기록되고 나머지 예제는 계속 실행됩니다.

```bash
langsmith experiment run --dataset my-eval-set --name baseline -- python app.py
langsmith experiment run --dataset my-eval-set --name candidate --metadata model=gpt-5 --concurrency 8 -- python app.py
langsmith experiment run --dataset my-eval-set --split test --evaluator correctness -- node app.js
```

데이터셋의 평가자는 SDK로 실행한 실험과 같은 방식으로 실행을 비동기적으로 채점하므로, 나중에 `experiment get`으로 점수를 확인하세요. `--evaluator`는 채점을 지정한 평가자 규칙으로 제한합니다. 이 명령은 실험을 생성하거나, 기록하거나, 종료할 수 없을 때만 0이 아닌 코드로 종료됩니다. 명령이 실패한 예제는 `error_count`에 집계됩니다.

`experiment compare`는 같은 데이터셋에서 후보 실험을 기준 실험과 비교합니다. 두 실험의 각 피드백 점수, 총비용, p50 및 p99 지연 시간, 총 토큰, 오류율과 그 변화를 보고하고, 나빠진 예제를 `pass_to_fail`, `score_drop`, `new_error`로 나열합니다. 점수는 높을수록 좋은 것으로 취급합니다. `--limit`은 나열할 예제 수를 제한하며(기본값 20), `regression_count`는 항상 전체 개수입니다.

```bash
langsmith experiment compare baseline candidate
langsmith experiment compare baseline candidate --jq '.feedback.correctness.delta'
```

### 인사이트 관리하기

`insights` 명령은 [Insights](insights.md) 설정과 그 작업을 만들고, 실행하고, 읽습니다. 작업은 에이전트 환경의 트레이스를 사용 패턴과 에이전트가 실패하는 지점을 보여 주는 카테고리로 그룹화합니다. `--project`나 `LANGSMITH_PROJECT`를 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하거나, `--project-id`를 환경의 [`session_id`](resolve-an-agent.md)로 설정해 환경을 선택하세요.

LangSmith Cloud와 [연속 Insights를 실행하는](https://docs.langchain.com/langsmith/self-host-insights-chat#check-whether-insights-runs-continuously) 셀프 호스팅 설치에서 설정은 새 트레이스가 도착할 때마다 분류하는 인사이트입니다. 각 작업은 카테고리를 만들거나 새로 고칩니다. 그 밖의 셀프 호스팅 설치에서 각 작업은 [배치 보고서](insights-batch-reports.md)를 만듭니다.

!!! note

    `insights create`, `insights run`, `insights config`에는 LangSmith CLI v0.2.60 이상이 필요합니다.

인사이트나 배치 보고서를 만들려면 JSON 파일에 정의합니다.

```json
{
  "name": "Weekly reliability review",
  "summary_prompt": "Identify the request and outcome: {{run.inputs}} {{run.outputs}}",
  "last_n_hours": 168,
  "filter": "eq(is_root, true)",
  "model": "openai",
  "schedule_cron": "0 9 * * 1"
}
```

- **`name`**과 **`summary_prompt`**: 필수입니다. [요약 프롬프트](insights-batch-reports.md#summary-prompt)는 Mustache 템플릿이며 `{{run.inputs}}`, `{{run.outputs}}`, `{{run.error}}`, `{{run.feedback}}`, `{{all_thread_messages}}` 중 하나 이상을 참조해야 합니다. CLI는 자동 모드를 지원하지 않으므로 Insights가 무엇을 찾아야 하는지 이 프롬프트에 명시하세요.
- **`last_n_hours`** 또는 **`start_time`**과 **`end_time`**: 트레이스를 샘플링할 시간 범위입니다. 두 형식 중 하나만 사용하세요.
- **`model`**: `openai`(기본값) 또는 `anthropic`입니다. 특정 모델을 고르려면 **`cluster_model`**과 **`summary_model`**을 함께 설정하고, 각각 `openai`, `anthropic` 또는 [모델 설정](https://docs.langchain.com/langsmith/model-configurations) UUID로 지정하세요. 표시 이름은 받지 않습니다.
- **`schedule_cron`**: 반복 배치 보고서를 위한 cron 표현식입니다. 첫 작업은 즉시 시작되고 이후 작업은 일정을 따릅니다. 일회성 보고서라면 생략하세요. 연속 Insights에서는 예약 작업이 실행되지 않습니다.

파일은 `filter`, `sample`, `hierarchy`, `partitions`, `attribute_schemas`, `description`도 받습니다. 알 수 없는 필드가 있으면 오류가 발생합니다.

`insights create`는 파일을 작업 설정으로 저장하고 첫 작업을 시작합니다. 작업은 비동기로 실행되며 모델 비용이 발생합니다. 연속 Insights에서는 인사이트가 분류하는 대화마다 모델 비용도 발생합니다. 워크스페이스에 선택한 모델의 시크릿이 있어야 합니다. 작업이 성공하거나 실패할 때까지 최대 30분 동안 폴링하려면 `--wait`를 전달하세요. 표준 입력에서 파일을 읽으려면 `--config -`를 전달합니다.

연속 Insights에서는 인사이트가 자체 [샘플링 비율](insights.md#choose-runs)을 선택합니다. CLI로는 비율이나 Slack 업데이트를 설정할 수 없습니다. 대신 UI를 사용하세요.

```bash
langsmith insights create --project "<environment-tracer-session-name>" --config insights.json
langsmith insights create --project "<environment-tracer-session-name>" --config insights.json --wait
```

`insights run`은 설정을 바꾸지 않고 저장된 설정으로 새 작업을 시작합니다. 연속 Insights에서는 작업이 인사이트의 카테고리를 새로 고칩니다.

```bash
langsmith insights config list --project "<environment-tracer-session-name>"
langsmith insights config list --project "<environment-tracer-session-name>" --include-prebuilt
langsmith insights run <config-id> --project "<environment-tracer-session-name>" --wait
```

`insights list`는 상태와 카테고리 수가 포함된 작업 목록을 반환합니다. `insights get`은 핵심 요약, 강조된 트레이스, 카테고리별 통계를 추가합니다.

```bash
langsmith insights list --project "<environment-tracer-session-name>" --limit 5
langsmith insights get <insight-id> --project "<environment-tracer-session-name>"
```

`insights config update`는 같은 형식의 JSON 파일로 설정의 이름과 분석 설정을 교체합니다. 작업을 시작하지는 않습니다. 연속 Insights에서는 그때부터 분석하는 대화에 새 설정이 적용됩니다. 현재 값을 유지하려면 `description`이나 `schedule_cron`을 생략하고, 일정을 중지하려면 `schedule_cron`을 `null`로 설정하세요. `insights config delete`는 설정과 그 설정이 만든 모든 작업을 제거합니다. 연속 Insights에서는 새 트레이스 분류도 중지합니다.

```bash
langsmith insights config update <config-id> --project "<environment-tracer-session-name>" --config insights.json
langsmith insights config delete <config-id> --project "<environment-tracer-session-name>" --yes
```

### 샌드박스 관리하기

샌드박스 명령으로 스냅샷을 빌드하고, 샌드박스를 만들고, 명령을 실행하고, 대화형 콘솔을 열고, 샌드박스 안에서 실행 중인 서비스로 TCP 포트를 터널링할 수 있습니다.

전체 샌드박스 명령 레퍼런스는 [Sandbox CLI](https://docs.langchain.com/langsmith/sandbox-cli)를 참고하세요.

### MCP 서버 추적하기

!!! note

    LangSmith CLI `v0.6.0` 이상이 필요합니다.

`langsmith mcp proxy`는 서버를 바꾸지 않고 MCP 서버가 처리하는 각 도구 호출을 추적합니다. 서버 대신 프록시를 에이전트에 등록하세요. 에이전트는 stdio로 프록시와 통신하고, 프록시는 서버를 시작하거나 `--url`을 사용해 원격 서버로 전달하며, MCP 메시지를 변경 없이 통과시킵니다. 각 `tools/call`은 인수와 결과가 담긴 도구 실행이 되어 `--project`(기본값: `LANGSMITH_PROJECT`, 그다음 `default`)에 기록됩니다.

```bash
claude mcp add everything -- langsmith mcp proxy --project my-mcp -- npx -y @modelcontextprotocol/server-everything
langsmith mcp proxy --project my-mcp --url https://mcp.example.com/mcp --header "Authorization: Bearer $TOKEN"
```

`--header` 값은 `--url`로만 전송되고 LangSmith로는 절대 전송되지 않으며, LangSmith 자격 증명은 `--url`로 절대 전송되지 않습니다. 호스트가 `localhost`가 아니면 `--url`은 HTTPS를 사용해야 하고, 다른 호스트로의 리디렉션은 거부됩니다. 추적은 서버를 차단하지 않습니다. LangSmith 자격 증명이 없으면 프록시는 표준 오류로 경고하고 추적 없이 서버를 실행합니다.

!!! warning

    `--header` 값은 명령줄 인수이므로, 공유 컴퓨터의 다른 사용자가 프록시가 실행되는 동안 프로세스 목록에서 볼 수 있습니다. 공유 호스트에서는 수명이 긴 자격 증명을 이 방식으로 전달하지 마세요.

### 사용자 지정 앱 관리하기

`langsmith apps` 명령은 LangSmith 안에서 실행되고 LangSmith API를 호출하는 UI인 [사용자 지정 앱](custom-apps.md)의 뼈대를 만들고, 로컬에서 실행하고, 게시합니다.

전체 명령 목록은 [CLI 레퍼런스](custom-apps.md#cli-reference)를 참고하세요.

### 복구 비밀번호 해시하기

!!! note

    LangSmith CLI `v0.5.1` 이상이 필요합니다.

셀프 호스팅 [복구 관리자 로그인](https://docs.langchain.com/langsmith/self-host-sso-recovery)용 비밀번호 해시를 완전히 오프라인으로 생성합니다.

```bash
langsmith auth hash-password
```

이 명령은 터미널에 표시하지 않고 비밀번호와 확인 입력을 요청하며, `pbkdf2_sha256$<iterations>$<salt>$<hash>` 형식의 PBKDF2-SHA256 해시를 출력합니다. 로그인이나 API 키는 필요하지 않습니다.

스크립트에서 사용할 때는 대신 표준 입력으로 비밀번호를 전달합니다.

```bash
echo -n "$RECOVERY_PASSWORD" | langsmith auth hash-password --password-stdin
```

### LangSmith API 직접 호출하기

`api` 명령은 원시 LangSmith REST API를 감싼, 인증된 스크립트용 래퍼입니다. 위의 타입 지정 명령이 다루지 않는 엔드포인트에 사용하거나 셸 스크립트에서 JSON을 주고받을 때 유용합니다. `gh api`와 `curl`을 본떠 만들었습니다. 경로를 유일한 위치 인수로 전달하고, `-X`로 HTTP 메서드를 설정합니다(기본값은 `GET`). 인증 헤더(`x-api-key`, `x-tenant-id`)는 자동으로 삽입됩니다.

```bash
# GET (default method) — query string supported in the path
langsmith api sessions?limit=5

# Discover endpoints from the OpenAPI spec
langsmith api ls --tag datasets
langsmith api info GET sessions

# Typed JSON fields with -F (numbers, booleans, null, objects, arrays parsed as JSON)
# Method auto-promotes to POST when -F/-f/--input/--body is supplied
langsmith api runs/query -F session_id=abc -F limit=10

# String-typed fields with -f (always sent as a JSON string, even if numeric)
langsmith api datasets -f name=my-dataset -f description="QA pairs"

# Other HTTP methods via -X
langsmith api sessions/abc-123 -X DELETE

# Send a request body from a file or stdin
langsmith api datasets --input create-dataset.json
echo '{"name":"test"}' | langsmith api sessions --input -

# Force GET with fields — fields go to the query string instead of a body
langsmith api runs -X GET -F limit=5 -F session=abc

# Inspect response status + headers
langsmith api sessions --include

# Add custom headers
langsmith api sessions -H "Accept: text/csv"
```

주요 플래그:

| 플래그 | 짧은 형식 | 기본값 | 설명 |
|------|-------|---------|-------------|
| `--method` | `-X` | `GET` | HTTP 메서드 |
| `--field` | `-F` | — | `key=value` 형식의 타입 지정 JSON 필드. 반복 가능. 파일/표준 입력 값에는 `@<path>`나 `@-`를 사용합니다. |
| `--raw-field` | `-f` | — | `key=value` 형식의 문자열 JSON 필드. 반복 가능. |
| `--input` | — | — | 요청 본문으로 사용할 파일(표준 입력은 `-`) |
| `--body` | — | — | 원시 요청 본문(JSON 문자열, `@file` 또는 표준 입력을 나타내는 `@-`) |
| `--header` | `-H` | — | `Key:Value` 형식의 추가 헤더. 반복 가능. |
| `--include` | `-i` | `false` | 본문 앞에 응답 상태 줄과 헤더를 출력 |

`--input`과 `--body`는 함께 사용할 수 없습니다. 하위 명령 `langsmith api ls`와 `langsmith api info`는 캐시된 OpenAPI 명세에서 엔드포인트를 둘러보고 설명합니다. 다시 가져오려면 `--refresh`를 전달하세요.

## 필터 플래그

대부분의 `trace` 및 `run` 명령은 다음 필터를 공유합니다.

| 플래그 | 설명 | 예 |
|------|-------------|---------|
| `--project` | 에이전트 환경의 `tracer_session_name` | `--project "<environment-tracer-session-name>"` |
| `--limit, -n` | 최대 결과 수 | `-n 10` |
| `--offset` | 페이지네이션 오프셋 | `--offset 20` |
| `--last-n-minutes` | 7일 기본값 재정의 | `--last-n-minutes 60` |
| `--since` | ISO 타임스탬프 이후 | `--since 2024-01-15T00:00:00Z` |
| `--error` / `--no-error` | 오류 상태로 필터링 | `--error` |
| `--name` | 이름 검색(대소문자 구분 없음) | `--name ChatOpenAI` |
| `--run-type` | 실행 유형(`llm` 또는 `tool`) | `--run-type llm` |
| `--min-latency` / `--max-latency` | 초 단위 지연 시간 범위 | `--min-latency 2.5` |
| `--min-tokens` | 최소 총 토큰 수 | `--min-tokens 1000` |
| `--tags` | 쉼표로 구분한 태그(OR 논리) | `--tags prod,v2` |
| `--filter` | 원시 LangSmith 필터 DSL | `--filter 'eq(status, "error")'` |
| `--trace-ids` | 특정 트레이스 ID | `--trace-ids abc123,def456` |

**상세 플래그**: 응답에 포함할 필드를 제어합니다.

| 플래그 | 추가되는 내용 |
|------|------|
| `--include-metadata` | 상태, 소요 시간, 토큰, 비용 |
| `--include-io` | 입력, 출력, 오류 |
| `--include-feedback` | 피드백 통계 |
| `--full` | 위의 모든 항목 |
| `--show-hierarchy` | 전체 실행 트리(트레이스 전용) |
