<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/agents/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 구성

*YAML 구성에서 에이전트를 정의하기 위한 전체 레퍼런스입니다.*

구성은 `agents` 아래에 하나 이상의 에이전트를 정의해야 합니다.

## 전체 스키마

```yaml
agents:
  agent_name:
    model: string # Required unless harness is set: model reference
    description: string # Optional: what this agent does
    instruction: string | [list] # Optional: system prompt, mutually exclusive with instruction_file; a list is joined by blank lines
    instruction_file: string | [list] # Optional: load the system prompt from one or more files relative to this config (mutually exclusive with instruction)
    sub_agents: [list] # Optional: local or external sub-agent references
    toolsets: [list] # Optional: tool configurations (use `type: rag` for RAG sources)
    fallback: # Optional: fallback config
      models: [list]
      retries: 2
      cooldown: 1m
    add_date: boolean # Optional: add date to context
    add_environment_info: boolean # Optional: add env info to context
    add_prompt_files: [list] # Optional: include additional prompt files
    add_prompt_files_depth: int # Optional: also list (not load) the same files found N levels below the working dir
    add_description_parameter: bool # Optional: add description to tool schema
    redact_secrets: boolean # Optional: enabled by default; set false to disable secret scrubbing
    code_mode_tools: boolean # Optional: let the agent write JavaScript to orchestrate tool calls (see Code Mode)
    max_iterations: int # Optional: max tool-calling loops
    max_consecutive_tool_calls: int # Optional: max identical consecutive tool calls
    max_old_tool_call_tokens: int # Optional: token budget for old tool call content (disabled unless positive)
    max_tool_result_tokens: int # Optional: per-tool-result token cap with middle-out truncation (disabled unless positive)
    num_history_items: int # Optional: limit conversation history
    session_compaction: boolean # Optional: disable automatic session compaction (default: true)
    compaction_threshold: float # Optional: context-window fraction that triggers auto-compaction (0–1, default: 0.9)
    compaction_model: string # Optional: model used for session-compaction (summary generation)
    use_toolsets: [list] # Optional: names of top-level toolsets to merge into this agent
    readonly: boolean # Optional: restrict all toolsets to read-only tools only
    skills: boolean | [list] # Optional: enable skill discovery (true/false or list of names and/or sources)
    use_commands: [list] # Optional: names of top-level commands groups to merge into this agent
    use_skills: [list] # Optional: names of top-level skills groups to merge into this agent
    commands: # Optional: named prompts
      name: "prompt text" # or {instruction: "prompt", agent: "sub_agent_name"} or {url: "https://..."} (TUI only)
    welcome_message: string # Optional: message shown at session start
    handoffs: [list] # Optional: agent names this agent can hand off to
    force_handoff: string # Optional: agent that always receives the conversation when this agent stops
    routing: # Optional: agents this agent's before_agent_run/after_agent_complete hooks may route to
      allowed_agents: [list]
      default_agent: string
    hooks: # Optional: lifecycle hooks
      tool_input_transform: [list]
      tool_guard: [list]
      permission_request: [list]
      pre_tool_use: [list]
      tool_response_transform: [list]
      post_tool_use: [list]
      session_start: [list]
      session_end: [list]
      on_user_input: [list]
      stop: [list]
      notification: [list]
    structured_output: # Optional: constrain output format
      name: string
      schema: object
    cache: # Optional: response cache (skip the model on repeat questions)
      enabled: boolean
      case_sensitive: boolean
      trim_spaces: boolean
      path: string
    harness: # Optional: delegate to an external coding CLI (Claude Code, Codex, opencode, pi, Command Code)
      type: string # Required: claude-code | codex | opencode | pi | command-code
      model: string # Optional: model override forwarded to the CLI (omit for the CLI's own default)
      effort: string # claude-code and command-code only: low | medium | high | xhigh | max (omit for the CLI default)
      agent: string # opencode only: agent profile name
      thinking: boolean # opencode only: enable extended thinking
```

!!! tip "Tip"

    **함께 보기**

    모델 매개변수는 [모델 구성](../models/index.md)을 참고하세요. 도구에 대한 자세한 내용은 [도구 구성](../tools/index.md)을 참고하세요. 멀티 에이전트 패턴은 [멀티 에이전트](../../concepts/multi-agent/index.md)를 참고하세요.

## 속성 레퍼런스

