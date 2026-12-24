<!-- 원문: https://docs.langchain.com/langsmith/deploy-other-frameworks | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 다른 프레임워크 배포하기

Claude Agent SDK, Strands, CrewAI, AutoGen 및 기타 프레임워크로 만든 에이전트를 LangSmith Agent Server에 배포합니다.

이 가이드는 LangGraph 밖에서 만든 에이전트(Claude Agent SDK, Strands, CrewAI, AutoGen 등)를 [LangSmith Agent Server](agent-server.md)에 배포하는 방법을 [LangSmith Observability](observability.md)용 추적을 포함해 설명합니다. Agent Server가 이러한 에이전트를 실행할 수 있도록 [Functional API](https://docs.langchain.com/oss/python/langgraph/functional-api)로 감싸는 과정을 안내합니다. Functional API 개념(엔트리포인트, 태스크, 체크포인팅, 재개 규칙)은 [Functional API 개요](https://docs.langchain.com/oss/python/langgraph/functional-api)를 참고하세요.

LangSmith Agent Server는 어떤 프레임워크든 실행합니다. Deep Agents, LangChain, LangGraph로 만들지 않은 에이전트는 [`deployments-wrap-sdk`](https://pypi.org/project/deployments-wrap-sdk/) 패키지(Google ADK)나 LangGraph Functional API(Claude Agent SDK, Strands, CrewAI, AutoGen 및 기타 라이브러리)를 사용해 배포하세요.

!!! tip

    새로 만든다면 [LangSmith Managed Agents](managed-agents-overview.md)를 고려해 보세요. 계획을 세우고, 도구를 사용하고, 서브에이전트에 위임하고, 긴 시간에 걸쳐 작업하는 에이전트를 위한 관리형 오픈 소스 하네스입니다. 같은 Deep Agents 하네스를 사용하면서 최대한의 유연성이 필요하다면 [Deep Agents SDK](https://docs.langchain.com/oss/python/deepagents/overview#self-host-with-the-sdk)를 사용해 에이전트를 직접 호스팅하거나 사용자 지정 [Agent Server](agent-server.md)를 실행하세요.

## 지원되는 프레임워크

이 가이드에는 다음 프레임워크의 전체 예제가 있습니다. 각 예제는 [Agent Server](agent-server.md)가 제공할 수 있는 LangGraph 호환 그래프를 `agent.py`에서 내보냅니다.

- [Claude Agent SDK](#general-deployment-pattern)
- [Strands Agents](#general-deployment-pattern)
- [CrewAI](#general-deployment-pattern)
- [AutoGen](#general-deployment-pattern)

!!! note

    사용하는 프레임워크가 보이지 않나요? Functional API는 모든 호출 가능 객체를 받으므로 다음 예제에 나온 것과 같은 패턴을 어떤 에이전트 라이브러리에든 적용할 수 있습니다. 에이전트의 진입점을 `@task`와 `@entrypoint`로 감싼 다음 배포하세요.

## Functional API가 동작하는 방식

Functional API로 감싼 에이전트에 대한 실행이 Agent Server에 도착하면 다음과 같이 진행됩니다.

1. 플랫폼이 실행 입력과 같은 스레드의 이전 턴에서 저장된 상태(`previous` 인수로 전달됨)로 `@entrypoint` 데코레이터가 붙은 `agent` 함수를 호출합니다.
2. 엔트리포인트가 `@task` 데코레이터가 붙은 함수를 호출하고, 이 함수는 프레임워크 에이전트(Claude Agent SDK, Strands, CrewAI, AutoGen 또는 다른 라이브러리)에 위임합니다.
3. 엔트리포인트가 `entrypoint.final(value=..., save=...)`를 반환합니다. `value`는 이번 턴의 응답이고, `save`는 다음 턴에서 `previous`로 사용되는 체크포인트 상태입니다.
4. Agent Server가 체크포인트를 영구 저장하고, 지원되는 경우 부분 출력을 스트리밍하며, 추적이 구성되어 있으면 트레이스를 기록합니다.

이 패턴은 프레임워크의 실행 의미를 유지하면서 내구성 있는 실행, 다중 스레드 영속성, 스트리밍 엔드포인트, LangSmith 관측 가능성 같은 표준 Agent Server 기능을 제공합니다.

## 사전 준비 사항

프레임워크와 관계없이 다음이 필요합니다.

* Functional API 프레임워크에는 Python 3.10 이상(Strands Agents는 Python 3.9 이상 지원)
* [LangSmith API 키](create-account-api-key.md)

## 일반적인 배포 패턴

각 프레임워크에서 같은 단계를 따릅니다. 각 단계의 탭에서 스택을 선택하고, 코드 조각을 하나의 모듈(예: `agent.py`)로 합친 다음, `@entrypoint` 데코레이터가 붙은 함수를 `agent`라는 모듈 수준 변수로 내보냅니다. [전체 예제](#end-to-end-example) 섹션에 복사할 수 있는 완전한 파일이 있습니다.

1. **의존성 설치하기**

    프레임워크용 Python 패키지와 LangGraph, LangSmith를 설치합니다.

    === "Claude Agent SDK"

        [Claude Agent SDK](https://docs.claude.com/en/api/agent-sdk/overview)의 경우:

        ```bash
        pip install "langsmith[claude-agent-sdk]" langgraph "langgraph-cli[inmem]"
        ```

        환경에 `ANTHROPIC_API_KEY`를 설정합니다. Anthropic API 키는 [Claude 콘솔](https://claude.ai/login)을 참고하세요.

    === "Strands Agents"

        [Strands Agents](https://strandsagents.com/docs/)의 경우:

        ```bash
        pip install strands-agents strands-agents-tools langgraph "langsmith[strands-agents]" "langgraph-cli[inmem]"
        ```

        모델 제공자로 Amazon Bedrock을 사용한다면 AWS 자격 증명을 구성합니다.

    === "CrewAI"

        [CrewAI](https://docs.crewai.com/)의 경우:

        ```bash
        pip install crewai langgraph langsmith opentelemetry-instrumentation-crewai opentelemetry-instrumentation-openai "langgraph-cli[inmem]"
        ```

        환경에 LLM 제공자 자격 증명을 설정합니다(예: OpenAI 기반 모델을 사용한다면 `OPENAI_API_KEY`).

    === "AutoGen"

        [AutoGen](https://microsoft.github.io/autogen/)의 경우:

        ```bash
        pip install autogen-agentchat autogen-ext langgraph langsmith opentelemetry-instrumentation-openai "langgraph-cli[inmem]"
        ```

        환경에 `OPENAI_API_KEY`(또는 모델 제공자 자격 증명)를 설정합니다.

2. **에이전트 정의하기**

    LangSmith 밖에서 하던 것과 똑같이 원하는 프레임워크로 에이전트를 만듭니다.

    === "Claude Agent SDK"

        ```python
        from claude_agent_sdk import ClaudeAgentOptions

        options = ClaudeAgentOptions(
            model="claude-sonnet-5-5",
            system_prompt="You are a helpful assistant.",
        )
        ```

    === "Strands Agents"

        ```python
        from strands import Agent

        strands_agent = Agent(
            system_prompt="You are a helpful assistant.",
            model="us.anthropic.claude-sonnet-4-20250514-v1:0",
        )
        ```

    === "CrewAI"

        ```python
        from crewai import Agent as CrewAgent, Crew, Task

        researcher = CrewAgent(role="Researcher", goal="Research a topic", backstory="Expert researcher.")
        crew = Crew(
            agents=[researcher],
            tasks=[Task(description="{topic}", agent=researcher, expected_output="A short report.")],
        )
        ```

    === "AutoGen"

        ```python
        from autogen_agentchat.agents import AssistantAgent
        from autogen_ext.models.openai import OpenAIChatCompletionClient

        assistant = AssistantAgent(
            name="assistant",
            model_client=OpenAIChatCompletionClient(model="gpt-6.1-sol"),
        )
        ```

3. **Functional API로 감싸기**

    `@entrypoint` 데코레이터가 붙은 `agent`라는 함수로 에이전트를 노출합니다. 그 안에서 프레임워크를 호출하는 작업 단위에 `@task`를 사용합니다. `entrypoint.final()`을 사용해 응답을 반환하고 같은 스레드의 턴 사이에 대화 기록을 영구 저장합니다.

    === "Claude Agent SDK"

        ```python
        import operator

        from claude_agent_sdk import ClaudeSDKClient
        from langgraph.func import entrypoint, task

        @task
        async def invoke_claude(prompt: str) -> str:
            async with ClaudeSDKClient(options=options) as client:
                await client.query(prompt)
                chunks: list[str] = []
                async for message in client.receive_response():
                    chunks.append(str(message))
                return "\n".join(chunks)

        @entrypoint()
        async def agent(messages: list[dict], previous: list[dict] | None = None):
            history = operator.add(previous or [], messages)
            prompt = history[-1]["content"]
            response = await invoke_claude(prompt)
            new_message = {"role": "assistant", "content": response}
            return entrypoint.final(
                value=[new_message],
                save=operator.add(history, [new_message]),
            )
        ```

    === "Strands Agents"

        ```python
        import operator

        from langgraph.func import entrypoint, task
        from strands.types.content import Message

        @task
        def invoke_strands(messages: list[Message]):
            result = strands_agent(messages)
            return [result.message]

        @entrypoint()
        def agent(messages: list[Message], previous: list[Message] | None = None):
            messages = operator.add(previous or [], messages)
            response = invoke_strands(messages).result()
            return entrypoint.final(value=response, save=operator.add(messages, response))
        ```

    === "CrewAI"

        ```python
        import operator

        from langgraph.func import entrypoint, task

        @task
        def run_crew(topic: str) -> str:
            return str(crew.kickoff(inputs={"topic": topic}))

        @entrypoint()
        def agent(messages: list[dict], previous: list[dict] | None = None):
            history = operator.add(previous or [], messages)
            response = run_crew(history[-1]["content"]).result()
            new_message = {"role": "assistant", "content": response}
            return entrypoint.final(value=[new_message], save=operator.add(history, [new_message]))
        ```

    === "AutoGen"

        ```python
        import operator

        from langgraph.func import entrypoint, task

        @task
        async def invoke_autogen(prompt: str) -> str:
            result = await assistant.run(task=prompt)
            return result.messages[-1].content

        @entrypoint()
        async def agent(messages: list[dict], previous: list[dict] | None = None):
            history = operator.add(previous or [], messages)
            response = await invoke_autogen(history[-1]["content"])
            new_message = {"role": "assistant", "content": response}
            return entrypoint.final(value=[new_message], save=operator.add(history, [new_message]))
        ```

4. **추적 구성하기**

    프레임워크의 네이티브 트레이스를 LangSmith로 전달합니다. 에이전트를 만들거나 호출하기 전에 애플리케이션 시작 시 추적 설정을 한 번 호출합니다.

    === "Claude Agent SDK"

        ```python
        from langsmith.integrations.claude_agent_sdk import configure_claude_agent_sdk

        configure_claude_agent_sdk()
        ```

        전체 설정 방법은 [Claude Agent SDK 애플리케이션 추적하기](trace-claude-agent-sdk.md)를 참고하세요.

    === "Strands Agents"

        [LangSmith API 키](create-account-api-key.md)와 프로젝트 이름을 설정합니다. Amazon Bedrock을 사용한다면 AWS 자격 증명도 구성합니다.

        ```python
        from langsmith.integrations.strands_agents import setup_langsmith_telemetry

        setup_langsmith_telemetry()
        ```

        !!! note

            [LangSmith를 셀프 호스팅](self-hosted.md)한다면 배포에 맞게 OpenTelemetry OTLP 엔드포인트와 헤더를 구성하세요. [Strands Agents 애플리케이션 추적하기](trace-with-strands-agents.md)를 참고하세요.

        !!! note

            Strands의 OTel 추적에는 동기 코드가 포함되어 있습니다. Agent Server에 배포할 때 `BG_JOB_ISOLATED_LOOPS=true`를 설정해야 할 수 있습니다. [`BG_JOB_ISOLATED_LOOPS`](env-var-cloud.md#bg_job_isolated_loops)를 참고하세요.

        전체 설정 방법은 [Strands Agents 애플리케이션 추적하기](trace-with-strands-agents.md)를 참고하세요.

    === "CrewAI"

        CrewAI 및 OpenAI 인스트루멘터와 함께 LangSmith 스팬 프로세서를 등록합니다.

        ```python
        from langsmith.integrations.otel import OtelSpanProcessor
        from opentelemetry import trace
        from opentelemetry.instrumentation.crewai import CrewAIInstrumentor
        from opentelemetry.instrumentation.openai import OpenAIInstrumentor
        from opentelemetry.sdk.trace import TracerProvider

        current_provider = trace.get_tracer_provider()
        if isinstance(current_provider, TracerProvider):
            tracer_provider = current_provider
        else:
            tracer_provider = TracerProvider()
            trace.set_tracer_provider(tracer_provider)

        tracer_provider.add_span_processor(OtelSpanProcessor())
        CrewAIInstrumentor().instrument(tracer_provider=tracer_provider)
        OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
        ```

        전체 설정 방법은 [CrewAI 애플리케이션 추적하기](trace-with-crewai.md)를 참고하세요.

    === "AutoGen"

        OpenAI 인스트루멘터와 함께 LangSmith 스팬 프로세서를 등록합니다.

        ```python
        from langsmith.integrations.otel import OtelSpanProcessor
        from opentelemetry import trace
        from opentelemetry.instrumentation.openai import OpenAIInstrumentor
        from opentelemetry.sdk.trace import TracerProvider

        tracer_provider = TracerProvider()
        tracer_provider.add_span_processor(OtelSpanProcessor())
        trace.set_tracer_provider(tracer_provider)
        OpenAIInstrumentor().instrument()
        ```

        전체 설정 방법은 [AutoGen 애플리케이션 추적하기](trace-with-autogen.md)를 참고하세요.

## 전체 예제

다음 예제는 에이전트 정의, Functional API 감싸기, 추적 설정, `agent` 심볼 내보내기를 하나의 `agent.py` 파일로 합칩니다. 사용하는 프레임워크의 탭을 선택하세요.

=== "Claude Agent SDK"

    ```python title="agent.py"
    import operator

    from claude_agent_sdk import ClaudeAgentOptions, ClaudeSDKClient
    from langgraph.func import entrypoint, task
    from langsmith.integrations.claude_agent_sdk import configure_claude_agent_sdk

    configure_claude_agent_sdk()

    options = ClaudeAgentOptions(
        model="claude-sonnet-5-5",
        system_prompt="You are a helpful assistant.",
    )

    @task
    async def invoke_claude(prompt: str) -> str:
        async with ClaudeSDKClient(options=options) as client:
            await client.query(prompt)
            chunks: list[str] = []
            async for message in client.receive_response():
                chunks.append(str(message))
            return "\n".join(chunks)

    @entrypoint()
    async def agent(messages: list[dict], previous: list[dict] | None = None):
        history = operator.add(previous or [], messages)
        prompt = history[-1]["content"]
        response = await invoke_claude(prompt)
        new_message = {"role": "assistant", "content": response}
        return entrypoint.final(
            value=[new_message],
            save=operator.add(history, [new_message]),
        )
    ```

=== "Strands Agents"

    ```python title="agent.py"
    import operator

    from langgraph.func import entrypoint, task
    from langsmith.integrations.strands_agents import setup_langsmith_telemetry
    from strands import Agent
    from strands.types.content import Message

    setup_langsmith_telemetry()

    strands_agent = Agent(
        system_prompt="You are a helpful assistant.",
        model="us.anthropic.claude-sonnet-4-20250514-v1:0",
    )

    @task
    def invoke_strands(messages: list[Message]):
        result = strands_agent(messages)
        return [result.message]

    @entrypoint()
    def agent(messages: list[Message], previous: list[Message] | None = None):
        messages = operator.add(previous or [], messages)
        response = invoke_strands(messages).result()
        return entrypoint.final(value=response, save=operator.add(messages, response))
    ```

=== "CrewAI"

    ```python title="agent.py"
    import operator

    from crewai import Agent as CrewAgent, Crew, Task
    from langgraph.func import entrypoint, task
    from langsmith.integrations.otel import OtelSpanProcessor
    from opentelemetry import trace
    from opentelemetry.instrumentation.crewai import CrewAIInstrumentor
    from opentelemetry.instrumentation.openai import OpenAIInstrumentor
    from opentelemetry.sdk.trace import TracerProvider

    current_provider = trace.get_tracer_provider()
    if isinstance(current_provider, TracerProvider):
        tracer_provider = current_provider
    else:
        tracer_provider = TracerProvider()
        trace.set_tracer_provider(tracer_provider)

    tracer_provider.add_span_processor(OtelSpanProcessor())
    CrewAIInstrumentor().instrument(tracer_provider=tracer_provider)
    OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)

    researcher = CrewAgent(role="Researcher", goal="Research a topic", backstory="Expert researcher.")
    crew = Crew(
        agents=[researcher],
        tasks=[Task(description="{topic}", agent=researcher, expected_output="A short report.")],
    )

    @task
    def run_crew(topic: str) -> str:
        return str(crew.kickoff(inputs={"topic": topic}))

    @entrypoint()
    def agent(messages: list[dict], previous: list[dict] | None = None):
        history = operator.add(previous or [], messages)
        response = run_crew(history[-1]["content"]).result()
        new_message = {"role": "assistant", "content": response}
        return entrypoint.final(value=[new_message], save=operator.add(history, [new_message]))
    ```

=== "AutoGen"

    ```python title="agent.py"
    import operator

    from autogen_agentchat.agents import AssistantAgent
    from autogen_ext.models.openai import OpenAIChatCompletionClient
    from langgraph.func import entrypoint, task
    from langsmith.integrations.otel import OtelSpanProcessor
    from opentelemetry import trace
    from opentelemetry.instrumentation.openai import OpenAIInstrumentor
    from opentelemetry.sdk.trace import TracerProvider

    tracer_provider = TracerProvider()
    tracer_provider.add_span_processor(OtelSpanProcessor())
    trace.set_tracer_provider(tracer_provider)
    OpenAIInstrumentor().instrument()

    assistant = AssistantAgent(
        name="assistant",
        model_client=OpenAIChatCompletionClient(model="gpt-6.1-sol"),
    )

    @task
    async def invoke_autogen(prompt: str) -> str:
        result = await assistant.run(task=prompt)
        return result.messages[-1].content

    @entrypoint()
    async def agent(messages: list[dict], previous: list[dict] | None = None):
        history = operator.add(previous or [], messages)
        response = await invoke_autogen(history[-1]["content"])
        new_message = {"role": "assistant", "content": response}
        return entrypoint.final(value=[new_message], save=operator.add(history, [new_message]))
    ```

모든 예제에서 두 가지가 필수입니다.

1. 모듈 범위에서 **`@entrypoint` 데코레이터가 붙은 함수를 `agent`로 내보냅니다**. Agent Server는 그래프를 제공할 때 이 심볼을 가져옵니다.
2. 같은 스레드의 턴 사이에 대화 상태가 유지되도록 **`save` 인수와 함께 `entrypoint.final()`을 반환합니다**.

## 프로젝트 구성

배포할 수 있는 프로젝트에는 다음 파일이 필요합니다.

```
my-agent/
├── agent.py              # exports the agent graph
├── langgraph.json        # Agent Server config
├── pyproject.toml        # Python dependencies
└── .env                  # Provider credentials and LangSmith variables
```

[`langgraph.json`](application-structure.md#configuration-file-concepts)은 Agent Server가 내보낸 심벌을 가리키게 합니다.

=== "Claude Agent SDK"

    ```json title="langgraph.json"
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "claude_agent": "./agent.py:agent"
      },
      "env": ".env"
    }
    ```

    ```toml title="pyproject.toml"
    [project]
    name = "my-claude-agent"
    version = "0.0.1"
    requires-python = ">=3.10"
    dependencies = [
        "langsmith[claude-agent-sdk]>=0.3.0",
        "langgraph>=0.4.0",
    ]
    ```

    ```bash title=".env"
    LANGSMITH_API_KEY=your-langsmith-api-key
    LANGSMITH_TRACING=true
    ANTHROPIC_API_KEY=your-anthropic-api-key
    ```

=== "Strands Agents"

    ```json title="langgraph.json"
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "strands_agent": "./agent.py:agent"
      },
      "env": ".env"
    }
    ```

    ```toml title="pyproject.toml"
    [project]
    name = "my-strands-agent"
    version = "0.0.1"
    requires-python = ">=3.9"
    dependencies = [
        "strands-agents>=0.1.0",
        "strands-agents-tools>=0.1.0",
        "langsmith[strands-agents]>=0.3.0",
        "langgraph>=0.4.0",
    ]
    ```

    ```bash title=".env"
    LANGSMITH_API_KEY=your-langsmith-api-key
    LANGSMITH_TRACING=true
    OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://api.smith.langchain.com/otel/v1/traces
    OTEL_EXPORTER_OTLP_HEADERS=x-api-key=your-langsmith-api-key,Langsmith-Project=<environment-tracer-session-name>
    AWS_REGION=your-aws-region
    AWS_PROFILE=your-aws-profile
    ```

    `OTEL_EXPORTER_OTLP_HEADERS`에서 `Langsmith-Project` 헤더의 `<environment-tracer-session-name>`을 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 바꿉니다.

=== "CrewAI"

    ```json title="langgraph.json"
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "crewai_agent": "./agent.py:agent"
      },
      "env": ".env"
    }
    ```

    ```toml title="pyproject.toml"
    [project]
    name = "my-crewai-agent"
    version = "0.0.1"
    requires-python = ">=3.10"
    dependencies = [
        "crewai>=0.100.0",
        "langgraph>=0.4.0",
        "langsmith>=0.3.0",
        "opentelemetry-instrumentation-crewai>=0.1.0",
        "opentelemetry-instrumentation-openai>=0.1.0",
    ]
    ```

    ```bash title=".env"
    LANGSMITH_API_KEY=your-langsmith-api-key
    OPENAI_API_KEY=your-openai-api-key
    ```

=== "AutoGen"

    ```json title="langgraph.json"
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "autogen_agent": "./agent.py:agent"
      },
      "env": ".env"
    }
    ```

    ```toml title="pyproject.toml"
    [project]
    name = "my-autogen-agent"
    version = "0.0.1"
    requires-python = ">=3.10"
    dependencies = [
        "autogen-agentchat>=0.4.0",
        "autogen-ext>=0.4.0",
        "langgraph>=0.4.0",
        "langsmith>=0.3.0",
        "opentelemetry-instrumentation-openai>=0.1.0",
    ]
    ```

    ```bash title=".env"
    LANGSMITH_API_KEY=your-langsmith-api-key
    OPENAI_API_KEY=your-openai-api-key
    ```

## 의존성 설치하기

프로젝트 디렉터리에서 다음을 실행합니다.

```bash
pip install -e .
```

## 추적 활성화하기

[프로젝트 구조](#project-layout)에 있는 프레임워크별 `.env` 템플릿을 사용합니다. `langgraph.json`에 `"env": ".env"`가 설정되어 있으면 Agent Server가 이 파일을 불러옵니다.

그 파일에 LangSmith API 키와 프레임워크 제공자 자격 증명을 설정합니다. Claude Agent SDK와 Strands Agents에서는 `LANGSMITH_TRACING=true`도 설정합니다. CrewAI와 AutoGen에서는 `agent.py`에서 `OtelSpanProcessor()`와 프레임워크 인스트루멘터로 추적이 활성화되므로 `LANGSMITH_API_KEY`만 설정합니다.

LangSmith는 모든 배포를 [배포가 바인딩된 에이전트 환경](deploy-to-agent-environment.md)으로 추적하므로 추적 대상을 직접 설정하지 않습니다. Strands Agents는 대신 OTLP 익스포터로 트레이스를 보내므로 `OTEL_EXPORTER_OTLP_HEADERS`의 `Langsmith-Project`를 그 환경의 `tracer_session_name`으로 설정합니다. 값을 찾으려면 [프로젝트 이름이 필요한 통합 구성하기](create-an-agent.md#use-an-environment-project)를 참고하세요.

[트레이스](observability.md)는 [LangSmith UI](https://smith.langchain.com)에서 에이전트 호출, 도구 호출, LLM 상호작용을 보여 줍니다. 프레임워크별 추적 옵션은 [추적 구성하기](#deploy-other-frameworks)의 링크를 참고하세요.

## 로컬에서 실행하기

`langgraph dev`는 같은 `.env` 파일을 불러오지만, 로컬 실행은 배포처럼 에이전트 환경에 바인딩되지 않습니다. 로컬 트레이스가 에이전트의 Local 환경으로 가도록 셸에서 [에이전트 주소 지정](log-traces-to-agent.md)을 내보내세요. `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`는 `.env`에 넣지 마세요. `langgraph deploy`가 그 파일을 업로드하며 이 변수들이 배포의 에이전트 환경과 [충돌](log-traces-to-agent.md#remove-conflicting-destination-settings)하기 때문입니다.

```bash
export LANGSMITH_AGENT_ID=<your-agent-id>
export LANGSMITH_AGENT_ENVIRONMENT=local
```

에이전트 변수가 없으면 Claude Agent SDK, CrewAI, AutoGen의 로컬 트레이스가 에이전트에 도달하지 않습니다. Strands Agents는 `.env`의 OTLP 헤더로 트레이스를 보내므로 로컬 트레이스는 그 `Langsmith-Project` 값을 따릅니다. 로컬에서 Strands를 테스트하려면 `Langsmith-Project`를 Local 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요.

[LangGraph CLI](cli.md)로 로컬 Agent Server를 시작합니다.

```bash
langgraph dev
```

!!! note

    `langgraph dev`가 `langgraph-api`가 없다고 보고하면 같은 환경에 `langgraph-cli[inmem]`을 설치하세요.

이렇게 하면 `http://127.0.0.1:2024`에서 에이전트가 제공되고 [LangSmith Studio](studio.md)가 열립니다. `curl`로 요청을 보냅니다.

!!! note

    `langgraph dev`는 다른 포트에서 제공될 수 있습니다. 터미널 출력의 URL을 확인하고 필요하면 아래 `curl` 명령을 업데이트하세요.

=== "Claude Agent SDK, CrewAI, AutoGen"

    ```bash
    # Create a thread
    THREAD=$(curl -s -X POST http://127.0.0.1:2024/threads \
      -H "Content-Type: application/json" -d '{}' | python -c "import sys, json; print(json.load(sys.stdin)['thread_id'])")

    # Run the agent and wait for the final response
    curl -s -X POST "http://127.0.0.1:2024/threads/$THREAD/runs/wait" \
      -H "Content-Type: application/json" \
      -d '{
        "assistant_id": "ASSISTANT_ID",
        "input": [{"role": "user", "content": "Hello"}]
      }'
    ```

=== "Strands Agents"

    ```bash
    # Create a thread
    THREAD=$(curl -s -X POST http://127.0.0.1:2024/threads \
      -H "Content-Type: application/json" -d '{}' | python -c "import sys, json; print(json.load(sys.stdin)['thread_id'])")

    # Run the agent and wait for the final response
    curl -s -X POST "http://127.0.0.1:2024/threads/$THREAD/runs/wait" \
      -H "Content-Type: application/json" \
      -d '{
        "assistant_id": "ASSISTANT_ID",
        "input": [
          {
            "role": "user",
            "content": [
              {"type": "text", "text": "Hello"}
            ]
          }
        ]
      }'
    ```

    !!! note

        이 요청이 `NoCredentialsError`로 실패하면 모델 제공자용 AWS 자격 증명(예: `AWS_PROFILE` 또는 `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`)을 구성하고 `langgraph dev`를 다시 시작하세요.

`ASSISTANT_ID`를 `langgraph.json`의 `graphs` 객체에 있는 그래프 키로 바꿉니다. 예를 들어 구성이 `"graphs": {"claude_agent": "./agent.py:agent"}`이면 `claude_agent`를, `"graphs": {"strands_agent": "./agent.py:agent"}`이면 `strands_agent`를 사용합니다.

!!! note

    배포하기 전에 [LangGraph API가 로컬에서 실행되는지 확인](local-dev-testing.md)하세요. `langgraph dev`가 실패하면 LangSmith 배포도 실패합니다.

## LangSmith에 배포하기

에이전트가 로컬에서 실행되면 `langgraph deploy`로 배포합니다.

```bash
langgraph deploy --name my-agent
```

환경 구성, 배포 유형, 리비전 관리는 [클라우드에 배포하기](deploy-to-cloud.md)를 참고하세요. 셀프 호스팅 설정은 [셀프 호스팅 배포](self-hosted.md)를 참고하세요. 컨트롤 플레인 없이 Docker로만 호스팅하려면 [독립 실행형 서버 배포하기](deploy-standalone-server.md)를 참고하세요.
