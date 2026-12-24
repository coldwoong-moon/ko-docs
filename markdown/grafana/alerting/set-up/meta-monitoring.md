<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/meta-monitoring/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 메타 모니터링

경보 메트릭을 모니터링하여 잠재적인 문제가 심각해지기 전에 식별합니다.

메타 모니터링은 모니터링 시스템을 모니터링하고 모니터링이 제대로 동작하지 않을 때 경보를 보내는 과정입니다.

메타 모니터링을 할 수 있도록 Grafana는 미리 정의된 메트릭을 제공합니다.

모니터링 시스템(즉, Grafana)에 중요한 메트릭을 파악한 다음 모니터링 방법을 설정하세요.

메타 모니터링 메트릭을 사용하여 다음과 같은 방법으로 경보 시스템의 상태를 이해할 수 있습니다.

1. 선택 사항: (다른 종류의 메트릭과 마찬가지로) 이 메트릭을 패널에서 사용하는 대시보드를 Grafana에 만듭니다.
2. 선택 사항: (다른 종류의 경보 규칙과 마찬가지로) 이 메트릭을 정기적으로 확인하는 경보 규칙을 Grafana에 만듭니다.
3. 선택 사항: Grafana의 Explore 모듈을 사용합니다.

## Grafana 관리형 경보의 메트릭

Grafana 관리형 경보를 메타 모니터링하기 위해 Prometheus 인스턴스에서 두 가지 유형의 메트릭을 수집할 수 있습니다.

- **상태 이력 메트릭(`GRAFANA_ALERTS`)**: 경보 상태 이력의 일부로 Grafana 경보가 내보냅니다.

- **스크레이프된 메트릭**: 경보 활동과 성능을 모니터링하기 위해 Grafana의 `/metrics` 엔드포인트가 내보냅니다.

이러한 메트릭을 수집하고 저장하려면 Prometheus 호환 서버가 필요합니다.

### `GRAFANA_ALERTS` 메트릭

[경보 상태 이력용 Prometheus](configure-alert-state-history/index.md)를 설정한 경우 Grafana는 경보 상태 변경을 `ALERTS` 메트릭에 씁니다.

```
GRAFANA_ALERTS{alertname="", alertstate="", grafana_alertstate="", grafana_rule_uid="", <additional alert labels>}
```

이 `GRAFANA_ALERTS` 메트릭은 Prometheus Alerting이 사용하는 `ALERTS` 메트릭과 호환되며 두 개의 추가 레이블을 포함합니다.

1. Grafana 규칙의 UID를 위한 새 `grafana_rule_uid` 레이블.
2. Grafana 경보 상태를 위한 새 `grafana_alertstate` 레이블. `alertstate` 레이블에 포함된 해당 Prometheus 상태와 약간 다릅니다.

호환성을 보장하기 위해 경보 레이블은 Prometheus에 쓰기 전에 자동으로 변환됩니다. Prometheus에서 레이블 이름은 문자나 밑줄(`_`)로 시작하고 그 뒤에 문자, 숫자 또는 추가 밑줄만 올 수 있습니다. 유효하지 않은 문자는 변환 중에 대체됩니다. 예를 들어 `1my-label`은 `_my_label`이 됩니다.

| Grafana 상태 | `alertstate` | `grafana_alertstate` |
| -------------- | --------------------- | --------------------- |
| **Alerting** | `firing` | `alerting` |
| **Recovering** | `firing` | `recovering` |
| **Pending** | `pending` | `pending` |
| **Error** | `firing` | `error` |
| **NoData** | `firing` | `nodata` |
| **Normal** | *(메트릭이 생성되지 않음)* | *(메트릭이 생성되지 않음)* |

그런 다음 다른 Prometheus 메트릭과 마찬가지로 이 메트릭을 쿼리할 수 있습니다.

```firing-alerts
GRAFANA_ALERTS{grafana_alertstate="alerting"}
```

```recovering-alerts
GRAFANA_ALERTS{grafana_alertstate="recovering"}
```

```critical-alerts-in-pending
GRAFANA_ALERTS{grafana_alertstate="pending", severity="critical"}
```

### 스크레이프된 메트릭

스크레이프된 경보 메트릭을 수집하려면 Grafana에서 메트릭을 스크레이프하도록 Prometheus를 설정합니다.

```yaml
- job_name: grafana
  honor_timestamps: true
  scrape_interval: 15s
  scrape_timeout: 10s
  metrics_path: /metrics
  scheme: http
  follow_redirects: true
  static_configs:
    - targets:
        - grafana:3000
```

