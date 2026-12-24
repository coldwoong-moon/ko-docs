<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/notifications/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림

경보 알림을 보내는 방법, 시기, 위치를 선택하는 것은 경보 시스템을 설정하는 데 중요한 부분입니다. 이러한 결정은 팀이 문제를 빠르게 해결하는 데 필요한 정보를 받고 경보 노이즈를 최소화하는 능력에 직접적인 영향을 줍니다.

먼저 [수신 지점](contact-points.md)을 정의하여 경보 알림을 받는 방법을 지정합니다. 그런 다음 경보를 수신 지점으로 보내거나, [알림 정책 트리](#notification-policies)를 사용하여 경보를 수신 지점으로 유연하게 라우팅하도록 경보 규칙을 설정합니다.

<br/>

[그림: 발생 중인 경보를 수신 지점으로 직접 또는 알림 정책을 통해 전달하도록 경보 규칙 설정하기](https://grafana.com/media/docs/alerting/alerting-configure-notifications-v2.png)

## 동작 방식 한눈에 보기

- Grafana 경보는 주기적으로 [경보 규칙을 평가](../alert-rule-evaluation/index.md)합니다.
- **발생 중**이거나 **해결된** 경보 인스턴스에 대해 알림을 트리거합니다.
- 경보 규칙이 **수신 지점**으로 알림을 보내거나, 더 유연하게 **알림 정책**을 통해 라우팅하도록 설정할 수 있습니다.
- 알림 수를 줄이려면 레이블 그룹화와 알림 타이밍을 사용하여 **관련 경보를 단일 알림으로 그룹화**할 수 있습니다.

## 기본 사항

### 수신 지점

[수신 지점](contact-points.md)에는 이메일, Slack, IRM, 웹훅 같은 대상과 알림 메시지를 지정하는, 경보 알림을 보내기 위한 설정이 포함됩니다.

수신 지점은 통합의 목록이며, 각 통합은 특정 대상으로 메시지를 보냅니다.

기본적으로 알림 메시지에는 경보 수, 경보 이름, 레이블, 어노테이션, 기타 경보 정보 같은 일반적인 경보 세부 정보가 포함됩니다. 알림 메시지를 사용자 지정하고 알림 템플릿을 사용할 수도 있습니다.

먼저 수신 지점을 만들고 알림을 테스트합니다. 그런 다음 경보 규칙이 수신 지점으로 또는 알림 정책을 통해 알림을 보내도록 설정합니다.

### 알림 정책

[알림 정책](notification-policies.md)은 종합적인 경보 시스템의 중추입니다. 경보를 서로 다른 수신 지점으로 라우팅하는 유연하고 효과적인 방법을 제공하여 경보 노이즈를 줄이면서도 경보를 놓치지 않도록 합니다.

알림 정책 트리는 다음을 담당합니다.

- 상위 알림 설정을 상속하거나 덮어쓸 수 있는 중첩 정책 정의하기.
- 경보 레이블을 적절한 알림 정책과 일치시켜 경보 라우팅하기.

[그림: 알림 정책 트리가 경보를 라우팅하는 방법을 보여 주는 다이어그램](https://grafana.com/media/docs/alerting/notification-routing.png)

각 알림 정책은 다음과 같은 특정 작업을 처리합니다.

- 어느 수신 지점이 경보 알림을 받을지 결정하기.
- 알림 타이밍 옵션에 따라 알림을 보낼 시기 제어하기.
- 경보 노이즈를 줄이기 위해 여러 경보를 단일 알림으로 그룹화하기.

[그림: 알림 정책 구성 요소의 다이어그램](https://grafana.com/media/docs/alerting/alerting-notification-policy-diagram-v5.png)

### 경보 알림 그룹화하기

시스템에서 무언가 실패하면 경보 구성은 수백 또는 수천 개의 경보 인스턴스(알림)를 쉽게 트리거할 수 있습니다. 여러 경보 규칙이 동시에 실패하는 경우가 많습니다. 또한 각 경보 규칙은 여러 경보 인스턴스를 생성할 수 있습니다.

경보 수신함이 넘치지 않게 하려면 일반적으로 [경보 알림 그룹화](group-alert-notifications.md)가 필요합니다. 그룹화는 특정 기간의 비슷한 경보 인스턴스를 하나의 알림으로 결합합니다.

알림 그룹화는 다음을 사용합니다.

- **레이블**: 레이블을 사용하여 같은 유형의 경보 인스턴스를 그룹화합니다.
- **타이밍 옵션**: 알림을 보내기 전에 지정된 기간 동안 기다려 들어오는 경보 인스턴스를 그룹화할 수 있게 합니다.

### 템플릿, 사일런스, 음소거 시간

Grafana 경보는 팀과 함께 초기 경보 시스템을 개선해 나가면서 유용하게 쓸 수 있는 고급 알림 기능을 제공합니다.

예를 들어 조치 가능한 경보 정보를 제공하고 여러 알림에 재사용할 수 있는 공유 [템플릿](../templates.md)으로 알림을 사용자 지정할 수 있습니다.

또한 [사일런스](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/create-silence/)와 [음소거 시간](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/mute-timings/)을 사용하여 경보 평가를 중단하지 않고 알림을 일시 중지하거나 억제할 수 있습니다.

## 아키텍처

Grafana 경보는 확장성과 성능을 위해 두 가지 주요 구성 요소를 분리하는 Prometheus 모델을 기반으로 구축되었습니다.

- 경보 규칙을 평가하고 발생 및 해결된 경보를 경보 수신기로 보내는 **경보 생성기**.
- 경보를 받아 알림을 보내는 역할을 하는 **경보 수신기**(Alertmanager라고도 함).

[그림: 경보 생성기와 Alertmanager 아키텍처 다이어그램](https://grafana.com/media/docs/alerting/alerting-alertmanager-architecture.png)

Grafana에는 Prometheus Alertmanager를 확장하여 경보 알림을 관리하고 전달하는 사용자 지정 Alertmanager가 포함되어 있습니다. [다른 Alertmanager와 함께 동작하도록 Grafana 경보를 설정](https://grafana.com/docs/grafana/latest/alerting/set-up/configure-alertmanager/)할 수도 있습니다.
