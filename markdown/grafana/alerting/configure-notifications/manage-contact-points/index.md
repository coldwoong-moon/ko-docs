<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 수신 지점 설정하기

수신 지점을 사용하여 경보 알림을 받을 위치를 지정합니다. 수신 지점에는 이메일, Slack, IRM, webhook 같은 대상과 해당 알림 메시지를 포함하여 경보 알림을 보내기 위한 설정이 들어 있습니다.

수신 지점에는 [수신 지점 통합](#supported-contact-point-integrations)이라고 하는 대상이 하나 이상 있을 수 있습니다. 경보 알림은 선택한 수신 지점 안의 각 통합으로 전송됩니다.

**Contact Points** 탭에서 다음을 수행할 수 있습니다.

- 수신 지점과 통합을 추가하고 편집하고 봅니다.
- 수신 지점과 통합의 이름과 유형을 검색합니다.
- 각 수신 지점이 몇 개의 알림 정책에서 사용되고 있는지 확인하고 연결된 알림 정책으로 바로 이동합니다.
- 알림 전달 상태를 봅니다.
- 개별 수신 지점이나 모든 수신 지점을 JSON, YAML 또는 Terraform 형식으로 내보냅니다.
- 수신 지점을 삭제합니다. 알림 정책에서 사용 중인 수신 지점은 삭제할 수 없습니다. 계속하려면 알림 정책을 삭제하거나 다른 수신 지점을 사용하도록 업데이트하세요.

!!! note

    수신 지점은 [특정 Alertmanager](../../set-up/configure-alertmanager/index.md)에 할당되며 다른 Alertmanager의 알림 정책에서는 사용할 수 없습니다.

## 보호된 필드

Grafana 사용자의 경우 수신 지점에는 수정하려면 관리자 권한이 필요한 보호된 필드가 포함될 수 있습니다. 보호된 필드는 다음과 같이 알림이 전송되는 위치에 영향을 주는 민감한 설정입니다.

- 통합의 대상 URL(webhook, PagerDuty, Opsgenie 또는 기타 통합)
- API 엔드포인트
- 기타 대상 관련 설정

이러한 필드는 권한이 없는 사용자가 알림을 침해된 서버로 리디렉션하여 인증 토큰, API 키, 경보 데이터 같은 민감한 정보가 노출되는 것을 방지하기 위해 보호됩니다.

편집 권한이 있는 사용자는 대부분의 수신 지점 설정을 수정하고 통합을 추가하거나 제거할 수 있지만, 기존 통합의 보호된 필드는 변경할 수 없습니다. 수신 지점에 대한 관리자 권한이 있는 사용자만 보호된 필드를 업데이트할 수 있습니다.

보호된 필드를 수정하는 기능은 RBAC 작업 `alert.notifications.receivers.protected:write`로 제어됩니다. 이 역할은 기본적으로 다음 사용자에게 부여됩니다.

- 고정 "Alerting Admin" 역할이 있는 사용자
- 특정 수신 지점에 대한 관리자 권한이 있는 사용자

## 지원되는 수신 지점 통합

각 수신 지점 통합에는 고유한 설정 옵션과 설정 과정이 있습니다. 다음 목록은 Grafana에서 지원하는 수신 지점 통합을 보여 줍니다.

- [Alertmanager](integrations/configure-alertmanager.md)
- [AWS SNS](integrations/configure-amazon-sns.md)
- Cisco Webex Teams
- DingDing
- [Discord](integrations/configure-discord.md)
- [Email](integrations/configure-email.md)
- [Google Chat](integrations/configure-google-chat.md)
- [Grafana IRM](integrations/configure-irm.md)
- Kafka REST Proxy
- [Jira](integrations/configure-jira.md)
- Line
- [Microsoft Teams](integrations/configure-teams.md)
- [MQTT](integrations/configure-mqtt.md)
- [Opsgenie](integrations/configure-opsgenie.md)
- [PagerDuty](integrations/pager-duty.md)
- Pushover
- Sensu Go
- [Slack](integrations/configure-slack.md)
- [Telegram](integrations/configure-telegram.md)
- Threema Gateway
- VictorOps
- [Webhook](integrations/webhook-notifier.md)
- WeCom

위의 통합 중 일부는 Prometheus Alertmanager에서 지원되지 않습니다. 지원되는 통합 목록은 [Prometheus Alertmanager 수신기 설정](https://prometheus.io/docs/alerting/latest/configuration/#receiver-integration-settings)을 참고하세요.

## 알림 소스 IP 주소를 허용 목록에 추가하기

Grafana Alertmanager가 보내는 Grafana Cloud 알림은 Hosted Alerts(`alerts`) 목록이나 `src-ips.alertmanager-*.grafana.net` DNS 레코드가 아니라 `grafana` 서비스의 송신 IP 주소를 사용합니다. 현재 주소를 조회하려면 [허용 목록에 추가할 Grafana Cloud IP 주소 목록](https://grafana.com/docs/grafana-cloud/security-and-account-management/allow-list/)을 참고하세요.

## 수신 지점 추가하기

수신 지점을 추가하려면 다음 단계를 완료하세요.

1. 왼쪽 메뉴에서 **Alerts & IRM**을 클릭한 다음 **Alerting**을 클릭합니다.
1. **Notification configuration**을 클릭한 다음 **Contact points** 탭을 선택합니다.
1. **Choose Alertmanager** 드롭다운에서 Alertmanager를 선택합니다. 기본적으로 **Grafana Alertmanager**가 선택되어 있습니다.
1. **+ New contact point**를 클릭합니다.
1. 수신 지점을 설명하는 이름을 입력합니다.
1. **Integration**에서 유형을 선택하고 필수 필드를 입력합니다. 예를 들어 이메일을 선택했다면 이메일 주소를 입력합니다. Slack을 선택했다면 연락할 Slack 채널과 사용자를 입력합니다.
1. 이메일이나 Webhook 같은 일부 [수신 지점 통합](#supported-contact-point-integrations)에는 선택적 설정이 있습니다. **Optional settings**에서 선택한 수신 지점 통합의 추가 설정을 지정합니다.
1. 경보가 해결될 때 알림을 받지 않으려면 Notification settings에서 선택적으로 **Disable resolved message**를 선택합니다.
1. 변경 사항을 저장합니다.

## 다른 수신 지점 통합 추가하기

수신 지점에는 알림을 보내는 대상인 통합이 여러 개 있을 수 있습니다.

수신 지점에 다른 통합을 추가하려면 다음 단계를 완료하세요.

1. 수신 지점을 추가하거나 기존 수신 지점을 편집합니다.
1. **Add contact point integration**을 클릭하고 [수신 지점 추가하기](#add-a-contact-point)와 동일한 단계를 반복합니다.
    - **Integration**에서 유형을 선택하고 필수 필드를 입력합니다.
    - **Optional settings**에서 선택한 수신 지점 통합의 추가 설정을 지정합니다.
1. 변경 사항을 저장합니다.

## 알림 메시지 사용자 지정하기

수신 지점에서 알림 메시지를 사용자 지정할 수도 있습니다. 예를 들어 이메일 수신 지점 통합을 설정할 때 **Message** 또는 **Subject**를 클릭하여 수정합니다.

기본적으로 알림 메시지에는 일반적인 경보 세부 정보가 포함되며, 대부분의 경우 이것으로 충분합니다.

필요한 경우 알림 메시지의 내용과 형식을 사용자 지정할 수 있습니다. 사용자 지정 알림 템플릿을 만들어 하나 이상의 수신 지점에 적용할 수 있습니다.

**Notification configuration**의 **Templates** 탭에서 알림 템플릿을 보거나 편집하거나 복사하거나 삭제할 수 있습니다. 수신 지점에 사용할 템플릿을 선택하거나 만드는 방법은 [알림 템플릿 관리하기](../template-notifications/manage-notification-templates.md)를 참고하세요.

## 수신 지점 테스트하기

수신 지점 테스트는 Grafana Alertmanager에서만 사용할 수 있습니다. 수신 지점을 테스트하려면 다음 단계를 완료하세요.

1. 왼쪽 메뉴에서 **Alerts & IRM**을 클릭한 다음 **Alerting**을 클릭합니다.
1. **Notification configuration**을 클릭한 다음 **Contact points** 탭을 선택하여 기존 수신 지점 목록을 봅니다.
1. 테스트할 수신 지점을 찾은 다음 **Edit**를 클릭합니다. 필요한 경우 새 수신 지점을 만들 수도 있습니다.
1. **Test**를 클릭하여 수신 지점 테스트 대화 상자를 엽니다.
1. 미리 정의된 테스트 알림을 보낼지, 아니면 custom을 선택하여 알림에 포함할 사용자 지정 어노테이션과 레이블을 직접 추가할지 선택합니다.
1. **Send test notification**을 클릭하여 경보를 발생시킵니다.

## 수신 지점의 알림 활성화하기

수신 지점을 만든 후 다음 방법 중 하나로 경보 알림을 받도록 활성화할 수 있습니다.

- **경보 규칙에 할당하기**: [Grafana 관리형 경보 규칙의 알림 옵션](../../alerting-rules/create-grafana-managed-rule.md)에서 수신 지점을 선택하여 특정 경보와 직접 연결합니다.
- **알림 정책에 할당하기**: 수신 지점이 받을 경보 알림을 관리하는 하나 이상의 [알림 정책](#)에 수신 지점을 추가합니다.

## 알림 전달 문제 해결하기

**Contact points** 탭에는 각 수신 지점의 최근 알림 전달 상태가 표시됩니다. 지난 전달 시도를 검토하고 수신 지점이나 전달 결과로 필터링하려면 [알림 기록 보기](../../monitor-status/view-notification-history.md)를 참고하세요.
