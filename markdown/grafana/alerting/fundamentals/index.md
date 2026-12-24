<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 소개

Grafana 경보를 사용하면 여러 데이터 소스에 걸쳐 경보 규칙을 정의하고 유연한 라우팅으로 알림을 관리할 수 있습니다.

Prometheus 경보 모델을 기반으로 구축되었으며, Grafana 스택과 통합되어 다양한 환경에서 확장 가능하고 효과적인 경보 구성을 제공합니다.

!!! tip

    실습 위주의 소개는 [Grafana 경보 시작하기 튜토리얼](https://grafana.com/docs/grafana/latest/alerting/examples/tutorials/)을 참고하세요.

## 동작 방식 한눈에 보기

[그림: Grafana 경보의 동작 방식](https://grafana.com/media/docs/alerting/alerting-configure-notifications-v2.png)

1. Grafana 경보는 데이터 소스 쿼리를 실행하고 조건을 확인하여 경보 규칙을 주기적으로 평가합니다.
1. 각 경보 규칙은 시계열이나 차원마다 하나씩 여러 경보 인스턴스를 생성할 수 있습니다.
1. 조건이 위반되면 경보 인스턴스가 발생합니다.
1. 발생 중인(그리고 해결된) 경보 인스턴스는 수신 지점으로 직접 또는 더 유연한 처리를 위해 알림 정책을 통해 알림으로 전송됩니다.

## 기본 사항

다음 개념은 Grafana 경보의 동작 방식을 이해하는 데 핵심입니다.

### 경보 규칙

[경보 규칙](alert-rules/index.md)은 측정하려는 데이터를 선택하는 하나 이상의 쿼리와 표현식으로 구성됩니다. 경보 규칙이 발생하려면 충족하거나 초과해야 하는 임계값인 조건도 포함합니다.

경보 규칙에서 수신 지점이나 알림 정책을 선택하여 경보 알림을 받는 방법을 결정합니다.

### 경보 규칙 평가

[경보 규칙은 자주 평가되며](alert-rule-evaluation/index.md) 경보 인스턴스의 상태는 그에 따라 업데이트됩니다. 발생 중이거나 해결된 상태의 경보 인스턴스만 알림으로 전송됩니다.

### 경보 인스턴스 {#alert-instances}

각 경보 규칙은 여러 경보 인스턴스(경보라고도 함)를 생성할 수 있으며, 시계열이나 차원마다 경보 인스턴스가 하나씩 생성됩니다. 이를 통해 단일 표현식으로 여러 리소스를 관찰할 수 있습니다.

```promql
sum by(cpu) (
  rate(node_cpu_seconds_total{mode!="idle"}[1m])
)
```

위의 PromQL 표현식을 사용하는 규칙은 첫 번째 평가 후 CPU 수만큼 경보 인스턴스를 만들므로 단일 규칙으로 각 CPU의 상태를 보고할 수 있습니다.

[그림: 단일 경보 규칙의 여러 경보 인스턴스](https://grafana.com/static/img/docs/alerting/unified/multi-dimensional-alert.png)

*데모는 [다차원 경보 예제](https://grafana.com/docs/grafana/latest/alerting/examples/multi-dimensional-alerts/)를 참고하세요.*

### 수신 지점

[수신 지점](notifications/contact-points.md)은 알림 메시지와 알림을 보낼 위치를 결정합니다. 예를 들어 이메일 주소, Slack, Grafana IRM이나 PagerDuty 같은 인시던트 관리 시스템(IRM) 또는 웹훅으로 알림을 보내는 수신 지점이 있을 수 있습니다.

### 알림 메시지

기본적으로 알림 메시지에는 경보 수, 상태, 대응 담당자가 경보 문제를 해결하는 데 도움이 되는 어노테이션 같은 경보 세부 정보가 포함됩니다. 알림 메시지는 사용자 지정할 수도 있습니다.

경보 규칙에서 경보 알림을 받을 수신 지점을 선택하거나 대신 알림 정책을 사용할 수 있습니다.

### 알림 정책

[알림 정책](notifications/notification-policies.md)은 팀이나 서비스별처럼 서로 다른 범위로 경보 알림을 처리하는 고급 옵션으로, 대규모 경보 시스템을 관리하는 데 이상적입니다.

알림 정책은 레이블 일치를 통해 경보를 수신 지점으로 라우팅합니다. 트리 구조로 정의되며, 알림 정책 트리의 루트는 모든 경보 인스턴스가 처리되도록 보장하는 **Default notification policy**입니다.

[그림: 알림 정책 트리가 경보를 라우팅하는 방법을 보여 주는 다이어그램](https://grafana.com/media/docs/alerting/notification-routing.png)

*알림 정책을 통해 발생 중인 경보 인스턴스 라우팅하기*

<br/>

각 알림 정책은 경보를 보낼 위치(수신 지점)와 알림을 보낼 시기(타이밍 옵션)를 결정합니다.

### 알림 그룹화

경보 노이즈를 줄이기 위해 Grafana 경보는 기본적으로 [관련된 발생 중인 경보를 단일 알림으로 그룹화](notifications/group-alert-notifications.md)합니다. 경보 규칙이나 알림 정책 설정에서 이 동작을 사용자 지정할 수 있습니다.

### 사일런스와 음소거 시간

[사일런스](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/create-silence/)와 [음소거 시간](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/mute-timings/)을 사용하면 경보 규칙 평가를 중단하지 않고 알림을 일시 중지할 수 있습니다. 유지 관리 기간처럼 일회성으로 알림을 일시 중지하려면 사일런스를 사용하고, 저녁과 주말처럼 정기적인 간격으로 알림을 일시 중지하려면 음소거 시간을 사용합니다.
