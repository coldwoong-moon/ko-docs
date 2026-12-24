<!-- 원문: https://docs.langchain.com/langsmith/components | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Agent Server 구성 요소

Agent Server, LangGraph CLI, Studio, SDK, RemoteGraph, 컨트롤 플레인, 데이터 플레인 구성 요소를 개괄합니다.

[LangSmith Agent Server](agent-server.md)와 그 호스팅 인프라에는 다음 구성 요소가 포함됩니다. 이 도구와 서비스는 [Cloud](https://docs.langchain.com/langsmith/cloud)에서든 자체 [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 인프라에서든 그래프(에이전트 애플리케이션 포함)를 만들고, 배포하고, 관리하는 완전한 솔루션을 함께 제공합니다.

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

- [Agent Server](agent-server.md): 그래프와 에이전트를 배포하기 위한 정형화된 API와 런타임을 정의합니다. 실행, 상태 관리, 영속성을 처리하므로 서버 인프라가 아니라 로직을 만드는 데 집중할 수 있습니다.
- [LangGraph CLI](cli.md): 로컬에서 그래프를 빌드하고, 패키징하고, 상호작용하며, 배포를 준비하는 명령줄 인터페이스입니다.
- [Studio](studio.md): 시각화, 상호작용, 디버깅을 위한 전문 IDE입니다. 로컬 Agent Server에 연결해 그래프를 개발하고 테스트합니다.
- [Python/JS SDK](reference.md): Python/JS SDK는 애플리케이션에서 배포된 그래프 및 에이전트와 프로그램으로 상호작용하는 방법을 제공합니다.
- [RemoteGraph](use-remote-graph.md): 배포된 그래프를 로컬에서 실행 중인 것처럼 다룰 수 있게 해 줍니다.
- [컨트롤 플레인](control-plane.md): Agent Server 배포를 만들고, 업데이트하고, 관리하는 UI와 API입니다.
- [데이터 플레인](data-plane.md): 그래프를 실행하는 런타임 계층으로, Agent Server, 그 지원 서비스(PostgreSQL, Redis 등), 컨트롤 플레인의 상태를 조정하는 리스너를 포함합니다.
