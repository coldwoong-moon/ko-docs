<!-- 원문: https://docs.docker.com/ai/docker-agent/features/harnesses/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 코딩 하네스

_외부 AI 코딩 CLI(Claude Code, Codex, opencode)에 하위 에이전트로서 코딩 작업을 위임합니다._

## 개요

**하네스** 에이전트는 모델 API를 직접 호출하는 대신 외부 코딩 CLI인 `claude`(Claude Code), `codex`(OpenAI Codex), `opencode`, `pi`, `cmd`(Command Code)에 작업을 위임합니다. 외부 CLI가 코딩 루프를 주도하고, Docker Agent는 오케스트레이션, 훅, 권한, 배포를 제공합니다.

이 패턴은 양쪽의 장점을 모두 제공합니다.

- **외부 CLI의 강점**: 깊은 IDE 통합, 특화된 코딩 워크플로, CLI 고유의 도구 접근
- **Docker Agent의 강점**: 멀티 에이전트 조율, 훅 기반 감사와 정책 적용, 권한 제어, OCI 배포, 전체 에이전트 구성 스키마

!!! note "Note"

    **하네스를 사용하는 경우**

    Claude Code / Codex / opencode 세션이 더 큰 Docker Agent 워크플로 안에서 하위 에이전트로 동작하기를 원할 때 하네스를 사용하세요. 예를 들어 작업을 계획하고 특화된 하네스 에이전트에 코딩 작업을 위임하는 오케스트레이터가 있습니다.

## 사전 요구 사항

Docker Agent를 시작하기 전에 외부 CLI가 설치되어 있고 `PATH`에서 사용할 수 있어야 합니다.

