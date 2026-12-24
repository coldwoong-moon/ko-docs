<!-- 원문: https://docs.docker.com/ai/docker-agent/features/cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI 레퍼런스

_모든 Docker Agent 명령줄 명령과 플래그의 전체 레퍼런스입니다._

!!! tip "Tip"

    **구성이 필요 없습니다**

    구성 인수 없이 `docker agent run`을 실행하면 현재 디렉터리에 `docker-agent.yaml`, `docker-agent.yml`, `docker-agent.hcl`이 있을 때 그 파일을 사용합니다. 없으면 빠른 실험에 알맞은 기본 제공 에이전트를 사용합니다.

## 명령

### `docker agent run`

에이전트 구성(`.yaml`, `.yml`, `.hcl`)으로 대화형 TUI를 실행합니다.

```bash
$ docker agent run [config] [message...] [flags]
```

| 플래그 | 설명 |
| --- | --- |
| `-a, --agent <name>` | 구성에 있는 특정 에이전트를 실행합니다 |
| `--yolo` | 도구 호출을 자동 승인합니다(명시적으로 거부된 경우 제외). `--safety autonomous`의 이전 별칭입니다. |
| `--safety <mode>` | 도구 승인의 안전 모드입니다. `strict`(모든 것을 물어봄), `balanced`(안전한 호출을 자동 승인), `restricted`(안전한 호출은 자동 승인하고 나머지는 거부하며, 무인 실행을 위해 실패 시 차단), `autonomous`(모든 것을 승인) 중 하나입니다. 둘 다 지정하면 `--yolo`보다 우선합니다. 이 플래그가 없으면 별칭/사용자 구성의 기본값, 그다음 에이전트 YAML의 `agents.<name>.safety` / `runtime.safety` 순으로 모드를 정합니다. 재개한 세션은 `--safety`/`--yolo`를 명시적으로 전달하지 않는 한 저장된 모드를 유지합니다. [안전 모드](../../configuration/permissions/index.md#safety-modes)를 참고하세요. |
| `--model <ref>` | 모델을 재정의합니다. 모든 에이전트에는 `provider/model`을, 특정 에이전트에는 `agent=provider/model`을 사용합니다. 여러 재정의는 쉼표로 구분합니다. 인라인 재정의는 공급자가 명시된 구체적인 모델이 구성되어 있을 때만 각 에이전트의 명시적인 `parallel_tool_calls` 설정을 상속합니다. 기존의 이름 있는 대상은 설정이 생략된 경우를 포함해 모든 호출에서 그대로 우선합니다. 하네스, 라우터, 합금(alloy)/쉼표 목록, `first_available`, 공급자가 없는 모델, 확인되지 않은 원본 모델은 이 설정을 상속하지 않습니다. |
| `--session <id>` | 이전 세션을 재개합니다. 상대 참조를 지원합니다(`-1` = 생성 시각 기준 최신, `-2` = 두 번째 최신, … 마지막 사용 순서가 아닌 생성 순서). 아직 존재하지 않는 ID를 명시하면 그 ID로 세션을 생성하므로, 감독 프로세스가 세션 ID를 미리 정해 두고 여러 실행에서 재사용할 수 있습니다. |
| `-s, --session-db <path>` | SQLite 세션 데이터베이스의 경로입니다(기본값은 `<data-dir>/session.db`이므로, `--data-dir`을 설정하지 않으면 `~/.cagent/session.db`) |
| `--session-read-only` | TUI를 읽기 전용 모드로 엽니다. 대화 기록은 표시되지만 LLM에 새 메시지를 보낼 수 없습니다. `--exec`와 함께 사용할 수 없습니다. |
| `--prompt-file <path>` | 파일 내용을 추가 시스템 컨텍스트로 포함합니다(반복 가능) |
| `--attach <path>` | 첫 메시지에 이미지 파일을 첨부합니다 |
| `--dry-run` | 아무것도 실행하지 않고 에이전트를 초기화합니다(구성의 유효성을 검사할 때 유용) |
| `--remote <addr>` | 에이전트를 로컬에서 실행하는 대신 지정한 주소의 원격 런타임을 사용합니다. `--sandbox`, `--worktree`, `--worktree-pr`, `--worktree-base`, `--session`, `--session-db`, `--record`, `--fake`와 함께 사용할 수 없습니다. 원격 런타임은 자체 세션 저장소와 실행 환경을 소유하므로 이러한 로컬 전용 사항은 적용되지 않습니다. |
| `--remote-auth-token <token>` | `--remote`에 사용할 Bearer 토큰입니다. 기본값은 `DOCKER_AGENT_REMOTE_AUTH_TOKEN`이며, 플래그가 우선합니다. 토큰이 명령줄 인수에 드러나지 않도록 환경 변수를 권장합니다. |
| `--listen <addr>` | 외부 프로세스가 실행 중인 TUI를 조종할 수 있도록(후속 메시지 전송, 이벤트 스트리밍, 제목 읽기) 이 실행의 제어 영역을 HTTP로 노출합니다. `host:port` 또는 `unix://`, `npipe://`, `fd://`를 받습니다. `docker agent run --help`에는 표시되지 않습니다. 안정적이지만 일상적으로 쓰기보다는 고급/자동화용 플래그이기 때문입니다. 전체 안내는 [API 서버](../api-server/index.md#listen) 가이드를 참고하세요. |
| `--session-workingdir-root <path>` | `--listen` 제어 영역으로 생성한 세션의 `working_dir`을 이 디렉터리와 그 하위 디렉터리로 제한합니다(기본값: 제한 없음. 정리된 호스트 디렉터리는 모두 허용되지만 `..`이 포함된 원시 값은 거부됨). 다른 사용자가 제어 영역에 접근할 수 있을 때 권장합니다. `--listen`처럼 `--help`에 표시되지 않습니다. |
| `--lean` | 대체 화면을 쓰지 않는 단순화된 TUI를 사용합니다. 기본 전체 화면 TUI와 달리 일반 터미널 버퍼 안에 인라인으로 렌더링하므로 대체 화면을 원하지 않는 환경(예: tmux 창, tty가 있는 CI, 로그에 적합한 파이프라인)에서 유용합니다. 전체 TUI와 마찬가지로 채팅이 비어 있으면 시작할 때 ASCII 아트 배너를 표시합니다([사용자 설정](../../configuration/user-settings/index.md)의 `show_banner`로 구성 가능). |
| `--app-name <name>` | TUI에 표시되는 애플리케이션 이름 레이블(상태 표시줄, 창 제목, "/exit" 알림)을 재정의합니다. |
| `--sidebar` | 사이드바 표시 여부를 제어합니다. `--sidebar=false`로 설정하면 사이드바를 숨기고 Ctrl+B 전환을 비활성화합니다(기본값: `true`). |
| `--disable-commands <list>` | TUI에서 특정 슬래시 명령을 숨기고 비활성화합니다. 쉼표로 구분한 명령 이름 목록을 받습니다(앞의 슬래시는 선택 사항이며 대소문자를 구분하지 않음). 예: `--disable-commands="/cost,/eval,/model"`. |
| `--theme <name>` | 이름으로 TUI 테마를 미리 선택합니다. `auto`를 지정하면 터미널의 밝은/어두운 배경을 따릅니다(사용자 구성의 테마를 재정의하며, 대화형 TUI 밖에서는 무시됨) |
| `--on-event <type>=<cmd>` | 지정한 유형의 이벤트가 발생하면 셸 명령을 실행합니다(`*=<cmd>`는 모든 이벤트와 일치). 반복할 수 있습니다. |
| `--json` | 결과를 줄바꿈으로 구분된 JSON으로 출력합니다(`--exec`와 함께 사용). `--last`와 함께 쓰면 최종 답변만 JSON 값으로 출력합니다 |
| `--last` | 모든 턴이 끝난 뒤 에이전트의 최종 답변만 출력합니다(`--exec` 필요). 사고 과정, 도구 호출/결과, 중간 응답은 생략합니다 |
| `--hide-tool-calls` | 출력에서 도구 호출을 숨깁니다 |
| `--hide-tool-results` | 출력에서 도구 호출 결과를 숨깁니다 |
| `--sandbox` | `sbx`를 사용해 샌드박스 모드로 에이전트를 실행합니다([샌드박스](../../configuration/sandbox/index.md) 참고) |
| `--cloud` | 호스트의 파일/구성/자격 증명을 업로드하지 않고 새 클라우드 샌드박스에서 실행합니다. `--sandbox`를 포함합니다. [클라우드 샌드박스 모드](../../configuration/sandbox/index.md#cloud-sandboxes)를 참고하세요. |
| `--sandbox-kit`, `--kit`, `--kit-arg` | sbx 워크로드와 믹스인을 선택하고 키트 인수를 전달합니다. sbx를 통해 키트 v3를 지원합니다. |
| `--sandbox-ttl` | 클라우드 샌드박스의 수명으로, 기본값은 `1h`입니다. 만료되거나 에이전트가 종료되면 중지됩니다. |
| `--template <image>` | 샌드박스의 템플릿 이미지입니다(기본값: `docker/docker-agent-sbx-templates:latest`) |
| `--no-kit` | [자동 키트](../../configuration/sandbox/index.md#auto-kit)를 비활성화합니다. 스킬이나 프롬프트 파일을 샌드박스에 준비해 두지 않습니다 |
| `--agent-picker [refs]` | 실행 전에 에이전트를 둘러보고 선택할 수 있는 전체 화면 대화형 선택기를 표시합니다. 표시할 에이전트 참조를 쉼표로 구분한 목록으로 받을 수 있습니다(기본값은 기본 제공 `default` 및 `coder` 에이전트와 `~/.agents`에서 찾은 모든 에이전트 구성). 화살표 키로 이동하고, `?`로 YAML 미리 보기 패널을 전환하며, `l`(또는 마우스 클릭)로 **Lean Mode** 확인란을 전환해 간결한 TUI로 실행합니다. `b`(또는 **[ Open Board ]** 클릭)는 에이전트를 실행하는 대신 칸반 보드(`docker agent board`)를 열고, Enter로 확정합니다. `--exec` 또는 TTY가 아닌 모드에서는 사용할 수 없습니다. |
| `-w, --worktree [name]` | 작업 디렉터리의 새 git 워크트리에서 에이전트를 실행해 변경 사항을 현재 체크아웃과 격리합니다. 이름을 지정할 수 있으며(`--worktree=my-feature`), 지정하지 않으면 이름이 생성됩니다. 작업 디렉터리가 git 저장소 안에 있어야 합니다. 셸을 포함한 모든 도구가 워크트리 안에서 실행됩니다. `--working-dir`과 함께 쓰면 다른 저장소에서 브랜치를 만들 수 있고, `--session`과 함께 쓰면 나중에 같은 워크트리에서 재개할 수 있습니다. `--remote`나 `--sandbox`와 함께 사용할 수 없습니다. 세션이 끝나면 깨끗한 워크트리는 자동으로 제거되고, 작업이 남아 있는 워크트리는 유지할지 제거할지 묻습니다(`--exec`에서는 묻지 않음). |
| `--worktree-base <ref>` | 현재 `HEAD` 대신 `<ref>`(브랜치, 태그, 커밋 또는 `origin/main` 같은 원격 추적 참조)에서 `--worktree`의 브랜치를 만듭니다. 원격 추적 참조는 먼저 페치하므로 워크트리가 최신 원격 상태에서 시작합니다. `--worktree`가 필요하며 `--worktree-pr`, `--remote`, `--sandbox`와 함께 사용할 수 없습니다. |
| `--worktree-pr <number\|url>` | 기존 GitHub 풀 리퀘스트(PR 번호, `#123` 또는 PR URL)를 체크아웃한 git 워크트리에서 에이전트를 실행합니다. PR의 브랜치를 이어서 작업하므로 커밋이 그 브랜치로 푸시됩니다. [GitHub CLI](https://cli.github.com/)(`gh`)가 필요합니다. `--worktree`, `--remote`, `--sandbox`와 함께 사용할 수 없습니다. |
| `--working-dir <path>` | 세션의 작업 디렉터리를 설정합니다(도구와 상대 경로에 적용). 전체 TUI에서는 명시적으로 지정한 경로가 새 세션(`/new`, Ctrl+T, `+` 버튼)의 기본 디렉터리도 됩니다. `/new <dir>`은 한 세션에 대해서만 이를 재정의합니다 |
| `--env-from-file <path>` | 파일에서 환경 변수를 불러옵니다(반복 가능) |
| `--flavor <name>` | 구성의 `flavors` 섹션에 정의된 YAML 패치인 구성 플레이버를 활성화합니다(반복 가능하며 순서대로 적용). [플레이버](../../configuration/flavors/index.md)를 참고하세요. |
| `--code-mode-tools` | JavaScript로 다른 도구를 호출하는 단일 도구를 제공합니다(코드 모드 도구를 전역으로 강제) |
| `--models-gateway <addr>` | 모델 및 평가기 트래픽을 게이트웨이를 통해 라우팅합니다. Docker Desktop 로그인은 HTTPS `docker.com` 게이트웨이에만 필요하며, 루프백 및 서드파티 게이트웨이에는 Docker 토큰이 필요 없습니다. `DOCKER_AGENT_MODELS_GATEWAY`(이전 이름 `CAGENT_MODELS_GATEWAY`) 환경 변수도 읽습니다. |
| `--hook-pre-tool-use <cmd>` | 도구 사용 전 훅 명령을 추가합니다(반복 가능). [훅](../../configuration/hooks/index.md)을 참고하세요. |
| `--hook-post-tool-use <cmd>` | 도구 사용 후 훅 명령을 추가합니다(반복 가능) |
| `--hook-session-start <cmd>` | 세션 시작 훅 명령을 추가합니다(반복 가능) |
| `--hook-session-end <cmd>` | 세션 종료 훅 명령을 추가합니다(반복 가능) |
| `--hook-on-user-input <cmd>` | 사용자 입력 시 훅 명령을 추가합니다(반복 가능) |
| `--hook-stop <cmd>` | 모델이 응답을 마쳤을 때 실행되는 중지 훅 명령을 추가합니다(반복 가능) |
| `--fake <path>` | 카세트 파일에서 AI 응답을 재생합니다(테스트용). `--record`와 함께 사용할 수 없습니다. |
| `--fake-stream [ms]` | `--fake`로 재생할 때 청크 사이에 지연을 두어 스트리밍을 흉내 냅니다(값 없이 지정하면 기본값은 15ms). |
| `--record [path]` | AI API 상호작용을 카세트 파일에 기록하고 세션에서 TUI e2e 테스트를 생성합니다(경로를 지정하지 않으면 파일 이름을 자동 생성). `--models-gateway`가 구성되어 있으면 이를 거쳐 라우팅합니다. 암호화된 에이전트 구성과 그 다이제스트는 카세트에 저장되지 않습니다. |
| `-d, --debug` | 디버그 로깅을 활성화합니다 |
| `--log-file <path>` | 디버그 로그 위치를 직접 지정합니다 |
| `-o, --otel` | OpenTelemetry 관측 가능성(트레이스, 메트릭, 로그)을 활성화합니다. 수집기로 내보내려면 `OTEL_EXPORTER_OTLP_ENDPOINT`가 필요합니다. |

```bash
# Examples
$ docker agent run agent.yaml
$ docker agent run agent.yaml "Fix the bug in auth.go"
$ docker agent run agent.yaml -a developer --yolo
$ docker agent run agent.yaml --model anthropic/claude-sonnet-4-5
$ docker agent run agent.yaml --model "dev=openai/gpt-4o,reviewer=anthropic/claude-sonnet-4-5"
$ docker agent run agent.yaml --session -1  # resume last session
$ docker agent run agent.yaml --session -1 --session-read-only  # review last session without sending messages
$ docker agent run agent.yaml --prompt-file ./context.md  # include file as context

# Add hooks from the command line
$ docker agent run agent.yaml --hook-session-start "./scripts/setup-env.sh"
$ docker agent run agent.yaml --hook-pre-tool-use "./scripts/validate.sh" --hook-post-tool-use "./scripts/log.sh"

# Queue multiple messages (processed in sequence)
$ docker agent run agent.yaml "question 1" "question 2" "question 3"

# Customize TUI display
$ docker agent run agent.yaml --app-name "My Project"
$ docker agent run agent.yaml --sidebar=false
$ docker agent run agent.yaml --disable-commands="/cost,/eval,/model"

# Browse and pick an agent interactively
$ docker agent run --agent-picker
$ docker agent run --agent-picker=myorg/coder,myorg/researcher
```

!!! tip "Tip"

    **간결한 인라인 TUI**

    `--lean`을 전달하면 터미널 안에 인라인으로 렌더링되는 가벼운 TUI를 사용할 수 있습니다(대체 화면 없음). 전체 TUI와 마찬가지로 채팅이 비어 있으면 시작할 때 ASCII 아트 배너를 표시하고([사용자 설정](../../configuration/user-settings/index.md)의 `show_banner`로 구성 가능), 같은 슬래시 명령과 스트리밍 출력을 지원합니다. 따라서 tmux 안, 스크립트, 또는 전체 화면을 차지하는 것을 원하지 않는 모든 상황에서 편리합니다.

!!! tip "Tip"

    **tmux의 백그라운드 애니메이션**

    tmux가 표시 여부 감지를 지원하면 Docker Agent는 창(pane)이 숨겨져 있을 때만, 즉 분리된 세션에 있거나, 어떤 클라이언트도 보고 있지 않은 윈도에 있거나, 확대된 형제 창 뒤에 있을 때만 애니메이션을 일시 중지하고 다시 그리기를 미룹니다. 에이전트 실행과 스트리밍 응답은 계속되며, 포커스가 없더라도 보이는 분할 창은 계속 업데이트됩니다. tmux 구성은 필요하지 않으며, 표시 여부는 약 1초에 한 번 확인합니다. `set -g focus-events on`을 활성화하면 포커스 이벤트로 새로 보이게 된 창을 즉시 새로 고칠 수도 있습니다. 필요한 형식을 지원하지 않는 이전 tmux 버전을 쓰거나, 선택기 미리 보기가 열려 있거나, 제어 모드 클라이언트(iTerm2 통합 등)가 연결되어 있으면 렌더링이 계속 활성화됩니다. 미리 보기와 프런트엔드가 원래는 숨겨진 창을 표시할 수 있기 때문입니다.

!!! tip "Tip"

    **git 워크트리에서 실행 격리하기**

    작업 디렉터리가 git 저장소 안에 있으면 `--worktree`는 새 [git 워크트리](https://git-scm.com/docs/git-worktree)를 만들고 세션이 이를 가리키게 합니다. 따라서 에이전트의 편집은 별도 브랜치에 반영되고 현재 체크아웃은 전혀 건드리지 않습니다. 셸을 포함한 모든 도구가 워크트리 안에서 실행됩니다. 워크트리는 `worktree-<name>`이라는 브랜치로 `<data-dir>/worktrees/<name>` 아래에 저장됩니다.

```bash
# Run in an isolated worktree with a generated name (e.g. "focused_turing")
$ docker agent run agent.yaml --worktree
$ docker agent run agent.yaml -w "Refactor the auth package"

# Give the worktree (and its branch) an explicit name
$ docker agent run agent.yaml --worktree=auth-refactor

# Branch the worktree from another ref instead of the current HEAD.
# A remote-tracking ref is fetched first, so the worktree starts from the
# latest remote state.
$ docker agent run agent.yaml --worktree=auth-refactor --worktree-base origin/main

# Resume a worktree run later: the session remembers its worktree, so you
# don't pass --worktree again (which would fail — the worktree already exists).
$ docker agent run agent.yaml --worktree=auth-refactor   # first run, creates it
$ docker agent run agent.yaml --session -1               # resumes into the same worktree

# Check out an existing GitHub pull request to continue it (requires gh)
$ docker agent run agent.yaml --worktree-pr 123
$ docker agent run agent.yaml --worktree-pr https://github.com/owner/repo/pull/123
```

`--worktree-pr`을 사용하면 PR의 head 브랜치를 원격 저장소를 추적하도록 체크아웃하므로([GitHub CLI](https://cli.github.com/) 사용), 실행 중에 만든 커밋이 풀 리퀘스트로 바로 푸시됩니다. 워크트리는 `<data-dir>/worktrees/pr-<number>` 아래에 저장됩니다.

대화형 세션이 끝나면 워크트리는 상태에 따라 정리됩니다.

- **깨끗함**(커밋하지 않은 변경 사항, 추적되지 않는 파일, 새 커밋이 없음): 워크트리와 브랜치가 자동으로 제거됩니다.
- **작업이 있음**(커밋하지 않은 변경 사항, 추적되지 않는 파일 또는 새 커밋이 있음): 유지할지 제거할지 묻습니다. 유지하면 나중에 돌아올 수 있도록 디렉터리와 브랜치를 보존하고, 제거하면 워크트리와 브랜치, 그 안의 모든 작업을 버립니다.
- **비대화형 실행**(`--exec`): 워크트리를 절대 정리하지 않으며, 검사할 수 있도록 그대로 둡니다.

워크트리는 이번 실행을 위해 `--worktree`가 만든 경우에만 제거됩니다. 기존에 있던 워크트리는 절대 건드리지 않습니다.

유지한 워크트리는 재개할 수 있습니다. `--session`(`-1` 같은 상대 참조 또는 세션 ID)을 전달하면 실행이 같은 워크트리 디렉터리와 브랜치에 자동으로 다시 연결됩니다. 재개할 때 `--worktree`를 다시 전달하지 마세요. 새 워크트리를 만들려고 시도하다가 이미 존재하기 때문에 실패합니다.

### `docker agent run --exec` {#docker-agent-run---exec}

에이전트를 비대화형(헤드리스) 모드로 실행합니다. TUI 없이 출력이 표준 출력으로 나갑니다.

```bash
$ docker agent run --exec [config] [message...] [flags]
```

```bash
# One-shot task
$ docker agent run --exec agent.yaml "Create a Dockerfile for a Python Flask app"

# With auto-approve
$ docker agent run --exec agent.yaml --yolo "Set up CI/CD pipeline"

# Multi-turn conversation
$ docker agent run --exec agent.yaml "question 1" "question 2" "question 3"

# Only the final answer (no transcript)
$ docker agent run --exec --last agent.yaml "Summarize this repository"

# Only the final answer as a JSON value
$ docker agent run --exec --last --json agent.yaml "Generate a report"
```

`--last`는 제공된 모든 메시지를 처리할 때까지 답변을 버퍼에 담아 두었다가 마지막 턴의 최종 응답만 출력합니다. 메시지 인수나 파이프 입력이 필요하며, 도구 승인이나 정보 요청(elicitation)을 묻지 않습니다. `--json` 모드와 마찬가지로 대기 중인 요청은 거부됩니다. 무인으로 도구를 사용하려면 권한이나 안전 모드를 구성하세요. 오류가 발생하면 부분 답변을 출력하지 않고 명령이 실패합니다.

`--last --json`을 사용하면 유효한 JSON 답변은 그대로 출력되고(런타임 이벤트로 감싸거나 이중 인코딩하지 않음), 일반 텍스트 답변은 JSON 문자열로 인코딩됩니다. `--json`이 없으면 에이전트가 만든 구조화된 JSON을 포함해 답변을 텍스트로 출력합니다. `--last` 없이 `--json`을 쓰면 여전히 전체 NDJSON 이벤트 스트림을 출력합니다.

### `docker agent new`

새 에이전트 구성 파일을 대화형으로 생성합니다.

```bash
$ docker agent new [flags]

# Examples
$ docker agent new
$ docker agent new --model openai/gpt-5
$ docker agent new --model dmr/ai/gemma3-qat:12B --max-iterations 15
```

### `docker agent getting-started`

채팅 UI 안에서 짧고(약 2분) 건너뛸 수 있는 대화형 둘러보기를 실행합니다. 메시지 보내기, 도구 호출 승인, 명령 팔레트(<kbd>Ctrl</kbd>+<kbd>K</kbd>), 슬래시 명령, 에이전트를 구성하는 방법을 다룹니다. 별칭은 `docker agent tour`입니다. 대화형 터미널이 필요합니다.

```bash
$ docker agent getting-started
```

이 명령으로, 또는 실행 중인 TUI 세션에서 `/getting-started` 슬래시 명령으로 언제든지 다시 볼 수 있습니다.

### `docker agent models`

`--model`에 사용할 수 있는 모델을 나열합니다. 기본적으로 자격 증명이 있는 공급자의 모델만 표시합니다. 별칭: `docker agent models list`, `docker agent models ls`.

```bash
$ docker agent models [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-p, --provider <id>` | (없음) | 공급자 이름으로 모델을 필터링합니다(예: `openai`, `anthropic`, `dmr`, `ollama`, …). |
| `--format <fmt>` | `table` | 출력 형식: `table` 또는 `json`. |
| `-a, --all` | `false` | 자격 증명이 있는 공급자뿐 아니라 모든 공급자의 모델을 포함합니다. |

```bash
# Examples
$ docker agent models                                 # only providers you can use
$ docker agent models --all                           # every provider the catalog knows about
$ docker agent models --provider openai
$ docker agent models --format json | jq
```

공급자 필터는 대소문자를 구분하지 않습니다. 기본 제공 공급자의 경우 게이트웨이 목록을 포함해 이전 이름과 표준 이름이 같은 모델과 일치합니다(`fireworks` / `fireworks-ai`, `together` / `togetherai`, `moonshot` / `moonshotai`, `opencode-zen` / `opencode`). 게이트웨이 모델 참조는 게이트웨이가 반환한 접두사를 유지합니다. 구성된 사용자 지정 공급자 이름은 기본 제공 별칭보다 우선하며, 별칭 확장 없이 자체 이름으로 일치시킵니다.

모델 게이트웨이가 구성되어 있으면(`--models-gateway`, `DOCKER_AGENT_MODELS_GATEWAY` 또는 사용자 구성) 이 명령은 먼저 게이트웨이의 `/v1/models` 엔드포인트를 조회합니다. 비어 있지 않은 응답은 게이트웨이를 통해 라우팅되는 모델에 대한 최종 기준입니다. 목록에는 게이트웨이가 제공하는 모델이 표시되고(`--provider`는 그 안에서 필터링), 게이트웨이가 아닌 자체 엔드포인트에서 모델을 제공하는 구성된 사용자 지정 공급자도 함께 표시됩니다. 게이트웨이를 조회할 수 없거나 사용할 수 있는 모델을 제공하지 않으면(엔드포인트 미구현, 빈 목록, 잘못된 응답, 타임아웃, 인증 누락) 이 명령은 직접 구성한 공급자(공급자 API 키, 공급자 별칭, 사용자 지정 공급자)와 모델 카탈로그로 대체합니다. 한 출처가 실패하더라도 다른 출처는 항상 나열됩니다. Docker Desktop 인증은 HTTPS `docker.com` 게이트웨이에만 필요합니다. 사용할 수 있는 Docker Desktop 토큰은 신뢰할 수 있는 루프백 게이트웨이에도 전송될 수 있지만, 서드파티 게이트웨이에는 절대 전송되지 않습니다.

### `docker agent toolsets`

에이전트 구성에서 사용할 수 있는 기본 제공 도구 세트 유형을 나열합니다. 각 유형은 에이전트 YAML 파일의 `toolsets:` 아래에서 참조할 수 있습니다. 터미널을 벗어나지 않고 무엇을 사용할 수 있는지 알아볼 때 사용하세요.

```bash
$ docker agent toolsets [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `--format <fmt>` | `table` | 출력 형식: `table` 또는 `json`. |

```bash
# Examples
$ docker agent toolsets                                # human-readable table
$ docker agent toolsets --format json | jq             # machine-readable (type, summary, docs URL)
```

### `docker agent setup`

모델을 대화형으로 설정합니다. 네 가지 경로가 있습니다.

- **기본 제공 클라우드 공급자**: Docker Agent가 이미 알고 있는 공급자(Anthropic, OpenAI, Google, Groq, Hugging Face, ...)를 골라 연결합니다. 자격 증명은 공급자마다 다릅니다. 대부분은 API 키나 토큰을 받아 Docker Agent 환경 파일 `~/.config/cagent/.env`에 저장하고, `chatgpt`는 브라우저에서 ChatGPT 계정으로 로그인합니다.
- **로컬 모델**: Docker Model Runner를 확인하고 모델을 풀합니다. API 키가 필요 없습니다.
- **사용자 지정 OpenAI 호환 엔드포인트**: 기본 제공되지 않는 엔드포인트(vLLM, LiteLLM, 회사 게이트웨이, ...)를 기본 URL, API 형식, API 키 변수와 함께 등록합니다. [사용자 구성](../../providers/custom/index.md#global-providers-user-configuration)에 저장되므로 `--model <name>/<model>`을 통해 어디서나 해당 모델을 사용할 수 있습니다.
- **Claude Code 하네스**: 공식 `claude` CLI를 통해 Claude 구독을 사용합니다. 마법사는 CLI가 설치되어 있고 로그인되어 있는지 확인하고, `claude auth login --claudeai`를 실행할지 제안하며(확인한 후에만 실행), 바로 실행할 수 있는 `claude-code-agent.yaml`을 작성합니다. [코딩 하네스](../harnesses/index.md)를 참고하세요.

마지막에 채팅을 시작하는 정확한 명령을 보여 줍니다. 시크릿 값은 절대 출력하지 않으며, Docker Agent는 Claude CLI의 자격 증명을 읽거나 복사하지 않습니다.

대화형 실행에서 사용할 수 있는 모델을 찾지 못하면 마법사가 자동으로 제안되기도 합니다(거절할 수 있으며, 제안을 표시하지 않으려면 `DOCKER_AGENT_NO_SETUP=1`을 설정하세요).

```bash
$ docker agent setup
```

### `docker agent doctor`

모델과 자격 증명 설정을 진단합니다. 어떤 모델 공급자에 자격 증명이 있는지, 각 자격 증명이 어디에서 왔는지(셸 환경, 환경 파일, Docker Desktop, …), Docker Model Runner에 연결할 수 있는지와 어떤 모델을 풀했는지, `auto` 선택이 어떤 모델을 고를지 보고합니다. 시크릿 값은 절대 출력하지 않습니다. 에이전트 실행을 막을 문제가 있으면 0이 아닌 상태로 종료하므로 스크립트와 CI에서 사용할 수 있습니다.

```bash
$ docker agent doctor [agent-file|registry-ref] [flags]
```

에이전트 파일을 지정하면 그 파일에 필요한 환경 변수(모델 자격 증명과 `GITHUB_PERSONAL_ACCESS_TOKEN` 같은 도구 시크릿), 각 변수의 설정 여부, 그리고 그 출처도 나열합니다. 파일이 [`claude-code` 하네스](../harnesses/index.md) 에이전트를 선언하면 공식 `claude` CLI가 설치되어 있고 로그인되어 있는지도 추가로 확인해 버전과 안전한 로그인 메타데이터(인증 방법, API 공급자, 구독 유형. 이메일, 조직, 토큰은 절대 포함하지 않음)를 보고합니다. CLI가 없거나 로그아웃된 상태이면 `claude auth login --claudeai` 조치와 함께 문제로 보고합니다.

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `--json` | `false` | 전체 보고서를 JSON 형식으로 출력합니다(스크립트용). |
| `--env-from-file <file>` | (없음) | 환경 파일에서 제공하는 변수도 확인합니다. |
| `--models-gateway <url>` | (없음) | 모델 게이트웨이를 기준으로 진단합니다(자격 증명은 게이트웨이에서 제공). |

```bash
# Examples
$ docker agent doctor                        # credential, DMR, and auto-selection state
$ docker agent doctor ./agent.yaml           # also check that file's requirements
$ docker agent doctor --json | jq .issues
```

### `docker agent serve api`

프로그래밍 방식으로 접근할 수 있는 HTTP API 서버를 시작합니다. 인수는 단일 에이전트 파일, 레지스트리 참조 또는 디렉터리일 수 있습니다. 디렉터리를 지정하면 그 안의 모든 `.yaml`/`.yml`/`.hcl` 파일이 `/api/agents` 아래에 별도 항목으로 노출됩니다.

```bash
$ docker agent serve api <agent-file>|<agents-dir>|<registry-ref> [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-l, --listen <addr>` | `127.0.0.1:8080` | 수신 대기할 주소입니다. |
| `--auth-token <token>` | (없음) | API 요청에 `Authorization: Bearer <token>`을 요구합니다. 루프백이 아닌 TCP 리스너에는 필수이고, 루프백과 로컬 소켓에는 선택 사항입니다. `/health`와 `/ready` 프로브는 예외입니다. |
| `--max-request-size <bytes>` | `1048576` (1 MiB) | 요청 본문의 최대 크기입니다. 이 한도를 초과하는 요청은 HTTP 413으로 거부됩니다. [문제 해결: HTTP 413](../../guides/troubleshooting/index.md#http-413-request-body-too-large)을 참고하세요. |
| `--session-workingdir-root <path>` | (없음) | `POST /api/sessions`로 생성한 세션의 `working_dir`을 이 디렉터리와 그 하위 디렉터리로 제한합니다(확인하기 전에 심볼릭 링크를 해석). 기본적으로 제한이 없어, 로컬 단일 사용자 데몬이 의존하는 대로 정리된 호스트 디렉터리는 모두 허용됩니다(`..`이 포함된 원시 값은 거부됨). 다중 사용자 배포나 네트워크에 노출된 배포에 권장합니다. |
| `--stream-coalesce-window <duration>` | `50ms` | 이 시간 안에 도착한 연속된 스트리밍 델타(텍스트, 추론, 도구 호출 인수, 도구 출력)를 하나의 SSE 이벤트로 병합합니다. 조용한 구간 뒤의 첫 델타는 즉시 전송됩니다. `0`이면 델타마다 이벤트를 하나씩 보냅니다. [스트리밍 응답](../api-server/index.md#streaming-responses)을 참고하세요. |
| `-s, --session-db <path>` | `session.db` | SQLite 세션 데이터베이스의 경로입니다(상대 경로는 작업 디렉터리를 기준으로 해석). |
| `--pull-interval <minutes>` | `0` | OCI/URL 참조를 주기적으로 다시 풀해 에이전트 정의를 새로 고칩니다. `0`이면 자동 풀을 비활성화합니다. |
| `--fake <path>` | (없음) | 카세트 파일에서 AI 응답을 재생합니다(테스트용). `--record`와 함께 사용할 수 없습니다. |
| `--record <path>` | (없음) | AI API 상호작용을 카세트 파일에 기록합니다. `--models-gateway`가 구성되어 있으면 이를 거쳐 라우팅하며, 암호화된 에이전트 구성과 그 다이제스트는 카세트에서 제외됩니다. |
| `--mcp-oauth-redirect-uri <url>` | (없음) | 서버 모드에서 비관리형 MCP OAuth 흐름에 사용할 OAuth 리디렉션 URI입니다. 설정하면 런타임이 PKCE와 코드 교환을 프로세스 안에서 처리하고, 정보 요청(elicitation)을 통해 전체 인가 URL을 클라이언트에 보냅니다. 자세한 내용은 [원격 MCP](../remote-mcp/index.md)를 참고하세요. |

> **진단:** `DOCKER_AGENT_PPROF_ADDR=127.0.0.1:6060`을 설정하거나(이전 이름 `CAGENT_PPROF_ADDR`도 지원) 숨겨진 플래그인 `--pprof-addr`을 사용하면 `/debug/pprof/`에서 라이브 Go pprof 서버를 시작할 수 있습니다. 루프백 주소를 사용하세요. 루프백이 아닌 주소에 바인딩하면 보안 경고가 로그에 남습니다.

모든 [런타임 구성 플래그](#runtime-configuration-flags)(`--working-dir`, `--env-from-file`, `--models-gateway`, `--hook-*`, …)도 사용할 수 있습니다.

```bash
# Examples
$ docker agent serve api agent.yaml
$ docker agent serve api agent.yaml --listen :8080 --auth-token "$AGENT_TOKEN"
$ docker agent serve api ./agents/                          # directory of agent YAML/HCL configs
$ docker agent serve api ociReference --pull-interval 10    # auto-refresh
```

전체 HTTP API 레퍼런스는 [API 서버](../api-server/index.md)를 참고하세요.

### `docker agent serve mcp`

Claude Desktop, Claude Code 또는 다른 MCP 클라이언트에서 사용할 수 있도록 에이전트를 MCP 도구로 노출합니다. 기본값은 stdio 전송이며, `--http`를 사용하면 스트리밍 HTTP 서버를 대신 시작합니다.

```bash
$ docker agent serve mcp <config> [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-a, --agent <name>` | (모든 에이전트) | 노출할 에이전트의 이름입니다. 생략하면 구성의 모든 에이전트가 각각 별도 도구로 노출됩니다. |
| `--tool-name <name>` | (에이전트 이름) | 클라이언트가 호출하는 MCP 도구 식별자를 재정의합니다. 에이전트 하나만 노출할 때만 유효합니다. |
| `--http` | `false` | stdio 대신 스트리밍 HTTP 전송을 사용합니다. |
| `--safety <policy>` | `restricted` | HTTP MCP 안전 정책입니다. stdio나 `--attach`에는 영향이 없습니다. |
| `--auth-token <token>` | (없음) | HTTP MCP 요청에 필요한 Bearer 토큰입니다. |
| `--insecure-no-auth` | `false` | 루프백이 아닌 주소에 인증 없이 HTTP MCP를 바인딩하는 것을 허용합니다. |
| `-l, --listen <addr>` | `127.0.0.1:8081` | 수신 대기할 주소입니다(`--http`와 함께 쓸 때만 사용). |
| `--mcp-keepalive <dur>` | `0` (비활성화) | MCP keep-alive 핑 사이의 간격입니다(예: `30s`). stdio로 에이전트를 제공할 때만 쓸 수 있으며, `--http`(상태 비저장 HTTP 전송인 MCP `2026-07-28`에는 서버가 시작하는 핑이 없음)나 `--attach`와 함께 쓰면 거부됩니다. |
| `--attach [target]` | (없음) | pid, 주소 또는 세션 ID로 실행 중인 TUI 실행에 연결합니다. 값 없이 지정하면 가장 최근 실행을 선택합니다. |

모든 [런타임 구성 플래그](#runtime-configuration-flags)도 사용할 수 있습니다.

```bash
# Examples
$ docker agent serve mcp agent.yaml                                # stdio transport
$ docker agent serve mcp agent.yaml --http --listen 127.0.0.1:9090 # streaming HTTP
$ docker agent serve mcp agent.yaml --working-dir /path/to/project
$ docker agent serve mcp myorg/coder
```

자세한 설정 방법은 [MCP 모드](../mcp-mode/index.md)를 참고하세요.

### `docker agent serve a2a`

A2A(Agent-to-Agent) 프로토콜 서버를 시작합니다.

```bash
$ docker agent serve a2a <config> [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-a, --agent <name>` | (팀 기본값) | 실행할 에이전트의 이름입니다. 지정하지 않으면 팀의 첫 번째 에이전트가 기본값입니다. |
| `-l, --listen <addr>` | `127.0.0.1:8082` | 수신 대기할 주소입니다. |
| `--auth-token <token>` | (없음) | 에이전트 카드 요청과 호출 요청에 필요한 Bearer 토큰입니다. |
| `--cors-origin <origins>` | (없음) | 허용할 브라우저 출처를 쉼표로 구분해 지정합니다. 비어 있으면 CORS를 비활성화합니다. |
| `--insecure-no-auth` | `false` | 인증 없는 비루프백 리스너를 허용합니다(안전하지 않음). |
| `--safety <policy>` | `restricted` | 도구 안전 정책입니다. `autonomous`는 이 명시적인 CLI 플래그를 통해서만 허용됩니다. |
| `-s, --session-db <path>` | `<data-dir>/session.db` | SQLite 세션 데이터베이스의 경로입니다. |

모든 [런타임 구성 플래그](#runtime-configuration-flags)도 사용할 수 있습니다.

```bash
# Examples
$ docker agent serve a2a agent.yaml
$ docker agent serve a2a agent.yaml --listen 127.0.0.1:9000
$ docker agent serve a2a myorg/agent:tag
```

### `docker agent serve acp`

stdio를 통해 ACP(Agent Client Protocol) 서버를 시작합니다. 외부 클라이언트가 ACP 프로토콜로 에이전트와 상호작용할 수 있습니다.

```bash
$ docker agent serve acp <config> [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-s, --session-db <path>` | `<data-dir>/session.db` | SQLite 세션 데이터베이스의 경로입니다. |

모든 [런타임 구성 플래그](#runtime-configuration-flags)도 사용할 수 있습니다.

```bash
# Examples
$ docker agent serve acp agent.yaml
$ docker agent serve acp ./team.yaml
$ docker agent serve acp myorg/agent:tag
```

Agent Client Protocol에 대한 자세한 내용은 [ACP](../acp/index.md)를 참고하세요.

### `docker agent serve chat`

하나 이상의 에이전트를 `/v1/chat/completions`와 `/v1/models`에서 **OpenAI 호환 Chat Completions API**로 노출하는 HTTP 서버를 시작합니다. 이를 통해 [Open WebUI](https://github.com/open-webui/open-webui), `curl`, OpenAI Python SDK, LangChain처럼 이미 OpenAI 프로토콜을 사용하는 모든 도구가 별도의 맞춤 통합 없이 Docker Agent 에이전트를 구동할 수 있습니다.

```bash
$ docker agent serve chat <config> [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-a, --agent <name>` | (모든 에이전트) | 노출할 에이전트의 이름입니다. 생략하면 구성의 모든 에이전트가 각각 별도 모델로 노출됩니다. |
| `-l, --listen <addr>` | `127.0.0.1:8083` | 수신 대기할 주소입니다. |
| `--cors-origin <origin>` | (없음) | 허용할 CORS 출처입니다(예: `https://example.com`). 비어 있으면 CORS를 비활성화합니다. |
| `--api-key <token>` | (없음) | 클라이언트가 제시해야 하는 Bearer 토큰입니다(`Authorization: Bearer <token>`). 비어 있으면 인증을 비활성화합니다. |
| `--api-key-env <name>` | (없음) | 필요한 API 키를 비어 있지 않은 이 환경 변수에서 읽습니다. |
| `--insecure-no-auth` | `false` | 루프백이 아닌 주소에 인증 없이 바인딩하는 것을 허용합니다. |
| `--safety <policy>` | `restricted` | 도구 안전 정책입니다. CLI 값이 에이전트/런타임 구성을 재정의합니다. |
| `--max-request-size <bytes>` | `1048576` (1 MiB) | 요청 본문의 최대 크기입니다. 이 한도를 초과하는 요청은 HTTP 413으로 거부됩니다. [문제 해결: HTTP 413](../../guides/troubleshooting/index.md#http-413-request-body-too-large)을 참고하세요. |
| `--request-timeout <dur>` | `5m` | 요청별 타임아웃입니다(모델 + 도구 호출 + 스트리밍 포함). |
| `--conversations-max <n>` | `0` | `X-Conversation-Id`를 키로 최대 N개의 대화를 서버 측에 캐시합니다. `0`이면 비활성화되며, 클라이언트가 기록을 다시 보내야 합니다. |
| `--conversation-ttl <dur>` | `30m` | 캐시된 대화가 제거되기까지의 유휴 TTL입니다. |
| `--max-idle-runtimes <n>` | `4` | 에이전트별로 풀에 보관할 유휴 런타임의 최대 개수입니다. `0`이면 풀링을 비활성화합니다. |

```bash
# Examples
$ docker agent serve chat agent.yaml
$ docker agent serve chat ./team.yaml --agent reviewer
$ docker agent serve chat myorg/agent:tag --listen 127.0.0.1:9090
$ docker agent serve chat agent.yaml --api-key-env CHAT_BEARER_TOKEN

# Drive it from any OpenAI-compatible client
$ curl http://127.0.0.1:8083/v1/chat/completions \
    -H 'Content-Type: application/json' \
    -d '{"model": "root", "messages": [{"role": "user", "content": "hello"}]}'
```

전체 기능 레퍼런스는 [채팅 서버](../chat-server/index.md)를 참고하세요.

### `docker agent board`

여러 에이전트를 동시에 오케스트레이션하는 전체 화면 칸반 TUI를 실행합니다. 각 카드는 격리된 git 워크트리에서 자체 tmux 세션으로 에이전트를 실행합니다. 카드를 파이프라인(Dev → Review → Push → Done)에서 앞으로 옮기면 대상 열의 프롬프트가 그 카드의 에이전트에 전달됩니다. 프로젝트와 열 프롬프트는 전역 구성 파일(`~/.config/cagent/config.yaml`)에 저장되며 TUI에서 관리할 수 있습니다.

```bash
$ docker agent board
```

인수나 플래그를 받지 않습니다. `tmux`와 `git`이 설치되어 있어야 합니다.

키 바인딩, 구성, 워크플로에 대한 자세한 내용은 [칸반 보드](../board/index.md)를 참고하세요.

### `docker agent share push` / `docker agent share pull`

OCI 레지스트리를 통해 에이전트를 공유합니다.

```bash
# Push an agent
$ docker agent share push ./agent.yaml docker.io/username/my-agent:latest

# Pull an agent
$ docker agent share pull docker.io/username/my-agent:latest

# Force pull, overwriting the local copy
$ docker agent share pull docker.io/username/my-agent:latest --force

# Sign on push, verify on pull
$ docker agent share push ./agent.yaml docker.io/username/my-agent:latest --key file://~/.ssh/id_ed25519
$ docker agent share pull docker.io/username/my-agent:latest --key file://~/.ssh/id_ed25519.pub
```

| 플래그 | 적용 대상 | 설명 |
| --- | --- | --- |
| `--force` | `pull` | 구성이 이미 로컬에 있어도 강제로 풀합니다 |
| `--key` | 둘 다 | 푸시할 때 에이전트를 서명/암호화하거나 풀할 때 검증하는 데 사용하는 키(인라인 또는 `file://<path>`)입니다 |
| `--encrypt` | `push` | 매니페스트 어노테이션에 에이전트의 암호화된 사본도 포함합니다(`--key` 필요) |

서명하면 in-toto Statement v1에 대한 DSSE 봉투가 `io.docker.agent.attestation` 어노테이션에 기록되므로, 증명이 cosign 및 in-toto 도구와 상호 운용됩니다. 풀할 때는 증명된 참조를 요청한 참조와 대조하며(다른 저장소나 태그로 복사된 서명 아티팩트는 거부됨), 검증된 메타데이터를 출력합니다.

```console
$ docker agent share pull docker.io/username/my-agent:latest --key file://~/.ssh/id_ed25519.pub
Verified signature (ed25519)
  image:   index.docker.io/username/my-agent:latest
  digest:  sha256:889871ef…
  created: 2026-09-11T08:30:00Z
```

키 형식과 보안 모델은 [에이전트 서명 및 암호화](../../concepts/distribution/index.md#signing-and-encrypting-agents)를 참고하세요.

전체 레지스트리 워크플로는 [에이전트 배포](../../concepts/distribution/index.md)를 참고하세요.

### `docker agent sessions diff`

기록된 두 세션을 비교해 에이전트가 처음으로 다르게 동작한 지점을 보고합니다. 어제는 되던 작업이 오늘은 되지 않을 때 원인을 분류하는 데 답이 됩니다.

```bash
$ docker agent sessions diff <session-a> <session-b> [flags]
```

```console
$ docker agent sessions diff -1 -2
Comparing a1b2c3d4 (7 turns) against e5f6a7b8 (9 turns)

❌ First divergence at turn 3 (after 3 matching turn(s)).
   a1b2c3d4 called:
     read_file({"path":"pkg/cache/cache.go"})
   e5f6a7b8 called:
     search_files_content({"query":"persistToDisk","path":"."})

Everything after this point is downstream of the divergence and is not compared.
```

세션 참조로는 전체 ID, 고유한 ID 접두사 또는 가장 최근 실행을 뜻하는 `-1` 같은 상대 형식을 쓸 수 있습니다.

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-s, --session-db` | `<data-dir>/session.db` | 세션 데이터베이스의 경로입니다 |
| `--json` | `false` | 비교 결과를 JSON으로 출력합니다 |
| `--fail-on-divergence` | `false` | 두 세션이 갈라지면 0이 아닌 상태로 종료합니다 |

비교 대상은 어시스턴트의 문장이 아니라 도구 호출의 순서입니다. 모델 출력은 비결정적이므로, 같은 작업을 두 번 실행하면 같은 일을 하면서도 표현은 거의 항상 달라집니다. 위임받은 하위 에이전트의 턴도 순서대로 포함됩니다. 보고는 처음 갈라진 지점에서 멈춥니다. 그 이후는 모두 그 차이의 결과이기 때문입니다.

이 명령은 두 실행이 *어디서* 갈라졌는지를 찾을 뿐, *왜* 갈라졌는지는 알려 주지 않습니다. 환경을 고정한 채 다른 모델로 세션을 다시 실행하는 것은 아직 구현되지 않은 별도의 기능입니다.

### `docker agent eval`

기록된 세션이 있는 디렉터리를 대상으로 에이전트 평가를 실행합니다.

```bash
$ docker agent eval <agent-file>|<registry-ref> [<eval-dir>|./evals] [flags]
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `-c, --concurrency` | CPU 수 | 동시에 실행할 평가의 수입니다 |
| `--judge-model` | `--judge-type`에 따라 다름 | 심사 모델(`provider/model`) 또는 이름 있는 평가기입니다. 기본값은 `llm`일 때 `openai/gpt-5.6-terra`, `evaluator`일 때 `typesafe/jev-latest`입니다 |
| `--judge-type` | `llm` | 심사 백엔드: `llm` 또는 `evaluator` |
| `--output <dir>` | `<eval-dir>/results` | 결과, 로그, 세션 데이터베이스를 저장할 디렉터리입니다 |
| `--only <pattern>` | (전체) | 파일 이름이 이 패턴과 일치하는 평가만 실행합니다(반복 가능) |
| `--base-image` | (기본값) | 평가 컨테이너에 사용할 사용자 지정 기본 이미지입니다 |
| `--agent-image` | (이 CLI의 버전) | 평가 컨테이너에 주입할 docker-agent 이미지입니다. `none`이면 주입을 건너뜁니다 |
| `--container-runtime` | `docker` | 평가를 빌드하고 실행하는 컨테이너 런타임 실행 파일입니다(예: `podman`) |
| `--keep-containers` | `false` | 평가 후 컨테이너를 유지합니다(`--rm`으로 제거하지 않음) |
| `-e, --env` | (없음) | 컨테이너에 전달할 환경 변수입니다(`KEY` 또는 `KEY=VALUE`, 반복 가능) |
| `--repeat <n>` | `1` | 각 평가를 반복할 횟수입니다(기준선을 계산할 때 유용) |
| `--baseline <file>` | (없음) | 이전에 저장한 실행 JSON(`<output>/<run>.json`)과 비교하고, 성능이 퇴보하면 0이 아닌 상태로 종료합니다 |
| `--regression-tolerance <n>` | `0` | `--baseline`이 퇴보를 보고하기 전까지 집계 품질 비율이 떨어져도 되는 정도입니다(0~1) |

모든 [런타임 구성 플래그](#runtime-configuration-flags)도 사용할 수 있습니다.

```bash
# Examples
$ docker agent eval agent.yaml                            # use ./evals
$ docker agent eval agent.yaml ./my-evals                 # custom directory
$ docker agent eval agent.yaml -c 8                       # 8 concurrent evaluations
$ docker agent eval agent.yaml --keep-containers          # keep containers for debugging
$ docker agent eval agent.yaml --only "auth*"             # only run matching evals
$ docker agent eval agent.yaml --repeat 5                 # repeat each eval 5 times
$ docker agent eval agent.yaml --container-runtime podman # use a Docker-compatible runtime such as Podman
```

평가 세션을 만들고 결과를 해석하는 방법은 [평가](../evaluation/index.md)를 참고하세요.

### `docker agent version`

설치된 `docker-agent`의 버전과 커밋 해시를 출력합니다.

```bash
$ docker agent version
docker agent version v1.54.0
Commit: 1737035c
```

### `docker agent alias`

빠르게 접근할 수 있도록 에이전트 별칭을 관리합니다.

```bash
# List aliases
$ docker agent alias ls

# List aliases as JSON
$ docker agent alias list --json

# Add an alias
$ docker agent alias add pirate /path/to/pirate.yaml
$ docker agent alias add other ociReference

# Add an alias with runtime options
$ docker agent alias add yolo-coder myorg/coder --yolo
$ docker agent alias add careful-coder myorg/coder --safety balanced
$ docker agent alias add fast-coder myorg/coder --model openai/gpt-4o-mini
$ docker agent alias add safe-coder myorg/coder --sandbox
$ docker agent alias add turbo myorg/coder --yolo --model anthropic/claude-sonnet-4-5

# Use an alias
$ docker agent run pirate
$ docker agent run yolo-coder
```

**별칭 옵션:** 별칭에는 사용할 때 자동으로 적용되는 런타임 옵션을 포함할 수 있습니다.

- `--yolo`: 별칭을 실행할 때 도구 호출을 자동 승인합니다(명시적으로 거부된 경우 제외). `--safety autonomous`의 이전 별칭입니다.
- `--safety <mode>`: 별칭을 실행할 때의 기본 [안전 모드](../../configuration/permissions/index.md#safety-modes)(`strict`, `balanced`, `restricted`, `autonomous`)입니다. 별칭의 `yolo` 옵션보다 우선합니다. 둘 다 사용자 구성에 선언적으로 저장되므로(`aliases.<name>.safety` / `aliases.<name>.yolo`) 그곳에서 직접 편집할 수도 있습니다.
- `--model <ref>`: 별칭의 모델을 재정의합니다
- `--hide-tool-results`: 별칭을 실행할 때 TUI에서 도구 호출 결과를 숨깁니다
- `--sandbox`: 별칭을 항상 [Docker 샌드박스](../../configuration/sandbox/index.md) 안에서 실행합니다

별칭의 안전 옵션은 새 세션의 기본값입니다. 명령줄에 명시한 `--safety`/`--yolo`가 별칭 옵션보다 우선하고, 별칭 옵션은 `settings.safety`/`settings.YOLO`와 에이전트 YAML에 선언된 모든 것보다 우선하며, 재개한 세션의 모드는 절대 바꾸지 않습니다.

별칭을 나열할 때 옵션은 대괄호 안에 표시됩니다.

```bash
$ docker agent alias ls
Registered aliases (3):

  fast-coder  → myorg/coder [model=openai/gpt-4o-mini]
  turbo       → myorg/coder [yolo, model=anthropic/claude-sonnet-4-5]
  yolo-coder  → myorg/coder [yolo]

Run an alias with: docker agent run <alias>
```

`--json`을 전달하면 별칭을 서식 있는 표 대신 JSON 배열로 출력합니다. 각 항목에는 별칭의 `name`과 옵션이 포함됩니다.

```bash
$ docker agent alias list --json
[
  {
    "name": "fast-coder",
    "path": "myorg/coder",
    "model": "openai/gpt-4o-mini"
  },
  {
    "name": "turbo",
    "path": "myorg/coder",
    "yolo": true,
    "model": "anthropic/claude-sonnet-4-5"
  },
  {
    "name": "yolo-coder",
    "path": "myorg/coder",
    "yolo": true
  }
]
```

JSON 출력은 이름순으로 정렬되며 값이 false이거나 0인 필드는 생략합니다. 스크립트와 자동화에 유용합니다.

!!! tip "Tip"

    **별칭 옵션 재정의**

    명령줄 플래그는 별칭 옵션을 재정의합니다. 예를 들어 `docker agent run yolo-coder --yolo=false`는 별칭에서 yolo 모드가 활성화되어 있더라도 이를 비활성화합니다.

!!! tip "Tip"

    **기본 에이전트 설정**

    `default` 별칭을 만들면 `docker agent`를 인수 없이 실행했을 때 시작할 대상을 사용자 지정할 수 있습니다.

    ```console
    $ docker agent alias add default /my/default/agent.yaml
    ```

    그런 다음 `docker agent`를 실행하기만 하면 해당 에이전트가 자동으로 시작됩니다.

### `docker agent sandbox`

모든 [`--sandbox`](../../configuration/sandbox/index.md) 실행이 공유하는 설정을 관리합니다. 현재는 영구 네트워크 허용 목록으로, `Blocked by network policy` 403 오류를 한 줄로 지속적으로 해결할 수 있게 해 줍니다.

```bash
# Allow a host on every subsequent --sandbox run.
$ docker agent sandbox allow api.example.com

# Or several at once.
$ docker agent sandbox allow api.example.com registry.npmjs.org:443

# See what's persisted in ~/.config/cagent/config.yaml.
$ docker agent sandbox list

# Drop a host you no longer need.
$ docker agent sandbox deny api.example.com
```

항목은 게이트웨이, 키트에서 확인된 도구 설치 호스트, 에이전트가 선언한 `runtime.network_allowlist`와 합쳐집니다. 실행 요약에는 모든 출처가 따로 표시되므로 어느 계층이 어떤 예외를 열었는지 확인할 수 있습니다.

### `docker agent plans`

에이전트들이 협업하는 계획을 세션을 시작하지 않고 호스트에서 관리합니다. 계획은 [plan 도구 세트](../../tools/plan/index.md)의 이름과 버전이 있는 문서입니다. 생성, 업데이트, 상태 설정, 내보내기, 삭제까지 모두 관리할 수 있습니다.

```bash
$ docker agent plans <subcommand> [flags]
```

| 하위 명령 | 설명 |
| --- | --- |
| `list` | 계획을 범위, 이름, 상태, 버전, 업데이트 시각, 제목과 함께 나열합니다. 존재하지만 읽을 수 없는 계획은 표준 오류에 경고로 보고되므로(`--json`을 쓰면 `warnings` 필드에) 없는 것으로 오인되지 않습니다. |
| `get <name>` | 계획을 출력합니다. 내용은 표준 출력으로, 간결한 메타데이터 줄은 표준 오류로 나가므로 `> file`은 내용만 저장합니다(바이트 단위로 정확한 사본이 필요하면 `export` 사용). |
| `create <name> --file <path>` | `--file`의 내용으로 새 계획을 만듭니다(필수. CLI는 절대 입력을 묻지 않으며 `--file -`은 표준 입력을 읽음). 생성 전용이므로 이미 있는 이름이면 덮어쓰지 않고 버전 충돌로 실패합니다. `--title`, `--author`, `--status`로 메타데이터를 설정합니다. |
| `update <name> --file <path>` | 기존 계획의 내용을 교체합니다(새로 만들지 않음). `--title`/`--author`/`--status` 플래그를 생략하면 현재 값을 유지하고, 전달하면(빈 값이라도) 덮어씁니다. |
| `status <name> <status>` | 본문을 건드리지 않고 계획의 자유 형식 상태를 설정합니다(버전이 올라감). |
| `export <name> --output <path>` | 계획의 내용을 바이트 단위로 정확하게 파일에 씁니다(상위 디렉터리 생성, 원자적 쓰기). 대상이 이미 있으면 거부하고(`invalid_argument`) 그대로 둡니다. 기존 일반 파일을 원자적으로 교체하려면 `--force`를 추가하세요. |
| `delete <name>` | 계획을 삭제합니다. `--force`로 삭제하면 손상된 계획도 복구됩니다. |

`--file`로 전달하는 계획 내용(일반 파일 또는 `--file -`을 통한 표준 입력)은 10 MiB로 제한됩니다. 이는 계획 저장소 자체가 적용하는 한도와 같습니다. 디렉터리나 일반 파일이 아닌 파일(장치, 명명된 파이프)은 처음부터 거부됩니다. 위반하면 `invalid_argument` 오류로 실패합니다.

**동시성 보호:** 모든 변경 작업(`update`, `status`, `delete`)에는 함께 사용할 수 없는 두 플래그 중 정확히 하나가 필요합니다. CLI는 헤드리스로 동작하며 절대 입력을 묻지 않습니다.

- `--expected-version <n>`: 마지막으로 읽은 버전입니다(`get` 또는 `list`에서 확인하며 1 이상이어야 함). 그 사이에 계획이 바뀌었으면 명령은 버전 충돌로 실패하고, 현재 버전을 보고하며, 계획을 그대로 두고 코드 **3**으로 종료합니다(그 밖의 모든 실패는 1로 종료).
- `--force`: 낙관적 잠금 보호 없이 의도적으로 씁니다(마지막에 쓴 쪽이 우선).

`create`는 보호 플래그를 받지 않습니다. 본질적으로 생성 전용이며, 이름이 이미 있으면 충돌합니다(종료 코드 3).

**JSON 출력:** 모든 하위 명령에 `--json`을 사용할 수 있습니다. 성공 문서는 최상위 `"schema_version": "1"` 표시와 안정적인 서비스 모델 키(`plans`, `plan`, `export`, `deleted`)를 담아 표준 출력으로 나가며, 그 필드는 snake_case입니다(`updated_at`, `bytes_written`. 0이거나 알 수 없는 `updated_at`은 생략). 빈 계획 목록은 `[]`로 인코딩되고, 설명 글이나 ANSI가 섞이지 않습니다. 실패하면 표준 오류에 단일 JSON 객체를 출력합니다.

```json
{"schema_version":"1","error":{"code":"conflict","message":"...","scope":"shared","name":"p","expected_version":1,"current_version":2}}
```

여기서 `code`는 `conflict`(`expected_version`과 `current_version` 포함), `not_found`, `invalid_argument`, `corrupt`, `storage`, `error` 중 하나입니다. 실패 정보에 `scope`, `name`, `op`가 있으면 함께 포함됩니다. 하위 명령이 실행되기 전에 수행되는 유효성 검사도 마찬가지입니다. 필수 플래그 누락, `--expected-version`/`--force` 그룹 규칙 위반, 잘못된 위치 인수는 `--json`이 있으면 항상 같은 JSON 객체(코드 `invalid_argument`)로 보고됩니다. 한 가지 예외가 남아 있습니다. 플래그는 왼쪽에서 오른쪽으로 파싱되고 알 수 없는 플래그나 잘못된 플래그 값을 처음 만나면 파싱이 멈추므로, 이런 오류는 명령줄에서 `--json`이 그보다 앞에 있을 때만 JSON으로 보고됩니다. `plans` 하위 명령이 아예 확인되기 전에 발생한 오류(예: 알 수 없는 하위 명령)도 일반 텍스트로 남습니다.

```bash
# Examples
$ docker agent plans list
$ docker agent plans list --json | jq '.plans[].name'
$ docker agent plans create release --file ./plan.md --title "Release plan" --status draft
$ cat plan.md | docker agent plans create release --file -
$ docker agent plans get release > plan.md            # content only; metadata on stderr
$ docker agent plans update release --file ./plan.md --expected-version 1
$ docker agent plans status release done --expected-version 2
$ docker agent plans export release --output ./plan.md
$ docker agent plans export release --output ./plan.md --force   # replace an existing file
$ docker agent plans delete release --expected-version 3
$ docker agent plans delete scratch --force
```

계획은 데이터 디렉터리(기본값 `~/.cagent/plans/`) 아래에 있으므로, `--data-dir`로 명령이 다룰 저장소를 선택합니다.

### `docker agent debug`

에이전트 구성이 어떻게 해석되는지 살펴보고 진단 출력을 생성하는 문제 해결용 하위 명령입니다. 구성이 예상대로 동작하지 않을 때 유용합니다. `debug`는 `docker agent --help`의 **Advanced Commands** 아래에 표시되며, 아래의 모든 하위 명령은 안정적이고 완전히 지원됩니다.

```bash
$ docker agent debug <subcommand> [flags]
```

| 하위 명령 | 설명 |
| --- | --- |
| `config <agent-file> [flavor...]` | 에이전트 구성을 완전히 해석된 표준 형식으로 출력합니다(기본값 적용, 참조 해석). [플레이버](../../configuration/flavors/index.md)를 지정하면 순서대로 적용하고 출력에서 `flavors` 섹션을 뺍니다. |
| `toolsets <agent-file>` | 구성의 각 에이전트가 노출하는 모든 도구 세트를 각 도구의 이름 및 설명과 함께 나열합니다. `--json`을 추가하면 각 도구의 매개변수, 어노테이션, 출력 스키마를 포함한 기계 판독용 출력을 얻습니다. 지연된 도구도 포함됩니다. |
| `tool <agent-file> <tool-name> [parameters-json]` | LLM 턴 없이 JSON 객체(기본값 `{}`)로 도구를 직접 호출합니다. `-a` / `--agent`로 에이전트를 선택하며, 선택하지 않으면 팀의 기본 에이전트를 사용합니다. `--json`을 추가하면 구조화된 콘텐츠와 미디어를 포함한 전체 결과를 얻습니다. 두 모드 모두 출력 전에 `tool_input_transform`, `tool_response_transform`, `post_tool_use` 훅이 이 순서대로 도구 호출 전후에 실행되며, 건너뛰려면 `--no-hook`을 추가합니다. 지연된 도구는 활성화하지 않고도 호출할 수 있습니다. |
| `skills <agent-file>` | 각 에이전트에서 발견된 스킬을 나열하고 포크된 스킬을 표시합니다. `--json`을 추가하면 기계 판독용 출력을 얻습니다. 파일로 뒷받침되는 스킬에는 `path` 필드가 포함됩니다(인라인 스킬에서는 생략). |
| `title <agent-file> <question>` | 세션을 시작하지 않고 TUI와 같은 제목 생성 경로(구성된 `title_model` 포함)로 `<question>`의 세션 제목을 생성합니다. [세션 제목](../sessions/index.md#session-titles)을 참고하세요. |
| `auth` | 사용 중인 토큰에서 파싱한 Docker 인증 정보(출처, 주체, 발급자, 만료, 사용자 이름/이메일)를 출력합니다. `--json`을 추가하면 기계 판독용 출력을 얻습니다. |
| `oauth list` | 저장된 MCP OAuth 토큰(리소스, 범위, 만료, 가려진 액세스 토큰)을 나열합니다. `--json`을 추가하면 기계 판독용 출력을 얻습니다. |
| `oauth remove <resource-url>` | 저장된 MCP OAuth 토큰을 제거합니다. |
| `oauth login <agent-file> <mcp-name>` | 구성에 선언된 원격 MCP 서버를 이름이나 URL로 지정해 대화형 OAuth 로그인을 수행합니다. [원격 MCP 서버](../remote-mcp/index.md)를 참고하세요. |

```bash
# Examples
$ docker agent debug config agent.yaml
$ docker agent debug config agent.yaml cheap with-shell
$ docker agent debug toolsets agent.yaml
$ docker agent debug toolsets agent.yaml --json
$ docker agent debug tool agent.yaml read_file '{"path":"README.md"}'
$ docker agent debug tool agent.yaml shell '{"cmd":"pwd"}' -a root --json
$ docker agent debug tool agent.yaml read_file '{"path":"README.md"}' --no-hook
$ docker agent debug skills agent.yaml
$ docker agent debug skills agent.yaml --json
$ docker agent debug title agent.yaml "How do I configure a fallback model?"
$ docker agent debug auth --json
$ docker agent debug oauth list
$ docker agent debug oauth login agent.yaml github
```

!!! warning "Warning"

    **`debug tool`은 실제 도구 호출을 실행합니다**

    호출은 파일을 수정하거나, 명령을 실행하거나, 외부 서비스에 접속할 수 있습니다. `--no-hook`을 설정하지 않으면 `tool_input_transform`, `tool_response_transform`, `post_tool_use` 훅(기본 제공 시크릿 가리기와 큰 결과 제한 포함)을 적용하지만, 그 밖의 모든 훅과 승인 확인은 우회합니다. 입력 변환은 인수를 다시 쓰거나 실행을 차단할 수 있습니다. 도구 사용 후 훅은 변환된 응답을 받으며 결과가 출력된 뒤 0이 아닌 상태로 종료하게 할 수 있지만, 도구의 부작용을 되돌릴 수는 없습니다. 텍스트 출력만 변환되고 구조화된 콘텐츠와 미디어는 바뀌지 않습니다. 큰 결과를 옮겨 담은 파일은 출력된 경로를 계속 사용할 수 있도록 시스템 임시 디렉터리에 보존됩니다. 에이전트 런타임이 필요한 도구(위임, 핸드오프 등)는 지원되지 않습니다. 명령이 종료되면 도구 세트가 중지되므로 기본 제공 백그라운드 작업은 시작할 수 없습니다. 대신 동기 명령에 `shell`을 사용하세요. 도구 오류는 결과를 출력하고 0이 아닌 상태로 종료합니다. 도구를 호출하기 전에 `debug toolsets --json`으로 매개변수 스키마를 확인하세요.

!!! warning "Warning"

    **`debug auth --json`은 전체 Bearer 토큰을 출력합니다**

    `debug auth`의 텍스트 출력은 토큰을 짧은 미리 보기로 잘라 표시하지만, `--json`은 가리지 않은 전체 JWT를 `token` 필드에 포함합니다. `debug auth --json` 출력을 로그, 이슈 트래커, 버그 보고서에 절대 붙여 넣지 마세요. 그 토큰을 가진 사람은 누구나 Docker에서 사용자 본인처럼 행동할 수 있습니다. 진단 출력을 공유할 때는 일반 텍스트 출력을 사용하거나 `token` 필드를 직접 가리세요.

`Source` 필드는 토큰의 출처를 나타냅니다. `docker desktop`이거나, `docker login`이 저장한 액세스 토큰을 교환해 얻은 경우 `minted from the stored access token`입니다. [Docker 인증](../../guides/secrets/index.md#docker-authentication)을 참고하세요.

`config`, `toolsets`, `tool`, `skills`, `title` 하위 명령에는 [런타임 구성 플래그](#runtime-configuration-flags)(`--working-dir`, `--models-gateway`, …)도 사용할 수 있습니다. `title`에는 추가로 `--model`을 사용해, 제목을 생성하기 전에 구성을 해석하는 데 쓰는 모델을 재정의할 수 있습니다.

### `docker-agent completion`

독립 실행형 `docker-agent` 바이너리용 셸 자동 완성 스크립트를 `bash`, `zsh`, `fish`, `powershell`용으로 생성합니다.

```bash
$ docker-agent completion <bash|zsh|fish|powershell>

# Examples
# Bash: load for the current session
$ source <(docker-agent completion bash)

# Zsh: install permanently (adjust the path for your $fpath)
$ docker-agent completion zsh > "${fpath[1]}/_docker-agent"
```

셸별 설치 안내는 `docker-agent completion <shell> --help`를 실행해 확인하세요.

`docker agent` CLI 플러그인을 사용할 때는 대신 Docker의 자동 완성을 사용하세요. 플러그인은 `docker agent completion` 명령을 제공하지 않습니다.

```bash
# Bash: load Docker CLI completion for the current session
$ source <(docker completion bash)

# Shell-specific installation instructions
$ docker completion <shell> --help
```

### 자체 업데이트

독립 실행형 GitHub 릴리스 바이너리로 설치한 경우 Docker Agent가 스스로 업데이트하도록 선택할 수 있습니다. 기본적으로 비활성화되어 있으며, 명령 하나 또는 셸 세션에서 활성화하려면 `DOCKER_AGENT_AUTO_UPDATE`를 참으로 해석되는 값(`1`, `true`, `yes`, `on`)으로 설정하세요.

```bash
$ DOCKER_AGENT_AUTO_UPDATE=1 docker agent run
```

활성화하면 모든 명령이 실행 전에 최신 GitHub 릴리스를 확인합니다. 더 새로운 릴리스가 있으면 대화형 세션은 설치할지 묻고, 비대화형 세션(CI, 파이프 입력)은 자동으로 진행합니다. 동의하면 Docker Agent는 사용 중인 OS/아키텍처용 에셋을 다운로드하고, 체크섬을 검증하고, 현재 바이너리를 교체한 뒤 같은 인수로 다시 실행합니다. 전체 메커니즘은 실패해도 안전합니다. 어느 단계에서든 실패하면 현재 바이너리를 실행합니다. 자체 업데이트는 `version`, `help`, `--help`/`-h`(하위 명령별 도움말 포함), `completion`, Docker CLI 플러그인 메타데이터 핸드셰이크에서는 절대 실행되지 않습니다.

전체 안내는 [선택적 자체 업데이트](../../getting-started/installation/index.md#optional-self-updates)를 참고하세요. Docker Desktop과 Homebrew 설치는 이미 업데이트를 관리하므로 이 기능이 필요 없습니다.

## 전역 플래그

다음 플래그는 모든 `docker agent` 명령에서 사용할 수 있습니다.

| 플래그 | 설명 |
| --- | --- |
| `-d, --debug` | 디버그 로깅을 활성화합니다(기본 위치: `~/.cagent/cagent.debug.log`) |
| `--log-file <path>` | 디버그 로그 위치를 직접 지정합니다(`--debug`와 함께 쓸 때만 사용) |
| `-o, --otel` | OpenTelemetry 관측 가능성(트레이스, 메트릭, 로그)을 활성화합니다. 수집기로 내보내려면 `OTEL_EXPORTER_OTLP_ENDPOINT`가 필요합니다. |
| `--cache-dir <path>` | 캐시 디렉터리를 재정의합니다(기본값: macOS에서 `~/Library/Caches/cagent`) |
| `--config-dir <path>` | 구성 디렉터리를 재정의합니다(기본값: `~/.config/cagent`). `DOCKER_AGENT_CONFIG_DIR`(이전 이름 `CAGENT_CONFIG_DIR`) 환경 변수도 읽습니다. |
| `--data-dir <path>` | 데이터 디렉터리를 재정의합니다(기본값: `~/.cagent`. `session.db`, 프롬프트 `history`, 워크트리, 계획 등을 보관). `DOCKER_AGENT_DATA_DIR`도 읽으며, 플래그가 우선합니다. |
| `--help` | 모든 명령의 도움말을 표시합니다 |

데이터 디렉터리 재정의에서는 맨 앞의 `~`를 홈 디렉터리로 확장합니다. `$`를 포함한 다른 문자는 그대로 취급합니다.

### OpenTelemetry 환경 변수

`--otel`을 활성화하면 표준 [OTel SDK 환경 변수](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/)(`OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_RESOURCE_ATTRIBUTES` 등)를 따릅니다. 추가로 Docker Agent 전용 변수 두 개가 GenAI 계측을 제어합니다.

| 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | `false` | `true`로 설정하면 프롬프트 텍스트, 모델 응답, 도구 인수, 도구 결과를 스팬 어트리뷰트로 캡처합니다. 이러한 필드에 PII가 포함될 수 있으므로 기본적으로 꺼져 있습니다. |
| `OTEL_SEMCONV_STABILITY_OPT_IN` | (이중 내보내기) | `gen_ai_latest_experimental`로 설정하면 [GenAI 시맨틱 규칙](https://opentelemetry.io/docs/specs/semconv/gen-ai/)의 사양에 정의된 `gen_ai.*` 키만 내보냅니다. 기본 이중 내보내기 모드는 기존 대시보드가 계속 동작하도록 `gen_ai.*` 키와 이전 키를 모두 내보냅니다. |

## 런타임 구성 플래그

다음 플래그는 에이전트를 불러오는 모든 명령(`run`, `run --exec`, `new`, `eval`, `serve api`, `serve mcp`, `serve a2a`, `serve acp`, `serve chat`)에서 사용할 수 있습니다. 위의 명령별 표에서 반복하지 않도록 여기에 한 번만 나열합니다.

| 플래그 | 설명 |
| --- | --- |
| `--working-dir <path>` | 세션의 작업 디렉터리를 설정합니다(도구와 상대 경로에 적용). 전체 TUI에서는 명시적으로 지정한 경로가 새 세션(`/new`, Ctrl+T, `+` 버튼)의 기본 디렉터리도 됩니다. `/new <dir>`은 한 세션에 대해서만 이를 재정의합니다. |
| `--env-from-file <path>` | 파일에서 환경 변수를 불러옵니다(반복 가능). |
| `--flavor <name>` | 구성의 `flavors` 섹션에 정의된 YAML 패치인 구성 플레이버를 활성화합니다(반복 가능하며 순서대로 적용). [플레이버](../../configuration/flavors/index.md)를 참고하세요. |
| `--code-mode-tools` | JavaScript로 다른 도구를 호출하는 단일 도구를 제공합니다(코드 모드 도구를 전역으로 강제). |
| `--models-gateway <addr>` | 모델 및 평가기 트래픽을 게이트웨이를 통해 라우팅합니다. `DOCKER_AGENT_MODELS_GATEWAY`(이전 이름 `CAGENT_MODELS_GATEWAY`) 환경 변수를 읽습니다. |
| `--hook-pre-tool-use <cmd>` | 도구 사용 전 훅 명령을 추가합니다(반복 가능). [훅](../../configuration/hooks/index.md)을 참고하세요. |
| `--hook-post-tool-use <cmd>` | 도구 사용 후 훅 명령을 추가합니다(반복 가능). |
| `--hook-session-start <cmd>` | 세션 시작 훅 명령을 추가합니다(반복 가능). |
| `--hook-session-end <cmd>` | 세션 종료 훅 명령을 추가합니다(반복 가능). |
| `--hook-on-user-input <cmd>` | 사용자 입력 시 훅 명령을 추가합니다(반복 가능). |
| `--hook-stop <cmd>` | 모델이 응답을 마쳤을 때 실행되는 중지 훅 명령을 추가합니다(반복 가능). |
| `--mcp-oauth-redirect-uri <url>` | 비관리형 OAuth 모드로 실행되는 MCP 서버의 OAuth `redirect_uri`로 알릴 공개 HTTPS URL입니다. 설정하면 클라이언트에 맡기지 않고 docker-agent가 PKCE와 코드 교환을 프로세스 안에서 처리합니다. 자세한 내용은 [원격 MCP](../remote-mcp/index.md)를 참고하세요. |

## 에이전트 참조

구성을 받는 명령은 여러 참조 유형을 지원합니다.

| 유형 | 예 |
| --- | --- |
| 로컬 파일 | `./agent.yaml` |
| OCI 레지스트리 | `docker.io/username/agent:latest` |
| Hub 축약형 | `myorg/agent:tag` |
| 별칭 | `pirate`(`docker agent alias add` 실행 후) |
| 기본값 | (인수 없음) 프로젝트 구성 또는 기본 제공 에이전트를 사용 |

!!! note "Note"

    **디버깅**

    문제가 있나요? 디버그 모드, 로그 분석, 일반적인 해결 방법은 [문제 해결](../../guides/troubleshooting/index.md)을 참고하세요.
