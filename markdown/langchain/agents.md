<!-- 원문: https://docs.langchain.com/oss/python/langchain/agents | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트

LangChain 에이전트를 만듭니다. 에이전트는 작업이 완료될 때까지 루프에서 도구를 호출하는 모델이며, 프롬프트, 도구, 미들웨어로 이루어진 하네스가 그 동작을 형성합니다.

에이전트는 주어진 작업이 완료될 때까지 루프에서 도구를 호출하는 모델입니다.

![핵심 에이전트 루프 다이어그램](../../langchain/img/core_agent_loop.svg)

하네스는 그 루프를 둘러싼 모든 것, 즉 프롬프트, 도구, 모델의 동작을 형성하는 미들웨어입니다.

!!! note

    **에이전트 = 모델 + 하네스**

    하네스의 역할은 주어진 작업에 맞는 컨텍스트를 알맞은 시점에 모델에 전달하는 것입니다.

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 자유롭게 설정할 수 있는 하네스입니다. 가장 간단하게는 다음과 같이 만들 수 있습니다.

=== "Google"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=tools)
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="openai:gpt-6.1-sol", tools=tools)
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="anthropic:claude-sonnet-5", tools=tools)
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="openrouter:z-ai/glm-5.2", tools=tools)
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="fireworks:accounts/fireworks/models/glm-5p2", tools=tools)
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="baseten:zai-org/GLM-5.2", tools=tools)
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="ollama:north-mini-code-1.0", tools=tools)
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

    agent = create_agent(model=gateway_model, tools=tools)
    ```

여기에 더해 `model=`, `tools=`, `system_prompt=` 매개변수로 기본 사항을 직접 설정할 수 있습니다. 더 고급 기능이 필요하면 [미들웨어](#configure-the-harness)로 하네스를 확장하세요.

!!! tip

    [LangSmith Managed Agents](https://docs.langchain.com/langsmith/managed-agents-overview)는 `create_agent` 위에 만들어졌으며 계획, 파일 시스템 도구, 서브에이전트, 메모리처럼 흔히 유용한 기능이 이미 조립되어 있습니다. 같은 Deep Agents 하네스를 사용하면서 최대한의 유연성을 얻으려면 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 사용해 에이전트를 직접 호스팅하거나 사용자 지정 [Agent Server](https://docs.langchain.com/langsmith/agent-server)를 실행하세요. 더 작은 하네스를 직접 설정해야 하면 `create_agent`를 사용하세요.

## 핵심 구성 요소

![에이전트 모델과 하네스 구성 요소 다이어그램](../../langchain/img/agent_model_harness.svg)

### 모델

모델 식별자 문자열(`"provider:model"`)이나 초기화된 모델 인스턴스를 전달해 에이전트의 모델을 선택합니다. 매개변수, 제공자 설정, 동적 모델 선택은 [모델](models.md)을 참고하세요.

=== "Google"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=tools)
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="openai:gpt-6.1-sol", tools=tools)
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="anthropic:claude-sonnet-5", tools=tools)
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="openrouter:z-ai/glm-5.2", tools=tools)
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="fireworks:accounts/fireworks/models/glm-5p2", tools=tools)
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="baseten:zai-org/GLM-5.2", tools=tools)
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent

    agent = create_agent(model="ollama:north-mini-code-1.0", tools=tools)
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

    agent = create_agent(model=gateway_model, tools=tools)
    ```

### 도구

