<!-- 원문: https://docs.langchain.com/langsmith/byoc-monitoring-logs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC의 모니터링과 로그

BYOC 데이터 플레인의 Agent Server 배포에 인프라 지표와 검색 가능한 배포 로그를 활성화합니다.

배포 모니터링은 인프라 지표와 검색 가능한 배포 로그를 추가합니다. 텔레메트리는 고객의 클라우드 환경에 남으며 클라우드 제공자 요금이 발생합니다. AWS와 Google Cloud는 BYOIAM과 함께 이 기능을 지원하지 않습니다.

사용하는 클라우드에 해당하는 단계를 완료합니다.

- **AWS**: 관측 가능성 권한을 포함한 최신 AWS 프로비저닝 역할을 사용하는지 확인합니다. 데이터 플레인이 도메인 필터링과 함께 AWS Network Firewall을 사용한다면 도메인 규칙에서 `aps-workspaces.<region>.amazonaws.com`을 허용합니다. LangSmith는 CloudWatch Logs와 Amazon Managed Service for Prometheus를 사용합니다.
- **Azure**: 데이터 플레인의 `data_planes` 항목에 `deployment_observability = true`를 설정하고 Terraform을 적용합니다. 접근 모듈의 안내에 따라 리소스 제공자를 등록합니다. Container Insights가 이미 다른 워크스페이스로 로그를 보내고 있다면 그 설정을 바꾸기 전에 지원팀과 조율하세요. LangSmith는 Log Analytics와 Azure Monitor를 사용합니다. BYOIAM 사용 여부와 관계없이 동작합니다.
- **Google Cloud**: `deployment_observability = true`를 설정하고 Terraform을 적용합니다. 로그 싱크 관리 권한이 프로젝트에 적용되므로 LangSmith 전용 프로젝트를 사용합니다. Cloud Logging 버킷 이름과 버킷을 직접 만들어야 하는지를 지원팀에 확인합니다. 만들어야 한다면 데이터 플레인의 프로젝트와 리전에 버킷을 만든 다음 준비가 끝났다고 지원팀에 알립니다. LangSmith는 Cloud Logging과 Managed Service for Prometheus를 사용합니다. 컨테이너 로그가 데이터 플레인의 리전에 남아야 한다면 `regional_container_logs = true`도 설정하고 지원팀에 리전 컨테이너 로그 활성화를 요청합니다.

활성화한 뒤에는 배포의 **Monitoring** 탭을 열어 지표를 확인합니다. 로그를 살펴보려면 **Overview** > **Revisions**에서 리비전을 열고, 런타임 로그는 **Server**를, 빌드 로그는 제공되는 경우 **Build**를 선택합니다. Terraform 권한을 제거하기 전에는 지원팀과 조율하세요.

모니터링은 요청을 받으면 LangChain이 활성화합니다. 요청 절차와 BYOIAM 설정은 [BYOC 선택 기능](byoc-optional-features.md)을 참고하세요.
