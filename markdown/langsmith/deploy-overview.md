<!-- 원문: https://docs.langchain.com/langsmith/deploy-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 배포하기

LangSmith Cloud, BYOC, 자체 인프라 또는 독립 실행형 서버의 LangSmith Agent Server에서 에이전트를 프로덕션에 배포합니다.

에이전트 워크로드용 런타임인 [LangSmith Agent Server](agent-server.md)에서 내구성 있는 실행, 실시간 스트리밍, 수평 확장을 갖춰 에이전트를 프로덕션에 배포하세요. Agent Server 호스팅은 이를 둘러싼 인프라와 배포 관리를 제공합니다. Cloud, BYOC 또는 자체 인프라에 배포하거나, 컨트롤 플레인 없이 독립 실행형 Agent Server를 실행할 수 있습니다.

!!! tip

    이 페이지는 에이전트가 실행되는 위치를 다룹니다. (관측, 평가, 프롬프트 엔지니어링을 위한) LangSmith 자체를 실행하는 위치는 별도의 선택입니다. 자세한 내용은 [플랫폼 설정](platform-setup.md)을 참고하세요.

## 에이전트 프레임워크 선택하기

Agent Server는 프레임워크에 구애받지 않습니다. 다음으로 만든 에이전트를 배포할 수 있습니다.

- **[LangGraph(및 LangChain)](deployment-quickstart.md)**

    LangGraph CLI와 앱 템플릿을 사용해 애플리케이션을 LangSmith에 배포합니다.

