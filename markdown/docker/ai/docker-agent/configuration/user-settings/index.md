<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/user-settings/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 설정

_사용자 구성 파일에 있는 전역 설정 블록의 전체 레퍼런스입니다._

## 설정의 위치

Docker Agent는 에이전트 YAML과 별개로 하나의 사용자 수준 구성 파일을 읽습니다.

```text
~/.config/cagent/config.yaml
```

그 안의 `settings:` 블록에는 실행하는 모든 에이전트에 적용되는 기본 설정이 들어 있습니다. 모양, 동작, 알림, 그리고 몇 가지 전역 안전 기본값입니다. `settings:` 아래의 모든 항목은 선택 사항이며, 설정하지 않은 필드는 문서에 명시된 기본값을 사용합니다.

```yaml
# ~/.config/cagent/config.yaml
settings:
  theme: dracula
  lean: false
  sound: true
```

이 파일을 직접 편집할 일은 거의 없습니다. 대부분의 필드는 TUI의 `/settings` 대화 상자(**Appearance**, **Behavior**, **Notifications** 탭)에서 관리하며, 거기서 <kbd>Enter</kbd>를 누르면 변경 사항이 적용되고 저장됩니다. lean TUI에는 관련 동작 설정만 있는 더 작은 인라인 `/settings` 패널이 있습니다. 메시지 스티어링 또는 대기열 처리, 기본 도구 자동 승인, 자동 스냅샷, 캐시 안정 프롬프트, 캐시 미스 경고, 기본으로 lean UI 사용, 완료 소리와 소리를 재생할 소요 시간 임곗값, 이미지 렌더링, 시작 배너, 분할 diff, 작성된 파일의 전체 또는 마지막 10줄 미리 보기가 포함됩니다. 테마, 사이드바, 탭 설정은 없습니다. 값을 변경하려면 화살표 키나 <kbd>Space</kbd>를, 저장하려면 <kbd>Enter</kbd>를, 취소하려면 <kbd>Esc</kbd>를 사용하세요. **next launch**로 표시된 설정은 현재 세션을 변경하지 않습니다. 일부 필드(`permissions`, `hooks`, `keybindings`)는 대화 상자 UI가 없으며 파일을 직접 편집해야만 설정할 수 있습니다.

!!! note "Note"

    이 페이지는 `settings:`를 설명합니다. 사용자 구성 파일에는 `settings:` 외에도 `aliases:`, `providers:`, `board:`, `credential_helper:`, `sandbox_allowlist:` 같은 최상위 섹션이 있지만 여기서는 다루지 않습니다.

## 설정 레퍼런스

