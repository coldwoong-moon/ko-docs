<!-- 원문: https://docs.langchain.com/langsmith/observability | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 관측(Observability)

LangSmith로 LLM 애플리케이션을 계측하고, 트레이스를 조사하고, 프로덕션의 성능을 모니터링합니다.

LangSmith Observability는 개별 트레이스부터 프로덕션 전체의 성능 지표까지 LLM 애플리케이션을 완전히 들여다볼 수 있게 해 줍니다. 트레이스는 에이전트가 프로덕션에서 한 일의 기록입니다. 트레이스를 사용해 실패를 디버깅하고, 품질을 모니터링하고, 평가 기준이 되는 데이터셋을 만드세요.

!!! info

    LangSmith는 많은 프레임워크 및 제공자와 함께 동작합니다. [사용 가능한 통합](integrations.md)을 살펴보고 OpenAI, Anthropic, CrewAI, Vercel AI SDK, Pydantic AI 등 사용 중인 스택을 연결하세요.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 LangSmith 추적을 추가하고, 고치고, 검토하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 시작하기

1. **계정 만들기**

    [smith.langchain.com](https://smith.langchain.com)에서 가입합니다(신용카드 불필요).
    **Google**, **GitHub** 또는 **이메일**로 로그인할 수 있습니다.

2. **API 키 만들기**

    [Settings 페이지](https://smith.langchain.com/settings) > **API Keys** > **Create API Key**로 이동합니다.
    키를 복사해 안전하게 보관합니다.

계정과 API 키가 준비되면 추적을 설정합니다.

- **[추적 설정하기](observability-quickstart.md)**

    환경 변수, 프레임워크 통합 또는 SDK를 사용해 몇 분 만에 앱에 추적을 추가합니다.

- **[RAG 애플리케이션 추적하기](observability-llm-tutorial.md)**

    단계별 튜토리얼을 따라 검색 증강 생성(RAG) 앱을 처음부터 끝까지 계측합니다.

## 조사와 모니터링

- **[트레이스 보기](view-traces.md)**

    Messages, Turns, Details 보기에서 스레드와 실행(run)을 살펴봅니다.

- **[성능 모니터링하기](dashboards.md)**

    대시보드를 만들고 알림을 설정해 품질을 추적하고 문제를 일찍 발견합니다.

- **[자동화 설정하기](rules.md)**

    규칙, 웹훅, 온라인 평가로 워크플로를 자동화합니다.

- **[피드백 수집하기](attach-user-feedback.md)**

    대기열이나 인라인 주석을 사용해 출력에 주석을 달고 사용자 피드백을 모읍니다.

- **[Engine으로 실패 찾고 고치기](https://docs.langchain.com/langsmith/engine)**

    LangSmith Engine으로 트레이스에서 반복되는 문제를 자동으로 감지하고, 근본 원인을 진단하고, 해결합니다.

애플리케이션이 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 통해 모델을 호출한다면 게이트웨이가 모든 호출을 직접 추적하므로 코드에서 추적을 설정할 필요가 없습니다. 그 트레이스가 어디에 나타나고 무엇을 기록하는지는 [LLM Gateway 트레이스 보기](https://docs.langchain.com/langsmith/llm-gateway-traces)를 참고하세요.

용어와 핵심 개념은 [관측 개념](observability-concepts.md)을 참고하세요. 트레이스 요금, 보존, 한도는 [사용량과 요금](usage-and-billing.md)을 참고하세요.

!!! note

    LangSmith 인스턴스를 설정하려면 [플랫폼 설정 절](platform-setup.md)에서 클라우드, 하이브리드, 셀프 호스팅 중 하나를 고르세요. 모든 옵션에 관측, 평가, 프롬프트 엔지니어링, 배포가 포함됩니다.
