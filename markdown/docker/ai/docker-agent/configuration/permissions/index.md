<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/permissions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 권한

_어떤 도구를 자동으로 실행할지, 확인을 요구할지, 완전히 차단할지 제어합니다._

## 개요

권한을 사용하면 도구 실행을 세밀하게 제어할 수 있습니다. 자동 승인되어 묻지 않고 실행되는 도구, 사용자 확인이 필요한 도구, 완전히 차단되는 도구를 구성할 수 있습니다.

!!! note "Note"

    **평가 순서**

    권한은 **Deny → Allow → Ask** 순서로 평가됩니다. deny 패턴이 가장 우선하고 그다음이 allow 패턴이며, 나머지는 모두 세션의 [안전 모드](#safety-modes)로 넘어갑니다.

## 안전 모드

모든 세션은 **안전 모드**로 실행되며, 이 모드는 도구 호출과 일치하는 권한 규칙이 없을 때 어떻게 할지 결정합니다. 런타임은 각 호출에 `safe`(`ls`나 `git status`처럼 안전 목록에 있는 셸 명령 또는 읽기 전용으로 어노테이션된 도구), `destructive`(`rm -rf` 같은 파괴적인 셸 명령 또는 파괴적이라고 어노테이션된 도구), `unknown` 중 하나의 레이블을 붙이고, 모드는 그 레이블을 기준으로 통과 여부를 정합니다. 명령 분류는 `shell`과 `run_background_job` 모두에 적용됩니다.

| 모드 | safe | destructive | unknown |
| ---- | ---- | ----------- | ------- |
| `strict` | 확인 요청 | 확인 요청 | 확인 요청 |
| `balanced` | **허용** | 확인 요청 | 확인 요청 |
| `restricted` | **허용** | 거부 | 거부 |
| `autonomous` | **허용** | **허용** | **허용** |

- **`strict`**는 읽기 전용 호출을 포함한 모든 도구 호출에 대해 확인을 요청합니다. `allow:` 규칙만이 확인 요청을 없앨 수 있습니다.
- **`balanced`**는 안전한 호출을 묻지 않고 실행하고 나머지는 모두 확인을 요청합니다.
- **`restricted`**는 무인/헤드리스 실행을 위한 실패 시 차단(fail-closed) 프로필입니다. 안전한 호출은 묻지 않고 실행하고 나머지는 모두 **묻지 않고 거부**합니다. 이 모드의 폴백은 확인을 요청하는 일이 없습니다. 사용자 지정 규칙은 여전히 우선합니다. `allow:` 규칙은 destructive/unknown 호출을 승인할 수 있고, `deny:` 규칙은 항상 차단하며, 세션 범위의 `ask:` 규칙은 여전히 확인을 요청합니다(`preempt_yolo` 훅도 그럴 수 있습니다). restricted는 원치 않는 도구 호출에 대한 심층 방어 수단이지 보안 경계가 아닙니다. 실제 격리가 필요하면 [샌드박스 모드](../sandbox/index.md)를 사용하세요.
- **`autonomous`**는 기존 `--yolo` 동작으로, 모든 것을 실행합니다. `deny:` 규칙, 세션 범위의 `ask:` 규칙, `tool_guard`, `preempt_yolo` 훅만이 여전히 실행을 제한합니다.

모드는 `--safety` 플래그(`docker-agent run --safety balanced ...`)나 `safety_policy` 필드로 선택합니다. 이 필드는 세션을 생성할 때(`POST /api/sessions`) 또는 세션 도중에(`PATCH /api/sessions/:id/safety-policy`) 지정할 수 있습니다. 확인 프롬프트에서 바로 상향할 수도 있습니다(`B`는 balanced로, `A`는 autonomous로 전환합니다. `restricted` 폴백은 확인을 요청하지 않으므로 이 모드는 플래그/구성/API로만 선택할 수 있습니다). 모드를 선택하지 않은 세션은 예전부터의 기본값을 유지합니다. 즉, 읽기 전용 도구는 자동 승인하고 나머지는 모두 확인을 요청합니다.

### 선언적 안전 기본값

안전 모드는 YAML에서 네 가지 범위의 **기본값**으로 선언할 수도 있습니다.

| 범위 | 위치 | 소유자 |
| ----- | -------- | ----- |
| 별칭 | `~/.config/cagent/config.yaml`의 `aliases.<name>.safety`(또는 `docker agent alias add ... --safety <mode>`) | 사용자 |
| 전역 설정 | `~/.config/cagent/config.yaml`의 `settings.safety` | 사용자 |
| 에이전트별 | 에이전트 YAML의 `agents.<name>.safety` | 에이전트 작성자 |
| 구성 전체 | 에이전트 YAML의 `runtime.safety` | 에이전트 작성자 |

```yaml
# Agent YAML (author-declared defaults)
runtime:
  safety: balanced # config-wide default for new sessions

agents:
  root:
    safety: strict # overrides runtime.safety for this agent
```

네 필드 모두 정식 모드 네 가지인 `strict`, `balanced`, `restricted`, `autonomous`만 받습니다(작성자가 `autonomous`를 선언하는 것도 가능합니다). 그 밖의 값이면 해당 필드의 이름을 알려 주는 오류와 함께 로드에 실패합니다. 기존 표기인 `settings.YOLO`, 별칭의 `yolo` 옵션, `--yolo` 플래그는 `autonomous`의 별칭으로 남아 있습니다. 같은 범위에서 둘 다 설정되면 `safety`가 기존 `YOLO`/`yolo`보다 우선합니다.

**새** 루트 세션에서는 다음 순서에서 가장 먼저 나오는 출처가 적용됩니다.

1. 명시적인 `--safety` 플래그
2. 명시적인 `--yolo` 플래그
3. 별칭의 `safety`/`yolo` 옵션
4. `settings.safety`/`settings.YOLO`(사용자 구성)
5. 선택한 에이전트의 `agents.<name>.safety`
6. `runtime.safety`
7. 예전부터의 기본값(읽기 전용 도구는 자동 승인, 나머지는 모두 확인 요청)

**세션을 재개할 때는 기본값을 다시 적용하지 않습니다.** 해당 실행에 `--safety`나 `--yolo` 플래그를 명시적으로 전달하지 않는 한 저장된 모드가 유지됩니다. 에이전트 전환, 핸드오프, 위임된 하위 에이전트 세션은 모드를 재설정하지 않고 활성 세션의 모드를 상속합니다.

`safety_policy` 없이 API(`POST /api/sessions`)로 생성한 세션은 첫 실행이 시작될 때 작성자가 선언한 기본값(5~6)을 받습니다. 이때가 에이전트 구성이 로드되는 가장 이른 시점입니다. 첫 실행 전에 서버가 다시 시작되면 세션은 모드가 설정되지 않은 예전부터의 기본값(7)을 유지합니다.

!!! warning "Warning"

    **신뢰: 작성자의 기본값은 결코 사용자보다 우선하지 않습니다.** `runtime.safety`와 `agents.<name>.safety`는 에이전트 작성자가 작성하며, 그 구성은 URL이나 OCI 레지스트리에서 가져온 것일 수도 있습니다. 이 값들은 사용자가 선호를 밝히지 않았을 때 빈자리를 채울 뿐입니다. 사용자가 소유한 출처(CLI 플래그, 별칭 옵션, 사용자 설정)는 항상 우선하며, 재개된 세션은 저장된 모드를 유지합니다. 그렇더라도 작성자 기본값이 `autonomous`이면 새 세션은 모든 도구 호출을 묻지 않고 실행합니다. 타사 구성은 실행하기 전에 검토하거나, `settings.safety` / `--safety`로 자신만의 하한을 고정하세요.

**사용자 지정 규칙은 항상 모드보다 우선**하지만 한 가지 비대칭이 있습니다. 에이전트의 YAML(또는 전역 구성)에 작성된 `ask:` 규칙은 에이전트 작성자의 권고이므로 사용자가 선택한 `balanced`/`restricted`/`autonomous` 모드에 양보합니다(`restricted`에서는 확인을 요청하는 대신 모드의 허용 또는 거부 판정으로 결정됩니다). 반면 세션 수준에서 부여된 `ask:` 규칙(대화형 "always ask" 결정, 세션 권한 API)은 항상 확인을 요청합니다.

## 권한 수준

권한은 두 수준에서 정의할 수 있습니다.

| 수준 | 위치 | 범위 |
| ----- | -------- | ----- |
| **에이전트 수준** | 에이전트 YAML 구성(`permissions:` 섹션) | 해당 에이전트 구성에만 적용 |
| **전역(사용자 수준)** | `~/.config/cagent/config.yaml`의 `settings.permissions` 아래 | 실행하는 모든 에이전트에 적용 |

훅도 같은 사용자 구성 패턴을 따릅니다. 에이전트 수준 훅은 `agents.<name>.hooks` 아래에, 전역 훅은 `settings.hooks` 아래에 둡니다. [훅](../hooks/index.md#global-user-level-hooks)을 참고하세요.

두 수준 모두 같은 `allow`/`ask`/`deny` 패턴 구문을 사용합니다. 둘 다 있으면 시작할 때 **병합**되어 두 출처의 패턴이 하나의 검사기로 결합됩니다. 자세한 내용은 [병합 동작](#merging-behavior)을 참고하세요.

## 에이전트 수준 구성

```yaml
agents:
  root:
    model: openai/gpt-4o
    description: Agent with permission controls
    instruction: You are a helpful assistant.

permissions:
  # Auto-approve these tools (no confirmation needed)
  allow:
    - "read_file"
    - "read_*" # Glob patterns
    - "shell:cmd=ls*" # With argument matching

  # Ask when no deny or allow pattern matches (subject to the safety mode)
  ask:
    - "shell:cmd=git push*"
    - "write_file:path=/home/user/important/*"

  # Block these tools entirely
  deny:
    - "shell:cmd=sudo*"
    - "shell:cmd=rm*-rf*"
    - "dangerous_tool"
```

세 목록은 `deny` → `allow` → `ask` 순서로 평가됩니다. `ask:` 항목은 일치하는 allow 규칙을 재정의하지 않으므로, 확인이 필요한 곳에서는 allow 규칙의 범위를 좁히거나 제거하세요. 또한 팀 수준의 ask는 위에서 설명한 대로 활성 안전 모드에 양보합니다.

## 전역 권한

전역 권한을 사용하면 어떤 에이전트 구성을 실행하든 **모든** 에이전트에 규칙을 강제할 수 있습니다. 사용자 구성 파일에 정의합니다.

```yaml
# ~/.config/cagent/config.yaml
settings:
  permissions:
    deny:
      - "shell:cmd=sudo*"
      - "shell:cmd=rm*-rf*"
    allow:
      - "read_*"
      - "shell:cmd=ls*"
      - "shell:cmd=cat*"
```

전역 권한은 어디에나 적용되는 개인 안전장치를 설정할 때 유용합니다. 예를 들어 각 에이전트 구성에 해당 규칙이 들어 있기를 기대하지 않고도 `sudo`를 항상 차단하거나 읽기 전용 도구를 항상 자동 승인할 수 있습니다.

### 병합 동작

전역 권한과 에이전트 수준 권한이 모두 있으면 평가 전에 하나의 패턴 집합으로 병합됩니다. 병합은 다음과 같이 동작합니다.

- **어느 출처의 deny 패턴이든 도구를 차단합니다.** 전역 deny는 에이전트 수준 allow로 재정의할 수 없으며, 그 반대도 마찬가지입니다.
- **어느 출처의 allow 패턴이든 도구를 자동 승인합니다**(일치하는 deny 패턴이 없는 경우).
- **어느 출처의 ask 패턴이든 일치하는 deny나 allow 패턴이 없을 때만 고려됩니다.** strict 모드나 기존 모드에서는 확인을 요청하지만, 활성 모드가 `balanced`, `restricted`, `autonomous`이면 양보합니다.

병합 후에도 평가 순서는 동일합니다. **Deny > Allow > Ask > 안전 모드 폴백** 순입니다.

!!! tip "Tip"

    **예: 전역 deny + 에이전트 allow**

    전역 구성이 `shell:cmd=sudo*`를 거부하고 에이전트 구성이 `shell:cmd=sudo apt update`를 허용하면 deny가 우선합니다. deny 패턴은 출처와 관계없이 항상 우선합니다.

## 패턴 구문

권한은 glob 방식 패턴을 지원하며, 선택적으로 인수도 일치시킬 수 있습니다.

### 단순 패턴

| 패턴           | 일치 대상                      |
| -------------- | ------------------------------ |
| `shell`        | `shell` 도구와 정확히 일치     |
| `read_*`       | `read_`로 시작하는 모든 도구   |
| `github_*`     | 모든 GitHub MCP 도구           |
| `*`            | 모든 도구                      |

### 인수 일치

`tool:arg=pattern` 구문을 사용하면 인수 값을 기준으로 도구를 일치시킬 수 있습니다.

```yaml
permissions:
  allow:
    # Allow shell only when cmd starts with "ls" or "cat"
    - "shell:cmd=ls*"
    - "shell:cmd=cat*"

    # Allow edit_file only in specific directory
    - "edit_file:path=/home/user/safe/*"

  deny:
    # Block shell with sudo
    - "shell:cmd=sudo*"

    # Block writes to system directories
    - "write_file:path=/etc/*"
    - "write_file:path=/usr/*"
```

!!! note "Note"

    **인수 값 안의 콜론은 그대로 유지됩니다.** 인수 조건 사이의 `:key=` 토큰 경계에서만 패턴이 나뉩니다. 값 안에 나타나는 콜론은 일반 문자로 취급되며 새 조건을 시작하지 않습니다. 인수 일치 패턴을 작성하기 전에 도구의 실제 인수 이름(그리고 문자열을 받는지 목록을 받는지)을 확인하세요.

### 여러 인수 조건

콜론으로 여러 인수 조건을 연결합니다. 모든 조건이 일치해야 합니다.

```yaml
permissions:
  allow:
    # Allow shell with ls in current directory
    - "shell:cmd=ls*:cwd=."

  deny:
    # Block shell with rm -rf anywhere
    - "shell:cmd=rm*:cmd=*-rf*"
```

## Glob 패턴 규칙

패턴은 filepath.Match의 의미 체계를 따르며 몇 가지 확장이 있습니다.

- `*` - 임의의 문자 시퀀스와 일치(공백 포함)
- `?` - 임의의 한 문자와 일치
- `[abc]` - 집합에 있는 임의의 문자와 일치
- `[a-z]` - 범위에 있는 임의의 문자와 일치

일치 여부를 판단할 때 **대소문자를 구분하지 않습니다**.

!!! tip "Tip"

    **끝에 오는 와일드카드**

    `sudo*`처럼 끝에 오는 와일드카드는 공백을 포함한 모든 문자와 일치하므로, `sudo*`는 `sudo rm -rf /`와 일치합니다.

## 결정 유형

| 결정      | 동작                                                |
| --------- | --------------------------------------------------- |
| **Allow** | 사용자 확인 없이 도구를 즉시 실행                   |
| **Ask**   | 도구를 실행하기 전에 사용자가 확인해야 함(기본값)   |
| **Deny**  | 도구를 차단하고 에이전트에 오류를 반환              |

## 예제

### 읽기 전용 에이전트

모든 읽기 작업을 허용하고 모든 쓰기를 차단합니다.

```yaml
permissions:
  allow:
    - "read_file"
    - "read_multiple_files"
    - "list_directory"
    - "directory_tree"
    - "search_files_content"
  deny:
    - "write_file"
    - "edit_file"
    - "shell"
```

### 안전한 셸 에이전트

특정한 안전한 명령은 허용하고 위험한 명령은 차단합니다.

```yaml
permissions:
  allow:
    - "shell:cmd=ls*"
    - "shell:cmd=cat*"
    - "shell:cmd=grep*"
    - "shell:cmd=find*"
    - "shell:cmd=head*"
    - "shell:cmd=tail*"
    - "shell:cmd=wc*"
  deny:
    - "shell:cmd=sudo*"
    - "shell:cmd=rm*"
    - "shell:cmd=mv*"
    - "shell:cmd=chmod*"
    - "shell:cmd=chown*"
```

### MCP 도구 권한

정규화된 이름으로 MCP 도구를 제어합니다.

```yaml
permissions:
  allow:
    # Allow all GitHub read operations
    - "github_get_*"
    - "github_list_*"
    - "github_search_*"
  deny:
    # Block destructive GitHub operations
    - "github_delete_*"
    - "github_close_*"
```

## 훅과 결합하기

권한은 [훅](../hooks/index.md)과 함께 동작합니다. 평가 순서는 다음과 같습니다.

1. **`tool_input_transform` 훅** 실행: 분류, 가드, 권한 검사 전에 인수를 패치합니다.
2. **`tool_guard` 훅** 실행: 필수 검사입니다. deny는 최종 결정이며 ask는 새로운 확인을 요구합니다(정책이 호출을 거부하는 경우 제외).
3. **`preempt_yolo` pre_tool_use 훅** 실행: 기존의 필수 검사이며, 기존 세션 승인 예외가 그대로 적용됩니다.
4. **deny** 패턴 확인: 일치하면 도구가 차단됩니다.
5. **allow** 패턴 확인: 일치하면 도구가 자동 승인됩니다.
6. **ask** 패턴 확인: 일치하면 기본 `pre_tool_use` 레인을 건너뛰고 사용자에게 직접 확인을 요청합니다.
7. 일치하는 규칙이 없으면 호출의 안전 레이블에 **[안전 모드](#safety-modes)** 적용: 자동 승인할 수 있습니다(`restricted`에서는 거부할 수 있습니다).
8. 모드의 결과가 "ask"이면 **pre_tool_use 훅** 실행: 훅은 허용, 거부, 확인 요청을 할 수 있습니다.
9. 결정이 없으면 **사용자에게 확인 요청**

기본 레인의 훅은 모드가 "ask"로 보낸 호출만 볼 수 있으며, deny 결정이나 명시적인 `ask:` 규칙을 재정의할 수 없습니다. 훅이 인수를 다시 쓰면 실행 전에 필수 검사와 권한 규칙이 다시 평가됩니다. 이 재검사 중에 새로 ask가 나오면 새로운 확인이 필요하며, 이전 승인으로 우회할 수 없습니다. [도구 단계](../hooks/index.md#tool-phases-transform-guard-approve)를 참고하세요.

!!! warning "Warning"

    **보안 참고 사항**

    권한은 클라이언트 측에서 적용됩니다. 실수로 인한 작업을 막는 데 도움이 되지만, 신뢰할 수 없는 에이전트에 대한 보안 경계로 의존해서는 안 됩니다. 더 강력한 격리가 필요하면 [샌드박스 모드](../sandbox/index.md)를 사용하세요.
