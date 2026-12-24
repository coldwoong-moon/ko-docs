<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/commands/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 명령

_프롬프트를 보내거나, URL을 열거나, 에이전트를 전환하는 슬래시 명령을 정의합니다._

## 슬래시 명령이란

슬래시 명령은 사용자가 전체 프롬프트를 입력하는 대신 TUI(`/df`, `/deploy`, `/plan`)나 CLI(`docker agent run agent.yaml /df`)에 입력하는 이름 있는 단축 명령입니다. 모든 에이전트는 `commands:` 아래에 자체 명령을 선언할 수 있으며, 최상위 `commands:` 그룹을 사용하면 여러 에이전트가 중복 없이 같은 명령 모음을 공유할 수 있습니다.

에이전트가 사용 중일 때 대기열에 들어가는 일반 채팅 메시지와 달리, 슬래시 명령(기본 제공 명령과 이름 있는 명령 모두)은 응답 도중에도 즉시 실행됩니다.

명령에는 세 가지 형태가 있습니다.

| 형태 | 하는 일 |
| --- | --- |
| [프롬프트 명령](#prompt-commands) | 현재 에이전트에 프롬프트 보내기 |
| [URL 명령](#url-commands) | 사용자의 브라우저에서 링크 열기(전체 TUI만 해당) |
| [에이전트 전환 명령](#agent-switching-commands) | 활성 에이전트를 전환하고 선택적으로 프롬프트 보내기(전체 TUI 및 CLI) |

!!! important "Important"

    **프런트엔드에 따라 동작이 다릅니다**

    `url`과 `agent`는 **전체 TUI**에서만 완전히 적용되며, 전체 TUI는 `agent`보다 `url`을 먼저 확인합니다(URL 명령은 브라우저를 열고 거기서 멈추며, 에이전트 전환 명령은 지침을 보내기 전에 전환합니다). **경량 TUI**는 두 필드 모두 특별히 처리하지 않습니다. 명령의 확장된 텍스트를 확인하여 채팅 메시지로 보내기만 하므로, URL만 있는 명령은 슬래시 명령 뒤에 온 텍스트를 별다른 표시 없이 보내고(대개 아무것도 없으며 브라우저도 열지 않음), 에이전트 전환 명령은 지침을 대상이 아닌 *현재* 에이전트에 보냅니다. **CLI**(`docker agent run agent.yaml /command`)는 전체 TUI처럼 에이전트를 전환하지만, 열 브라우저가 없으므로 `url`은 아무 효과가 없습니다. **HTTP API**(`POST /api/sessions/:id/agent/:agent`)는 에이전트 전환 명령을 서버 측에서 처리합니다. 메시지 내용이 `agent` 필드가 설정된 슬래시 명령으로 시작하면 턴이 실행되기 전에 활성 에이전트가 전환되고 메시지가 다시 작성됩니다. 프롬프트 전용 명령과 URL 명령은 서버 측에서 처리되지 않고 변경 없이 모델로 전달됩니다.

**ACP 프런트엔드**는 리터럴 프롬프트 명령과 에이전트 전환 명령을 지원하며, 뒤따르는 인수와 첨부 파일을 유지합니다. URL을 여는 명령이나 동적 JavaScript/뱅(bang) 도구 명령은 실행하지 않습니다. 이러한 명령은 검색에서 제외되고 호출하면 거부됩니다. 검색은 지침을 확장하거나 도구를 시작하지 않습니다. ACP 명령은 전체 TUI의 즉시 실행 동작 대신 일반적인 세션 턴 수락 방식을 사용합니다. 기본 제공 명령과 제한 사항은 [ACP 슬래시 명령](../../features/acp/index.md#slash-commands)을 참고하세요.

## 프롬프트 명령

가장 간단한 형태로, 문자열 값이 현재 에이전트에 보내는 지침이 됩니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: A system administrator assistant.
    instruction: You are a system administrator.
    commands:
      df: "Check how much free space I have on my disk"
      logs: "Show me the last 50 lines of system logs"
      greet: "Say hello to ${env.USER}"
```

더 세밀하게 제어하려면 `instruction:` 필드가 있는 객체 형식을 사용하고, 자동 완성 대화 상자와 도움말 텍스트에 표시되는 `description:`을 선택적으로 추가합니다.

```yaml
commands:
  deploy:
    description: "Deploy the application to staging"
    instruction: "Deploy ${env.PROJECT_NAME || 'app'} to ${env.ENV || 'staging'}"
```

명령은 환경 변수 보간을 위해 JavaScript 템플릿 리터럴 구문(`${env.VAR}`)을 지원하며, 선택적으로 `||` 기본값과 삼항 표현식도 사용할 수 있습니다. 에이전트의 `instruction` 및 `description`과 같은 구문입니다. 정의되지 않은 변수는 빈 문자열로 확장됩니다. 전체 내용은 [구성 필드의 변수 확장](../overview/index.md#variable-expansion-in-config-fields)을 참고하세요.

프롬프트 명령은 `${env.VAR}`과 같은 `${...}` 확장 엔진을 사용하여 슬래시 명령 뒤에 입력한 텍스트를 참조하고 도구를 호출할 수도 있습니다.

- `${args[0]}`, `${args[1]}`, …: 개별 위치 인수(공백으로 토큰화하며, 따옴표로 묶은 부분 문자열은 공백을 유지합니다).
- `${args}` 또는 `${args.join(" ")}`: 전체 인수 목록.
- `${tool_name({key: value, ...})}`: 에이전트 도구를 호출하고 출력을 인라인으로 삽입합니다. JS 표현식은 도구 명령보다 먼저 평가되므로 도구 출력 자체가 JS로 다시 평가되는 일은 없습니다.
- `` !tool_name(key=value) ``: 같은 도구 호출 인라인 삽입을 위한 레거시 뱅 구문이며, `${tool_name({...})}`와 함께 계속 지원됩니다.

`instruction`이 `${args...}` 자리표시자를 하나도 사용하지 않으면, 슬래시 명령 뒤에 입력한 텍스트가 확인된 지침 뒤에 자동으로 추가됩니다.

```yaml
commands:
  fix:
    description: "Fix a file, with optional extra options"
    instruction: "Fix the file ${args[0]} with options ${args[1]}"
  run:
    description: "Run a command with all the typed arguments"
    instruction: 'Run command with args: ${args.join(" ")}'
  lint:
    description: "Show the current lint output"
    instruction: 'Lint: ${shell({cmd: "task lint"})}'
```

```bash
# Run commands from the CLI too
$ docker agent run agent.yaml /df
$ docker agent run agent.yaml /greet
$ docker agent run agent.yaml /fix main.go --verbose
$ PROJECT_NAME=myapp ENV=production docker agent run agent.yaml /deploy
```

## URL 명령

`url` 필드가 있는 명령은 에이전트에 프롬프트를 보내는 대신 사용자의 기본 브라우저에서 해당 URL을 엽니다. 표준 웹 URL과 딥 링크용 `docker-desktop://` 같은 사용자 지정 스킴을 비롯하여 OS가 처리할 수 있는 모든 URI 스킴이 작동합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: An agent with handy URL shortcuts.
    instruction: You are a helpful assistant.
    commands:
      feedback:
        description: "Open the feedback site for this session"
        url: https://example.com/feedback?session={{session_id}}
      docs:
        description: "Open the documentation"
        url: https://docs.docker.com/
      desktop:
        description: "Open this session in Docker Desktop"
        url: docker-desktop://dashboard/session/{{session_id}}
```

`{{session_id}}` 토큰은 호출 시점에 현재 세션 ID로 대체되므로(URL을 깨뜨리거나 추가 쿼리 매개변수를 주입할 수 없도록 URL 쿼리 이스케이프 처리됨), 명령이 해당 대화 범위의 대상으로 딥 링크할 수 있습니다. 세션 ID는 디스패치 시점에만 알 수 있으므로 이 토큰은 의도적으로 `${...}` JS 확장 구문이 아닌 `{{...}}`를 사용합니다.

URL은 OS의 열기 프로그램에 전달되기 전에 유효성 검사를 거칩니다. 비어 있지 않은 스킴이 있고 파싱할 수 있는 URL이어야 하며, 인수 주입을 방지하기 위해 플래그처럼 보이는 입력(`-`로 시작하는 입력)은 거부됩니다.

!!! note "Note"

    **전체 TUI만 해당**

    URL 명령은 전체 TUI에서만 브라우저를 엽니다. CLI와 경량 TUI는 `url` 필드를 전혀 확인하지 않으므로 `docker agent run agent.yaml /docs`를 실행해도 브라우저가 열리지 않습니다. 하지만 명령은 여전히 디스패치됩니다. 확인된 텍스트(URL만 있는 명령에서는 대개 비어 있음)가 프롬프트로 전송되어 모델 턴을 유발할 수 있습니다.

전체 예시는 [`examples/url_commands.yaml`](https://github.com/docker/docker-agent/blob/main/examples/url_commands.yaml)을 참고하세요.

## 에이전트 전환 명령

`agent` 필드가 있는 명령은 나머지 대화 동안 활성 에이전트를 전환합니다. `/plan`, `/review`, `/deploy`가 각각 사용자를 적합한 전문 에이전트로 연결하는 워크플로 단축 명령을 만들 때 유용합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Main assistant
    instruction: You are a project coordinator.
    sub_agents: [planner, reviewer]
    commands:
      # Switch to planner with a pre-filled prompt
      plan:
        agent: planner
        instruction: "Create a detailed plan for: ${args.join(' ')}"
      # Switch to reviewer; any text after /review is forwarded
      review:
        agent: reviewer

  planner:
    model: anthropic/claude-sonnet-4-5
    description: Planning specialist
    instruction: You create detailed project plans.

  reviewer:
    model: anthropic/claude-sonnet-4-5
    description: Code review specialist
    instruction: You review code and suggest improvements.
```

`instruction` **없이** `agent`를 설정하면 슬래시 명령 뒤에 입력한 텍스트(예: `/review fix the auth bug`)가 대상 에이전트에 프롬프트로 전달됩니다. 둘 다 설정하면 먼저 에이전트를 전환한 다음 새 에이전트에 지침을 보냅니다. 어느 쪽이든 대상은 현재 에이전트 자신의 `sub_agents`에 있는 에이전트뿐만 아니라 **팀에 정의된 모든 에이전트**가 될 수 있습니다. 위에 `sub_agents`가 표시된 것은 `planner`와 `reviewer`가 위임 대상이기도 하기 때문이지, `agent:`에 필요해서가 아닙니다.

에이전트를 전환해도 같은 세션에 머무릅니다. 대상 에이전트는 전체 대화 기록을 볼 수 있으며, 사용자가 명시적으로 다시 전환해야 합니다(자동 복귀 없음). 이는 에이전트가 작업을 넘기는 다른 두 가지 방법과 다릅니다.

| | 에이전트 전환 명령 | `handoff` 도구 | `transfer_task` |
| --- | --- | --- | --- |
| **트리거** | 사용자가 `/command` 실행 | 모델이 `handoff()` 호출 | 모델이 `transfer_task()` 호출 |
| **세션** | 같은 세션에 유지 | 같은 세션에 유지 | 격리된 하위 세션 시작 |
| **기록** | 대상 에이전트가 전체 대화를 봄 | 대상 에이전트가 전체 대화를 봄 | 하위 에이전트가 격리되어 실행되고 결과만 반환 |
| **제어** | 사용자가 명시적으로 다시 전환해야 함 | 대상 에이전트가 다른 에이전트로 이어 갈 수 있음 | 루트 에이전트가 제어 유지 |

깔끔한 결과를 돌려받는 위임을 원하면 `transfer_task`(`sub_agents` 사용)를 사용하고, 나머지 대화 동안 다른 에이전트가 *되고* 싶으면 에이전트 전환 명령을 사용하세요.

전체 예시는 [`examples/agent_switching_commands.yaml`](https://github.com/docker/docker-agent/blob/main/examples/agent_switching_commands.yaml)을 참고하세요.

## 재사용 가능한 명령 그룹

여러 에이전트에서 반복되는 명령 모음은 최상위 `commands:` 섹션으로 끌어올리고 `use_commands:`를 사용해 이름으로 가져올 수 있습니다. MCP 서버의 `mcps:`, 공유 도구 세트의 `toolsets:`와 같은 재사용 패턴입니다.

```yaml
commands:
  ci:
    deploy: "Deploy the application"
    test: "Run the test suite"

agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Lead developer
    instruction: You are the lead developer. Coordinate the team.
    use_commands: [ci]      # reuse the "ci" command group
    commands:
      lint: "Run the linter"  # inline command, merged in (wins on conflict)

  docs-writer:
    model: anthropic/claude-sonnet-4-5
    description: Documentation writer
    instruction: You write and maintain the project documentation.
    use_commands: [ci]      # same group, reused without duplication
```

이름이 충돌하면 에이전트 자신의 인라인 `commands:` 항목이 병합된 `use_commands:` 항목보다 우선합니다. 동등한 `skills:` / `use_skills:` 패턴까지 다루는 전체 예시는 [`examples/shared-commands-skills.yaml`](https://github.com/docker/docker-agent/blob/main/examples/shared-commands-skills.yaml)을 참고하세요.

## 명령 숨기기

TUI에서 특정 슬래시 명령을 숨기고 비활성화하려면 `--disable-commands`를 사용합니다. 기본 제공 명령(`/cost`, `/eval`, `/model`, …)과 직접 만든 이름 있는 명령에 모두 사용할 수 있습니다. 쉼표로 구분된 목록을 받으며, 앞의 슬래시는 선택 사항이고 대소문자를 구분하지 않고 일치시킵니다.

```bash
$ docker agent run agent.yaml --disable-commands="/cost,/eval,/model"
```

이 기능은 명령 범위를 좁힌 에이전트를 배포할 때 유용합니다. 예를 들어 `/model`을 숨기면 게시된 에이전트가 항상 의도한 모델로 실행됩니다.

## 기본 제공 명령

TUI는 에이전트가 정의한 명령과 함께 자체 슬래시 명령(`/new`, `/compact`, `/sessions`, `/settings`, …)을 제공합니다. 전체 목록은 TUI 레퍼런스의 [슬래시 명령](../../features/tui/index.md#slash-commands)을 참고하세요.

## 명령 구성 레퍼런스

| 속성 | 유형 | 설명 |
| --- | --- | --- |
| `description` | string | 자동 완성 대화 상자와 도움말 텍스트에 표시됩니다. |
| `instruction` | string | 에이전트에 보내는 프롬프트. 인수 확장(`${args[0]}`, `${args.join(" ")}`, …), 도구 호출(`${tool_name({...})}`), 레거시 뱅 구문 `!tool_name(...)`을 지원합니다. |
| `agent` | string | 이 명령을 호출할 때 전환할 팀 내 에이전트의 이름. 현재 에이전트의 `sub_agents`에 있는 에이전트뿐만 아니라 팀의 `agents:` 맵에 있는 모든 에이전트를 지정할 수 있습니다. `instruction` 없이 설정하면 슬래시 명령 뒤에 입력한 텍스트가 대상 에이전트에 프롬프트로 전달됩니다. |
| `url` | string | 이 명령을 호출할 때 에이전트에 프롬프트를 보내는 대신 사용자의 기본 브라우저에서 열 URL(전체 TUI만 해당, [URL 명령](#url-commands) 참고). `{{session_id}}` 토큰은 호출 시점에 현재 세션 ID로 대체됩니다(URL 쿼리 이스케이프 처리됨). |

`instruction`과 `agent`는 함께 사용할 수 있습니다(먼저 에이전트를 전환한 다음 새 에이전트에 지침을 보냄). 전체 TUI에서 `url`을 설정하면 `agent`와 `instruction`보다 우선하며, 명령은 브라우저만 엽니다. 경량 TUI와 CLI는 `url`을 전혀 확인하지 않으므로, URL만 있는 명령은 대신 확인된 텍스트(대개 비어 있음)를 프롬프트로 보냅니다. 위의 [프런트엔드에 따라 동작이 다릅니다](#what-slash-commands-are)를 참고하세요. 간단한 문자열 형식은 `{ instruction: "..." }`의 축약형입니다.
