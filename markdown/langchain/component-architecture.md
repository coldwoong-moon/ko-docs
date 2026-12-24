<!-- 원문: https://docs.langchain.com/oss/python/langchain/component-architecture | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 구성 요소 아키텍처

LangChain의 힘은 구성 요소가 함께 작동해 정교한 AI 애플리케이션을 만드는 방식에서 나옵니다. 이 페이지는 여러 구성 요소 사이의 관계를 보여 주는 다이어그램을 제공합니다.

## 핵심 구성 요소 생태계

아래 다이어그램은 LangChain의 주요 구성 요소가 연결되어 완전한 AI 애플리케이션을 이루는 방식을 보여 줍니다.

```mermaid
graph TD
    %% Input processing
    subgraph "📥 Input processing"
        A[Text input] --> B[Document loaders]
        B --> C[Text splitters]
        C --> D[Documents]
    end

    %% Embedding & storage
    subgraph "🔢 Embedding & storage"
        D --> E[Embedding models]
        E --> F[Vectors]
        F --> G[(Vector stores)]
    end

    %% Retrieval
    subgraph "🔍 Retrieval"
        H[User Query] --> I[Embedding models]
        I --> J[Query vector]
        J --> K[Retrievers]
        K --> G
        G --> L[Relevant context]
    end

    %% Generation
    subgraph "🤖 Generation"
        M[Chat models] --> N[Tools]
        N --> O[Tool results]
        O --> M
        L --> M
        M --> P[AI response]
    end

    %% Orchestration
    subgraph "🎯 Orchestration"
        Q[Agents] --> M
        Q --> N
        Q --> K
        Q --> R[Memory]
    end

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A,H trigger
    class B,C,E,I,K,M,N,Q process
    class D,F,J,L,O,P,R neutral
    class G output
```

### 구성 요소가 연결되는 방식

각 구성 요소 계층은 이전 계층 위에 만들어집니다.

1. **입력 처리**: 원시 데이터를 구조화된 문서로 변환합니다
2. **임베딩과 저장**: 텍스트를 검색할 수 있는 벡터 표현으로 변환합니다
3. **검색**: 사용자 쿼리에 따라 관련 정보를 찾습니다
4. **생성**: AI 모델을 사용해 응답을 만들며, 선택적으로 도구를 사용합니다
5. **오케스트레이션**: 에이전트와 메모리 시스템으로 모든 것을 조율합니다

## 구성 요소 범주

LangChain은 구성 요소를 다음과 같은 주요 범주로 나눕니다.

| 범주 | 목적 | 주요 구성 요소 | 사용 사례 |
|----------|---------|---------------|-----------|
| **[모델](models.md)** | AI 추론과 생성 | 채팅 모델, LLM, 임베딩 모델 | 텍스트 생성, 추론, 의미 이해 |
| **[도구](tools.md)** | 외부 역량 | API, 데이터베이스 등 | 웹 검색, 데이터 접근, 계산 |
| **[에이전트](agents.md)** | 오케스트레이션과 추론 | ReAct 에이전트, 도구 호출 에이전트 | 비결정적 워크플로, 의사 결정 |
| **[메모리](short-term-memory.md)** | 컨텍스트 유지 | 메시지 이력, 사용자 지정 상태 | 대화, 상태가 있는 상호작용 |
| **[검색기](https://docs.langchain.com/oss/python/integrations/retrievers)** | 정보 접근 | 벡터 검색기, 웹 검색기 | RAG, 지식 베이스 검색 |
| **[문서 처리](https://docs.langchain.com/oss/python/integrations/document_loaders)** | 데이터 수집 | 로더, 분할기, 변환기 | PDF 처리, 웹 스크레이핑 |
| **[벡터 저장소](https://docs.langchain.com/oss/python/integrations/vectorstores)** | 시맨틱 검색 | Chroma, Pinecone, FAISS | 유사도 검색, 임베딩 저장 |

## 흔한 패턴

### RAG(검색 증강 생성)

```mermaid
graph LR
    A[User question] --> B[Retriever]
    B --> C[Relevant docs]
    C --> D[Chat model]
    A --> D
    D --> E[Informed response]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A trigger
    class B,D process
    class C,E neutral
```

### 도구를 사용하는 에이전트

```mermaid
graph LR
    A[User request] --> B[Agent]
    B --> C{Need tool?}
    C -->|Yes| D[Call tool]
    D --> E[Tool result]
    E --> B
    C -->|No| F[Final answer]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A trigger
    class B,D process
    class C decision
    class E,F neutral
```

### 다중 에이전트 시스템

```mermaid
graph LR
    A[Complex Task] --> B[Supervisor agent]
    B --> C[Specialist agent 1]
    B --> D[Specialist agent 2]
    C --> E[Results]
    D --> E
    E --> B
    B --> F[Coordinated response]

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A trigger
    class B,C,D process
    class E,F neutral
```

## 더 알아보기

- [에이전트 만들기](agents.md)
- [도구 사용하기](tools.md)
- [통합 살펴보기](https://docs.langchain.com/oss/python/integrations/providers/overview)
