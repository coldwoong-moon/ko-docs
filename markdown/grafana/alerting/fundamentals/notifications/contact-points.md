<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/notifications/contact-points/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 수신 지점

수신 지점에는 경보 알림을 보내기 위한 설정이 포함됩니다. 경보 규칙이나 알림 정책 옵션에서 수신 지점을 지정할 수 있습니다.

수신 지점에는 다음과 같이 경보 알림을 보내는 하나 이상의 수신 지점 통합이 포함됩니다.

- Alertmanager
- Amazon SNS
- Cisco Webex Teams
- DingDing
- Discord
- Email
- Google Chat
- Grafana IRM
- Jira
- Kafka REST Proxy
- Line
- Microsoft Teams
- MQTT
- Opsgenie
- PagerDuty
- Pushover
- Sensu Go
- Slack
- Telegram
- Threema Gateway
- VictorOps
- Webhook
- WeCom

예를 들어 수신 지점에는 PagerDuty 통합 하나, 이메일과 Slack 통합, 또는 PagerDuty 통합 하나와 Slack 통합 하나와 이메일 통합 두 개가 포함될 수 있습니다. 통합이 없는 수신 지점을 설정할 수도 있으며, 이 경우 알림이 전송되지 않습니다.

각 수신 지점 통합은 보낼 알림 메시지도 정의할 수 있으며, 미리 정의된 메시지, 사용자 지정 메시지 또는 알림 템플릿을 사용할 수 있습니다.

지원되는 통합의 전체 목록과 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/)를 참고하세요.
