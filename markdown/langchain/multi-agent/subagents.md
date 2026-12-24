<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/subagents | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브에이전트

**서브에이전트** 아키텍처에서는 중앙의 메인 [에이전트](../agents.md)(흔히 **슈퍼바이저**라고 부름)가 서브에이전트를 [도구](../tools.md)로 호출해 조율합니다. 메인 에이전트는 어떤 서브에이전트를 호출할지, 어떤 입력을 제공할지, 결과를 어떻게 결합할지 결정합니다. 기본적으로 서브에이전트는 무상태입니다. 과거 상호작용을 기억하지 않으며 모든 대화 메모리는 메인 에이전트가 유지합니다. 이는 [컨텍스트](../context-engineering.md) 격리를 제공합니다. 각 서브에이전트 호출은 깨끗한 컨텍스트 윈도에서 작업하므로 메인 대화의 컨텍스트가 비대해지는 것을 막습니다.

서브에이전트에 그 컨텍스트가 필요하면 메인 에이전트의 대화 이력을 전달할 수도 있습니다. [서브에이전트 입력](#subagent-inputs)을 참고하세요.

내장된 서브에이전트 지원은 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/subagents)를 참고하세요.

```mermaid
graph LR
    A[User] --> B[Main Agent]
    B --> C[Subagent A]
    B --> D[Subagent B]
    B --> E[Subagent C]
    C --> B
    D --> B
    E --> B
    B --> F[User response]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,F trigger
    class B,C,D,E process
```

## 주요 특성

