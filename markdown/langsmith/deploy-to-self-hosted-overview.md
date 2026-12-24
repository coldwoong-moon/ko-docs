<!-- 원문: https://docs.langchain.com/langsmith/deploy-to-self-hosted-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅에 배포하기

데이터, 네트워킹, 리소스를 완전히 제어하면서 자체 인프라에서 LangSmith Agent Server를 호스팅합니다.

셀프 호스팅 Agent Server 호스팅은 직접 운영하는 인프라 안에서 [LangSmith Agent Server](agent-server.md)와 이를 지원하는 데이터베이스를 실행합니다. 전체 셀프 호스팅 LangSmith를 설치하면 컨트롤 플레인과 데이터 플레인 리스너도 직접 실행합니다.

LangChain은 컨테이너 이미지, Helm 차트, 라이선스를 제공합니다. 사용자는 Kubernetes 클러스터(또는 Docker 호스트), PostgreSQL, Redis, 그리고 환경에 맞는 네트워킹 도구와 관측 가능성 도구를 제공합니다. 데이터 상주 요구 사항, 규제 제약, 사용자 지정 네트워킹, 에어갭 요구 사항이 있을 때는 셀프 호스팅이 가장 좋은 배포 옵션입니다.

!!! info

    셀프 호스팅 배포에는 [Enterprise 요금제](https://www.langchain.com/pricing)와 그 요금제에 함께 제공되는 LangSmith 라이선스 키가 필요합니다. 설정 안내는 [셀프 호스팅 LangSmith](self-hosted.md)를 참고하세요.

## 토폴로지

LangSmith는 설정의 복잡도와 컨트롤 플레인 기능 사이의 절충이 서로 다른 세 가지 셀프 호스팅 토폴로지를 지원합니다. [플랫폼 기능](https://docs.langchain.com/langsmith/self-hosted-platform-features), [Agent Server 지표](self-hosted-agent-server-metrics.md), [진단](diagnostics-self-hosted.md) 레퍼런스 페이지는 세 가지 모두에 적용됩니다.

- **[전체 셀프 호스팅 플랫폼](deploy-with-control-plane.md)**

    [컨트롤 플레인](control-plane.md) UI와 API, [데이터 플레인](data-plane.md) 리스너, 관측 가능성, 평가, 에이전트 배포 관리를 포함하는 완전한 LangSmith 플랫폼입니다. 자체 네트워크 안에서 LangSmith 제품 경험을 원하는 팀에 가장 적합합니다.

- **[하이브리드](https://docs.langchain.com/langsmith/hybrid)**

    LangChain이 호스팅하는 컨트롤 플레인을 사용하고 데이터 플레인(Agent Server와 데이터베이스)은 자체 인프라에 둡니다. 관리형 배포 워크플로를 원하지만 에이전트 워크로드와 고객 데이터는 VPC 안에 있어야 할 때 가장 적합합니다.

- **[독립형 서버](deploy-standalone-server.md)**

    가장 가벼운 옵션으로, Agent Server 컨테이너(API + 큐 워커)를 자체 PostgreSQL 및 Redis와 함께 사용합니다. 컨트롤 플레인도 관리형 UI도 없습니다. 기존 인프라에 런타임을 내장하거나 에어갭 환경에서 실행하는 데 가장 적합합니다.

- **[플랫폼 기능](https://docs.langchain.com/langsmith/self-hosted-platform-features)**

    셀프 호스팅에만 해당하는 플랫폼 동작인 사용자 지정 Postgres와 Redis, 리스너, 리소스 사용자 지정에 대한 레퍼런스입니다.

- **[Agent Server 지표](self-hosted-agent-server-metrics.md)**

    Agent Server UI 지표와 내부 지표를 포함한 Agent Server의 Prometheus 및 Datadog 내보내기입니다.

- **[진단](diagnostics-self-hosted.md)**

    로그를 수집하고, 상태를 살펴보고, 셀프 호스팅 설치의 문제를 해결합니다.

## 관리 주체

셀프 호스팅에서는 인프라 운영의 소유권이 LangChain에서 사용자의 팀으로 옮겨 가며, 각 계층을 구성하고 운영하는 방식을 유연하게 제어할 수 있습니다.

|                                              | **관리 주체** | **실행 위치**           |
|----------------------------------------------|--------------------|-----------------------------|
| LangSmith 플랫폼(UI, API, 데이터 저장소)    | 사용자                | 자체 인프라         |
| Agent Server 런타임                         | 사용자                | 자체 인프라         |
| PostgreSQL과 Redis                         | 사용자                | 자체 인프라         |
| 앱의 CI/CD                          | 사용자                | 자체 CI 환경         |
| 업그레이드, 확장, 백업               | 사용자                | 자체 인프라         |

그 대신 자체 [Postgres](https://docs.langchain.com/langsmith/self-hosted-platform-features#custom-postgresql) 및 [Redis](https://docs.langchain.com/langsmith/self-hosted-platform-features#custom-redis)와 통합하고, 워크로드에 맞게 [CPU와 메모리](https://docs.langchain.com/langsmith/self-hosted-platform-features#resource-customization) 크기를 정하고, 기존 네트워크와 관측 가능성 스택 안에서 운영할 수 있습니다. 이에 대응하는 클라우드 관리형 모델은 [클라우드에 배포하기](deploy-to-cloud-overview.md)를 참고하세요.

## 다음 단계

- **[토폴로지 고르기](deploy-standalone-server.md)**

    독립형 서버, 전체 플랫폼, 하이브리드를 비교해 알맞은 것을 찾습니다.

- **[Agent Server 호스팅 활성화하기](enable-self-hosted-agent-server.md)**

    컨트롤 플레인과 데이터 플레인을 추가해 셀프 호스팅 LangSmith에서 에이전트를 배포하고 관리합니다.
