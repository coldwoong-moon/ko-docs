<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/custom-workflow | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 워크플로

**사용자 지정 워크플로** 아키텍처에서는 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)를 사용해 맞춤형 실행 흐름을 직접 정의합니다. 순차 단계, 조건부 분기, 반복, 병렬 실행을 포함한 그래프 구조를 완전히 제어할 수 있습니다.

```mermaid
graph LR
    A([Input]) --> B{{Conditional}}
    B -->|path_a| C[Deterministic step]
    B -->|path_b| D((Agentic step))
    C --> G([Output])
    D --> G([Output])

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F

    class A,G trigger
    class C,D process
    class B decision
```

## 주요 특성

* 그래프 구조에 대한 완전한 제어
* 결정적 로직과 에이전트 동작의 혼합
* 순차 단계, 조건부 분기, 반복, 병렬 실행 지원
* 다른 패턴을 워크플로의 노드로 포함

## 사용 시점

표준 패턴(서브에이전트, 스킬 등)이 요구 사항에 맞지 않거나, 결정적 로직과 에이전트 동작을 섞어야 하거나, 사용 사례에 복잡한 라우팅이나 여러 단계의 처리가 필요할 때 사용자 지정 워크플로를 사용하세요.

워크플로의 각 노드는 간단한 함수, LLM 호출, [도구](../tools.md)를 갖춘 완전한 [에이전트](../agents.md)일 수 있습니다. 다중 에이전트 시스템을 단일 노드로 포함하는 것처럼 사용자 지정 워크플로 안에서 다른 아키텍처를 조합할 수도 있습니다.

사용자 지정 워크플로의 전체 예제는 아래 튜토리얼을 참고하세요.

- **[튜토리얼: 라우팅으로 여러 소스의 지식 베이스 만들기](router-knowledge-base.md)**

    [라우터 패턴](router.md)은 사용자 지정 워크플로의 한 예입니다. 이 튜토리얼에서는 GitHub, Notion, Slack을 병렬로 쿼리한 다음 결과를 종합하는 라우터를 단계별로 만듭니다.
    >

## 기본 구현

핵심은 모든 LangGraph 노드 안에서 LangChain 에이전트를 직접 호출할 수 있다는 것입니다. 이를 통해 사용자 지정 워크플로의 유연성과 미리 만들어진 에이전트의 편리함을 결합할 수 있습니다.

```python
from langchain.agents import create_agent
from langgraph.graph import StateGraph, START, END

agent = create_agent(model="openai:gpt-6.1-sol", tools=[...])

def agent_node(state: State) -> dict:
    """A LangGraph node that invokes a LangChain agent."""
    result = agent.invoke({
        "messages": [{"role": "user", "content": state["query"]}]
    })
    return {"answer": result["messages"][-1].content}

# Build a simple workflow
workflow = (
    StateGraph(State)
    .add_node("agent", agent_node)
    .add_edge(START, "agent")
    .add_edge("agent", END)
    .compile()
)
```

## 예제: RAG 파이프라인

