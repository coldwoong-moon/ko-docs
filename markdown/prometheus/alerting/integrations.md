<!-- 원문: https://prometheus.io/docs/alerting/latest/integrations/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 알림 통합

Alertmanager는 [설정 파일](configuration.md)을 통해 여러 알림 통합을 지원합니다.

## 사용 가능한 통합

| 이름 | 설정 | 외부 설정 | API 레퍼런스 |
|------|---------------|-------------------------------------|---------------|
| [Amazon SNS](https://aws.amazon.com/sns/) | [sns_config](configuration.md#sns_config) | [Amazon SNS 문서](https://docs.aws.amazon.com/sns/) | [SNS API 레퍼런스](https://docs.aws.amazon.com/sns/latest/api/welcome.html) |
| [Discord](https://discord.com/) | [discord_config](configuration.md#discord_config) | [웹훅 소개](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks) | [Discord Webhook API](https://discord.com/developers/docs/resources/webhook) |
| [이메일](https://en.wikipedia.org/wiki/Email) | [email_config](configuration.md#email_config) | - | [SMTP](https://en.wikipedia.org/wiki/Simple_Mail_Transfer_Protocol) |
| [incident.io](https://incident.io/) | [incidentio_config](configuration.md#incidentio_config) | [Alert Sources 문서](https://api-docs.incident.io/tag/Alert-Sources-V2) | [Alert Sources V2 API](https://api-docs.incident.io/tag/Alert-Sources-V2#operation/Alert%20Sources%20V2_Create) |
| [Jira](https://www.atlassian.com/software/jira) | [jira_config](configuration.md#jira_config) | [Jira Cloud Platform](https://developer.atlassian.com/cloud/jira/platform/) | [REST API v2](https://developer.atlassian.com/cloud/jira/platform/rest/v2/intro/) / [REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/) |
| [Mattermost](https://mattermost.com/) | [mattermost_config](configuration.md#mattermost_config) | [수신 웹훅](https://developers.mattermost.com/integrate/webhooks/incoming/) | [Mattermost Webhook API](https://developers.mattermost.com/integrate/webhooks/incoming/) |
| [Microsoft Teams](https://www.microsoft.com/en-us/microsoft-teams/) | [msteams_config](configuration.md#msteams_config) | [수신 웹훅(사용 중단됨)](https://learn.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/what-are-webhooks-and-connectors) | [Microsoft Teams Connectors](https://learn.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/what-are-webhooks-and-connectors) |
| [Microsoft Teams v2](https://www.microsoft.com/en-us/microsoft-teams/) | [msteamsv2_config](configuration.md#msteamsv2_config) | [Workflows for Teams](https://support.microsoft.com/en-gb/office/create-incoming-webhooks-with-workflows-for-microsoft-teams-8ae491c7-0394-4861-ba59-055e33f75498) | [Power Automate Flows](https://learn.microsoft.com/en-us/power-automate/teams/overview) |
| [OpsGenie](https://www.atlassian.com/software/opsgenie) | [opsgenie_config](configuration.md#opsgenie_config) | [OpsGenie 문서](https://docs.opsgenie.com/) | [OpsGenie Alert API](https://docs.opsgenie.com/docs/alert-api) |
| [PagerDuty](https://www.pagerduty.com/) | [pagerduty_config](configuration.md#pagerduty_config) | [Prometheus 통합 가이드](https://www.pagerduty.com/docs/guides/prometheus-integration-guide/) | [PagerDuty Events API](https://developer.pagerduty.com/documentation/integration/events) |
| [Pushover](https://pushover.net/) | [pushover_config](configuration.md#pushover_config) | [Pushover 문서](https://pushover.net/api) | [Pushover API](https://pushover.net/api) |
| [Rocket.Chat](https://rocket.chat/) | [rocketchat_config](configuration.md#rocketchat_config) | [개인 액세스 토큰](https://docs.rocket.chat/use-rocket.chat/user-guides/user-panel/my-account#personal-access-tokens) | [Rocket.Chat REST API](https://developer.rocket.chat/reference/api/rest-api/endpoints/messaging/chat-endpoints/postmessage) |
| [Slack](https://slack.com/) | [slack_config](configuration.md#slack_config) | [수신 웹훅](https://api.slack.com/messaging/webhooks) / [봇 토큰](https://api.slack.com/authentication/token-types) | [Slack API](https://api.slack.com/methods/chat.postMessage) |
| [Telegram](https://telegram.org/) | [telegram_config](configuration.md#telegram_config) | [Telegram 봇](https://core.telegram.org/bots) | [Telegram Bot API](https://core.telegram.org/bots/api) |
| [Splunk On-Call](https://victorops.com/) (이전의 VictorOps) | [victorops_config](configuration.md#victorops_config) | [REST 엔드포인트 통합 가이드](https://help.victorops.com/knowledge-base/rest-endpoint-integration-guide/) | [Splunk On-Call REST API](https://help.victorops.com/knowledge-base/rest-endpoint-integration-guide/) |
| [Webex](https://www.webex.com/) | [webex_config](configuration.md#webex_config) | [개발자를 위한 Webex](https://developer.webex.com/) | [Webex Messages API](https://developer.webex.com/docs/api/v1/messages) |
| [웹훅](https://en.wikipedia.org/wiki/Webhook) | [webhook_config](configuration.md#webhook_config) | [웹훅 통합](../operating/integrations.md#alertmanager-webhook-receiver) | - |
| [WeChat](https://www.wechat.com/) | [wechat_config](configuration.md#wechat_config) | [WeChat Work 문서](https://developers.weixin.qq.com/doc/offiaccount/en/Message_Management/Service_Center_messages.html) | [WeChat Work API](https://developers.weixin.qq.com/doc/offiaccount/en/Message_Management/Service_Center_messages.html) |

Alertmanager가 기본적으로 지원하지 않는 알림 메커니즘은 웹훅 수신자를 사용해 통합할 수 있습니다. 전체는 아니지만 목록을 [여기](../operating/integrations.md#alertmanager-webhook-receiver)에서 볼 수 있습니다.
