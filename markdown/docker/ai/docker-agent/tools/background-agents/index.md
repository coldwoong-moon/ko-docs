<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/background-agents/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Background Agents 도구

_작업을 하위 에이전트에 동시에 배분하고 결과를 비동기로 수집합니다._

## 개요

background agents 도구를 사용하면 오케스트레이터가 작업을 하위 에이전트에 동시에 배분하고 결과를 비동기로 수집할 수 있습니다. 하위 에이전트가 완료될 때까지 차단되는 [transfer_task](../transfer-task/index.md)와 달리 백그라운드 에이전트 작업은 병렬로 실행됩니다. 오케스트레이터는 여러 작업을 시작하고, 다른 일을 하다가, 나중에 작업을 확인할 수 있습니다.

## 사용 가능한 도구

| 도구                     | 설명                                                            |
| ------------------------ | --------------------------------------------------------------- |
| `run_background_agent`   | 하위 에이전트 작업을 백그라운드에서 시작하고 작업 ID를 반환합니다. |
| `list_background_agents` | 모든 백그라운드 작업을 상태, 실행 시간과 함께 나열합니다.       |
| `view_background_agent`  | ID로 지정한 작업의 실시간 출력 또는 최종 결과를 봅니다.         |
| `stop_background_agent`  | ID로 지정한 실행 중인 작업을 취소합니다.                        |
| `wait_background_agents` | 지정한 작업이 완료될 때까지 기다린 다음 결과를 수집합니다.      |

### `run_background_agent` 매개변수

| 매개변수          | 타입   | 필수     | 설명                                                                        |
| ----------------- | ------ | -------- | --------------------------------------------------------------------------- |
| `agent`           | string | ✓        | 실행할 하위 에이전트의 이름입니다. 호출자의 `sub_agents`에 나열되어 있어야 합니다. |
| `task`            | string | ✓        | 하위 에이전트가 달성해야 하는 작업에 대한 명확하고 간결한 설명입니다.       |
| `expected_output` | string | ✗        | 호출자가 기대하는 결과 형식에 대한 선택적 설명입니다.                       |

`run_background_agent`는 **작업 ID** 문자열을 반환합니다. 하위 에이전트가 실행하는 도구는 부모 세션의 권한을 상속합니다. 백그라운드 작업은 비대화형으로 실행되므로, 일반적으로 사용자에게 승인을 요청할 도구 호출은 자동으로 거부됩니다. 백그라운드 에이전트가 변경을 일으키는 도구를 실행하도록 허용하려면 부모 세션에서 명시적으로 승인해야 합니다(예: YOLO 모드 또는 명시적인 allow 규칙).

