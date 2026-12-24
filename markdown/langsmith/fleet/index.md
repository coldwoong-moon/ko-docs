<!-- 원문: https://docs.langchain.com/langsmith/fleet/index | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Fleet을 사용한 노코드 에이전트

코드 없이 유용한 AI 에이전트를 만듭니다. 템플릿에서 시작하고 계정을 연결한 다음, 제어권을 유지하면서 에이전트가 일상적인 작업을 처리하게 하세요.

LangSmith Fleet은 AI 에이전트를 만들고 관리하는 노코드 플랫폼입니다. 템플릿으로 에이전트를 만들고, 계정을 연결하고, 제어권을 유지하면서 에이전트가 일상적인 작업을 처리하게 할 수 있습니다.

Fleet으로 다음을 할 수 있습니다.

- 이메일 초안 작성, 업데이트 요약, 정보 정리 같은 일상 작업을 자동화합니다.
- 자주 사용하는 앱을 연결하여 에이전트의 작업에 컨텍스트를 제공합니다.
- 채팅이나 업무 공간(예: Slack)에서 사용하여 작업 흐름 속에서 도움을 받습니다.
- 중요한 작업에 대한 간단한 승인으로 제어권을 유지합니다.

## 빌드 시작하기

- **[AI로 빌드하기](https://smith.langchain.com/agents)**

    만들려는 에이전트를 설명하면 Fleet이 주요 지점에서 입력을 받기 위해 일시 중지하면서 에이전트를 빌드합니다.

- **[템플릿으로 빌드하기](quickstart.md)**

    미리 구성된 에이전트에서 시작하여 사용자 지정합니다.

## 시작하기

1. **가입하기**

    [LangSmith 계정](https://smith.langchain.com/agents?skipOnboarding=true)에 가입합니다.

2. **에이전트 만들기**

    원하는 에이전트를 설명하여 AI로 빌드하거나 템플릿에서 시작합니다. AI로 빌드하면 에이전트가 스스로 구성하고 주요 지점에서 입력을 받기 위해 일시 중지합니다. [템플릿 살펴보기](https://www.langchain.com/templates).

3. **계정 연결하기**

    에이전트가 사용할 서비스에 안전하게 로그인합니다.

4. **사용해 보기**

    에이전트를 실행하고 몇 번의 클릭으로 지침을 반복 개선합니다.

## 개인정보 처리방침 및 고지 사항

Slack용 LangSmith Fleet App은 개인정보 처리방침에 따라 서드파티 데이터를 수집, 관리, 저장합니다. 데이터 처리 방식에 대한 자세한 내용은 [개인정보 처리방침](https://www.langchain.com/privacy-policy)을 참고하세요.

Fleet은 AI에 대해 다음과 같은 접근 방식을 사용합니다.

- **모델**: LangSmith 플랫폼을 통해 제공되는 LLM을 사용합니다
- **데이터 보존**: 사용자 데이터는 LangSmith의 데이터 보존 정책에 따라 보존됩니다
- **데이터 테넌시**: 데이터는 LangSmith 조직 설정에 따라 처리됩니다
- **데이터 상주**: 데이터 상주는 LangSmith 구성을 따릅니다

!!! warning

    고지 사항은 다음과 같습니다.

    - **AI 생성 콘텐츠**: 에이전트의 모든 응답은 AI가 생성하며 오류나 부정확한 내용이 포함될 수 있습니다. 중요한 정보는 항상 확인하세요.
    - **데이터 사용**: Slack 데이터는 LLM 학습에 사용되지 않습니다. 워크스페이스 데이터는 비공개로 유지되며 에이전트 기능을 제공하는 데만 사용됩니다.
    - **투명성**: Fleet은 위의 권한 섹션에 설명된 대로 워크스페이스에 추가된 후 수행할 작업을 투명하게 공개합니다.

## 더 알아보기

- [핵심 사항: 연결, 자동화, 메모리, 승인](https://docs.langchain.com/langsmith/fleet/essentials)
- [템플릿으로 만들기](templates.md)
- [워크스페이스 설정하기](workspace-admin.md)
- [앱과 서비스 연결하기](tools.md) 및 [원격 연결 사용하기](mcp-framework.md)
- [워크스페이스 에이전트와 비공개 에이전트 중 선택하기](manage-agent-settings.md)
- [안내가 표시되면 계정 인가하기](auth-format.md)
- [앱에서 에이전트 호출하기](https://docs.langchain.com/langsmith/fleet/code)

!!! note

    **Fleet은 Enterprise 플랜의 셀프 호스팅 LangSmith에서 사용할 수 있습니다**. 설정은 [Fleet 활성화하기](../enable-self-hosted-fleet.md)를 참고하세요.
