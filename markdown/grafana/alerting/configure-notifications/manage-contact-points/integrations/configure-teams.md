<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-teams/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 Microsoft Teams 설정하기

Grafana 경보의 Microsoft Teams 통합을 사용하면 경보가 발생할 때 팀의 채널에서 알림을 받을 수 있습니다.

[알림 템플릿](../../template-notifications/index.md)을 사용하여 알림의 `title`과 `message`를 사용자 지정할 수 있지만, 적응형 카드로 시각적 모양을 수정할 수는 없습니다.

## 시작하기 전에

Grafana 경보와 통합하도록 Microsoft Teams를 설정하려면 Webhook 요청을 받는 새 워크플로를 만듭니다. 그러면 Grafana가 Microsoft Teams 채널로 경보 알림을 보낼 수 있습니다.

### Microsoft Teams에서 워크플로 만들기

1. 새 워크플로를 만들려면 [Microsoft Teams에서 흐름 만들기](https://learn.microsoft.com/en-us/power-automate/teams/teams-app-create)의 단계를 따릅니다.
1. Microsoft는 템플릿 라이브러리를 제공합니다. **Post to a channel when a webhook request is received** 템플릿을 사용할 수 있습니다.
1. 워크플로 생성 마법사의 마지막에서 제공되는 URL을 복사합니다.

**참고**
워크플로의 대상으로 비공개 채널을 선택했다면 사용하기 전에 워크플로를 편집해야 합니다. "Send each adaptive card" 단계를 펼친 다음 "Post your own adaptive card as the Flow bot to a channel" 작업을 펼칩니다. "Post as"를 User로 변경하고 워크플로를 저장합니다.

## 절차

Grafana 경보에서 MS Teams 통합을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점 이름을 입력합니다.
1. Integration 목록에서 **Microsoft Teams**를 선택합니다.
1. **URL** 필드에 Webhook URL을 복사해 넣습니다.
1. **Test**를 클릭하여 통합이 작동하는지 확인합니다.

    **Grafana Alertmanager에만 해당합니다.**

    MS Team 채널로 테스트 경보 알림이 전송되어야 합니다.

1. **Save** contact point를 클릭합니다.

## 다음 단계

이제 Microsoft Teams 수신 지점이 경보 알림을 받을 준비가 되었습니다.

이 수신 지점을 경보에 추가하려면 다음 단계를 완료하세요.

1. Grafana에서 **Alerting** > **Alert rules**로 이동합니다.
1. 경보 규칙을 편집하거나 새로 만듭니다.
1. **Configure labels and notifications** 섹션까지 아래로 스크롤합니다.
1. Notifications 아래에서 **Select contact point**를 클릭합니다.
1. 드롭다운 메뉴에서 앞에서 만든 수신 지점을 선택합니다.
1. **Save rule and exit를 클릭합니다**.

## 문제 해결

- Grafana가 알림이 성공적으로 전송되었다고 보고했지만 채널에 전달되지 않았다면 워크플로의 실행 기록을 확인하세요. 워크플로 세부 정보 페이지에서 찾을 수 있습니다.