경보 규칙 평가를 담당하는 Grafana ruler와 발생 및 해결된 경보의 알림 전송을 담당하는 Grafana Alertmanager는 이들을 관찰할 수 있는 여러 메트릭을 제공합니다.

#### grafana_alerting_alerts

이 메트릭은 `normal`, `pending`, `alerting`, `nodata`, `error` 경보의 수를 보여 주는 카운터입니다. 예를 들어 `grafana_alerting_alerts{state="error"}`가 0보다 클 때 발생하는 경보를 만들 수 있습니다.

#### grafana_alerting_schedule_alert_rules

이 메트릭은 예약된 경보 규칙의 수를 보여 주는 게이지입니다. 경보 규칙은 일시 중지되지 않는 한 예약되며, 이 메트릭의 값은 Grafana에서 일시 중지되지 않은 경보 규칙의 전체 수와 일치해야 합니다.

#### grafana_alerting_schedule_periodic_duration_seconds_bucket

이 메트릭은 경보 규칙을 평가하는 스케줄러에서 개별 틱을 처리하는 데 걸리는 시간을 보여 주는 히스토그램입니다. 스케줄러가 틱을 처리하는 데 10초보다 오래 걸리면 대기 중인 평가가 누적되기 시작하여 경보 규칙이 예상보다 늦게 평가될 수 있습니다.

#### grafana_alerting_schedule_query_alert_rules_duration_seconds_bucket

이 메트릭은 스케줄러가 데이터베이스에서 최신 규칙을 가져오는 데 걸리는 시간을 보여 주는 히스토그램입니다. 이 메트릭이 높아지면 `schedule_periodic_duration_seconds`도 평가됩니다.

#### grafana_alerting_scheduler_behind_seconds

이 메트릭은 스케줄러가 있어야 할 시점보다 뒤처진 시간(초)을 보여 주는 게이지입니다. 이 숫자는 `schedule_periodic_duration_seconds`가 10초보다 길면 증가하고 10초보다 짧으면 감소합니다. 이 메트릭의 가능한 최솟값은 0입니다.

#### grafana_alerting_notification_latency_seconds_bucket

이 메트릭은 발생 및 해결된 경보의 알림을 보내는 데 걸린 시간(초)을 보여 주는 히스토그램입니다. 이 메트릭을 사용하면 보낼 수 있는 속도보다 빠르게 이메일을 받는 SMTP 서버처럼 느리거나 과도하게 사용되는 통합을 관찰할 수 있습니다.

#### grafana_alerting_state_history_writes_failed_total

이 메트릭은 설정된 경보 상태 이력 백엔드에 대한 쓰기 실패 수를 보여 주는 카운터입니다. 서로 다른 백엔드(예: `loki` 또는 `prometheus`)를 구분하기 위해 `backend` 레이블을 포함합니다.

예를 들어 Prometheus 원격 쓰기가 실패하는 시점을 감지하기 위해 `grafana_alerting_state_history_writes_failed_total{backend="prometheus"}`가 0보다 클 때 발생하는 경보를 만들 수 있습니다.

## Grafana 관리형 경보의 로그

[경보 상태 이력용 Loki](configure-alert-state-history/index.md)를 설정한 경우 Grafana 관리형 경보의 상태 변경과 관련된 로그가 Loki 데이터 소스에 저장됩니다.

**Grafana Explore**와 Loki 쿼리 편집기를 사용하여 경보 상태 변경을 검색할 수 있습니다.

```basic-query
{from="state-history"} | json
```

```additional-filters
{from="state-history"} | json | previous=~"Normal.*" | current=~"Alerting.*"
```

```failing-rules
{from="state-history"} | json | current=~"Error.*"
```

**Logs** 보기에서 다음과 같은 필드를 선택하여 개별 경보의 세부 정보를 검토할 수 있습니다.

- `previous`: 이전 경보 인스턴스 상태.
- `current`: 현재 경보 인스턴스 상태.
- `ruleTitle`: 경보 규칙 제목.
- `ruleID`와 `ruleUID`.
- `labels_alertname`, `labels_new_label`, `labels_grafana_folder`.
- 사용할 수 있는 추가 필드.

또는 Grafana의 [History 페이지](../monitor-status/view-alert-state-history.md)에 접근하여 개별 경보 또는 모든 경보의 상태 변경을 시각화하고 필터링할 수 있습니다.

알림 이력을 활성화한 경우 [알림 이력 보기](../monitor-status/view-notification-history.md)를 참고하여 **History** 페이지의 **Notifications** 탭에서 전송된 알림과 전달 결과를 검토할 수도 있습니다.

## Mimir 관리형 경보의 메트릭

