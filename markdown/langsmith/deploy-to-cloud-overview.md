<!-- 원문: https://docs.langchain.com/langsmith/deploy-to-cloud-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Cloud에 배포하기

AWS, Azure, GCP에서 LangChain이 관리하는 Cloud 인프라에 LangSmith 에이전트를 배포합니다.

[LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)는 **에이전트 배포를 위한 관리형 플랫폼**입니다. LangChain이 AWS, Azure, GCP에서 [컨트롤 플레인](control-plane.md), [데이터 플레인](data-plane.md), [Agent Server](agent-server.md) 런타임, 지원 데이터베이스를 호스팅하고 운영합니다. 연결된 GitHub 저장소에 코드를 푸시하거나 `langgraph deploy` CLI를 실행하면 플랫폼이 빌드, 프로비저닝, 스케일링, 지속적인 운영을 처리합니다. 배포에는 [두 가지 유형](cloud-platform-features.md#deployment-types)이 있습니다.

- **Serverless**: 유휴 상태일 때 0으로 축소됩니다. 백그라운드 에이전트, 테스트, 지연 시간을 허용할 수 있는 프로덕션 워크로드에 적합합니다.
- **Dedicated**: 계속 켜져 있으며 여러 레플리카로 오토스케일링됩니다. 지연 시간에 민감한 프로덕션 워크로드에 적합합니다.

!!! info

    Cloud에서 실행되는 에이전트 배포에는 [Plus 이상의 요금제](https://www.langchain.com/pricing)가 필요합니다. 첫 에이전트 배포를 만들기 전에 `langgraph dev`로 애플리케이션이 로컬에서 실행되는지 확인하세요. [로컬 개발과 테스트](local-dev-testing.md)를 참고하세요.

- **[Cloud에 배포](deploy-to-cloud.md)**

    LangSmith UI나 `langgraph deploy` CLI에서 Cloud 배포를 만들고 구성하고 관리하는 단계별 설정 안내입니다.

- **[Cloud 플랫폼 기능](cloud-platform-features.md)**

    데이터 리전, 고정 IP, 페이로드 제한, 배포 유형, 관리형 데이터베이스 프로비저닝 등 Cloud 전용 플랫폼 동작에 대한 레퍼런스입니다.

- **[빠른 시작](deployment-quickstart.md)**

    몇 분 만에 첫 LangGraph 애플리케이션을 Cloud에 배포합니다.

Agent Server를 직접 구축하지 않고 코드 우선 Deep Agent를 배포하려면, [베타](https://docs.langchain.com/langsmith/release-stages) 단계의 관리형 런타임을 제공하는 [LangSmith Managed Agents](https://docs.langchain.com/langsmith/python/managed-agents-overview)를 사용할 수 있습니다.

## 다음 단계

- **[빠른 시작 실행하기](deployment-quickstart.md)**

    스타터 LangGraph 애플리케이션을 처음부터 끝까지 배포합니다.

- **[전체 배포 안내 읽기](deploy-to-cloud.md)**

    환경 변수, 비밀, 리비전, 배포 설정을 구성합니다.
