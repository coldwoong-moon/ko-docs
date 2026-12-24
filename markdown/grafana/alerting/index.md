<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보

Grafana 경보를 사용하면 문제가 발생한 직후에 시스템의 문제를 알 수 있습니다.

---

## 개요

들어오는 메트릭 데이터나 로그 항목을 모니터링하고 특정 이벤트나 상황을 감시하도록 Grafana 경보 시스템을 설정합니다.

이렇게 하면 수동 모니터링이 필요 없어지고, 중대한 인시던트로 이어질 수 있는 시스템 중단이나 변경에 대한 첫 번째 방어선을 마련할 수 있습니다.

Grafana 경보를 사용하면 데이터가 어디에 저장되어 있든 여러 데이터 소스에서 쿼리와 표현식을 만들 수 있으므로, 데이터를 유연하게 결합하고 메트릭과 로그에 새롭고 고유한 방식으로 경보를 설정할 수 있습니다.
그런 다음 하나로 통합된 뷰에서 경보를 만들고 관리하고 조치를 취하여 팀이 문제를 빠르게 식별하고 해결하는 능력을 향상할 수 있습니다.

경보 규칙과 현재 상태를 보려면 Grafana Play에서 경보 규칙을 살펴보세요.

[Grafana Play: 경보 규칙](https://play.grafana.org/alerting/list)

## 살펴보기

- [소개](fundamentals/index.md): 경보를 만들고 관리하고 대응하는 데 도움이 되는 기본 사항과 사용할 수 있는 기능에 대해 알아보고, 팀이 문제를 빠르게 해결하는 능력을 향상합니다.
- [경보 규칙 설정하기](alerting-rules/index.md): 데이터가 어디에 저장되어 있든 여러 데이터 소스의 메트릭 데이터나 로그 항목에 대해 경보를 보내도록 경보 규칙을 만들고, 관리하고, 보고, 조정합니다.
- [알림 설정하기](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/): 경보 알림을 보내는 방법, 시기, 위치를 선택합니다.
- [경보 모니터링하기](https://grafana.com/docs/grafana/latest/alerting/monitor-status/): 서비스 안의 문제를 모니터링하고, 대응하고, 분류합니다.
- [추가 설정](https://grafana.com/docs/grafana/latest/alerting/set-up/): 고급 설정을 사용하여 경보 구성을 사용자 지정하고 복잡한 환경에서 보안, 확장성, 자동화를 향상합니다.
- [모범 사례](https://grafana.com/docs/grafana/latest/alerting/guides/best-practices/): 일반적인 경보 문제를 처리하기 위한 실용적인 지침을 얻고 기본 및 고급 경보를 만드는 예제를 살펴봅니다.
