<!-- 원문: https://docs.langchain.com/oss/python/migrate/langgraph-supervisor | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# langgraph-supervisor에서 마이그레이션하기

langgraph-supervisor 패키지에서 create_agent와 도구로 감싼 서브에이전트를 사용하는 서브에이전트 패턴으로 마이그레이션합니다.

[`langgraph-supervisor`](https://github.com/langchain-ai/langgraph-supervisor-py) 패키지는 더 이상 활발하게 유지보수되지 않습니다. 대신 주 에이전트가 전문 워커를 [도구](https://docs.langchain.com/oss/python/langchain/tools)로 호출해 조율하는 [서브에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents) 패턴을 사용하세요.

이 안내서는 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)와 외부 API 콜백을 사용하는 구성을 포함해 `create_supervisor`에서 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 마이그레이션하는 방법을 다룹니다.

??? note "langgraph-supervisor에서 create_agent 서브에이전트로 마이그레이션하기"

    이 코드베이스를 `langgraph-supervisor` 패키지에서 `create_agent`와 도구로 감싼 워커를 사용하는 LangChain 서브에이전트 패턴으로 마이그레이션해 줘.

    ## 1단계: 안내서 읽기

    변경 전/후 패턴, 인터럽트 전파 규칙, 중첩 슈퍼바이저, 메시지 이력 옵션의 기준 자료로 https://docs.langchain.com/oss/python/migrate/langgraph-supervisor.md 를 가져와 따라 줘. 목표 패턴은 https://docs.langchain.com/oss/python/langchain/multi-agent/subagents.md 와 필요하면 연결된 페이지도 가져와 줘. 코드베이스가 아직 `create_react_agent`를 사용한다면 https://docs.langchain.com/oss/python/migrate/langgraph-v1.md 도 가져와 줘.

    ## 2단계: 의존성 업데이트하기

    이 프로젝트에서 이미 사용하는 패키지 관리자(`uv` 또는 `pip`)로 `langgraph-supervisor`를 제거해 줘. 프로젝트의 LangChain과 LangGraph 버전이 안내서에 나온 대로 `create_agent`, `@tool`, `interrupt`를 지원하는지 확인해 줘. 프로젝트가 이미 버전을 고정하고 있다면 현재 안정 버전으로 고정하는 것을 우선해 줘.

    ## 3단계: 마이그레이션 적용하기

    `langgraph_supervisor`에서 임포트하거나 `create_supervisor`, `create_handoff_tool`, 슈퍼바이저 중첩을 사용하는 모든 호출부를 찾은 다음, 다음을 포함해 안내서의 대응 관계를 적용해 줘.

    - `create_supervisor`를 각 워커 서브에이전트를 감싼 도구를 가진 주 `create_agent`로 바꿔 줘.
    - 핸드오프 라우팅(`create_handoff_tool`)을 `subagent.invoke(...)`를 호출하는 사용자 지정 `@tool` 함수로 바꿔 줘.
    - `output_mode` 동작(`full_history`와 `last_message`)은 슈퍼바이저 생성자 인수가 아니라 각 도구 래퍼 안에서 다시 구현해 줘.
    - 중첩 슈퍼바이저는 말단 에이전트마다 도구 하나를 둔 단일 슈퍼바이저로 평탄화하거나, 중간 조율이 필요하면 도구로 감싼 중간 계층 에이전트를 중첩해 마이그레이션해 줘.

    ## 4단계: 인터럽트와 재개 흐름 유지하기

    워커가 `interrupt`나 `Command(resume=...)`를 사용한 외부 콜백 재개를 사용한다면 그 동작을 유지하고 안내서의 전파 규칙을 따라 줘. 가장 바깥 그래프만 체크포인터와 함께 컴파일하고, 서브에이전트에는 자체 체크포인터를 두지 말고, 바깥 `invoke`나 `stream` 호출의 `configurable`에 `thread_id`를 전달해 줘.

    ## 5단계: 빈틈을 명시적으로 처리하기

    코드베이스에 정적 서브그래프 발견, 계층별 체크포인트 네임스페이스, 계층 사이의 공유 상태 키, 또는 안내서에서 사용자 지정 `StateGraph`에 속한다고 설명하는 결정적 단계와 에이전트형 단계의 혼합이 필요하면, 멈추고 어떻게 진행할지 사용자에게 물어봐 줘. 안내서에서 다루지 않는 한 사용자 지정 그래프 구성을 만들어 내지 마.

    ## 규칙

    - 이 마이그레이션 범위를 벗어나지 마. 관련 없는 에이전트 코드를 다시 작성하지 마.
    - `langgraph-supervisor`를 유지하기보다 안내서의 서브에이전트 패턴을 우선해 줘.
    - 호출부나 패턴이 안내서에서 다뤄지지 않으면 추측하지 말고 물어봐 줘.

## 변경 사항 요약