Grafana Mimir 관리형 경보를 메타 모니터링하려면 오픈 소스 및 온프레미스 사용자에게는 Mimir ruler가 내보내는 메트릭을 수집하고 저장할 Prometheus/Mimir 서버나 다른 메트릭 데이터베이스가 필요합니다.

#### rule_evaluation_failures_total

이 메트릭은 규칙 평가 실패의 전체 수를 보여 주는 카운터입니다.

## Alertmanager의 메트릭

Alertmanager를 메타 모니터링하려면 Alertmanager가 내보내는 메트릭을 수집하고 저장할 Prometheus/Mimir 서버나 다른 메트릭 데이터베이스가 필요합니다.

예를 들어 Prometheus를 사용하는 경우 Alertmanager의 메트릭을 스크레이프하도록 Prometheus에 `scrape_config`를 추가해야 합니다.

```yaml
- job_name: alertmanager
  honor_timestamps: true
  scrape_interval: 15s
  scrape_timeout: 10s
  metrics_path: /metrics
  scheme: http
  follow_redirects: true
  static_configs:
    - targets:
        - alertmanager:9093
```

다음은 Alertmanager에서 사용할 수 있는 메트릭의 목록입니다.

#### alertmanager_alerts

이 메트릭은 Alertmanager의 활성, 억제됨, 처리되지 않은 경보의 수를 보여 주는 카운터입니다. 억제된 경보는 사일런스된 경보이고, 처리되지 않은 경보는 Alertmanager로 전송되었지만 처리되지 않은 경보입니다.

#### alertmanager_alerts_invalid_total

이 메트릭은 Alertmanager로 전송된 유효하지 않은 경보의 수를 보여 주는 카운터입니다. 이 카운터는 0을 초과하지 않아야 하므로 대부분의 경우 이 메트릭이 증가할 때마다 발생하는 경보를 만드세요.

#### alertmanager_notifications_total

이 메트릭은 Alertmanager가 보낸 알림의 수를 보여 주는 카운터입니다. 이 메트릭은 "integration" 레이블을 사용하여 이메일 같은 통합별로 전송된 알림의 수를 보여 줍니다.

#### alertmanager_notifications_failed_total

이 메트릭은 실패한 알림의 전체 수를 보여 주는 카운터입니다. 이 메트릭도 "integration" 레이블을 사용하여 실패한 이메일처럼 통합별로 실패한 알림의 수를 보여 줍니다. 대부분의 경우 `rate` 함수를 사용하여 알림 전송이 얼마나 자주 실패하는지 파악하세요.

#### alertmanager_notification_latency_seconds_bucket

이 메트릭은 Alertmanager가 알림을 보내고 수신 서비스가 해당 알림을 수락하는 데 걸리는 시간을 보여 주는 히스토그램입니다. 이 메트릭은 "integration" 레이블을 사용하여 통합별 시간을 보여 줍니다. 예를 들어 이 메트릭을 사용하여 이메일 전송의 95번째 백분위수 지연 시간을 표시할 수 있습니다.

## 고가용성 모드의 Alertmanager 메트릭

고가용성 모드로 Alertmanager를 사용하는 경우 경보를 만들 만한 추가 메트릭이 여러 개 있습니다.

#### alertmanager_cluster_members

이 메트릭은 클러스터의 현재 멤버 수를 보여 주는 게이지입니다. 이 게이지의 값은 모든 Alertmanager에서 같아야 합니다. 서로 다른 Alertmanager가 서로 다른 멤버 수를 표시하면 Alertmanager 클러스터에 문제가 있음을 나타냅니다. Alertmanager의 메트릭과 로그를 살펴보고 무엇이 잘못되고 있는지 파악해야 합니다.

#### alertmanager_cluster_failed_peers

이 메트릭은 현재 실패한 피어의 수를 보여 주는 게이지입니다.

#### alertmanager_cluster_health_score

이 메트릭은 Alertmanager의 상태 점수를 보여 주는 게이지입니다. 값이 낮을수록 좋으며 0은 Alertmanager가 정상임을 의미합니다.

#### alertmanager_cluster_peer_info

이 메트릭은 게이지입니다. 상수 값 `1`을 가지며, 알려진 각 피어의 피어 ID가 담긴 "peer"라는 레이블을 포함합니다.

#### alertmanager_cluster_reconnections_failed_total

이 메트릭은 실패한 피어 연결 시도의 수를 보여 주는 카운터입니다. 대부분의 경우 `rate` 함수를 사용하여 재연결이 얼마나 자주 실패하는지 파악해야 합니다. 이는 네트워크의 문제나 불안정성을 나타낼 수 있기 때문입니다.
