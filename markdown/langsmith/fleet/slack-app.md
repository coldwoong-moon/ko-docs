<!-- 원문: https://docs.langchain.com/langsmith/fleet/slack-app | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Slack을 에이전트와 통합하기

LangSmith Fleet을 Slack 워크스페이스에 연결하여 팀이 직접 태그할 수 있는 Slack 봇으로 에이전트를 사용합니다.

Fleet은 어떤 에이전트든 팀이 채널에서 태그하거나 직접 메시지를 보낼 수 있는 Slack 팀원으로 만들어 줍니다. 봇은 에이전트 앞단의 중계기가 아니라 에이전트 자체이며, 에이전트 고유의 지침, 도구, 권한으로 실행됩니다. 모든 에이전트가 자체 Slack 앱을 가질 수 있으므로 Slack 워크스페이스 하나에서 에이전트 수만큼 Slack 봇을 실행할 수 있습니다. 예를 들어 하나는 지원 요청을 분류하고, 하나는 온콜 로테이션을 지켜보고, 하나는 리서치를 깊이 파고들게 할 수 있습니다.

## 설정 경로 선택하기

- **[LangSmith Cloud](#set-up-slack-on-langsmith-cloud)**

    Slack을 한 번 연결한 다음 클릭 한 번으로 원하는 에이전트에 Slack 앱을 추가합니다.

- **[셀프 호스팅](#set-up-slack-on-self-hosted)**

    Slack OAuth 제공자를 구성한 다음 에이전트별로 사용자 지정 Slack 앱을 만들거나 공유 Slack 앱을 연결합니다.

설정을 마친 후 다음을 참고하세요.

- [Slack에서 에이전트 사용하기](#use-your-agent-in-slack): 봇을 채널에 초대하고, 태그하고, 승인 요청에 응답합니다.
- [Slack 도구 추가하기](#add-slack-tools): 트리거된 방식과 관계없이 에이전트가 Slack에 게시할 수 있게 합니다.
- [문제 해결](#troubleshooting): 응답하지 않거나 멘션을 거부하는 봇을 고칩니다.

## 에이전트가 Slack에서 할 수 있는 일

연결되면 에이전트는 다음을 수행할 수 있습니다.

- 채널의 멘션, 다이렉트 메시지, 그룹 다이렉트 메시지에서 실행을 시작합니다.
- 멘션된 스레드에 답장합니다.
- 컨텍스트를 파악하기 위해 스레드와 채널 기록을 읽습니다.
- 수신한 메시지의 첨부 파일을 읽습니다.
- 민감한 도구에서 일시 중지하고 Slack에서 승인을 받습니다.

각 에이전트는 정확히 하나의 Slack 앱에 대응합니다.

!!! warning

    **AI 생성 콘텐츠**: Slack에서 에이전트가 보내는 모든 응답은 AI가 생성하며 오류나 부정확한 내용이 포함될 수 있습니다. 중요한 정보는 항상 확인하세요.

!!! info

    Fleet의 Slack 통합에는 별도의 직접 요금이 없습니다. 다만 에이전트 실행과 트레이스는 조직의 요금제에 따라 [LangSmith 플랫폼](https://smith.langchain.com)을 통해 청구됩니다.

    현재 요금 정보는 [LangSmith 요금 페이지](https://www.langchain.com/pricing)를 참고하세요.

## LangSmith Cloud에서 Slack 설정하기

LangSmith Cloud에서는 Fleet이 각 에이전트의 Slack 앱을 대신 만들고 설치합니다. Slack을 한 번 연결한 다음 클릭 한 번으로 원하는 에이전트에 Slack 앱을 추가하세요.

### 사전 준비 사항

- Fleet의 기존 에이전트. 만들려면 [빠른 시작](quickstart.md)을 참고하세요.
- 앱을 설치할 수 있는 Slack 워크스페이스.

### 1단계. Fleet Slack 매니저 연결하기

Fleet Slack 앱은 워크스페이스의 매니저 역할을 합니다. 한 번의 연결로 다음 두 가지 권한이 부여됩니다.

- **Slack 도구 접근**: 에이전트가 메시지를 게시하고, 채널과 스레드 기록을 읽고, 다이렉트 메시지를 보내는 데 필요한 봇 스코프입니다.
- **앱 관리**: Fleet이 에이전트 전용 Slack 앱을 만들고 사용자를 대신하여 워크스페이스에 설치할 수 있게 하는 스코프입니다. 이 스코프 덕분에 클릭 한 번으로 배포할 수 있습니다.

연결하려면 [Fleet](https://smith.langchain.com/agents)에서 **Integrations** 페이지를 열고 **Slack**을 검색한 다음 Slack 카드에서 **Connect**를 클릭합니다. 에이전트에 Slack 앱을 처음 추가할 때도 Fleet이 그 자리에서 이 연결을 실행하므로, 바로 [2단계](#step-2-add-a-slack-app-to-an-agent)로 건너뛰고 메시지가 표시될 때 인증해도 됩니다.

!!! note

    워크스페이스에서 누군가 처음 연결하면 Slack이 요청을 Slack 워크스페이스 관리자에게 전달할 수 있습니다. 관리자는 요청을 검토할 때 다음 중 하나를 선택할 수 있습니다.

    - **Fleet의 앱 설치 허용**: 이후 워크스페이스의 누구나 추가 승인 없이 Fleet에서 Slack 에이전트를 만들 수 있습니다.
    - **앱마다 승인 요구**: Fleet이 만드는 모든 Slack 에이전트는 설치되기 전에 별도의 관리자 승인을 받아야 합니다.

    워크스페이스에서 앱별 승인을 요구한다면 [관리자 승인이 필요한 앱 추가하기](#add-an-app-that-needs-admin-approval)를 따르세요.

### 2단계. 에이전트에 Slack 앱 추가하기

1. **에이전트에 Slack 추가하기**

    [Fleet](https://smith.langchain.com/agents)에서 에이전트를 선택하고 구성 사이드바를 엽니다. **Channels** 서랍을 펼치고 **Slack**을 선택합니다. **Add to Slack**을 클릭합니다. 아직 Slack을 연결하지 않았다면 Fleet이 먼저 [매니저 인증](#step-1-connect-the-fleet-slack-manager)을 실행합니다.

    (선택 사항) 다른 Slack 봇의 메시지로도 실행을 시작할 수 있게 하려면 **Advanced**를 펼치고 **Allow bot triggers**를 활성화합니다.

2. **설치 확인하기**

    Fleet은 에이전트의 이름을 딴 Slack 앱을 에이전트의 설명과 아이콘으로 만들어 워크스페이스에 설치합니다. 그러면 봇이 채널에 초대하고 멘션하는 방법에 관한 팁을 다이렉트 메시지로 보냅니다.

    앱이 연결되었는지 확인하려면 에이전트의 구성 사이드바에서 **Channels** 서랍을 펼치세요. 작동 중인 Slack 채널에는 **Active** 상태가 표시됩니다.

### 관리자 승인이 필요한 앱 추가하기

Slack 워크스페이스에서 앱마다 관리자 승인을 요구하면 Fleet은 새 앱을 설치하는 대신 초안으로 저장합니다. 설정을 완료하려면 두 차례를 거쳐야 합니다.

1. 보류 중인 Slack 행에서 **Finish setup**을 클릭합니다. Slack이 창을 열면 **Request**를 클릭하여 앱을 워크스페이스 관리자에게 보냅니다.
1. 관리자가 승인하면 Fleet으로 돌아와 **Finish setup**을 다시 클릭합니다. Fleet이 앱을 설치하고 채널을 활성화합니다.

## 셀프 호스팅에서 Slack 설정하기

셀프 호스팅 배포는 Fleet Slack 매니저를 사용하지 않습니다. 대신 인스턴스에 Slack OAuth 제공자를 한 번 구성합니다. 그런 다음 Fleet이 생성하는 매니페스트로 각 에이전트의 사용자 지정 Slack 앱을 만들거나, 채널에 [공유 Slack 앱을 연결](#connect-the-shared-slack-app)합니다.

### 인바운드 Slack 요청 허용하기

BYOC 및 셀프 호스팅 배포에서 생성된 Slack 앱은 데이터 플레인에 대한 인바운드 HTTPS 접근이 필요합니다. Slack은 앱 매니페스트의 이벤트 구독 URL과 상호작용 URL로 이벤트와 버튼 상호작용을 보냅니다. Slack Web API에 대한 아웃바운드 접근만으로는 충분하지 않습니다.

Slack 앱을 만들기 전에 다음 옵션 중 하나를 구성하세요.

- **퍼블릭 엔드포인트**: 데이터 플레인의 Slack 웹훅 엔드포인트를 HTTPS로 공개적으로 연결할 수 있게 합니다. 데이터 플레인이 퍼블릭 로드 밸런서를 사용하도록 변경하려면 지원팀에 문의하세요.
- **프록시 서비스**: 데이터 플레인을 비공개로 유지하고, 퍼블릭 HTTPS 엔드포인트가 있는 리버스 프록시를 통해 Slack 요청을 클러스터로 전달합니다. 또는 Slack에 대한 아웃바운드 WebSocket 연결을 유지하고 이벤트를 트리거 서버로 전달하는 Socket Mode 프록시를 사용합니다. 프라이빗 클러스터 프록시 설정에 도움이 필요하면 지원팀에 문의하세요.

요청을 리버스 프록시로 전달할 때 요청 본문과 Slack 서명 헤더를 보존하세요. 생성된 앱은 기본적으로 Socket Mode를 비활성화합니다. Socket Mode 프록시를 사용하려면 앱과 프록시를 추가로 구성해야 합니다.

이 요구 사항은 Slack에서 호출되는 에이전트에 적용됩니다. 아웃바운드 전용 Slack 도구나 Engine 알림과 알림 통지에는 적용되지 않습니다.

### 1단계. Slack OAuth 제공자 설정하기

에이전트가 Slack을 사용하려면 모든 셀프 호스팅 인스턴스에서 먼저 이 일회성 설정을 해야 합니다. 이 설정은 에이전트의 [Slack 도구](#add-slack-tools)를 활성화하고 Slack 채널을 켭니다. Slack 채널이 켜져야 2단계에서 사용자 지정 앱을 추가할 수 있습니다.

1. **Helm 구성하기**

    제공자 ID를 정합니다(예: `slack-oauth-provider`). OAuth 제공자를 보관하는 조직과 함께 [`langsmith_config.yaml`](../kubernetes.md#configure-your-helm-charts)에 추가하고 배포합니다.

    ```yaml
    fleet:
      oauth:
        # Organization ID where OAuth providers are configured
        providerOrgId: "<your-org-id>"
        slackOAuthProvider: "<provider-id>"
    ```

    ```bash
    helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
    ```

    Fleet 파드가 다시 시작되는지 확인합니다. 이 시점에서 제공자 ID는 이름일 뿐입니다. 이 ID가 가리키는 제공자는 나머지 단계에서 만듭니다.

2. **제공자용 Slack 앱 만들기**

    [api.slack.com/apps](https://api.slack.com/apps)로 이동하여 **Create New App**을 클릭합니다.

3. **봇 스코프 추가하기**

    **OAuth & Permissions**에서 다음 봇 토큰 스코프를 추가합니다.

    - `channels:history`
    - `channels:read`
    - `chat:write`
    - `files:write`
    - `groups:history`
    - `groups:read`
    - `im:history`
    - `im:read`
    - `im:write`
    - `mpim:history`
    - `mpim:read`
    - `team:read`
    - `users:read`
    - `users:read.email`

4. **LangSmith에 제공자 등록하기**

    Slack 앱의 **Basic Information**에서 **Client ID**와 **Client Secret**을 복사합니다. LangSmith에서 **Settings > OAuth Providers**로 이동하여 제공자를 추가합니다.

    - **Provider ID**: `slackOAuthProvider`로 설정한 ID입니다.
    - **Client ID**: Slack 앱에서 가져옵니다.
    - **Client Secret**: Slack 앱에서 가져옵니다.
    - **Authorization URL**: `https://slack.com/oauth/v2/authorize`
    - **Token URL**: `https://slack.com/api/oauth.v2.access`

    `providerOrgId`로 설정한 조직에 등록하세요. Fleet은 그 조직에서 제공자를 찾으므로, 다른 곳에 등록한 제공자는 알 수 없는 제공자 오류로 실패합니다.

5. **Slack에 리디렉션 URI 추가하기**

    Slack 앱에서 **OAuth & Permissions > Redirect URLs**로 이동하여 다음을 추가합니다. `<hostname>`은 LangSmith 호스트 이름으로, `<provider-id>`는 제공자 ID로 바꾸세요.

    ```
    https://<hostname>/host-oauth-callback/<provider-id>
    ```

`slackOAuthProvider`를 설정하기 전에는 Fleet이 Slack 트리거를 등록하지 않고, **Add Slack App**은 비활성화된 상태로 유지되며, 에이전트에 Slack 채널이 나타나지 않습니다.

!!! note

    [2단계](#step-2-create-a-custom-slack-app)의 각 사용자 지정 Slack 앱에는 자체 OAuth 제공자가 생기며, 설정 마법사가 붙여 넣은 자격 증명으로 이를 등록합니다. 그래서 2단계에서 별도의 클라이언트 ID, 클라이언트 시크릿, 서명 시크릿을 요구합니다.

### 2단계. 사용자 지정 Slack 앱 만들기

봇이 실행할 에이전트에서 이 흐름을 시작하세요. 그러면 완료할 때 Fleet이 앱을 연결해 줍니다.

1. **Slack 설정 대화 상자 열기**

    에이전트를 선택하고 구성 사이드바를 엽니다. **Channels** 서랍을 펼치고 **Slack**을 선택합니다.

    **Integrations** 페이지에서 시작할 수도 있습니다. 왼쪽 탐색 메뉴에서 **Slack & Teams**를 선택한 다음 **Slack Apps** 섹션에서 **Add Slack App**을 클릭하세요.

2. **Slack에서 앱 만들기**

    1. 봇의 이름을 입력합니다.
    1. **Create Slack App**을 클릭합니다. Fleet이 앱 매니페스트가 미리 채워진 Slack API 사이트를 엽니다.
    1. 봇을 설치할 워크스페이스를 선택합니다.

    !!! warning

        이 흐름 밖에서 Slack 앱을 만들지 마세요. 생성된 매니페스트가 Fleet에 필요한 이벤트 구독 URL, 상호작용 URL, OAuth 리디렉션 URL, 스코프를 설정합니다. 직접 만든 앱은 이벤트를 받지 못합니다.

3. **앱 자격 증명 입력하기**

    Fleet으로 돌아와 **Continue To Credentials**를 클릭하고 새 Slack 앱에서 다음 값을 복사합니다.

    - **App ID**: **Basic Information**에서 가져옵니다.
    - **Client ID**: **Basic Information > App Credentials**에서 가져옵니다.
    - **Client secret**: **Basic Information > App Credentials**에서 가져옵니다. Slack에서 **Show**를 클릭하고 전체 값을 복사하세요.
    - **Signing secret**: **Basic Information > App Credentials**에서 가져옵니다. Slack에서 **Show**를 클릭하고 전체 값을 복사하세요.

    (선택 사항) 다른 Slack 봇의 메시지로도 실행을 시작할 수 있게 하려면 **Allow bot triggers**를 활성화합니다.

    **Save Credentials**를 클릭합니다.

4. **OAuth 연결하기**

    1. **Connect OAuth**를 클릭합니다. Slack이 인증 창을 엽니다.
    1. **Allow**를 클릭하여 워크스페이스에 앱을 설치합니다.

    **관리자 승인이 필요한 Slack 앱**: Slack에 **Allow** 대신 **Request**가 표시되면 워크스페이스에서 관리자 승인을 요구하는 것입니다.

    1. Slack 창에서 **Request**를 클릭하여 관리자에게 설치 요청을 보냅니다. 실제로 관리자에게 알리는 것은 이 단계입니다.
    1. Fleet으로 돌아와 **Save & Request Approval**을 클릭합니다. 이름과 달리 이 버튼은 관리자가 승인한 후 이어서 진행할 수 있도록 앱을 초안으로 저장하기만 합니다.

    [초안 Slack 앱 완료하기](#finish-a-draft-slack-app)를 참고하세요.

5. **설정 완료하기**

    **Finish**를 클릭합니다. 에이전트에서 시작했다면 Fleet이 앱을 그 에이전트에 연결합니다. **Integrations** 페이지에서 시작했다면 드롭다운에서 에이전트를 선택하거나, **Finish Without Agent**를 클릭하고 나중에 연결하세요.

### 초안 Slack 앱 완료하기

**Save & Request Approval**을 클릭하면 앱이 초안으로 저장되므로 Slack 관리자가 설치 요청을 검토하는 동안 진행 상황이 유지됩니다. 초안은 **Slack Apps** 섹션의 **Pending Slack admin approval** 아래에 나타납니다.

관리자가 앱을 승인한 후 다음을 수행합니다.

1. **Integrations** 페이지의 왼쪽 탐색 메뉴에서 **Slack & Teams**를 선택하여 **Slack Apps** 섹션을 엽니다.
1. 초안에서 **Resume Setup**을 클릭합니다.
1. **Client secret**과 **Signing secret**을 다시 입력합니다. Fleet은 초안에 시크릿을 저장하지 않으므로 Slack에서 다시 복사하세요.
1. **Save Credentials**, **Connect OAuth**를 차례로 클릭한 다음 Slack에서 **Allow**를 클릭합니다.
1. 앱을 연결할 에이전트를 선택한 다음 **Finish**를 클릭합니다.

!!! note

    각 에이전트는 Slack 앱을 하나만 가질 수 있으며, 각 Slack 앱은 하나의 에이전트에만 연결할 수 있습니다.

### 공유 Slack 앱 연결하기

!!! note

    공유 Slack 앱에는 Helm 차트 버전 0.17.54 이상(LangSmith 0.17.77)이 필요합니다.

공유 Slack 앱은 [1단계](#step-1-set-up-the-slack-oauth-provider)에서 OAuth 제공자용으로 등록한 Slack 앱입니다. 인스턴스의 모든 에이전트가 사용할 수 있으므로 사용자는 자신의 Slack 앱을 만들지 않고 채널을 연결할 수 있습니다. 연결된 채널의 모든 메시지가 에이전트를 실행합니다.

공유 앱을 사용하려면 Helm 값에 `fleet.oauth.slackSigningSecret`이 필요하며, 해당 Slack 앱의 서명 시크릿으로 설정해야 합니다.

공유 앱을 통해 에이전트를 채널에 연결하는 방법은 다음과 같습니다.

1. 에이전트를 선택하고 구성 사이드바를 엽니다.
1. **Channels** 서랍에서 **Slack channel (shared app)**을 추가합니다.
1. Slack을 인증하고 채널을 선택합니다.

Fleet이 에이전트에 Slack 도구를 추가합니다. 에이전트는 각 사용자 자신의 Slack 연결을 통해 답장하므로, 에이전트가 답장하기 전에 각 사용자에게 일회성 **Connect Slack** 안내가 표시됩니다.

### 사용자 지정 Slack 앱 끄기

사용자가 공유 Slack 앱만 사용하게 하려면 인스턴스 전체에서 사용자 지정 Slack 앱 생성을 끄세요. Helm 값의 `commonEnv`에 다음을 추가하고 다시 배포합니다.

```yaml
commonEnv:
  - name: FF_CUSTOM_SLACK_APPS_DISABLED
    value: "true"
```

이 설정은 모든 워크스페이스와 관리자를 포함한 모든 사용자에게 적용됩니다. Fleet은 사용자 지정 Slack 앱 옵션을 숨기고 이를 만드는 요청을 거부합니다. 기존 사용자 지정 Slack 앱은 계속 작동합니다.

## Slack에서 에이전트 사용하기

앱이 설치되면 Slack을 벗어나지 않고 에이전트를 채널에 초대하고, 태그하여 실행을 시작하고, 승인 요청에 응답할 수 있습니다.

### 에이전트를 채널에 초대하기

1. Slack에서 에이전트를 사용할 채널로 이동합니다.
1. `/invite @YourAgentName`을 입력하여 초대합니다.
1. `@YourAgentName`으로 에이전트를 멘션하여 실행을 시작합니다. 에이전트가 스레드에 답장합니다.

봇에 다이렉트 메시지를 보내거나 그룹 다이렉트 메시지에 봇을 추가할 수도 있습니다.

### Slack에서 작업 승인 또는 거부하기

승인이 필요한 도구에서 에이전트가 일시 중지하면 Slack에 직접 요청을 올립니다. 메시지에는 도구와 작업의 이름이 **Approve** 및 **Deny** 버튼과 함께 표시되므로 Slack을 벗어나지 않고 응답할 수 있습니다.

자세한 내용은 [휴먼 인 더 루프](essentials.md#human-in-the-loop)를 참고하세요.

### Slack의 오류 메시지

실행 중에 에이전트에 오류가 발생하면 아무 응답도 하지 않는 대신 Slack 스레드에 답장합니다. 인증 오류 같은 일부 오류 유형에서는 문제를 해결할 수 있도록 답장에 더 자세한 정보가 포함됩니다.

## Slack 도구 추가하기

Slack 도구를 사용하면 에이전트가 메시지를 보내고, 스레드에 답장하고, 기록을 읽고, 다이렉트 메시지를 보낼 수 있습니다. 이 도구는 Slack, Fleet UI, 스케줄, 웹훅 중 무엇으로 에이전트가 트리거되었는지와 관계없이 작동합니다.

예를 들어 Fleet 채팅 UI에서 오래 걸리는 리서치 작업을 시작하고, 완료되면 Slack 메시지를 보내도록 에이전트에 지시할 수 있습니다.

Slack 도구를 추가하는 방법은 다음과 같습니다.

1. 에이전트를 연 다음 사이드바에서 **Connections** 서랍을 펼칩니다.
1. **Add connection**을 클릭하고, Slack이 아직 연결되어 있지 않으면 추가합니다.
1. 필요한 Slack 도구를 추가합니다.

    - **Send Channel Message**: 채널에 메시지를 게시합니다.
    - **Reply to Message**: 스레드에 답장합니다.
    - **Write Private Message**: 다이렉트 메시지를 보냅니다.
    - **Read Channel History**: 최근 채널 메시지를 읽습니다.
    - **Read Thread Messages**: 스레드의 답장을 읽습니다.

1. 메시지가 표시되면 Slack 연결을 인증합니다.

!!! tip

    에이전트에게 이 도구를 직접 추가하도록 요청할 수도 있습니다. 에이전트 채팅에서 "Add the Slack tools so you can respond to messages."라고 입력해 보세요.

!!! note

    각 도구를 승인 없이 실행하려면 **Auto**로, 실행 전에 승인을 요구하려면 **Ask**로 설정합니다. 자세한 내용은 [휴먼 인 더 루프](essentials.md#human-in-the-loop)를 참고하세요.

## 문제 해결

### 에이전트가 응답하지 않음

에이전트가 응답하지 않으면 다음을 시도해 보세요.

- BYOC 또는 셀프 호스팅 배포에서는 Slack이 퍼블릭 엔드포인트나 리버스 프록시를 통해 매니페스트의 두 요청 URL에 모두 연결할 수 있는지 확인합니다. 프라이빗 전용 엔드포인트는 Slack 이벤트를 받을 수 없습니다.
- Fleet UI의 스레드에서 오류를 확인합니다.
- 에이전트가 채널에 초대되었는지 확인합니다.
- **Channels** 서랍에서 Slack 채널이 일시 중지되지 않았는지 확인합니다.
- **Channels** 서랍에서 Slack 앱을 삭제한 다음 다시 설정합니다.

### 봇을 태그할 수 없음

봇을 태그할 수 없다는 비공개 메시지를 받았다면 해당 에이전트에 대해 사용자의 Slack ID가 승인되지 않은 것입니다. 에이전트 소유자가 실행 권한을 LangSmith 워크스페이스 전체에 공유하거나 해당 사용자에게 개별적으로 공유하는 방식으로 [에이전트를 공유](manage-agent-settings.md#change-access-to-the-agent)해야 합니다.

### Slack 앱이 계속 승인 대기 중임

보류 상태로 남아 있는 Slack 행은 Slack 관리자를 기다리는 중입니다. 관리자에게 Slack에서 앱을 승인해 달라고 요청한 다음 **Finish setup**을 다시 클릭하세요. [관리자 승인이 필요한 앱 추가하기](#add-an-app-that-needs-admin-approval)를 참고하세요.

### Add Slack App이 비활성화됨

셀프 호스팅에서 **Slack Apps** 섹션의 **Add Slack App** 버튼은 `fleet.oauth.slackOAuthProvider`를 설정할 때까지 비활성화됩니다. [Slack OAuth 제공자 설정하기](#step-1-set-up-the-slack-oauth-provider)를 참고하세요.

## 다음 단계

- **[도구 더 추가하기](tools.md)**

    에이전트에 추가 서비스를 연결합니다

- **[채널 더 추가하기](channels.md)**

    이메일, 스케줄 또는 웹훅 채널을 설정합니다

- **[템플릿 사용하기](templates.md)**

    미리 만들어진 에이전트 템플릿으로 시작합니다
