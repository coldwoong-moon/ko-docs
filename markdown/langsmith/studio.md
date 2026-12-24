<!-- 원문: https://docs.langchain.com/langsmith/studio | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Studio

!!! info

    **사전 요구 사항**

    * [LangSmith](observability.md)
    * [Agent Server](agent-server.md)
    * [LangGraph CLI](cli.md)

Studio는 Agent Server API 프로토콜을 구현하는 에이전트 시스템을 시각화하고, 상호작용하고, 디버깅할 수 있는 전문 에이전트 IDE입니다. Studio는 [추적](observability-concepts.md), [평가](evaluation.md), [프롬프트 엔지니어링](prompt-context-hub.md#prompts)과도 통합됩니다.

## 기능

Studio의 주요 기능은 다음과 같습니다.

* 그래프 아키텍처 시각화하기
* [에이전트 실행 및 상호작용하기](use-studio.md#run-application)
* [어시스턴트 관리하기](use-studio.md#manage-assistants)
* [스레드 관리하기](use-studio.md#manage-threads)
* [프롬프트 반복 개선하기](observability-studio.md)
* [데이터셋에 대해 실험 실행하기](observability-studio.md#run-experiments-over-a-dataset)
* [장기 메모리](https://docs.langchain.com/oss/python/concepts/memory) 관리하기
* [시간 여행](https://docs.langchain.com/oss/python/langgraph/use-time-travel)으로 에이전트 상태 디버깅하기
* 클릭 한 번으로 LangSmith Cloud에 배포하기.
* 설명만으로 [노코드 에이전트 만들기](https://docs.langchain.com/langsmith/build-an-agent)

```mermaid
flowchart
    subgraph LangSmith Agent Server
        A[LangGraph CLI] -->|creates| B(Agent Server deployment)
        B <--> D[Studio]
        B <--> E[SDKs]
        B <--> F[RemoteGraph]
    end

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A,B,D,E,F process
```

Studio는 [LangSmith](deployment-quickstart.md)에 배포된 그래프나 [Agent Server](local-dev-testing.md)로 로컬에서 실행 중인 그래프에서 동작합니다.

Studio는 두 가지 모드를 지원합니다.

### 그래프 모드

그래프 모드는 전체 기능을 제공하며, 거쳐 간 노드, 중간 상태, LangSmith 통합(데이터셋과 플레이그라운드에 추가하기 등)을 포함해 에이전트 실행에 대한 가능한 한 많은 세부 정보가 필요할 때 유용합니다.

### 채팅 모드

채팅 모드는 채팅 전용 에이전트를 반복 개선하고 테스트하기 위한 더 단순한 UI입니다. 비즈니스 사용자와 에이전트의 전반적인 동작을 테스트하려는 사람에게 유용합니다. 채팅 모드는 상태가 [`MessagesState`](https://docs.langchain.com/oss/python/langgraph/graph-api-state#messagesstate)를 포함하거나 확장하는 그래프에서만 지원됩니다.

## 노코드 에이전트 만들기

Studio는 노코드 에이전트도 만듭니다. 원하는 에이전트를 설명하면 [Engine](https://docs.langchain.com/langsmith/ask-engine)이 이름, 설명, 지침의 초안을 작성한 다음 연결, 채널, 일정을 제안합니다. 설정을 검토하고 저장한 다음, 에이전트와 채팅하면서 같은 보기에서 트레이스를 확인하세요. 자세한 내용은 [LangSmith Studio로 에이전트 만들기](https://docs.langchain.com/langsmith/build-an-agent)를 참고하세요.

## Studio에서 배포하기

Studio에서 [그래프를 로컬로 테스트](local-dev-testing.md)하다가 Studio에서 바로 클릭 한 번으로 Langsmith Cloud에 배포할 수 있습니다. 빠른 프로토타이핑을 위해 완전히 새로운 배포를 만들거나 기존 배포를 다시 배포하는 데 사용할 수 있습니다.

## 더 알아보기

* Studio를 [시작하는](quick-start-studio.md) 방법은 이 안내를 참고하세요.

## 동영상 안내

<iframe src="https://www.youtube.com/embed/Mi1gSlHwZLM?si=oWCeHQ640zPHoLwn" title="YouTube video player"></iframe>