- **[Google ADK](https://docs.langchain.com/langsmith/deploy-google-adk)**

    `deployments-wrap-sdk` 패키지를 사용해 Google Agent Development Kit(ADK) 에이전트를 LangGraph로 배포합니다.

- **[다른 프레임워크](https://docs.langchain.com/langsmith/deploy-other-frameworks)**

    Functional API 또는 `deployments-wrap-sdk`로 Claude Agent SDK, Strands, CrewAI, AutoGen 및 기타 에이전트 프레임워크를 배포합니다.

- **[Deep Agents를 배포하려고 하시나요?](https://docs.langchain.com/langsmith/python/managed-agents-overview)**

    코드 우선 Deep Agents를 배포하기 위한 관리형 런타임인 LangSmith Managed Agents를 사용하세요.

## 호스팅 환경 선택하기

[컨트롤 플레인](control-plane.md)과 [데이터 플레인](data-plane.md)(Agent Server와 그 데이터베이스)을 실행할 위치에 따라 환경을 고르세요. 모든 인프라 유형은 같은 [Agent Server](agent-server.md) 런타임을 사용합니다.

- **[Cloud](deploy-to-cloud-overview.md)**

    AWS, Azure, GCP에서 LangChain이 완전히 관리합니다. LangSmith UI에서 GitHub로부터, 또는 [`langgraph deploy`](cli.md#deploy)로 배포를 만듭니다. [Plus 플랜 이상](https://www.langchain.com/pricing)이 필요합니다.

- **[컨트롤 플레인이 있는 셀프 호스팅](https://docs.langchain.com/langsmith/deploy-with-control-plane)**

    셀프 호스팅 LangSmith와 함께 자체 Kubernetes 클러스터에서 LangSmith Agent Server 컨트롤 플레인과 Agent Server를 실행합니다. Agent Server 호스팅이 활성화된 [Enterprise 플랜](https://www.langchain.com/pricing)이 필요합니다.

- **[하이브리드](https://docs.langchain.com/langsmith/hybrid)**

    LangChain이 관리하는 컨트롤 플레인과, 자체 인프라에 있는 Agent Server 및 그 데이터 플레인으로 구성됩니다. 트레이스는 LangSmith Cloud 또는 셀프 호스팅 LangSmith로 흐릅니다.

- **[독립 실행형 서버](https://docs.langchain.com/langsmith/deploy-standalone-server)**

    Docker, Compose 또는 Kubernetes로 Agent Server를 배포합니다. 자체 PostgreSQL, Redis, LangSmith 라이선스를 준비해야 하며 컨트롤 플레인은 없습니다. 선택적으로 Cloud나 셀프 호스팅 인스턴스로 [LangSmith 추적](observability.md)을 보낼 수 있습니다.

## 일반적인 구성

- **에이전트를 위한 관리형 호스팅.** [Cloud](deploy-to-cloud-overview.md)의 LangSmith Agent Server입니다. LangChain이 컨트롤 플레인, 데이터 플레인, 데이터베이스를 호스팅합니다. LangSmith Cloud와 함께 사용합니다.
- **에이전트는 자체 VPC에, 컨트롤 플레인은 관리형으로.** [하이브리드](https://docs.langchain.com/langsmith/hybrid) 방식의 LangSmith Agent Server입니다. LangChain이 컨트롤 플레인을 호스팅하고, 사용자가 Agent Server와 그 데이터 플레인을 호스팅합니다. LangSmith Cloud 또는 셀프 호스팅 LangSmith와 함께 사용합니다.
- **완전한 데이터 레지던시 또는 에어갭 환경.** [셀프 호스팅 Agent Server 호스팅](https://docs.langchain.com/langsmith/deploy-with-control-plane)입니다. 셀프 호스팅 LangSmith와 함께 자체 인프라에서 컨트롤 플레인과 Agent Server를 호스팅합니다.
- **에이전트 런타임만, 컨트롤 플레인 없이.** [독립 실행형 Agent Server](https://docs.langchain.com/langsmith/deploy-standalone-server)입니다. 컨트롤 플레인 없이 Docker나 Kubernetes로 Agent Server 컨테이너를 실행하며, 선택적으로 LangSmith Cloud나 셀프 호스팅으로 트레이스를 보냅니다.

## 요금 이해하기

LangSmith Cloud의 Agent Server는 각 Agent Server가 요청하는 컴퓨팅과 데이터베이스 리소스에 따라 요금이 청구됩니다.

!!! note

    LangSmith Cloud의 Agent Server 호스팅에는 Plus 또는 Enterprise 플랜이 필요합니다. 자세한 내용은 [요금 페이지](https://www.langchain.com/pricing)를 참고하세요.

- **[LangSmith Agent Server 청구](https://docs.langchain.com/langsmith/billing)**

    요율, 각 배포 크기의 시간당 비용, 배포 비용을 줄이는 방법을 확인하세요.

## 배포한 뒤

배포된 에이전트는 Agent Server 실행 모델을 사용합니다. 설정에는 **어시스턴트**, 상태에는 **스레드**, 워크로드에는 **실행**을 사용합니다. 기능, 인증, 서버 사용자 지정, 튜토리얼은 [Agent Server](agent-server.md)를 참고하세요.

- **[다시 배포하지 않고 프롬프트와 컨텍스트 업데이트하기](prompt-context-hub.md)**

    배포된 에이전트가 런타임에 가져오는 프롬프트와 버전이 관리되는 컨텍스트를 관리해, 전체 배포 없이 동작을 바꿀 수 있습니다.

- **[RemoteGraph로 배포와 상호작용하기](use-remote-graph.md)**

    배포된 그래프를 로컬에서 컴파일한 그래프처럼 클라이언트 코드에서 호출합니다.

- **[Engine으로 실패 찾고 고치기](https://docs.langchain.com/langsmith/engine)**

    에이전트가 프로덕션에서 실행되면 LangSmith Engine을 사용해 트레이스에서 반복되는 실패를 감지하고, 근본 원인을 진단하고, 해결하세요.

## 풀스택 웹 앱

채팅 UI가 있는 LangChain.js 에이전트를 출시하세요. Vite 예제는 별도의 Vite + React UI 뒤에서 LangSmith Agent Server로 에이전트를 실행합니다.

- **[풀스택 웹 앱](https://docs.langchain.com/langsmith/deploy-vite-langsmith)**

    LangChain.js 채팅 앱을 출시합니다. LangSmith Agent Server를 Vite + React UI와 결합합니다.