에이전트에 도구를 제공하려면 Python 콜러블, LangChain 도구, 도구 딕셔너리 중 무엇이든 전달하세요. 도구 정의, 컨텍스트 접근, 동적 도구 선택은 [도구](tools.md)를 참고하세요.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=[search])
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="openai:gpt-6.1-sol", tools=[search])
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="anthropic:claude-sonnet-5", tools=[search])
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="openrouter:z-ai/glm-5.2", tools=[search])
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="fireworks:accounts/fireworks/models/glm-5p2", tools=[search])
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="baseten:zai-org/GLM-5.2", tools=[search])
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model="ollama:north-mini-code-1.0", tools=[search])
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
    def search(query: str) -> str:
        """Search for information."""
        return f"Results for: {query}"

    agent = create_agent(model=gateway_model, tools=[search])
    ```

### 시스템 프롬프트

에이전트가 작업에 접근하는 방식을 정합니다. 시스템 프롬프트 매개변수는 문자열이나 `SystemMessage`를 받습니다. 런타임에 동적 프롬프트를 사용하려면 [미들웨어](middleware/overview.md)를 사용하세요.

=== "Google"

    ```python
    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "OpenAI"

    ```python
    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "Anthropic"

    ```python
    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "OpenRouter"

    ```python
    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "Fireworks"

    ```python
    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "Baseten"

    ```python
    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "Ollama"

    ```python
    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    agent = create_agent(
        model=gateway_model,
        tools=tools,
        system_prompt="You are a helpful assistant. Be concise and accurate.",
    )
    ```

### 구조화된 출력

`response_format=`을 사용해 에이전트에서 검증된 스키마를 반환합니다. 전략과 예제는 [구조화된 출력](structured-output.md)을 참고하세요.

=== "Google"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "OpenAI"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="openai:gpt-6.1-sol", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "Anthropic"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="anthropic:claude-sonnet-5", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "OpenRouter"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="openrouter:z-ai/glm-5.2", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "Fireworks"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="fireworks:accounts/fireworks/models/glm-5p2", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "Baseten"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="baseten:zai-org/GLM-5.2", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "Ollama"

    ```python
    from pydantic import BaseModel
    from langchain.agents import create_agent

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model="ollama:north-mini-code-1.0", tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from pydantic import BaseModel
    from langchain.agents import create_agent

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    class Answer(BaseModel):
        summary: str
        confidence: float

    agent = create_agent(model=gateway_model, tools=tools, response_format=Answer)
    result = agent.invoke({"messages": [{"role": "user", "content": "Summarize AI trends"}]})
    result["structured_response"]  # Answer(summary=..., confidence=...)
    ```

### 에이전트 상태

모든 에이전트는 [`AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState)를 통해 실행 컨텍스트를 관리합니다. 현재 대화 이력과, 도구 및 미들웨어에 필요한 사용자 지정 필드를 담는 타입이 지정된 딕셔너리입니다.

내장 필드는 다음과 같습니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `messages` | `list[BaseMessage]` | 현재 스레드의 전체 대화 이력. 추가 전용입니다. 새 메시지는 추가되며 대체되지 않습니다. |

`AgentState`는 모든 노드 방식 미들웨어 훅(`before_model`, `after_model` 등)의 타입 시그니처이기도 합니다. 훅은 현재 상태를 받으며, 상태에 다시 병합할 업데이트의 딕셔너리를 반환할 수 있습니다.

사용자 지정 필드(예: `user_id`나 카운터)를 추가하려면 `AgentState`의 서브클래스를 만들고 `state_schema=`를 통해 `create_agent`에 전달합니다.

=== "Google"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "OpenAI"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "Anthropic"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "OpenRouter"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "Fireworks"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "Baseten"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "Ollama"

    ```python hl_lines="12"
    from langchain.agents import AgentState, create_agent

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[],
        state_schema=MyState,
    )
    ```

=== "Vercel AI Gateway"

    ```python hl_lines="21"
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import AgentState, create_agent

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    class MyState(AgentState):
        user_id: str
        call_count: int

    agent = create_agent(
        model=gateway_model,
        tools=[],
        state_schema=MyState,
    )
    ```

자세한 내용, 예제, 미들웨어 수준의 상태 스키마는 [단기 메모리](short-term-memory.md#customizing-agent-memory)와 [사용자 지정 미들웨어](middleware/custom.md#state-updates)를 참고하세요.

## 호출

!!! tip

    [LangSmith](https://smith.langchain.com)로 이 루프의 각 단계를 추적하고, 도구 호출을 디버깅하고, 에이전트 출력을 평가하세요. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요. 트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

메시지로 에이전트를 호출할 수 있습니다. 내부적으로는 에이전트의 [`State`](https://docs.langchain.com/oss/python/langgraph/graph-api#state)에 업데이트를 전달합니다. 모든 에이전트의 상태에는 [메시지 시퀀스](https://docs.langchain.com/oss/python/langgraph/graph-api-state#messagesstate)가 있습니다. 에이전트를 호출하려면 새 메시지를 `thread_id`와 함께 전달해, 에이전트가 대화 이력을 저장하고 재개할 수 있게 합니다.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    agent = create_agent(
        model=gateway_model,
        tools=[],
        checkpointer=InMemorySaver(),
    )

    config = {"configurable": {"thread_id": str(uuid7())}}

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config=config,
    )

    # A follow-up turn on the same conversation: reuse the same thread_id to keep history
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What about tomorrow?"}]},
        config=config,
    )
    ```

- **[예제 트레이스 보기](https://smith.langchain.com/public/16e3e496-8e7c-4c9d-a82f-b8e403576206/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

!!! note

    `thread_id`로 대화 이력을 유지하려면 에이전트에 [체크포인터](long-term-memory.md)를 설정해야 합니다. [LangSmith Agent Server](https://docs.langchain.com/langsmith/agent-server#persistence)에 배포하면 체크포인터가 자동으로 제공됩니다. 로컬에서는 `create_agent(..., checkpointer=InMemorySaver())`처럼 명시적으로 전달하세요.

도구와 미들웨어에 실행별 설정(사용자 ID, API 키, 기능 플래그 등)도 전달해야 하면 `config`와 함께 `context`로 전달하세요. `context_schema`로 그 데이터의 형태를 정의하고 `runtime.context`로 접근합니다.

=== "Google"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "OpenAI"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "Anthropic"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "OpenRouter"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "Fireworks"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "Baseten"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "Ollama"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain_core.utils.uuid import uuid7
    from langgraph.checkpoint.memory import InMemorySaver

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @dataclass
    class Context:
        user_id: str

    agent = create_agent(
        model=gateway_model,
        tools=[],
        context_schema=Context,
        checkpointer=InMemorySaver(),
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]},
        config={"configurable": {"thread_id": str(uuid7())}},
        context=Context(user_id="user-123"),
    )
    ```

