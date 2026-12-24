<!-- 원문: https://docs.langchain.com/langsmith/fleet/teams-app | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Microsoft Teams를 에이전트와 통합하기

LangSmith Fleet 에이전트를 자체 봇으로 Microsoft Teams에 추가합니다. 봇은 클릭 한 번으로 만들거나 직접 만든 Azure Bot에서 연결할 수 있습니다.

LangSmith Fleet에서는 각 에이전트가 자체 Microsoft Teams 봇을 가질 수 있습니다. 연결되면 에이전트는 다음을 수행할 수 있습니다.

- 누군가 개인 채팅에서 봇에 메시지를 보내거나, 채널 또는 그룹 채팅에서 봇을 **@mention**하면 실행을 시작합니다.
- Teams 대화에 답장하고 컨텍스트를 파악하기 위해 스레드를 읽습니다.
- Microsoft Graph 도구를 통해 Teams 채널과 메시지에 접근합니다.

각 봇은 하나의 에이전트와 함께 작동합니다.

## 설정 경로 선택하기

- **[클릭 한 번으로 Teams에 추가하기](#add-a-teams-bot-in-one-click)**

    LangSmith Cloud에서 Microsoft에 로그인하면 Fleet이 조직에 봇을 만듭니다.

- **[직접 만든 Azure Bot 사용하기](#use-your-own-azure-bot)**

    Azure Bot을 직접 만들어 Fleet에 연결합니다. 셀프 호스팅 LangSmith에서는 이 경로를 사용하세요.

## 클릭 한 번으로 Teams 봇 추가하기

LangSmith Cloud에서는 Fleet이 Microsoft 조직에 에이전트의 봇을 만들고 에이전트에 연결합니다.

### 요구 사항

- Fleet에 저장되어 있고 편집할 수 있는 에이전트.
- Microsoft Entra ID에 앱을 등록할 수 있는 Microsoft 회사 계정.
- 해당 계정이 리소스를 만들 수 있는 리소스 그룹이 있는 Azure 구독.

!!! note

    봇을 만들기 위해 LangSmith는 로그인한 사람의 자격으로 앱 등록을 만들고, 조직의 Teams 앱 카탈로그에 앱을 추가하고, Azure 리소스를 관리할 권한을 Microsoft에 요청합니다. 이러한 권한에는 관리자의 동의가 필요합니다. Microsoft 조직에서 누군가 처음 봇을 추가할 때 Application Administrator, Cloud Application Administrator 또는 Global Administrator가 로그인하여 조직을 대신해 동의해야 합니다. 그 이후에는 다른 사람도 관리자 없이 봇을 추가할 수 있습니다.

### 봇 추가하기

1. **에이전트의 채널에서 Microsoft Teams 열기**

    [Fleet](https://smith.langchain.com/agents)에서 에이전트를 엽니다. 사이드바에서 **Channels** 서랍을 펼치고 채널 연결을 시작한 다음 **Microsoft Teams**를 선택합니다.

    Fleet에 **Add to Teams**가 표시되지 않고 Azure Bot 설정이 열리면 [직접 만든 Azure Bot 사용하기](#use-your-own-azure-bot)를 따르세요.

2. **Microsoft에 로그인하기**

    **Add to Teams**를 클릭합니다. 봇은 30자로 줄인 에이전트의 이름을 사용합니다. 열리는 Microsoft 탭에서 회사 계정으로 로그인합니다.

3. **Azure Bot을 둘 위치 선택하기**

    Azure 구독과 리소스 그룹을 차례로 선택하고 **Create the bot**을 클릭합니다.

4. **설정이 끝날 때까지 기다리기**

    설정에는 몇 분이 걸릴 수 있습니다. 설정이 끝나면 Fleet은 **Added to Teams**를 표시하고, 봇을 에이전트에 연결하고, [Teams 도구](#add-teams-tools)를 추가합니다.

Fleet은 조직에 다음 리소스를 만들며, 각 리소스에는 봇의 이름이 표시됩니다.

- Microsoft Entra ID의 **앱 등록**. 봇은 이 앱 등록으로 로그인합니다. Fleet은 이에 대한 클라이언트 시크릿을 저장합니다.
- 선택한 구독과 리소스 그룹에 있는 무료(F0) 티어의 **Azure Bot**. Microsoft Teams 채널이 켜져 있습니다. 봇을 추가하면 Teams 채널에 대한 Microsoft 서비스 약관에 동의하는 것입니다.
- 조직의 앱 카탈로그에 있는 봇용 **Teams 앱**.

설정에 실패하면 Fleet은 이유와 오류 코드를 표시합니다. Fleet이 만들었지만 제거하지 못한 항목은 각 리소스의 링크와 함께 **Finish in Microsoft** 아래에 나열됩니다. 설정이 끝나기 전에 중단되면 에이전트의 Microsoft Teams 채널을 다시 열고 **Continue**를 클릭하여 중단된 지점부터 이어서 진행하세요.

### Teams에서 봇 승인받기

봇이 Teams에 도달하는 방식은 누가 로그인했는지에 따라 달라집니다.

- **Teams 관리자**: Fleet이 봇의 Teams 앱을 조직에 게시합니다. Teams에서 **Apps**, **Built for your org**를 차례로 열고 봇을 추가하세요.
- **그 외 사용자**: Fleet이 Teams 앱의 승인을 요청합니다. Teams 관리자가 [Teams 관리 센터](https://admin.teams.microsoft.com/policies/manage-apps)의 **Pending approval**에서 승인합니다. 그러면 사용자가 **Apps** > **Built for your org**에서 봇을 추가할 수 있습니다.

Teams에서 새로 게시된 봇이 켜지기까지 몇 시간이 걸릴 수 있으므로 봇이 메시지에 바로 응답하지 않을 수 있습니다.

누군가 Teams에서 봇을 처음 추가할 때까지 에이전트의 **Channels** 행에는 **Waiting for Teams admin**이 표시됩니다. 2일이 지나도 아무도 추가하지 않으면 Fleet은 Teams 관리자에게 승인 여부를 문의하도록 제안합니다. Teams 관리자가 앱을 거부하면 Fleet은 거부되었다고 표시합니다.

### 클릭 한 번으로 만든 봇 제거하기

봇을 연결한 사람만 봇을 제거할 수 있으며, 그 사람은 에이전트를 편집할 수 있어야 합니다.

봇을 제거하는 방법은 다음과 같습니다.

1. 에이전트의 **Channels** 서랍에서 Microsoft Teams 행의 메뉴를 열고 **Delete**를 클릭합니다.
1. **Sign in and remove**를 클릭한 다음 봇의 Microsoft 조직에 속한 계정으로 로그인합니다.

Fleet은 Microsoft에서 봇의 Teams 앱, Azure Bot, 앱 등록을 삭제한 다음 에이전트에서 채널을 제거합니다. Microsoft가 이 중 하나라도 삭제를 거부하면 Fleet은 각 항목의 링크와 함께 **Finish in Microsoft** 아래에 나열합니다. 예를 들어 게시된 Teams 앱은 Teams 관리자만 제거할 수 있습니다. 앱이 제거될 때까지 사용자는 Teams에서 봇을 계속 추가할 수 있지만 봇은 응답하지 않습니다.

다른 Microsoft 조직에 로그인하면 아무것도 제거되지 않습니다.

### 클릭 한 번으로 만든 봇이 있는 에이전트 삭제하기

에이전트를 삭제하면 Microsoft 로그인 없이 LangSmith에서 봇의 자격 증명이 삭제됩니다. 봇의 Teams 앱, Azure Bot, 앱 등록은 조직에 남아 있으며, Fleet은 에이전트를 삭제한 후 그곳에서 제거해야 할 항목을 나열합니다.

Microsoft에서도 봇을 제거하려면 봇을 연결한 사람이 삭제 대화 상자에서 **Remove the Teams channel first instead**를 클릭하면 됩니다.

<a id="set-up-the-teams-bot"></a>
<a id="create-an-azure-bot"></a>

## 직접 만든 Azure Bot 사용하기

Azure Bot을 직접 만들어 Fleet에 연결하고 Teams에 설치합니다. 셀프 호스팅 LangSmith를 사용하거나 Azure에서 봇을 직접 관리하려는 경우 이 경로를 사용하세요.

### 사전 준비 사항

- Fleet에 저장되어 있고 편집할 수 있는 에이전트. 저장하지 않은 에이전트에는 **Save your agent first to add a Teams bot**이 표시됩니다. 만들려면 [빠른 시작](quickstart.md)을 참고하세요.
- 리소스를 만들 권한이 있는 [Azure 계정](https://portal.azure.com).
- Microsoft Teams 조직에 사용자 지정 앱을 업로드하고 설치할 권한. Teams 관리자가 [사용자 지정 앱 업로드](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/deploy-and-publish/apps-upload)를 활성화해야 할 수 있습니다.

### 봇 설정하기

1. **Azure Bot 리소스 만들기**

    1. [Azure Portal](https://portal.azure.com)로 이동합니다.
    1. **Azure Bot**을 검색하고 **Create**를 클릭합니다.
    1. 필수 필드를 채웁니다.

        - **Bot handle**: 봇의 고유 식별자입니다.
        - **Subscription**: Azure 구독을 선택합니다.
        - **Resource group**: 새로 만들거나 기존 그룹을 선택합니다.
        - **Pricing tier** 및 **Data residency**: 조직에 맞는 설정을 선택합니다. [Azure Bot 요금](https://azure.microsoft.com/en-us/pricing/details/bot-services/)과 [지역화](https://learn.microsoft.com/en-us/azure/bot-service/bot-builder-concept-regionalization)를 참고하세요. 리전 봇만으로는 엔드투엔드 데이터 상주가 보장되지 않습니다.
        - **Type of App**: **Single Tenant**를 선택합니다.
        - **Creation type**: **Create new Microsoft App ID**를 선택합니다.

    1. **Review + create**를 클릭한 다음 **Create**를 클릭합니다.

    !!! note

        Azure는 더 이상 새로운 Multi Tenant 봇을 허용하지 않습니다.

2. **앱 자격 증명 가져오기**

    리소스가 생성된 후 다음을 수행합니다.

    1. 봇 리소스로 이동하여 왼쪽 사이드바에서 **Configuration**을 클릭합니다.

        ![사이드바의 Configuration이 강조 표시된 Azure Bot 개요](../../../langsmith/img/azure-bot-overview.png.webp)

    1. Fleet 설정 마법사에 사용할 **Microsoft App ID**와 **App Tenant ID**를 복사합니다.

        ![메시징 엔드포인트, Microsoft App ID, App Tenant ID가 강조 표시된 Azure Bot 구성](../../../langsmith/img/azure-bot-configuration.png.webp)

    1. App ID 옆의 **Manage Password**를 클릭합니다.
    1. **New client secret**을 클릭하고 설명을 추가한 다음 **Add**를 클릭합니다.
    1. 시크릿 ID가 아니라 시크릿의 **Value**를 복사합니다. 이 값은 한 번만 표시됩니다. 잃어버리면 새 시크릿을 만드세요.

3. **Azure 연결 구성하기**

    <a id="register-the-bot-in-fleet"></a>

    1. 다음 중 한 곳에서 Fleet 설정 마법사를 엽니다.

        - **에이전트에서**: 에이전트의 **Channels** 서랍에서 채널 연결을 시작하고 **Microsoft Teams**를 선택합니다. Fleet에 **Add to Teams**가 표시되면 **Use your own Azure bot instead**를 클릭합니다.
        - **Integrations에서**: [Fleet](https://smith.langchain.com)에서 **Integrations** > **Apps** > **Microsoft Teams**를 열고 **Add Teams bot**을 클릭합니다. 일부 워크스페이스에서는 **Integrations** > **Slack & Teams**를 열고 **Add Teams Bot**을 클릭합니다.

    1. Fleet 마법사의 첫 화면에서 웹훅 URL을 복사합니다.
    1. Azure Bot 리소스에서 **Configuration**으로 이동합니다. URL을 **Messaging endpoint**에 붙여 넣고 **Apply**를 클릭합니다. Streaming Endpoint는 필요하지 않습니다.
    1. **Channels**로 이동하여 **Microsoft Teams**를 선택하고 서비스 약관에 동의합니다.
    1. **Messaging** 탭에서 Teams 조직의 클라우드 환경을 선택하고 **Apply**를 클릭합니다.
    1. 연결된 채널 목록에 **Microsoft Teams**가 나타나는지 확인하고 상태를 점검합니다.

        ![Azure Bot의 Channels 사이드바와 정상 상태로 연결된 Microsoft Teams 채널이 강조 표시된 화면](../../../langsmith/img/azure-teams-channel-status.png.webp)

    !!! warning

        교체용 봇을 포함하여 새 Azure Bot마다 Teams 채널을 활성화하세요. 앱 패키지를 업로드해도 채널은 활성화되지 않습니다.

    자세한 내용은 [Microsoft Teams에 봇 연결하기](https://learn.microsoft.com/en-us/azure/bot-service/channel-connect-teams)를 참고하세요.

4. **봇 등록 및 연결하기**

    1. Fleet으로 돌아와 **Continue to Credentials**를 클릭하고 다음을 입력합니다.

        - **Bot display name**: 봇의 이름입니다.
        - **Azure App ID (Client ID)**: Azure의 Microsoft App ID입니다.
        - **Azure Tenant ID**: Azure의 App Tenant ID입니다. 도메인 이름이나 Fleet 워크스페이스 ID가 아니라 GUID를 사용하세요.
        - **Client Secret (App Password)**: 복사한 시크릿 값입니다.

        ![Azure Tenant ID와 클라이언트 시크릿 필드가 강조 표시된 Fleet Teams 봇 자격 증명 양식](../../../langsmith/img/fleet-teams-credentials.png.webp)

    1. **Continue**를 클릭한 다음 **Download Teams App Package**를 클릭합니다. 설치에 사용할 ZIP을 보관하세요.

        ![Download Teams App Package와 Continue가 강조 표시된 Fleet 마법사 화면](../../../langsmith/img/fleet-teams-package.png.webp)

    1. **Continue**를 클릭하고 에이전트를 선택한 다음 **Finish**를 클릭합니다. 목록에는 편집할 수 있는 에이전트만 표시됩니다. 에이전트의 **Channels** 서랍에서 시작했다면 대신 **Save & Connect**를 클릭하세요.

    완료하면 Fleet은 Microsoft를 통해 App ID, 테넌트 ID, 클라이언트 시크릿을 확인합니다. Microsoft가 이를 거부하면 Fleet은 자격 증명 단계로 돌아가 고쳐야 할 내용을 알려 줍니다. [Fleet이 봇의 자격 증명을 거부함](#invalid-credentials-error-during-registration)을 참고하세요. 성공하면 Fleet에 **Teams bot configured successfully**가 표시됩니다.

    !!! warning

        ZIP을 다운로드하거나 **Continue**를 클릭해도 봇은 저장되지 않습니다. Teams에서 봇을 테스트하거나 설치하기 전에 **Finish** 또는 **Save & Connect**를 클릭하세요.

5. **Teams에서 봇 설치 및 테스트하기**

    <a id="add-the-bot-to-teams"></a>

    1. Teams에서 **Apps** > **Manage your apps** > **Upload an app**으로 이동합니다.
    1. **Upload a custom app**을 선택하고 Fleet에서 다운로드한 ZIP을 선택합니다.

        ![Apps, Upload an app, Upload a custom app이 강조 표시된 Teams의 Manage your apps 페이지](../../../langsmith/img/teams-upload-custom-app.png.webp)

    1. 필요한 경우 조직의 승인 절차를 따른 다음 팀이나 채팅에 앱을 추가합니다.
    1. 메시지를 보내고 에이전트가 답장하는지 확인합니다. 채널과 그룹 채팅에서는 봇을 **@mention**하세요.

    새 App ID로 Azure Bot을 다시 만들었다면 그 봇의 새 패키지를 다운로드하세요. 삭제한 봇의 패키지를 재사용하지 마세요.

### 직접 만든 Azure Bot 제거하기

봇을 연결한 사람만 봇을 제거할 수 있으며, 그 사람은 봇의 에이전트를 편집할 수 있어야 합니다. 에이전트의 **Channels** 서랍에서 Microsoft Teams 행의 메뉴를 열고 **Delete**를 클릭한 다음 **Remove**를 클릭합니다.

LangSmith는 저장된 클라이언트 시크릿과 에이전트의 Teams 채널을 삭제합니다. 봇은 Azure에 남아 있으며, 더 이상 필요하지 않으면 Azure에서 삭제할 수 있습니다. 에이전트를 삭제해도 결과는 같습니다.

<a id="link-an-existing-bot-to-an-agent"></a>
<a id="link-the-bot-to-an-agent"></a>
<a id="link-from-the-integrations-page"></a>
<a id="link-from-the-agent-sidebar"></a>

## 봇을 다른 에이전트로 옮기기

각 Teams 봇은 봇을 추가한 에이전트에 속하며 그 에이전트와만 작동합니다. **Integrations**에는 워크스페이스의 Teams 봇과 해당 에이전트가 나열됩니다. 각 봇은 에이전트의 **Channels** 서랍에서 관리하세요.

봇을 다른 에이전트와 사용하려면 봇을 제거하고 다시 추가합니다.

- **클릭 한 번으로 만든 봇**: [봇을 제거](#remove-a-one-click-bot)한 다음 다른 에이전트의 **Channels** 서랍에서 새 봇을 추가합니다.
- **직접 만든 Azure Bot**: [봇을 제거](#remove-your-own-azure-bot)한 다음 같은 App ID, 테넌트 ID와 클라이언트 시크릿으로 다른 에이전트에 연결합니다.

## 에이전트가 누구로 실행되는지

Teams는 어느 쪽 [ID](agent-identity.md)를 사용하는 에이전트와도 작동합니다. Teams 메시지가 에이전트를 실행할 때 사용하는 계정은 에이전트의 ID와 공유 대상에 따라 달라집니다.

- **워크스페이스 전체에 공유된 고정 자격 증명**: 봇이 있는 대화에 참여한 누구나 봇을 사용할 수 있습니다. 에이전트는 봇을 연결한 사람으로 실행되며, 에이전트 자체 계정을 사용합니다.
- **그 외 모든 에이전트**: 각 사용자가 자신의 Microsoft 계정을 LangSmith에 한 번 연결하면, 메시지는 그 사용자의 자격으로 에이전트를 실행하고 그 사용자가 연결한 계정을 사용합니다. 사용자는 에이전트가 속한 워크스페이스의 구성원이어야 합니다. 워크스페이스 전체가 에이전트를 실행할 수 있는 경우가 아니라면, 에이전트의 소유자이거나 에이전트를 [공유받은](manage-agent-settings.md) 사람이어야 합니다.

Microsoft 계정을 연결하는 방법은 다음과 같습니다.

1. 봇에 메시지를 보냅니다. Microsoft 계정이 연결되어 있지 않으면 봇이 LangSmith 링크로 답장합니다.
1. 링크를 열고 **Sign in with Microsoft**를 클릭하여 Teams에서 사용하는 계정으로 로그인합니다.
1. LangSmith에 **Linked**가 표시되면 Teams로 돌아가 메시지를 다시 보냅니다.

연결된 사용자가 에이전트를 실행할 수 없으면 봇은 에이전트가 비공개라고 답장합니다.

실행에 계정 연결이 필요하면 봇이 계정마다 버튼이 있는 카드를 대화에 게시합니다. 계정을 연결한 다음 대화에 아무 메시지나 보내 계속하세요. 실행이 승인을 기다리는 경우 카드는 Fleet에서 응답하도록 요청합니다.

<a id="next-steps"></a>

## Teams 도구 추가하기

봇을 에이전트에 연결하면 Fleet이 두 가지 도구를 추가합니다.

- **Teams Bot Reply**(`teams_reply_to_message`): 메시지가 시작된 Teams 대화에 답장을 보냅니다. Fleet의 응답만으로는 Teams 답장이 되지 않습니다.
- **Teams Read Thread**(`teams_read_thread_messages`): 컨텍스트를 파악하기 위해 대화의 스레드를 읽습니다.

두 도구 모두 봇의 자격 증명을 사용하며 별도의 Microsoft Graph 인증이 필요하지 않습니다.

채널을 읽거나 다른 Teams 작업을 수행하려면 에이전트의 **Connections** 서랍에서 관련 Teams 도구를 추가하세요. Microsoft Graph 도구에는 인증이 필요할 수 있습니다. `teams_bot_send_proactive_message` 도구는 알림처럼 직접 답장이 아닌 메시지에 사용합니다.

## 문제 해결

### 설치 오류 해결하기

Teams는 "Incorrect bot configuration/registration, please check the bot settings."와 함께 `InvalidUserId`를 보고할 수 있습니다. 이 메시지만으로는 원인을 알 수 없습니다.

봇을 다시 만들거나 설정을 변경하기 전에 다음을 확인하세요.

- **Azure와 Fleet**: 올바른 클라우드에서 Teams 채널이 활성화되어 있는지 확인합니다. 봇의 App ID, 테넌트 ID, Single Tenant 앱 유형을 확인합니다. Fleet에서도 같은 ID를 사용하세요.
- **앱 패키지**: ZIP의 `manifest.json`에서 `bots[].botId`가 Azure Bot의 App ID와 일치하는지 확인합니다. 최상위 `id`는 Teams 앱을 식별하며 봇 ID와 다를 수 있습니다.
- **Teams 조직**: 의도한 조직에 설치하고, 조직 정책이 사용자 지정 앱을 허용하는지 확인합니다.

패키지를 설치하지 않고 테스트하려면 Azure Bot 리소스에서 **Channels** > **Microsoft Teams**를 엽니다. **Open in Teams**를 사용하거나, **Get bot embed code**를 선택하고 Teams HTTPS 테스트 링크를 엽니다. 같은 봇, 계정, 조직으로 메시지를 보내고 답장이 오는지 확인합니다.

이 선택적 진단은 프로덕션 배포용이 아닙니다. 사용자 지정 앱 업로드 권한이 필요할 수 있으며, 일부 클라우드에서는 임베드 코드를 사용할 수 없습니다. 채팅이 열리지 않으면 Azure 등록, Teams 채널, 정책을 확인하세요. 채팅은 열리지만 답장이 오지 않으면 Fleet, 메시징 엔드포인트, 자격 증명을 확인하세요. 답장은 오지만 패키지 설치에 실패하면 패키지와 정책을 확인하세요. 개인 채팅에서 답장이 온다고 해서 팀 또는 그룹 채팅 설치가 검증되는 것은 아닙니다.

오류가 계속되면 지원 요청을 위해 다음을 수집하세요.

- 정확한 실패 시각과 시간대, 도달한 단계, 오류 스크린샷.
- 실패한 요청 URL, HTTP 상태, 오류 응답, 그리고 있는 경우 요청 ID 또는 상관관계 ID.
- Azure Bot의 App ID, App Tenant ID, 앱 유형, Teams 채널 상태와 클라우드 환경.
- 실패한 설치에 사용한 바로 그 앱 ZIP.

!!! warning

    클라이언트 시크릿, 액세스 토큰, 쿠키, 인증 헤더 또는 가리지 않은 네트워크 캡처를 공유하지 마세요. 스크린샷이나 요청 세부 정보를 공유하기 전에 자격 증명을 가리세요.

<a id="invalid-credentials-error-during-registration"></a>

### Fleet이 봇의 자격 증명을 거부함

직접 만든 Azure Bot을 연결하면 Fleet은 Microsoft를 통해 자격 증명을 확인하고 Microsoft가 거부한 내용을 표시합니다.

- 앱 등록의 **Overview** 페이지에서 Application (client) ID와 Directory (tenant) ID를 복사합니다. 둘 다 GUID입니다.
- Secret ID가 아니라 클라이언트 시크릿의 **Value**를 사용합니다. 몇 분 이내에 추가한 시크릿은 작동하기까지 1분 정도 걸릴 수 있습니다.
- 시크릿이 만료되었다면 **Certificates & secrets**에서 새 시크릿을 추가하고 그 값을 사용합니다.

Fleet은 이미 연결된 봇도 거부합니다.

- **다른 LangSmith 워크스페이스에 연결됨**: 먼저 해당 워크스페이스에서 봇을 제거하세요.
- **이 워크스페이스에 이미 연결됨**: **Integrations**에서 봇을 삭제한 다음 다시 추가하세요.

<a id="configure-agent-behavior-optional"></a>
<a id="bot-works-in-direct-messages-but-not-in-channels"></a>

### 에이전트가 응답하지 않음

- Fleet 실행에서 `teams_reply_to_message` 호출과 그 결과를 확인합니다. 도구가 없으면 에이전트에 추가하세요. 에이전트가 도구를 호출하지 않으면 지침을 업데이트하고 다시 테스트하세요. 지침이 도구 호출을 보장하지는 않습니다.
- Fleet 스레드에서 승인 요청을, **Feed** 탭에서 오류를 확인하고, 에이전트의 채널이 [일시 중지](channels.md#pause-and-resume-channels)되었는지 확인합니다.
- 봇이 Microsoft 계정 연결 링크로 답장하거나 에이전트가 비공개라고 하면 [에이전트가 누구로 실행되는지](#who-the-agent-runs-as)를 참고하세요.
- 채널과 그룹 채팅에서는 봇을 **@mention**하고, 해당 팀이나 그룹 채팅에 앱이 설치되어 있는지 확인합니다.
- 클릭 한 번으로 만든 봇에 **Waiting for Teams admin**이 표시되면 Teams 관리자에게 봇의 Teams 앱을 승인했는지 문의하거나, **Apps** > **Built for your org**에서 봇을 추가하세요.
- 직접 만든 Azure Bot의 경우 Azure 메시징 엔드포인트가 Fleet의 웹훅과 일치하는지, Azure에서 클라이언트 시크릿이 만료되지 않았는지 확인합니다. 새 시크릿을 사용하려면 [봇을 제거](#remove-your-own-azure-bot)하고 다시 추가하세요.
