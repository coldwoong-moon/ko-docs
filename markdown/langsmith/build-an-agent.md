<!-- 원문: https://docs.langchain.com/langsmith/build-an-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Studio 시작하기

Studio에서 에이전트를 설명하고 Engine이 구성 초안을 작성하게 한 다음, 코드를 작성하지 않고 검토, 저장, 테스트합니다.

Studio는 [LangSmith Managed Agents](managed-agents-overview.md)로 빌드하는 가장 쉬운 방법입니다. 에이전트가 할 일을 설명하면 [Engine](https://docs.langchain.com/langsmith/ask-engine)이 빌드합니다.

결과로 만들어진 [에이전트](agent-registry.md#agent)는 나중에 UI나 코드에서 편집할 수 있습니다. 코드로 시작하려면 [로컬에서 시작하기](managed-agents-quickstart.md)를 참고하세요.

Studio에서 에이전트를 빌드하는 방법은 다음과 같습니다.

1. **새 에이전트 시작하기**

    LangSmith에서 **All agents**가 선택된 상태로 왼쪽 내비게이션의 [**Studio**](https://smith.langchain.com/studio/connect)를 클릭한 다음 **Build a new agent**를 클릭합니다.

    ![Studio의 Build an agent 화면. Build me an agent that이라고 적힌 프롬프트 상자, 모델 메뉴, 보내기 아이콘, 템플릿 카드 여섯 개, Build in code 버튼이 있습니다.](../../langsmith/img/studio-build-an-agent-light.png.webp)

2. **에이전트 설명하기**

    "Build me an agent that…"이라고 적힌 상자에 에이전트가 할 일을 설명합니다. 예시에서 시작하려면 템플릿 카드를 클릭합니다.

    (선택 사항) Engine이 에이전트 초안을 작성하는 데 사용할 모델을 선택합니다. 이 선택은 Engine으로 초안을 작성할 때만 적용됩니다. 에이전트 자체의 모델은 나중에 구성합니다.

3. **초안 생성하기**

    **Build with AI** 아이콘을 클릭합니다.

    이제 LangSmith가 에이전트를 만들고 구성을 엽니다.

    !!! note

        **Finish**를 클릭하지 않았더라도 이 시점부터 에이전트가 존재합니다. 제거하려면 **Cancel**을 클릭한 다음 **Delete agent**를 클릭합니다.

4. **에이전트 구성하기**

    구성 화면에서 에이전트를 편집할 수 있습니다.

    준비되면 **Configure agent** 헤더의 **Finish**를 클릭합니다. 완료하면 채팅 패널이 닫히고 에이전트를 테스트할 수 있는 Studio로 돌아갑니다.

5. **에이전트 테스트하기**

    완료하면 Studio가 에이전트와의 채팅을 엽니다. 메시지를 보내 사용해 보세요. 에이전트가 응답하면 채팅 옆의 트레이스 패널이 실행의 트레이스로 채워집니다.

    나중에 에이전트의 트레이스를 찾으려면 에이전트를 선택하고 **Tracing**을 엽니다.

## 함께 보기

- **[Studio에서 테스트하기](studio.md)**

    Studio에서 에이전트를 시각화하고, 상호작용하고, 디버그합니다.

- **[에이전트 탐색하기](navigate-agents.md)**

    에이전트 사이를 이동하고 에이전트의 Overview를 읽습니다.

- **[에이전트 레지스트리](agent-registry.md)**

    조직 전체의 에이전트를 등록하고 거버넌스를 적용합니다.

- **[에이전트 환경](agent-environments.md)**

    환경이 에이전트의 트레이스를 나누는 방식을 알아봅니다.
