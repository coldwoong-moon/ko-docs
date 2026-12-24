<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/tools/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구 구성

_기본 제공 도구, MCP 도구, Docker 기반 도구를 구성하기 위한 전체 레퍼런스입니다._

## 내장 도구

기본 제공 도구는 Docker Agent에 포함되어 있으며 외부 의존성이 필요 없습니다. 에이전트의 `toolsets` 목록에 `type`으로 추가하세요. 각 도구의 전용 페이지에서 전체 구성 옵션, 사용할 수 있는 작업, 예시를 다룹니다.

| 유형 | 설명 | 페이지 |
| --- | --- | --- |
| `file` | 개별 파일 읽기, 쓰기, 편집 | [파일](../../tools/file/index.md) |
| `filesystem` | 읽기, 쓰기, 목록 표시, 검색, 탐색 | [파일 시스템](../../tools/filesystem/index.md) |
| `git` | 읽기 전용 저장소 조사(status, log, 브랜치, show, blame) | [Git](../../tools/git/index.md) |
| `shell` | 셸 명령을 동기적으로 실행 | [셸](../../tools/shell/index.md) |
| `background_jobs` | 오래 실행되는 셸 명령 실행 및 관리 | [백그라운드 작업](../../tools/background-jobs/index.md) |
| `scheduler` | 지정한 시각이나 반복 간격으로 지시를 실행하도록 예약 | [스케줄러](../../tools/scheduler/index.md) |
| `environment` | OS와 확인된 셸 보고(읽기 전용, 인수 없음, 자동 승인) | [환경](../../tools/environment/index.md) |
| `datetime` | 모델이 선택한 형식과 시간대로 현재 날짜와 시간 제공(읽기 전용) | [날짜와 시간](../../tools/datetime/index.md) |
| `calculator` | 코드 실행 없이 정확한 산술 계산 | [계산기](../../tools/calculator/index.md) |
| `think` | 추론용 메모장 | [Think](../../tools/think/index.md) |
| `random` | 에이전트가 고른 경계(경계 포함) 안의 임의 정수 | [난수](../../tools/random/index.md) |
| `plan` | 다중 에이전트 협업을 위한 영구 공유 메모장 | [Plan](../../tools/plan/index.md) |
| `session_context` | 이전 세션을 컨텍스트로 참조(읽기 전용) | [세션 컨텍스트](../../tools/session_context/index.md) |
| `todo` | 작업 목록 관리 | [Todo](../../tools/todo/index.md) |
| `memory` | 영구 키-값 저장소(SQLite) | [메모리](../../tools/memory/index.md) |
| `tasks` | 세션 간에 공유되는 영구 작업 데이터베이스 | [Tasks](../../tools/tasks/index.md) |
| `fetch` | 텍스트/markdown/html로 출력하는 HTTP `GET` 요청 | [Fetch](../../tools/fetch/index.md) |
| `script` | 사용자 지정 셸 스크립트를 도구로 사용 | [스크립트](../../tools/script/index.md) |
| `lsp` | Language Server Protocol 통합 | [LSP](../../tools/lsp/index.md) |
| `api` | 사용자 지정 HTTP API 도구 | [API](../../tools/api/index.md) |
| `openapi` | OpenAPI 3.x 문서의 모든 작업을 도구로 가져오기 | [OpenAPI](../../tools/openapi/index.md) |
| `rag` | 인덱싱된 소스에 대한 검색 증강 생성 | [RAG](../../tools/rag/index.md) |
| `model_picker` | 에이전트가 턴마다 여러 모델 중에서 선택할 수 있게 하기 | [모델 선택기](../../tools/model-picker/index.md) |
| `user_prompt` | 대화형 사용자 입력 | [사용자 프롬프트](../../tools/user-prompt/index.md) |
| `open_url` | 사용자의 기본 브라우저에서 고정된 URL 열기 | [URL 열기](../../tools/open-url/index.md) |
| `transfer_task` | 하위 에이전트에 위임(자동 활성화) | [작업 이전](../../tools/transfer-task/index.md) |
| `background_agents` | 하위 에이전트 병렬 디스패치 | [백그라운드 에이전트](../../tools/background-agents/index.md) |
| `webhook` | 구성된 대상으로 재시도를 포함한 안정적인 알림 전송(Slack, Discord, Telegram, IFTTT, Teams, …) | [웹훅](../../tools/webhook/index.md) |
| `handoff` | 같은 구성에 있는 다른 에이전트로 로컬 대화 핸드오프(`handoffs:`로 자동 활성화) | [핸드오프](../../tools/handoff/index.md) |
| `a2a` | A2A 원격 에이전트 연결 | [A2A](../../tools/a2a/index.md) |
| `mcp_catalog` | Docker MCP Catalog의 원격 MCP 서버를 필요할 때 검색하고 활성화 | [MCP Catalog](../../tools/mcp-catalog/index.md) |

