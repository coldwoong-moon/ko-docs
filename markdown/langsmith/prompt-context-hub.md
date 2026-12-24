<!-- 원문: https://docs.langchain.com/langsmith/prompt-context-hub | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Prompt & Context Hub

에이전트가 프로덕션에서 사용하는 프롬프트와 컨텍스트를 저장하고, 버전을 관리하고, 업데이트합니다.

프롬프트, 검색 컨텍스트, 스킬, 작업 지침은 그것을 둘러싼 애플리케이션 코드보다 더 자주 바뀌며, 엔지니어가 아닌 사람이 편집해야 하는 경우도 많습니다. Prompt & Context Hub를 사용해 에이전트에서 코드가 아닌 부분을 저장하고, 버전을 관리하고, 검토하고, 업데이트하세요. 전체 배포 없이 동작을 바꿀 수 있고, 도메인 전문가가 자신이 가장 잘 아는 컨텍스트를 직접 관리할 수 있습니다.

[프롬프트](#prompts)는 모델에 보내는 개별 메시지 템플릿입니다. [컨텍스트](#context-hub)는 스킬이나 전체 에이전트를 정의하는 지침과 도구를 묶어 버전을 관리하는 묶음이며, 에이전트가 올바른 버전을 가져오도록 여러 환경으로 승격됩니다.

## 프롬프트

- **[프롬프트 만들고 업데이트하기](create-a-prompt.md)**

    UI나 SDK로 프롬프트를 만들고, 설정을 구성하고, 도구를 사용하고, 멀티모달 입력을 추가하고, 모델 제공자를 연결합니다.

- **[프롬프트 관리하기](manage-prompts.md)**

    태그로 정리하고, 변경 사항을 커밋하고, 웹훅을 트리거하고, 공개 프롬프트 허브로 공유합니다.

- **[프롬프트 허브 살펴보기](manage-prompts.md#public-prompt-hub)**

    프롬프트 태그를 살펴보고 관리하며 LangChain Hub의 커뮤니티 프롬프트를 찾아봅니다.

- **[플레이그라운드 열기](prompt-engineering-concepts.md#playground)**

    사용자 지정 엔드포인트와 모델 설정으로 프롬프트를 테스트하고 실험합니다.

- **[튜토리얼 따라 하기](optimize-classifier.md)**

    분류기 최적화와 고급 프롬프트 엔지니어링 같은 기법을 단계별로 배웁니다.

!!! info

    플레이그라운드에서 [Engine](https://docs.langchain.com/langsmith/ask-engine#prompt-engineering)에 프롬프트 최적화, 도구 생성, 출력 스키마 작성을 요청할 수 있습니다.

## Context Hub

- **[개념](context-engineering-concepts.md)**

    스킬, 에이전트, 버전 관리, 공유 등 컨텍스트 엔지니어링의 핵심 개념을 배웁니다.

- **[Context Hub 사용하기](use-the-context-hub.md)**

    컨텍스트를 만들고, 파일과 이력을 보고, 환경으로 승격합니다.

- **[SDK로 컨텍스트 관리하기](manage-contexts-sdk.md)**

    Context Hub의 에이전트와 스킬 저장소를 프로그램으로 푸시하고, 가져오고, 나열하고, 삭제합니다.

- **[커밋 웹훅 설정하기](context-hub-webhooks.md)**

    워크스페이스의 모든 에이전트 및 스킬 커밋을 외부 HTTPS 엔드포인트로 보냅니다.

!!! note

    LangSmith 인스턴스를 설정하려면 [플랫폼 설정 절](platform-setup.md)에서 클라우드, 하이브리드, 셀프 호스팅 중 하나를 고르세요. 모든 옵션에 관측, 평가, 프롬프트 엔지니어링, 배포가 포함됩니다.
