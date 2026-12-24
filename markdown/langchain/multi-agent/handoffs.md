<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 핸드오프

**핸드오프** 아키텍처에서는 상태에 따라 동작이 동적으로 바뀝니다. 핵심 메커니즘은 다음과 같습니다. [도구](../tools.md)가 턴에 걸쳐 유지되는 상태 변수(예: `current_step`이나 `active_agent`)를 업데이트하고, 시스템이 이 변수를 읽어 동작을 조정합니다. 다른 설정(시스템 프롬프트, 도구)을 적용하거나 다른 [에이전트](../agents.md)로 라우팅하는 방식입니다. 이 패턴은 서로 다른 에이전트 사이의 핸드오프와 단일 에이전트 안의 동적 설정 변경을 모두 지원합니다.

!!! tip

    **핸드오프**라는 용어는 도구 호출(예: `transfer_to_sales_agent`)을 사용해 에이전트나 상태 사이에 제어권을 넘기는 것을 가리키는 말로 [OpenAI](https://openai.github.io/openai-agents-python/handoffs/)가 만들었습니다.

```mermaid
sequenceDiagram
    participant User
    participant Agent
    participant Workflow State

    User->>Agent: "My phone is broken"
    Note over Agent,Workflow State: Step: Get warranty status<br/>Tools: record_warranty_status
    Agent-->>User: "Is your device under warranty?"

    User->>Agent: "Yes, it's still under warranty"
    Agent->>Workflow State: record_warranty_status("in_warranty")
    Note over Agent,Workflow State: Step: Classify issue<br/>Tools: record_issue_type
    Agent-->>User: "Can you describe the issue?"

    User->>Agent: "The screen is cracked"
    Agent->>Workflow State: record_issue_type("hardware")
    Note over Agent,Workflow State: Step: Provide resolution<br/>Tools: provide_solution, escalate_to_human
    Agent-->>User: "Here's the warranty repair process..."
```

## 주요 특성

* 상태 중심 동작: 상태 변수(예: `current_step`이나 `active_agent`)에 따라 동작이 바뀝니다
* 도구 기반 전환: 도구가 상태 변수를 업데이트해 상태 사이를 이동합니다
* 사용자와 직접 상호작용: 각 상태의 설정이 사용자 메시지를 직접 처리합니다
* 영속적인 상태: 상태가 대화 턴에 걸쳐 유지됩니다

## 사용 시점

순차적 제약을 강제해야 하거나(선행 조건이 충족된 뒤에만 역량을 열기), 에이전트가 여러 상태에 걸쳐 사용자와 직접 대화해야 하거나, 여러 단계의 대화 흐름을 만들 때 핸드오프 패턴을 사용하세요. 이 패턴은 환불을 처리하기 전에 보증 ID를 수집하는 것처럼 특정 순서로 정보를 수집해야 하는 고객 지원 시나리오에서 특히 유용합니다.

## 기본 구현

핵심 메커니즘은 상태를 업데이트하는 [`Command`](https://docs.langchain.com/oss/python/langgraph/graph-api#command)를 반환해 새 단계나 에이전트로의 전환을 일으키는 [도구](../tools.md)입니다.

```python hl_lines="11 13"
from langchain.tools import tool
from langchain.messages import ToolMessage
from langgraph.types import Command

@tool
def transfer_to_specialist(runtime) -> Command:
    """Transfer to the specialist agent."""
    return Command(
        update={
            "messages": [
                ToolMessage(
                    content="Transferred to specialist",
                    tool_call_id=runtime.tool_call_id
                )
            ],
            "current_step": "specialist"  # Triggers behavior change
        }
    )
```

!!! note

    **왜 `ToolMessage`를 포함하나요?** LLM은 도구를 호출하면 응답을 기대합니다. `tool_call_id`가 일치하는 `ToolMessage`는 이 요청-응답 주기를 완성합니다. 이것이 없으면 대화 이력의 형식이 잘못됩니다. 핸드오프 도구가 메시지를 업데이트할 때는 항상 필요합니다.

전체 구현은 아래 튜토리얼을 참고하세요.

- **[튜토리얼: 핸드오프로 고객 지원 만들기](handoffs-customer-support.md)**

    단일 에이전트가 서로 다른 설정 사이를 전환하는 핸드오프 패턴으로 고객 지원 에이전트를 만드는 방법을 알아봅니다.

## 구현 접근법

핸드오프를 구현하는 방법은 두 가지입니다. **[미들웨어를 사용하는 단일 에이전트](#single-agent-with-middleware)**(동적 설정을 갖춘 에이전트 하나) 또는 **[여러 에이전트 서브그래프](#multiple-agent-subgraphs)**(그래프 노드인 서로 다른 에이전트들)입니다.

### 미들웨어를 사용하는 단일 에이전트

단일 에이전트가 상태에 따라 동작을 바꿉니다. 미들웨어가 각 모델 호출을 가로채 시스템 프롬프트와 사용할 수 있는 도구를 동적으로 조정합니다. 도구는 상태 변수를 업데이트해 전환을 일으킵니다.

```python
from langchain.tools import ToolRuntime, tool
from langchain.messages import ToolMessage
from langgraph.types import Command

@tool
def record_warranty_status(
    status: str,
    runtime: ToolRuntime[None, SupportState]
) -> Command:
    """Record warranty status and transition to next step."""
    return Command(
        update={
            "messages": [
                ToolMessage(
                    content=f"Warranty status recorded: {status}",
                    tool_call_id=runtime.tool_call_id
                )
            ],
            "warranty_status": status,
            "current_step": "specialist"  # Update state to trigger transition
        }
    )
```

??? note "전체 예제: 미들웨어를 사용하는 고객 지원"

    ```python hl_lines="10 12 20 22 23 31 35 41 56 57 58 67 68"
    from langchain.agents import AgentState, create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from langchain.tools import tool, ToolRuntime
    from langchain.messages import ToolMessage
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.types import Command
    from typing import Callable

    # 1. Define state with current_step tracker
    class SupportState(AgentState):
        """Track which step is currently active."""
        current_step: str = "triage"
        warranty_status: str | None = None

    # 2. Tools update current_step via Command
    @tool
    def record_warranty_status(
        status: str,
        runtime: ToolRuntime[None, SupportState]
    ) -> Command:
        """Record warranty status and transition to next step."""
        return Command(update={
            "messages": [
                ToolMessage(
                    content=f"Warranty status recorded: {status}",
                    tool_call_id=runtime.tool_call_id
                )
            ],
            "warranty_status": status,
            # Transition to next step
            "current_step": "specialist"
        })

    # 3. Middleware applies dynamic configuration based on current_step
    @wrap_model_call
    def apply_step_config(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Configure agent behavior based on current_step."""
        step = request.state.get("current_step", "triage")

        # Map steps to their configurations
        configs = {
            "triage": {
                "prompt": "Collect warranty information...",
                "tools": [record_warranty_status]
            },
            "specialist": {
                "prompt": "Provide solutions based on warranty: {warranty_status}",
                "tools": [provide_solution, escalate]
            }
        }

        config = configs[step]
        request = request.override(
            system_prompt=config["prompt"].format(**request.state),
            tools=config["tools"]
        )
        return handler(request)

    # 4. Create agent with middleware
    agent = create_agent(
        model,
        tools=[record_warranty_status, provide_solution, escalate],
        state_schema=SupportState,
        middleware=[apply_step_config],
        checkpointer=InMemorySaver()  # Persist state across turns
    )
    ```

### 여러 에이전트 서브그래프

서로 다른 여러 에이전트가 그래프에서 별도의 노드로 존재합니다. 핸드오프 도구는 `Command.PARENT`로 다음에 실행할 노드를 지정해 에이전트 노드 사이를 이동합니다.

!!! warning

    서브그래프 핸드오프에는 신중한 **[컨텍스트 엔지니어링](../context-engineering.md)**이 필요합니다. (메시지 이력이 자연스럽게 이어지는) 단일 에이전트 미들웨어와 달리, 에이전트 사이에 어떤 메시지를 전달할지 명시적으로 결정해야 합니다. 이를 잘못하면 에이전트가 형식이 잘못된 대화 이력이나 비대해진 컨텍스트를 받게 됩니다. 아래의 [컨텍스트 엔지니어링](#context-engineering)을 참고하세요.

```python hl_lines="10 11 12 13 14 15 16 21"
from langchain.messages import AIMessage, ToolMessage
from langchain.tools import tool, ToolRuntime
from langgraph.types import Command

@tool
def transfer_to_sales(
    runtime: ToolRuntime,
) -> Command:
    """Transfer to the sales agent."""
    last_ai_message = next(
        msg for msg in reversed(runtime.state["messages"]) if isinstance(msg, AIMessage)
    )
    transfer_message = ToolMessage(
        content="Transferred to sales agent",
        tool_call_id=runtime.tool_call_id,
    )
    return Command(
        goto="sales_agent",
        update={
            "active_agent": "sales_agent",
            "messages": [last_ai_message, transfer_message],
        },
        graph=Command.PARENT
    )
```

??? note "전체 예제: 핸드오프를 사용하는 영업과 지원"

    이 예제는 영업 에이전트와 지원 에이전트가 분리된 다중 에이전트 시스템을 보여 줍니다. 각 에이전트는 별도의 그래프 노드이며, 핸드오프 도구를 사용해 에이전트가 서로 대화를 넘길 수 있습니다.

    ```python hl_lines="22 23 24 25 26 27 28 33 44 45 46 47 48 49 50 55 98 99"
    from typing import Literal

    from langchain.agents import AgentState, create_agent
    from langchain.messages import AIMessage, ToolMessage
    from langchain.tools import tool, ToolRuntime
    from langgraph.graph import StateGraph, START, END
    from langgraph.types import Command
    from typing_extensions import NotRequired

    # 1. Define state with active_agent tracker
    class MultiAgentState(AgentState):
        active_agent: NotRequired[str]

    # 2. Create handoff tools
    @tool
    def transfer_to_sales(
        runtime: ToolRuntime,
    ) -> Command:
        """Transfer to the sales agent."""
        last_ai_message = next(
            msg for msg in reversed(runtime.state["messages"]) if isinstance(msg, AIMessage)
        )
        transfer_message = ToolMessage(
            content="Transferred to sales agent from support agent",
            tool_call_id=runtime.tool_call_id,
        )
        return Command(
            goto="sales_agent",
            update={
                "active_agent": "sales_agent",
                "messages": [last_ai_message, transfer_message],
            },
            graph=Command.PARENT,
        )

    @tool
    def transfer_to_support(
        runtime: ToolRuntime,
    ) -> Command:
        """Transfer to the support agent."""
        last_ai_message = next(
            msg for msg in reversed(runtime.state["messages"]) if isinstance(msg, AIMessage)
        )
        transfer_message = ToolMessage(
            content="Transferred to support agent from sales agent",
            tool_call_id=runtime.tool_call_id,
        )
        return Command(
            goto="support_agent",
            update={
                "active_agent": "support_agent",
                "messages": [last_ai_message, transfer_message],
            },
            graph=Command.PARENT,
        )

    # 3. Create agents with handoff tools
    sales_agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[transfer_to_support],
        system_prompt="You are a sales agent. Help with sales inquiries. If asked about technical issues or support, transfer to the support agent.",
    )

    support_agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[transfer_to_sales],
        system_prompt="You are a support agent. Help with technical issues. If asked about pricing or purchasing, transfer to the sales agent.",
    )

    # 4. Create agent nodes that invoke the agents
    def call_sales_agent(state: MultiAgentState):
        """Node that calls the sales agent."""
        response = sales_agent.invoke(state)
        return response

    def call_support_agent(state: MultiAgentState):
        """Node that calls the support agent."""
        response = support_agent.invoke(state)
        return response

    # 5. Create router that checks if we should end or continue
    def route_after_agent(
        state: MultiAgentState,
    ) -> Literal["sales_agent", "support_agent", "__end__"]:
        """Route based on active_agent, or END if the agent finished without handoff."""
        messages = state.get("messages", [])

        # Check the last message - if it's an AIMessage without tool calls, we're done
        if messages:
            last_msg = messages[-1]
            if isinstance(last_msg, AIMessage) and not last_msg.tool_calls:
                return "__end__"

        # Otherwise route to the active agent
        active = state.get("active_agent", "sales_agent")
        return active if active else "sales_agent"

    def route_initial(
        state: MultiAgentState,
    ) -> Literal["sales_agent", "support_agent"]:
        """Route to the active agent based on state, default to sales agent."""
        return state.get("active_agent") or "sales_agent"

    # 6. Build the graph
    builder = StateGraph(MultiAgentState)
    builder.add_node("sales_agent", call_sales_agent)
    builder.add_node("support_agent", call_support_agent)

    # Start with conditional routing based on initial active_agent
    builder.add_conditional_edges(START, route_initial, ["sales_agent", "support_agent"])

    # After each agent, check if we should end or route to another agent
    builder.add_conditional_edges(
        "sales_agent", route_after_agent, ["sales_agent", "support_agent", END]
    )
    builder.add_conditional_edges(
        "support_agent", route_after_agent, ["sales_agent", "support_agent", END]
    )

    graph = builder.compile()
    result = graph.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Hi, I'm having trouble with my account login. Can you help?",
                }
            ]
        }
    )

    for msg in result["messages"]:
        msg.pretty_print()
    ```

!!! tip

    대부분의 핸드오프 사용 사례에는 더 간단한 **미들웨어를 사용하는 단일 에이전트**를 사용하세요. 맞춤형 에이전트 구현(예: 그 자체가 리플렉션이나 검색 단계가 있는 복잡한 그래프인 노드)이 필요할 때만 **여러 에이전트 서브그래프**를 사용하세요.

#### 컨텍스트 엔지니어링

서브그래프 핸드오프에서는 에이전트 사이에 흐르는 메시지를 정확히 제어합니다. 이러한 정밀함은 유효한 대화 이력을 유지하고, 이후의 에이전트를 혼란스럽게 할 수 있는 컨텍스트 비대화를 피하는 데 필수입니다. 이 주제에 대한 자세한 내용은 [컨텍스트 엔지니어링](../context-engineering.md)을 참고하세요.

**핸드오프 중 컨텍스트 처리하기**

에이전트 사이에서 핸드오프할 때는 대화 이력이 유효하게 유지되도록 해야 합니다. LLM은 도구 호출이 응답과 짝을 이루기를 기대하므로, `Command.PARENT`를 사용해 다른 에이전트로 넘길 때는 다음을 모두 포함해야 합니다.

1. **도구 호출이 담긴 `AIMessage`**(핸드오프를 일으킨 메시지)
2. **핸드오프를 확인하는 `ToolMessage`**(그 도구 호출에 대한 인위적인 응답)

이 짝이 없으면 받는 에이전트가 불완전한 대화를 보게 되어 오류나 예상하지 못한 동작이 발생할 수 있습니다.

아래 예제는 핸드오프 도구만 호출되었다고 가정합니다(병렬 도구 호출 없음).

```python
@tool
def transfer_to_sales(runtime: ToolRuntime) -> Command:
    # Get the AI message that triggered this handoff
    last_ai_message = runtime.state["messages"][-1]

    # Create an artificial tool response to complete the pair
    transfer_message = ToolMessage(
        content="Transferred to sales agent",
        tool_call_id=runtime.tool_call_id,
    )

    return Command(
        goto="sales_agent",
        update={
            "active_agent": "sales_agent",
            # Merge only the handoff pair into parent messages; skip intermediate subagent messages
            "messages": [last_ai_message, transfer_message],
        },
        graph=Command.PARENT,
    )
```

!!! note

    **핸드오프는 공유 이력을 업데이트합니다.** 부모 그래프의 [메시지 리듀서](https://docs.langchain.com/oss/python/langgraph/graph-api#working-with-messages-in-graph-state)는 `AIMessage`와 `ToolMessage`를 기존 `messages` 리스트에 병합합니다. 리스트를 대체하지 않습니다. 핸드오프는 현재 서브에이전트 실행의 중간 메시지를 건너뛸 뿐, 부모 그래프에 이미 저장된 메시지를 건너뛰지는 않습니다. 영업과 지원 예제에서 두 에이전트 노드는 모두 부모 상태를 에이전트에 전달하므로, 지원 에이전트는 이전 영업 턴과 사용자의 메시지를 여전히 봅니다.

    공유 대화 기록을 바꾸지 않고 받는 에이전트에 더 적은 컨텍스트를 제공하려면, 에이전트를 호출하기 전에 `messages`를 필터링하거나 [미들웨어로 모델 입력을 필터링](../context-engineering.md#messages)하세요. 유지하는 모든 도구 호출에는 일치하는 응답도 유지하세요. 받는 에이전트에 핸드오프의 세부 정보가 필요하면, 전체 이력을 복사하지 말고 `ToolMessage`에 서브에이전트의 작업을 요약하세요. 공유 대화 기록 자체를 바꾸려면 [그래프 상태에서 메시지를 삭제](../short-term-memory.md#delete-messages)하세요.

**사용자에게 제어권 돌려주기**

사용자에게 제어권을 돌려줄 때(에이전트의 턴을 끝낼 때)는 최종 메시지가 `AIMessage`가 되게 하세요. 그래야 유효한 대화 이력이 유지되고 에이전트가 작업을 마쳤다는 것이 사용자 인터페이스에 전달됩니다.

## 구현 고려 사항

다중 에이전트 시스템을 설계할 때 다음을 고려하세요.

* **컨텍스트 필터링 전략**: 각 에이전트가 전체 대화 이력, 필터링된 일부, 요약 중 무엇을 받을 것인가? 역할에 따라 에이전트마다 필요한 컨텍스트가 다를 수 있습니다.
* **도구의 의미**: 핸드오프 도구가 라우팅 상태만 업데이트하는지, 부수 효과도 수행하는지 명확히 하세요. 예를 들어 `transfer_to_sales()`가 지원 티켓도 만들어야 하는지, 아니면 별도의 동작이어야 하는지 결정합니다.
* **토큰 효율성**: 컨텍스트의 완전성과 토큰 비용 사이에서 균형을 맞추세요. 대화가 길어질수록 요약과 선택적인 컨텍스트 전달이 더 중요해집니다.
