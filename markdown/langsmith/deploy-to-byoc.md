<!-- 원문: https://docs.langchain.com/langsmith/deploy-to-byoc | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC에 배포하기

Bring Your Own Cloud 데이터 플레인에 LangSmith Agent Server를 배포합니다.

[Bring Your Own Cloud(BYOC)](byoc.md)는 고객의 클라우드 환경에서 LangSmith Agent Server를 실행합니다. 데이터 플레인은 LangChain이 운영하므로 기반 인프라를 관리하지 않고도 에이전트를 배포할 수 있습니다. 자세한 내용은 [공동 책임 모델](byoc-shared-responsibility.md)을 참고하세요.

## 배포하기 전에

활성 상태의 데이터 플레인과 그 데이터 플레인에 있는 LangSmith 워크스페이스가 필요합니다. 데이터 플레인이 없으면 [AWS](byoc-onboarding-aws.md), [Azure](byoc-onboarding-azure.md), [Google Cloud](byoc-onboarding-gcp.md)용 온보딩 가이드를 따르세요.

데이터 플레인은 기본적으로 비공개 엔드포인트를 사용합니다. 워크스페이스를 열기 전에 [데이터 플레인의 네트워크에 연결](byoc-usage.md#find-your-data-plane-endpoint)하고, Chrome이나 Edge에서는 [로컬 네트워크 접근을 허용](byoc-usage.md#allow-local-network-access-in-chrome-and-edge)하세요.

## Agent Server 만들기

LangSmith에서 BYOC 데이터 플레인에 있는 워크스페이스로 전환한 다음 **Agent Servers**에서 새 배포를 시작합니다. 소스를 선택합니다.

- **Docker 이미지**: [`langgraph build`](cli.md#build)로 애플리케이션을 패키징합니다. 데이터 플레인이 접근할 수 있는 레지스트리에 이미지를 푸시한 다음 **Image Path**에 경로를 입력합니다.
- **GitHub 저장소**: 데이터 플레인 안에서 소스로부터 빌드하려면 [GitHub 빌드를 활성화](byoc-deploy-from-github.md)합니다.

GitHub 빌드, 0으로 스케일링, 전용 배포, 모니터링, 사용자 지정 네임스페이스, 배포별 ID를 활성화하려면 [BYOC 선택 기능](byoc-optional-features.md)을 참고하세요.

## 배포 사용하기

[BYOC 사용 가이드](byoc-usage.md)를 참고해 데이터 플레인 엔드포인트를 찾고, 트레이스와 API 요청을 그 엔드포인트로 보내도록 애플리케이션을 구성하세요.
