<!-- 원문: https://docs.langchain.com/langsmith/byoc | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Bring Your Own Cloud(BYOC)

고객의 클라우드 환경에 LangSmith 서비스를 배포하고 데이터를 저장하며, 인프라의 운영, 스케일링, 업그레이드는 LangChain이 맡습니다.

!!! note

    BYOC는 [Enterprise 요금제](https://www.langchain.com/pricing) 고객만 사용할 수 있습니다.

Bring Your Own Cloud(BYOC)를 사용하면 고객의 클라우드 환경에 LangSmith 서비스를 배포하고 데이터를 저장하면서, 인프라의 운영, 스케일링, 업그레이드는 LangChain에 맡길 수 있습니다. BYOC는 데이터에 대한 완전한 주권이 필요하지만 인프라를 프로비저닝하고 관리하는 부담은 원하지 않는 조직에 적합합니다.

BYOC는 책임 분담 모델을 사용합니다. 컨트롤 플레인은 LangChain의 클라우드에서 실행되고, 데이터 플레인은 전적으로 고객의 클라우드 환경에서 실행됩니다. LangChain이 관리하는 것과 고객이 관리하는 것에 대한 자세한 내용은 [BYOC 공동 책임 모델](byoc-shared-responsibility.md)을 참고하세요.

## 시작하기

LangSmith BYOC를 배포하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요. LangChain 팀이 조직에 BYOC를 활성화한 뒤 [AWS](byoc-onboarding-aws.md), [GCP](byoc-onboarding-gcp.md), [Azure](byoc-onboarding-azure.md)용 온보딩 가이드를 따라 첫 번째 데이터 플레인을 만듭니다. 각 가이드에는 해당 클라우드의 사전 요구 사항이 나와 있습니다.

## 리전과 클라우드 제공자

BYOC는 AWS에서 정식 출시(GA)되었습니다. GCP와 Azure의 BYOC는 [베타](release-stages.md)로 제공됩니다.

### AWS

다음 AWS 리전 어디에나 LangSmith BYOC를 배포할 수 있습니다.

| 지역 | AWS 리전 |
|------|-------------|
| **미국** | `us-east-1`, `us-east-2`, `us-west-1`, `us-west-2` |
| **캐나다** | `ca-central-1` |
| **EU** | `eu-central-1`, `eu-west-1`, `eu-west-2`, `eu-west-3`, `eu-north-1` |
| **APAC** | `ap-south-1`, `ap-northeast-1`, `ap-northeast-2`, `ap-northeast-3`, `ap-southeast-1`, `ap-southeast-2` |

AWS 컨트롤 플레인은 AWS 데이터 플레인을 어디에 두든 `us-east-2`의 [aws.smith.langchain.com](https://aws.smith.langchain.com)에서 실행됩니다. 미국 밖에 데이터 플레인을 프로비저닝하면 민감한 애플리케이션 데이터는 그 리전에 남고 컨트롤 플레인 메타데이터는 미국에 남습니다.

| 컨트롤 플레인(미국) | 데이터 플레인(고객의 리전) |
|--------------------|--------------------------|
| 사용자, 역할, 청구, 조직 구성, SSO 구성, API 키 | 트레이스, 실험, 데이터셋, Insights 실행, 주석 대기열, 워크스페이스 시크릿, 그 밖의 모든 민감한 애플리케이션 데이터 |

### GCP

GCP의 BYOC는 모든 GCP 리전에서 실행할 수 있습니다. 필요한 리전이 아직 활성화되지 않았다면 LangChain 팀에 추가를 요청하세요.

GCP 컨트롤 플레인은 `us-central1`에서, LangSmith 미국 리전인 [smith.langchain.com](https://smith.langchain.com)에서 실행됩니다. 컨트롤 플레인 메타데이터와 데이터 플레인 애플리케이션 데이터의 구분은 똑같이 적용됩니다. 설정 방법은 [GCP의 BYOC 온보딩](byoc-onboarding-gcp.md)을, LangSmith가 프로젝트에 배포하는 항목은 [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)를 참고하세요.

### Azure

Azure의 BYOC는 모든 Azure 리전에서 실행할 수 있습니다. 필요한 리전이 아직 활성화되지 않았다면 LangChain 팀에 추가를 요청하세요.

Azure 컨트롤 플레인은 `centralus`의 [azure.smith.langchain.com](https://azure.smith.langchain.com)에서 실행됩니다. 컨트롤 플레인 메타데이터와 데이터 플레인 애플리케이션 데이터의 구분은 똑같이 적용됩니다. 설정 방법은 [Azure의 BYOC 온보딩](byoc-onboarding-azure.md)을, LangSmith가 구독에 배포하는 항목은 [Azure의 BYOC 아키텍처](byoc-architecture-azure.md)를 참고하세요.

## 사용 가능한 기능

AWS에서는 다음 기능이 지원됩니다. GCP와 Azure 베타에서 사용할 수 있는 기능은 배포 전에 LangChain 팀에 요구 사항을 확인하세요.

- **[관측 가능성](observability.md)**: 추적, 프로젝트, 대시보드, 알림.
- **[평가](evaluation.md)**: 데이터셋, 실험, 평가자, 주석 대기열.
- **[Insights](insights.md)**: 트레이스를 자동으로 분석해 사용 패턴, 일반적인 에이전트 동작, 실패 유형을 드러냅니다.
- **[Engine과 채팅하기](https://docs.langchain.com/langsmith/ask-engine)**(BYOC 워크스페이스에서는 **Chat**으로 표시): 워크스페이스 안에서 트레이스, 스레드, 프롬프트, 평가를 분석합니다.
- **[프롬프트 엔지니어링](prompt-context-hub.md#prompts)**: 프롬프트와 프롬프트 커밋.
- **[LangSmith Agent Server](agent-server.md)**: LangSmith Agent Server 컨트롤 플레인이 데이터 플레인의 클러스터 안에서 실행되므로 에이전트 관리 계층과 에이전트가 모두 비공개 네트워크에서 실행됩니다.
- **[샌드박스](sandboxes.md)**: 데이터 플레인의 엔드포인트를 가리킨다는 점을 빼면 CLI와 SDK 사용법이 클라우드와 같습니다.
- **[LLM Gateway](llm-gateway.md)**: 하나의 LangSmith API 키로 여러 제공자의 모델을 호출하고, 지출, 요청 한도, 데이터 보호 정책을 중앙에서 적용합니다.
- **[LLM 인증 프록시](llm-auth-proxy-self-hosted.md)**: 모델 호출에 자체 인증 흐름을 적용해 제공자 자격 증명이 최종 사용자에게 노출되지 않게 합니다.
- **[LangSmith MCP](langsmith-remote-mcp.md)**: MCP 호환 클라이언트를 LangSmith에 연결해 데이터를 쿼리합니다.
- **[Fleet](fleet/index.md)**: 템플릿, 커넥터, 채널로 노코드 에이전트를 만들고 실행합니다.
- **[SmithDB](smithdb-sdk-migration.md)**: 트레이스 데이터를 위해 만든 관측 가능성 백엔드로, 고객의 클라우드 환경에서 AWS는 S3, GCP는 Cloud Storage, Azure는 Blob Storage에 데이터를 영구 저장합니다. 2026년 10월 21일 이후에 만든 데이터 플레인은 SmithDB만 실행합니다. ClickHouse는 사용 중단되었으며 LangSmith v0.19에서 지원이 끝납니다.
- **[Engine](engine.md)**: 프로덕션 트레이스에서 발견된 반복 이슈를 자동으로 탐지하고 진단하고 해결합니다. BYOC에서 Engine은 고객의 모델 제공자에서 모델을 실행하며, GitHub App과 Slack 앱은 LangSmith UI에서 구성합니다. [BYOC의 Engine](engine-byoc.md)을 참고하세요.
- **[LangSmith Managed Agents](managed-agents-overview.md)**: 커넥터, 채널, 일정을 갖춘 심층 에이전트를 만들고 실행합니다.

!!! note

    BYOC에는 Managed Agents CLI와 SDK v0.10 이상을 사용하세요. 시작하려면 [Managed Agents 빠른 시작](managed-agents-quickstart.md)을 따르세요.
