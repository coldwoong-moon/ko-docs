<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림 설정하기

경보 알림을 보내는 방법, 시기, 위치를 설정하는 것은 경보 시스템의 필수적인 부분입니다.

기본적으로 Grafana 경보는 관련 경보 정보가 담긴 기본 알림 메시지를 제공하므로 처음에는 메시지를 설정할 필요가 없습니다. 경보 규칙에서는 경보를 전달하는 방법을 설정해야 합니다.

1. 수신 지점으로 직접 전달합니다.
2. 알림 정책을 통해 수신 지점으로 전달합니다(더 유연함).

[그림: 경보 규칙에서 경보를 수신 지점으로 직접 전달하거나 알림 정책을 통해 전달하도록 설정할 수 있음](https://grafana.com/media/docs/alerting/alerting-configure-notifications-v2.png)

알림 설정은 효과적인 경보 시스템을 여러 팀과 서비스로 확장하는 데 필수적입니다. 알림 처리와 관련된 다양한 구성 요소를 간단히 살펴보려면 [알림 소개](../fundamentals/notifications/index.md)를 참고하세요.

이 절의 주제에는 다음에 대한 단계별 지침이 포함됩니다.

- [수신 지점 설정하기](manage-contact-points/index.md): 경보 알림을 받을 위치를 지정합니다.
- [알림 정책 설정하기](create-notification-policy.md): 경보가 수신 지점으로 라우팅되는 방식을 결정합니다.
- [알림을 템플릿으로 만들기](template-notifications/index.md): 알림 메시지를 사용자 지정합니다.
- [사일런스](create-silence.md) 또는 [음소거 시간](mute-timings.md) 설정하기: 알림을 중지합니다.
- [억제 규칙 설정하기](inhibition-rules.md): 근본 원인 경보가 이미 발생 중일 때 종속된 경보의 알림을 억제합니다.
- [Alertmanager 설정 가져오기](import-alertmanager-configuration.md): 기존 Prometheus 또는 Mimir 알림 설정을 Grafana 관리형 리소스로 변환합니다.

알림을 설정한 뒤에는 [알림 이력 보기](../monitor-status/view-notification-history.md)를 참고하여 전달을 확인하고 실패한 알림의 문제를 해결할 수 있습니다.

## Alertmanager 아키텍처

Grafana 경보는 규칙 평가와 알림 처리를 분리하는 아키텍처를 가진 Prometheus Alerting 모델을 기반으로 합니다.

- Grafana 또는 데이터 소스인 경보 규칙 평가기는 경보 규칙을 평가하고 경보를 트리거합니다.
- **Alertmanager**라고 하는 경보 알림 관리자는 경보를 받아 알림을 관리합니다.

[그림: 경보 생성기와 Alertmanager 아키텍처 다이어그램](https://grafana.com/media/docs/alerting/alerting-alertmanager-architecture.png)

Grafana에서는 다양한 유형의 경보 규칙을 사용하고 여러 Alertmanager를 설정할 수 있습니다.

기본적으로 Grafana는 내장 Alertmanager를 사용하며, Grafana Cloud 인스턴스에는 추가 Alertmanager가 포함됩니다.

[그림: 알림 정책 UI에서 Alertmanager를 선택하는 스크린샷](https://grafana.com/media/docs/alerting/alerting-choose-alertmanager.png)

Alertmanager가 여러 개 있을 때 각 Alertmanager는 수신 지점, 템플릿, 정책, 사일런스, 음소거 시간, 활성 시간 간격, 활성 알림 같은 자체 독립 알림 리소스를 관리한다는 점에 유의하세요.

이러한 알림 리소스는 서로 다른 Alertmanager 간에 공유할 수 없습니다.

**Choose Alertmanager** 드롭다운을 사용하여 설정할 Alertmanager를 선택합니다.
