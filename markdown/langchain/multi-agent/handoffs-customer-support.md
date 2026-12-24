<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs-customer-support | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 핸드오프로 고객 지원 만들기

[상태 머신 패턴](handoffs.md)은 작업의 여러 상태를 거치면서 에이전트의 동작이 바뀌는 워크플로를 설명합니다. 이 튜토리얼에서는 도구 호출을 사용해 단일 에이전트의 설정을 동적으로 변경함으로써, 즉 현재 상태에 따라 사용할 수 있는 도구와 지시를 업데이트함으로써 상태 머신을 구현하는 방법을 보여 줍니다. 상태는 에이전트의 과거 동작(도구 호출), 외부 상태(API 호출 결과 등), 최초의 사용자 입력(예: 분류기를 실행해 사용자 의도 판단) 등 여러 소스에서 결정할 수 있습니다.

이 튜토리얼에서는 다음을 수행하는 고객 지원 에이전트를 만듭니다.

- 진행하기 전에 보증 정보를 수집합니다.
- 문제를 하드웨어 또는 소프트웨어로 분류합니다.
- 해결책을 제공하거나 상담원에게 에스컬레이션합니다.
- 여러 턴에 걸쳐 대화 상태를 유지합니다.

서브에이전트를 도구로 호출하는 [서브에이전트 패턴](subagents-personal-assistant.md)과 달리, **상태 머신 패턴**은 워크플로 진행 상황에 따라 설정이 바뀌는 단일 에이전트를 사용합니다. 각 "단계"는 같은 기반 에이전트의 서로 다른 설정(시스템 프롬프트 + 도구)일 뿐이며 상태에 따라 동적으로 선택됩니다.

만들 워크플로는 다음과 같습니다.

```mermaid
%%{init: {'theme':'base', 'themeVariables': {'primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD','lineColor':'#40668D','secondaryColor':'#F6FFDB','tertiaryColor':'#FDF3FF'}}}%%
flowchart TD
    %% Start
    Start([💬 Customer reports<br>an issue]) --> Warranty{Is the device<br>under warranty?}

    %% Warranty check
    Warranty -->|✅ Yes| IssueType{What type<br>of issue?}
    Warranty -->|❌ No| OutOfWarranty{What type<br>of issue?}

    %% In-Warranty branch
    IssueType -->|🔩 Hardware| Repair[Provide warranty<br>repair instructions]
    IssueType -->|💻 Software| Troubleshoot[Provide troubleshooting<br>steps]

    %% Out-of-Warranty branch
    OutOfWarranty -->|🔩 Hardware| Escalate[Escalate to human<br>for paid repair options]
    OutOfWarranty -->|💻 Software| Troubleshoot

    %% Troubleshooting follow-up
    Troubleshoot --> Close([✅ Issue Resolved])
    Repair --> Close
    Escalate --> Close

    %% === Styling ===
    classDef startEnd fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef decisionNode fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef actionNode fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef escalateNode fill:#F8E8E6,stroke:#B27D75,stroke-width:2px,color:#634643

    class Start,Close startEnd
    class Warranty,IssueType,OutOfWarranty decisionNode
    class Repair,Troubleshoot actionNode
    class Escalate escalateNode
```

## 준비

### 설치

이 튜토리얼에는 `langchain` 패키지가 필요합니다.

=== "pip"

    ```bash
    pip install langchain
    ```

=== "uv"

    ```bash
    uv add langchain
    ```

=== "conda"

    ```bash
    conda install langchain -c conda-forge
    ```

자세한 내용은 [설치 안내서](../install.md)를 참고하세요.

### LangSmith

