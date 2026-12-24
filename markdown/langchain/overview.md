<!-- 원문: https://docs.langchain.com/oss/python/langchain/overview | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain 개요

LangChain은 최소한이면서 자유롭게 설정할 수 있는 에이전트 하네스인 create_agent를 제공합니다. 모델, 도구, 프롬프트, 미들웨어로 사용 사례에 꼭 맞는 에이전트를 구성하세요.

**에이전트 = 모델 + 하네스.** LangChain은 최소한이면서 자유롭게 설정할 수 있는 하네스인 `create_agent`를 제공합니다. 하네스는 모델 루프를 둘러싼 모든 것, 즉 프롬프트, 도구, 동작을 형성하는 미들웨어입니다. 기본 요소에서 시작해 사용 사례에 꼭 필요한 것을 구성하세요. [OpenAI, Anthropic, Google 등](https://docs.langchain.com/oss/python/integrations/providers/overview)을 지원합니다.

!!! tip

    **LangChain, LangGraph, Deep Agents 비교**

    인프라를 관리하지 않고 프로덕션 에이전트를 실행하고 싶다면 모든 것이 갖춰진 하네스(컨텍스트 압축, 가상 파일 시스템, 서브에이전트)를 제공하는 [LangSmith Managed Agents](https://docs.langchain.com/langsmith/managed-agents-overview)로 시작하세요. 또는 같은 Deep Agents 하네스를 사용하면서 최대한의 유연성을 얻으려면 [Deep Agents SDK](https://docs.langchain.com/oss/python/deepagents/overview#self-host-with-the-sdk)를 사용해 에이전트를 직접 호스팅하거나 사용자 지정 [Agent Server](https://docs.langchain.com/langsmith/agent-server)를 실행하세요. Deep Agents는 LangChain [에이전트](agents.md) 위에 만들어졌으며, 이 에이전트를 직접 사용할 수도 있습니다.

    사용 사례와 데이터에 쉽게 맞출 수 있는, 사용자 지정 범위가 넓은 하네스가 필요하면 [LangChain](agents.md)(`create_agent`)을 사용하세요.

    결정적 워크플로와 에이전트형 워크플로를 결합하는 고급 요구에는 저수준 오케스트레이션 프레임워크인 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)를 사용하세요.

    이 프레임워크 중 무엇으로 만든 에이전트든 추적, 디버깅, 평가에는 [LangSmith](https://docs.langchain.com/langsmith/observability)를 사용하세요. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요. 트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

!!! tip

    [`langchain-build-agent`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-build-agent) 스킬은 코딩 에이전트가 Deep Agents, LangGraph, LangChain 중에서 선택하고 현재 API를 사용하도록 돕습니다. 설치하려면 [LangSmith 스킬](https://docs.langchain.com/langsmith/skills)을 참고하세요.

## 에이전트 만들기

이 예제는 사용자 지정 도구가 있는 간단한 LangChain 에이전트를 만드는 방법을 보여 줍니다.

=== "OpenAI"

    ```python
    # pip install -qU langchain "langchain[openai]"
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Google Gemini"

    ```python
    # pip install -qU langchain "langchain[google-genai]"
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="google_genai:gemini-2.5-flash-lite",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Claude (Anthropic)"

    ```python
    # pip install -qU langchain "langchain[anthropic]"
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "OpenRouter"

    ```python
    # pip install -qU langchain langchain-openrouter
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="openrouter:anthropic/claude-sonnet-4-6",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Fireworks"

    ```python
    # pip install -qU langchain langchain-fireworks
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/qwen3p5-397b-a17b",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Baseten"

    ```python
    # pip install -qU langchain langchain-baseten
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Ollama"

    ```python
    # pip install -qU langchain langchain-ollama
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="ollama:devstral-2",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Azure"

    ```python
    # pip install -qU langchain "langchain[openai]"
    import os
    from langchain.agents import create_agent
    from langchain.chat_models import init_chat_model

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    model = init_chat_model(
        "azure_openai:gpt-6.1-sol",
        azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
    )
    agent = create_agent(
        model=model,
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "AWS Bedrock"

    ```python
    # pip install -qU langchain langchain-aws
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    # US cross-region inference profile; use global.anthropic.claude-sonnet-4-6 for worldwide routing.
    agent = create_agent(
        model="bedrock_converse:us.anthropic.claude-sonnet-4-6",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "HuggingFace"

    ```python
    # pip install -qU langchain "langchain[huggingface]"
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="huggingface:microsoft/Phi-3-mini-4k-instruct",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Vercel AI Gateway"

    ```python
    # pip install -qU langchain "langchain[openai]"
    import os
    from langchain.agents import create_agent
    from langchain.chat_models import init_chat_model

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    model = init_chat_model(
        "openai:anthropic/claude-sonnet-4-6",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )
    agent = create_agent(
        model=model,
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

LangChain으로 직접 에이전트와 애플리케이션을 만들기 시작하려면 [설치 안내](install.md)와 [빠른 시작 안내서](quickstart.md)를 참고하세요.

!!! tip

    [LangSmith](https://docs.langchain.com/langsmith/observability)로 요청을 추적하고, 에이전트 동작을 디버깅하고, 출력을 평가하세요. 시작하려면 `LANGSMITH_TRACING=true`와 API 키를 설정하세요.

## 핵심 이점

- **[표준 모델 인터페이스](models.md)**

    여러 제공자의 채팅 모델, 임베딩 등을 하나의 인터페이스로 사용합니다. 최소한의 코드 변경으로 모델을 전환하고, 요구 사항이 바뀌어도 애플리케이션의 이식성을 유지합니다.

- **[자유롭게 설정할 수 있는 하네스](agents.md)**

    최소한의 하네스인 `create_agent`로 시작해 미들웨어로 기능을 점진적으로 추가합니다. 가드레일과 재시도부터 라우팅과 사용자 지정 도구 정책까지 사용 사례에 필요한 것만 구성하세요.

- **[LangGraph 기반](https://docs.langchain.com/oss/python/langgraph/overview)**

    LangChain의 에이전트는 LangGraph 위에 만들어졌습니다. 덕분에 LangGraph의 지속 실행, 휴먼 인 더 루프 지원, 지속성 등을 활용할 수 있습니다.

- **[LangSmith로 디버깅](https://docs.langchain.com/langsmith/observability)**

    트레이스, 도구 호출, 상태 전환, 지연 시간을 한곳에서 살펴봅니다. 실행 데이터로 실패 유형을 찾고, 품질을 평가하고, 에이전트 동작을 개선하세요.
