<!-- 원문: https://docs.langchain.com/langsmith/fleet/quickstart | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 빠른 시작

템플릿으로 에이전트를 빌드합니다

이 빠른 시작을 마치면 주의가 필요한 Gmail 메시지에 라벨을 붙이고 작업 전에 승인을 위해 일시 중지하는 Executive Assistant를 갖게 됩니다. 코드나 모델 API 키 없이 설정하고 채팅으로 제어합니다.

!!! info

    도움이 되는 비서에게 문자를 보내듯 채팅으로 에이전트와 상호작용합니다.

받은편지함, 캘린더, 일일 브리핑을 관리하는 미리 빌드된 **Executive Assistant** [템플릿](templates.md)에서 시작합니다.

## 시작하기 전에

다음이 필요합니다.

- LangSmith 계정([여기에서 가입](https://smith.langchain.com/agents?skipOnboarding=true))
- Gmail 계정
- Google Calendar

Fleet이 AI 모델을 대신 관리하므로 자체 모델 제공자 API 키가 필요하지 않습니다. 자세한 내용은 [모델](https://docs.langchain.com/langsmith/fleet/essentials#models)을 참고하세요.

## 1. 에이전트 만들기

1. **Fleet으로 이동하기**

    1. [LangSmith UI](https://smith.langchain.com)에서 왼쪽 내비게이션 위쪽의 **Switch to Fleet**을 클릭합니다.

2. **템플릿 선택하기**

    1. 왼쪽 내비게이션에서 **Templates**를 선택하거나, **My Agents**에서 **+**를 클릭하고 **From template**을 선택합니다.
    1. **Executive Assistant** 템플릿을 선택하여 에이전트를 만듭니다.
    1. 오른쪽 위의 **Create Agent**를 클릭합니다.

    !!! tip

        템플릿으로 시작하고 싶지 않다면 에이전트를 만들 때 **Build with AI** 또는 **New agent**를 선택하고 원하는 에이전트를 설명하세요. 에이전트가 스스로 구성하고 주요 지점에서 입력을 받기 위해 일시 중지합니다.

3. **지금은 채널 설정 건너뛰기**

    에이전트가 채널을 연결하도록 안내하면 **Skip for now**를 클릭합니다. 채널은 [이후 단계](#3-configure-your-agent)에서 연결합니다.

4. **온보딩 질문에 답하기**

    에이전트가 선호하는 방식으로 일하는 법을 알 수 있도록 정보를 제공합니다.

## 2. 도구 연결하기

에이전트가 Gmail 및 Google Calendar 계정에 연결하도록 요청합니다.

연결은 에이전트에 서비스를 사용할 수 있는 [도구](tools.md)를 제공합니다. [채널](channels.md)은 서비스가 에이전트를 트리거할 수 있게 합니다. 여기에서 Gmail과 Google Calendar를 연결한 다음 [에이전트 구성하기](#3-configure-your-agent)에서 Gmail을 채널로 추가합니다.

1. **Gmail 연결하기**

    1. **Gmail** 행에서 오른쪽의 **Connect**를 클릭합니다.
    2. 대화 상자에서 **+ Connect new account**를 클릭합니다.
    3. 계정을 선택하고 **Continue**를 클릭합니다.
    4. 권한을 검토하고 **Allow**를 클릭합니다.
    5. LangSmith가 다시 Fleet으로 리디렉션합니다. **Gmail**을 선택하여 행을 펼칩니다.
    6. **Choose account**를 클릭하고 3단계에서 선택한 계정을 선택합니다.

2. **Google Calendar 연결하기**

    1. Gmail을 연결할 때 Google 계정은 Gmail에 대해서만 인가되었고 Google Calendar에 대해서는 인가되지 않았습니다. 캘린더 접근 권한을 부여하려면 **Google Calendar** 행에서 오른쪽의 **Update permissions**를 클릭합니다.
    2. 대화 상자에서 **Reauthorize**를 클릭합니다.
    3. 계정을 선택하고 **Continue**를 클릭합니다.
    4. 권한을 검토하고 **Allow**를 클릭합니다.
    5. LangSmith가 다시 Fleet으로 리디렉션합니다. 대화 상자를 닫습니다.
    6. **Save and continue**를 클릭합니다.

!!! info

    에이전트는 부여한 작업을 수행할 때만 계정에 접근합니다. [에이전트 사이드바](https://docs.langchain.com/langsmith/fleet/essentials#agent-sidebar)나 Google 계정 설정에서 언제든지 접근 권한을 취소할 수 있습니다.

## 3. 에이전트 구성하기

에이전트를 구성하는 방법은 두 가지입니다.

- 에이전트와 직접 채팅하기
- [에이전트 사이드바](https://docs.langchain.com/langsmith/fleet/essentials#agent-sidebar)에서 설정 수정하기

이 섹션에서는 에이전트 사이드바를 사용하여 에이전트를 구성하는 방법을 설명합니다.

1. **에이전트 사이드바 열기**

    오른쪽 위의 **Configure**를 클릭하여 에이전트 사이드바를 엽니다.

2. **연결 보기**

    **Connections** 서랍을 펼칩니다. **Gmail**과 **Google Calendar**가 **Connected**로 표시됩니다. 둘 중 하나가 연결되지 않은 것으로 표시되면 계속하기 전에 [2. 도구 연결하기](#2-connect-tools)를 완료하세요.

3. **승인을 요청하도록 도구 구성하기**

    **Connections** 서랍에서 **Gmail**을 클릭하여 사용 가능한 도구를 봅니다. 기본적으로 도구는 활성화되어 있고 **Auto**로 설정되어 있으므로 승인 없이 실행됩니다.

    **Apply Label**에서 **Ask**를 클릭하면 에이전트가 일시 중지하고 계속하기 전에 승인을 기다립니다. 제안된 작업을 수락하거나, 거부하고 무엇을 바꿔야 하는지 에이전트에게 알릴 수 있습니다. 자세한 내용은 [휴먼 인 더 루프](https://docs.langchain.com/langsmith/fleet/essentials#human-in-the-loop)를 참고하세요.

4. **채널 연결하기**

    **Channels** 서랍을 펼칩니다. **Gmail**을 클릭합니다. **Connections**에서 설정한 계정을 선택합니다. **Confirm**을 클릭합니다.

5. **변경 사항 저장하기**

    사이드바 위쪽의 **Save**를 클릭하여 변경 사항을 저장한 다음 **X**를 클릭하여 패널을 닫습니다.

## 4. 에이전트 테스트하기

1. **에이전트에게 작업 보내기**

    에이전트 채팅에서 Executive Assistant를 사용해 보세요. 예를 들면 다음과 같습니다.

    > *Apply a "Review" label to emails that I receive, which require some kind of review from me.* (내가 받은 이메일 중 검토가 필요한 이메일에 "Review" 라벨을 붙여 줘.)

2. **에이전트의 작업 수락 또는 거부하기**

    **Accept**를 클릭하여 에이전트가 제안한 작업을 승인하거나, 무엇이 잘못되었는지 에이전트에게 알리고 **Reject**를 클릭합니다.

3. **Gmail 받은편지함 확인하기**

    **Accept**를 클릭했다면 이제 받은편지함에서 검토가 필요한 이메일에 **Review** 라벨이 붙어 있습니다.

## 에이전트 편집하기

에이전트의 지침을 업데이트하거나 도구를 더 추가하고 싶을 수 있습니다. 에이전트와 직접 채팅하여 업데이트를 요청하거나 [에이전트 사이드바](https://docs.langchain.com/langsmith/fleet/essentials#agent-sidebar)에서 구성할 수 있습니다.

- **Knowledge** 서랍에서 에이전트의 지침(`AGENTS.md`)을 편집합니다. [지침](https://docs.langchain.com/langsmith/fleet/essentials#instructions)을 참고하세요.
- **Connections** 서랍에서 통합과 도구를 추가하고, 각 도구를 자동으로 실행하거나 [승인을 요청](https://docs.langchain.com/langsmith/fleet/essentials#human-in-the-loop)하도록 설정합니다. [도구](tools.md)를 참고하세요.
- **Channels** 서랍에서 [Slack](https://docs.langchain.com/langsmith/fleet/slack-app), [Gmail](channels.md#add-a-gmail-channel) 또는 [Microsoft Teams](https://docs.langchain.com/langsmith/fleet/teams-app)를 연결합니다.
- **Schedules** 서랍에서 [스케줄](schedules.md)에 따라 에이전트를 실행합니다.
- **Advanced settings** 서랍에서 [모델](manage-agent-settings.md#change-the-model)을 변경합니다.

## 다음 단계

첫 에이전트를 만들었으니 다음을 살펴보세요.

- **[더 많은 템플릿 사용해 보기](templates.md)**

    일반적인 작업을 위해 미리 빌드된 에이전트를 살펴봅니다

- **[자동화 추가하기](https://docs.langchain.com/langsmith/fleet/essentials#channels)**

    채널(Slack, 이메일, 스케줄)로 에이전트를 자동 실행합니다

- **[더 많은 도구 연결하기](tools.md)**

    Slack, GitHub, Linear 등을 추가합니다

- **[복잡한 에이전트 빌드하기](https://docs.langchain.com/langsmith/fleet/essentials#sub-agents)**

    하위 에이전트를 사용하여 큰 작업을 나눕니다
