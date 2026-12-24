<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-opsgenie/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 Opsgenie 설정하기

Grafana 경보의 Opsgenie 통합을 사용하면 Grafana 경보 규칙이 트리거되고 해결될 때 Opsgenie 경보 대시보드에서 경보 알림을 받을 수 있습니다.

## 시작하기 전에

Grafana가 Opsgenie 경보 대시보드로 경보 알림을 보낼 수 있도록 API 키를 만듭니다.

Opsgenie에서 API 키를 만들려면 다음 단계를 완료하세요.

1. [API 통합 가이드](https://support.atlassian.com/opsgenie/docs/create-a-default-api-integration/)의 단계를 따릅니다.

    통합을 켰는지 확인하세요.

1. API 키를 복사합니다.

## 절차

Grafana 경보에서 Opsgenie 통합을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점 이름을 입력합니다.
1. **Integration** 목록에서 **Opsgenie**를 선택합니다.
1. **API key** 필드에 API 키를 붙여 넣습니다.
1. **Alert API URL**을 설정합니다.
    1. Grafana Alertmanager의 경우 `https://api.opsgenie.com/v2/alerts`를 입력합니다.
    1. 다른 Alertmanager의 경우 호스팅되는 리전에 따라 Opsgenie API 요청을 보낼 호스트를 입력합니다.
1. **Test**를 클릭하여 통합이 작동하는지 확인합니다.

    **Grafana Alertmanager에만 해당합니다.**

    Opsgenie의 Alerts 페이지로 테스트 경보 알림이 전송됩니다.

1. **Save contact point**를 클릭합니다.

## 다음 단계

이제 Opsgenie 수신 지점이 경보 알림을 받을 준비가 되었습니다.

이 수신 지점을 경보 규칙에 추가하려면 다음 단계를 완료하세요.

1. Grafana에서 **Alerting** > **Alert rules**로 이동합니다.
1. 경보 규칙을 편집하거나 새로 만듭니다.
1. **Configure labels and notifications** 섹션까지 아래로 스크롤합니다.
1. **Notifications**에서 **Select contact point**를 클릭합니다.
1. 드롭다운 메뉴에서 앞서 만든 수신 지점을 선택합니다.
1. **Save rule and exit**를 클릭합니다.