* 중앙 집중식 제어: 모든 라우팅이 메인 에이전트를 거칩니다
* 사용자와 직접 상호작용하지 않음: 서브에이전트는 결과를 사용자가 아니라 메인 에이전트에 반환합니다(다만 서브에이전트 안에서 [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts#pause-using-interrupt)를 사용해 사용자와 상호작용할 수 있습니다)
* 도구를 통한 서브에이전트: 서브에이전트는 도구를 통해 호출됩니다
* 병렬 실행: 메인 에이전트는 한 턴에 여러 서브에이전트를 호출할 수 있습니다

!!! note

    **슈퍼바이저와 라우터**: 슈퍼바이저 에이전트(이 패턴)는 [라우터](router.md)와 다릅니다. 슈퍼바이저는 대화 컨텍스트를 유지하고 여러 턴에 걸쳐 어떤 서브에이전트를 호출할지 동적으로 결정하는 완전한 에이전트입니다. 라우터는 일반적으로 진행 중인 대화 상태를 유지하지 않고 에이전트로 배분하는 단일 분류 단계입니다.

## 사용 시점

서로 다른 도메인이 여러 개 있거나(예: 캘린더, 이메일, CRM, 데이터베이스), 서브에이전트가 사용자와 직접 대화할 필요가 없거나, 중앙 집중식 워크플로 제어를 원할 때 서브에이전트 패턴을 사용하세요. [도구](../tools.md)가 몇 개뿐인 더 간단한 경우에는 [단일 에이전트](../agents.md)를 사용하세요.

!!! tip

    **서브에이전트 안에서 사용자와 상호작용해야 하나요?** 서브에이전트는 보통 사용자와 직접 대화하지 않고 메인 에이전트에 결과를 반환하지만, 서브에이전트 안에서 [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts#pause-using-interrupt)를 사용해 실행을 일시 정지하고 사용자 입력을 받을 수 있습니다. 서브에이전트가 진행하기 전에 설명이나 승인이 필요할 때 유용합니다. 메인 에이전트가 계속 오케스트레이터 역할을 하지만, 서브에이전트가 작업 도중 사용자에게서 정보를 수집할 수 있습니다.

## 기본 구현

핵심 메커니즘은 서브에이전트를 메인 에이전트가 호출할 수 있는 도구로 감싸는 것입니다.

```python
from langchain.tools import tool
from langchain.agents import create_agent

# Create a subagent
subagent = create_agent(model="google_genai:gemini-4-hydrogen", tools=[...])

# Wrap it as a tool
@tool("research", description="Research a topic and return findings")
def call_research_agent(query: str):
    result = subagent.invoke({"messages": [{"role": "user", "content": query}]})
    return result["messages"][-1].content

# Main agent with subagent as a tool
main_agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=[call_research_agent])
```

- **[튜토리얼: 서브에이전트로 개인 비서 만들기](subagents-personal-assistant.md)**

    중앙의 메인 에이전트(슈퍼바이저)가 특화된 워커 에이전트를 조율하는 서브에이전트 패턴으로 개인 비서를 만드는 방법을 알아봅니다.

## 설계 결정

서브에이전트 패턴을 구현할 때는 몇 가지 핵심 설계 결정을 내리게 됩니다. 다음 표는 선택지를 요약한 것이며, 각각은 아래 절에서 자세히 다룹니다.

| 결정 | 선택지 |
|----------|---------|
| [**동기와 비동기**](#sync-vs-async) | 동기(블로킹)와 비동기(백그라운드) |
| [**도구 패턴**](#tool-patterns) | 에이전트별 도구와 단일 디스패치 도구 |
| [**서브에이전트 명세**](#subagent-specs) | 시스템 프롬프트, enum 제약, 도구 기반 발견(단일 디스패치 도구에만 해당) |
| [**서브에이전트 입력**](#subagent-inputs) | 쿼리만 전달하기와 전체 컨텍스트 전달하기 |
| [**서브에이전트 출력**](#subagent-outputs) | 서브에이전트 결과와 전체 대화 이력 |

## 동기와 비동기

서브에이전트 실행은 **동기**(블로킹)이거나 **비동기**(백그라운드)일 수 있습니다. 메인 에이전트가 계속하는 데 결과가 필요한지에 따라 선택하세요.

| 모드 | 메인 에이전트 동작 | 적합한 경우 | 장단점 |
|------|---------------------|----------|----------|
| **동기** | 서브에이전트가 완료되기를 기다림 | 메인 에이전트가 계속하려면 결과가 필요함 | 간단하지만 대화를 막음 |
| **비동기** | 서브에이전트가 백그라운드에서 실행되는 동안 계속함 | 독립적인 작업, 사용자가 기다리면 안 됨 | 응답성이 좋지만 더 복잡함 |

!!! tip

    Python의 `async`/`await`와 혼동하지 마세요. 여기서 "비동기"는 메인 에이전트가 백그라운드 작업(보통 별도의 프로세스나 서비스)을 시작하고 블로킹 없이 계속한다는 뜻입니다.

### 동기(기본값)

기본적으로 서브에이전트 호출은 **동기**입니다. 메인 에이전트는 계속하기 전에 각 서브에이전트가 완료되기를 기다립니다. 메인 에이전트의 다음 동작이 서브에이전트의 결과에 달려 있을 때 동기를 사용하세요.

```mermaid
sequenceDiagram
    participant User
    participant Main Agent
    participant Research Subagent

    User->>Main Agent: "What's the weather in Tokyo?"
    Main Agent->>Research Subagent: research("Tokyo weather")
    Note over Main Agent: Waiting for result...
    Research Subagent-->>Main Agent: "Currently 72°F, sunny"
    Main Agent-->>User: "It's 72°F and sunny in Tokyo"
```

**동기를 사용할 시점:**

- 메인 에이전트가 응답을 구성하는 데 서브에이전트의 결과가 필요할 때
- 작업에 순서 의존성이 있을 때(예: 데이터 가져오기 → 분석 → 응답)
- 서브에이전트의 실패가 메인 에이전트의 응답을 막아야 할 때

**장단점:**

- 구현이 간단합니다. 호출하고 기다리기만 하면 됩니다
- 모든 서브에이전트가 완료될 때까지 사용자가 응답을 볼 수 없습니다
- 오래 실행되는 작업이 대화를 멈추게 합니다

### 비동기

서브에이전트의 작업이 독립적이어서 메인 에이전트가 사용자와 계속 대화하는 데 결과가 필요하지 않을 때 **비동기 실행**을 사용하세요. 메인 에이전트는 백그라운드 작업을 시작하고 응답성을 유지합니다.

```mermaid
sequenceDiagram
    participant User
    participant Main Agent
    participant Job System
    participant Contract Reviewer

    User->>Main Agent: "Review this M&A contract"
    Main Agent->>Job System: run_agent("legal_reviewer", task)
    Job System->>Contract Reviewer: Start agent
    Job System-->>Main Agent: job_id: "job_123"
    Main Agent-->>User: "Started review (job_123)"

    Note over Contract Reviewer: Reviewing 150+ pages...

    User->>Main Agent: "What's the status?"
    Main Agent->>Job System: check_status(job_id)
    Job System-->>Main Agent: "running"
    Main Agent-->>User: "Still reviewing contract..."

    Note over Contract Reviewer: Review completes

    User->>Main Agent: "Is it done yet?"
    Main Agent->>Job System: check_status(job_id)
    Job System-->>Main Agent: "completed"
    Main Agent->>Job System: get_result(job_id)
    Job System-->>Main Agent: Contract analysis
    Main Agent-->>User: "Review complete: [findings]"
```

**비동기를 사용할 시점:**

- 서브에이전트 작업이 메인 대화 흐름과 독립적일 때
- 작업이 진행되는 동안 사용자가 계속 채팅할 수 있어야 할 때
- 여러 독립적인 작업을 병렬로 실행하고 싶을 때

**세 가지 도구 패턴:**

1. **작업 시작**: 백그라운드 작업을 시작하고 작업 ID를 반환합니다
2. **상태 확인**: 현재 상태(대기 중, 실행 중, 완료됨, 실패함)를 반환합니다
3. **결과 가져오기**: 완료된 결과를 가져옵니다

**작업 완료 처리하기:** 작업이 끝나면 애플리케이션이 사용자에게 알려야 합니다. 한 가지 방법은, 클릭하면 "job_123을 확인하고 결과를 요약해 줘" 같은 `HumanMessage`를 보내는 알림을 표시하는 것입니다.

## 도구 패턴

서브에이전트를 도구로 노출하는 두 가지 주요 방법이 있습니다.

| 패턴 | 적합한 경우 | 장단점 |
|---------|----------|-----------|
| [**에이전트별 도구**](#tool-per-agent) | 각 서브에이전트의 입력/출력에 대한 세밀한 제어 | 설정이 더 많지만 더 많이 사용자 지정할 수 있음 |
| [**단일 디스패치 도구**](#single-dispatch-tool) | 많은 에이전트, 분산된 팀, 설정보다 관례 | 조합이 더 간단하지만 에이전트별 사용자 지정은 적음 |

### 에이전트별 도구

```mermaid
graph LR
    A[User] --> B[Main Agent]
    B --> C[Subagent A]
    B --> D[Subagent B]
    B --> E[Subagent C]
    C --> B
    D --> B
    E --> B
    B --> F[User response]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,F trigger
    class B,C,D,E process
```

핵심 아이디어는 서브에이전트를 메인 에이전트가 호출할 수 있는 도구로 감싸는 것입니다.

```python hl_lines="5 7 8 9 13 14"
from langchain.tools import tool
from langchain.agents import create_agent

# Create a sub-agent
subagent = create_agent(model="...", tools=[...])

# Wrap it as a tool
@tool("subagent_name", description="subagent_description")
def call_subagent(query: str):
    result = subagent.invoke({"messages": [{"role": "user", "content": query}]})
    return result["messages"][-1].content

# Main agent with subagent as a tool
main_agent = create_agent(model="...", tools=[call_subagent])
```

메인 에이전트는 작업이 서브에이전트의 설명과 일치한다고 판단하면 서브에이전트 도구를 호출하고, 결과를 받아 오케스트레이션을 계속합니다. 세밀한 제어는 [컨텍스트 엔지니어링](#context-engineering)을 참고하세요.

### 단일 디스패치 도구

다른 접근법은 매개변수가 있는 단일 도구를 사용해 독립적인 작업을 위한 일회성 서브에이전트를 호출하는 것입니다. 각 서브에이전트를 별도의 도구로 감싸는 [에이전트별 도구](#tool-per-agent) 접근법과 달리, 단일 `task` 도구로 관례에 기반한 접근법을 사용합니다. 작업 설명은 서브에이전트에 사람 메시지로 전달되고, 서브에이전트의 최종 메시지는 도구 결과로 반환됩니다.

에이전트 개발을 여러 팀에 분산하고 싶거나, 복잡한 작업을 별도의 컨텍스트 윈도로 격리해야 하거나, 조율자를 수정하지 않고 새 에이전트를 추가할 수 있는 확장 가능한 방법이 필요하거나, 사용자 지정보다 관례를 선호할 때 이 접근법을 사용하세요. 이 접근법은 컨텍스트 엔지니어링의 유연성을 포기하는 대신 에이전트 조합의 단순함과 강력한 컨텍스트 격리를 얻습니다.

```mermaid
graph LR
    A[User] --> B[Main Agent]
    B --> C{task<br/>agent_name, description}
    C -->|research| D[Research Agent]
    C -->|writer| E[Writer Agent]
    C -->|reviewer| F[Reviewer Agent]
    D --> C
    E --> C
    F --> C
    C --> B
    B --> G[User response]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F

    class A,G trigger
    class B,D,E,F process
    class C decision
```

**주요 특성:**

* 단일 작업 도구: 등록된 모든 서브에이전트를 이름으로 호출할 수 있는, 매개변수가 있는 도구 하나
* 관례 기반 호출: 이름으로 에이전트를 선택하고, 작업을 사람 메시지로 전달하고, 최종 메시지를 도구 결과로 반환합니다
* 팀 분산: 여러 팀이 에이전트를 독립적으로 개발하고 배포할 수 있습니다
* 에이전트 발견: 시스템 프롬프트(사용할 수 있는 에이전트 나열)나 [점진적 공개](skills-sql-assistant.md)(도구를 통해 필요할 때 에이전트 정보 불러오기)로 서브에이전트를 발견할 수 있습니다

!!! tip

    이 접근법의 흥미로운 점은 서브에이전트가 메인 에이전트와 정확히 같은 역량을 가질 수 있다는 것입니다. 이런 경우 서브에이전트를 호출하는 주된 이유는 **사실상 컨텍스트 격리**입니다. 복잡한 여러 단계의 작업을 메인 에이전트의 대화 이력을 비대하게 만들지 않고 격리된 컨텍스트 윈도에서 실행할 수 있습니다. 서브에이전트는 자율적으로 작업을 완료하고 간결한 요약만 반환하므로, 메인 스레드를 초점이 분명하고 효율적으로 유지합니다.

??? note "작업 디스패처가 있는 에이전트 레지스트리"

    ```python
    from langchain.tools import tool
    from langchain.agents import create_agent

    # Sub-agents developed by different teams
    research_agent = create_agent(
        model="gpt-6.1-sol",
        system_prompt="You are a research specialist..."
    )

    writer_agent = create_agent(
        model="gpt-6.1-sol",
        system_prompt="You are a writing specialist..."
    )

    # Registry of available sub-agents
    SUBAGENTS = {
        "research": research_agent,
        "writer": writer_agent,
    }

    @tool
    def task(
        agent_name: str,
        description: str
    ) -> str:
        """Launch an ephemeral subagent for a task.

        Available agents:
        - research: Research and fact-finding
        - writer: Content creation and editing
        """
        agent = SUBAGENTS[agent_name]
        result = agent.invoke({
            "messages": [
                {"role": "user", "content": description}
            ]
        })
        return result["messages"][-1].content

    # Main coordinator agent
    main_agent = create_agent(
        model="gpt-6.1-sol",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available: research (fact-finding), "
            "writer (content creation). "
            "Use the task tool to delegate work."
        ),
    )
    ```

## 컨텍스트 엔지니어링

메인 에이전트와 서브에이전트 사이에서 컨텍스트가 흐르는 방식을 제어합니다.

| 범주 | 목적 | 영향 |
|----------|---------|---------|
| [**서브에이전트 명세**](#subagent-specs) | 서브에이전트가 호출되어야 할 때 호출되게 함 | 메인 에이전트의 라우팅 결정 |
| [**서브에이전트 입력**](#subagent-inputs) | 서브에이전트가 최적화된 컨텍스트로 잘 실행되게 함 | 서브에이전트 성능 |
| [**서브에이전트 출력**](#subagent-outputs) | 슈퍼바이저가 서브에이전트 결과를 바탕으로 행동할 수 있게 함 | 메인 에이전트 성능 |

에이전트의 [컨텍스트 엔지니어링](../context-engineering.md)에 대한 포괄적인 안내서도 참고하세요.

### 서브에이전트 명세

서브에이전트와 연결된 **이름**과 **설명**은 메인 에이전트가 어떤 서브에이전트를 호출할지 아는 주된 방법입니다. 이들은 프롬프팅 수단이므로 신중하게 고르세요.

* **이름**: 메인 에이전트가 서브에이전트를 가리키는 방법. 명확하고 동작 중심으로 지으세요(예: `research_agent`, `code_reviewer`).
* **설명**: 서브에이전트의 역량에 대해 메인 에이전트가 아는 것. 어떤 작업을 처리하고 언제 사용해야 하는지 구체적으로 작성하세요.

[단일 디스패치 도구](#single-dispatch-tool) 설계에서는 메인 에이전트가 호출할 수 있는 서브에이전트에 대한 정보도 추가로 제공해야 합니다.
에이전트의 수와 레지스트리가 정적인지 동적인지에 따라 여러 방법으로 이 정보를 제공할 수 있습니다.

| 방법 | 적합한 경우 | 장단점 |
|--------|----------|----------|
| **시스템 프롬프트에 나열** | 작고 정적인 에이전트 목록(에이전트 10개 미만) | 간단하지만 에이전트가 바뀌면 프롬프트를 업데이트해야 함 |
| **enum 제약** | 작고 정적인 에이전트 목록(에이전트 10개 미만) | 타입 안전하고 명시적이지만 에이전트가 바뀌면 코드를 변경해야 함 |
| **도구 기반 발견** | 크거나 동적인 에이전트 레지스트리 | 유연하고 확장 가능하지만 복잡도가 높아짐 |

#### 시스템 프롬프트에 나열

사용할 수 있는 에이전트를 메인 에이전트의 시스템 프롬프트에 직접 나열합니다. 메인 에이전트는 에이전트 목록과 설명을 지시의 일부로 봅니다.

**사용 시점:**

- 에이전트 집합이 작고 고정되어 있을 때(10개 미만)
- 에이전트 레지스트리가 거의 바뀌지 않을 때
- 가장 간단한 구현을 원할 때

**예제:**

=== "Google"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent

    main_agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    main_agent = create_agent(
        model=gateway_model,
        tools=[task],
        system_prompt=(
            "You coordinate specialized sub-agents. "
            "Available agents:\n"
            "- research: Research and fact-finding\n"
            "- writer: Content creation and editing\n"
            "- reviewer: Code and document review\n"
            "Use the task tool to delegate work."
        ),
    )
    ```

#### 디스패치 도구의 enum 제약

디스패치 도구의 `agent_name` 매개변수에 enum 제약을 추가합니다. 타입 안전성을 제공하고 사용할 수 있는 에이전트를 도구 스키마에 명시합니다.

**사용 시점:**

- 에이전트 집합이 작고 고정되어 있을 때(10개 미만)
- 타입 안전성과 명시적인 에이전트 이름을 원할 때
- 프롬프트 기반 안내보다 스키마 기반 검증을 선호할 때

**예제:**

```python
from enum import Enum

from langchain.tools import tool

class AgentName(str, Enum):
    RESEARCH = "research"
    WRITER = "writer"
    REVIEWER = "reviewer"

@tool
def task(
    agent_name: AgentName,  # Enum constraint
    description: str,
) -> str:
    """Launch an ephemeral subagent for a task."""
    return f'Delegated "{description}" to {agent_name}'
```

#### 도구 기반 발견

메인 에이전트가 필요할 때 호출해 사용할 수 있는 에이전트를 발견하는 별도의 도구(예: `list_agents`나 `search_agents`)를 제공합니다. 점진적 공개를 가능하게 하고 동적 레지스트리를 지원합니다.

**사용 시점:**

- 에이전트가 많거나(10개 초과) 레지스트리가 커지고 있을 때
- 에이전트 레지스트리가 자주 바뀌거나 동적일 때
- 프롬프트 크기와 토큰 사용량을 줄이고 싶을 때
- 여러 팀이 서로 다른 에이전트를 독립적으로 관리할 때

**예제:**

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain.tools import tool

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def list_agents(query: str = "") -> str:
        """List available subagents, optionally filtered by query."""
        agents = search_agent_registry(query)
        return format_agent_list(agents)

    @tool
    def task(agent_name: str, description: str) -> str:
        """Launch an ephemeral subagent for a task."""
        return f'Delegated "{description}" to {agent_name}'

    main_agent = create_agent(
        model=gateway_model,
        tools=[task, list_agents],
        system_prompt="Use list_agents to discover available subagents, then use task to invoke them.",
    )
    ```

### 서브에이전트 입력

서브에이전트가 작업을 실행하기 위해 받는 컨텍스트를 사용자 지정합니다. 에이전트의 상태에서 가져와 전체 메시지 이력, 이전 결과, 작업 메타데이터처럼 정적 프롬프트에 담기 어려운 입력을 추가하세요.

```python title="Subagent inputs example"
from langchain.agents import AgentState
from langchain.tools import tool, ToolRuntime

class CustomState(AgentState):
    example_state_key: str

@tool(
    "subagent1_name",
    description="subagent1_description"
)
def call_subagent1(query: str, runtime: ToolRuntime[None, CustomState]):
    # Apply any logic needed to transform the messages into a suitable input
    subagent_input = some_logic(query, runtime.state["messages"])
    result = subagent1.invoke({
        "messages": subagent_input,
        # You could also pass other state keys here as needed.
        # Make sure to define these in both the main and subagent's
        # state schemas.
        "example_state_key": runtime.state["example_state_key"]
    })
    return result["messages"][-1].content
```

`some_logic`은 서브에이전트가 받는 컨텍스트의 양을 제어합니다. 작업 설명(`query`)만 전달하면 서브에이전트가 격리된 상태를 유지합니다. 대신 부모의 메시지 이력(`runtime.state["messages"]`)을 전달하면 서브에이전트가 이전 작업을 가지고 시작하므로, PR 리뷰를 재개하거나 버그 수정을 이어받는 것처럼 부모가 이미 시작한 일을 계속해야 할 때 도움이 됩니다.

[Deep Agents](https://docs.langchain.com/oss/python/deepagents/subagents#forked-subagents)는 이 패턴을 `mode: "isolated"`(기본값)와 `mode: "fork"`라고 부르며 포크를 대신 구현해 줍니다. 포크된 서브에이전트는 부모의 전체 메시지 이력(도구 호출 포함)과 시스템 프롬프트를 받습니다.

| 모드 | 서브에이전트가 받는 것 | 적합한 경우 | 장단점 |
|------|-------------------|----------|----------|
| **격리**(기본값) | 작업 설명만 | 이전 컨텍스트가 거의 필요 없는 집중 작업 | 컨텍스트가 격리되지만 부모가 이미 한 일을 모두 다시 도출함 |
| **포크** | 부모의 대화 이력(Deep Agents에서는 시스템 프롬프트도) | 부모가 이미 시작한 작업 계속하기 | 이전 컨텍스트를 가지고 시작하지만 프롬프트가 커지고 격리가 약해짐 |

### 서브에이전트 출력

메인 에이전트가 좋은 결정을 내릴 수 있도록 돌려받는 내용을 사용자 지정합니다. 두 가지 전략이 있습니다.

1. **서브에이전트에 프롬프트로 지시하기**: 무엇을 반환해야 하는지 정확히 지정하세요. 흔한 실패 유형은 서브에이전트가 도구 호출이나 추론을 수행하고도 최종 메시지에 결과를 포함하지 않는 것입니다. 슈퍼바이저는 최종 출력만 본다는 점을 상기시키세요.
2. **코드에서 형식 지정하기**: 응답을 반환하기 전에 조정하거나 보강하세요. 예를 들어 [`Command`](https://docs.langchain.com/oss/python/langgraph/graph-api#command)를 사용해 최종 텍스트와 함께 특정 상태 키를 돌려줄 수 있습니다.

```python title="Subagent outputs example"
from typing import Annotated
from langchain.agents import AgentState
from langchain.tools import InjectedToolCallId
from langgraph.types import Command

@tool(
    "subagent1_name",
    description="subagent1_description"
)
def call_subagent1(
    query: str,
    tool_call_id: Annotated[str, InjectedToolCallId],
) -> Command:
    result = subagent1.invoke({
        "messages": [{"role": "user", "content": query}]
    })
    return Command(update={
        # Pass back additional state from the subagent
        "example_state_key": result["example_state_key"],
        "messages": [
            ToolMessage(
                content=result["messages"][-1].content,
                tool_call_id=tool_call_id
            )
        ]
    })
```

## 체크포인팅과 상태 검사

기본적으로 서브에이전트는 **상속된 체크포인터** 모드를 사용합니다. 각 호출은 새로운 상태로 시작하고, [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts#pause-using-interrupt)를 지원하고, 병렬로 안전하게 실행됩니다. 서브에이전트가 호출에 걸쳐 자체적으로 영속적인 대화 이력을 유지해야 하면 `checkpointer=True`로 컴파일하세요(연속 모드). 모드의 전체 비교는 [서브그래프 지속성](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#subgraph-persistence)을 참고하세요.

서브에이전트는 도구 함수 안에서 호출되므로 LangGraph가 [정적으로 발견](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#view-subgraph-state)할 수 없습니다. 따라서 [`subgraphs`를 사용한 `get_state`](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#view-subgraph-state)는 서브에이전트 상태를 반환하지 않습니다. 중첩된 그래프 상태를 읽어야 하면(예: [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts#pause-using-interrupt) 중) 대신 사용자 지정 그래프의 [노드 함수](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#call-a-subgraph-inside-a-node)에서 서브에이전트를 호출하세요. 각 모드가 상태 가시성에 미치는 영향은 [서브그래프 지속성](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#subgraph-persistence)을 참고하세요.

- **[langgraph-supervisor에서 마이그레이션하기](https://docs.langchain.com/oss/python/migrate/langgraph-supervisor)**

    langgraph-supervisor 패키지는 더 이상 활발히 유지 관리되지 않습니다. 외부 API 콜백을 사용하는 인터럽트 및 재개 흐름을 포함해 create_supervisor에서 서브에이전트 패턴으로 마이그레이션하는 방법을 알아봅니다.