- **[예제 트레이스 보기](https://smith.langchain.com/public/c5b27b4b-cb13-49b8-b248-9b6e5eaeaab4/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

`thread_id`는 *대화*(메시지 이력, 체크포인트)의 범위를 정하고, `context`는 호출 시점에 도구와 미들웨어가 읽는 *실행별* 데이터를 전달합니다. 둘은 함께 전달하는 것이 일반적입니다. 자세한 내용은 [도구 컨텍스트](tools.md#context)와 [런타임](runtime.md)을 참고하세요.

## 스트리밍

`invoke`는 실행이 끝날 때 최종 응답을 반환합니다. 에이전트가 여러 도구를 호출하면 사용자에게는 완료 전에 진행 상황 업데이트가 필요한 경우가 많습니다. 스트리밍을 사용해 중간 메시지와 도구 활동을 발생하는 대로 보여 주세요.

```python
from langchain.messages import AIMessage, HumanMessage

for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "Search for AI news and summarize the findings"}]},
    stream_mode="values",
    version="v2",
):
    # Each chunk contains the full state at that point
    latest_message = chunk["data"]["messages"][-1]
    if latest_message.content:
        if isinstance(latest_message, HumanMessage):
            print(f"User: {latest_message.content}")
        elif isinstance(latest_message, AIMessage):
            print(f"Agent: {latest_message.content}")
    elif latest_message.tool_calls:
        print(f"Calling tools: {[tc['name'] for tc in latest_message.tool_calls]}")
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/71e18478-8e05-40d7-ad11-3c66170a8ca4/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

!!! tip

    스트리밍 모드, 이벤트 타입, UI 패턴은 [스트리밍](streaming.md)을 참고하세요.

## 하네스 설정하기

`create_agent`는 확장성이 뛰어납니다. 미들웨어는 사용자 지정을 위한 기본 요소입니다. 각 미들웨어는 한 가지 관심사를 처리하고, 에이전트 루프의 알맞은 시점에 연결되며, 다른 미들웨어와 자유롭게 조합됩니다. 사용 사례에 꼭 필요한 것만 사용하고 나머지는 건너뛰세요.

흔한 패턴은 일급 미들웨어로 미리 만들어져 있습니다. 그 밖의 것은 무엇이든 [사용자 지정 미들웨어](middleware/custom.md)로 만들 수 있습니다.

![범주별 에이전트 하네스 기능](../../langchain/img/agent_harness_capabilities.svg)

에이전트가 복잡한 작업을 맡게 되면 몇 가지 핵심 영역에서 지원이 필요합니다. 미들웨어 생태계는 다음을 제공합니다.

- **[실행 환경](#execution-environment)**

    도구, 파일 시스템, 샌드박스, 코드 실행

- **[컨텍스트 관리](#context-management)**

    요약, 메모리, 스킬, 프롬프트 캐싱

- **[계획과 위임](#planning-and-delegation)**

    병렬로 격리된 작업을 위한 할 일 목록과 서브에이전트

- **[내결함성](#fault-tolerance)**

    재시도, 폴백, 호출 한도

- **[가드레일](#guardrails)**

    PII 감지와 콘텐츠 제어

- **[조종](#steering)**

    영향이 큰 작업 전의 휴먼 인 더 루프 승인

!!! tip

    `create_deep_agent`는 오래 실행되는 코딩 및 조사 작업을 위해 이 스택을 미리 조립합니다(파일 시스템, 요약, 서브에이전트, 프롬프트 캐싱이 기본으로 포함됨). 미리 만들어진 전체 하네스는 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 참고하세요.

### 실행 환경

에이전트는 텍스트를 생성하는 데 그치지 않고 행동할 수 있을 때 특히 유용합니다. 실행 환경은 에이전트에 작업 공간을 제공합니다. 호출할 수 있는 도구, 턴에 걸쳐 파일을 읽고 쓰는 파일 시스템, 스크립트나 셸 명령을 실행하는 코드 실행이 여기에 해당합니다.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    agent = create_agent(
        model=gateway_model,
        tools=[search],
        middleware=[FilesystemMiddleware(backend=StateBackend())],
    )
    ```

[`FilesystemMiddleware`](https://reference.langchain.com/python/deepagents/middleware/filesystem/FilesystemMiddleware), [샌드박스](https://docs.langchain.com/oss/python/deepagents/sandboxes), [인터프리터](https://docs.langchain.com/oss/python/deepagents/interpreters)를 참고하세요.

!!! note

    이 예제는 `deepagents` 패키지에서 임포트합니다. 다음과 같이 설치하세요.

    === "pip"

        ```bash
        pip install deepagents
        ```

    === "uv"

        ```bash
        uv add deepagents
        ```

### 컨텍스트 관리

모든 모델 호출에는 고정된 컨텍스트 윈도가 있습니다. 에이전트가 실행되면서 그 윈도는 누적되는 이력, 도구 결과, 중간 단계로 채워집니다. 요약은 넘치기 전에 이력을 압축하고, 메모리는 시작할 때 영속적인 지시를 불러와 세션에 걸쳐 지식을 이어 가며, 스킬은 모든 것을 미리 불러오는 대신 필요할 때 도메인 지식을 제공합니다.

=== "Google"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "google_genai:gemini-4-hydrogen"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "openai:gpt-6.1-sol"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "anthropic:claude-sonnet-5"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "openrouter:z-ai/glm-5.2"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "fireworks:accounts/fireworks/models/glm-5p2"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "baseten:zai-org/GLM-5.2"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    backend = StateBackend()
    model = "ollama:north-mini-code-1.0"

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    backend = StateBackend()
    model = gateway_model

    agent = create_agent(
        model=model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            SummarizationMiddleware(model=model, backend=backend),
            MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
            SkillsMiddleware(backend=backend, sources=["./skills/"]),
        ],
    )
    ```

[`SummarizationMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/SummarizationMiddleware), [`MemoryMiddleware`](https://reference.langchain.com/python/deepagents/middleware/memory/MemoryMiddleware), [스킬](multi-agent/skills.md), [컨텍스트 엔지니어링](https://docs.langchain.com/oss/python/deepagents/context-engineering)을 참고하세요.

!!! note

    이 예제는 `deepagents` 패키지에서 임포트합니다. 다음과 같이 설치하세요.

    === "pip"

        ```bash
        pip install deepagents
        ```

    === "uv"

        ```bash
        uv add deepagents
        ```

### 계획과 위임

복잡한 작업은 하나의 컨텍스트 윈도로 처리할 수 있는 범위를 넘는 경우가 많습니다. 위임을 사용하면 주 에이전트가 작업을 조각으로 나누고, 각자 격리된 컨텍스트에서 실행되는 서브에이전트에 넘기고, 실행이 아닌 조율에 집중할 수 있습니다. 작업은 병렬로 실행될 수 있고 주 에이전트의 컨텍스트는 깔끔하게 유지됩니다.

=== "Google"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents.backends import StateBackend
    from deepagents.middleware import FilesystemMiddleware
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.agents.middleware import TodoListMiddleware
    from langchain.tools import tool

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    backend = StateBackend()

    agent = create_agent(
        model=gateway_model,
        tools=[search],
        middleware=[
            FilesystemMiddleware(backend=backend),
            TodoListMiddleware(),
            SubAgentMiddleware(
                backend=backend,
                subagents=[
                    {
                        "name": "researcher",
                        "description": "Searches and returns a structured summary.",
                        "system_prompt": "Use the search tool to research the question and summarize key points.",
                        "tools": [search],
                        "model": "anthropic:claude-sonnet-4-6",
                        "middleware": [],
                    }
                ],
            ),
        ],
    )
    ```

[서브에이전트](multi-agent/subagents.md)를 참고하세요.

!!! note

    이 예제는 `deepagents` 패키지에서 임포트합니다. 다음과 같이 설치하세요.

    === "pip"

        ```bash
        pip install deepagents
        ```

    === "uv"

        ```bash
        uv add deepagents
        ```

### 에이전트 이름 지정하기

선택적으로 에이전트에 식별자를 사용할 수 있습니다. [다중 에이전트](multi-agent/index.md) 시스템에서 에이전트를 서브그래프로 넣을 때 특히 유용합니다.

=== "Google"

    ```python
    agent = create_agent(model="google_genai:gemini-4-hydrogen", tools=tools, name="research_assistant")
    ```

=== "OpenAI"

    ```python
    agent = create_agent(model="openai:gpt-6.1-sol", tools=tools, name="research_assistant")
    ```

=== "Anthropic"

    ```python
    agent = create_agent(model="anthropic:claude-sonnet-5", tools=tools, name="research_assistant")
    ```

=== "OpenRouter"

    ```python
    agent = create_agent(model="openrouter:z-ai/glm-5.2", tools=tools, name="research_assistant")
    ```

=== "Fireworks"

    ```python
    agent = create_agent(model="fireworks:accounts/fireworks/models/glm-5p2", tools=tools, name="research_assistant")
    ```

=== "Baseten"

    ```python
    agent = create_agent(model="baseten:zai-org/GLM-5.2", tools=tools, name="research_assistant")
    ```

=== "Ollama"

    ```python
    agent = create_agent(model="ollama:north-mini-code-1.0", tools=tools, name="research_assistant")
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    agent = create_agent(model=gateway_model, tools=tools, name="research_assistant")
    ```

### 내결함성

프로덕션의 에이전트는 속도 제한, 모델 타임아웃, 일시적인 API 오류처럼 개발 중에는 좀처럼 나타나지 않는 실패를 겪습니다. 내결함성 미들웨어는 이를 인프라 수준에서 처리하므로 도구와 비즈니스 로직의 모든 호출을 try/catch로 감쌀 필요가 없습니다.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware, ToolRetryMiddleware
    from langchain.tools import tool

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model=gateway_model,
        tools=[search],
        middleware=[
            ModelRetryMiddleware(max_retries=3),
            ToolRetryMiddleware(max_retries=2),
        ],
    )
    ```

[`ModelRetryMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_retry/ModelRetryMiddleware), [`ToolRetryMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/tool_retry/ToolRetryMiddleware), [미리 만들어진 미들웨어](middleware/built-in.md)를 참고하세요.

다른 한도가 없으면 도구를 계속 호출하는 에이전트는 재귀 한도에서만 멈춥니다. `create_agent`는 이 한도를 9,999단계로 설정합니다. 프로덕션 에이전트에서는 호출 설정에 더 낮은 `recursion_limit`를 전달하거나, [`ModelCallLimitMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_call_limit/ModelCallLimitMiddleware)로 모델 호출 수를 제한하세요.

### 가드레일

어떤 정책은 프롬프트에 둘 수 없으며, 모델이 무엇을 하든 결정적으로 강제해야 합니다. 가드레일은 에이전트 루프를 흐르는 데이터를 가로채, 도구 결과가 모델의 컨텍스트에 도달하기 전에 규정 준수 규칙이나 콘텐츠 정책을 적용합니다.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain.agents.middleware import PIIMiddleware
    from langchain.tools import tool

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model=gateway_model,
        tools=[search],
        middleware=[PIIMiddleware("email")],
    )
    ```

[`PIIMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/pii/PIIMiddleware), [미리 만들어진 미들웨어](middleware/built-in.md)를 참고하세요.

### 조종

완전한 자율성이 항상 적절하지는 않습니다. 조종(steering)을 사용하면 에이전트를 재구성하지 않고도 파괴적인 쓰기, 비용이 큰 API 호출, 판단이 필요한 작업 전 등 특정 결정 지점에 사람을 배치할 수 있습니다. 에이전트가 일시 정지해 기다리고, 사람이 승인하거나 수정하거나 거부하면 실행이 계속됩니다.

=== "Google"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "OpenAI"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "Anthropic"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def search(query: str) -> str:
        """Search for a query and return a short summary."""
        return f"Search results for: {query}"

    agent = create_agent(
        model=gateway_model,
        tools=[search],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"write_file": True})],
    )
    ```

[`HumanInTheLoopMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HumanInTheLoopMiddleware), [휴먼 인 더 루프](human-in-the-loop.md)를 참고하세요.

### 미들웨어 자료

- **[미들웨어 개요](middleware/overview.md)**

    미들웨어 스택의 작동 방식과 훅이 실행되는 시점

- **[미리 만들어진 미들웨어](middleware/built-in.md)**

    설정 예제가 있는 전체 레퍼런스

- **[사용자 지정 미들웨어](middleware/custom.md)**

    비즈니스 로직, PII 제거 등을 위한 훅 직접 작성하기
