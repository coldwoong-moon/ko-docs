<!-- 원문: https://docs.docker.com/ai/docker-agent/concepts/multi-agent/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티 에이전트 시스템

*서로 협력하고 작업을 위임하는 전문화된 에이전트 팀을 구축합니다.*

## 멀티 에이전트를 사용하는 이유

복잡한 작업은 전문화를 통해 효과를 얻습니다. 하나의 거대한 에이전트가 모든 일을 하려는 대신, 각자 역할에 집중하는 에이전트로 **팀**을 만들 수 있습니다.

- 전체 목표를 이해하고 위임하는 **코디네이터**
- 파일 시스템과 셸 액세스를 사용하여 코드를 작성하는 **개발자**
- 코드 품질을 확인하는 **리뷰어**
- 웹에서 정보를 검색하는 **조사 담당자**

각 에이전트는 특정 역할에 최적화된 자체 모델, 도구, 지침을 가집니다.

## 두 가지 패턴: 위임과 핸드오프

Docker Agent는 두 가지 멀티 에이전트 패턴을 지원합니다.

| | **위임**(`sub_agents`) | **핸드오프**(`handoffs`) |
|---|---|---|
| **토폴로지** | 계층형(부모 → 자식 → 부모) | 피어 투 피어 그래프(A → B → C → A) |
| **세션** | 자식은 **하위 세션**에서 실행됨 | 대화가 **같은 세션**에 유지됨 |
| **컨텍스트** | 자식은 깔끔한 작업 설명을 받음 | 다음 에이전트가 **전체 대화 기록**을 봄 |
| **제어 흐름** | 부모는 자식이 끝날 때까지 대기한 후 계속함 | 활성 에이전트가 전환되며, 이전 에이전트는 더 이상 관여하지 않음 |
| **도구** | `transfer_task` | `handoff` |
| **적합한 용도** | 전문 에이전트에 작업 위임 | 파이프라인 워크플로, 대화 라우팅 |

같은 구성에서 두 패턴을 결합할 수 있습니다. 한 에이전트가 `sub_agents`와 `handoffs`를 모두 가질 수 있습니다.

!!! tip "Tip"

    **언제 무엇을 사용할까**

    **`sub_agents`**: 코디네이터가 전문 에이전트에 작업을 보내고 결과를 종합해야 할 때 사용합니다.

    **`handoffs`**: 에이전트가 같은 대화를 번갈아 처리해야 할 때 사용합니다(파이프라인, 라우팅).

    **`background_agents`**: 여러 독립적인 작업을 동시에 실행할 수 있을 때 사용합니다.

## `sub_agents`를 사용한 위임

에이전트는 내장 `transfer_task` 도구를 사용하여 작업을 위임합니다. 이 도구는 `sub_agents`가 있는 모든 에이전트에서 자동으로 사용할 수 있습니다. 부모 에이전트는 자식 에이전트에 작업을 보내고 결과를 기다린 다음 계속 진행합니다.

1. **사용자**가 루트 에이전트에 메시지를 보냅니다.
2. **루트 에이전트**가 요청을 분석하고 어떤 하위 에이전트가 처리할지 결정합니다.
3. **루트 에이전트**가 대상 에이전트, 작업 설명, 예상 출력을 지정하여 `transfer_task`를 호출합니다.
4. **하위 에이전트**가 자체 에이전트 루프에서 도구를 사용하여 작업을 처리합니다.
5. **결과**가 루트 에이전트로 돌아가고, 루트 에이전트가 사용자에게 응답합니다.

```bash
# The transfer_task tool call looks like:
transfer_task(
  agent="developer",
  task="Create a REST API endpoint for user authentication",
  expected_output="Working Go code with tests"
)
```

!!! note "Note"

    **자동 승인**

    다른 도구와 달리 `transfer_task`는 항상 자동으로 승인되므로 사용자 확인이 필요 없습니다. 덕분에 에이전트 간 위임이 매끄럽게 이루어집니다.

## 핸드오프 라우팅

핸드오프는 에이전트가 다른 에이전트에 **대화 전체를 넘기는** 피어 투 피어 라우팅 패턴입니다. 위임과 달리 하위 세션이 없습니다. 대화는 단일 세션에 유지되고 활성 에이전트만 전환됩니다.

이 패턴은 다음과 같은 경우에 이상적입니다.

- **파이프라인 워크플로**: 데이터가 전문화된 에이전트의 체인을 따라 흐릅니다.
- **대화 라우팅**: 코디네이터가 사용자를 적합한 전문 에이전트로 라우팅하고, 전문 에이전트는 작업이 끝나면 다시 되돌려 보낼 수 있습니다.
- **그래프 토폴로지**: 에이전트가 순환(A → B → C → A)을 이룰 수 있어 반복적인 워크플로가 가능합니다.