| 하네스 유형 | 필요한 바이너리 | 설치 |
| --- | --- | --- |
| `claude-code` | `claude` | [docs.anthropic.com/en/docs/claude-code](https://docs.anthropic.com/en/docs/claude-code) |
| `codex` | `codex` | [github.com/openai/codex](https://github.com/openai/codex) |
| `opencode` | `opencode` | [opencode.ai](https://opencode.ai) |
| `pi` | `pi` | 설치 안내는 `pi` CLI 문서를 참고하세요. |
| `command-code` | `cmd` | [commandcode.ai](https://commandcode.ai) |

필요한 바이너리를 찾을 수 없으면 Docker Agent가 세션 시작 시 오류를 보고합니다. `claude-code` 하네스는 추가로 CLI가 로그인되어 있어야 합니다. 아래의 [인증](#authentication-claude-subscription-no-api-key)을 참고하세요.

## 구성

에이전트 정의에 `harness:` 블록을 추가하면 하네스 기반 에이전트가 됩니다.

```yaml
agents:
  coder:
    description: A Claude Code harness agent
    harness:
      type: claude-code
```

하네스 에이전트에는 `model:` 필드가 필요하지 **않습니다**. 외부 CLI가 자체적으로 모델 선택을 관리합니다.

### 필드 레퍼런스

| 필드 | 적용 대상 | 유형 | 설명 |
| --- | --- | --- | --- |
| `type` | 모두 | string | **필수.** `claude-code`, `codex`, `opencode`, `pi`, `command-code` 중 하나 |
| `model` | 모두 | string | CLI에 전달되는 선택적 모델 재정의입니다. 생략하면 CLI가 자체 기본 모델을 사용합니다. |
| `effort` | `claude-code`, `command-code` | string | 추론 강도: `low` \| `medium` \| `high` \| `xhigh` \| `max`. `--effort`로 전달됩니다. 생략하면 CLI가 자체 기본값을 사용합니다. |
| `agent` | `opencode` | string | opencode 에이전트 프로필 이름 |
| `thinking` | `opencode` | boolean | 확장 사고를 활성화합니다. `--thinking`으로 전달됩니다 |

### Claude Code

```yaml
agents:
  coder:
    description: Claude Code coding agent
    harness:
      type: claude-code
      model: claude-sonnet-4-5 # optional: alias (sonnet, opus, haiku) or full model ID
      effort: high # low | medium | high | xhigh | max
```

- `model`에는 `claude` CLI가 `--model`에서 받는 모든 값을 쓸 수 있습니다. `sonnet`, `opus`, `haiku` 같은 별칭이나 `claude-sonnet-4-5` 같은 전체 모델 ID입니다. 생략하면 Claude Code의 자체 기본 모델을 사용합니다. 이는 Docker Agent의 `provider/model` 참조가 **아닙니다**. 하네스 모델은 Docker Agent의 모델 공급자나 라우팅을 거치지 않습니다.
- `effort`는 `--effort`로 전달되며 `low`, `medium`, `high`, `xhigh`, `max` 중 하나여야 합니다. 생략하면 Claude Code의 자체 기본값을 사용합니다.

#### 인증(Claude 구독, API 키 불필요)

`claude-code` 하네스는 공식 CLI를 CLI의 **자체 로그인**으로 실행합니다. Claude(claude.ai) 구독 로그인만 있으면 되며, 하네스 에이전트 자체에는 `ANTHROPIC_API_KEY`나 Docker Agent 모델 자격 증명이 필요 없습니다. 한 번만 로그인하세요.

```bash
$ claude auth login --claudeai   # interactive, opens a browser
$ claude auth status --text      # verify the login
```

로그인 정보는 CLI가 OS 사용자별로(자체 구성에, macOS에서는 키체인에도) 저장하며, `HOME`과 프로세스 환경을 통해 찾습니다. **`docker agent`를 실행하는 것과 같은 OS 사용자와 환경에서** 로그인을 실행하세요. 다른 사용자, 컨테이너, `sudo` 컨텍스트에서 한 로그인은 하네스에 보이지 않습니다. Docker Agent는 CLI의 토큰을 절대 읽거나 복사하거나 저장하지 않으며, 스스로 인증하는 `claude`를 실행할 뿐입니다.

하네스 에이전트가 실행될 때 CLI가 로그인되어 있지 않으면 `claude` 하위 프로세스가 세션 시작 시 실패하고 에이전트가 하네스 오류를 보고합니다. Docker Agent가 스스로 브라우저를 열거나 로그인을 시작하는 일은 없습니다. 다음 명령으로 진단하고 해결하세요.

```bash
$ docker agent doctor ./agent.yaml   # checks install + login for claude-code harness files
$ docker agent setup                 # pick "Claude Code harness" to be walked through it
```

`docker agent doctor <file>`은 파일이 `claude-code` 하네스를 선언할 때만 CLI를 점검하며, 설치 여부, 버전, 안전한 로그인 메타데이터(인증 방법, API 공급자, 구독 유형. 이메일, 조직, 토큰은 절대 포함하지 않음)를 보고합니다. `docker agent setup`은 공식 `claude auth login --claudeai`를 대신 실행할지 제안하고(확인한 후에만 실행), 바로 실행할 수 있는 `claude-code-agent.yaml`을 작성합니다.

!!! warning "Warning"

    **하네스는 Claude Code의 권한 프롬프트를 우회합니다**

    Docker Agent는 CLI를 자체 도구와 함께 비대화형으로 실행하고 `--dangerously-skip-permissions`를 전달합니다. 따라서 Claude Code는 묻지 않고 파일을 편집하고 명령을 실행합니다. 하네스 에이전트는 신뢰하는 저장소에만 사용하고 가급적 격리하세요. `docker agent run --worktree`는 격리된 git 워크트리에서 실행해 변경 사항이 현재 체크아웃에 닿지 않게 합니다(작업이 있거나 비대화형 실행에서 만든 워크트리는 일반 정리 규칙에 따라 검사할 수 있도록 유지됨). `docker agent run --sandbox`는 `claude` CLI나 그 로그인을 샌드박스로 자동으로 옮기지 않으므로, 샌드박스 이미지를 별도로 프로비저닝하고 인증하지 않는 한 하네스를 격리할 수 없습니다.

### Codex

```yaml
agents:
  coder:
    description: Codex coding agent
    harness:
      type: codex
      model: o4-mini     # optional model override
```

Codex는 문서화된 `codex exec --json` 인터페이스로 실행됩니다. 성공한 턴은 반드시 `turn.completed`를 내보내야 하며, `turn.failed`, 형식이 잘못된 JSON, 불완전한 스트림은 오류로 보고됩니다. 재연결 경고만으로는 턴이 실패하지 않습니다. 각 JSON 이벤트는 최대 16 MiB를 담을 수 있으며, 더 큰 이벤트는 CLI가 쓰기를 마칠 때까지 기다리지 않고 거부합니다. CLI는 셸 없이 직접 실행됩니다. 자격 증명이나 도구 출력이 노출되지 않도록 오류 메시지에서는 표준 오류와 원시 스트림 내용을 생략합니다.

첫 번째 턴이 실패하거나 취소되는 동안 보고된 스레드 ID는 후속 턴을 위해 유지됩니다. Docker Agent는 실패한 턴을 자동으로 재시도하지 않습니다. CLI가 이미 파일을 변경하거나 명령을 실행했을 수 있기 때문입니다.

### opencode

```yaml
agents:
  coder:
    description: opencode coding agent
    harness:
      type: opencode
      agent: my-profile  # optional agent profile
      thinking: true     # enable extended thinking
```

### Command Code

```yaml
agents:
  coder:
    description: Command Code coding agent
    harness:
      type: command-code
      model: my-model # optional model override, forwarded as --model
      effort: high    # low | medium | high | xhigh | max
```

`command-code` 하네스는 `cmd` 바이너리를 비대화형으로 실행합니다. `model`과 `effort`는 선택 사항이며, 생략하면 CLI가 자체 기본값을 사용합니다.

## 동작하지 않는 것

하네스 에이전트는 Docker Agent의 모델 파이프라인을 완전히 우회합니다. 그 결과는 다음과 같습니다.

- **Docker Agent 도구 세트가 비활성 상태입니다.** 외부 CLI가 파일 시스템, 셸 등 자체 도구를 제공합니다. 하네스 에이전트에 정의한 `toolsets:`는 아무 알림 없이 무시됩니다.
- **`model:` 라우팅을 사용할 수 없습니다.** 하네스 CLI가 모델 선택을 관리하므로, Docker Agent의 `models:` 구성과 라우팅 규칙은 하네스 에이전트에 적용되지 않습니다.
- **토큰 사용량 추적은 외부 CLI에 달려 있습니다.** Docker Agent는 CLI가 사용량을 보고할 때 이를 기록합니다(Claude Code와 Codex는 모두 사용량 데이터를 보고함). CLI가 사용량 데이터를 내보내지 않으면 세션의 토큰 사용량이 0으로 표시됩니다.

!!! warning "Warning"

    **하네스 안에서는 Docker Agent 도구 세트를 쓸 수 없습니다**

    하네스 에이전트에 `toolsets:`를 구성하지 마세요. 아무 알림 없이 무시됩니다. 외부 코딩 기능과 함께 Docker Agent 도구 세트가 필요하면 하네스 대신 `transfer_task`를 사용하는 표준 하위 에이전트를 사용하세요.

## 실행 기능

Agent Inspector와 런타임 `team_info` 명단은 네이티브 실행과 하네스 실행을 구분합니다. 하네스 프로필은 도구를 `harness-reported`로, 승인 주체를 `external`로 보고합니다. 도구 이벤트는 Docker Agent의 도구 디스패처가 승인한 호출이 아니라 CLI가 수행한 작업을 설명합니다. 이것이 외부 CLI의 자체 승인 프롬프트가 활성화되어 있다는 뜻은 아닙니다.

하네스 실행은 Docker Agent의 네이티브 예산 적용, 외부 CLI 대화의 압축(compaction), 턴 중간의 방향 조정을 지원하지 않습니다. 수동 압축 훅은 Docker Agent에 저장된 대화 기록을 요약할 수 있지만, 하네스가 유지하는 대화는 압축할 수 없습니다. 사용량 보고는 계속 제공되지만 네이티브 예산 카운터는 아닙니다. 프로필은 각 에이전트 자체의 실행을 설명하며, 네이티브 오케스트레이션이 이러한 제어를 위임된 하네스까지 확장하지는 않습니다. 이전 버전의 원격 서버 등에서 기능 프로필이 없으면 네이티브이거나 지원되지 않는다는 뜻이 아니라 알 수 없다는 뜻입니다. 전송 필드는 [실행 기능](../api-server/index.md#execution-capabilities)을 참고하세요.

## 훅 동작

수명 주기 훅과 `before_llm_call` / `after_llm_call`은 하네스 에이전트에서도 실행됩니다. `before_llm_call`은 프롬프트가 외부 CLI로 전달되기 전에 실행되며 실행을 차단하거나 다시 쓸 수 있습니다. `after_llm_call`은 CLI가 최종 응답을 반환한 후 실행됩니다. 네이티브 세션, 프롬프트, 턴 시작 훅의 일시적인 추가 컨텍스트는 하네스 대화로 전달되지 않습니다. 보고된 하네스 도구 이벤트는 네이티브 도구 사용 전/후 승인 훅을 거치지 않습니다.

훅 페이로드의 `model_id` 필드는 표준 `provider/model` 문자열이 아니라 하네스 레이블(예: `claude-code`)로 설정됩니다. 이는 `before_llm_call`, `after_llm_call`, 그리고 `model_id`를 담는 다른 모든 이벤트에 적용됩니다.

전체 훅 레퍼런스는 [훅](../../configuration/hooks/index.md)을 참고하세요.

## 레시피: 루트 하네스 에이전트

가장 간단한 설정은 모든 것을 Claude Code에 넘기는 단일 루트 에이전트입니다. `models:` 섹션도 API 키도 필요 없으며, CLI의 구독 로그인으로 동작합니다. 이것은 `docker agent setup`이 Claude Code 하네스 경로에서 생성하는 파일(`claude-code-agent.yaml`)과 정확히 같습니다.

```yaml
# claude-code-agent.yaml
agents:
  root:
    description: Claude Code running on your Claude subscription
    harness:
      type: claude-code
      effort: medium # low | medium | high | xhigh | max; omit for the Claude Code default
      # model: claude-sonnet-4-5   # optional; omit for the Claude Code default
```

```bash
$ docker agent run claude-code-agent.yaml
$ docker agent doctor claude-code-agent.yaml   # verify the CLI is installed and logged in
```

## 레시피: 오케스트레이터 + 하네스 하위 에이전트(순차)

오케스트레이터가 작업을 계획하고 특화된 하네스 에이전트에 한 번에 하나씩 위임합니다. 각 코딩 에이전트는 자체 하위 세션에서 실행되고 결과를 보고합니다.

```yaml
# examples/coding_harnesses.yaml

models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5

agents:
  root:
    model: claude
    description: Orchestrator that plans and delegates coding tasks
    instruction: |
      You are a project orchestrator. Break down coding requests into
      focused tasks and delegate each task to the most appropriate
      coding agent. Collect results and synthesize a final summary.
    sub_agents:
      - claude-coder
      - codex-coder

  claude-coder:
    description: Claude Code specialist for complex refactors
    harness:
      type: claude-code
      model: claude-sonnet-4-5
      effort: xhigh

  codex-coder:
    description: Codex specialist for code generation
    harness:
      type: codex
```

오케스트레이터의 `model: claude`에만 Anthropic API 키가 필요합니다. `claude-coder` 하네스 에이전트는 CLI의 자체 구독 로그인으로 인증합니다.

루트 에이전트는 `transfer_task`를 호출해 하네스 하위 에이전트에 작업을 보내고, 결과를 기다린 뒤 계속합니다. [GitHub의 전체 예제](https://github.com/docker/docker-agent/blob/main/examples/coding_harnesses.yaml)를 참고하세요.

## 레시피: 병렬 하네스 디스패치

`background_agents` 도구 세트를 하네스 하위 에이전트와 결합하면 여러 코딩 작업을 동시에 디스패치할 수 있습니다.

```yaml
# examples/coding_harness_background_agents.yaml

models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5

agents:
  root:
    model: claude
    description: Orchestrator that fans out coding tasks in parallel
    instruction: |
      Use background agents to run multiple coding tasks at once.
      Dispatch all tasks, then collect results when each finishes.
    sub_agents:
      - claude-coder
      - codex-coder
    toolsets:
      - type: background_agents

  claude-coder:
    description: Frontend specialist (Claude Code)
    harness:
      type: claude-code
      effort: medium

  codex-coder:
    description: Backend specialist (Codex)
    harness:
      type: codex
```

오케스트레이터는 각 작업에 대해 `run_background_agent`를 호출하고, `list_background_agents`로 진행 상황을 모니터링하고, `view_background_agent`로 결과를 수집합니다. [GitHub의 전체 예제](https://github.com/docker/docker-agent/blob/main/examples/coding_harness_background_agents.yaml)를 참고하세요.

일반적인 백그라운드 에이전트 레퍼런스는 [백그라운드 에이전트](../../tools/background-agents/index.md)를 참고하세요.

## 함께 보기

- [멀티 에이전트 시스템](../../concepts/multi-agent/index.md): 오케스트레이션 패턴
- [백그라운드 에이전트](../../tools/background-agents/index.md): 병렬 작업 디스패치
- [훅](../../configuration/hooks/index.md): 감사와 정책 적용
- [에이전트 구성](../../configuration/agents/index.md): 전체 에이전트 스키마 레퍼런스
