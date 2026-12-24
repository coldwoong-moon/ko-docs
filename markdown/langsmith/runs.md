<!-- 원문: https://docs.langchain.com/langsmith/runs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실행

백그라운드 실행을 시작하는 방법, 상태 비저장 실행, 실행 취소를 포함해 Agent Server의 실행을 개괄합니다.

*실행*(run)은 [어시스턴트](assistants.md)를 호출하는 것입니다. 실행을 수행할 때 사용할 어시스턴트를 지정하며, 기본 어시스턴트는 그래프 ID로, 특정 설정은 어시스턴트 ID로 지정합니다.

```mermaid
flowchart TB
    subgraph deploy[Deployment]
        G[Graph Code<br/>━━━━━━━━━<br/>Deployed logic]
    end

    subgraph config[Configuration]
        A1[Assistant 1<br/>GPT-4, Formal]
        A2[Assistant 2<br/>Claude, Casual]
    end

    subgraph state[State]
        T1[Thread 1<br/>User A]
        T2[Thread 2<br/>User B]
    end

    subgraph runs[Runs]
        A1T1["Run: A1 + T1"]
        A1T2["Run: A1 + T2"]
        A2T1["Run: A2 + T1"]
    end

    A1 -.-> T1
    A1 -.-> T2
    A2 -.-> T1

    A1T1 --> G
    A1T2 --> G
    A2T1 --> G

    style G fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    style A1 fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
    style A2 fill:#B3E0F2,stroke:#4A90E2,stroke-width:2px,color:#1E3A5F
    style T1 fill:#FFE0B3,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    style T2 fill:#FFE0B3,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    style A1T1 fill:#B3F2C9,stroke:#10B981,stroke-width:2px,color:#2E3900
    style A1T2 fill:#B3F2C9,stroke:#10B981,stroke-width:2px,color:#2E3900
    style A2T1 fill:#B3F2C9,stroke:#10B981,stroke-width:2px,color:#2E3900
```

이 다이어그램은 **실행**이 어시스턴트와 스레드를 결합해 그래프를 실행하는 방식을 보여 줍니다.

- **그래프**(하늘색): 에이전트의 로직이 담긴 배포된 코드
- **어시스턴트**(파란색): 설정 옵션(모델, 프롬프트, 도구)
- **스레드**(주황색): 대화 기록을 위한 상태 컨테이너
- **실행**(초록색): 어시스턴트와 스레드를 짝지은 실행

**조합 예:**

- **실행: A1 + T1**: 사용자 A의 대화에 적용된 어시스턴트 1의 설정
- **실행: A1 + T2**: 같은 어시스턴트가 사용자 B를 응대(다른 대화)
- **실행: A2 + T1**: 사용자 A의 대화에 적용된 다른 어시스턴트(설정 전환)

실행을 수행할 때는 다음과 같습니다.

- 각 실행은 자체 입력, 설정 재정의, 메타데이터를 가질 수 있습니다.
- 실행은 상태 비저장(스레드 없음)이거나 상태 저장(대화 유지를 위해 [스레드](use-threads.md)에서 수행)일 수 있습니다.
- 여러 실행이 같은 어시스턴트 설정을 사용할 수 있습니다.
- 어시스턴트의 설정은 기반 그래프가 실행되는 방식에 영향을 줍니다.

Agent Server API는 실행을 만들고 관리하는 여러 엔드포인트를 제공합니다. 자세한 내용은 [API 레퍼런스](https://docs.langchain.com/langsmith/server-api-ref)를 참고하세요.

## 이 구역의 내용

- **[백그라운드 실행 시작하기](background-run.md)**

    에이전트를 비동기로 실행하고 결과를 폴링합니다.

- **[같은 스레드에서 여러 에이전트 실행하기](same-thread.md)**

    공유 스레드에서 여러 어시스턴트를 사용해 에이전트의 기능을 결합합니다.

- **[상태 비저장 실행](stateless-runs.md)**

    대화 기록이 필요하지 않을 때 상태를 유지하지 않고 실행합니다.

- **[실행 취소하기](cancel-run.md)**

    API로 단일 실행 또는 여러 실행을 취소합니다.