### 동작 방식

1. **사용자**가 시작 에이전트에 메시지를 보냅니다.
2. **에이전트 A**가 메시지를 처리한 다음 `handoff`를 호출하여 **에이전트 B**로 라우팅합니다.
3. **에이전트 B**가 활성 에이전트가 되고 **전체 대화 기록**을 봅니다.
4. **에이전트 B**는 응답하거나, 자체 도구를 사용하거나, 다른 에이전트에 핸드오프할 수 있습니다.
5. 에이전트가 핸드오프 없이 직접 응답할 때까지 이 과정이 계속됩니다.

```bash
# The handoff tool call looks like:
handoff(
  agent="summarizer"
)
```

!!! note "Note"

    **범위가 지정된 핸드오프 대상**

    각 에이전트는 자신의 `handoffs` 배열에 나열된 에이전트에만 핸드오프할 수 있습니다. `handoff` 도구는 자동으로 주입되므로 직접 추가할 필요가 없습니다.

### 예

코디네이터가 조사 담당 에이전트로 라우팅하고, 조사 담당 에이전트는 요약 담당 에이전트에 핸드오프하며, 요약 담당 에이전트는 코디네이터로 돌아갑니다.

```text
Root ──→ Researcher ──→ Summarizer ──→ Root
```

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Coordinator that routes queries
    instruction: |
      Route research queries to the researcher.
    handoffs:
      - researcher

  researcher:
    model: openai/gpt-5
    description: Web researcher
    instruction: |
      Search the web, then hand off to the summarizer.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
    handoffs:
      - summarizer

  summarizer:
    model: openai/gpt-5
    description: Summarizes findings
    instruction: |
      Summarize the research results, then hand off
      back to root.
    handoffs:
      - root
```

!!! tip "Tip"

    **전체 파이프라인 예제**

    분기와 여러 처리 단계가 있는 더 복잡한 핸드오프 그래프는 [`examples/handoff.yaml`](https://github.com/docker/docker-agent/blob/main/examples/handoff.yaml)을 참고하세요.

### 강제 핸드오프

`handoffs`에서는 `handoff` 도구를 호출할지 **모델이 결정**합니다. 따라서 모델이 호출을 잊을 수 있고, 엄격한 순서에 의존하는 파이프라인이 깨질 수 있습니다. `force_handoff`는 이러한 불확실성을 없앱니다. 에이전트가 최종 응답을 생성할 때마다 **런타임이 직접** 지정된 에이전트로 대화를 라우팅하며, LLM의 도구 호출을 완전히 우회합니다. 전체 대화 컨텍스트가 그대로 이어집니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Extracts key facts from the input
    instruction: |
      Extract the key facts from the user's input as a bullet list.
    force_handoff: summarizer

  summarizer:
    model: anthropic/claude-sonnet-4-5
    description: Produces the final summary
    instruction: |
      Summarize the extracted facts for the user.
```

구성을 로드할 때 다음 규칙이 적용됩니다.

- 대상은 구성에 정의된 에이전트(또는 외부 참조)여야 합니다.
- 에이전트는 자기 자신에게 `force_handoff`할 수 없습니다.
- `force_handoff` 간선의 체인은 순환을 이룰 수 없습니다(A → B → A는 거부됨).

