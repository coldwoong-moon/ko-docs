<!-- 원문: https://docs.langchain.com/oss/python/langchain/context-engineering | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트의 컨텍스트 엔지니어링

## 개요

에이전트(또는 모든 LLM 애플리케이션)를 만들 때 어려운 부분은 충분히 신뢰할 수 있게 만드는 것입니다. 프로토타입에서는 작동하더라도 실제 사용 사례에서는 실패하는 경우가 많습니다.

### 에이전트는 왜 실패하는가?

에이전트가 실패할 때는 보통 에이전트 안의 LLM 호출이 잘못된 행동을 했거나 기대한 대로 동작하지 않았기 때문입니다. LLM은 다음 두 가지 이유 중 하나로 실패합니다.

1. 기반 LLM의 역량이 충분하지 않음
2. "올바른" 컨텍스트가 LLM에 전달되지 않음

대개는 두 번째 이유 때문에 에이전트를 신뢰할 수 없게 됩니다.

**컨텍스트 엔지니어링**은 LLM이 작업을 완수할 수 있도록 올바른 정보와 도구를 올바른 형식으로 제공하는 것입니다. AI 엔지니어의 가장 중요한 일입니다. 이러한 "올바른" 컨텍스트의 부재는 더 신뢰할 수 있는 에이전트를 만드는 데 가장 큰 걸림돌이며, LangChain의 에이전트 추상화는 컨텍스트 엔지니어링을 돕도록 특별히 설계되었습니다.

!!! tip

    컨텍스트 엔지니어링이 처음인가요? [개념 개요](concepts/context.md)에서 시작해 컨텍스트의 여러 종류와 사용 시점을 이해하세요.

### 에이전트 루프

일반적인 에이전트 루프는 두 가지 주요 단계로 이루어집니다.

1. **모델 호출**: 프롬프트와 사용할 수 있는 도구로 LLM을 호출하고, 응답이나 도구 실행 요청을 반환합니다
2. **도구 실행**: LLM이 요청한 도구를 실행하고 도구 결과를 반환합니다

![핵심 에이전트 루프 다이어그램](../../langchain/img/core_agent_loop.png.webp)

이 루프는 LLM이 끝내기로 결정할 때까지 계속됩니다.

### 제어할 수 있는 것

신뢰할 수 있는 에이전트를 만들려면 에이전트 루프의 각 단계에서 일어나는 일과 단계 사이에서 일어나는 일을 모두 제어해야 합니다.

