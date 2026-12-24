<!-- 원문: https://docs.langchain.com/langsmith/workload-isolation | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 워크로드 격리

LangSmith는 조직, 워크스페이스, 에이전트, 리소스로 이루어진 계층 구조를 사용하여 작업을 정리합니다. 이 구조를 통해 협업과 접근 제어의 균형을 맞추고 조직의 필요에 맞는 격리 수준을 선택할 수 있습니다.

워크스페이스는 [에이전트](agent-registry.md#agent)별로 리소스를 묶고, 각 에이전트의 트레이스는 고정된 네 가지 중에서 정해지는 [환경](agent-environments.md)으로 나뉩니다.

이 페이지에서는 조직의 격리 요구 사항에 따라 워크스페이스를 구성하는 두 가지 일반적인 접근 방식을 설명합니다.

- [워크스페이스로 격리하기](#isolate-by-workspace): 사업부마다 워크스페이스 하나(대부분의 고객에게 권장)
- [에이전트로 격리하기](#isolate-by-agent): 워크스페이스마다 여러 사업부

!!! tip

    조직과 워크스페이스를 설정하는 자세한 방법은 [계층 구조 설정하기](set-up-hierarchy.md)를 참고하세요.

## RBAC와 ABAC로 접근 제어하기

LangSmith 권한 시스템은 [리소스 계층 구조](administration-overview.md#resource-hierarchy)를 기반으로 합니다.

- [역할 기반 접근 제어(RBAC)](rbac.md)를 사용하면 사용자 권한의 범위가 하나 이상의 워크스페이스로 지정되어 워크스페이스 간 격리가 적용됩니다.
- 더 세분화된 [속성 기반 접근 제어](https://docs.langchain.com/langsmith/organization-workspace-operations#access-policies)(ABAC)를 사용하면 워크스페이스 안의 태그나 에이전트 같은 속성에 따라 접근을 추가로 제한하거나 부여할 수 있습니다. 예를 들어 ABAC를 사용하면 개발 리소스에만 또는 특정 에이전트와 연결된 리소스에만 접근하도록 제한할 수 있습니다.

## 워크스페이스로 격리하기

!!! warning

    이는 기본 모델이며 대부분의 고객에게 권장되는 선택입니다.

이 모델에서는 조직의 각 사업부가 자체 워크스페이스를 갖습니다. 워크스페이스는 격리 경계로서 해당 사업부가 접근할 수 있는 데이터와 리소스를 관리합니다. 워크스페이스 안에서 사업부는 관련 리소스를 에이전트별로 묶습니다.

아래 다이어그램에서 프로덕션과 스테이징은 에이전트의 환경입니다.

```mermaid
graph LR
    Org[Organization]

    WS1[Workspace: Business Unit A]
    WS2[Workspace: Business Unit B]

    AgentA[Agent]
    AgentB[Agent]

    ProdA[Production]
    StagingA[Staging]
    DatasetA[Dataset]

    ProdB[Production]
    StagingB[Staging]
    DatasetB[Dataset]

    Org --> WS1
    Org --> WS2

    WS1 --> AgentA
    WS2 --> AgentB

    AgentA --> ProdA
    AgentA --> StagingA
    AgentA --> DatasetA

    AgentB --> ProdB
    AgentB --> StagingB
    AgentB --> DatasetB

    classDef orgStyle fill:#B2DEFF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef wsStyle fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef appStyle fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef resourceStyle fill:#F2FAFF,stroke:#40668D,stroke-width:1px,color:#2F4B68

    class Org orgStyle
    class WS1,WS2 wsStyle
    class AgentA,AgentB appStyle
    class ProdA,StagingA,DatasetA,ProdB,StagingB,DatasetB resourceStyle
```

- **장점:** 단일 워크스페이스를 사용하면 한 사업부에 속한 모든 리소스를 그 사업부 안에서 공유할 수 있습니다. 따라서 사업부 안에서 협업하고 반복 개선하기가 쉽습니다. 개발에서 프로덕션으로 승격하는 과정도 간단해집니다. 예를 들어 복사하거나 복제하지 않고 태그를 사용하여 같은 [프롬프트](prompt-context-hub.md#prompts)의 버전을 관리하고 프로덕션으로 승격할 수 있습니다.
- **단점:** 개발, 테스트, 프로덕션 작업이 한 워크스페이스에 공존하므로 워크스페이스 범위의 [RBAC](rbac.md)만으로는 이를 분리할 수 없습니다. 환경은 별도로 유지해야 할 규칙 없이 에이전트의 트레이스를 나눕니다. [ABAC](https://docs.langchain.com/langsmith/organization-workspace-operations#access-policies)는 사용자가 개발 리소스에만 접근하도록 허용하는 것처럼 리소스 속성에 따라 접근을 제한하여 워크스페이스 안에서 더 세분화된 권한을 제공합니다.

## 에이전트로 격리하기

이 모델에서는 여러 사업부가 조직 안에서 단일 워크스페이스를 공유합니다. 에이전트를 [ABAC](https://docs.langchain.com/langsmith/organization-workspace-operations#access-policies)와 함께 사용하여 리소스를 분리하고 접근을 관리합니다. 그 결과 [프롬프트](prompt-context-hub.md#prompts)와 [배포](deploy-overview.md) 같은 공유 리소스를 여러 사업부에서 재사용할 수 있습니다. [트레이스](observability-concepts.md#traces)와 [데이터세트](evaluation-concepts.md#datasets) 같은 민감한 리소스에 대한 접근은 이를 소유한 사업부로 제한됩니다.

```mermaid
graph LR
    Org[Organization]

    WS[Shared Workspace]

    AgentA[Agent: Business Unit A]
    AgentB[Agent: Business Unit B]

    TracesA[Traces: Business Unit A]
    DatasetA[Dataset: Business Unit A]
    PromptA[Prompt: Shared]

    TracesB[Traces: Business Unit B]
    DatasetB[Dataset: Business Unit B]
    PromptB[Prompt: Shared]

    Org --> WS

    WS --> AgentA
    WS --> AgentB

    AgentA --> TracesA
    AgentA --> DatasetA
    AgentA --> PromptA

    AgentB --> TracesB
    AgentB --> DatasetB
    AgentB --> PromptB

    classDef orgStyle fill:#B2DEFF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef wsStyle fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef appStyle fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef restrictedStyle fill:#F8E8E6,stroke:#B27D75,stroke-width:1px,color:#634643
    classDef sharedStyle fill:#FDF3FF,stroke:#7E65AE,stroke-width:1px,color:#504B5F

    class Org orgStyle
    class WS wsStyle
    class AgentA,AgentB appStyle
    class TracesA,DatasetA,TracesB,DatasetB restrictedStyle
    class PromptA,PromptB sharedStyle
```

- **장점:** 프롬프트와 배포 같은 공통 리소스를 여러 사업부에서 공유하고 재사용할 수 있어 협업이 늘고 중복 작업이 줄어듭니다. 워크스페이스로 격리하는 방식과 달리 워크스페이스 안의 여러 사업부에 걸쳐 협업할 수 있습니다.
- **단점:** 사업부 간 격리가 다중 워크스페이스 모델보다 약하며 ABAC를 올바르게 사용하는지에 달려 있습니다. 태그나 정책을 잘못 구성하면 민감한 [트레이스](observability-concepts.md#traces)나 [데이터세트](evaluation-concepts.md#datasets)가 다른 사업부에 노출될 수 있습니다. 여러 사업부의 권한을 관리하면 운영 복잡성이 커질 수 있습니다.
