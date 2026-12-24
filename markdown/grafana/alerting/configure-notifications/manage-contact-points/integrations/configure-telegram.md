<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-telegram/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 Telegram 설정하기

Grafana 경보의 Telegram 통합을 사용하면 경보가 발생할 때 [Telegram](https://telegram.org/) 알림을 보낼 수 있습니다.

## 시작하기 전에

### Telegram 제한 사항

Telegram 메시지는 UTF-8 문자 4096개로 제한됩니다. `None` 이외의 `parse_mode`를 사용하면 메시지가 잘리면서 유효하지 않은 메시지가 되어 알림이 실패할 수 있습니다.
더 긴 메시지에는 다른 수신 방법을 사용하는 것을 권장합니다.

### Telegram 봇 API 토큰과 채팅 ID

Grafana를 Telegram과 통합하려면 Telegram **봇 API 토큰**과 **채팅 ID**(경보 알림을 받으려는 Telegram 채팅의 ID)를 얻어야 합니다. 통합을 완료하려면 Telegram의 브라우저 버전을 사용하세요.

### Telegram 봇 설정하기

[Telegram 봇](https://core.telegram.org/bots/api)을 만듭니다. 이 봇을 채팅에 연결하고 Grafana에서 경보를 받는 것과 같은 다양한 작업을 수행할 수 있습니다.

봇을 설정하려면 다음 단계를 완료하세요.

1. 기기에서 **Telegram 앱을 엽니다**.
1. **BotFather**라는 Telegram 봇을 찾습니다.
1. `/newbot`을 입력하거나 누릅니다.
1. 봇의 이름을 선택합니다. 이름은 **bot** 또는 **\_bot**으로 끝나야 합니다. 예: "my_bot".
1. **API 토큰을 복사합니다**.

### 채팅 ID

아래 단계에 따라 그룹 채팅에 봇을 추가합니다. 봇이 채팅에 추가되면 경보 알림을 해당 그룹으로 라우팅할 수 있습니다.

1. Telegram 앱에서 **그룹을 열거나 새 그룹을 시작합니다**.
1. **봇을** 검색하여 **그룹에 추가합니다**.
1. 브라우저 주소 표시줄의 URL에서 **채팅 ID**를 복사합니다. 다음과 같은 형태입니다. `https://web.telegram.org/a/#-4266674385`.

    채팅 ID는 `#` 기호 뒤에 오는 일련의 숫자입니다. 예: `-4266674385`.

## 절차

Grafana 경보에서 Telegram 통합을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점 이름을 입력합니다.
1. Integration 목록에서 Telegram을 선택합니다.
1. **BOT API Token** 필드에 봇 API 토큰을 복사해 넣습니다.
1. **Chat ID** 필드에 채팅 ID를 복사해 넣습니다.
1. **Test**를 클릭하여 통합이 작동하는지 확인합니다.

    **Grafana Alertmanager에만 해당합니다.**

1. **Save contact point**를 클릭합니다.

## 다음 단계

이제 Telegram 수신 지점이 경보 알림을 받을 준비가 되었습니다.

이 수신 지점을 경보에 추가하려면 다음 단계를 완료하세요.

1. Grafana에서 **Alerting** > **Alert rules**로 이동합니다.
1. 경보 규칙을 편집하거나 새로 만듭니다.
1. **Configure labels and notifications** 섹션까지 아래로 스크롤합니다.
1. Notifications 아래에서 **Select contact point**를 클릭합니다.
1. 드롭다운 메뉴에서 앞에서 만든 수신 지점을 선택합니다.
1. **Save rule and exit를 클릭합니다**.