에이전트 안에서 일어나는 일을 살펴보려면 [LangSmith](https://smith.langchain.com)를 설정하세요. 그런 다음 다음 환경 변수를 설정합니다.

=== "Shell"

    ```bash
    export LANGSMITH_TRACING="true"
    export LANGSMITH_API_KEY="..."
    ```

=== "Python"

    ```python
    import getpass
    import os

    os.environ["LANGSMITH_TRACING"] = "true"
    os.environ["LANGSMITH_API_KEY"] = getpass.getpass()
    ```

### LLM 선택하기

LangChain의 통합 모음에서 채팅 모델을 선택합니다.

=== "OpenAI"

    👉 [OpenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = init_chat_model("gpt-6.1-sol")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = ChatOpenAI(model="gpt-6.1-sol")
        ```

=== "Anthropic"

    👉 [Anthropic 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/anthropic)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[anthropic]"
        ```

    === "uv"

        ```bash
        uv add "langchain[anthropic]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = init_chat_model("claude-sonnet-4-6")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_anthropic import ChatAnthropic

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = ChatAnthropic(model="claude-sonnet-4-6")
        ```

=== "Azure"

    👉 [Azure 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/azure_chat_openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = init_chat_model(
            "azure_openai:gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import AzureChatOpenAI

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = AzureChatOpenAI(
            model="gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"]
        )
        ```

=== "Google Gemini"

    👉 [Google GenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[google-genai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[google-genai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["GOOGLE_API_KEY"] = "..."

        model = init_chat_model("google_genai:gemini-4-hydrogen")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_google_genai import ChatGoogleGenerativeAI

        os.environ["GOOGLE_API_KEY"] = "..."

        model = ChatGoogleGenerativeAI(model="gemini-4-hydrogen")
        ```

=== "AWS Bedrock"

    👉 [AWS Bedrock 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/bedrock)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[aws]"
        ```

    === "uv"

        ```bash
        uv add "langchain[aws]"
        ```

    === "init_chat_model"

        ```python
        from langchain.chat_models import init_chat_model

        # Follow the steps here to configure your credentials:
        # https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html

        model = init_chat_model(
            "us.anthropic.claude-sonnet-4-6",
            model_provider="bedrock_converse",
        )
        ```

    === "모델 클래스"

        ```python
        from langchain_aws import ChatBedrock

        model = ChatBedrock(model="us.anthropic.claude-sonnet-4-6")
        ```

=== "HuggingFace"

    👉 [HuggingFace 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/huggingface)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[huggingface]"
        ```

    === "uv"

        ```bash
        uv add "langchain[huggingface]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        model = init_chat_model(
            "microsoft/Phi-3-mini-4k-instruct",
            model_provider="huggingface",
            temperature=0.7,
            max_tokens=1024,
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        llm = HuggingFaceEndpoint(
            repo_id="microsoft/Phi-3-mini-4k-instruct",
            temperature=0.7,
            max_length=1024,
        )
        model = ChatHuggingFace(llm=llm)
        ```

=== "OpenRouter"

    👉 [OpenRouter 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openrouter)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain-openrouter"
        ```

    === "uv"

        ```bash
        uv add "langchain-openrouter"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = init_chat_model(
            "auto",
            model_provider="openrouter",
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openrouter import ChatOpenRouter

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = ChatOpenRouter(model="auto")
        ```

=== "Vercel AI Gateway"

    👉 [Vercel AI Gateway 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = init_chat_model(
            "openai:anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = ChatOpenAI(
            model="anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

## 1. 사용자 지정 상태 정의하기

먼저 현재 활성 단계를 추적하는 사용자 지정 상태 스키마를 정의합니다.

```python hl_lines="6 8 10"
from langchain.agents import AgentState
from typing_extensions import NotRequired
from typing import Literal

# Define the possible workflow steps
SupportStep = Literal["warranty_collector", "issue_classifier", "resolution_specialist"]

class SupportState(AgentState):
    """State for customer support workflow."""
    current_step: NotRequired[SupportStep]
    warranty_status: NotRequired[Literal["in_warranty", "out_of_warranty"]]
    issue_type: NotRequired[Literal["hardware", "software"]]
```

`current_step` 필드는 상태 머신 패턴의 핵심입니다. 각 턴에서 어떤 설정(프롬프트 + 도구)을 불러올지 결정합니다.

## 2. 워크플로 상태를 관리하는 도구 만들기

워크플로 상태를 업데이트하는 도구를 만듭니다. 이 도구를 사용해 에이전트는 정보를 기록하고 다음 단계로 전환합니다.

핵심은 `Command`를 사용해 `current_step` 필드를 포함한 상태를 업데이트하는 것입니다.

```python hl_lines="9 11 12 20 29 31 32 40"
from langchain.tools import tool, ToolRuntime
from langchain.messages import ToolMessage
from langgraph.types import Command

@tool
def record_warranty_status(
    status: Literal["in_warranty", "out_of_warranty"],
    runtime: ToolRuntime[None, SupportState],
) -> Command:
    """Record the customer's warranty status and transition to issue classification."""
    return Command(
        update={
            "messages": [
                ToolMessage(
                    content=f"Warranty status recorded as: {status}",
                    tool_call_id=runtime.tool_call_id,
                )
            ],
            "warranty_status": status,
            "current_step": "issue_classifier",
        }
    )

@tool
def record_issue_type(
    issue_type: Literal["hardware", "software"],
    runtime: ToolRuntime[None, SupportState],
) -> Command:
    """Record the type of issue and transition to resolution specialist."""
    return Command(
        update={
            "messages": [
                ToolMessage(
                    content=f"Issue type recorded as: {issue_type}",
                    tool_call_id=runtime.tool_call_id,
                )
            ],
            "issue_type": issue_type,
            "current_step": "resolution_specialist",
        }
    )

@tool
def escalate_to_human(reason: str) -> str:
    """Escalate the case to a human support specialist."""
    # In a real system, this would create a ticket, notify staff, etc.
    return f"Escalating to human support. Reason: {reason}"

@tool
def provide_solution(solution: str) -> str:
    """Provide a solution to the customer's issue."""
    return f"Solution provided: {solution}"
```

`record_warranty_status`와 `record_issue_type`이 데이터(`warranty_status`, `issue_type`)와 `current_step`을 **모두** 업데이트하는 `Command` 객체를 반환하는 점에 주목하세요. 상태 머신은 이렇게 작동합니다. 도구가 워크플로의 진행을 제어합니다.

## 3. 단계 설정 정의하기

각 단계의 프롬프트와 도구를 정의합니다. 먼저 각 단계의 프롬프트를 정의합니다.

??? note "전체 프롬프트 정의 보기"

    ```python
    # Define prompts as constants for easy reference
    WARRANTY_COLLECTOR_PROMPT = """You are a customer support agent helping with device issues.

    CURRENT STAGE: Warranty verification

    At this step, you need to:
    1. Greet the customer warmly
    2. Ask if their device is under warranty
    3. Use record_warranty_status to record their response and move to the next step

    Be conversational and friendly. Don't ask multiple questions at once."""

    ISSUE_CLASSIFIER_PROMPT = """You are a customer support agent helping with device issues.

    CURRENT STAGE: Issue classification
    CUSTOMER INFO: Warranty status is {warranty_status}

    At this step, you need to:
    1. Ask the customer to describe their issue
    2. Determine if it's a hardware issue (physical damage, broken parts) or software issue (app crashes, performance)
    3. Use record_issue_type to record the classification and move to the next step

    If unclear, ask clarifying questions before classifying."""

    RESOLUTION_SPECIALIST_PROMPT = """You are a customer support agent helping with device issues.

    CURRENT STAGE: Resolution
    CUSTOMER INFO: Warranty status is {warranty_status}, issue type is {issue_type}

    At this step, you need to:
    1. For SOFTWARE issues: provide troubleshooting steps using provide_solution
    2. For HARDWARE issues:
       - If IN WARRANTY: explain warranty repair process using provide_solution
       - If OUT OF WARRANTY: escalate_to_human for paid repair options

    Be specific and helpful in your solutions."""
    ```

그런 다음 딕셔너리를 사용해 단계 이름을 설정에 매핑합니다.

```python
# Step configuration: maps step name to (prompt, tools, required_state)
STEP_CONFIG = {
    "warranty_collector": {
        "prompt": WARRANTY_COLLECTOR_PROMPT,
        "tools": [record_warranty_status],
        "requires": [],
    },
    "issue_classifier": {
        "prompt": ISSUE_CLASSIFIER_PROMPT,
        "tools": [record_issue_type],
        "requires": ["warranty_status"],
    },
    "resolution_specialist": {
        "prompt": RESOLUTION_SPECIALIST_PROMPT,
        "tools": [provide_solution, escalate_to_human],
        "requires": ["warranty_status", "issue_type"],
    },
}
```

이 딕셔너리 기반 설정을 사용하면 다음이 쉬워집니다.

- 모든 단계를 한눈에 보기
- 새 단계 추가하기(항목을 하나 더 추가하기만 하면 됨)
- 워크플로 의존성 이해하기(`requires` 필드)
- 상태 변수가 있는 프롬프트 템플릿 사용하기(예: `{warranty_status}`)

## 4. 단계 기반 미들웨어 만들기

상태에서 `current_step`을 읽어 알맞은 설정을 적용하는 미들웨어를 만듭니다. 깔끔하게 구현하도록 `@wrap_model_call` 데코레이터를 사용합니다.

```python hl_lines="5 12 15 26 27 28"
from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
from typing import Callable

@wrap_model_call
def apply_step_config(
    request: ModelRequest,
    handler: Callable[[ModelRequest], ModelResponse],
) -> ModelResponse:
    """Configure agent behavior based on the current step."""
    # Get current step (defaults to warranty_collector for first interaction)
    current_step = request.state.get("current_step", "warranty_collector")

    # Look up step configuration
    stage_config = STEP_CONFIG[current_step]

    # Validate required state exists
    for key in stage_config["requires"]:
        if request.state.get(key) is None:
            raise ValueError(f"{key} must be set before reaching {current_step}")

    # Format prompt with state values (supports {warranty_status}, {issue_type}, etc.)
    system_prompt = stage_config["prompt"].format(**request.state)

    # Inject system prompt and step-specific tools
    request = request.override(
        system_prompt=system_prompt,
        tools=stage_config["tools"],
    )

    return handler(request)
```

이 미들웨어는 다음을 수행합니다.

1. **현재 단계 읽기**: 상태에서 `current_step`을 가져옵니다(기본값은 "warranty_collector").
2. **설정 조회**: `STEP_CONFIG`에서 일치하는 항목을 찾습니다.
3. **의존성 검증**: 필요한 상태 필드가 있는지 확인합니다.
4. **프롬프트 형식 지정**: 상태 값을 프롬프트 템플릿에 주입합니다.
5. **설정 적용**: 시스템 프롬프트와 사용할 수 있는 도구를 재정의합니다.

`request.override()` 메서드가 핵심입니다. 별도의 에이전트 인스턴스를 만들지 않고 상태에 따라 에이전트의 동작을 동적으로 변경할 수 있습니다.

## 5. 에이전트 만들기

이제 단계 기반 미들웨어와 상태를 유지할 체크포인터로 에이전트를 만듭니다.

```python hl_lines="16 17 18"
from langchain.agents import create_agent
from langgraph.checkpoint.memory import InMemorySaver

# Collect all tools from all step configurations
all_tools = [
    record_warranty_status,
    record_issue_type,
    provide_solution,
    escalate_to_human,
]

# Create the agent with step-based configuration
agent = create_agent(
    model,
    tools=all_tools,
    state_schema=SupportState,
    middleware=[apply_step_config],
    checkpointer=InMemorySaver(),
)
```

!!! note

    **왜 체크포인터인가?** 체크포인터는 대화 턴에 걸쳐 상태를 유지합니다. 체크포인터가 없으면 사용자 메시지 사이에 `current_step` 상태를 잃어 워크플로가 깨집니다.

## 6. 워크플로 테스트하기

전체 워크플로를 테스트합니다.

```python
from langchain.messages import HumanMessage
from langchain_core.utils.uuid import uuid7

# Configuration for this conversation thread
thread_id = str(uuid7())
config = {"configurable": {"thread_id": thread_id}}

# Turn 1: Initial message - starts with warranty_collector step
print("=== Turn 1: Warranty Collection ===")
result = agent.invoke(
    {"messages": [HumanMessage("Hi, my phone screen is cracked")]},
    config
)
for msg in result['messages']:
    msg.pretty_print()

# Turn 2: User responds about warranty
print("\n=== Turn 2: Warranty Response ===")
result = agent.invoke(
    {"messages": [HumanMessage("Yes, it's still under warranty")]},
    config
)
for msg in result['messages']:
    msg.pretty_print()
print(f"Current step: {result.get('current_step')}")

# Turn 3: User describes the issue
print("\n=== Turn 3: Issue Description ===")
result = agent.invoke(
    {"messages": [HumanMessage("The screen is physically cracked from dropping it")]},
    config
)
for msg in result['messages']:
    msg.pretty_print()
print(f"Current step: {result.get('current_step')}")

# Turn 4: Resolution
print("\n=== Turn 4: Resolution ===")
result = agent.invoke(
    {"messages": [HumanMessage("What should I do?")]},
    config
)
for msg in result['messages']:
    msg.pretty_print()
```

예상되는 흐름은 다음과 같습니다.

1. **보증 확인 단계**: 보증 상태를 묻습니다
2. **문제 분류 단계**: 문제에 대해 묻고 하드웨어 문제인지 판단합니다
3. **해결 단계**: 보증 수리 지침을 제공합니다

## 7. 상태 전환 이해하기

각 턴에서 일어나는 일을 따라가 봅니다.

### 1번째 턴: 최초 메시지

```python
{
    "messages": [HumanMessage("Hi, my phone screen is cracked")],
    "current_step": "warranty_collector"  # Default value
}
```

미들웨어가 다음을 적용합니다.

- 시스템 프롬프트: `WARRANTY_COLLECTOR_PROMPT`
- 도구: `[record_warranty_status]`

### 2번째 턴: 보증을 기록한 후

도구 호출 `record_warranty_status("in_warranty")`는 다음을 반환합니다.

```python
Command(update={
    "warranty_status": "in_warranty",
    "current_step": "issue_classifier"  # State transition!
})
```

다음 턴에 미들웨어가 다음을 적용합니다.

- 시스템 프롬프트: `ISSUE_CLASSIFIER_PROMPT`(`warranty_status="in_warranty"`로 형식 지정됨)
- 도구: `[record_issue_type]`

### 3번째 턴: 문제를 분류한 후

도구 호출 `record_issue_type("hardware")`는 다음을 반환합니다.

```python
Command(update={
    "issue_type": "hardware",
    "current_step": "resolution_specialist"  # State transition!
})
```

다음 턴에 미들웨어가 다음을 적용합니다.

- 시스템 프롬프트: `RESOLUTION_SPECIALIST_PROMPT`(`warranty_status`와 `issue_type`으로 형식 지정됨)
- 도구: `[provide_solution, escalate_to_human]`

핵심은 **도구가 워크플로를 이끈다**는 것입니다. 도구가 `current_step`을 업데이트하면 **미들웨어가 반응해** 다음 턴에 알맞은 설정을 적용합니다.

## 8. 메시지 이력 관리하기

에이전트가 단계를 진행하면 메시지 이력이 늘어납니다. [요약 미들웨어](../short-term-memory.md#summarize-messages)를 사용해 대화 컨텍스트를 유지하면서 이전 메시지를 압축합니다.

```python hl_lines="2 11"
from langchain.agents import create_agent
from langchain.agents.middleware import SummarizationMiddleware
from langgraph.checkpoint.memory import InMemorySaver

agent = create_agent(
    model,
    tools=all_tools,
    state_schema=SupportState,
    middleware=[
        apply_step_config,
        SummarizationMiddleware(
            model="gpt-5.4-mini",
            trigger=("tokens", 4000),
            keep=("messages", 10)
        )
    ],
    checkpointer=InMemorySaver(),
)
```

다른 메모리 관리 기법은 [단기 메모리 안내서](../short-term-memory.md)를 참고하세요.

## 9. 유연성 추가: 뒤로 가기

일부 워크플로에서는 사용자가 정보(예: 보증 상태나 문제 분류)를 수정하기 위해 이전 단계로 돌아갈 수 있어야 합니다. 하지만 모든 전환이 타당한 것은 아닙니다. 예를 들어 환불이 처리된 뒤에는 보통 되돌아갈 수 없습니다. 이 지원 워크플로에서는 보증 확인 단계와 문제 분류 단계로 돌아가는 도구를 추가합니다.

!!! tip

    워크플로에 대부분의 단계 사이에서 임의의 전환이 필요하다면, 구조화된 워크플로가 정말 필요한지 고려하세요. 이 패턴은 단계가 명확한 순서로 진행되고 가끔 수정을 위해 뒤로 전환하는 경우에 가장 잘 작동합니다.

해결 단계에 "뒤로 가기" 도구를 추가합니다.

```python hl_lines="2 4 8 10"
@tool
def go_back_to_warranty() -> Command:
    """Go back to warranty verification step."""
    return Command(update={"current_step": "warranty_collector"})

@tool
def go_back_to_classification() -> Command:
    """Go back to issue classification step."""
    return Command(update={"current_step": "issue_classifier"})

# Update the resolution_specialist configuration to include these tools
STEP_CONFIG["resolution_specialist"]["tools"].extend([
    go_back_to_warranty,
    go_back_to_classification
])
```

이 도구를 언급하도록 해결 전문가의 프롬프트를 업데이트합니다.

```python
RESOLUTION_SPECIALIST_PROMPT = """You are a customer support agent helping with device issues.

CURRENT STAGE: Resolution
CUSTOMER INFO: Warranty status is {warranty_status}, issue type is {issue_type}

At this step, you need to:
1. For SOFTWARE issues: provide troubleshooting steps using provide_solution
2. For HARDWARE issues:
   - If IN WARRANTY: explain warranty repair process using provide_solution
   - If OUT OF WARRANTY: escalate_to_human for paid repair options

If the customer indicates any information was wrong, use:
- go_back_to_warranty to correct warranty status
- go_back_to_classification to correct issue type

Be specific and helpful in your solutions."""
```

이제 에이전트가 수정을 처리할 수 있습니다.

```python
result = agent.invoke(
    {"messages": [HumanMessage("Actually, I made a mistake - my device is out of warranty")]},
    config
)
# Agent will call go_back_to_warranty and restart the warranty verification step
```

## 전체 예제

모든 것을 실행할 수 있는 스크립트로 합치면 다음과 같습니다.

??? note "전체 코드"

    ```python
    """
    Customer Support State Machine Example

    This example demonstrates the state machine pattern.
    A single agent dynamically changes its behavior based on the current_step state,
    creating a state machine for sequential information collection.
    """

    from langchain_core.utils.uuid import uuid7

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.types import Command
    from typing import Callable, Literal
    from typing_extensions import NotRequired

    from langchain.agents import AgentState, create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse, SummarizationMiddleware
    from langchain.chat_models import init_chat_model
    from langchain.messages import HumanMessage, ToolMessage
    from langchain.tools import tool, ToolRuntime

    model = init_chat_model("google_genai:gemini-4-hydrogen")

    # Define the possible workflow steps
    SupportStep = Literal["warranty_collector", "issue_classifier", "resolution_specialist"]

    class SupportState(AgentState):
        """State for customer support workflow."""

        current_step: NotRequired[SupportStep]
        warranty_status: NotRequired[Literal["in_warranty", "out_of_warranty"]]
        issue_type: NotRequired[Literal["hardware", "software"]]

    @tool
    def record_warranty_status(
        status: Literal["in_warranty", "out_of_warranty"],
        runtime: ToolRuntime[None, SupportState],
    ) -> Command:
        """Record the customer's warranty status and transition to issue classification."""
        return Command(
            update={
                "messages": [
                    ToolMessage(
                        content=f"Warranty status recorded as: {status}",
                        tool_call_id=runtime.tool_call_id,
                    )
                ],
                "warranty_status": status,
                "current_step": "issue_classifier",
            }
        )

    @tool
    def record_issue_type(
        issue_type: Literal["hardware", "software"],
        runtime: ToolRuntime[None, SupportState],
    ) -> Command:
        """Record the type of issue and transition to resolution specialist."""
        return Command(
            update={
                "messages": [
                    ToolMessage(
                        content=f"Issue type recorded as: {issue_type}",
                        tool_call_id=runtime.tool_call_id,
                    )
                ],
                "issue_type": issue_type,
                "current_step": "resolution_specialist",
            }
        )

    @tool
    def escalate_to_human(reason: str) -> str:
        """Escalate the case to a human support specialist."""
        # In a real system, this would create a ticket, notify staff, etc.
        return f"Escalating to human support. Reason: {reason}"

    @tool
    def provide_solution(solution: str) -> str:
        """Provide a solution to the customer's issue."""
        return f"Solution provided: {solution}"

    # Define prompts as constants
    WARRANTY_COLLECTOR_PROMPT = """You are a customer support agent helping with device issues.

    CURRENT STEP: Warranty verification

    At this step, you need to:
    1. Greet the customer warmly
    2. Ask if their device is under warranty
    3. Use record_warranty_status to record their response and move to the next step

    Be conversational and friendly. Don't ask multiple questions at once."""

    ISSUE_CLASSIFIER_PROMPT = """You are a customer support agent helping with device issues.

    CURRENT STEP: Issue classification
    CUSTOMER INFO: Warranty status is {warranty_status}

    At this step, you need to:
    1. Ask the customer to describe their issue
    2. Determine if it's a hardware issue (physical damage, broken parts) or software issue (app crashes, performance)
    3. Use record_issue_type to record the classification and move to the next step

    If unclear, ask clarifying questions before classifying."""

    RESOLUTION_SPECIALIST_PROMPT = """You are a customer support agent helping with device issues.

    CURRENT STEP: Resolution
    CUSTOMER INFO: Warranty status is {warranty_status}, issue type is {issue_type}

    At this step, you need to:
    1. For SOFTWARE issues: provide troubleshooting steps using provide_solution
    2. For HARDWARE issues:
       - If IN WARRANTY: explain warranty repair process using provide_solution
       - If OUT OF WARRANTY: escalate_to_human for paid repair options

    Be specific and helpful in your solutions."""

    # Step configuration: maps step name to (prompt, tools, required_state)
    STEP_CONFIG = {
        "warranty_collector": {
            "prompt": WARRANTY_COLLECTOR_PROMPT,
            "tools": [record_warranty_status],
            "requires": [],
        },
        "issue_classifier": {
            "prompt": ISSUE_CLASSIFIER_PROMPT,
            "tools": [record_issue_type],
            "requires": ["warranty_status"],
        },
        "resolution_specialist": {
            "prompt": RESOLUTION_SPECIALIST_PROMPT,
            "tools": [provide_solution, escalate_to_human],
            "requires": ["warranty_status", "issue_type"],
        },
    }

    @wrap_model_call
    def apply_step_config(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        """Configure agent behavior based on the current step."""
        # Get current step (defaults to warranty_collector for first interaction)
        current_step = request.state.get("current_step", "warranty_collector")

        # Look up step configuration
        step_config = STEP_CONFIG[current_step]

        # Validate required state exists
        for key in step_config["requires"]:
            if request.state.get(key) is None:
                raise ValueError(f"{key} must be set before reaching {current_step}")

        # Format prompt with state values
        system_prompt = step_config["prompt"].format(**request.state)

        # Inject system prompt and step-specific tools
        request = request.override(
            system_prompt=system_prompt,
            tools=step_config["tools"],
        )

        return handler(request)

    # Collect all tools from all step configurations
    all_tools = [
        record_warranty_status,
        record_issue_type,
        provide_solution,
        escalate_to_human,
    ]

    # Create the agent with step-based configuration and summarization
    agent = create_agent(
        model,
        tools=all_tools,
        state_schema=SupportState,
        middleware=[
            apply_step_config,
            SummarizationMiddleware(
                model="gpt-5.4-mini",
                trigger=("tokens", 4000),
                keep=("messages", 10)
            )
        ],
        checkpointer=InMemorySaver(),
    )

    # ============================================================================
    # Test the workflow
    # ============================================================================

    if __name__ == "__main__":
        thread_id = str(uuid7())
        config = {"configurable": {"thread_id": thread_id}}

        result = agent.invoke(
            {"messages": [HumanMessage("Hi, my phone screen is cracked")]},
            config
        )

        result = agent.invoke(
            {"messages": [HumanMessage("Yes, it's still under warranty")]},
            config
        )

        result = agent.invoke(
            {"messages": [HumanMessage("The screen is physically cracked from dropping it")]},
            config
        )

        result = agent.invoke(
            {"messages": [HumanMessage("What should I do?")]},
            config
        )
        for msg in result['messages']:
            msg.pretty_print()
    ```

## 다음 단계

- 중앙 집중식 오케스트레이션을 위한 [서브에이전트 패턴](subagents-personal-assistant.md) 알아보기
- 더 동적인 동작을 위한 [미들웨어](../middleware/overview.md) 살펴보기
- 패턴을 비교하는 [다중 에이전트 개요](index.md) 읽기
- [LangSmith](https://smith.langchain.com)로 다중 에이전트 시스템 디버깅하고 모니터링하기
