<!-- 원문: https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 경보 규칙

경보 규칙을 사용하면 Prometheus 표현식 언어의 표현식을 기반으로 경보 조건을 정의하고, 발생 중인 경보에 관한 알림을 외부 서비스로 보낼 수 있습니다. 특정 시점에 경보 표현식의 결과로 하나 이상의 벡터 요소가 나올 때마다, 그 요소들의 레이블 집합에 대해 경보가 활성 상태인 것으로 간주됩니다.

## 경보 규칙 정의하기

경보 규칙은 [기록 규칙](recording_rules.md)과 같은 방식으로 Prometheus에서 설정합니다.

경보가 있는 규칙 파일의 예는 다음과 같습니다.

```yaml
groups:
- name: example
  labels:
    team: myteam
  rules:
  - alert: HighRequestLatency
    expr: job:request_latency_seconds:mean5m{job="myjob"} > 0.5
    for: 10m
    keep_firing_for: 5m
    labels:
      severity: page
    annotations:
      summary: High request latency
```

선택적인 `for` 절을 사용하면 Prometheus는 새로운 표현식 출력 벡터 요소를 처음 만난 때부터 이 요소에 대한 경보를 발생 중으로 간주할 때까지 일정 시간을 기다립니다. 이 경우 Prometheus는 경보를 발생시키기 전에 10분 동안 각 평가에서 경보가 계속 활성 상태인지 확인합니다. 활성 상태이지만 아직 발생하지 않은 요소는 대기(pending) 상태입니다. `for` 절이 없는 경보 규칙은 첫 평가에서 활성화됩니다.

선택적인 `keep_firing_for` 절도 있으며, 이는 발생 조건이 마지막으로 충족된 뒤 지정된 시간 동안 이 경보를 계속 발생 상태로 유지하도록 Prometheus에 지시합니다. 이를 사용해 오락가락하는(flapping) 경보, 데이터 손실로 인한 잘못된 해결 등의 상황을 방지할 수 있습니다. `keep_firing_for` 절이 없는 경보 규칙은 조건이 충족되지 않는 첫 평가에서 비활성화됩니다(위에서 설명한 선택적인 `for` 기간이 충족되었다고 가정).

`labels` 절을 사용하면 경보에 첨부할 추가 레이블 집합을 지정할 수 있습니다. 충돌하는 기존 레이블은 모두 덮어써집니다. 레이블 값은 템플릿으로 작성할 수 있습니다. 예약된 메트릭 스키마 레이블(`__name__`, `__type__`, `__unit__`)은 경보에서 제거되고, `__type__`과 `__unit__`은 합성된 `ALERTS`와 `ALERTS_FOR_STATE` 시계열에서 제거됩니다.

`annotations` 절은 경보 설명이나 런북 링크처럼 더 긴 추가 정보를 저장하는 데 사용할 수 있는 정보용 레이블 집합을 지정합니다. 어노테이션 값은 템플릿으로 작성할 수 있습니다.

### 템플릿

레이블과 어노테이션 값은 [콘솔 템플릿](../../visualization/consoles.md)을 사용해 템플릿으로 작성할 수 있습니다. `$labels` 변수에는 경보 인스턴스의 레이블 키/값 쌍이 들어 있습니다. 설정된 외부 레이블은 `$externalLabels` 변수를 통해 접근할 수 있습니다. `$value` 변수에는 경보 인스턴스의 평가된 값이 들어 있습니다.

```text
# To insert a firing element's label values:
{{ $labels.<labelname> }}
# To insert the numeric expression value of the firing element:
{{ $value }}
```

예는 다음과 같습니다.

```yaml
groups:
- name: example
  rules:

  # Alert for any instance that is unreachable for >5 minutes.
  - alert: InstanceDown
    expr: up == 0
    for: 5m
    labels:
      severity: page
    annotations:
      summary: "Instance {{ $labels.instance }} down"
      description: "{{ $labels.instance }} of job {{ $labels.job }} has been down for more than 5 minutes."

  # Alert for any instance that has a median request latency >1s.
  - alert: APIHighRequestLatency
    expr: api_http_request_latencies_second{quantile="0.5"} > 1
    for: 10m
    annotations:
      summary: "High request latency on {{ $labels.instance }}"
      description: "{{ $labels.instance }} has a median request latency above 1s (current value: {{ $value }}s)"
```

## 런타임에 경보 살펴보기

어떤 경보가 활성 상태(대기 또는 발생 중)인지 직접 살펴보려면 Prometheus 인스턴스의 "Alerts" 탭으로 이동합니다. 여기에서 정의된 각 경보가 현재 활성 상태인 정확한 레이블 집합을 볼 수 있습니다.

대기 및 발생 중인 경보에 대해 Prometheus는 `ALERTS{alertname="<alert name>", alertstate="<pending or firing>", <additional alert labels>}` 형태의 합성 시계열도 저장합니다. 경보가 표시된 활성(대기 또는 발생 중) 상태에 있는 동안 샘플 값은 `1`로 설정되며, 더 이상 그렇지 않으면 시계열은 스테일로 표시됩니다.

## 경보 알림 보내기

Prometheus의 경보 규칙은 *지금 당장* 무엇이 고장 났는지 알아내는 데는 뛰어나지만, 완전한 알림 솔루션은 아닙니다. 단순한 경보 정의 위에 요약, 알림 빈도 제한, 사일런스, 경보 의존성을 추가하려면 또 다른 계층이 필요합니다. Prometheus 생태계에서는 [Alertmanager](../../alerting/alertmanager.md)가 이 역할을 맡습니다. 따라서 경보 상태에 관한 정보를 주기적으로 Alertmanager 인스턴스에 보내도록 Prometheus를 설정하면, Alertmanager가 올바른 알림을 발송하는 일을 처리합니다. Prometheus는 서비스 디스커버리 통합을 통해 사용 가능한 Alertmanager 인스턴스를 자동으로 발견하도록 [설정](configuration.md)할 수 있습니다.
