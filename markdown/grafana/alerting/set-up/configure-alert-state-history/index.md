<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/configure-alert-state-history/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 상태 기록 설정하기

Grafana 경보는 Grafana 관리형 경보 규칙의 모든 경보 규칙 상태 변화를 Loki나 Prometheus 인스턴스 또는 둘 다에 기록할 수 있습니다.

- Prometheus를 사용하면 **Grafana Explore**에서 경보 상태 변화에 대한 `GRAFANA_ALERTS` 메트릭을 쿼리할 수 있습니다.
- Loki를 사용하면 **Grafana Explore**와 [Grafana Alerting History 뷰](../../monitor-status/view-alert-state-history.md)에서 경보 상태 변화를 쿼리하고 볼 수 있습니다.

## 경보 상태를 위해 Loki 설정하기

다음 단계에서는 기본 설정을 설명합니다.

1. **Loki 설정하기**

    상태 기록 뷰가 최대 30일의 데이터를 쿼리할 수 있으므로 기본 Loki 설정을 조금 조정해야 할 수 있습니다.

    다음과 같은 기본 설정 변경은 대부분의 인스턴스에서 작동하지만, 전체 Loki 설정을 살펴보고 필요에 맞게 조정하세요.

    ```yaml
    limits_config:
      split_queries_by_interval: '24h'
      max_query_parallelism: 32
    ```

    이는 기존 Loki 인스턴스의 성능에 영향을 줄 수 있으므로 경보 상태 기록에는 별도의 Loki 인스턴스를 사용하세요.

1. **Grafana 설정하기**

    다음 Grafana 설정은 경보 상태 기록을 Loki 인스턴스에 쓰도록 Alerting에 지시합니다.

    ```toml
    [unified_alerting.state_history]
    enabled = true
    backend = loki

    # The URL of the Loki server
    loki_remote_url = http://localhost:3100
    ```

1. **Grafana에서 Loki 데이터 소스 설정하기**

    [Loki 데이터 소스](../../../datasources/loki/index.md)를 Grafana에 추가합니다.

모든 것이 올바르게 설정되었다면 [History 뷰와 History 페이지](../../monitor-status/view-alert-state-history.md)에 접근하여 경보 상태 기록을 보고 필터링할 수 있습니다. **Grafana Explore**를 사용하여 Loki 인스턴스를 쿼리할 수도 있습니다. 자세한 내용은 [경보 메타 모니터링](../meta-monitoring.md)을 참고하세요.

## 경보 상태를 위해 Prometheus 설정하기(GRAFANA_ALERTS 메트릭)

Grafana 관리형 경보 규칙의 경보 상태 변화를 저장하도록 Prometheus 인스턴스를 설정할 수도 있습니다. 그러나 이 설정은 Loki와 달리 **Grafana Alerting History 뷰**를 활성화하지 않습니다.

대신 Grafana 경보는 Prometheus Alerting이 `ALERTS` 메트릭에 쓰는 방식과 비슷하게 경보 상태 데이터를 `GRAFANA_ALERTS` 메트릭에 씁니다.

```
GRAFANA_ALERTS{alertname="", alertstate="", grafana_alertstate="", grafana_rule_uid="", <additional alert labels>}
```

다음 단계에서는 기본 설정을 설명합니다.

1. **Prometheus 설정하기**

    `--web.enable-remote-write-receiver` 명령줄 플래그를 설정하여 Prometheus 인스턴스에서 원격 쓰기 수신기를 활성화합니다. 그러면 Grafana 경보에서 경보 상태 데이터를 수신하는 엔드포인트가 활성화됩니다.

1. **Grafana에서 Prometheus 데이터 소스 설정하기**

    [Prometheus 데이터 소스](../../../datasources/prometheus/index.md)를 Grafana에 추가합니다.

    [Prometheus 데이터 소스 설정 옵션](../../../datasources/prometheus/configure/index.md)에서 **Prometheus type**을 Prometheus 인스턴스 유형에 맞게 설정합니다. Grafana 경보는 이 옵션을 사용하여 원격 쓰기 엔드포인트를 식별합니다.

1. **Grafana 설정하기**

    다음 Grafana 설정은 경보 상태 기록을 Prometheus 인스턴스에 쓰도록 Alerting에 지시합니다.

    ```toml
    [unified_alerting.state_history]
    enabled = true
    backend = prometheus
    # Target data source UID for writing alert state changes.
    prometheus_target_datasource_uid = <DATA_SOURCE_UID>

    # (Optional) Metric name for the alert state metric. Default is "GRAFANA_ALERTS".
    # prometheus_metric_name = GRAFANA_ALERTS
    # (Optional)  Timeout for writing alert state data to the target data source. Default is 10s.
    # prometheus_write_timeout = 10s
    ```

Grafana는 동일한 데이터 소스에서 경보 상태 기록을 읽으므로, 사용자가 [Alerts 페이지](../../monitor-status/alerts-page.md)를 보려면 해당 데이터 소스에 대한 `datasources:query` 권한이 필요합니다.

그런 다음 **Grafana Explore**를 사용하여 경보 상태 메트릭을 쿼리할 수 있습니다. 자세한 내용은 [경보 메타 모니터링](../meta-monitoring.md)을 참고하세요.

```promQL
GRAFANA_ALERTS{alertstate='firing'}
```

## 경보 상태를 위해 Loki와 Prometheus 설정하기

Grafana 관리형 경보 규칙의 경보 상태 변화를 기록하도록 Loki와 Prometheus를 모두 설정할 수도 있습니다.

앞의 [Loki](#configure-loki-for-alert-state)와 [Prometheus](#configure-prometheus-for-alert-state-alerts-metric) 섹션에 나온 것과 동일한 설정 단계로 시작합니다. 그런 다음 Grafana 설정을 다음과 같이 조정합니다.

```toml
[unified_alerting.state_history]
enabled = true
backend = multiple

primary = loki
# URL of the Loki server.
loki_remote_url = http://localhost:3100

secondaries = prometheus
# Target data source UID for writing alert state changes.
prometheus_target_datasource_uid = <DATA_SOURCE_UID>

```
