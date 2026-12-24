<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-slack/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 Slack 설정하기

Grafana 경보 - Slack 통합을 사용하면 경보가 발생 중일 때 Slack 알림을 보낼 수 있습니다.

Slack을 Grafana 경보에 통합하는 방법은 두 가지입니다.

1. [Slack API 토큰](https://api.slack.com/authentication/token-types)을 사용합니다.

    앱이 Slack API에 접근할 수 있게 합니다. 예를 들어 권한을 더 세밀하게 제어하려는 경우나 프로젝트가 정기적으로 확장되어 새 채널이 만들어질 것으로 예상되는 경우 이것이 가장 좋은 선택입니다.

1. [웹훅 URL](https://api.slack.com/messaging/webhooks)을 사용합니다.

    웹훅은 Slack에 메시지를 게시하는 더 간단한 방법입니다. Slack은 선택한 특정 채널 하나에 메시지를 게시하는 데 필요한 모든 권한이 있는 봇 사용자를 자동으로 만듭니다.

수신 지점당 하나의 Slack 채널만 설정할 수 있다는 점에 유의하세요.

[알림 템플릿](../../template-notifications/index.md)을 사용하여 Slack 메시지의 `title`과 `body`를 사용자 지정할 수 있지만, 사용자 지정 블록으로 시각적 모양을 수정할 수는 없습니다. 봇 모양, 멘션, 메시지 형식을 사용자 지정하는 추가 선택적 설정을 사용할 수 있습니다. 자세한 내용은 [선택적 설정](#optional-settings) 절을 참고하세요.

## 시작하기 전에

### Slack API 토큰

Slack API 토큰을 사용하는 경우 다음 단계를 완료하세요.

1. [Slack API 빠른 시작](https://docs.slack.dev/app-management/quickstart-app-settings/#creating)의 1단계에 따라 앱을 만듭니다.
1. [Slack API 빠른 시작](https://docs.slack.dev/app-management/quickstart-app-settings/#scopes)의 두 번째 단계로 계속 진행하고, 앱이 참여하지 않고도 모든 공개 채널에 게시할 수 있도록 설명된 대로 [chat:write.public](https://api.slack.com/scopes/chat:write.public) 범위를 추가합니다.
1. OAuth Tokens for Your Workspace에서 Bot User OAuth Token을 복사합니다.
1. Slack 워크스페이스를 엽니다.
1. 알림을 받을 채널을 마우스 오른쪽 버튼으로 클릭합니다.
1. View channel details를 클릭합니다.
1. 아래로 스크롤하여 Channel ID를 복사합니다.

    이 단계를 진행하는 동안 변경 사항을 적용하기 위해 Slack이 앱을 다시 설치하라는 메시지를 표시할 수 있습니다.

### 웹훅 URL

웹훅 URL을 사용하는 경우 다음 단계를 완료하세요.

1. Slack API 빠른 시작의 [Creating an app](https://docs.slack.dev/app-management/quickstart-app-settings/#creating) 절에 따라 앱을 만듭니다.
1. Slack Incoming Webhooks 안내서의 [Create an incoming webhook](https://api.slack.com/messaging/webhooks#create_a_webhook) 절에 따라 앱의 수신 웹훅을 활성화하고 워크스페이스용 웹훅을 만듭니다.
1. `https://hooks.slack.com/services/`로 시작하는 **Webhook URL**을 복사합니다. Grafana 경보에서 수신 지점 통합을 설정할 때 필요합니다.

## 절차

Grafana 경보에서 Slack 통합을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점 이름을 입력합니다.
1. Integration 목록에서 Slack을 선택합니다.
1. Slack API 토큰을 사용하는 경우:
    - **Recipient** 필드에 채널 ID를 복사해 넣습니다.
    - **Token** 필드에 “xoxb-”로 시작하는 Bot User OAuth Token을 복사해 넣습니다.
1. 웹훅 URL을 사용하는 경우 **Webhook** 필드에 Slack 앱 웹훅 URL을 복사해 넣습니다.
1. **Test**를 클릭하여 통합이 작동하는지 확인합니다.

    **Grafana Alertmanager에만 해당합니다.**

1. **Save contact point**를 클릭합니다.

## 선택적 설정

필수 필드 외에 추가 설정을 구성하여 Slack 알림을 사용자 지정할 수 있습니다.

### 봇 모양 사용자 지정하기

Slack 채널에 봇이 표시되는 방식을 사용자 지정할 수 있습니다.

| 옵션 | 설명 |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Username | Slack에 표시되는 기본 봇 사용자 이름을 재정의합니다. `username` 필드를 설정하여 표시 이름을 사용자 지정합니다. |
| Icon emoji | 메시지의 아이콘으로 사용할 이모지를 제공합니다. `icon_emoji` 필드를 설정합니다(예: `:rocket:`). 이 값은 아이콘 URL을 재정의합니다. |
| Icon URL | 메시지의 아이콘으로 사용할 이미지의 URL을 제공합니다. `icon_url` 필드를 이미지 URL로 설정합니다. |

### 멘션 설정하기

알림이 전송될 때 사용자, 그룹 또는 전체 채널을 자동으로 멘션할 수 있습니다.

| 옵션 | 설명 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mention users | 알림에서 한 명 이상의 특정 사용자를 멘션합니다. `mentionUsers` 필드를 쉼표로 구분된 사용자 ID 목록으로 설정합니다(예: `U024BE7LH,U024BE7LJ`). 사용자의 ID를 찾으려면 [멤버 ID 찾기에 대한 Slack 문서](https://api.slack.com/methods/users.list)를 참고하세요. |
| Mention groups | 알림에서 하나 이상의 사용자 그룹을 멘션합니다. `mentionGroups` 필드를 쉼표로 구분된 그룹 ID 목록으로 설정합니다. 그룹의 Slack 프로필 URL에서 그룹 ID를 복사할 수 있습니다. |
| Mention channel | 전체 채널 또는 활성 멤버를 멘션합니다. `mentionChannel` 필드를 다음 중 하나로 설정합니다.<br>- 채널 멘션을 비활성화하려면 필드를 비워 두거나 생략<br>- 모든 활성 채널 멤버를 멘션하려면 `here`<br>- 모든 채널 멤버를 멘션하려면 `channel` |

### 메시지 내용 사용자 지정하기

[알림 템플릿](../../template-notifications/index.md)을 사용하여 알림 메시지를 사용자 지정할 수 있습니다.

| 옵션 | 설명 |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title | Slack 메시지의 사용자 지정 제목을 설정합니다. 템플릿 변수와 함께 `title` 필드를 사용합니다(예: `{{ template "slack.default.title" . }}`). |
| Text body | Slack 메시지의 사용자 지정 본문 텍스트를 설정합니다. 템플릿 변수와 함께 `text` 필드를 사용합니다(예: `{{ template "slack.default.text" . }}`). |
| Color | 메시지 첨부 파일 왼쪽에 있는 세로 막대의 색상을 설정합니다. `color` 필드를 사용합니다. |

### 고급 설정

특수한 환경에서는 기본 Slack API 엔드포인트를 재정의할 수 있습니다.

| 옵션 | 설명 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Endpoint URL | 웹훅이 아닌 요청을 위한 사용자 지정 Slack API 엔드포인트를 지정합니다. `endpointUrl` 필드를 사용자 지정 엔드포인트로 설정합니다. 기본값은 `https://slack.com/api/chat.postMessage`입니다. |

## 다음 단계

Slack 수신 지점이 경보 알림을 받을 준비가 되었습니다.

이 수신 지점을 경보에 추가하려면 다음 단계를 완료하세요.

1. Grafana에서 **Alerting** > **Alert rules**로 이동합니다.
1. 경보 규칙을 편집하거나 새로 만듭니다.
1. **Configure labels and notifications** 섹션까지 아래로 스크롤합니다.
1. Notifications 아래에서 **Select contact point**를 클릭합니다.
1. 드롭다운 메뉴에서 앞에서 만든 수신 지점을 선택합니다.
1. **Save rule and exit를 클릭합니다**.