흔한 사용 사례는 [검색](https://docs.langchain.com/oss/python/deepagents/retrieval)을 에이전트와 결합하는 것입니다. 이 예제는 지식 베이스에서 검색하고 실시간 뉴스를 가져올 수 있는 WNBA 통계 어시스턴트를 만듭니다.

??? note "사용자 지정 RAG 워크플로"

    이 워크플로는 세 가지 타입의 노드를 보여 줍니다.

    - **모델 노드**(Rewrite): [구조화된 출력](../structured-output.md)을 사용해 더 나은 검색을 위해 사용자 쿼리를 다시 작성합니다.
    - **결정적 노드**(Retrieve): 벡터 유사도 검색을 수행합니다. LLM은 관여하지 않습니다.
    - **에이전트 노드**(Agent): 검색된 컨텍스트를 바탕으로 추론하고 도구를 통해 추가 정보를 가져올 수 있습니다.

    ```mermaid
    graph LR
        A([Query]) --> B{{Rewrite}}
        B --> C[(Retrieve)]
        C --> D((Agent))
        D --> E([Response])

        classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
        classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

        class A,E trigger
        class B,C,D process
    ```

    !!! tip

        LangGraph 상태를 사용해 워크플로 단계 사이에 정보를 전달할 수 있습니다. 워크플로의 각 부분이 구조화된 필드를 읽고 업데이트할 수 있으므로 노드에 걸쳐 데이터와 컨텍스트를 쉽게 공유할 수 있습니다.

    ```python
    from typing import TypedDict
    from pydantic import BaseModel
    from langgraph.graph import StateGraph, START, END
    from langchain.agents import create_agent
    from langchain.tools import tool
    from langchain_openai import ChatOpenAI, OpenAIEmbeddings
    from langchain_core.vectorstores import InMemoryVectorStore

    class State(TypedDict):
        question: str
        rewritten_query: str
        documents: list[str]
        answer: str

    # WNBA knowledge base with rosters, game results, and player stats
    embeddings = OpenAIEmbeddings()
    vector_store = InMemoryVectorStore(embeddings)
    vector_store.add_texts([
        # Rosters
        "New York Liberty 2024 roster: Breanna Stewart, Sabrina Ionescu, Jonquel Jones, Courtney Vandersloot.",
        "Las Vegas Aces 2024 roster: A'ja Wilson, Kelsey Plum, Jackie Young, Chelsea Gray.",
        "Indiana Fever 2024 roster: Caitlin Clark, Aliyah Boston, Kelsey Mitchell, NaLyssa Smith.",
        # Game results
        "2024 WNBA Finals: New York Liberty defeated Minnesota Lynx 3-2 to win the championship.",
        "June 15, 2024: Indiana Fever 85, Chicago Sky 79. Caitlin Clark had 23 points and 8 assists.",
        "August 20, 2024: Las Vegas Aces 92, Phoenix Mercury 84. A'ja Wilson scored 35 points.",
        # Player stats
        "A'ja Wilson 2024 season stats: 26.9 PPG, 11.9 RPG, 2.6 BPG. Won MVP award.",
        "Caitlin Clark 2024 rookie stats: 19.2 PPG, 8.4 APG, 5.7 RPG. Won Rookie of the Year.",
        "Breanna Stewart 2024 stats: 20.4 PPG, 8.5 RPG, 3.5 APG.",
    ])
    retriever = vector_store.as_retriever(search_kwargs={"k": 5})

    @tool
    def get_latest_news(query: str) -> str:
        """Get the latest WNBA news and updates."""
        # Your news API here
        return "Latest: The WNBA announced expanded playoff format for 2025..."

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[get_latest_news],
    )

    model = ChatOpenAI(model="gpt-6.1-sol")

    class RewrittenQuery(BaseModel):
        query: str

    def rewrite_query(state: State) -> dict:
        """Rewrite the user query for better retrieval."""
        system_prompt = """Rewrite this query to retrieve relevant WNBA information.
    The knowledge base contains: team rosters, game results with scores, and player statistics (PPG, RPG, APG).
    Focus on specific player names, team names, or stat categories mentioned."""
        response = model.with_structured_output(RewrittenQuery).invoke([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": state["question"]}
        ])
        return {"rewritten_query": response.query}

    def retrieve(state: State) -> dict:
        """Retrieve documents based on the rewritten query."""
        docs = retriever.invoke(state["rewritten_query"])
        return {"documents": [doc.page_content for doc in docs]}

    def call_agent(state: State) -> dict:
        """Generate answer using retrieved context."""
        context = "\n\n".join(state["documents"])
        prompt = f"Context:\n{context}\n\nQuestion: {state['question']}"
        response = agent.invoke({"messages": [{"role": "user", "content": prompt}]})
        return {"answer": response["messages"][-1].content_blocks}

    workflow = (
        StateGraph(State)
        .add_node("rewrite", rewrite_query)
        .add_node("retrieve", retrieve)
        .add_node("agent", call_agent)
        .add_edge(START, "rewrite")
        .add_edge("rewrite", "retrieve")
        .add_edge("retrieve", "agent")
        .add_edge("agent", END)
        .compile()
    )

    result = workflow.invoke({"question": "Who won the 2024 WNBA Championship?"})
    print(result["answer"])
    ```

    !!! info

        프로덕션에서는 `InMemoryVectorStore` 대신 [Valkey](https://docs.langchain.com/oss/python/integrations/vectorstores/valkey), [Databricks Vector Search](https://docs.langchain.com/oss/python/integrations/vectorstores/databricks_vector_search), [MongoDB Atlas](https://docs.langchain.com/oss/python/integrations/vectorstores/mongodb_atlas) 같은 영속 벡터 저장소를 사용하세요. [모든 벡터 저장소](https://docs.langchain.com/oss/python/integrations/vectorstores)를 참고하세요.