| langgraph-supervisor | 권장 대안 |
|--------------------|-------------------------|
| 워커 에이전트를 그래프 노드로 둔 `create_supervisor` | 서브에이전트를 [`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool) 함수로 감싼 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) |
| 메시지 이력을 위한 `output_mode` | 도구 래퍼에서 서브에이전트 출력을 형식화([서브에이전트 출력](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents#subagent-outputs) 참고) |
| 사용자 지정 라우팅을 위한 `create_handoff_tool` | `subagent.invoke(...)`를 호출하는 사용자 지정 [`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool) |
| 중첩 슈퍼바이저(슈퍼바이저들의 `create_supervisor`) | 다른 서브에이전트를 호출하는, [`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool)로 감싼 서브에이전트 |

## 기본 마이그레이션

`langgraph-supervisor`에서는 워커 에이전트가 그래프 노드였고, 슈퍼바이저가 핸드오프 도구로 그 사이를 라우팅했습니다.

```python
from langgraph_supervisor import create_supervisor
from langgraph.prebuilt import create_react_agent

research_agent = create_react_agent(
    model=model,
    tools=[web_search],
    name="research_expert",
    prompt="You are a research expert.",
)

math_agent = create_react_agent(
    model=model,
    tools=[add, multiply],
    name="math_expert",
    prompt="You are a math expert.",
)

workflow = create_supervisor(
    [research_agent, math_agent],
    model=model,
    prompt="Route research questions to research_expert and math to math_expert.",
)
app = workflow.compile(checkpointer=checkpointer)
```

각 워커를 주 에이전트의 도구로 감싸 서브에이전트 패턴으로 마이그레이션합니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver

research_agent = create_agent(
    model=model,
    tools=[web_search],
    system_prompt="You are a research expert.",
)

math_agent = create_agent(
    model=model,
    tools=[add, multiply],
    system_prompt="You are a math expert.",
)

@tool("research_expert", description="Research expert for current events and web lookups.")
def call_research_agent(query: str) -> str:
    result = research_agent.invoke({"messages": [{"role": "user", "content": query}]})
    return result["messages"][-1].content

@tool("math_expert", description="Math expert for calculations.")
def call_math_agent(query: str) -> str:
    result = math_agent.invoke({"messages": [{"role": "user", "content": query}]})
    return result["messages"][-1].content

supervisor = create_agent(
    model=model,
    tools=[call_research_agent, call_math_agent],
    system_prompt=(
        "Route research questions to research_expert and math to math_expert."
    ),
    checkpointer=InMemorySaver(),
)
```

전체 안내는 [서브에이전트로 개인 비서 만들기](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents-personal-assistant)를 참고하세요.

## 인터럽트와 재개 흐름 마이그레이션하기

일반적인 `langgraph-supervisor` 구성은 워커 에이전트의 도구 안에서 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 사용해 외부 서비스가 완료될 때까지 실행을 일시 정지합니다.

```python
# Before: create_supervisor with a subgraph node
#
# Supervisor (create_supervisor)
#   └── ResearchAgent (subgraph node)
#         └── preview_tool
#               ├── fire_external_api()      # kicks off async job
#               ├── result = interrupt(...)  # pauses graph, waits for callback
#               └── render_results(result)   # runs after resume
```

서브에이전트 패턴에서도 같은 흐름이 작동합니다. 서브에이전트 도구 안의 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)는 도구로 감싼 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 계층을 거쳐 가장 바깥 그래프까지 전파됩니다. 외부 콜백은 여전히 `Command(resume=result)`로 재개할 수 있습니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt

@tool
def preview_tool(document_id: str) -> str:
    """Run an async enrichment preview and wait for results."""
    job_id = fire_external_api(document_id)
    result = interrupt({"job_id": job_id, "status": "pending"})
    return render_results(result)

research_agent = create_agent(
    model=model,
    tools=[preview_tool],
    system_prompt="You are a research agent.",
)

@tool("research_agent", description="Research and enrichment tasks.")
def call_research_agent(query: str) -> str:
    result = research_agent.invoke({"messages": [{"role": "user", "content": query}]})
    return result["messages"][-1].content

supervisor = create_agent(
    model=model,
    tools=[call_research_agent],
    system_prompt="Delegate research tasks to research_agent.",
    checkpointer=InMemorySaver(),
)

config = {"configurable": {"thread_id": "1"}}
```

```python
from langgraph.types import Command

# Invoke — preview_tool calls interrupt() and the graph pauses
response = supervisor.invoke(
    {"messages": [{"role": "user", "content": "Preview enrichment for doc-123"}]},
    config=config,
)
# response contains __interrupt__