백그라운드 위임은 `transfer_task`와 같은 런타임 가드를 공유합니다. 위임 순환은 거부되고 체인은 중첩된 위임 10개로 제한됩니다. [위임 제한](../transfer-task/index.md#delegation-limits)을 참고하세요.

### `view_background_agent`와 `stop_background_agent` 매개변수

| 매개변수  | 타입   | 필수     | 설명                                                           |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `task_id` | string | ✓        | `run_background_agent` 또는 `list_background_agents`가 반환한 작업 ID입니다. |

`list_background_agents`는 매개변수를 받지 않습니다.

### `wait_background_agents` 매개변수

| 매개변수   | 타입     | 필수     | 설명                                                                     |
| ---------- | -------- | -------- | ------------------------------------------------------------------------ |
| `task_ids` | string[] | ✓        | `run_background_agent`가 반환한 서로 다른 작업 ID 1~100개입니다.         |
| `timeout`  | integer  | ✗        | 그룹 전체를 기다릴 최대 시간(초)입니다. 기본값은 `300`, 최댓값은 `3600`이며, `0`은 기본값을 사용합니다. |

먼저 독립적인 작업을 모두 시작한 다음, 그 ID로 `wait_background_agents`를 호출합니다.

```json
{"task_ids": ["agent_task_a", "agent_task_b"], "timeout": 300}
```

이 도구는 실패하거나 중지된 작업을 포함해 **지정한 모든 작업**을 폴링 없이 기다립니다. 다음을 담은 JSON을 반환합니다.

- `all_done`: 요청한 모든 작업의 실행이 종료되었습니다. 모든 작업이 성공했다는 뜻은 **아니므로**, 의존하는 작업을 계속하기 전에 각 작업의 `status`를 확인하세요.
- `timed_out`: 공유 타임아웃이 만료되면 존재하며 값은 `true`입니다.
- `tasks`: `task_ids`와 같은 순서의 결과입니다. 각각 `task_id`, `status`, `done`을 포함하며, 있으면 `output` 또는 `error`도 포함합니다. 출력/오류 텍스트는 작업당 4 KiB로 제한됩니다. `truncated: true`이면 전체 결과를 보기 위해 `view_background_agent`를 사용해야 합니다.

타임아웃되면 완료되지 않은 작업을 중지하지 않고 사용 가능한 결과와 실시간 출력을 반환합니다. 계속 기다리려면 도구를 다시 호출하세요. 이미 완료된 작업은 캐시된 결과를 즉시 반환합니다. 대기를 취소해도 작업은 계속 실행되며, 사용 가능한 작업 결과와 함께 도구 오류가 반환됩니다. 런타임이 종료되면 여전히 평소처럼 백그라운드 작업이 중지됩니다.

중지된 작업은 실행이 아직 종료되는 중이면 `done: false`일 수 있습니다. 대기는 중지 요청이 확인되는 것뿐 아니라 실행이 종료될 때까지 기다립니다. 알 수 없거나 정리된 ID는 개별적으로 `status: "not_found"`로 보고되고, `all_done`을 false로 유지하며, 결과를 도구 오류로 만듭니다. 요청한 다른 작업은 여전히 기다립니다. 작업 기록 제한에 도달하면 완료된 작업이 정리될 수 있으므로, 더 많은 작업을 배분하기 전에 결과를 수집하세요.

이 도구는 동기화 도구이며 작업 공간을 격리하지 않습니다. 동시에 실행되는 코딩 에이전트는 편집 충돌을 피하기 위해 여전히 별도의 작업 공간이 필요합니다.

## 구성

```yaml
toolsets:
  - type: background_agents
```

구성 옵션은 없습니다. 백그라운드 작업을 배분할 에이전트가 있도록 에이전트에 `sub_agents`가 구성되어 있어야 합니다.

## 예

```yaml
agents:
  coordinator:
    model: openai/gpt-4o
    description: Orchestrates parallel research
    instruction: Fan out research tasks and synthesize results.
    sub_agents: [researcher]
    toolsets:
      - type: background_agents
      - type: think

  researcher:
    model: openai/gpt-4o
    description: Web researcher
    instruction: Research topics thoroughly.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
```

!!! tip "Tip"

    **사용 시점**

    오케스트레이터가 여러 전문 에이전트에 작업을 병렬로 분산해야 할 때 `background_agents`를 사용하세요. 예를 들어 여러 주제를 동시에 조사하거나 독립적인 코드 분석을 나란히 실행할 수 있습니다.

백그라운드 작업이 실행되는 동안 TUI 사이드바의 Agents 섹션에 **Background: N running**이 표시됩니다. 이 개수는 접힌 사이드바에도 나타나고, 같은 에이전트를 사용하더라도 별개의 작업을 각각 세며, 포그라운드 에이전트가 완료된 후에도 계속 표시됩니다. 실패하거나 취소된 작업을 포함해, 실행과 정리가 끝나면 작업이 개수에서 빠집니다. Agents 섹션을 숨기면 개수도 숨겨집니다.

원격 세션의 경우 이 개수는 연결된 동안 수신한 작업 수명 주기 이벤트를 추적합니다. 연결 전에 이미 실행 중이던 작업이나 복구 중에 손실된 이벤트는 반영되지 않을 수 있습니다. 신뢰할 수 있는 작업 목록은 `list_background_agents`로 확인하세요.

TUI에서는 각 백그라운드 작업의 토큰 사용량이 실시간으로 집계됩니다. 사이드바의 Agents 패널은 하위 에이전트의 컨텍스트 사용률을 해당 명단 행에 표시하고, Agent Inspector는 정확한 토큰 수를 표시하며, 작업 비용은 세션 합계에 더해집니다.

## 하네스 하위 에이전트 사용하기

백그라운드 에이전트는 [하네스 기반 하위 에이전트](../../features/harnesses/index.md), 즉 Claude Code나 Codex 같은 외부 코딩 CLI로 구동되는 하위 에이전트와도 똑같이 잘 동작합니다. 이를 통해 여러 독립적인 코딩 작업을 병렬로 배분할 수 있습니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Orchestrator that fans out coding tasks
    instruction: |
      Dispatch the frontend and backend tasks in parallel,
      then collect results and produce a summary.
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

오케스트레이터는 각 코딩 작업에 대해 `run_background_agent`를 호출한 다음, 모든 작업 ID로 `wait_background_agents`를 사용해 기다리고 결과를 수집합니다. `list_background_agents`와 `view_background_agent`로 실시간 진행 상황을 따로 검사할 수 있습니다.

!!! note "Note"

    **하네스의 도구 세트는 무시됨**

    하네스 에이전트는 외부 CLI 자체의 도구를 사용합니다. 하네스 에이전트에 구성된 `toolsets:`는 조용히 무시됩니다. 자세한 내용과 주의점은 [코딩 하네스](../../features/harnesses/index.md)를 참고하세요.

전체 구성은 [`examples/coding_harness_background_agents.yaml`](https://github.com/docker/docker-agent/blob/main/examples/coding_harness_background_agents.yaml)을 참고하세요.
