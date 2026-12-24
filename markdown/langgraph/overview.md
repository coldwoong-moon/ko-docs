<!-- 원문: https://docs.langchain.com/oss/python/langgraph/overview | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph 개요

오래 실행되는 상태 저장 에이전트를 위한 저수준 오케스트레이션 프레임워크이자 런타임

LangGraph는 오래 실행되는 상태 저장(stateful) 에이전트를 위한 저수준 오케스트레이션 프레임워크이자 런타임입니다. 공유 상태, 노드, 에지로 이루어진 그래프로 워크플로를 정의하며, 같은 그래프 안에서 결정적 단계와 LLM이 주도하는 단계를 섞을 수 있습니다.

LangGraph는 [지속 실행(durable execution)](persistence.md), [스트리밍](streaming.md), [휴먼 인 더 루프(human-in-the-loop)](interrupts.md) 같은 오케스트레이션 기능에 집중합니다. 프롬프트나 에이전트 아키텍처를 규정하지 않습니다.

시작하기 전에 에이전트가 사용하는 구성 요소, 특히 [모델](https://docs.langchain.com/oss/python/langchain/models)과 [도구](https://docs.langchain.com/oss/python/langchain/tools)를 익혀 두세요. 문서의 예제는 이런 통합에 [LangChain](https://docs.langchain.com/oss/python/langchain/overview)을 자주 사용하지만, LangGraph에 LangChain이 꼭 필요한 것은 아닙니다.

더 높은 수준의 에이전트 루프부터 쓰고 싶다면 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)나 LangChain [에이전트](https://docs.langchain.com/oss/python/langchain/agents)를 사용하세요. 상태와 제어 흐름을 명시적으로 제어해야 할 때 LangGraph를 사용하세요.

??? note "LangChain 제품들의 관계"

    - [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)는 [에이전트 하네스(agent harness)](https://docs.langchain.com/oss/python/concepts/products#agent-harnesses-like-the-deep-agents-sdk)입니다. LangGraph 위에서 계획 수립, 서브에이전트, 파일 시스템 도구, 컨텍스트 관리를 제공합니다.
    - [LangChain](https://docs.langchain.com/oss/python/langchain/overview)은 에이전트 프레임워크입니다. 모델, 도구, 에이전트 루프를 위한 추상화와 통합을 제공합니다.
    - [LangGraph](#)는 오케스트레이션 런타임입니다. 지속 실행, 스트리밍, 휴먼 인 더 루프, 지속성을 제공합니다.
    - [LangSmith](https://docs.langchain.com/langsmith/observability)는 여러 프레임워크에 걸친 추적, 평가, 프롬프트, 배포를 위한 플랫폼입니다.
    - [LangSmith Engine](https://docs.langchain.com/langsmith/engine)은 LangGraph 에이전트 트레이스에서 문제를 찾아내고 수정안을 제안합니다. Engine 탭에서 제안된 수정안으로 풀 리퀘스트를 열 수 있습니다.
    - [LangSmith Fleet](https://docs.langchain.com/langsmith/fleet/index)은 템플릿, 통합, 일상적인 자동화를 위한 노코드 에이전트 빌더입니다.

    오픈 소스 스택 비교는 [프레임워크, 런타임, 하네스](https://docs.langchain.com/oss/python/concepts/products)를 참고하세요.

!!! tip

    [`langchain-build-agent`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-build-agent) 스킬은 코딩 에이전트가 Deep Agents, LangGraph, LangChain 중에서 선택하고 현재 API를 사용하도록 돕습니다. 설치하려면 [LangSmith 스킬](https://docs.langchain.com/langsmith/skills)을 참고하세요.

## 설치

=== "pip"

    ```bash
    pip install -U langgraph
    ```

=== "uv"

    ```bash
    uv add langgraph
    ```

최소한의 그래프를 만듭니다.

```python
from langgraph.graph import StateGraph, MessagesState, START, END

def mock_llm(state: MessagesState):
    return {"messages": [{"role": "ai", "content": "hello world"}]}

graph = StateGraph(MessagesState)
graph.add_node(mock_llm)
graph.add_edge(START, "mock_llm")
graph.add_edge("mock_llm", END)
graph = graph.compile()

graph.invoke({"messages": [{"role": "user", "content": "hi!"}]})
```

완전한 계산기 에이전트는 [LangGraph 빠른 시작](quickstart.md)을 참고하세요.

## 기능

LangGraph는 오래 실행되는 상태 저장 워크플로를 위한 런타임 기본 요소를 제공합니다. 프롬프트를 추상화하거나 고정된 에이전트 아키텍처를 강요하지 않습니다.

- **결정적 단계와 에이전트적 단계**: 직접 작성한 노드와 모델이 주도하는 노드를 한 그래프에서 결합합니다.
- [**지속성**](persistence.md): 상태를 체크포인트로 저장하고 실패나 일시 정지 뒤에 재개합니다.
- [**휴먼 인 더 루프**](interrupts.md): 실행을 멈추고 상태를 살펴보거나 수정한 다음 계속합니다.
- [**메모리**](https://docs.langchain.com/oss/python/concepts/memory): 단기 스레드 상태와 세션을 넘나드는 장기 메모리를 제공합니다.
- [**스트리밍**](streaming.md): 그래프가 실행되는 동안 토큰, 상태 업데이트, 기타 이벤트를 스트리밍합니다.

## 통합, 배포, 관측 가능성

LangGraph는 단독으로도 작동합니다. 하지만 다른 LangChain 제품과 함께 사용할 수도 있습니다.

- **[LangChain](https://docs.langchain.com/oss/python/langchain/overview)**

    LangGraph 위에 구축된 통합과 에이전트 추상화.

- **[LangSmith Agent Server](https://docs.langchain.com/langsmith/deploy-overview)**

    Studio의 시각적 프로토타이핑과 함께 상태 저장 에이전트를 배포하고 확장합니다.

- **[LangSmith Observability](https://docs.langchain.com/langsmith/observability)**

    요청을 추적하고, 출력을 평가하고, 배포를 모니터링합니다.

## 함께 보기

- [LangGraph 빠른 시작](quickstart.md)
- [Graph API 개요](graph-api.md)
- [프레임워크, 런타임, 하네스](https://docs.langchain.com/oss/python/concepts/products)
- [기존 코드와 다른 프레임워크 통합하기](https://docs.langchain.com/langsmith/deploy-other-frameworks)(LangGraph가 아닌 에이전트를 LangSmith Agent Server용으로 감싸기)
