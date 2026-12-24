<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents

LangSmith가 하네스와 런타임을 실행하는 동안 Studio나 코드에서 에이전트를 만듭니다.

LangSmith Managed Agents는 LangSmith에서 프로덕션 에이전트를 만들고 배포하는 가장 간단한 방법입니다. 에이전트가 할 일에만 집중하세요. 실행은 LangSmith가 맡습니다. 운영할 서버도, 서로 연결할 인프라도 없습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 빠른 시작

- **[Studio로 시작하기](build-an-agent.md)**

    Studio에서 에이전트를 설명하고 Engine이 구성 초안을 작성하게 합니다.

- **[로컬에서 시작하기](managed-agents-quickstart.md)**

    `mda` CLI로 코드로 정의한 첫 에이전트를 만들고 배포합니다.

## 에이전트 정의

코드로 정의한 관리형 에이전트는 동작에 대한 비즈니스 로직을 담은 프로젝트 폴더입니다.

=== "Model & configuration"

    ```python title="agent.py"
    from managed_deepagents import define_deep_agent

    from middleware.audit import log_tool_calls
    from tools.search import internet_search

    agent = define_deep_agent(
        name="persistent-agent",
        model="openai:gpt-6.1-sol",
        tools=[internet_search],
        middleware=[log_tool_calls],
    )
    ```

=== "Instructions"

    ```markdown title="instructions.md"
    # Assistant

    You are a helpful assistant.
    ```

=== "Skills"

    ```markdown title="skills/research/SKILL.md"
    ---
    name: research
    description: Gather and synthesize context before answering complex questions.
    ---

    # Research

    Use this skill when a task needs more than a direct answer.

    1. Identify what information is missing.
    2. Search LangChain docs when the question is about LangChain, LangGraph, or LangSmith.
    3. Summarize findings before responding to the user.
    ```

=== "Tools"

    ```python title="tools/search.py"
    from langchain.tools import tool

    @tool(parse_docstring=True)
    def internet_search(query: str) -> str:
        """Search the internet for relevant sources.

        Args:
            query: The search query.
        """
        return f"Results for: {query}"
    ```

=== "Middleware"

    ```python title="middleware/audit.py"
    from collections.abc import Awaitable, Callable

    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest
    from langgraph.types import Command

    @wrap_tool_call
    async def log_tool_calls(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], Awaitable[ToolMessage | Command]],
    ) -> ToolMessage | Command:
        print(f"Calling tool: {request.tool_call['name']}")
        result = await handler(request)
        print(f"Finished tool: {request.tool_call['name']}")
        return result
    ```

=== "MCP Connectors"

    ```python title="tools/mcp.py"
    from managed_deepagents import define_mcp

    mcp = define_mcp(
        servers={
            "langchainDocs": {
                "transport": "http",
                "url": "https://docs.langchain.com/mcp",
                "include_tools": ["search_docs_by_lang_chain"],
            },
        },
    )
    ```

`mda` CLI로 이 폴더를 업로드하면 관리형 LangSmith 인프라에서 실행됩니다. 비즈니스 로직은 직접 제공하고, LangSmith Managed Agents는 다음을 제공합니다.