| 설정 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `hide_tool_results` | boolean | `false` | TUI에서 도구 호출 결과를 기본적으로 숨깁니다. `--hide-tool-results` 플래그 및 <kbd>Ctrl</kbd>+<kbd>O</kbd> 전환과 같습니다. |
| `expand_thinking` | boolean | `false` | 새 세션을 시작할 때 사고/도구 블록을 접지 않고 펼친 상태로 시작합니다. |
| `split_diff_view` | boolean | `true` | 파일 편집 diff를 통합 형식 대신 나란히 렌더링합니다. |
| `render_images` | boolean | `true` | Kitty 그래픽 프로토콜을 사용해 TUI에 이미지를 렌더링합니다. 도구 결과 이미지와 에이전트 응답의 Markdown 이미지 모두에 적용됩니다. 터미널이 Kitty를 지원하지 않으면 자동으로 비활성화됩니다. |
| `show_banner` | boolean | `true` | 빈 대화에 ASCII 아트 시작 배너를 표시합니다. 전체 TUI와 [lean TUI](../../features/tui/index.md#lean-tui) 모두에 적용됩니다. `/settings`의 **Appearance** 탭에서 관리합니다. |
| `theme` | string | `default` | 테마 이름으로, 내장 테마 또는 `~/.cagent/themes/<name>.yaml`에서 로드됩니다. 특수 값 `auto`는 터미널의 밝은/어두운 배경을 따릅니다. [테마 지정](../../features/tui/index.md#theming)을 참고하세요. |
| `theme_dark` | string | `default` | `theme: auto`이고 터미널 배경이 어두울 때 적용되는 테마입니다. |
| `theme_light` | string | `default-light` | `theme: auto`이고 터미널 배경이 밝을 때 적용되는 테마입니다. |
| `YOLO` | boolean | `false` | `autonomous` 안전 폴백을 전역으로 선택합니다. 일치하는 규칙이 없는 호출은 자동 승인되지만, deny 규칙, 세션 범위의 ask 규칙, `tool_guard`, `preempt_yolo` 훅은 여전히 차단하거나 확인을 요청할 수 있습니다. `--yolo` 플래그 및 `/yolo` 명령과 같습니다. `safety: autonomous`의 기존 별칭이며, 둘 다 설정되면 `safety`가 우선합니다. |
| `safety` | string | _설정되지 않음_ | 새 세션의 기본 [안전 모드](../permissions/index.md#safety-modes): `strict`, `balanced`, `restricted`, `autonomous`(그 밖의 값이면 구성 로드에 실패합니다). 기존 `YOLO` 플래그보다 우선합니다. 명시적인 `--safety`/`--yolo` 플래그와 별칭의 안전 옵션이 모두 지정되지 않았을 때 적용되며, 에이전트 YAML의 `agents.<name>.safety` / `runtime.safety` 기본값보다 우선합니다. 재개된 세션의 모드는 절대 변경하지 않습니다. |
| `lean` | boolean | `false` | 대화형 실행에서 전체 TUI 대신 [lean TUI](../../features/tui/index.md#lean-tui)(화면 요소를 최소화한 단순한 인터페이스)를 기본값으로 사용합니다. |
| `tab_title_max_length` | int | `20` | 탭 제목의 최대 표시 길이입니다. 더 긴 제목은 말줄임표로 잘립니다. |
| `lean_full_file_preview` | boolean | `false` | lean TUI에서 스트리밍되는 파일 쓰기를 마지막 10줄 대신 전체로 표시합니다. lean `/settings` 패널의 **Written file preview**로 관리합니다. |
| `restore_tabs` | boolean | `false` | TUI를 시작할 때 이전에 열려 있던 탭을 복원합니다. |
| `sound` | boolean | `false` | 작업이 성공하거나 실패하면 알림 소리를 재생합니다. |
| `sound_threshold` | int | `10` | 성공 소리를 재생하기 위해 작업이 실행되어야 하는 최소 시간(초)입니다(실패 소리는 항상 재생됩니다). |
| `snapshot` | boolean | `false` | 턴 경계에서 자동 shadow-git 스냅샷을 전역으로 활성화합니다. [스냅샷](../../features/snapshots/index.md)을 참고하세요. |
| `cache_stable_prompts` | boolean | `false` | 변하는 신뢰된 컨텍스트(날짜, 환경 정보, 동적 프롬프트 파일)를 고정된 시스템 접두부에서 제외하고 대신 시간순 업데이트로 덧붙여, 긴 세션에서 프롬프트 캐시 적중률을 높입니다. |
| `warn_on_cache_miss` | boolean | `false` | 세션에서 첫 번째 이후의 모델 호출이 캐시된 입력 토큰이 없다고 보고하면(프롬프트 캐시 미스) 경고합니다. `/settings`의 **Notifications** 탭에서 관리합니다. |
| `busy_send_mode` | string | `steer` | 에이전트가 작업하는 동안 보낸 메시지를 처리하는 방식입니다. `steer`는 진행 중인 스트림에 메시지를 주입하고, `queue`는 현재 턴이 끝날 때까지 보류합니다. |
| `interrupt_confirmation` | string | `always` | <kbd>Esc</kbd> 키가 실행 중인 스트림을 중단하는 방식을 제어합니다. `always`(기본값)는 확인 대화 상자를 표시하고, `double-tap`은 1초 안에 <kbd>Esc</kbd>를 두 번 눌러야 하며, `none`은 확인 없이 즉시 중단합니다. `/settings`의 **Behavior** 탭에서 관리합니다. |
| `permissions` | object | _설정되지 않음_ | 전역 도구 권한 규칙(`allow` / `ask` / `deny`)으로, 에이전트 수준 및 세션 수준 권한과 병합됩니다. [권한](../permissions/index.md#global-permissions)을 참고하세요. |
| `hooks` | object | _설정되지 않음_ | 모든 에이전트에 적용되는 전역 수명 주기 훅으로, 에이전트 구성 및 CLI 훅에 더해집니다. [전역(사용자 수준) 훅](../hooks/index.md#global-user-level-hooks)을 참고하세요. |
| `keybindings` | array | _설정되지 않음_ | TUI 키보드 단축키를 다시 매핑합니다. 전체 동작 목록과 구문은 [사용자 지정 키 바인딩](../../features/tui/index.md#custom-keybindings)을 참고하세요. |
| `layout` | object | _설정되지 않음_ | 사이드바 위치와 섹션 표시 여부입니다. 아래의 [레이아웃 설정](#layout-settings)을 참고하세요. |

## 레이아웃 설정

`layout`은 TUI의 사이드바를 사용자 지정합니다. 제로 값(`layout:` 블록을 생략하거나 필드를 뺀 경우)이 기본값입니다. 사이드바는 오른쪽에 있고, **Plans**를 제외한 모든 섹션이 표시되며, 간격은 보통입니다.

| 필드 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `sidebar_position` | string | `right` | `right`, `left`, `top`, `bottom` 중 하나입니다. left/right는 전체 세로 사이드바를 유지하고, top/bottom은 간결한 가로 띠로 렌더링합니다. |
| `section_spacing` | string | `normal` | `compact`, `normal`, `relaxed` 중 하나로, 사이드바 섹션 사이의 빈 줄 수입니다. |
| `hide_session_path` | boolean | `false` | git 브랜치를 포함한 작업 디렉터리(세션 경로) 줄을 숨깁니다. |
| `hide_usage` | boolean | `false` | 토큰 사용량 섹션을 숨깁니다. |
| `hide_agents` | boolean | `false` | Agents 섹션을 숨깁니다. |
| `active_agents_only` | boolean | `false` | Agents 섹션(및 top/bottom 띠)에 구성된 팀 전체 대신 현재 세션에서 활성 상태인 에이전트만 표시합니다. Agents 섹션이 숨겨져 있으면 무시됩니다. |
| `hide_tools` | boolean | `false` | Tools 섹션을 숨깁니다. |
| `show_plans` | boolean | `false` | 공유 계획을 위한 [Plans 사이드바 섹션](../../features/tui/index.md#plans-sidebar)을 표시합니다. 전체 left/right 사이드바는 최근에 업데이트된 계획 다섯 개를 나열하고, 간결한 레이아웃은 개수와 브라우저 단축키를 표시합니다. |
| `hide_todos` | boolean | `false` | Todos 섹션을 숨깁니다. |

```yaml
settings:
  layout:
    sidebar_position: left
    section_spacing: compact
    hide_usage: true
    show_plans: true
```

`/settings` → **Appearance** → **Sidebar sections**에서 **Plans**를 활성화하거나, 위와 같이 `settings.layout.show_plans: true`로 설정하세요. 이는 전역 사용자 기본 설정이며, 에이전트 구성 필드나 세션별 계획이 아닙니다. `/plans` 및 `docker agent plans`와 같은 공유 계획 저장소를 표시하며, 자유 형식 상태를 활성이나 완료로 분류하지 않습니다. 이 섹션은 lean 모드와 `--sidebar=false`에서는 계속 숨겨집니다.

## 전체 예제

```yaml
# ~/.config/cagent/config.yaml
settings:
  theme: auto
  theme_dark: dracula
  theme_light: default-light
  lean: false
  expand_thinking: false
  split_diff_view: true
  render_images: true
  show_banner: true
  hide_tool_results: false
  sound: true
  sound_threshold: 10
  snapshot: true
  cache_stable_prompts: true
  warn_on_cache_miss: true
  busy_send_mode: queue
  interrupt_confirmation: double-tap
  restore_tabs: true
  tab_title_max_length: 24
  layout:
    sidebar_position: right
    section_spacing: normal
  permissions:
    deny:
      - "shell:cmd=sudo*"
    allow:
      - "read_*"
  hooks:
    session_start:
      - type: command
        command: "~/.config/cagent/hooks/session-start.sh"
  keybindings:
    - action: "commands"
      keys: ["f2", "ctrl+k"]
```

## 우선순위 규칙

사용자 설정은 **우선순위가 낮은** 출처입니다. 기본값을 정할 뿐이며, 더 구체적인 것이 우선합니다.

- **CLI 플래그가 사용자 설정보다 우선합니다. 단, 일반 불리언 플래그를 `true`에서 `false`로 바꾸는 경우는 예외입니다.** `docker agent run` 플래그가 어떤 설정에 대응하는 경우, 특정 실행에 플래그를 전달하면 그 실행에서만 설정보다 우선하며, 플래그는 저장된 사용자 구성 파일을 절대 수정하지 않습니다. 이는 `--lean` / `lean`, `--theme` / `theme`, 안전 플래그 `--safety` / `--yolo`(아래 참고)에서는 그대로 성립합니다. 이 플래그들은 명령줄에 명시적으로 전달되었는지를 추적하기 때문입니다. `--hide-tool-results` / `hide_tool_results`는 그렇지 않습니다. "명시적으로 설정되었는지"를 추적하지 않는 일반 불리언이므로, `--hide-tool-results=false`를 전달해도 저장된 `hide_tool_results: true` 설정을 그 실행에서 끌 수 없습니다. 저장된 `true`가 우선하여 플래그 위에 다시 적용됩니다. 플래그를 전달해 *켜는* 것은 저장된 설정과 관계없이 예상대로 동작합니다.
- **안전에는 완전히 명시된 자체 우선순위 체계가 있습니다.** **새** 세션에서는 다음 순서에서 가장 먼저 나오는 출처가 적용됩니다. 명시적인 `--safety` 플래그 > 명시적인 `--yolo` 플래그 > 별칭의 `safety`/`yolo` 옵션 > `settings.safety`/`settings.YOLO` > 에이전트 YAML의 `agents.<name>.safety` > 에이전트 YAML의 `runtime.safety` > 내장 기본값(읽기 전용 도구는 자동 승인, 나머지는 모두 확인 요청). 각 범위에서 `safety` 필드는 기존 `YOLO`/`yolo` 불리언보다 우선합니다. 따라서 사용자 설정은 에이전트 작성자가 YAML에 선언한 어떤 것보다도 우선합니다. 파일, URL, OCI 레지스트리에서 로드된 에이전트 구성은 사용자의 `settings.safety`, 별칭 옵션, CLI 플래그를 절대 재정의할 수 없습니다. 명시적인 `--yolo=false`는 그 실행에서 저장된 `YOLO: true` / 별칭 `yolo`를 억제합니다(다른 설정과 YAML 기본값은 여전히 적용됩니다). **재개된 세션은 저장된 모드를 유지합니다.** 설정과 별칭 기본값은 재개된 세션에 영향을 주지 않으며, 명시적인 `--safety` 또는 `--yolo` 플래그만이 재개 시 모드를 재정의합니다. [안전 모드](../permissions/index.md#safety-modes)를 참고하세요.
- **별칭은 CLI 플래그와 사용자 설정 사이에 위치합니다.** [별칭](../../features/cli/index.md#docker-agent-alias)(`docker agent alias add ...`)에는 자체 `yolo`, `safety`, `model`, `hide_tool_results`, `sandbox` 기본값을 묶어 둘 수 있습니다. 이 값들은 사용자 설정과 마찬가지로 해당 플래그가 명시적으로 전달되지 않았을 때 적용되지만, 사용자 설정보다 나중에 결정되므로 별칭에서 선택한 값이 전역 기본값보다 우선합니다.
- **권한은 재정의되지 않고 병합됩니다.** 전역 `settings.permissions`와 에이전트 자체의 `permissions:`는 평가 전에 하나의 `deny` → `allow` → `ask` 패턴 집합으로 결합됩니다. 전역 deny는 에이전트 구성이 무엇을 허용하든 항상 차단합니다. [병합 동작](../permissions/index.md#merging-behavior)을 참고하세요.
- **훅은 재정의되지 않고 추가됩니다.** 특정 수명 주기 이벤트에 대해 에이전트 구성, `settings.hooks`, `hooks.d/` 드롭인, `--hook-*` CLI 플래그의 훅이 이 순서대로 **모두** 실행됩니다. 전역 훅은 개별 에이전트가 억제할 수 없습니다.
- **나머지는 모두 단순한 기본값입니다.** 대응하는 CLI 플래그나 에이전트 구성이 없는 필드(`sound`, `sound_threshold`, `restore_tabs`, `tab_title_max_length`, `split_diff_view`, `render_images`, `show_banner`, `cache_stable_prompts`, `warn_on_cache_miss`, `busy_send_mode`, `keybindings`, `layout`)는 오직 `settings:`(또는 이를 기록하는 `/settings` 대화 상자)에서만 가져오며, 실행별로 재정의할 방법이 없습니다.
