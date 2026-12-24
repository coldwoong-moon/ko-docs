<!-- 원문: https://docs.langchain.com/oss/python/releases/langgraph-v1 | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph v1의 새로운 기능

**LangGraph v1은 에이전트 런타임의 안정성에 초점을 맞춘 릴리스입니다.** 핵심 그래프 API와 실행 모델은 그대로 유지하면서 타입 안전성, 문서, 개발자 편의성을 다듬었습니다.

[LangChain v1](https://docs.langchain.com/oss/python/releases/langchain-v1)(`create_agent`가 LangGraph 위에 만들어져 있음)과 긴밀하게 함께 작동하도록 설계되어, 고수준에서 시작한 다음 필요할 때 세밀한 제어로 내려갈 수 있습니다.

- **안정적인 핵심 API**

    그래프 기본 요소(상태, 노드, 에지)와 실행/런타임 모델은 바뀌지 않아 업그레이드가 간단합니다.

- **기본으로 제공되는 신뢰성**

    체크포인트 저장, 지속성, 스트리밍, 휴먼 인 더 루프를 갖춘 지속 실행은 계속 일급 기능입니다.

- **LangChain v1과의 매끄러운 연동**

    LangChain의 `create_agent`는 LangGraph에서 실행됩니다. 빠르게 시작하려면 LangChain을 사용하고, 사용자 지정 오케스트레이션이 필요하면 LangGraph로 내려가세요.

업그레이드하려면 다음을 실행합니다.

=== "pip"

    ```bash
    pip install -U langgraph
    ```

=== "uv"

    ```bash
    uv add langgraph
    ```

## `create_react_agent` 사용 중단

LangGraph의 미리 만들어진 [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)는 LangChain의 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 위해 사용 중단(deprecated)되었습니다. `create_agent`는 더 단순한 인터페이스를 제공하며, 미들웨어 도입으로 사용자 지정 가능성이 더 커졌습니다.

* 새 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) API에 대한 정보는 [LangChain v1 릴리스 노트](https://docs.langchain.com/oss/python/releases/langchain-v1#create_agent)를 참고하세요.
* [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)에서 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 마이그레이션하는 방법은 [LangChain v1 마이그레이션 안내서](https://docs.langchain.com/oss/python/migrate/langchain-v1#migrate-to-create_agent)를 참고하세요.

## 문제 보고하기

1.0에서 발견한 문제는 [`'v1'` 레이블](https://github.com/langchain-ai/langgraph/issues?q=state%3Aopen%20label%3Av1)을 사용해 [GitHub](https://github.com/langchain-ai/langgraph/issues)에 보고해 주세요.

## 추가 자료

- **[LangGraph 1.0](https://blog.langchain.com/langchain-langchain-1-0-alpha-releases/)**

    발표문 읽기

- **[개요](../overview.md)**

    LangGraph가 무엇이고 언제 사용하는지

- **[Graph API](../graph-api.md)**

    상태, 노드, 에지로 그래프 만들기

- **[LangChain 에이전트](https://docs.langchain.com/oss/python/langchain/agents)**

    LangGraph 위에 만든 고수준 에이전트

- **[마이그레이션 안내서](../migrate/langgraph-v1.md)**

    LangGraph v1로 마이그레이션하는 방법

- **[GitHub](https://github.com/langchain-ai/langgraph)**

    문제를 보고하거나 기여하기

## 함께 보기

- [버전 관리](https://docs.langchain.com/oss/python/versioning): 버전 번호 이해하기
- [릴리스 정책](https://docs.langchain.com/oss/python/release-policy): 상세한 릴리스 정책