**예시:**

```yaml
toolsets:
  - type: filesystem
  - type: shell
  - type: background_jobs
  - type: think
  - type: todo
  - type: memory
    path: ./dev.db
```

## MCP 도구

[Model Context Protocol](https://modelcontextprotocol.io/)을 통해 외부 도구로 에이전트를 확장합니다. `mcp` 도구 세트에 대한 별도의 개요는 [MCP 도구 페이지](../../tools/mcp/index.md)를 참고하세요.

!!! tip "Tip"

    **재사용 가능한 MCP 정의**

    반복되는 MCP 서버 정의는 최상위 `mcps:` 섹션으로 끌어올리고 `{type: mcp, ref: <name>}`을 사용해 이름으로 참조할 수 있습니다. [재사용 가능한 MCP 서버](../overview/index.md#reusable-mcp-servers-mcps)를 참고하세요.

### Docker MCP(권장)

MCP Gateway를 통해 카탈로그 서버를 실행하려면 `ref: docker:<name>`을 사용합니다. 예시와 속성 레퍼런스는 [Docker MCP](../../tools/mcp/index.md#docker-mcp-recommended)를 참고하세요.

### 로컬 MCP(stdio)

로컬 하위 프로세스를 실행하려면 `command`, `args`, `env`를 사용합니다. 속성 레퍼런스는 [로컬 MCP](../../tools/mcp/index.md#local-mcp-stdio)를 참고하세요. 명령 바이너리는 [자동 설치](#auto-installing-tools)로 제공할 수 있습니다.

### 원격 MCP(Streamable HTTP / SSE)

호스팅된 MCP 서버나 Unix 소켓에 연결하려면 `remote.url`을 사용합니다. 속성 레퍼런스는 [원격 MCP](../../tools/mcp/index.md#remote-mcp-streamable-http--sse)를, OAuth 레시피와 공개 엔드포인트는 [원격 MCP 서버](../../features/remote-mcp/index.md)를 참고하세요.

## 도구 자동 설치

바이너리 명령이 필요한 MCP 또는 LSP 도구를 구성할 때, 시스템에 해당 명령이 아직 없으면 Docker Agent가 **자동으로 다운로드하고 설치**할 수 있습니다. 이때 CLI 도구 패키지를 선별해 모은 인덱스인 [aqua registry](https://github.com/aquaproj/aqua-registry)를 사용합니다.

### 동작 방식

1. `command`가 있는 도구 세트를 로드할 때 Docker Agent는 `PATH`에서 해당 명령을 사용할 수 있는지 확인합니다
2. 찾지 못하면 Docker Agent 도구 디렉터리(`~/.cagent/tools/bin/`)를 확인합니다
3. 그래도 찾지 못하면 aqua registry에서 명령을 조회하여 자동으로 설치합니다

### 명시적 패키지 참조

설치할 패키지를 정확히 지정하려면 `version` 속성을 사용합니다.

```yaml
toolsets:
  - type: mcp
    command: gopls
    version: "golang/tools@v0.21.0"
    args: ["mcp"]
  - type: lsp
    command: rust-analyzer
    version: "rust-lang/rust-analyzer@2024-01-01"
    file_types: [".rs"]
```

형식은 `owner/repo` 또는 `owner/repo@version`입니다. 버전을 생략하면 최신 릴리스를 사용합니다.

### 자동 감지

`version` 속성을 설정하지 않으면 Docker Agent는 aqua registry를 검색하여 명령 이름으로 패키지를 자동 감지하려고 시도합니다.

```yaml
toolsets:
  - type: mcp
    command: gopls  # auto-detected as golang/tools
    args: ["mcp"]
```

### 압축 해제 안전성

GitHub 릴리스 아카이브와 원시 바이너리는 루트가 고정된 파일 시스템 핸들을 통해 기록됩니다. 대상 경로는 `..`이나 심볼릭 링크를 통해 패키지 디렉터리를 벗어날 수 없으며, 압축 해제 중에 교체된 심볼릭 링크도 마찬가지입니다. 패키지 디렉터리 안에 머무는 상대 심볼릭 링크는 허용되고, 절대 심볼릭 링크는 거부됩니다.

### 체크섬 검증

aqua registry에 체크섬 매니페스트가 포함된 경우, 다운로드한 바이너리를 설치하기 전에 매니페스트와 대조하여 검증합니다. 검증 동작은 제공되는 체크섬 유형에 따라 다릅니다.

- **강력한 체크섬(sha256, sha512 등)**: 바이너리를 설치하기 전에 검증합니다. 다운로드한 아카이브가 일치하지 않으면 설치를 중단하고 오류를 반환합니다(fail closed).
- **지원되지 않거나 약한 체크섬 유형(예: md5, sha1)**: 경고와 함께 건너뛰며, 검증 없이 설치를 진행합니다.
- **매니페스트 없음**: 레지스트리 항목에 제공되는 체크섬이 없으면 검증 없이 바이너리를 설치합니다.

### version_overrides 해석

자동 설치 프로그램은 aqua registry의 **`version_overrides`** 항목을 올바르게 해석합니다. 많은 일반적인 도구(예: `fzf`)는 다운로드 URL과 체크섬을 포함한 패키지 구성을 레지스트리 항목의 최상위 수준이 아니라 `version_overrides` 아래에 둡니다. 이전에는 이러한 도구의 설치가 아무 메시지 없이 실패했지만, 이제는 올바르게 처리됩니다.

### 자동 설치 비활성화

**도구 세트별**: `version`을 `"false"` 또는 `"off"`로 설정합니다.

```yaml
toolsets:
  - type: mcp
    command: my-custom-server
    version: "false"
```

**전역**: `DOCKER_AGENT_AUTO_INSTALL` 환경 변수를 설정합니다.

```bash
export DOCKER_AGENT_AUTO_INSTALL=false
```

### 환경 변수

| 변수                         | 기본값             | 설명                                             |
| ---------------------------- | ------------------ | ------------------------------------------------ |
| `DOCKER_AGENT_AUTO_INSTALL`  | (활성화됨)         | 모든 자동 설치를 비활성화하려면 `false`로 설정   |
| `DOCKER_AGENT_TOOLS_DIR`     | `~/.cagent/tools/` | 설치된 도구의 기본 디렉터리                      |
| `GITHUB_TOKEN`               | 없음                | API 속도 제한을 높이기 위한 GitHub 토큰(선택 사항) |

설치된 바이너리는 `~/.cagent/tools/bin/`에 저장되고 캐시되므로 한 번만 다운로드됩니다.

!!! tip "Tip"

    자동 설치는 Go 패키지(`go install` 사용)와 GitHub 릴리스 바이너리(아카이브 다운로드 사용)를 모두 지원합니다. 어떤 방법을 사용할지는 aqua registry 메타데이터가 결정합니다.

## 도구 세트 수명 주기

오래 실행되는 도구 세트, 즉 로컬 MCP 서버(stdio), 원격 MCP 서버(Streamable HTTP / SSE), LSP 서버는 단일 슈퍼바이저가 관리합니다. 슈퍼바이저는 이들이 충돌하거나, 타임아웃되거나, 세션이 끊어지면 자동으로 다시 연결할 수 있습니다. 도구 세트의 `lifecycle` 블록을 사용하면 도구 세트별로 이 슈퍼바이저를 조정할 수 있습니다. 이 블록은 모든 `type: mcp` 및 `type: lsp` 도구 세트에 적용됩니다.

가장 간단한 조정 방법은 프리셋을 고르는 `profile`입니다.

| 프로필 | 자동 재시작 | 사용 사례 |
| --- | --- | --- |
| `resilient` | 예 | 기본값. 연결이 끊어지면 지수 백오프를 적용하며, 도구 세트를 사용할 수 없어도 에이전트는 계속 실행됩니다. Docker Agent의 기존 동작과 같습니다. |
| `strict` | 아니요 | 빠른 실패(fail-fast). 도구 세트를 필수로 표시합니다. 누락된 의존성을 심각한 오류로 처리해야 하는 CI / 헤드리스 실행을 위한 것입니다. |
| `best-effort` | 아니요 | 한 번만 시도하고 재시도하지 않습니다. 불안정성이 재시작 루프로 확대되면 안 되는 실험적인 MCP에 적합합니다. |

```yaml
toolsets:
  - type: mcp
    ref: docker:duckduckgo
    lifecycle:
      profile: resilient   # default; shown here for clarity

  - type: lsp
    command: gopls
    file_types: [".go"]
    lifecycle:
      profile: strict

  - type: mcp
    ref: docker:openbnb-airbnb
    lifecycle:
      profile: best-effort
```

### 기본값 조정

`lifecycle`에 설정한 필드는 프로필 프리셋을 재정의하므로 조합해서 사용할 수 있습니다. 프로필을 고른 다음 필요한 항목만 재정의하세요.

```yaml
toolsets:
  - type: mcp
    command: docker
    args: ["mcp", "gateway"]
    lifecycle:
      profile: resilient
      max_restarts: 10        # keep trying longer than the default of 5
      backoff:
        initial: 500ms
        max: 1m
        multiplier: 2
        jitter: 0.2           # 20% random offset to avoid thundering-herd retries
```

| 속성 | 유형 | 설명 |
| --- | --- | --- |
| `profile` | string | `resilient`(기본값), `strict`, `best-effort` 중 하나. 다른 모든 필드의 기본값을 정합니다. |
| `restart` | string | 연결이 끊어진 후 슈퍼바이저가 다시 연결해야 하는 시점: `never`, `on_failure`(기본값) 또는 `always`. **원격** MCP 도구 세트(Streamable HTTP / SSE)의 경우 유휴 타임아웃으로 닫힌 연결이 원활하게 다시 연결되도록 `on_failure`가 자동으로 `always`로 승격됩니다. `never`는 그대로 적용됩니다. |
| `max_restarts` | int | 도구 세트가 `Failed`로 표시되기 전까지의 최대 연속 재시작 시도 횟수. `0`은 프로필 기본값(5)을 사용하고, `-1`은 무제한을 의미합니다. |
| `backoff.initial` | duration | 시도 사이의 첫 대기 시간(Go duration: `500ms`, `1s`, …). 기본값: `1s`. |
| `backoff.max` | duration | 시도 사이 대기 시간의 상한. 기본값: `32s`. |
| `backoff.multiplier` | number | 시도할 때마다 적용되는 배수. 기본값: `2`. |
| `backoff.jitter` | number | 계산된 지연 시간 중 균등 무작위 오프셋으로 적용되는 비율(0..1). `0`은 지터를 비활성화합니다(기본값). |
| `required` | boolean | 도구 세트를 필수로 표시합니다. 현재는 정보 제공용이며, 향후 즉시 시작 단계가 도입되면 필수 도구 세트가 Ready에 도달할 수 없을 때 에이전트 시작을 거부합니다. `strict`에서는 기본값이 `true`이고, 그 외에는 `false`입니다. |
| `startup_timeout` | duration | 최초 연결+초기화 시간의 상한. v1.94.0부터 강제됩니다. 만료되면 도구 세트는 중지된 상태로 유지되고 런타임이 다음 턴에 재시도합니다. |
| `call_timeout` | duration | 재연결 후 재시도 한 번을 포함한 개별 도구 호출 시간의 상한. 강제됩니다. 만료되면 호출이 취소되고 모델에 도구 오류로 표시되며, 취소는 서버로 전파됩니다. `0`/미설정은 타임아웃이 없음을 의미합니다. 명시적으로 설정해야만 적용되며 프로필 기본값은 없습니다. |

!!! note "Note"

    **`required`는 아직 강제되지 않습니다**

    스키마가 이 필드의 유효성을 검사하고 슈퍼바이저가 저장하지만, 아직 이 값에 따라 동작하는 코드 경로는 없습니다. 지금 작성한 구성 파일이 계획된 즉시 시작 단계가 도입된 후에도 계속 작동하도록 미리 문서화해 둔 것입니다. `strict` 프로필을 고르면 향후 버전과도 호환되며, 그때 `required=true`가 자동으로 강제되기 시작합니다.

### 런타임에 도구 세트 검사 및 재시작

TUI는 두 가지 슬래시 명령으로 슈퍼바이저를 제공합니다.

- `/tools`: 통합 도구 대화 상자입니다. 위쪽 섹션에는 현재 에이전트의 모든 도구 세트가 수명 주기 상태(`Stopped`, `Starting`, `Ready`, `Degraded`, `Restarting`, `Failed`), 재시작 횟수, 마지막 오류와 함께 나열되고, 아래쪽 섹션에는 에이전트가 호출할 수 있는 모든 도구가 범주별로 나열됩니다. 이 명령 하나로 "에이전트가 무엇을 할 수 있는가?"와 "성능이 저하된 것이 있는가?"에 모두 답할 수 있습니다.
- `/toolset-restart <name>`: 슈퍼바이저가 지정한 도구 세트에 강제로 다시 연결하게 합니다. OAuth를 완료한 후, 원격 MCP 서버가 다시 배포되었을 때, 또는 `gopls` 같은 LSP가 멈췄을 때 유용합니다.

전체 슬래시 명령 목록은 [TUI 레퍼런스](../../features/tui/index.md)를 참고하세요.

전체 수명 주기 구성 예시는 [`examples/lifecycle.yaml`](https://github.com/docker/docker-agent/blob/main/examples/lifecycle.yaml)을 참고하세요.

## TOON으로 인코딩된 도구 출력

많은 MCP 서버는 컨텍스트 예산을 많이 소모하는 장황한 JSON 응답을 반환합니다. 도구 세트의 `toon` 필드는 일치하는 도구의 최상위 JSON 객체 출력을 모델에 표시하기 전에 간결하고 모델 친화적인 키/값 형식인 [TOON](https://github.com/alpkeskin/gotoon)으로 투명하게 다시 인코딩합니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    toon: ".*"          # toonify every tool from this MCP server
  - type: mcp
    command: my-server
    toon: "list_.*,get_.*" # only toonify list_/get_ tools
```

| 속성     | 유형   | 설명 |
| -------- | ------ | ----------- |
| `toon`   | string | 최상위 JSON 객체 출력을 TOON으로 다시 인코딩할 도구 이름과 일치하는 정규식을 쉼표로 구분한 목록. 최상위 배열, null이 아닌 스칼라, 잘못된 JSON, 일치하지 않는 출력은 변경 없이 전달됩니다. 일치하는 도구가 JSON `null`을 반환하면 현재는 빈 출력이 생성됩니다. |

도구의 출력이 유효한 JSON이 아니면 변경 없이 반환됩니다. TOON 인코딩은 가능한 범위에서만 수행되며(best-effort), 일반 텍스트를 출력하는 도구를 망가뜨리지 않습니다.

!!! note "Note"

    **TOON을 사용해야 하는 경우**

    TOON은 레코드 배열이 들어 있는 객체를 포함하여 JSON 객체를 반환하는 MCP 도구의 페이로드 크기를 줄일 수 있습니다. 최상위 배열은 현재 변경 없이 전달됩니다. 스키마가 규칙적일 때 가장 효과적이며, 깊게 중첩되거나 형태가 제각각인 일회성 응답에서는 효과가 덜할 수 있습니다.

## 도구 세트별 모델 라우팅

도구 세트의 `model` 필드는 해당 도구 세트의 도구가 결과를 반환한 후 **다음 턴**에 호출할 LLM을 재정의합니다. 이를 통해 추론에는 에이전트의 기본 모델을 유지하면서 간단한 도구 결과(파일 읽기, 지식 베이스 조회, 셸 표준 출력)는 더 저렴하거나 빠른 모델로 처리할 수 있습니다.

```yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-4-5
  fast:
    provider: anthropic
    model: claude-haiku-4-5

agents:
  root:
    model: primary
    toolsets:
      - type: filesystem
        model: fast            # process file reads with the fast model
      - type: shell
        model: fast            # ditto for shell stdout
      - type: mcp
        ref: docker:github-official
        model: openai/gpt-4o-mini  # inline provider/model also works
```

| 속성     | 유형   | 설명 |
| -------- | ------ | ----------- |
| `model`  | string | 이 도구 세트의 도구 결과를 처리하는 LLM 턴에 사용할 모델. `models:` 섹션의 이름이나 인라인 `provider/model`(예: `openai/gpt-4o-mini`)을 지정합니다. 재정의는 **일회성**이며, 이후 턴은 에이전트의 기본 모델로 돌아갑니다. |

한 턴의 여러 도구 호출이 서로 다른 `model` 재정의를 가진 도구 세트에서 나온 경우, 런타임은 재정의가 설정된 **첫 번째** 도구 호출의 값을 선택합니다. 전체 구성은 [`examples/per_tool_model_routing.yaml`](https://github.com/docker/docker-agent/blob/main/examples/per_tool_model_routing.yaml)을 참고하세요.

## 도구 필터링

도구 세트는 많은 도구를 노출할 수 있습니다. 에이전트에 필요한 도구만 허용 목록에 넣으려면 `tools` 속성을 사용합니다. MCP뿐만 아니라 모든 도구 세트 유형에서 작동합니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    tools: ["list_issues", "create_issue", "get_pull_request"]
  - type: filesystem
    tools: ["read_file", "search_files_content"]
  - type: shell
    tools: ["shell"]
```

!!! tip "Tip"

    도구를 필터링하면 에이전트 성능이 향상됩니다. 도구가 적을수록 모델이 어떤 도구를 사용할지 덜 혼동합니다.

## 도구 지침

도구 세트를 로드할 때 주입되는 컨텍스트별 지침을 추가합니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    instruction: |
      Use these tools to manage GitHub issues.
      Always check for existing issues before creating new ones.
      Label new issues with 'triage' by default.
```

기본적으로 `instruction:` 필드는 도구 세트의 기본 제공 지침(있는 경우)을 **대체**합니다. 기본 제공 지침을 유지하면서 그 위에 자체 규칙을 추가하려면 지침 텍스트의 아무 위치에나 `{ORIGINAL_INSTRUCTIONS}` 자리표시자를 포함하세요. 런타임에 도구 세트의 기본 지침으로 확장됩니다.

```yaml
toolsets:
  # Enrich: keep built-in instructions, then add your own rules
  - type: filesystem
    instruction: |
      {ORIGINAL_INSTRUCTIONS}

      ## Project-specific rules
      - Never modify files outside the `src/` directory.
      - Always create a backup before overwriting a file.

  # Enrich: prepend your rules before the built-in instructions
  - type: shell
    instruction: |
      Important: only run commands inside the project root.
      {ORIGINAL_INSTRUCTIONS}

  # Replace: omit the placeholder to discard built-in instructions entirely
  - type: mcp
    ref: docker:github-official
    instruction: |
      Only read GitHub issues. Never create, edit, or close anything.
```

세 가지 패턴을 한눈에 보면 다음과 같습니다.

| 패턴 | 설명 |
| --- | --- |
| `{ORIGINAL_INSTRUCTIONS}` 다음에 사용자 텍스트 | 기본 지침 뒤에 규칙 추가 |
| 사용자 텍스트 다음에 `{ORIGINAL_INSTRUCTIONS}` | 기본 지침 앞에 규칙 추가 |
| 자리표시자 없음 | 기본 지침을 완전히 대체 |

전체 예시는 [`examples/toolset_instructions.yaml`](https://github.com/docker/docker-agent/blob/main/examples/toolset_instructions.yaml)을 참고하세요.

## 지연된 도구 로드

필요할 때 도구를 로드하여 에이전트 시작 속도를 높입니다. 도구 세트를 지연 로드하면 해당 도구가 지연 등록됩니다. 즉, 에이전트가 도구 중 하나를 처음 호출할 때까지 도구 서버 프로세스가 시작되지 않습니다. 시작 시간이 중요한 대규모 도구 세트(예: 도구가 수백 개인 MCP 서버)에 유용합니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    defer: true
  - type: mcp
    ref: docker:slack
    defer: true
  - type: filesystem
```

또는 도구 세트 안의 특정 도구만 지연 로드할 수도 있습니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    defer:
      - "list_issues"
      - "search_repos"
```

`defer`가 도구 이름 목록이면 해당 도구만 지연 로드되고, 도구 세트의 다른 모든 도구는 즉시 로드됩니다. `defer: true`로 설정하면 도구 세트 전체가 지연 로드됩니다.

### `search_tool`로 도구 검색

도구 세트 전체가 지연 로드되면(`defer: true`), 지연된 도구 세트는 에이전트에 두 가지 기본 제공 도구를 노출합니다.

- **`search_tool`**: 사용할 수 있는 지연된 도구를 키워드로 검색합니다. 검색은 도구 이름과 설명 모두에 **퍼지 매칭**을 사용합니다. 쿼리의 모든 문자가 대상 문자열에 순서대로 나타나야 하지만 반드시 인접할 필요는 없으므로, `"crfil"` 같은 쿼리는 `"create_file"`과 일치합니다. 일치하는 도구 이름 목록을 설명과 함께 반환합니다.
- **`add_tool`**: 검색한 도구를 이름으로 활성화하여 사용할 수 있게 합니다.

이러한 도구를 사용하면 에이전트가 모든 도구를 미리 활성화하지 않고도 필요할 때 대규모 도구 세트를 탐색할 수 있습니다.

전체 예시는 [`examples/deferred.yaml`](https://github.com/docker/docker-agent/blob/main/examples/deferred.yaml)을 참고하세요.

### 공급자 네이티브 도구 검색(OpenAI)

이를 지원하는 OpenAI 모델에서는 지연된 카탈로그를 OpenAI가 호스팅하는 [도구 검색](https://developers.openai.com/api/docs/guides/tools-tool-search)으로 대신 검색할 수 있습니다. `provider_opts.native_tool_search`로 모델별로 활성화합니다.

```yaml
models:
  gpt:
    provider: openai
    model: gpt-5.6-sol
    provider_opts:
      native_tool_search: true
```

그러면 지연된 모든 도구가 서버에서 실행되는 `tool_search` 도구와 함께 `defer_loading: true`로 API에 선언되므로, 모델은 `search_tool`/`add_tool` 왕복 없이 지연된 도구를 직접 검색하고 호출합니다. `search_tool`과 `add_tool`은 계속 사용할 수 있습니다. 도구 세트의 `tools`, `read_only`, 스킬 허용 목록은 일반 도구와 똑같이 카탈로그에 적용되며, 권한도 마찬가지입니다.

지원하지 않는 모델(지연된 도구를 지원하는 `openai` 모델만 해당되며, `chatgpt` 공급자와 사용자 지정 `base_url`을 사용하는 `openai`를 포함한 OpenAI 호환 엔드포인트는 해당되지 않음), Chat Completions 요청, 이 옵션이 없는 폴백 모델에서는 옵션이 무시되고 기존 동작이 유지됩니다. `code_mode_tools`를 사용하는 에이전트는 기존 동작을 유지합니다. 래핑된 도구는 `run_tools_with_javascript`를 통해 접근할 수 있고, todo 도구와 반복 가능한 도구는 계속 직접 호출할 수 있습니다.

네이티브 검색은 암호화된 추론을 포함하여 순서가 있는 응답 재생도 활성화합니다. 네이티브 전용 워크플로에서는 에이전트에게 `search_tool`/`add_tool`보다 네이티브 도구 검색을 우선하도록 지시하세요. 이러한 도구는 폴백 모델을 위해 계속 사용할 수 있습니다.

전체 예시는 [`examples/deferred_native_tool_search.yaml`](https://github.com/docker/docker-agent/blob/main/examples/deferred_native_tool_search.yaml)을 참고하세요.

## 종합 예시

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Full-featured developer assistant
    instruction: You are an expert developer.
    toolsets:
      # Built-in tools
      - type: filesystem
      - type: shell
      - type: think
      - type: todo
      - type: memory
        path: ./dev.db
      - type: user_prompt
      # LSP for code intelligence
      - type: lsp
        command: gopls
        file_types: [".go"]
      # Custom scripts
      - type: script
        shell:
          run_tests:
            description: Run the test suite
            cmd: task test
          lint:
            description: Run the linter
            cmd: task lint
      # Custom API tool
      - type: api
        api_config:
          name: get_status
          method: GET
          endpoint: "https://api.example.com/status"
          instruction: Check service health
      # Docker MCP tools
      - type: mcp
        ref: docker:github-official
        tools: ["list_issues", "create_issue"]
      - type: mcp
        ref: docker:duckduckgo
      # Remote MCP
      - type: mcp
        remote:
          url: "https://internal-api.example.com/mcp"
          transport_type: "streamable"
          headers:
            Authorization: "Bearer ${env.INTERNAL_TOKEN}"
```

!!! warning "Warning"

    **도구 세트 순서가 중요합니다**

    여러 도구 세트가 같은 이름의 도구를 제공하면 첫 번째 도구 세트가 우선합니다. 도구 세트의 순서를 의도에 맞게 정하세요.
