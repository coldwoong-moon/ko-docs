<!-- 원문: https://docs.langchain.com/oss/python/langchain/middleware/overview | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 미들웨어 개요

모든 단계에서 에이전트 실행을 제어하고 사용자 지정하기

미들웨어는 에이전트 안에서 일어나는 일을 더 긴밀하게 제어하는 방법을 제공합니다. 미들웨어는 다음과 같은 경우에 유용합니다.

- 로깅, 분석, 디버깅으로 에이전트 동작 추적하기.
- 프롬프트, [도구 선택](built-in.md#llm-tool-selector), 출력 형식 변환하기.
- [재시도](built-in.md#tool-retry), [폴백](built-in.md#model-fallback), 조기 종료 로직 추가하기.
- [속도 제한](built-in.md#model-call-limit), 가드레일, [PII 감지](built-in.md#pii-detection) 적용하기.

미들웨어는 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달해 추가합니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import SummarizationMiddleware, HumanInTheLoopMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[...],
    middleware=[
        SummarizationMiddleware(...),
        HumanInTheLoopMiddleware(...)
    ],
)
```

## 에이전트 루프

핵심 에이전트 루프는 모델을 호출하고, 실행할 도구를 모델이 선택하게 하고, 더 이상 도구를 호출하지 않으면 끝나는 과정입니다.

![핵심 에이전트 루프 다이어그램](../../../langchain/img/core_agent_loop.png.webp)

미들웨어는 이 각 단계의 앞뒤에 훅을 제공합니다.

![미들웨어 흐름 다이어그램](../../../langchain/img/middleware_final.png.webp)

## LangGraph 워크플로 안에서 미들웨어 사용하기

미들웨어는 별도의 런타임이 아닙니다. 훅은 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)가 반환하는 컴파일된 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) 안에서 실행됩니다. 에이전트 전체(미들웨어 포함)를 노드나 서브그래프로 더 큰 [StateGraph](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)에 넣을 수 있으며, 모든 미들웨어 훅은 계속 실행됩니다.

주변 토폴로지가 표준적인 "끝날 때까지 반복" 이상일 때 이 패턴을 사용하세요. 여러 에이전트 중 하나로 라우팅하기 전에 입력을 분류하거나, 작업을 병렬로 팬아웃하거나, 에이전트 호출을 결정적 단계와 연결하는 경우가 그 예입니다.

`HumanInTheLoopMiddleware`는 각 도구의 `.name`과 대조합니다.

`@tool`로 데코레이트한 함수는 함수에서 이름을 가져오므로 아래의 키는 `"send_email"`입니다.

```python
from langchain.agents import AgentState, create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langgraph.graph import START, StateGraph

# Assumes read_email, send_email, classify_node, and route are defined elsewhere.
email_agent = create_agent(
    model="claude-sonnet-4-6",
    tools=[read_email, send_email],
    middleware=[HumanInTheLoopMiddleware(interrupt_on={"send_email": True})],
)

graph = (
    StateGraph(AgentState)
    .add_node("classify", classify_node)
    .add_node("email_agent", email_agent)
    .add_edge(START, "classify")
    .add_conditional_edges("classify", route)
    .compile()
)
```

HITL 인터럽트, 요약, PII 가림, 재시도, 사용자 지정 훅은 모두 에이전트 노드와 함께 이동합니다. 서브그래프 체크포인터의 범위 지정(호출별과 스레드별)을 포함한 전체 구성 패턴은 [서브그래프 사용하기](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)를 참고하세요.

## 추가 자료

- **[내장 미들웨어](built-in.md)**

    흔한 사용 사례를 위한 내장 미들웨어를 살펴봅니다.

- **[사용자 지정 미들웨어](custom.md)**

    훅과 데코레이터로 직접 미들웨어를 만듭니다.

- **[미들웨어 API 레퍼런스](https://reference.langchain.com/python/langchain/middleware/)**

    미들웨어의 전체 API 레퍼런스.

- **[미들웨어 통합](https://docs.langchain.com/oss/python/integrations/middleware)**

    Anthropic, AWS, OpenAI 등을 위한 제공자별 미들웨어.

- **[에이전트 테스트](../test/index.md)**

    LangSmith로 에이전트를 테스트합니다.
