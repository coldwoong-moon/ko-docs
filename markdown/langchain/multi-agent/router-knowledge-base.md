<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/router-knowledge-base | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 라우팅으로 여러 소스의 지식 베이스 만들기

## 개요

**라우터 패턴**은 라우팅 단계가 입력을 분류해 특화된 에이전트로 보내고, 결과를 하나의 응답으로 종합하는 [다중 에이전트](index.md) 아키텍처입니다. 이 패턴은 조직의 지식이 서로 다른 **버티컬**(각각 특화된 도구와 프롬프트를 갖춘 자체 에이전트가 필요한 별개의 지식 도메인)에 흩어져 있을 때 뛰어납니다.

이 튜토리얼에서는 현실적인 기업 시나리오로 이러한 이점을 보여 주는 여러 소스의 지식 베이스 라우터를 만듭니다. 시스템은 세 전문가를 조율합니다.

- 코드, 이슈, 풀 리퀘스트를 검색하는 **GitHub 에이전트**.
- 내부 문서와 위키를 검색하는 **Notion 에이전트**.
- 관련 스레드와 토론을 검색하는 **Slack 에이전트**.

사용자가 "API 요청은 어떻게 인증하나요?"라고 물으면, 라우터는 쿼리를 소스별 하위 질문으로 분해하고, 관련 에이전트에 병렬로 라우팅하고, 결과를 일관된 답으로 종합합니다.

```mermaid
graph LR
    A([Query]) --> B[Classify]
    B --> C[GitHub agent]
    B --> D[Notion agent]
    B --> E[Slack agent]
    C --> F[Synthesize]
    D --> F
    E --> F
    F --> G([Combined answer])

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,G trigger
    class B,C,D,E,F process
```

### 왜 라우터를 사용하는가?

라우터 패턴에는 여러 장점이 있습니다.

- **병렬 실행**: 여러 소스를 동시에 쿼리해 순차적 접근법보다 지연 시간을 줄입니다.
- **특화된 에이전트**: 각 버티컬에는 도메인에 최적화된, 초점이 분명한 도구와 프롬프트가 있습니다.
- **선택적 라우팅**: 모든 쿼리에 모든 소스가 필요한 것은 아니므로 라우터가 관련 버티컬을 지능적으로 선택합니다.
- **맞춤형 하위 질문**: 각 에이전트가 도메인에 맞춘 질문을 받으므로 결과 품질이 높아집니다.
- **깔끔한 종합**: 여러 소스의 결과가 하나의 일관된 응답으로 결합됩니다.

### 개념

다음 개념을 다룹니다.