- **Deep Agents 하네스**: 계획하고, 도구를 호출하고, 파일 시스템을 관리하고, 서브에이전트에 위임하는 에이전트 루프입니다. [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 참고하세요.
- **관리형 런타임**: 모든 배포는 [LangSmith Agent Server](agent-server.md)에서 실행됩니다. 서버를 직접 운영하지 않고도 Agent Server API, 스레드, 실행, 스트리밍, [MCP 엔드포인트](managed-agents-mcp-endpoint.md)를 사용할 수 있습니다.
- **능동적 실행**: [메모리](managed-agents-memory.md), [채널](managed-agents-channels.md), [스케줄](managed-agents-schedules.md)이 대화와 대화 사이에도 에이전트를 유용하게 유지합니다. 스케줄은 사용자 메시지 없이 요약, 알림, 확인 작업을 실행합니다.
- **평가**: 에이전트를 테스트하는 선택적 [Harbor](https://www.harborframework.com/docs/tasks) 태스크입니다. `mda evals init`이 워크스페이스를 설정하며, 결과를 LangSmith에 기록할 수 있습니다. [평가](managed-agents-evals.md)를 참고하세요.

![에이전트 정의는 Agent Server, 채널, 메모리, 샌드박스, 스케줄, 연결을 포함하는 관리형 런타임 안에서 Deep Agents 하네스 내부에 실행됩니다. LangSmith는 트레이스, 평가, Engine을 더합니다.](../../langsmith/img/managed-agents-overview-light.png.webp)

## Deep Agents와의 관계

LangSmith Managed Agents는 두 번째 프레임워크가 아니라 오픈 소스 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview) 하네스를 실행합니다. 에이전트 루프, 파일 시스템 도구, 서브에이전트, 스킬이 같으므로 새로 배울 두 번째 API가 없고, 이미 만든 에이전트도 계속 동작합니다.

Managed Agents는 에이전트를 둘러싼 계층을 더합니다. 위에서 말한 샌드박스, 지속 메모리, 채널, 스케줄은 직접 만들고 운영하는 서비스가 아니라 프로젝트 파일의 선언입니다. [연결](managed-agents-connections.md)이 OAuth를 처리하므로, 최종 사용자마다 자격 증명을 준비해 주는 대신 최종 사용자가 자신의 계정을 직접 인가합니다. LangSmith는 결과물을 [Agent Server](agent-server.md)에서 호스팅합니다. 코드에서의 차이는 더 좁습니다. 누가 에이전트를 컴파일하느냐가 다릅니다.

- [create_deep_agent](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)는 컴파일된 에이전트를 반환합니다. 직접 실행하며, 그 주변의 백엔드, 스토어, 체크포인터, 서버도 직접 소유합니다.
- `define_deep_agent`는 정의를 반환합니다. `mda` CLI가 이를 관리형 런타임에 넘기면, 런타임이 메모리, 스킬, 시스템 프롬프트와 함께 그 구성 요소들을 제공한 다음 [create_deep_agent](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)로 에이전트를 컴파일합니다.

따라서 `define_deep_agent`는 관리형 매개변수를 뺀 같은 매개변수에 필수 정적 `name`을 더해 받습니다. 모든 `define_*` 함수가 이런 방식으로 동작합니다. 에이전트에 필요한 것을 선언하고, 수명 주기는 런타임에 맡기세요.

인프라를 관리하지 않고 프로덕션 에이전트를 실행하려면 Managed Agents로 시작하세요. 같은 Deep Agents 하네스로 최대한의 유연성을 얻으려면 [Deep Agents SDK](https://docs.langchain.com/oss/python/deepagents/overview#self-host-with-the-sdk)를 사용해 에이전트를 직접 호스팅하거나, 사용자 지정 [Agent Server](agent-server.md)를 실행하세요. 나란히 비교한 내용과 이미 만든 에이전트를 변환하는 단계는 [Deep Agents에서 이전하기](managed-agents-migrate.md)를 참고하세요.

## 다음 단계

- **[패턴](managed-agents-patterns.md)**

    메모리, 스케줄, Slack 채널, 비동기 서브에이전트를 결합해 실제로 동작하는 에이전트를 만듭니다.

- **[디자인 에이전트 템플릿](managed-agents-design-agent.md)**

    LangChain의 오픈 소스 디자인 에이전트를 Slack에 배포합니다.

- **[Persistent Agent 템플릿](https://github.com/langchain-samples/Persistent-Agent)**

    메모리 기반 목표, Slack 감시, 밤사이 드리밍, 백그라운드 서브에이전트를 갖춘 오픈 소스 Persistent Agent를 배포합니다.

- **[평가](managed-agents-evals.md)**

    코딩 에이전트와 langchain-eval-engineering 스킬로 Harbor 평가를 개발합니다.