| 컨텍스트 종류 | 제어 대상 | 일시적 또는 영속적 |
|--------------|------------------|-------------------------|
| **[모델 컨텍스트](#model-context)** | 모델 호출에 들어가는 것(지시, 메시지 이력, 도구, 응답 형식) | 일시적 |
| **[도구 컨텍스트](#tool-context)** | 도구가 접근하고 만들어 낼 수 있는 것(상태, 스토어, 런타임 컨텍스트에 대한 읽기/쓰기) | 영속적 |
| **[수명 주기 컨텍스트](#life-cycle-context)** | 모델 호출과 도구 호출 사이에서 일어나는 일(요약, 가드레일, 로깅 등) | 영속적 |

- **일시적 컨텍스트**

    단일 호출에서 LLM이 보는 것. 상태에 저장된 것을 바꾸지 않고 메시지, 도구, 프롬프트를 수정할 수 있습니다.

- **영속적 컨텍스트**

    턴에 걸쳐 상태에 저장되는 것. 수명 주기 훅과 도구 쓰기는 이를 영구적으로 수정합니다.

### 데이터 소스

이 과정에서 에이전트는 여러 데이터 소스에 접근합니다(읽기 / 쓰기).

| 데이터 소스 | 다른 이름 | 범위 | 예 |
|-------------|---------------|-------|----------|
| **런타임 컨텍스트** | 정적 설정 | 대화 범위 | 사용자 ID, API 키, 데이터베이스 연결, 권한, 환경 설정 |
| **상태** | 단기 메모리 | 대화 범위 | 현재 메시지, 업로드된 파일, 인증 상태, 도구 결과 |
| **스토어** | 장기 메모리 | 여러 대화에 걸침 | 사용자 선호, 추출된 통찰, 메모리, 과거 데이터 |

### 작동 방식

LangChain [미들웨어](middleware/overview.md)는 LangChain을 사용하는 개발자가 컨텍스트 엔지니어링을 실용적으로 할 수 있게 하는 내부 메커니즘입니다.

미들웨어를 사용하면 에이전트 수명 주기의 어느 단계에든 연결해 다음을 할 수 있습니다.

* 컨텍스트 업데이트하기
* 에이전트 수명 주기의 다른 단계로 점프하기

이 안내서 전반에서 컨텍스트 엔지니어링이라는 목적을 위한 수단으로 미들웨어 API를 자주 사용합니다.

## 모델 컨텍스트

지시, 사용할 수 있는 도구, 사용할 모델, 출력 형식 등 각 모델 호출에 들어가는 것을 제어합니다. 이런 결정은 신뢰성과 비용에 직접 영향을 미칩니다.

- **[시스템 프롬프트](#system-prompt)**

    개발자가 LLM에 주는 기본 지시.

- **[메시지](#messages)**

    LLM에 보내는 전체 메시지 목록(대화 이력).

- **[도구](#tools)**

    에이전트가 작업을 수행하는 데 사용할 수 있는 유틸리티.

- **[모델](#model)**

    호출할 실제 모델(설정 포함).

- **[응답 형식](#response-format)**

    모델의 최종 응답에 대한 스키마 명세.

이 모든 종류의 모델 컨텍스트는 **상태**(단기 메모리), **스토어**(장기 메모리), **런타임 컨텍스트**(정적 설정)에서 가져올 수 있습니다.

!!! note

    `ModelRequest[Context]`에는 `langchain>=1.2.9`가 필요합니다.

### 시스템 프롬프트

시스템 프롬프트는 LLM의 동작과 역량을 정합니다. 사용자, 컨텍스트, 대화 단계에 따라 필요한 지시가 다릅니다. 성공적인 에이전트는 메모리, 선호, 설정을 활용해 현재 대화 상태에 맞는 지시를 제공합니다.

=== "상태"

    상태에서 메시지 수나 대화 컨텍스트에 접근합니다.

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import dynamic_prompt, ModelRequest

    @dynamic_prompt
    def state_aware_prompt(request: ModelRequest) -> str:
        # request.messages is a shortcut for request.state["messages"]
        message_count = len(request.messages)

        base = "You are a helpful assistant."

        if message_count > 10:
            base += "\nThis is a long conversation - be extra concise."

        return base

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[state_aware_prompt]
    )
    ```

=== "스토어"

    장기 메모리에서 사용자 선호에 접근합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import dynamic_prompt, ModelRequest
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    @dynamic_prompt
    def store_aware_prompt(request: ModelRequest) -> str:
        user_id = request.runtime.context.user_id

        # Read from Store: get user preferences
        store = request.runtime.store
        user_prefs = store.get(("preferences",), user_id)

        base = "You are a helpful assistant."

        if user_prefs:
            style = user_prefs.value.get("communication_style", "balanced")
            base += f"\nUser prefers {style} responses."

        return base

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[store_aware_prompt],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

=== "런타임 컨텍스트"

    Runtime Context에서 사용자 ID나 설정에 접근합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import dynamic_prompt, ModelRequest

    @dataclass
    class Context:
        user_role: str
        deployment_env: str

    @dynamic_prompt
    def context_aware_prompt(request: ModelRequest[Context]) -> str:
        # Read from Runtime Context: user role and environment
        user_role = request.runtime.context.user_role
        env = request.runtime.context.deployment_env

        base = "You are a helpful assistant."

        if user_role == "admin":
            base += "\nYou have admin access. You can perform all operations."
        elif user_role == "viewer":
            base += "\nYou have read-only access. Guide users to read operations only."

        if env == "production":
            base += "\nBe extra careful with any data modifications."

        return base

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[context_aware_prompt],
        context_schema=Context
    )

    # Invoke with runtime context
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What can I do?"}]},
        context=Context(user_role="viewer", deployment_env="production")
    )
    ```

### 메시지

메시지는 LLM에 보내는 프롬프트를 구성합니다.
LLM이 잘 응답하는 데 필요한 올바른 정보를 갖추도록 메시지의 내용을 관리하는 것이 매우 중요합니다.

=== "상태"

    현재 쿼리와 관련이 있을 때 State에서 업로드된 파일의 컨텍스트를 주입합니다.

    ```python hl_lines="12 28 32"
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable

    @wrap_model_call
    def inject_file_context(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Inject context about files user has uploaded this session."""
        # Read from State: get uploaded files metadata
        uploaded_files = request.state.get("uploaded_files", [])

        if uploaded_files:
            # Build context about available files
            file_descriptions = []
            for file in uploaded_files:
                file_descriptions.append(
                    f"- {file['name']} ({file['type']}): {file['summary']}"
                )

            file_context = f"""Files you have access to in this conversation:
    {chr(10).join(file_descriptions)}

    Reference these files when answering questions."""

            # Inject file context before recent messages
            messages = [
                *request.messages,
                {"role": "user", "content": file_context},
            ]
            request = request.override(messages=messages)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[inject_file_context]
    )
    ```

=== "스토어"

    초안 작성을 안내하기 위해 Store에서 사용자의 이메일 작성 스타일을 주입합니다.

    ```python hl_lines="17 20 21 38"
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    @wrap_model_call
    def inject_writing_style(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Inject user's email writing style from Store."""
        user_id = request.runtime.context.user_id

        # Read from Store: get user's writing style examples
        store = request.runtime.store
        writing_style = store.get(("writing_style",), user_id)

        if writing_style:
            style = writing_style.value
            # Build style guide from stored examples
            style_context = f"""Your writing style:
    - Tone: {style.get('tone', 'professional')}
    - Typical greeting: "{style.get('greeting', 'Hi')}"
    - Typical sign-off: "{style.get('sign_off', 'Best')}"
    - Example email you've written:
    {style.get('example_email', '')}"""

            # Append at end - models pay more attention to final messages
            messages = [
                *request.messages,
                {"role": "user", "content": style_context}
            ]
            request = request.override(messages=messages)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[inject_writing_style],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

=== "런타임 컨텍스트"

    사용자의 관할 지역에 따라 Runtime Context에서 규정 준수 규칙을 주입합니다.

    ```python hl_lines="19 20 21 43"
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable

    @dataclass
    class Context:
        user_jurisdiction: str
        industry: str
        compliance_frameworks: list[str]

    @wrap_model_call
    def inject_compliance_rules(
        request: ModelRequest[Context],
        handler: Callable[[ModelRequest[Context]], ModelResponse]
    ) -> ModelResponse:
        """Inject compliance constraints from Runtime Context."""
        # Read from Runtime Context: get compliance requirements
        jurisdiction = request.runtime.context.user_jurisdiction
        industry = request.runtime.context.industry
        frameworks = request.runtime.context.compliance_frameworks

        # Build compliance constraints
        rules = []
        if "GDPR" in frameworks:
            rules.append("- Must obtain explicit consent before processing personal data")
            rules.append("- Users have right to data deletion")
        if "HIPAA" in frameworks:
            rules.append("- Cannot share patient health information without authorization")
            rules.append("- Must use secure, encrypted communication")
        if industry == "finance":
            rules.append("- Cannot provide financial advice without proper disclaimers")

        if rules:
            compliance_context = f"""Compliance requirements for {jurisdiction}:
    {chr(10).join(rules)}"""

            # Append at end - models pay more attention to final messages
            messages = [
                *request.messages,
                {"role": "user", "content": compliance_context}
            ]
            request = request.override(messages=messages)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[inject_compliance_rules],
        context_schema=Context
    )

    # Invoke with runtime context
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Summarize this customer record"}]},
        context=Context(
            user_jurisdiction="EU",
            industry="healthcare",
            compliance_frameworks=["GDPR", "HIPAA"],
        )
    )
    ```

!!! note

    **일시적 메시지 업데이트와 영속적 메시지 업데이트:**

    위 예제는 `wrap_model_call`을 사용해 **일시적** 업데이트를 합니다. 상태에 저장된 것을 바꾸지 않고 단일 호출에서 모델에 보내는 메시지를 수정합니다.

    상태를 수정하는 **영속적** 업데이트를 하려면 다음과 같이 할 수 있습니다.

    - 모델 호출 계층에서 상태 업데이트를 주입하려면 `wrap_model_call`에서 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)가 있는 [`ExtendedModelResponse`](https://reference.langchain.com/python/langchain/agents/middleware/types/ExtendedModelResponse)를 반환합니다.
    - `before_model`, `after_model`, (도구 반환에는) `wrap_tool_call` 같은 수명 주기 훅을 사용해 대화 이력을 업데이트합니다. 자세한 내용은 [미들웨어 문서](middleware/overview.md)를 참고하세요.

    자세한 내용은 [상태 업데이트](middleware/custom.md#state-updates)를 참고하세요.

### 도구

도구를 사용하면 모델이 데이터베이스, API, 외부 시스템과 상호작용할 수 있습니다. 도구를 정의하고 선택하는 방식은 모델이 작업을 효과적으로 완료할 수 있는지에 직접 영향을 미칩니다.

#### 도구 정의하기

각 도구에는 명확한 이름, 설명, 인수 이름, 인수 설명이 필요합니다. 이들은 단순한 메타데이터가 아니라, 도구를 언제 어떻게 사용할지에 대한 모델의 추론을 이끕니다.

```python
from langchain.tools import tool

@tool(parse_docstring=True)
def search_orders(
    user_id: str,
    status: str,
    limit: int = 10
) -> str:
    """Search for user orders by status.

    Use this when the user asks about order history or wants to check
    order status. Always filter by the provided status.

    Args:
        user_id: Unique identifier for the user
        status: Order status: 'pending', 'shipped', or 'delivered'
        limit: Maximum number of results to return
    """
    # Implementation here
    pass
```

#### 도구 선택하기

모든 도구가 모든 상황에 적절한 것은 아닙니다. 도구가 너무 많으면 모델에 부담을 주고(컨텍스트 과부하) 오류가 늘어날 수 있으며, 너무 적으면 역량이 제한됩니다. 동적 도구 선택은 인증 상태, 사용자 권한, 기능 플래그, 대화 단계에 따라 사용할 수 있는 도구 집합을 조정합니다.

=== "상태"

    특정 대화 단계에 도달한 뒤에만 고급 도구를 활성화합니다.

    ```python hl_lines="12 13 19 23"
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable

    @wrap_model_call
    def state_based_tools(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Filter tools based on conversation State."""
        # Read from State: check if user has authenticated
        state = request.state
        is_authenticated = state.get("authenticated", False)
        message_count = len(state["messages"])

        # Only enable sensitive tools after authentication
        if not is_authenticated:
            tools = [t for t in request.tools if t.name.startswith("public_")]
            request = request.override(tools=tools)
        elif message_count < 5:
            # Limit tools early in conversation
            tools = [t for t in request.tools if t.name != "advanced_search"]
            request = request.override(tools=tools)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[public_search, private_search, advanced_search],
        middleware=[state_based_tools]
    )
    ```

=== "스토어"

    Store에 있는 사용자 선호나 기능 플래그에 따라 도구를 필터링합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    @wrap_model_call
    def store_based_tools(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Filter tools based on Store preferences."""
        user_id = request.runtime.context.user_id

        # Read from Store: get user's enabled features
        store = request.runtime.store
        feature_flags = store.get(("features",), user_id)

        if feature_flags:
            enabled_features = feature_flags.value.get("enabled_tools", [])
            # Only include tools that are enabled for this user
            tools = [t for t in request.tools if t.name in enabled_features]
            request = request.override(tools=tools)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, analysis_tool, export_tool],
        middleware=[store_based_tools],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

=== "런타임 컨텍스트"

    Runtime Context의 사용자 권한에 따라 도구를 필터링합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from typing import Callable

    @dataclass
    class Context:
        user_role: str

    @wrap_model_call
    def context_based_tools(
        request: ModelRequest[Context],
        handler: Callable[[ModelRequest[Context]], ModelResponse]
    ) -> ModelResponse:
        """Filter tools based on Runtime Context permissions."""
        # Read from Runtime Context: get user role
        user_role = request.runtime.context.user_role

        if user_role == "admin":
            # Admins get all tools
            pass
        elif user_role == "editor":
            # Editors can't delete
            tools = [t for t in request.tools if t.name != "delete_data"]
            request = request.override(tools=tools)
        else:
            # Viewers get read-only tools
            tools = [t for t in request.tools if t.name.startswith("read_")]
            request = request.override(tools=tools)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[read_data, write_data, delete_data],
        middleware=[context_based_tools],
        context_schema=Context
    )

    # Invoke with runtime context
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Delete the records"}]},
        context=Context(user_role="viewer")
    )
    ```

미리 등록된 도구를 필터링하는 방법과 런타임에(예: MCP 서버에서) 도구를 등록하는 방법은 모두 [동적 도구](tools.md#dynamic-tool-selection)를 참고하세요.

### 모델

모델마다 강점, 비용, 컨텍스트 윈도가 다릅니다. 당면한 작업에 알맞은 모델을 선택하세요. 알맞은 모델은 에이전트 실행 중에 바뀔 수도 있습니다.

=== "상태"

    State의 대화 길이에 따라 다른 모델을 사용합니다.

    ```python hl_lines="18 30"
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from langchain.chat_models import init_chat_model
    from typing import Callable

    # Initialize models once outside the middleware
    large_model = init_chat_model("claude-sonnet-4-6")
    standard_model = init_chat_model("gpt-6.1-sol")
    efficient_model = init_chat_model("gpt-5.4-mini")

    @wrap_model_call
    def state_based_model(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Select model based on State conversation length."""
        # request.messages is a shortcut for request.state["messages"]
        message_count = len(request.messages)

        if message_count > 20:
            # Long conversation - use model with larger context window
            model = large_model
        elif message_count > 10:
            # Medium conversation
            model = standard_model
        else:
            # Short conversation - use efficient model
            model = efficient_model

        request = request.override(model=model)

        return handler(request)

    agent = create_agent(
        model="gpt-5.4-mini",
        tools=[...],
        middleware=[state_based_model]
    )
    ```

=== "스토어"

    Store에 있는 사용자의 선호 모델을 사용합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from langchain.chat_models import init_chat_model
    from typing import Callable
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    # Initialize available models once
    MODEL_MAP = {
        "gpt-6.1-sol": init_chat_model("gpt-6.1-sol"),
        "gpt-5.4-mini": init_chat_model("gpt-5.4-mini"),
        "claude-sonnet": init_chat_model("claude-sonnet-4-6"),
    }

    @wrap_model_call
    def store_based_model(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Select model based on Store preferences."""
        user_id = request.runtime.context.user_id

        # Read from Store: get user's preferred model
        store = request.runtime.store
        user_prefs = store.get(("preferences",), user_id)

        if user_prefs:
            preferred_model = user_prefs.value.get("preferred_model")
            if preferred_model and preferred_model in MODEL_MAP:
                request = request.override(model=MODEL_MAP[preferred_model])

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[store_based_model],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

=== "런타임 컨텍스트"

    Runtime Context의 비용 한도나 환경에 따라 모델을 선택합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from langchain.chat_models import init_chat_model
    from typing import Callable

    @dataclass
    class Context:
        cost_tier: str
        environment: str

    # Initialize models once outside the middleware
    premium_model = init_chat_model("claude-sonnet-4-6")
    standard_model = init_chat_model("gpt-6.1-sol")
    budget_model = init_chat_model("gpt-5.4-mini")

    @wrap_model_call
    def context_based_model(
        request: ModelRequest[Context],
        handler: Callable[[ModelRequest[Context]], ModelResponse]
    ) -> ModelResponse:
        """Select model based on Runtime Context."""
        # Read from Runtime Context: cost tier and environment
        cost_tier = request.runtime.context.cost_tier
        environment = request.runtime.context.environment

        if environment == "production" and cost_tier == "premium":
            # Production premium users get best model
            model = premium_model
        elif cost_tier == "budget":
            # Budget tier gets efficient model
            model = budget_model
        else:
            # Standard tier
            model = standard_model

        request = request.override(model=model)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[context_based_model],
        context_schema=Context
    )

    # Invoke with runtime context
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Write a summary"}]},
        context=Context(cost_tier="budget", environment="production")
    )
    ```

더 많은 예제는 [동적 모델](models.md#dynamic-model-selection)을 참고하세요.

### 응답 형식

구조화된 출력은 비정형 텍스트를 검증된 구조화된 데이터로 변환합니다. 특정 필드를 추출하거나 이후 시스템에 데이터를 반환할 때는 자유 형식 텍스트로 충분하지 않습니다.

**작동 방식:** 응답 형식으로 스키마를 제공하면 모델의 최종 응답이 그 스키마를 따르는 것이 보장됩니다. 에이전트는 모델이 도구 호출을 마칠 때까지 모델 / 도구 호출 루프를 실행한 다음, 최종 응답을 제공된 형식으로 강제 변환합니다.

#### 형식 정의하기

스키마 정의는 모델을 안내합니다. 필드 이름, 타입, 설명은 출력이 따라야 할 형식을 정확하게 지정합니다.

```python
from pydantic import BaseModel, Field

class CustomerSupportTicket(BaseModel):
    """Structured ticket information extracted from customer message."""

    category: str = Field(
        description="Issue category: 'billing', 'technical', 'account', or 'product'"
    )
    priority: str = Field(
        description="Urgency level: 'low', 'medium', 'high', or 'critical'"
    )
    summary: str = Field(
        description="One-sentence summary of the customer's issue"
    )
    customer_sentiment: str = Field(
        description="Customer's emotional tone: 'frustrated', 'neutral', or 'satisfied'"
    )
```

#### 형식 선택하기

동적 응답 형식 선택은 사용자 선호, 대화 단계, 역할에 따라 스키마를 조정합니다. 초기에는 간단한 형식을, 복잡도가 높아지면 상세한 형식을 반환합니다.

=== "상태"

    대화 상태에 따라 구조화된 출력을 설정합니다.

    ```python hl_lines="23 27 30"
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from pydantic import BaseModel, Field
    from typing import Callable

    class SimpleResponse(BaseModel):
        """Simple response for early conversation."""
        answer: str = Field(description="A brief answer")

    class DetailedResponse(BaseModel):
        """Detailed response for established conversation."""
        answer: str = Field(description="A detailed answer")
        reasoning: str = Field(description="Explanation of reasoning")
        confidence: float = Field(description="Confidence score 0-1")

    @wrap_model_call
    def state_based_output(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Select output format based on State."""
        # request.messages is a shortcut for request.state["messages"]
        message_count = len(request.messages)

        if message_count < 3:
            # Early conversation - use simple format
            request = request.override(response_format=SimpleResponse)
        else:
            # Established conversation - use detailed format
            request = request.override(response_format=DetailedResponse)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[state_based_output]
    )
    ```

=== "스토어"

    Store에 있는 사용자 선호에 따라 출력 형식을 설정합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from pydantic import BaseModel, Field
    from typing import Callable
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    class VerboseResponse(BaseModel):
        """Verbose response with details."""
        answer: str = Field(description="Detailed answer")
        sources: list[str] = Field(description="Sources used")

    class ConciseResponse(BaseModel):
        """Concise response."""
        answer: str = Field(description="Brief answer")

    @wrap_model_call
    def store_based_output(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        """Select output format based on Store preferences."""
        user_id = request.runtime.context.user_id

        # Read from Store: get user's preferred response style
        store = request.runtime.store
        user_prefs = store.get(("preferences",), user_id)

        if user_prefs:
            style = user_prefs.value.get("response_style", "concise")
            if style == "verbose":
                request = request.override(response_format=VerboseResponse)
            else:
                request = request.override(response_format=ConciseResponse)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[store_based_output],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

=== "런타임 컨텍스트"

    사용자 역할이나 환경 같은 Runtime Context에 따라 출력 형식을 설정합니다.

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
    from pydantic import BaseModel, Field
    from typing import Callable

    @dataclass
    class Context:
        user_role: str
        environment: str

    class AdminResponse(BaseModel):
        """Response with technical details for admins."""
        answer: str = Field(description="Answer")
        debug_info: dict = Field(description="Debug information")
        system_status: str = Field(description="System status")

    class UserResponse(BaseModel):
        """Simple response for regular users."""
        answer: str = Field(description="Answer")

    @wrap_model_call
    def context_based_output(
        request: ModelRequest[Context],
        handler: Callable[[ModelRequest[Context]], ModelResponse]
    ) -> ModelResponse:
        """Select output format based on Runtime Context."""
        # Read from Runtime Context: user role and environment
        user_role = request.runtime.context.user_role
        environment = request.runtime.context.environment

        if user_role == "admin" and environment == "production":
            # Admins in production get detailed output
            request = request.override(response_format=AdminResponse)
        else:
            # Regular users get simple output
            request = request.override(response_format=UserResponse)

        return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[...],
        middleware=[context_based_output],
        context_schema=Context
    )

    # Invoke with runtime context
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What is the system status?"}]},
        context=Context(user_role="admin", environment="production")
    )
    ```

## 도구 컨텍스트

도구는 컨텍스트를 읽기도 하고 쓰기도 한다는 점에서 특별합니다.

가장 기본적인 경우 도구가 실행되면 LLM의 요청 매개변수를 받고 도구 메시지를 돌려줍니다. 도구가 작업을 수행하고 결과를 만듭니다.

도구는 모델이 작업을 수행하고 완료하는 데 필요한 중요한 정보를 가져올 수도 있습니다.

### 읽기

실제로 쓰이는 도구에는 대부분 LLM의 매개변수 외에도 더 많은 것이 필요합니다. 데이터베이스 쿼리를 위한 사용자 ID, 외부 서비스를 위한 API 키, 결정을 내리기 위한 현재 세션 상태가 필요합니다. 도구는 상태, 스토어, 런타임 컨텍스트에서 읽어 이 정보에 접근합니다.

=== "상태"

    State에서 읽어 현재 세션 정보를 확인합니다.

    ```python
    from langchain.tools import tool, ToolRuntime
    from langchain.agents import create_agent

    @tool
    def check_authentication(
        runtime: ToolRuntime
    ) -> str:
        """Check if user is authenticated."""
        # Read from State: check current auth status
        current_state = runtime.state
        is_authenticated = current_state.get("authenticated", False)

        if is_authenticated:
            return "User is authenticated"
        else:
            return "User is not authenticated"

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[check_authentication]
    )
    ```

=== "스토어"

    Store에서 읽어 저장된 사용자 선호에 접근합니다.

    ```python
    from dataclasses import dataclass
    from langchain.tools import tool, ToolRuntime
    from langchain.agents import create_agent
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    @tool
    def get_preference(
        preference_key: str,
        runtime: ToolRuntime[Context]
    ) -> str:
        """Get user preference from Store."""
        user_id = runtime.context.user_id

        # Read from Store: get existing preferences
        store = runtime.store
        existing_prefs = store.get(("preferences",), user_id)

        if existing_prefs:
            value = existing_prefs.value.get(preference_key)
            return f"{preference_key}: {value}" if value else f"No preference set for {preference_key}"
        else:
            return "No preferences found"

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[get_preference],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

=== "런타임 컨텍스트"

    Runtime Context에서 API 키와 사용자 ID 같은 설정을 읽습니다.

    ```python
    from dataclasses import dataclass
    from langchain.tools import tool, ToolRuntime
    from langchain.agents import create_agent

    @dataclass
    class Context:
        user_id: str
        api_key: str
        db_connection: str

    @tool
    def fetch_user_data(
        query: str,
        runtime: ToolRuntime[Context]
    ) -> str:
        """Fetch data using Runtime Context configuration."""
        # Read from Runtime Context: get API key and DB connection
        user_id = runtime.context.user_id
        api_key = runtime.context.api_key
        db_connection = runtime.context.db_connection

        # Use configuration to fetch data
        results = perform_database_query(db_connection, query, api_key)

        return f"Found {len(results)} results for user {user_id}"

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[fetch_user_data],
        context_schema=Context
    )

    # Invoke with runtime context
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Get my data"}]},
        context=Context(
            user_id="user_123",
            api_key="sk-...",
            db_connection="postgresql://..."
        )
    )
    ```

### 쓰기

도구 결과는 에이전트가 주어진 작업을 완료하는 데 도움이 될 수 있습니다. 도구는 결과를 모델에 직접 반환할 수도 있고, 이후 단계에서 중요한 컨텍스트를 사용할 수 있도록 에이전트의 메모리를 업데이트할 수도 있습니다.

=== "상태"

    Command를 사용해 State에 써서 세션별 정보를 추적합니다.

    ```python
    from langchain.tools import tool, ToolRuntime
    from langchain.agents import create_agent
    from langgraph.types import Command

    @tool
    def authenticate_user(
        password: str,
        runtime: ToolRuntime
    ) -> Command:
        """Authenticate user and update State."""
        # Perform authentication (simplified)
        if password == "correct":
            # Write to State: mark as authenticated using Command
            return Command(
                update={"authenticated": True},
            )
        else:
            return Command(update={"authenticated": False})

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[authenticate_user]
    )
    ```

=== "스토어"

    Store에 써서 세션에 걸쳐 데이터를 유지합니다.

    ```python
    from dataclasses import dataclass
    from langchain.tools import tool, ToolRuntime
    from langchain.agents import create_agent
    from langgraph.store.memory import InMemoryStore

    @dataclass
    class Context:
        user_id: str

    @tool
    def save_preference(
        preference_key: str,
        preference_value: str,
        runtime: ToolRuntime[Context]
    ) -> str:
        """Save user preference to Store."""
        user_id = runtime.context.user_id

        # Read existing preferences
        store = runtime.store
        existing_prefs = store.get(("preferences",), user_id)

        # Merge with new preference
        prefs = existing_prefs.value if existing_prefs else {}
        prefs[preference_key] = preference_value

        # Write to Store: save updated preferences
        store.put(("preferences",), user_id, prefs)

        return f"Saved preference: {preference_key} = {preference_value}"

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[save_preference],
        context_schema=Context,
        store=InMemoryStore()
    )
    ```

도구에서 상태, 스토어, 런타임 컨텍스트에 접근하는 포괄적인 예제는 [도구](tools.md)를 참고하세요.

## 수명 주기 컨텍스트

핵심 에이전트 단계 **사이**에서 일어나는 일을 제어합니다. 데이터 흐름을 가로채 요약, 가드레일, 로깅 같은 횡단 관심사를 구현합니다.

[모델 컨텍스트](#model-context)와 [도구 컨텍스트](#tool-context)에서 본 것처럼 [미들웨어](middleware/overview.md)는 컨텍스트 엔지니어링을 실용적으로 만드는 메커니즘입니다. 미들웨어를 사용하면 에이전트 수명 주기의 어느 단계에든 연결해 다음 중 하나를 할 수 있습니다.

1. **컨텍스트 업데이트하기**: 상태와 스토어를 수정해 변경 사항을 저장하거나, 대화 이력을 업데이트하거나, 통찰을 저장합니다
2. **수명 주기에서 점프하기**: 컨텍스트에 따라 에이전트 주기의 다른 단계로 이동합니다(예: 조건이 충족되면 도구 실행 건너뛰기, 수정된 컨텍스트로 모델 호출 반복하기)

![에이전트 루프의 미들웨어 훅](../../langchain/img/middleware_final.png.webp)

### 예제: 요약

가장 흔한 수명 주기 패턴 중 하나는 대화 이력이 너무 길어질 때 자동으로 압축하는 것입니다. [모델 컨텍스트](#messages)에서 본 일시적인 메시지 자르기와 달리, 요약은 **상태를 영속적으로 업데이트합니다**. 오래된 메시지를 이후 모든 턴에 저장되는 요약으로 영구히 대체합니다.

LangChain은 이를 위한 내장 미들웨어를 제공합니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import SummarizationMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[...],
    middleware=[
        SummarizationMiddleware(
            model="gpt-5.4-mini",
            trigger={"tokens": 4000},
            keep=("messages", 20),
        ),
    ],
)
```

대화가 토큰 한도를 초과하면 `SummarizationMiddleware`가 자동으로 다음을 수행합니다.

1. 별도의 LLM 호출로 오래된 메시지를 요약합니다
2. State에서 그 메시지들을 요약 메시지로 (영구히) 대체합니다
3. 컨텍스트를 위해 최근 메시지는 그대로 유지합니다

요약된 대화 이력은 영구히 업데이트됩니다. 이후 턴은 원래 메시지 대신 요약을 봅니다.

!!! note

    내장 미들웨어의 전체 목록, 사용할 수 있는 훅, 사용자 지정 미들웨어를 만드는 방법은 [미들웨어 문서](middleware/overview.md)를 참고하세요.

## 모범 사례

1. **간단하게 시작하세요**: 정적 프롬프트와 도구로 시작하고, 필요할 때만 동적 요소를 추가하세요
2. **점진적으로 테스트하세요**: 컨텍스트 엔지니어링 기능을 한 번에 하나씩 추가하세요
3. **성능을 모니터링하세요**: 모델 호출, 토큰 사용량, 지연 시간을 추적하세요
4. **내장 미들웨어를 사용하세요**: [`SummarizationMiddleware`](middleware/overview.md), [`LLMToolSelectorMiddleware`](middleware/overview.md) 등을 활용하세요
5. **컨텍스트 전략을 문서화하세요**: 어떤 컨텍스트를 왜 전달하는지 명확히 하세요
6. **일시적인 것과 영속적인 것을 이해하세요**: 모델 컨텍스트 변경은 일시적(호출별)이고, 수명 주기 컨텍스트 변경은 상태에 저장됩니다

## 관련 자료

- [컨텍스트 개념 개요](concepts/context.md): 컨텍스트 종류와 사용 시점 이해하기
- [미들웨어](middleware/overview.md): 미들웨어 전체 안내서
- [도구](tools.md): 도구 만들기와 컨텍스트 접근
- [메모리](concepts/memory.md): 단기 및 장기 메모리 패턴
- [에이전트](agents.md): 핵심 에이전트 개념