실행 가능한 예제는 [`examples/force_handoff.yaml`](https://github.com/docker/docker-agent/blob/main/examples/force_handoff.yaml)을 참고하세요.

### 훅 기반 라우팅

다음 에이전트가 요청이나 이전 에이전트의 답변에 따라 달라지는 경우, 코디네이터의 LLM 호출 대신 `before_agent_run` 및 `after_agent_complete` [훅](../../configuration/hooks/index.md#agent-routing-hooks)이 명령이나 선택 [평가기](../../configuration/evaluators/index.md)를 사용하여 다음 에이전트를 고를 수 있습니다. 런타임은 각 선택을 에이전트의 `routing.allowed_agents`와 대조하여 검증하고, 같은 대화 안에서 에이전트를 전환하며(이전 대화 기록은 계속 보임), 새로운 사용자 요청은 매번 진입 에이전트에서 다시 시작합니다. `researcher -> reviewer`처럼 고정된 연속 흐름에는 `force_handoff`와 함께 사용하세요. [`examples/hook_routing.yaml`](https://github.com/docker/docker-agent/blob/main/examples/hook_routing.yaml)을 참고하세요.

## 백그라운드 에이전트를 사용한 병렬 위임

`transfer_task`는 **순차적**입니다. 코디네이터는 하위 에이전트가 끝날 때까지 기다린 후 계속합니다. 여러 에이전트에 동시에 작업을 분산해야 할 때는 대신 `background_agents` 도구 세트를 사용하세요.

코디네이터의 도구 세트에 추가합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Research coordinator
    sub_agents: [researcher, analyst, writer]
    toolsets:
      - type: think
      - type: background_agents
```

그러면 코디네이터가 다음을 수행할 수 있습니다.

1. `run_background_agent`로 여러 작업을 한꺼번에 **디스패치**합니다. 각 호출은 작업 ID를 즉시 반환합니다.
2. `list_background_agents` 또는 `view_background_agent`로 진행 상황을 **모니터링**합니다.
3. `wait_background_agents`로 작업을 **조인**하고 결과를 수집합니다. 계속하기 전에 각 작업의 상태를 확인하세요.
4. 더 이상 필요 없는 작업은 `stop_background_agent`로 **취소**합니다.

```bash
# Start two tasks in parallel
run_background_agent(agent="researcher", task="Find recent papers on LLM agents")
run_background_agent(agent="analyst", task="Analyze our current architecture")

# Check on all tasks
list_background_agents()

# Join both tasks using the IDs returned at dispatch
wait_background_agents(task_ids=["agent_task_abc123", "agent_task_def456"])

# Read an individual result if its join output was truncated
view_background_agent(task_id="agent_task_abc123")
```

## 레지스트리의 외부 하위 에이전트

하위 에이전트를 반드시 로컬에 정의할 필요는 없습니다. `sub_agents` 목록에서 OCI 호환 레지스트리의 에이전트를 직접 참조할 수 있습니다. 이렇게 하면 구성을 복제하지 않고 공유 에이전트로 팀을 구성할 수 있습니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    description: Coordinator that delegates to local and external sub-agents
    instruction: |
      Delegate tasks to the most appropriate sub-agent.
    sub_agents:
      - local_helper
      - myorg/agent:tag # pulled from registry automatically

  local_helper:
    model: openai/gpt-5
    description: A local helper agent for simple tasks
    instruction: You are a helpful assistant.
```

외부 하위 에이전트의 이름은 경로의 마지막 세그먼트(태그 제외)에서 자동으로 정해집니다. 예를 들어 `myorg/agent:tag`는 `agent`가 됩니다. `name:reference` 구문을 사용하여 이름을 명시적으로 지정할 수도 있습니다.

```yaml
    sub_agents:
      - my_agent:myorg/agent:tag  # available as "my_agent"
      - reviewer:docker.io/myorg/review-agent:latest
```

### 외부 하위 에이전트를 다이제스트로 고정하기

외부 참조는 기본적으로 태그를 사용합니다. `myorg/agent`는 `myorg/agent:latest`의 축약형입니다. 태그 참조는 `docker agent run`을 실행할 **때마다** 레지스트리에서 다시 확인됩니다. 고정되지 않은 각 외부 하위 에이전트는 세션에서 한 번도 호출되지 않더라도 시작할 때 다이제스트 조회를 유발합니다. 정상적인 연결에서는 보통 참조마다 1~2초가 추가되며(네트워크와 레지스트리에 따라 다름), 레지스트리나 자격 증명 도우미가 오동작하면 멈출 수 있는 경로 중 하나입니다.

참조를 변경할 수 없는 다이제스트(`@sha256:…`)로 고정하면 런타임이 네트워크 왕복 없이 로컬 캐시에서 바로 제공하므로, 시작이 빠르게 유지되고 팀을 완전히 재현할 수 있습니다.

```yaml
    sub_agents:
      - reviewer:docker.io/myorg/review-agent@sha256:44117e73263afa5c861bdf3730dae7925918ffdd146827eee5bcff20bc55e8fa
```

레지스트리에서 다이제스트를 복사하거나(Docker Hub에서는 태그 옆에 표시됨) `docker buildx imagetools inspect <reference>` 같은 표준 OCI 도구로 읽습니다. Docker Agent는 다이제스트 대신 여전히 태그를 사용하는 외부 OCI 참조에 대해 시작 시 경고를 기록합니다.

`handoffs`와 `force_handoff`의 외부 참조에도 실행할 때마다 같은 비용이 들므로 이러한 참조도 다이제스트로 고정하세요.

!!! tip "Tip"

    외부 하위 에이전트는 모든 OCI 호환 레지스트리에서 동작합니다. 레지스트리 참조에 대한 자세한 내용은 [에이전트 배포](../distribution/index.md)를 참고하세요.

    로컬 하위 에이전트와 외부 하위 에이전트를 함께 사용하는 전체 예제는 [`examples/sub-agents-from-registry.yaml`](https://github.com/docker/docker-agent/blob/main/examples/sub-agents-from-registry.yaml)을 참고하세요.

## 하네스 기반 하위 에이전트

하위 에이전트는 모델 API 대신 외부 코딩 CLI(Claude Code, Codex, opencode, pi 또는 Command Code)를 기반으로 할 수 있습니다. 하네스 하위 에이전트를 만들려면 `model:` 필드 대신 `harness:` 블록을 추가합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Orchestrator that plans and delegates
    instruction: |
      Break down coding tasks and delegate to the coding agents.
    sub_agents:
      - claude-coder
      - codex-coder

  claude-coder:
    description: Claude Code specialist
    harness:
      type: claude-code
      effort: high

  codex-coder:
    description: Codex specialist
    harness:
      type: codex
```

오케스트레이터는 다른 하위 에이전트와 마찬가지로 `transfer_task`를 사용하여 하네스 하위 에이전트에 작업을 보냅니다. Docker Agent는 오케스트레이션과 훅을 처리하고, 외부 CLI는 코딩 루프를 구동합니다.

!!! tip "Tip"

    **자세히 알아보기**

    전체 필드 레퍼런스, 병렬 디스패치 패턴, 하네스 에이전트 안에서 동작하지 않는 기능은 [코딩 하네스](../../features/harnesses/index.md)를 참고하세요.

## 예제: 개발 팀

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Technical lead coordinating development
    instruction: |
      You are a technical lead managing a development team.
      Analyze requests and delegate to the right specialist.
      Ensure quality by reviewing results before responding.
    sub_agents: [developer, reviewer, tester]
    toolsets:
      - type: think

  developer:
    model: anthropic/claude-sonnet-4-5
    description: Expert software developer
    instruction: |
      You are an expert developer. Write clean, efficient code
      and follow best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think

  reviewer:
    model: openai/gpt-5
    description: Code review specialist
    instruction: |
      You review code for quality, security, and maintainability.
      Provide actionable feedback.
    toolsets:
      - type: filesystem

  tester:
    model: openai/gpt-5
    description: Quality assurance engineer
    instruction: |
      You write tests and ensure software quality. Run tests
      and report results.
    toolsets:
      - type: shell
      - type: todo
```

## 예제: 조사 팀

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Research coordinator
    instruction: |
      Coordinate research tasks. Delegate web searches to
      the researcher and writing to the writer.
    sub_agents: [researcher, writer]
    toolsets:
      - type: think

  researcher:
    model: openai/gpt-5
    description: Web researcher
    instruction: Search the web and gather information.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
      - type: memory
        path: ./research.db

  writer:
    model: anthropic/claude-sonnet-4-5
    description: Content writer
    instruction: Write clear, well-structured content.
    toolsets:
      - type: filesystem
```

## 멀티 모델 팀

멀티 에이전트 시스템의 주요 장점은 역할마다 다른 모델을 사용하여 각 작업에 가장 적합한 모델을 고를 수 있다는 점입니다.

```yaml
models:
  fast:
    provider: openai
    model: gpt-5-mini
    temperature: 0.2 # precise

  creative:
    provider: openai
    model: gpt-5
    temperature: 0.8 # creative

  local:
    provider: dmr
    model: ai/qwen3 # runs locally, no API cost

agents:
  analyst:
    model: fast # cheap and fast for analysis
  writer:
    model: creative # creative for content
  helper:
    model: local # free for simple tasks
```

## 공유 도구

`todo` 같은 도구는 협업 방식의 작업 추적을 위해 에이전트 간에 공유할 수 있습니다.

```yaml
toolsets:
  - type: todo
    shared: true # all agents see the same todo list
```

## 모범 사례

- **에이전트의 초점을 유지하세요.** 각 에이전트는 명확하고 좁은 역할을 가져야 합니다.
- **설명을 명확하게 작성하세요.** 코디네이터는 설명을 사용하여 누구에게 위임할지 결정합니다.
- **도구를 최소한으로 제공하세요.** 각 에이전트에는 특정 역할에 필요한 도구만 제공합니다.
- **필요할 때 think 도구를 사용하세요.** 자체 추론 기능이 없는 모델의 경우 코디네이터가 위임에 대해 추론할 수 있도록 think 도구를 제공합니다. 사고 기능이 내장된 모델(예: `thinking_budget` 사용)에는 필요하지 않습니다.
- **적합한 모델을 사용하세요.** 복잡한 추론에는 유능한 모델을, 간단한 작업에는 저렴한 모델을 사용합니다.
- **적합한 패턴을 선택하세요.** 계층적 작업 위임에는 `sub_agents`를, 파이프라인 워크플로와 대화 라우팅에는 `handoffs`를 사용합니다.

!!! note "Note"

    **Docker Agent를 넘어서**

    다른 에이전트 프레임워크와의 상호 운용성을 위해 Docker Agent는 [A2A 프로토콜](../../features/a2a/index.md)을 지원하며, [MCP 모드](../../features/mcp-mode/index.md)를 통해 에이전트를 노출할 수 있습니다.
