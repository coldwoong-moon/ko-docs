<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/router | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 라우터

**라우터** 아키텍처에서는 라우팅 단계가 입력을 분류해 특화된 [에이전트](../agents.md)로 보냅니다. 서로 다른 **버티컬(vertical)**(각각 자체 에이전트가 필요한 별개의 지식 도메인)이 있을 때 유용합니다.

```mermaid
graph LR
    A([Query]) --> B[Router]
    B --> C[Agent A]
    B --> D[Agent B]
    B --> E[Agent C]
    C --> F[Synthesize]
    D --> F
    E --> F
    F --> G([Combined answer])

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,G trigger
    class B,C,D,E,F process
```

## 주요 특성

* 라우터가 쿼리를 분해합니다
* 0개 이상의 특화된 에이전트가 병렬로 호출됩니다
* 결과가 일관된 응답으로 종합됩니다

## 사용 시점

서로 다른 버티컬(각각 자체 에이전트가 필요한 별개의 지식 도메인)이 있고, 여러 소스를 병렬로 쿼리해야 하며, 결과를 하나의 응답으로 종합하고 싶을 때 라우터 패턴을 사용하세요.

## 기본 구현

라우터는 쿼리를 분류해 알맞은 에이전트로 보냅니다. 단일 에이전트 라우팅에는 [`Command`](https://docs.langchain.com/oss/python/langgraph/graph-api#command)를, 여러 에이전트로의 병렬 팬아웃에는 [`Send`](https://docs.langchain.com/oss/python/langgraph/graph-api#send)를 사용하세요.

=== "단일 에이전트"

    하나의 특화된 에이전트로 라우팅하려면 `Command`를 사용합니다.

    ```python
    from langgraph.types import Command

    def classify_query(query: str) -> str:
        """Use LLM to classify query and determine the appropriate agent."""
        # Classification logic here
        ...

    def route_query(state: State) -> Command:
        """Route to the appropriate agent based on query classification."""
        active_agent = classify_query(state["query"])

        # Route to the selected agent
        return Command(goto=active_agent)
    ```

=== "여러 에이전트(병렬)"

    여러 특화된 에이전트로 병렬 팬아웃하려면 `Send`를 사용합니다.

    ```python
    from typing import TypedDict
    from langgraph.types import Send

    class ClassificationResult(TypedDict):
        query: str
        agent: str

    def classify_query(query: str) -> list[ClassificationResult]:
        """Use LLM to classify query and determine which agents to invoke."""
        # Classification logic here
        ...

    def route_query(state: State):
        """Route to relevant agents based on query classification."""
        classifications = classify_query(state["query"])

        # Fan out to selected agents in parallel
        return [
            Send(c["agent"], {"query": c["query"]})
            for c in classifications
        ]
    ```

전체 구현은 아래 튜토리얼을 참고하세요.

- **[튜토리얼: 라우팅으로 여러 소스의 지식 베이스 만들기](router-knowledge-base.md)**

    GitHub, Notion, Slack을 병렬로 쿼리한 다음 결과를 일관된 답으로 종합하는 라우터를 만듭니다. 상태 정의, 특화된 에이전트, `Send`를 사용한 병렬 실행, 결과 종합을 다룹니다.

## 무상태와 상태 유지

두 가지 접근법이 있습니다.

* [**무상태 라우터**](#stateless)는 각 요청을 독립적으로 처리합니다
* [**상태 유지 라우터**](#stateful)는 요청에 걸쳐 대화 이력을 유지합니다

## 무상태

각 요청은 독립적으로 라우팅되며 호출 사이에 메모리가 없습니다. 여러 턴 대화는 [상태 유지 라우터](#stateful)를 참고하세요.

!!! tip

    **라우터와 서브에이전트**: 두 패턴 모두 여러 에이전트에 작업을 배분할 수 있지만 라우팅 결정을 내리는 방식이 다릅니다.

    - **라우터**: 입력을 분류해 에이전트로 배분하는 전용 라우팅 단계(흔히 단일 LLM 호출이나 규칙 기반 로직). 라우터 자체는 보통 대화 이력을 유지하거나 여러 턴의 오케스트레이션을 수행하지 않는 전처리 단계입니다.
    - **서브에이전트**: 메인 슈퍼바이저 에이전트가 진행 중인 대화의 일부로 어떤 [서브에이전트](subagents.md)를 호출할지 동적으로 결정합니다. 메인 에이전트는 컨텍스트를 유지하고, 여러 턴에 걸쳐 여러 서브에이전트를 호출할 수 있으며, 복잡한 여러 단계의 워크플로를 오케스트레이션합니다.

    입력 범주가 명확하고 결정적이거나 가벼운 분류를 원할 때는 **라우터**를 사용하세요. 변화하는 컨텍스트에 따라 LLM이 다음에 할 일을 결정하는, 유연하고 대화를 인식하는 오케스트레이션이 필요할 때는 **슈퍼바이저**를 사용하세요.

## 상태 유지

여러 턴 대화에서는 호출에 걸쳐 컨텍스트를 유지해야 합니다.

### 도구 래퍼

가장 간단한 접근법은 무상태 라우터를 대화형 에이전트가 호출할 수 있는 도구로 감싸는 것입니다. 대화형 에이전트가 메모리와 컨텍스트를 처리하고 라우터는 무상태로 유지됩니다. 이렇게 하면 여러 병렬 에이전트에 걸쳐 대화 이력을 관리하는 복잡함을 피할 수 있습니다.

```python hl_lines="4"
@tool
def search_docs(query: str) -> str:
    """Search across multiple documentation sources."""
    result = workflow.invoke({"query": query})
    return result["final_answer"]

# Conversational agent uses the router as a tool
conversational_agent = create_agent(
    model,
    tools=[search_docs],
    system_prompt="You are a helpful assistant. Use search_docs to answer questions."
)
```

### 완전한 지속성

라우터 자체가 상태를 유지해야 하면 [지속성](../short-term-memory.md)을 사용해 메시지 이력을 저장하세요. 에이전트로 라우팅할 때 상태에서 이전 메시지를 가져와 에이전트의 컨텍스트에 선택적으로 포함합니다. 이는 [컨텍스트 엔지니어링](../context-engineering.md)의 한 수단입니다.

!!! warning

    **상태 유지 라우터에는 사용자 지정 이력 관리가 필요합니다.** 라우터가 턴마다 에이전트를 전환하면, 에이전트의 어조나 프롬프트가 다를 때 최종 사용자에게 대화가 매끄럽지 않게 느껴질 수 있습니다. 병렬로 호출하는 경우 라우터 수준에서 이력(입력과 종합된 출력)을 유지하고 이 이력을 라우팅 로직에 활용해야 합니다. 대신 여러 턴 대화에 더 명확한 의미 체계를 제공하는 [핸드오프 패턴](handoffs.md)이나 [서브에이전트 패턴](subagents.md)을 고려하세요.