# External service completes and calls back into your app
supervisor.invoke(Command(resume=external_result), config=config)
```

### 인터럽트 전파의 요구 사항

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)가 중첩된 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 계층을 거쳐 위로 전파되려면 다음 규칙을 따르세요.

1. **가장 바깥 그래프만 체크포인터와 함께 컴파일하세요.** 서브에이전트에는 `checkpointer=...`를 지정하지 마세요. 그러면 [호출별 지속성](../use-subgraphs.md#per-invocation-default)을 사용하고 런타임에 부모의 체크포인터를 상속합니다.
2. **`configurable`에 `thread_id`를 전달하세요.** 그래프가 체크포인트를 저장하고 재개할 수 있도록 바깥 `invoke()` 또는 `stream()` 호출에 `thread_id`가 있어야 합니다.

이 규칙은 임의로 중첩된 구성에도 적용됩니다. 예를 들어 사용자 지정 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph) 바깥 계층, 중간 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 슈퍼바이저, 안쪽 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 서브에이전트는 모두 같은 메커니즘을 따릅니다.

```text
Custom StateGraph (outer, with checkpointer)
  └── prospecting_agent (create_agent, no checkpointer)
        └── call_powerup_agent tool → powerup_agent.invoke(...)
              └── powerup_agent (create_agent, no checkpointer)
                    └── preview_tool → interrupt(...)
```

`preview_tool`이 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 예외가 두 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 계층을 거쳐 위로 전파되고, 바깥 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)의 invoke 결과에 `__interrupt__`로 나타납니다. 기존 `Command(resume=result)` 콜백 경로는 계속 작동합니다.

인터럽트가 서브그래프를 거쳐 전파되는 방식은 [서브그래프 지속성: 인터럽트](../use-subgraphs.md#per-invocation-default)와 [체크포인트 저장과 상태 살펴보기](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents#checkpointing-and-state-inspection)를 참고하세요.

## 사용자 지정 StateGraph를 대신 사용할 시점

결정적 단계와 에이전트형 단계를 섞어야 할 때 사용자 지정 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)를 사용하세요. 예를 들면 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 노드와 함께 고정된 라우팅, 검증, 외부 API 호출을 두는 경우입니다.

## 중첩 슈퍼바이저 마이그레이션하기

`langgraph-supervisor`는 슈퍼바이저를 컴파일해 다른 `create_supervisor` 호출에 전달하는 방식으로 여러 계층 구조를 지원합니다. 서브에이전트 패턴에서는 두 가지 선택지가 있습니다.

1. 말단 에이전트마다 도구 하나를 둔 **단일 슈퍼바이저로 평탄화합니다**. 각 워커가 독립적일 때 가장 간단한 접근법입니다.
2. 중간 조율이 필요하면 **도구 호출을 중첩합니다**. 중간 계층 에이전트(자체 서브에이전트 도구를 가진 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent))를 최상위 슈퍼바이저의 도구로 감쌉니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver

# Middle-tier agent with its own subagents
billing_team = create_agent(
    model=model,
    tools=[call_refunds_agent, call_invoices_agent],
    system_prompt="Coordinate billing specialists.",
)

@tool("billing_team", description="Handle billing, refunds, and invoices.")
def call_billing_team(query: str) -> str:
    result = billing_team.invoke({"messages": [{"role": "user", "content": query}]})
    return result["messages"][-1].content

# Top-level supervisor
top_supervisor = create_agent(
    model=model,
    tools=[call_billing_team, call_support_agent],
    system_prompt="Route billing to billing_team and general support to support_agent.",
    checkpointer=InMemorySaver(),
)
```

정적 서브그래프 발견, 계층별 체크포인트 네임스페이스, 계층 사이의 공유 상태 키가 필요하면 [서브그래프 노드](../use-subgraphs.md#add-a-subgraph-as-a-node)를 사용하는 사용자 지정 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)를 대신 사용하세요.

## 메시지 이력 옵션 마이그레이션하기

`create_supervisor`는 워커 메시지가 대화 이력에 나타나는 방식을 제어하는 `output_mode`를 제공합니다.

- `full_history`: 워커 에이전트의 모든 메시지를 포함합니다.
- `last_message`: 워커의 최종 응답만 포함합니다.

서브에이전트 패턴에서는 도구 래퍼에서 이를 제어합니다. `last_message` 동작을 원하면 최종 메시지만 반환하고, `full_history` 동작을 원하면 전체 대화를 형식화한 요약을 반환합니다. 추가 상태를 슈퍼바이저에 돌려주는 패턴은 [서브에이전트 출력](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents#subagent-outputs)을 참고하세요.

## 함께 보기

- [서브에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents): 패턴 개요와 설계 결정
- [서브에이전트로 개인 비서 만들기](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents-personal-assistant): 단계별 슈퍼바이저 튜토리얼
- [서브그래프 사용하기](../use-subgraphs.md): 서브그래프 지속성, 인터럽트, 상태 살펴보기
- [인터럽트](../interrupts.md): 그래프 실행 일시 정지와 재개
- [LangGraph v1 마이그레이션 안내서](langgraph-v1.md): `create_react_agent`에서 `create_agent`로 마이그레이션하기
