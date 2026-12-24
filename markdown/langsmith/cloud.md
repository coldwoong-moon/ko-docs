<!-- 원문: https://docs.langchain.com/langsmith/cloud | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Cloud(SaaS)

LangChain이 모든 LangSmith 인프라와 서비스를 운영하는 완전 관리형 호스팅 옵션인 LangSmith Cloud를 시작합니다.

LangSmith Cloud는 LangSmith의 완전 관리형 호스팅 옵션입니다. LangChain은 리전에 따라 GCP, AWS, Azure에서 [LangSmith UI](https://smith.langchain.com), API, 데이터 저장소를 호스팅하고 운영합니다. 인프라, 업데이트, 확장, 유지 관리도 LangChain이 처리하므로 설치하거나 운영할 것이 없습니다.

!!! note

    대신 자체 클라우드 환경에 데이터를 보관하려면 [Bring Your Own Cloud(BYOC)](byoc.md)나 [셀프 호스팅 LangSmith](self-hosted.md)를 참고하세요. 세 가지를 모두 비교하려면 [호스팅 옵션](platform-setup.md)을 참고하세요.

## 시작하기

LangSmith Cloud 사용을 시작하려면 다음과 같이 하세요.

1. **리전에 계정 만들기**

    [계정과 API 키를 만드세요](create-account-api-key.md). 가입할 때 조직의 데이터가 있어야 하는 [리전](cloud-regions.md#region-urls)을 선택하세요. 가입한 뒤에는 조직을 다른 리전으로 옮길 수 없습니다.

2. **조직 설정하기**

    팀을 위한 [워크스페이스를 설정](set-up-hierarchy.md)한 다음 [사용자를 초대하고 역할을 배정](user-management.md)하세요.

3. **(선택 사항) 네트워크 접근 구성하기**

    방화벽이 트래픽을 제한한다면 [LangSmith Cloud IP 주소를 허용 목록에 추가](cloud-ip-allowlist.md)하세요. Enterprise 고객은 공용 인터넷 대신 [사설 연결](cloud-private-connectivity.md)로 접속할 수 있습니다. 조직으로 들어오는 접근을 제한하려면 [조직 IP 허용 목록](ip-allowlist.md) 사용을 요청하세요. 사설 서비스에 접근하거나 샌드박스 이그레스를 자체 네트워크로 라우팅하려면 [터널](https://docs.langchain.com/langsmith/tunnels)이나 [릴레이](https://docs.langchain.com/langsmith/relays)의 베타 사용을 요청하세요.

4. **개발 시작하기**

    [관측성 빠른 시작](observability-quickstart.md)으로 첫 트레이스를 보내거나 [평가 빠른 시작](evaluation-quickstart.md)으로 실험을 실행하세요. LangSmith Cloud에서 에이전트를 실행할 수 있도록 LangChain은 [Agent Server](agent-server.md)도 호스팅합니다. [Cloud에 배포하기](deploy-to-cloud-overview.md)를 참고하세요.

## 살펴보기

- **[리전](cloud-regions.md)**

    리전 URL과 각 리전이 트레이스, 인증, 청구 데이터를 저장하는 위치.

- **[리전 FAQ](regions-faq.md)**

    리전별 인스턴스에 대한 규정 준수, 리전 선택, 요금 관련 질문.

- **[아키텍처](cloud-architecture-and-scalability.md)**

    모든 리전이 실행하는 구성 요소와 이를 호스팅하는 GCP, AWS, Azure 서비스.

- **[IP 주소](cloud-ip-allowlist.md)**

    방화벽이나 VPC의 허용 목록에 추가할 고정 이그레스 및 인그레스 IP 주소.

- **[사설 연결](cloud-private-connectivity.md)**

    AWS PrivateLink, GCP Private Service Connect, Azure Private Link로 연결합니다. Enterprise 전용입니다.

- **[터널](https://docs.langchain.com/langsmith/tunnels)**

    아웃바운드 전용 커넥터를 통해 LangSmith Cloud에서 사설 네트워크의 서비스에 접근합니다. 요청하면 베타로 사용할 수 있습니다.

- **[릴레이](https://docs.langchain.com/langsmith/relays)**

    선택한 샌드박스 아웃바운드 연결을 자체 네트워크의 커넥터로 라우팅합니다. 요청하면 베타로 사용할 수 있습니다.

- **[API 속도 제한](cloud-rate-limits.md)**

    GCP US와 GCP EU 리전에서 각 API 엔드포인트가 적용하는 요청 제한.
