<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway

에이전트와 MCP 클라이언트에 도구 호출을 위한 하나의 관리형 계층을 제공합니다. 자격 증명은 LangSmith에 저장되고, 모든 호출에 정책이 적용되며, 각 호출의 트레이스를 선택적으로 남길 수 있습니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

Tool Gateway는 LangSmith의 관리형 계층으로, 에이전트와 에이전트가 호출하는 MCP 서버 사이에 위치합니다. [LLM Gateway](llm-gateway.md)가 에이전트의 모델 호출을 처리하듯이, Tool Gateway는 에이전트가 수행하는 도구 호출의 접근, ID, 정책을 처리합니다.

게이트웨이가 없으면 각 팀이 에이전트마다 도구 인증을 만들어 넣습니다. 토큰은 에이전트 코드에 하드코딩됩니다. 각 에이전트는 서버의 모든 도구에 접근할 수 있습니다. 어떤 도구가 누구를 대신해 실행되었는지 보여 주는 기록도 없습니다. Tool Gateway는 이러한 에이전트별 작업을 하나의 공유 설정으로 대체합니다.

- **접근**: 각 MCP 서버를 한 번만 등록하고, 각 사용자나 에이전트의 계정을 한 번만 연결합니다. 각 에이전트는 하나의 MCP URL을 통해 선택된 도구 집합을 호출합니다.
- **제어**: 도구 호출을 차단하거나 실행 전에 승인을 요구하는 정책을 설정합니다.
- **가시성**: 도구 호출마다 어떤 도구가 누구로서 실행되었는지 보여 주는 트레이스를 기록합니다.

!!! info

    Tool Gateway는 모든 LangSmith [요금제](https://www.langchain.com/pricing)에서 사용할 수 있습니다. Free 및 Developer 요금제에서는 [정책](tool-gateway-policies.md)과 [프로필](tool-gateway-connect-accounts.md#connect-an-account-for-a-profile) 같은 일부 기능에 Plus 또는 Enterprise 요금제가 필요합니다.

    다음 환경에서 실행됩니다.

    - **[클라우드](cloud.md)**: GCP US, GCP EU, GCP APAC, AWS US 리전. Azure US 리전에서는 사용할 수 없습니다.
    - **[BYOC](byoc.md)**: AWS, GCP, Azure에서 LangSmith v0.18 이상을 실행하는 데이터 플레인.
    - **[셀프 호스팅](self-hosted.md)**: LangSmith v0.18 이상. [Tool Gateway 활성화하기](tool-gateway-self-hosted.md)를 참고하세요.

## 도구 호출의 흐름

도구 호출마다 Tool Gateway는 다음을 수행합니다.

1. 호출자가 사용자, 에이전트, 프로필 중 무엇인지 식별합니다.
1. 거부 정책과 일치하면 호출을 차단합니다.
1. 서버에 대해 저장된 호출자의 자격 증명을 첨부하거나, 호출자에게 연결하도록 요청합니다.
1. 승인 정책과 일치하면 호출자에게 호출을 승인하도록 요청합니다.
1. 호출을 MCP 서버로 전달하고, [추적](tool-gateway-traces.md)이 켜져 있으면 트레이스를 기록합니다.

```mermaid
flowchart LR
    A[Agents and MCP clients] --> I

    subgraph TG[Tool Gateway]
        direction LR
        I[Identify the caller:<br/>user, agent, or profile] --> P{Deny policies}
        P --> T[Attach the stored credential]
        T --> R{Approval policies}
        R --> F[Forward the call]
    end

    C[(Connected accounts)] -.-> T
    F --> S[MCP servers:<br/>built-in, remote, or private]
    F -.-> L[Tool call traces,<br/>when tracing is on]

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A trigger
    class I,T,F process
    class P,R decision
    class S,L output
    class C neutral
```

모든 설정은 다음 네 가지 개념으로 이루어집니다.

- **MCP 서버**: 관리자나 사용자가 필요한 자격 증명의 종류와 함께 한 번 등록하는 원격 MCP 서버입니다. LangSmith는 자주 쓰는 서비스를 위한 내장 서버도 제공합니다. 자체 네트워크 안의 서버에 접근하려면 [터널](https://docs.langchain.com/langsmith/tunnels)을 사용하세요.
- **연결된 계정**: Tool Gateway가 서버를 호출할 때 사용하는 자격 증명입니다. 자격 증명은 나, 에이전트, 프로필 또는 워크스페이스 전체에 속할 수 있습니다. 프로필은 로그인한 사람 없이 실행되는 에이전트를 위한 공유 자격 증명을 보관합니다.
- **도구 키트**: 원하는 수의 서버에서 골라 모은 도구 집합으로, 하나의 MCP URL에서 제공됩니다. 키트는 에이전트에 어떤 도구가 보일지 결정합니다. 호출자가 어떤 도구를 호출할 수 있는지 제어하려면 권한과 정책을 사용하세요.
- **정책**: 일치하는 도구 호출을 차단하거나 실행 전에 승인을 요구하는 규칙입니다.

이 요소들이 어떻게 맞물리는지는 [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)을 참고하세요.

## 설정 선택하기

Tool Gateway는 몇 가지 일반적인 설정을 지원합니다. 자신의 상황과 가장 비슷한 것부터 시작하세요.

- **각 사용자를 대신해 동작하는 에이전트**: 각 최종 사용자가 자신의 계정을 연결하고, 에이전트가 그 사용자로서 도구를 호출합니다. [사용자와 에이전트로 동작하기](tool-gateway-identity.md)를 참고하세요.
- **로그인한 사람 없이 실행되는 에이전트**: 관리자가 프로필이나 에이전트 자체 자격 증명을 통해 공유 자격 증명을 한 번 연결하고, 에이전트가 이를 사용해 도구를 호출합니다. [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요.
- **플랫폼 팀이나 보안 팀을 위한 중앙 도구 거버넌스**: 워크스페이스 전체에 서버를 등록하고, 각 에이전트에 도구 키트를 제공하고, 모든 도구 호출에 [정책](tool-gateway-policies.md)과 [트레이스](tool-gateway-traces.md)를 설정합니다.
- **내 코딩 에이전트를 위한 도구**: 하나의 URL로 Claude Code, Cursor 또는 다른 MCP 클라이언트에 도구 키트를 추가합니다. [MCP 클라이언트 연결하기](tool-gateway-clients.md)를 참고하세요.

## 다음 단계

- **[빠른 시작 실행하기](tool-gateway-quickstart.md)**

    MCP 서버 두 개를 추가하고, 계정을 연결하고, 도구 키트를 만들고, MCP 클라이언트에서 그 도구를 호출합니다.

- **[작동 방식 알아보기](tool-gateway-how-it-works.md)**

    Tool Gateway가 호출자를 인증하고, 자격 증명을 선택하고, 정책을 적용하는 방식과 적용되는 제한을 살펴봅니다.
