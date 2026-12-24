<!-- 원문: https://prometheus.io/docs/alerting/latest/overview/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 경보 개요

Prometheus의 경보는 두 부분으로 나뉩니다. Prometheus 서버의 경보 규칙이 Alertmanager로 경보를 보냅니다. 그러면 [Alertmanager](alertmanager.md)가 사일런스, 억제, 집계를 포함해 그 경보를 관리하고 이메일, 온콜 알림 시스템, 채팅 플랫폼 같은 방법으로 알림을 보냅니다.

경보와 알림을 설정하는 주요 단계는 다음과 같습니다.

* Alertmanager를 구성하고 [설정](configuration.md)합니다.
* Alertmanager와 통신하도록 [Prometheus를 설정](../prometheus/configuration/configuration.md#alertmanager_config)합니다.
* Prometheus에서 [경보 규칙](../prometheus/configuration/alerting_rules.md)을 만듭니다.