- [다중 에이전트 시스템](index.md)
- 워크플로 오케스트레이션을 위한 [StateGraph](https://docs.langchain.com/oss/python/langgraph/graph-api)
- 병렬 실행을 위한 [Send API](https://docs.langchain.com/oss/python/langgraph/graph-api#send)

!!! tip

    **라우터와 서브에이전트**: [서브에이전트 패턴](subagents.md)도 여러 에이전트로 라우팅할 수 있습니다. 특화된 전처리나 사용자 지정 라우팅 로직이 필요하거나 병렬 실행을 명시적으로 제어하고 싶을 때 라우터 패턴을 사용하세요. 어떤 에이전트를 호출할지 LLM이 동적으로 결정하게 하고 싶을 때는 서브에이전트 패턴을 사용하세요.

## 준비

### 설치

이 튜토리얼에는 `langchain`과 `langgraph` 패키지가 필요합니다.

=== "pip"

    ```bash
    pip install langchain langgraph
    ```

=== "uv"

    ```bash
    uv add langchain langgraph
    ```

=== "conda"

    ```bash
    conda install langchain langgraph -c conda-forge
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

## 1. 상태 정의하기

먼저 상태 스키마를 정의합니다. 세 가지 타입을 사용합니다.

- **`AgentInput`**: 각 서브에이전트에 전달되는 간단한 상태(쿼리만)
- **`AgentOutput`**: 각 서브에이전트가 반환하는 결과(소스 이름 + 결과)
- **`RouterState`**: 쿼리, 분류, 결과, 최종 답변을 추적하는 메인 워크플로 상태

```python
from typing import Annotated, Literal, TypedDict
import operator

class AgentInput(TypedDict):
    """Simple input state for each subagent."""
    query: str

class AgentOutput(TypedDict):
    """Output from each subagent."""
    source: str
    result: str

class Classification(TypedDict):
    """A single routing decision: which agent to call with what query."""
    source: Literal["github", "notion", "slack"]
    query: str

class RouterState(TypedDict):
    query: str
    classifications: list[Classification]
    results: Annotated[list[AgentOutput], operator.add]  # Reducer collects parallel results
    final_answer: str
```

`results` 필드는 **리듀서**(Python에서는 `operator.add`, JS에서는 concat 함수)를 사용해 병렬 에이전트 실행의 출력을 하나의 리스트로 모읍니다.

## 2. 각 버티컬의 도구 정의하기

각 지식 도메인의 도구를 만듭니다. 프로덕션 시스템에서는 실제 API를 호출합니다. 이 튜토리얼에서는 모의 데이터를 반환하는 스텁 구현을 사용합니다. GitHub(코드, 이슈, PR 검색), Notion(문서 검색, 페이지 가져오기), Slack(메시지 검색, 스레드 가져오기)이라는 3개의 버티컬에 걸쳐 도구 7개를 정의합니다.

```python
from langchain.tools import tool

@tool
def search_code(query: str, repo: str = "main") -> str:
    """Search code in GitHub repositories."""
    return f"Found code matching '{query}' in {repo}: authentication middleware in src/auth.py"

@tool
def search_issues(query: str) -> str:
    """Search GitHub issues and pull requests."""
    return f"Found 3 issues matching '{query}': #142 (API auth docs), #89 (OAuth flow), #203 (token refresh)"

@tool
def search_prs(query: str) -> str:
    """Search pull requests for implementation details."""
    return f"PR #156 added JWT authentication, PR #178 updated OAuth scopes"

@tool
def search_notion(query: str) -> str:
    """Search Notion workspace for documentation."""
    return f"Found documentation: 'API Authentication Guide' - covers OAuth2 flow, API keys, and JWT tokens"

@tool
def get_page(page_id: str) -> str:
    """Get a specific Notion page by ID."""
    return f"Page content: Step-by-step authentication setup instructions"

@tool
def search_slack(query: str) -> str:
    """Search Slack messages and threads."""
    return f"Found discussion in #engineering: 'Use Bearer tokens for API auth, see docs for refresh flow'"

@tool
def get_thread(thread_id: str) -> str:
    """Get a specific Slack thread."""
    return f"Thread discusses best practices for API key rotation"
```

## 3. 특화된 에이전트 만들기

각 버티컬의 에이전트를 만듭니다. 각 에이전트에는 도메인별 도구와 지식 소스에 최적화된 프롬프트가 있습니다. 세 에이전트는 모두 같은 패턴을 따르며 도구와 시스템 프롬프트만 다릅니다.

```python
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model

model = init_chat_model("openai:gpt-6.1-sol")

github_agent = create_agent(
    model,
    tools=[search_code, search_issues, search_prs],
    system_prompt=(
        "You are a GitHub expert. Answer questions about code, "
        "API references, and implementation details by searching "
        "repositories, issues, and pull requests."
    ),
)

notion_agent = create_agent(
    model,
    tools=[search_notion, get_page],
    system_prompt=(
        "You are a Notion expert. Answer questions about internal "
        "processes, policies, and team documentation by searching "
        "the organization's Notion workspace."
    ),
)

slack_agent = create_agent(
    model,
    tools=[search_slack, get_thread],
    system_prompt=(
        "You are a Slack expert. Answer questions by searching "
        "relevant threads and discussions where team members have "
        "shared knowledge and solutions."
    ),
)
```

## 4. 라우터 워크플로 만들기

이제 StateGraph를 사용해 라우터 워크플로를 만듭니다. 워크플로에는 네 가지 주요 단계가 있습니다.

1. **분류**: 쿼리를 분석해 어떤 에이전트를 어떤 하위 질문으로 호출할지 결정합니다
2. **라우팅**: `Send`를 사용해 선택된 에이전트로 병렬 팬아웃합니다
3. **에이전트 쿼리**: 각 에이전트가 간단한 `AgentInput`을 받고 `AgentOutput`을 반환합니다
4. **종합**: 모은 결과를 일관된 응답으로 결합합니다

```python hl_lines="9 18 48 56 64 72"
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send

router_llm = init_chat_model("openai:gpt-5.4-mini")

# Define structured output schema for the classifier
class ClassificationResult(BaseModel):
    """Result of classifying a user query into agent-specific sub-questions."""
    classifications: list[Classification] = Field(
        description="List of agents to invoke with their targeted sub-questions"
    )

def classify_query(state: RouterState) -> dict:
    """Classify query and determine which agents to invoke."""
    structured_llm = router_llm.with_structured_output(ClassificationResult)

    result = structured_llm.invoke([
        {
            "role": "system",
            "content": """Analyze this query and determine which knowledge bases to consult.
For each relevant source, generate a targeted sub-question optimized for that source.

Available sources:
- github: Code, API references, implementation details, issues, pull requests
- notion: Internal documentation, processes, policies, team wikis
- slack: Team discussions, informal knowledge sharing, recent conversations

Return ONLY the sources that are relevant to the query. Each source should have
a targeted sub-question optimized for that specific knowledge domain.

Example for "How do I authenticate API requests?":
- github: "What authentication code exists? Search for auth middleware, JWT handling"
- notion: "What authentication documentation exists? Look for API auth guides"
(slack omitted because it's not relevant for this technical question)"""
        },
        {"role": "user", "content": state["query"]}
    ])

    return {"classifications": result.classifications}

def route_to_agents(state: RouterState) -> list[Send]:
    """Fan out to agents based on classifications."""
    return [
        Send(c["source"], {"query": c["query"]})
        for c in state["classifications"]
    ]

def query_github(state: AgentInput) -> dict:
    """Query the GitHub agent."""
    result = github_agent.invoke({
        "messages": [{"role": "user", "content": state["query"]}]
    })
    return {"results": [{"source": "github", "result": result["messages"][-1].content}]}

def query_notion(state: AgentInput) -> dict:
    """Query the Notion agent."""
    result = notion_agent.invoke({
        "messages": [{"role": "user", "content": state["query"]}]
    })
    return {"results": [{"source": "notion", "result": result["messages"][-1].content}]}

def query_slack(state: AgentInput) -> dict:
    """Query the Slack agent."""
    result = slack_agent.invoke({
        "messages": [{"role": "user", "content": state["query"]}]
    })
    return {"results": [{"source": "slack", "result": result["messages"][-1].content}]}

def synthesize_results(state: RouterState) -> dict:
    """Combine results from all agents into a coherent answer."""
    if not state["results"]:
        return {"final_answer": "No results found from any knowledge source."}

    # Format results for synthesis
    formatted = [
        f"**From {r['source'].title()}:**\n{r['result']}"
        for r in state["results"]
    ]

    synthesis_response = router_llm.invoke([
        {
            "role": "system",
            "content": f"""Synthesize these search results to answer the original question: "{state['query']}"

- Combine information from multiple sources without redundancy
- Highlight the most relevant and actionable information
- Note any discrepancies between sources
- Keep the response concise and well-organized"""
        },
        {"role": "user", "content": "\n\n".join(formatted)}
    ])

    return {"final_answer": synthesis_response.content}
```

## 5. 워크플로 컴파일하기

이제 노드를 에지로 연결해 워크플로를 조립합니다. 핵심은 라우팅 함수와 함께 `add_conditional_edges`를 사용해 병렬 실행을 가능하게 하는 것입니다.

```python
workflow = (
    StateGraph(RouterState)
    .add_node("classify", classify_query)
    .add_node("github", query_github)
    .add_node("notion", query_notion)
    .add_node("slack", query_slack)
    .add_node("synthesize", synthesize_results)
    .add_edge(START, "classify")
    .add_conditional_edges("classify", route_to_agents, ["github", "notion", "slack"])
    .add_edge("github", "synthesize")
    .add_edge("notion", "synthesize")
    .add_edge("slack", "synthesize")
    .add_edge("synthesize", END)
    .compile()
)
```

`add_conditional_edges` 호출은 `route_to_agents` 함수를 통해 분류 노드를 에이전트 노드에 연결합니다. `route_to_agents`가 `Send` 객체를 여러 개 반환하면 해당 노드가 병렬로 실행됩니다.

## 6. 라우터 사용하기

여러 지식 도메인에 걸친 쿼리로 라우터를 테스트합니다.

```python
result = workflow.invoke({
    "query": "How do I authenticate API requests?"
})

print("Original query:", result["query"])
print("\nClassifications:")
for c in result["classifications"]:
    print(f"  {c['source']}: {c['query']}")
print("\n" + "=" * 60 + "\n")
print("Final Answer:")
print(result["final_answer"])
```

예상 출력은 다음과 같습니다.

```
Original query: How do I authenticate API requests?

Classifications:
  github: What authentication code exists? Search for auth middleware, JWT handling
  notion: What authentication documentation exists? Look for API auth guides

============================================================

Final Answer:
To authenticate API requests, you have several options:

1. **JWT Tokens**: The recommended approach for most use cases.
   Implementation details are in `src/auth.py` (PR #156).

2. **OAuth2 Flow**: For third-party integrations, follow the OAuth2
   flow documented in Notion's 'API Authentication Guide'.

3. **API Keys**: For server-to-server communication, use Bearer tokens
   in the Authorization header.

For token refresh handling, see issue #203 and PR #178 for the latest
OAuth scope updates.
```

라우터는 쿼리를 분석하고, 분류해 어떤 에이전트를 호출할지 결정하고(GitHub와 Notion이며, 이 기술적인 질문에 Slack은 제외), 두 에이전트를 병렬로 쿼리하고, 결과를 일관된 답으로 종합했습니다.

## 7. 아키텍처 이해하기

라우터 워크플로는 명확한 패턴을 따릅니다.

### 분류 단계

`classify_query` 함수는 **구조화된 출력**을 사용해 사용자의 쿼리를 분석하고 어떤 에이전트를 호출할지 결정합니다. 라우팅의 지능은 여기에 있습니다.

- 유효한 출력을 보장하도록 Pydantic 모델(Python)이나 Zod 스키마(JS)를 사용합니다
- 각각 `source`와 맞춤형 `query`가 있는 `Classification` 객체의 리스트를 반환합니다
- 관련 있는 소스만 포함하고 관련 없는 소스는 생략합니다

이 구조화된 접근법은 자유 형식 JSON 파싱보다 신뢰할 수 있으며 라우팅 로직을 명시적으로 만듭니다.

### send를 사용한 병렬 실행

`route_to_agents` 함수는 분류를 `Send` 객체에 매핑합니다. 각 `Send`는 대상 노드와 전달할 상태를 지정합니다.

```python
# Classifications: [{"source": "github", "query": "..."}, {"source": "notion", "query": "..."}]
# Becomes:
[Send("github", {"query": "..."}), Send("notion", {"query": "..."})]
# Both agents execute simultaneously, each receiving only the query it needs
```

각 에이전트 노드는 전체 라우터 상태가 아니라 `query` 필드만 있는 간단한 `AgentInput`을 받습니다. 덕분에 인터페이스가 깔끔하고 명시적으로 유지됩니다.

### 리듀서로 결과 수집하기

에이전트 결과는 **리듀서**를 통해 메인 상태로 돌아옵니다. 각 에이전트는 다음을 반환합니다.

```python
{"results": [{"source": "github", "result": "..."}]}
```

리듀서(Python에서는 `operator.add`)는 이 리스트들을 이어 붙여 모든 병렬 결과를 `state["results"]`에 모읍니다.

### 종합 단계

모든 에이전트가 완료되면 `synthesize_results` 함수가 모은 결과를 순회합니다.

- 모든 병렬 분기가 완료될 때까지 기다립니다(LangGraph가 자동으로 처리)
- 사용자가 물은 것에 답하도록 원래 쿼리를 참조합니다
- 중복 없이 모든 소스의 정보를 결합합니다

!!! note

    **부분 결과**: 이 튜토리얼에서는 종합하기 전에 선택된 모든 에이전트가 완료되어야 합니다.

## 8. 완전히 작동하는 예제

모든 것을 실행할 수 있는 스크립트로 합치면 다음과 같습니다.

??? note "전체 코드 보기"

    ```python
    """
    Multi-Source Knowledge Router Example

    This example demonstrates the router pattern for multi-agent systems.
    A router classifies queries, routes them to specialized agents in parallel,
    and synthesizes results into a combined response.
    """

    import operator
    from typing import Annotated, Literal, TypedDict

    from langchain.agents import create_agent
    from langchain.chat_models import init_chat_model
    from langchain.tools import tool
    from langgraph.graph import StateGraph, START, END
    from langgraph.types import Send
    from pydantic import BaseModel, Field

    # State definitions
    class AgentInput(TypedDict):
        """Simple input state for each subagent."""
        query: str

    class AgentOutput(TypedDict):
        """Output from each subagent."""
        source: str
        result: str

    class Classification(TypedDict):
        """A single routing decision: which agent to call with what query."""
        source: Literal["github", "notion", "slack"]
        query: str

    class RouterState(TypedDict):
        query: str
        classifications: list[Classification]
        results: Annotated[list[AgentOutput], operator.add]
        final_answer: str

    # Structured output schema for classifier
    class ClassificationResult(BaseModel):
        """Result of classifying a user query into agent-specific sub-questions."""
        classifications: list[Classification] = Field(
            description="List of agents to invoke with their targeted sub-questions"
        )

    # Tools
    @tool
    def search_code(query: str, repo: str = "main") -> str:
        """Search code in GitHub repositories."""
        return f"Found code matching '{query}' in {repo}: authentication middleware in src/auth.py"

    @tool
    def search_issues(query: str) -> str:
        """Search GitHub issues and pull requests."""
        return f"Found 3 issues matching '{query}': #142 (API auth docs), #89 (OAuth flow), #203 (token refresh)"

    @tool
    def search_prs(query: str) -> str:
        """Search pull requests for implementation details."""
        return f"PR #156 added JWT authentication, PR #178 updated OAuth scopes"

    @tool
    def search_notion(query: str) -> str:
        """Search Notion workspace for documentation."""
        return f"Found documentation: 'API Authentication Guide' - covers OAuth2 flow, API keys, and JWT tokens"

    @tool
    def get_page(page_id: str) -> str:
        """Get a specific Notion page by ID."""
        return f"Page content: Step-by-step authentication setup instructions"

    @tool
    def search_slack(query: str) -> str:
        """Search Slack messages and threads."""
        return f"Found discussion in #engineering: 'Use Bearer tokens for API auth, see docs for refresh flow'"

    @tool
    def get_thread(thread_id: str) -> str:
        """Get a specific Slack thread."""
        return f"Thread discusses best practices for API key rotation"

    # Models and agents
    model = init_chat_model("openai:gpt-6.1-sol")
    router_llm = init_chat_model("openai:gpt-5.4-mini")

    github_agent = create_agent(
        model,
        tools=[search_code, search_issues, search_prs],
        system_prompt=(
            "You are a GitHub expert. Answer questions about code, "
            "API references, and implementation details by searching "
            "repositories, issues, and pull requests."
        ),
    )

    notion_agent = create_agent(
        model,
        tools=[search_notion, get_page],
        system_prompt=(
            "You are a Notion expert. Answer questions about internal "
            "processes, policies, and team documentation by searching "
            "the organization's Notion workspace."
        ),
    )

    slack_agent = create_agent(
        model,
        tools=[search_slack, get_thread],
        system_prompt=(
            "You are a Slack expert. Answer questions by searching "
            "relevant threads and discussions where team members have "
            "shared knowledge and solutions."
        ),
    )

    # Workflow nodes
    def classify_query(state: RouterState) -> dict:
        """Classify query and determine which agents to invoke."""
        structured_llm = router_llm.with_structured_output(ClassificationResult)

        result = structured_llm.invoke([
            {
                "role": "system",
                "content": """Analyze this query and determine which knowledge bases to consult.
    For each relevant source, generate a targeted sub-question optimized for that source.

    Available sources:
    - github: Code, API references, implementation details, issues, pull requests
    - notion: Internal documentation, processes, policies, team wikis
    - slack: Team discussions, informal knowledge sharing, recent conversations

    Return ONLY the sources that are relevant to the query."""
            },
            {"role": "user", "content": state["query"]}
        ])

        return {"classifications": result.classifications}

    def route_to_agents(state: RouterState) -> list[Send]:
        """Fan out to agents based on classifications."""
        return [
            Send(c["source"], {"query": c["query"]})
            for c in state["classifications"]
        ]

    def query_github(state: AgentInput) -> dict:
        """Query the GitHub agent."""
        result = github_agent.invoke({
            "messages": [{"role": "user", "content": state["query"]}]
        })
        return {"results": [{"source": "github", "result": result["messages"][-1].content}]}

    def query_notion(state: AgentInput) -> dict:
        """Query the Notion agent."""
        result = notion_agent.invoke({
            "messages": [{"role": "user", "content": state["query"]}]
        })
        return {"results": [{"source": "notion", "result": result["messages"][-1].content}]}

    def query_slack(state: AgentInput) -> dict:
        """Query the Slack agent."""
        result = slack_agent.invoke({
            "messages": [{"role": "user", "content": state["query"]}]
        })
        return {"results": [{"source": "slack", "result": result["messages"][-1].content}]}

    def synthesize_results(state: RouterState) -> dict:
        """Combine results from all agents into a coherent answer."""
        if not state["results"]:
            return {"final_answer": "No results found from any knowledge source."}

        formatted = [
            f"**From {r['source'].title()}:**\n{r['result']}"
            for r in state["results"]
        ]

        synthesis_response = router_llm.invoke([
            {
                "role": "system",
                "content": f"""Synthesize these search results to answer the original question: "{state['query']}"

    - Combine information from multiple sources without redundancy
    - Highlight the most relevant and actionable information
    - Note any discrepancies between sources
    - Keep the response concise and well-organized"""
            },
            {"role": "user", "content": "\n\n".join(formatted)}
        ])

        return {"final_answer": synthesis_response.content}

    # Build workflow
    workflow = (
        StateGraph(RouterState)
        .add_node("classify", classify_query)
        .add_node("github", query_github)
        .add_node("notion", query_notion)
        .add_node("slack", query_slack)
        .add_node("synthesize", synthesize_results)
        .add_edge(START, "classify")
        .add_conditional_edges("classify", route_to_agents, ["github", "notion", "slack"])
        .add_edge("github", "synthesize")
        .add_edge("notion", "synthesize")
        .add_edge("slack", "synthesize")
        .add_edge("synthesize", END)
        .compile()
    )

    if __name__ == "__main__":
        result = workflow.invoke({
            "query": "How do I authenticate API requests?"
        })

        print("Original query:", result["query"])
        print("\nClassifications:")
        for c in result["classifications"]:
            print(f"  {c['source']}: {c['query']}")
        print("\n" + "=" * 60 + "\n")
        print("Final Answer:")
        print(result["final_answer"])
    ```

## 9. 고급: 상태 유지 라우터

지금까지 만든 라우터는 **무상태**입니다(각 요청이 호출 사이의 메모리 없이 독립적으로 처리됨). 여러 턴 대화에는 **상태 유지** 접근법이 필요합니다.

### 도구 래퍼 접근법

대화 메모리를 추가하는 가장 간단한 방법은 무상태 라우터를 대화형 에이전트가 호출할 수 있는 도구로 감싸는 것입니다.

```python
from langgraph.checkpoint.memory import InMemorySaver

@tool
def search_knowledge_base(query: str) -> str:
    """Search across multiple knowledge sources (GitHub, Notion, Slack).

    Use this to find information about code, documentation, or team discussions.
    """
    result = workflow.invoke({"query": query})
    return result["final_answer"]

conversational_agent = create_agent(
    model,
    tools=[search_knowledge_base],
    system_prompt=(
        "You are a helpful assistant that answers questions about our organization. "
        "Use the search_knowledge_base tool to find information across our code, "
        "documentation, and team discussions."
    ),
    checkpointer=InMemorySaver(),
)
```

이 접근법은 라우터를 무상태로 유지하고 대화형 에이전트가 메모리와 컨텍스트를 처리하게 합니다. 사용자는 여러 턴 대화를 할 수 있고, 에이전트는 필요에 따라 라우터 도구를 호출합니다.

```python
config = {"configurable": {"thread_id": "user-123"}}

result = conversational_agent.invoke(
    {"messages": [{"role": "user", "content": "How do I authenticate API requests?"}]},
    config
)
print(result["messages"][-1].content)

result = conversational_agent.invoke(
    {"messages": [{"role": "user", "content": "What about rate limiting for those endpoints?"}]},
    config
)
print(result["messages"][-1].content)
```

!!! tip

    대부분의 사용 사례에는 도구 래퍼 접근법을 권장합니다. 라우터가 여러 소스의 쿼리를 처리하고 대화형 에이전트가 컨텍스트와 메모리를 처리하도록 깔끔하게 분리됩니다.

### 완전한 지속성 접근법

이전 검색 결과를 라우팅 결정에 사용하는 경우처럼 라우터 자체가 상태를 유지해야 하면, [지속성](../short-term-memory.md)을 사용해 라우터 수준에서 메시지 이력을 저장하세요.

!!! warning

    **상태 유지 라우터는 복잡도를 높입니다.** 턴마다 다른 에이전트로 라우팅할 때 에이전트의 어조나 프롬프트가 다르면 대화가 일관되지 않게 느껴질 수 있습니다. 대신 여러 에이전트와의 여러 턴 대화에 더 명확한 의미 체계를 제공하는 [핸드오프 패턴](handoffs.md)이나 [서브에이전트 패턴](subagents.md)을 고려하세요.

## 10. 핵심 정리

라우터 패턴은 다음과 같은 경우에 뛰어납니다.

- **서로 다른 버티컬**: 각각 특화된 도구와 프롬프트가 필요한 별개의 지식 도메인
- **병렬 쿼리 요구**: 여러 소스를 동시에 쿼리하면 도움이 되는 질문
- **종합 요구 사항**: 여러 소스의 결과를 일관된 응답으로 결합해야 하는 경우

이 패턴에는 **분해**(쿼리를 분석하고 맞춤형 하위 질문 생성), **라우팅**(쿼리를 병렬로 실행), **종합**(결과 결합)의 세 단계가 있습니다.

!!! tip

    **라우터 패턴을 사용할 시점**

    독립적인 지식 소스가 여러 개 있고, 지연 시간이 짧은 병렬 쿼리가 필요하고, 라우팅 로직을 명시적으로 제어하고 싶을 때 라우터 패턴을 사용하세요.

    동적 도구 선택이 있는 더 간단한 경우에는 [서브에이전트 패턴](subagents.md)을 고려하세요. 에이전트가 사용자와 순차적으로 대화해야 하는 워크플로에는 [핸드오프](handoffs.md)를 고려하세요.

## 다음 단계

- 에이전트 사이의 대화를 위한 [핸드오프](handoffs.md) 알아보기
- 중앙 집중식 오케스트레이션을 위한 [서브에이전트 패턴](subagents-personal-assistant.md) 살펴보기
- 여러 패턴을 비교하는 [다중 에이전트 개요](index.md) 읽기
- [LangSmith](https://smith.langchain.com)로 라우터 디버깅하고 모니터링하기
