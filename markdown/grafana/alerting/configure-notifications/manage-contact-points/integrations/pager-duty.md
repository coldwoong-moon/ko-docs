<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/pager-duty/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 PagerDuty 설정하기

Grafana 경보 - PagerDuty 통합을 사용하면 경보가 발생 중일 때 PagerDuty에서 알림을 받을 수 있습니다.

## 시작하기 전에

Grafana 경보와 통합하도록 PagerDuty를 설정하려면 [PagerDuty](https://www.pagerduty.com/) 계정을 만들어야 합니다. Grafana 경보에서 통합을 설정하기 전에 PagerDuty 안에서 수행해야 하는 설정 단계가 몇 가지 있습니다.

### 서비스 만들기

PagerDuty에서 서비스는 팀이 감독, 관리, 모니터링하는 구성 요소, 마이크로서비스 또는 인프라 요소를 나타냅니다.

1. [PagerDuty의 서비스 및 통합 안내서](https://support.pagerduty.com/docs/services-and-integrations#create-a-service)를 참고합니다.

1. **Create a Service** 아래의 1~5단계를 따릅니다.

!!! note

    5단계에서 **Create a service without an integration**을 선택합니다.

### PagerDuty 통합 키 얻기

1. 서비스가 만들어지면 Service 옵션 안에서 **Integrations**를 클릭합니다.
1. **+ Add an integration**을 클릭합니다.
1. **Events API V2**를 선택합니다.
1. **Add**를 클릭합니다.
1. 드롭다운 화살표를 클릭하여 통합 세부 정보를 표시합니다.
1. **Integration Key**를 복사합니다.

## 절차

Grafana 경보에서 PagerDuty 통합을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점 이름을 입력합니다.
1. Integration 목록에서 **PagerDuty**를 선택합니다.
1. **Integration Key** 필드에 통합 키를 복사해 넣습니다.
1. **Test**를 클릭하여 통합이 동작하는지 확인합니다.

    **Grafana Alertmanager에만 해당합니다.**

    PagerDuty의 해당 Service의 Activity 탭에 인시던트가 표시되어야 합니다.

1. **Save contact point**를 클릭합니다.

## 다음 단계

PagerDuty 수신 지점이 경보 알림을 받을 준비가 되었습니다.

이 수신 지점을 경보에 추가하려면 다음 단계를 완료하세요.

1. Grafana에서 **Alerting** > **Alert rules**로 이동합니다.
1. 경보 규칙을 편집하거나 새로 만듭니다.
1. **Configure labels and notifications** 섹션까지 아래로 스크롤합니다.
1. Notifications 아래에서 **Select contact point**를 클릭합니다.
1. 드롭다운 메뉴에서 앞에서 만든 수신 지점을 선택합니다.
1. **Save rule and exit를 클릭합니다**.
