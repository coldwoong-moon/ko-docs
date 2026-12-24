<!-- 원문: https://docs.langchain.com/langsmith/platform-setup | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 설정하기

관측, 평가, 프롬프트 엔지니어링을 위한 LangSmith 인프라를 호스팅하고 관리합니다.

[관측](observability.md), [평가](evaluation.md), [프롬프트 엔지니어링](prompt-context-hub.md#prompts)을 위해 **LangSmith**를 설정하세요. LangSmith는 Cloud, Bring Your Own Cloud(BYOC), 셀프 호스팅 옵션을 제공합니다. 데이터가 있어야 하는 위치와 인프라를 운영하는 주체에 맞는 옵션을 선택하세요.

!!! note

    프로덕션에 에이전트도 배포하려면 Cloud, BYOC, 셀프 호스팅에서 [**LangSmith Agent Server**](agent-server.md)를 사용할 수 있습니다.

- **[Cloud](https://docs.langchain.com/langsmith/cloud)**

    완전 관리형 관측, 평가, 프롬프트 엔지니어링.

- **[BYOC](https://docs.langchain.com/langsmith/byoc)**

    LangChain이 인프라를 관리하면서 데이터는 완전히 직접 제어합니다.

- **[셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)**

    자체 인프라에서 관측, 평가, 프롬프트 엔지니어링을 완전히 제어합니다.

!!! info

    셀프 호스팅과 BYOC는 [Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다. 자세히 알아보려면 [데모를 신청](https://www.langchain.com/contact-sales)하세요.

## Cloud, BYOC, 셀프 호스팅 비교하기

| 기능 | **Cloud** | **BYOC** | **셀프 호스팅** |
|---------|-----------|----------|-----------------|
| **인프라 운영 주체** | LangChain | LangChain이 컨트롤 플레인을 운영하고, 사용자가 데이터 플레인을 운영 | 사용자 |
| **민감한 데이터의 위치** | LangChain의 클라우드 | 사용자의 VPC | 사용자의 VPC |
| **업그레이드와 패치** | 자동 | 자동 | 수동 |
| **확장** | 자동 | 자동, LangChain이 관리 | 수동 |

[LangSmith Managed Agents](https://docs.langchain.com/langsmith/python/managed-agents-overview)는 Cloud, BYOC, [셀프 호스팅 LangSmith v0.18 이상](https://docs.langchain.com/langsmith/python/managed-agents-deploy#select-a-self-hosted-instance)에서 [베타](https://docs.langchain.com/langsmith/release-stages)로 사용할 수 있습니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

Cloud, BYOC, 셀프 호스팅은 에이전트 워크로드를 위해 [LangSmith Agent Server](agent-server.md)를 지원합니다. 토폴로지(Cloud 관리형, BYOC, 하이브리드, 컨트롤 플레인이 있는 셀프 호스팅, 독립 실행형)를 고르려면 [에이전트 배포하기](deploy-overview.md)를 참고하세요.

## 일반적인 구성

- **가장 빠르게 시작, 모든 것이 관리형.** Cloud의 [LangSmith Agent Server](agent-server.md)와 결합한 [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)입니다. LangChain이 플랫폼을 호스팅하며, LangSmith Agent Server를 사용하면 Agent Server도 호스팅합니다.
- **Bring Your Own Cloud.** 데이터는 사용자의 VPC에 남고 LangChain이 인프라를 관리합니다. [BYOC 개요](https://docs.langchain.com/langsmith/byoc)를 참고하세요.
- **관측 데이터가 자체 인프라에 있어야 하는 경우.** 에이전트 워크로드용 [셀프 호스팅 Agent Server 호스팅](https://docs.langchain.com/langsmith/deploy-with-control-plane)을 포함한 모든 Agent Server 호스팅 토폴로지와 결합한 셀프 호스팅 LangSmith입니다.
- **관측은 관리형, 에이전트는 자체 VPC에.** [하이브리드](https://docs.langchain.com/langsmith/hybrid) LangSmith Agent Server와 결합한 LangSmith Cloud입니다. 트레이스와 평가는 SaaS에 두고 에이전트 워크로드는 자체 인프라에 둡니다.
- **관측만, 에이전트 호스팅 없음.** Agent Server 호스팅이 없는 LangSmith Cloud 또는 셀프 호스팅입니다. 이미 앱을 실행하는 곳에서 에이전트를 실행하고 LangSmith로 트레이스를 보냅니다.

## 관련 문서

- **[계정 설정](admin.md)**

    계정을 만들고, API 키를 관리하고, 요금 등급을 선택합니다.

- **[플랜과 요금](https://www.langchain.com/pricing)**

    LangSmith 플랜과 등급을 비교합니다.

- **[관측](observability.md)**

    LLM 애플리케이션을 추적하고 모니터링합니다.