| 속성                    | 타입    | 필수 | 설명                                                                                                                                                                   |
| --------------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `model`                     | string  | `harness`를 설정하지 않은 경우        | 모델 참조. 인라인(`openai/gpt-5`) 또는 `models` 섹션의 이름 있는 모델입니다.                                                                              |
| `description`               | string  | ✗        | 에이전트의 용도에 대한 간단한 설명. 코디네이터가 위임을 결정할 때 사용합니다.                                                                                          |
| `instruction`               | string \| array  | ✗        | 에이전트의 동작, 성격, 제약을 정의하는 시스템 프롬프트. 단일 문자열 또는 문자열 목록을 허용합니다. 목록 항목은 빈 줄로 구분하여 순서대로 이어 붙입니다(공유 서문을 두거나 flavor가 `instruction+`로 덧붙일 때 편리함).                                                      |
| `instruction_file`          | string \| array  | ✗        | 시작할 때 로드되어 그 내용이 에이전트의 지침이 되는 하나 이상의 파일 경로(구성 파일의 디렉터리 기준). 단일 경로 또는 목록을 허용하며, 여러 파일은 빈 줄로 구분하여 순서대로 이어 붙입니다. `instruction`과 함께 사용할 수 없습니다. 각 경로는 구성 디렉터리 안의 로컬 상대 경로여야 합니다(절대 경로와 `..` 탐색은 거부됨). 로컬 파일 기반 구성에서만 지원되며 OCI/URL 소스에서는 지원되지 않습니다. 아래 [외부 지침 파일](#external-instruction-files)을 참고하세요. |
| `sub_agents`                | array   | ✗        | 이 에이전트가 위임할 수 있는 에이전트 이름 또는 외부 OCI 참조 목록. 로컬 에이전트, 레지스트리 참조(예: `myorg/agent:tag`), 이름 있는 참조(`name:reference`)를 지원합니다. `transfer_task` 도구를 자동으로 활성화합니다. 태그 참조에서 실행할 때마다 발생하는 레지스트리 조회를 건너뛰려면 외부 OCI 참조를 다이제스트(`name@sha256:…`)로 고정하세요. [외부 하위 에이전트](../../concepts/multi-agent/index.md#external-sub-agents-from-registries)를 참고하세요. |
| `toolsets`                  | array   | ✗        | 도구 구성 목록. [도구 구성](../tools/index.md)을 참고하세요.                                                                                                        |
| `fallback`                  | object  | ✗        | 자동 모델 장애 조치 구성.                                                                                                                                       |
| `add_date`                  | boolean | ✗        | `true`이면 에이전트의 컨텍스트에 현재 날짜를 주입합니다.                                                                                                               |
| `add_environment_info`      | boolean | ✗        | `true`이면 작업 디렉터리, OS, CPU 아키텍처, git 정보, 확인된 셸을 컨텍스트에 주입합니다.                                                                  |
| `add_prompt_files`          | array   | ✗        | 내용을 시스템 프롬프트에 덧붙일 파일 경로 목록. 코딩 표준, 가이드라인, 추가 컨텍스트를 포함할 때 유용합니다.                                |
| `add_prompt_files_depth`    | int     | ✗        | 작업 디렉터리 아래로 이 디렉터리 수준까지 찾은 `add_prompt_files` 이름을 경로만으로 추가 나열합니다(`1` = 바로 아래 하위 디렉터리). 내용은 로드하지 않으며 에이전트가 필요한 파일을 읽습니다. 모노레포에서 유용합니다. 기본값: `0`(스캔 안 함). 아래 [프롬프트 파일](#prompt-files)을 참고하세요. |
| `add_description_parameter` | boolean | ✗        | `true`이면 도구 스키마에 에이전트 설명을 매개변수로 추가합니다. 멀티 에이전트 시나리오에서 도구 선택에 도움이 됩니다.                                                      |
| `redact_secrets`            | boolean | ✗        | 기본적으로 활성화되며, 사용하지 않으려면 `false`로 설정합니다. 감지된 시크릿(API 키, 토큰, 개인 키 등)이 도구, 모델 또는 다운스트림 소비자에 도달하기 전에 도구 호출 인수, 나가는 채팅 메시지, 도구 출력에서 제거합니다. 아래 [시크릿 삭제 처리](#redacting-secrets)를 참고하세요.   |
| `code_mode_tools`           | boolean | ✗        | `true`이면 에이전트의 개별 도구를 단일 도구로 대체합니다. 이 도구는 필요한 만큼의 개별 도구를 한 턴에 호출하는 JavaScript 스크립트를 실행합니다. [코드 모드](../../features/code-mode/index.md)를 참고하세요. |
| `max_iterations`            | int     | ✗        | 최대 도구 호출 루프 수. 기본값: 무제한(0). 무한 루프를 방지하려면 이 값을 설정하세요.                                                                             |
| `max_consecutive_tool_calls` | int     | ✗        | 에이전트가 종료되기 전까지 허용되는 동일한 연속 도구 호출의 최대 횟수로, 비정상적인 반복 루프를 방지합니다. 기본값: `5`.                                                          |
| `max_old_tool_call_tokens`  | int     | ✗        | 이전 도구 호출의 인수와 결과에서 유지할 최대 토큰 수. 이 예산을 넘는 오래된 도구 호출은 내용이 자리표시자로 대체되어 컨텍스트 공간을 절약합니다. 토큰은 `len/4`로 근사합니다. 잘라내기는 기본적으로 비활성화되어 있으며 양수 값을 설정하면 활성화됩니다. 잘라내기를 비활성화하려면(무제한) `-1`로 설정합니다. |
| `max_tool_result_tokens`    | int     | ✗        | 각 도구 결과를 세션에 추가할 때 유지할 최대 토큰 수. 크기를 초과한 결과는 가운데를 잘라냅니다. 앞부분과 뒷부분은 유지하고 제거된 가운데 부분은 잘림 표시로 대체합니다. 결과에 첨부된 텍스트 문서도 같은 예산을 공유합니다. 토큰은 `len/4`로 근사합니다. 이 한도는 기본적으로 비활성화되어 있으며 양수 값을 설정하면 활성화됩니다. `0`과 `-1`은 모두 도구 결과를 제한하지 않습니다. |
| `num_history_items`         | int     | ✗        | 모델에 보내는 대화 기록 메시지 수를 제한합니다. 긴 대화에서 컨텍스트 윈도우 크기를 관리할 때 유용합니다. 기본값: 무제한(모든 메시지 전송). |
| `session_compaction`        | boolean | ✗        | `false`이면 이 에이전트의 자동 세션 압축을 비활성화합니다. 사전 임계값 트리거와 오버플로 이후 자동 복구가 모두 실행되지 않습니다. 수동 `/compact` 명령은 계속 사용할 수 있습니다. 기본값: `true`. [컨텍스트 및 압축 가이드](../../guides/compaction/index.md)를 참고하세요. |
| `compaction_threshold`      | float   | ✗        | 사전 자동 압축이 트리거되는 모델 컨텍스트 윈도우의 비율. `0`보다 크고 `1` 이하여야 합니다. 에이전트의 모델에 설정된 `compaction_threshold`가 우선합니다. 기본값: `0.9`. [컨텍스트 및 압축 가이드](../../guides/compaction/index.md)를 참고하세요. |
| `compaction_model`          | string  | ✗        | 세션 압축(요약 생성)에 사용하는 모델. 이름 있는 모델 또는 인라인 `provider/model` 문자열을 사용할 수 있습니다. 이 에이전트 수준 값은 에이전트의 모델이나 공급자에 설정된 `compaction_model`보다 우선합니다. 아무것도 설정하지 않으면 에이전트 자체 모델이 압축합니다. [컨텍스트 및 압축 가이드](../../guides/compaction/index.md)를 참고하세요. |
| `skills`                    | bool/array | ✗     | 자동 스킬 검색을 활성화합니다. `true`는 검색된 모든 로컬 스킬을 로드하고 `false`는 비활성화합니다. 목록에는 스킬 소스(`local` 또는 `https://…` URL)와 포함할 스킬 이름을 섞어 쓸 수 있습니다. [스킬](../../features/skills/index.md)을 참고하세요.                                                     |
| `commands`                  | object  | ✗        | `docker agent run config.yaml /command_name`으로 실행할 수 있는 이름 있는 프롬프트. 단순 문자열이거나, `instruction` 및/또는 에이전트 전환을 위한 `agent` 필드, 또는 브라우저에서 링크를 여는 `url` 필드(TUI 전용)를 가진 객체일 수 있습니다. 아래 [이름 있는 명령](#named-commands)을 참고하세요. |
| `use_commands`              | list of string | ✗   | 이 에이전트에 병합할 최상위 `commands` 그룹의 이름. 이름이 충돌하면 인라인 `commands` 항목이 우선합니다. 기본값: `[]`. |
| `use_skills`                | list of string | ✗   | 이 에이전트에 병합할 최상위 `skills` 그룹의 이름. 인라인 스킬은 병합된 항목과 이름을 기준으로 중복이 제거됩니다. 기본값: `[]`. |
| `use_toolsets`              | list of string | ✗   | 이 에이전트에 병합할 최상위 `toolsets` 그룹의 이름. [재사용 가능한 도구 세트](../overview/index.md#reusable-toolsets-toolsets)를 참고하세요. 기본값: `[]`. |
| `readonly`                  | boolean | ✗   | `true`이면 이 에이전트의 모든 도구 세트를 필터링하여 읽기 전용 도구(읽기 전용 힌트 어노테이션이 있는 도구)만 노출합니다. 변경을 일으키는 도구는 로드 시 제거되며 모델이 시도하더라도 호출할 수 없습니다. 아래 [읽기 전용 에이전트](#read-only-agents)를 참고하세요. |
| `welcome_message`           | string  | ✗        | 세션이 시작될 때 사용자에게 표시되는 메시지. TUI에서 Markdown으로 렌더링됩니다. **모델에는 전송되지 않으며** 순전히 사용자를 위한 것입니다. 에이전트가 할 수 있는 일과 사용할 수 있는 명령을 사용자에게 알릴 때 유용합니다. |
| `handoffs`                  | array   | ✗        | 이 에이전트가 대화를 핸드오프할 수 있는 에이전트 이름 목록. `handoff` 도구를 활성화합니다. [핸드오프 라우팅](../../concepts/multi-agent/index.md#handoffs-routing)을 참고하세요.                  |
| `force_handoff`             | string  | ✗        | 이 에이전트가 최종 응답을 생성할 때마다 무조건 대화를 넘겨받는 에이전트의 이름. 런타임이 LLM의 도구 호출을 우회하여 직접 전환하므로 결정적인 파이프라인이 보장됩니다. 에이전트 자신을 참조할 수 없으며 체인이 순환을 이룰 수 없습니다. [강제 핸드오프](../../concepts/multi-agent/index.md#forced-handoffs)를 참고하세요. |
| `routing`                   | object  | ✗        | 이 에이전트의 `before_agent_run` 및 `after_agent_complete` 훅이 선택할 수 있는 로컬 에이전트: `allowed_agents`(에이전트 이름의 필수 목록)와 `default_agent`(평가기의 평가가 불확실하거나 실패했을 때의 폴백). 이러한 훅이 하나 이상 필요합니다. 에이전트는 자기 자신이나 하네스 에이전트로 라우팅할 수 없습니다. [에이전트 라우팅 훅](../hooks/index.md#agent-routing-hooks)을 참고하세요. |
| `hooks`                     | object  | ✗        | 여러 시점에 명령을 실행하는 수명 주기 훅. [훅](../hooks/index.md)을 참고하세요.                                                                                   |
| `structured_output`         | object  | ✗        | 에이전트 출력이 JSON 스키마와 일치하도록 제한합니다. [구조화된 출력](../structured-output/index.md)을 참고하세요.                                                                    |
| `cache`                     | object  | ✗        | 응답 캐시. 같은 사용자 질문이 다시 들어오면 이전 답변을 그대로 재생하고 모델을 호출하지 않습니다. 아래 [응답 캐시](#response-cache)를 참고하세요.                  |
| `harness`                   | object  | ✗        | 모델 대신 외부 코딩 CLI를 통해 이 에이전트를 실행합니다. **참고:** `harness:`를 설정하면 같은 에이전트에 정의된 `toolsets:`는 아무런 알림 없이 무시됩니다. 외부 CLI가 자체 도구를 제공하기 때문입니다. [코딩 하네스](../../features/harnesses/index.md)를 참고하세요. |

!!! warning "Warning"

    **max_iterations**

    기본값은 `0`(무제한)입니다. `shell` 같은 강력한 도구를 사용하는 에이전트에는 무한 루프를 방지하기 위해 항상 `max_iterations`를 설정하세요. 개발 에이전트에는 보통 20~50의 값을 사용합니다.

!!! tip "Tip"

    **긴 세션 관리하기**

    `max_old_tool_call_tokens`, `max_tool_result_tokens`, `num_history_items`, `session_compaction`, `compaction_threshold`는 모두 오래 실행되는 세션이 모델의 컨텍스트 윈도우를 넘지 않도록 돕습니다. 이를 조합하는 방법은 [컨텍스트 및 압축 가이드](../../guides/compaction/index.md)를 참고하세요.

## 외부 지침 파일

`instruction_file`을 사용하면 긴 시스템 프롬프트를 YAML에 인라인으로 넣는 대신 별도의 파일에 보관할 수 있습니다. 이렇게 하면 인프라 구성(모델, 공급자, 도구)과 동작 관련 내용(프롬프트)이 분리되어 버전 관리 diff가 명확해지고, 공유 구성의 병합 충돌이 줄어들며, YAML 구문 오류의 위험 없이 지침 내용을 편집할 수 있습니다.

```yaml
agents:
  coordinator:
    model: openai/gpt-5-mini
    description: Routes work between specialist agents
    instruction_file: instructions/coordinator.md
    sub_agents:
      - writer
  writer:
    model: openai/gpt-5-mini
    description: Drafts and edits written content
    instruction_file: instructions/writer.md
```

경로는 구성 파일의 디렉터리를 기준으로 확인되며, 구성을 로드할 때 파일의 내용이 에이전트의 지침으로 로드됩니다. 참고 사항은 다음과 같습니다.

- `instruction`과 **함께 사용할 수 없습니다**. 둘 다 설정하면 오류가 발생합니다.
- 각 경로는 **구성 디렉터리 안의 로컬 상대 경로**여야 합니다. 절대 경로와 `..` 탐색은 거부됩니다.
- 파일 **목록**도 허용됩니다. 파일 내용은 빈 줄로 구분하여 순서대로 이어 붙입니다. 이렇게 하면 여러 에이전트에서 공유 서문을 재사용하면서 각 에이전트가 고유한 내용을 덧붙일 수 있습니다.

    ```yaml
    agents:
      writer:
        model: openai/gpt-5-mini
        description: Drafts and edits written content
        instruction_file:
          - instructions/shared-preamble.md
          - instructions/writer.md
    ```

- **로컬 파일 기반 구성**에서만 지원되며, OCI 레지스트리나 URL에서 로드한 에이전트에서는 지원되지 않습니다. `docker agent share push`로 에이전트를 푸시하면 파일 내용이 푸시되는 아티팩트에 인라인으로 포함되므로, 게시된 에이전트는 자체 완결성을 유지합니다.

실행 가능한 예제는 [`examples/instruction_file.yaml`](https://github.com/docker/docker-agent/blob/main/examples/instruction_file.yaml)에 있습니다.

## 프롬프트 파일

`add_prompt_files`는 매 턴이 시작될 때 하나 이상의 파일 내용을 에이전트의 컨텍스트에 주입합니다. `instruction`에 붙여 넣지 않고도 항상 사용할 수 있어야 하는 `AGENTS.md`나 `CLAUDE.md` 같은 저장소 전체 규칙에 편리합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: A helpful coding assistant
    instruction: You are an expert software developer.
    add_prompt_files:
      - AGENTS.md
```

에이전트는 각 이름에 대해 현재 작업 디렉터리에서 위로 올라가며 찾은 가장 가까운 일치 항목을 로드하고, 추가로 사용자의 홈 디렉터리 바로 아래에 같은 이름의 파일이 있으면(다른 파일인 경우) 그 사본도 로드합니다. 따라서 개인용 `~/AGENTS.md`를 저장소 로컬 파일 위에 겹쳐 적용할 수 있습니다. 없는 파일은 오류를 내지 않고 건너뜁니다. 경로 확인과 읽기가 매 턴마다 이루어지므로, 에이전트를 다시 시작하지 않아도 파일 편집 내용이 반영됩니다.

### 중첩된 프롬프트 파일(모노레포)

위의 조회는 항상 *위로만* 올라가므로, 모노레포에서는 작업 중인 하위 프로젝트의 `AGENTS.md`가 보이지 않습니다. 그렇다고 모든 파일을 로드하면 낭비입니다. `add_prompt_files_depth`는 대신 *아래로* 스캔하여 찾은 항목의 목록을 경로만으로 주입합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: A coding assistant for a monorepo
    instruction: You are an expert software developer.
    add_prompt_files:
      - AGENTS.md
    add_prompt_files_depth: 2
```

그러면 에이전트는 전체가 로드된 루트 `AGENTS.md`와 함께 다음을 보게 됩니다.

```text
Prompt files found in subdirectories of /repo. Their contents are NOT loaded:

- services/api/AGENTS.md
- services/web/AGENTS.md

Read the ones covering the files you are about to work on. For anything under
its own directory, a nested file's instructions take precedence over the
instructions loaded above.
```

따라서 턴별 *컨텍스트* 비용은 지침의 크기가 아니라 하위 프로젝트의 수에 비례하며, 에이전트는 해당 디렉터리에서 작업을 시작할 때만 중첩된 파일의 전체 텍스트를 가져옵니다. *스캔* 비용은 방문한 디렉터리 항목 수에 비례하므로, 깊이는 명시적으로 설정해야 하고 탐색에는 한도가 있습니다(아래 참고).

- 깊이는 작업 디렉터리 아래의 디렉터리 수준을 셉니다. `1`은 `<child>/AGENTS.md`를 나열하고, `2`는 `<child>/<grandchild>/AGENTS.md`도 나열합니다.
- 숨김 디렉터리와, 작업 디렉터리가 git 워크트리 루트인 경우 git이 무시하는 경로는 건너뜁니다. `node_modules/**/AGENTS.md`는 나타나지 않습니다.
- 작업 디렉터리 밖을 가리키는 심볼릭 링크는 절대 나열되지 않으므로, 체크아웃된 트리가 에이전트로 하여금 `~/.ssh/id_rsa`를 지침으로 읽게 할 수 없습니다.
- 목록은 100개 항목으로, 탐색은 20,000개 디렉터리 항목으로 제한됩니다. 목록이 잘리면 그 사실이 표시됩니다.
- 이미 전체가 로드된 파일은 두 번 나열되지 않습니다.
- 스캔은 매 턴이 시작될 때 실행되므로 세션 도중에 추가되거나 제거된 파일이 반영됩니다. 매우 큰 트리에서는 깊이를 작게 유지하세요.

실행 가능한 예제는 [`examples/monorepo_prompt_files.yaml`](https://github.com/docker/docker-agent/blob/main/examples/monorepo_prompt_files.yaml)에 있습니다.

구성을 편집하지 않고 단일 실행에 파일을 추가하려면 `--prompt-file`을 사용합니다. 에이전트에 이미 설정된 `add_prompt_files`와 병합되며 중복은 제거됩니다.

```bash
$ docker agent run agent.yaml --prompt-file CONTRIBUTING.md
```

확인된 프롬프트 파일은 `/context` 대화 상자에 별도의 항목으로 표시됩니다. 터미널 UI 가이드의 [파일 첨부](../../features/tui/index.md#file-attachments)를 참고하세요.

프롬프트 파일을 `@`/`/attach` 첨부, `rag` 도구 세트, API/채팅 서버를 통한 콘텐츠 전송과 비교한 내용은 [대용량 입력 전략 선택하기](../../guides/headless/index.md#choosing-a-large-input-strategy)를 참고하세요.

## 응답 캐시

응답 캐시는 같은 사용자 질문이 다시 들어올 때 모델 호출을 생략합니다. 질문이 처음 들어오면 에이전트는 평소처럼 모델을 호출하고 어시스턴트의 답변을 저장합니다. 이후 동일한 질문에는 모델을 전혀 호출하지 않고 저장된 답변을 그대로 재생합니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    description: Cached assistant
    instruction: You are a helpful assistant.
    cache:
      enabled: true          # required to turn the cache on
      case_sensitive: false  # default: false ("Hello" == "hello")
      trim_spaces: true      # default: false ("  hello  " == "hello")
      path: ./cache.json     # optional: persist to disk; omit for in-memory
```

| 속성         | 타입    | 기본값 | 설명                                                                                                                                                                                                                       |
| ---------------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`        | boolean | `false` | 마스터 스위치. `false`이거나 `cache` 섹션을 생략하면 캐싱을 수행하지 않습니다.                                                                                                                                     |
| `case_sensitive` | boolean | `false` | `true`이면 질문이 정확히(대소문자 포함) 일치해야 캐시가 적중합니다.                                                                                                                                                       |
| `trim_spaces`    | boolean | `false` | `true`이면 비교하기 전에 질문의 앞뒤 공백을 제거합니다.                                                                                                                                  |
| `path`           | string  | *비어 있음* | 설정하면 캐시 항목이 지정된 경로의 JSON 파일에 저장되고 시작할 때 다시 로드되므로 재시작 후에도 캐시가 유지됩니다. 상대 경로는 에이전트 구성 디렉터리를 기준으로 확인됩니다. 비어 있으면 캐시는 메모리에만 존재합니다. |

**동작 방식**

- 캐시 키는 세션의 최신 사용자 메시지이며, `case_sensitive`와 `trim_spaces`에 따라 정규화됩니다.
- 캐시가 적중하면 캐시된 답변이 어시스턴트 메시지로 세션에 추가되고 stop 훅이 평소처럼 실행됩니다. 에이전트의 나머지 부분(도구, 하위 에이전트, 모델)은 우회됩니다.
- 캐시가 적중하지 않으면 에이전트가 평소처럼 실행됩니다. 그런 다음 실행의 첫 번째 중지 시점에 생성된 최종 어시스턴트 메시지가 질문의 키로 저장됩니다.
- 실행의 원래 사용자 질문에 대한 응답만 캐시되며, 같은 `RunStream` 안의 후속 턴은 캐시되지 않습니다.

**파일 기반 저장소**

`path`를 설정하면 모든 `Store`가 전체 캐시 파일을 다시 씁니다. 쓰기는 **원자적**입니다. 새 내용을 같은 위치의 임시 파일에 쓰고, `fsync`한 다음, 이름을 바꾸어 대상 파일을 덮어씁니다. 따라서 동시에 읽는 프로세스(또는 쓰기 도중 비정상 종료된 프로세스)는 항상 이전 내용 전체나 새 내용 전체를 보게 되며, 일부만 쓰인 파일을 보는 일은 없습니다. 이름 변경 자체의 지속성을 보장하기 위해 이름을 바꾼 후 상위 디렉터리도 `fsync`합니다.

**프로세스 간 공유**

여러 프로세스가 같은 `path:` 캐시 파일을 안전하게 공유할 수 있습니다. 모든 `Store`는 같은 위치의 `<path>.lock` 파일에 배타적 권고 잠금(Unix에서는 POSIX `flock(2)`, Windows에서는 `LockFileEx`)을 획득하고, 잠금 상태에서 디스크의 현재 상태를 다시 로드하고, 새 항목을 병합한 다음, 원자적으로 다시 씁니다. 두 프로세스가 동시에 *서로 다른* 키를 저장해도 두 쓰기 모두 디스크에 보존되며, 잠금 시간은 짧습니다(읽기 한 번 + fsync를 동반한 쓰기 한 번).

`Lookup`은 파일의 수정 시간을 감시하고 마지막 로드 이후 파일이 갱신되었으면 메모리 내 맵을 다시 로드하므로, 다른 프로세스의 쓰기가 재시작 없이 보이게 됩니다. `<path>.lock` 센티널 파일은 첫 번째 쓰기에서 생성되고 절대 삭제되지 않습니다. 이 파일을 제거하면 두 프로세스가 서로 다른 inode를 잠가 상호 배제가 깨질 수 있습니다.

## 시크릿 삭제 처리

시크릿 삭제 처리는 기본적으로 활성화되어 있습니다. `redact_secrets` 필드는 에이전트의 입출력에서 감지된 자격 증명, 토큰, 개인 키를 제거할지 제어하며, 사용하지 않으려면 `false`로 설정합니다. 이 기능은 서로 보완하는 세 가지 방어 수단을 연결합니다.

1. `tool_input_transform` 내장 훅은 도구가 인수를 보기 전에 **모든 도구 호출의 인수**에서 감지된 시크릿을 제거합니다.
2. `before_llm_call` 내장 훅은 모델 공급자에 도달하기 전에 **나가는 채팅 메시지**에서 같은 패턴을 제거합니다. 여기에는 메시지 내용, 여러 부분으로 된 텍스트 내용, 이전 추론 내용, 대화에 남아 있는 모든 도구 호출의 JSON 인코딩 인수가 포함됩니다.
3. `tool_response_transform` 내장 훅은 **도구 출력을 발생 지점에서** 정리하므로, 시크릿이 이벤트 소비자, 저장된 세션 파일, `post_tool_use` 훅 입력, 다음 LLM 호출에 도달하지 않습니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    description: A helpful assistant that scrubs secrets before they leak
    instruction: |
      You are a helpful assistant. If the user accidentally pastes a token,
      do your best work without echoing the secret back.
    redact_secrets: true
    toolsets:
      - type: shell
```

감지에는 [portcullis](https://github.com/docker/portcullis) 규칙 집합을 사용하며, 다음을 포함한 일반적인 시크릿 패턴을 인식합니다.

- GitHub Personal Access Token(`ghp_*`, `gho_*`, `ghu_*`, `ghs_*`, `ghr_*`, 세분화된 `github_pat_*`)
- AWS 액세스 키(`AKIA*`, `ASIA*` 등)와 비밀 액세스 키
- GitLab PAT(`glpat-*`), Hugging Face 토큰(`hf_*`)
- Stripe(`sk_live_*`, `pk_test_*` 등), Slack(`xoxb-*` 등), Shopify, Twilio, Discord, Atlassian, Mailchimp, SendGrid 등 다수
- JWT, GCP 서비스 계정 JSON, Heroku 키, Docker Hub PAT(`dckr_pat_*`)
- PEM으로 인코딩된 개인 키(`-----BEGIN … PRIVATE KEY-----` 블록)

감지된 각 구간은 리터럴 문자열 `[REDACTED]`로 대체됩니다. 주변 텍스트는 보존되므로 삭제 처리된 인수도 여전히 정상적인 플래그처럼 보입니다(예: `--token=[REDACTED]`). 삭제 처리는 멱등적이므로 두 번 적용해도 결과가 같습니다.

!!! note "Note"

    **오탐과 미탐**

    오탐은 극히 드뭅니다. 모든 규칙이 정규식을 구별용 키워드와 짝지으므로 일반 영어 문장은 감지에 걸리지 않습니다. **미탐은 발생할 수 있습니다.** 규칙 집합이 인식하는 패턴만 제거되므로, 이 기능은 심층 방어 수단이며 애초에 시크릿을 대화에 넣지 않는 것을 대신할 수 없습니다. 에이전트에 실제로 필요한 자격 증명에는 적절한 [시크릿 관리자](../../guides/secrets/index.md)를 함께 사용하세요.

!!! note "Note"

    **동등한 훅 항목**

    기본 삭제 처리 동작(또는 명시적인 `redact_secrets: true`)은 이 기능의 세 부분을 모두 훅 항목으로 자동 등록합니다. 이 항목들은 각각 `tool_input_transform`, `before_llm_call`, `tool_response_transform`에서 *같은* 내장 이름(`type: builtin`, `command: redact_secrets`)을 공유하며, 구현은 훅 이벤트에 따라 동작을 분기합니다. 훅을 수동으로 연결하기 전에 `redact_secrets: false`를 설정하여 기본 훅까지 등록되지 않도록 하세요. 직접 작성하면 특정 부분을 일부 도구로 한정하거나(`matcher:`를 정규식으로 설정), 다른 재작성기와 특정 순서로 쌓거나, 한두 부분만 활성화할 수 있습니다. 전체 수동 연결 예제는 [`examples/redact_secrets_hooks.yaml`](https://github.com/docker/docker-agent/blob/main/examples/redact_secrets_hooks.yaml)을, 내장 훅의 이벤트 지원 범위는 [훅 레퍼런스](../hooks/index.md#available-built-ins)를 참고하세요.

## 환영 메시지

사용자가 세션을 시작할 때 메시지를 표시합니다.

```yaml
agents:
  assistant:
    model: openai/gpt-5
    description: Development assistant
    instruction: You are a helpful coding assistant.
    welcome_message: |
      👋 Welcome! I'm your development assistant.

      I can help you with:
      - Writing and reviewing code
      - Running tests and debugging
      - Explaining concepts

      What would you like to work on?
```

## 지연된 도구 로드

도구 세트는 도구를 필요할 때 로드하여 에이전트 시작 속도를 높이는 `defer`를 지원합니다. 자세한 내용은 [지연된 도구 로드](../tools/index.md#deferred-tool-loading)를 참고하세요.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Multi-purpose assistant
    instruction: You have access to many tools.
    toolsets:
      - type: mcp
        ref: docker:github-official
        defer: true
      - type: filesystem
```

## 폴백 구성

기본 모델이 실패하면 자동으로 백업 모델로 전환합니다.

| 속성   | 타입   | 기본값 | 설명                                                |
| ---------- | ------ | ------- | ---------------------------------------------------------- |
| `models`   | array  | `[]`    | 순서대로 시도할 폴백 모델                            |
| `retries`  | int    | `2`     | 5xx 오류에 대한 모델별 재시도 횟수. 비활성화하려면 `-1`.         |
| `cooldown` | string | `1m`    | 속도 제한(429) 이후 폴백 모델을 유지하는 시간 |

**오류 처리:**

- **재시도 가능**(백오프를 적용하여 같은 모델 재시도): HTTP 5xx, 408, 네트워크 타임아웃
- **재시도 불가**(다음 모델로 건너뜀): HTTP 429, 4xx 클라이언트 오류

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    fallback:
      models:
        - openai/gpt-5
        - google/gemini-3.5-flash
      retries: 2
      cooldown: 1m
```

## 이름 있는 명령

에이전트의 `commands:` 필드 아래에 프롬프트 단축 명령을 정의합니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    instruction: You are a system administrator.
    commands:
      df: "Check how much free space I have on my disk"
      greet: "Say hello to ${env.USER}"
```

TUI에서는 `/df`로, CLI에서는 `docker agent run agent.yaml /df`로 호출합니다. 이름 있는 명령은 에이전트가 다른 메시지를 처리하는 중에도 즉시 실행됩니다.

### 명령 형식

명령은 프롬프트를 보내거나, 에이전트를 전환하거나, URL을 열 수 있습니다. 필드 레퍼런스, 인수 및 도구 호출 확장, 재사용 가능한 그룹, 프런트엔드별 동작은 [사용자 지정 명령](../commands/index.md)을 참고하세요. 다른 구성 필드의 환경 변수 보간은 [변수 확장](../overview/index.md#variable-expansion-in-config-fields)에서 다룹니다.

### 에이전트 전환 명령

`agent:` 명령은 같은 세션에서 팀의 아무 에이전트로나 전환합니다. 예제와 `handoff` 및 `transfer_task`와의 비교는 [에이전트 전환 명령](../commands/index.md#agent-switching-commands)을 참고하세요.

### URL 명령

`url:` 명령은 전체 TUI에서 브라우저를 엽니다. 세션 ID 치환, 유효성 검사, CLI/간소화 TUI 동작은 [URL 명령](../commands/index.md#url-commands)을 참고하세요.

## 읽기 전용 에이전트

에이전트에 `readonly: true`를 설정하면 모든 도구 세트가 읽기 전용으로 어노테이션된 도구로 제한됩니다. 변경을 일으키는 도구는 로드 시 필터링되므로, 모델이 호출을 환각으로 만들어 내더라도 에이전트는 이를 나열하거나 호출할 수 없습니다.

개별 도구 세트에 `readonly: true`를 설정하여 다른 도구 세트는 제한하지 않고 해당 도구 세트만 제한할 수도 있습니다.

```yaml
agents:
  # Agent-level readonly: every toolset is restricted to read-only tools.
  inspector:
    model: anthropic/claude-sonnet-4-5
    description: Read-only inspector that can explore but never modify.
    instruction: Explore the project. Do not make changes.
    readonly: true
    toolsets:
      - type: filesystem
      - type: shell

  # Toolset-level readonly: only the filesystem toolset is restricted;
  # the shell toolset keeps all of its tools.
  mixed:
    model: anthropic/claude-sonnet-4-5
    description: Read-only file access, full shell access.
    instruction: You can read files and run any shell command.
    toolsets:
      - type: filesystem
        readonly: true
      - type: shell
```

전체 예제는 [`examples/readonly.yaml`](https://github.com/docker/docker-agent/blob/main/examples/readonly.yaml)을 참고하세요.

!!! note "Note"

    **어떤 도구가 읽기 전용인가요?**

    도구가 읽기 전용인지는 `ReadOnlyHint` 어노테이션으로 결정됩니다. 내장 도구의 경우 읽기 전용 작업(나열/읽기/검색)에는 이 힌트가 있고 변경을 일으키는 작업(쓰기/삭제/실행)에는 없습니다. 사용자 지정 도구와 MCP 도구는 자체 어노테이션을 통해 이 힌트를 노출합니다.

## 전체 예제

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5
    max_tokens: 64000

agents:
  root:
    model: claude
    description: Technical lead coordinating development
    instruction: |
      You are a technical lead. Analyze requests and delegate
      to the right specialist. Always review work before responding.
    welcome_message: "👋 I'm your tech lead. How can I help today?"
    sub_agents: [developer, researcher]
    add_date: true
    add_environment_info: true
    fallback:
      models: [openai/gpt-5]
    toolsets:
      - type: think
    commands:
      review: "Review all recent code changes for issues"
    hooks:
      session_start:
        - type: command
          command: "./scripts/setup.sh"

  developer:
    model: claude
    description: Expert software developer
    instruction: Write clean, tested, production-ready code.
    max_iterations: 30
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
      - type: todo

  researcher:
    model: openai/gpt-5
    description: Web researcher with memory
    instruction: Search for information and remember findings.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
      - type: memory
        path: ./research.db
```
