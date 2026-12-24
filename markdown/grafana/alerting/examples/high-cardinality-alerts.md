<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/examples/high-cardinality-alerts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 높은 카디널리티 경보 예제

Prometheus와 Mimir에서 메트릭은 시계열로 저장되며, 고유한 레이블 집합마다 별개의 시계열이 정의됩니다.

고유한 시계열이 많으면(*높은 카디널리티*) 메트릭 백엔드에 과부하가 걸리고, 대시보드와 경보 쿼리가 느려지며, 관측 가능성 비용이 빠르게 증가하거나 Grafana Cloud 플랜의 제한을 초과할 수 있습니다.

이 예제에서는 높은 카디널리티의 초기 징후를 감지하고 경보를 보내는 방법을 보여 줍니다.

- **제한에 가까워진 전체 활성 시계열**: Prometheus, Mimir 또는 Grafana Cloud Metrics 인스턴스가 소프트 제한이나 하드 제한에 가까워지는 시점을 감지합니다.
- **메트릭 또는 범위별 시계열 증가:** 감지를 세밀하게 조정하여 특정 메트릭이나 도메인의 증가를 식별합니다.
- **갑작스러운 시계열 증가**: 잘못 설정된 익스포터나 새 배포로 인한 걷잡을 수 없는 카디널리티 증가를 감지합니다.
- **높은 수집 속도**: 전체 시계열 수가 안정적이더라도 초당 너무 많은 샘플이 수집되는 시점을 감지합니다.

이러한 경보 패턴을 사용하여 높은 카디널리티 증가에 대응하고, 관측 가능성 비용을 통제하기 위해 [Adaptive Metrics 권장 사항](https://grafana.com/docs/grafana-cloud/adaptive-telemetry/adaptive-metrics/introduction/) 구현을 고려하세요.

## 활성 시계열을 모니터링할 메트릭 선택하기

먼저 활성 시계열 수를 보고하는 메트릭을 확인합니다.

Prometheus, Mimir, Grafana Cloud는 이 정보를 서로 다르게 노출합니다.

| 환경 | 메트릭 | 설명 |
| :---------------------- | :------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Prometheus** | `prometheus_tsdb_head_series` | 단일 Prometheus 인스턴스의 메모리(헤드 블록)에 현재 저장된 활성 시계열 수를 보고합니다. 최대 한 시간 동안 샘플 수신이 중단된 시계열도 포함합니다. |
| **Grafana Cloud** | `grafanacloud_instance_active_series` | [Grafana Cloud Metrics 백엔드(Mimir](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/manage-invoices/understand-your-invoice/metrics-invoice/))의 활성 시계열 수를 추적합니다. |
| **Prometheus 또는 Mimir** | `count({__name__!=""})` | TSDB 인덱스를 스캔하여 최근 샘플이 있는 시계열 수를 계산합니다. 이 쿼리는 비용이 많이 들며 기록 규칙을 통해 노출해야 합니다. |

## 제한에 가까워진 전체 활성 시계열 감지하기

활성 시계열이 많으면 메모리 사용량이 증가하고 성능에 영향을 줄 수 있습니다. Grafana Cloud는 인스턴스에 이러한 성능 문제가 발생하지 않도록 사용량 제한을 적용합니다.

Prometheus에서는 전체 활성 시계열 수가 임계값을 초과할 때 경보를 보낼 수 있습니다.

```shell
prometheus_tsdb_head_series > 1.5e6
```

인스턴스의 활성 시계열이 150만 개를 초과하면 발생합니다.  
Prometheus 호스트의 용량과 관찰된 부하에 따라 임계값을 조정하세요.

Grafana Cloud에서는 `grafanacloud_instance_active_series` 메트릭을 사용하여 관리형 Mimir 백엔드 전체의 활성 시계열을 모니터링합니다.

```shell
grafanacloud_instance_active_series > 1.5e6
```

Grafana Cloud는 `grafanacloud_instance_metrics_limits` 메트릭을 통해 계정 수준 제한도 제공합니다.

더 견고한 경보를 위해 현재 사용량을 `max_global_series_per_user` 제한과 비교할 수 있습니다.

```shell
(
  grafanacloud_instance_active_series
  / on (id)
    grafanacloud_instance_metrics_limits{limit_name="max_global_series_per_user"}
)
* on (id) group_left(name) grafanacloud_instance_info
> 0.9

```

- `grafanacloud_instance_active_series`  
    Mimir(Prometheus) 데이터 소스 인스턴스(`id`)별 현재 활성 시계열 수를 반환합니다.

- `/ on (id) grafanacloud_instance_metrics_limits{limit_name="max_global_series_per_user"}`  
    현재 사용량을 계정 제한으로 나누어 0과 1 사이의 사용률을 계산합니다(`1`은 제한에 도달했음을 의미함).

- `* on (id) group_left(name) grafanacloud_instance_info`  
    인스턴스 메타데이터를 조인하여 인스턴스 이름을 표시합니다.

- `> 0.9`  
    사용량이 제한의 90%를 초과할 때 발생하도록 임계값 조건을 정의합니다.  
    경보 목표에 따라 이 값을 조정하세요. 또는 UI에서 Grafana 경보 표현식으로 임계값을 설정할 수 있습니다.

## 메트릭별 높은 카디널리티 감지하기

전체 활성 시계열 수를 모니터링하는 대신 특정 범위 안에서 높은 카디널리티를 감지하도록 경보를 세밀하게 조정할 수 있습니다. 예를 들어 많은 레이블 조합을 생성하는 것으로 알려진 특정 네임스페이스, 서비스 또는 메트릭으로 필터링할 수 있습니다.

[다차원 경보](multi-dimensional-alerts.md)를 사용하면 각 메트릭을 독립적으로 평가할 수 있으므로 전체 합계만 추적하는 대신 어떤 메트릭이 레이블 폭증의 원인인지 식별할 수 있습니다.

레이블 필터를 적용하거나 `{__name__=~"regex"}`를 사용하여 특정 메트릭을 선택할 수 있습니다. 그런 다음 `count by (__name__)`를 사용하여 메트릭 이름별로 결과를 그룹화합니다.

`__name__` 선택자는 전체 TSDB 인덱스를 쿼리하므로 **기록 규칙**을 사용하여 쿼리하는 것을 권장합니다.

```shell
# Only HTTP/RPC-style metrics
active_series_per_metric:http_rpc =
label_replace(
  count by (__name__) ({__name__=~"http_.*|rpc_.*"}),
  "metric", "$1", "__name__", "(.*)"
)
```

이 기록 규칙은 메트릭 이름별 활성 시계열 수를 저장합니다.

- `count by (__name__) ({__name__=~"http_.*|rpc_.*"})`  
    `http_.*` 또는 `rpc_.*` 정규식과 일치하는 메트릭별 활성 시계열 수를 계산합니다.

- `label_replace(..., "metric", "$1", "__name__", "(.*)")`  
    메트릭 이름을 `metric`이라는 새 레이블에 복사합니다.  
    `__name__`은 일반 레이블로 취급되지 않으므로 이렇게 하면 메트릭당 하나의 경보 인스턴스를 생성할 수 있습니다.

관찰하는 메트릭의 레이블 사용과 정상 동작에 따라 임계값과 기록 규칙 범위를 조정하세요.

기록 규칙을 사용할 수 있게 되면 다음과 같이 이 다차원 경보 규칙을 정의할 수 있습니다.

```shell
active_series_per_metric:http_rpc > 100
```

Grafana 경보는 `active_series_per_metric:http_rpc` 기록 규칙이 반환한 각 행(또는 시계열)을 별도의 경보 인스턴스로 평가하여 독립적인 경보 인스턴스 상태를 생성합니다.

| 경보 인스턴스 | 값 | 상태 |
| :----------------------------------- | :---- | :----- |
| `{metric="http_requests_total"}` | 320 | Firing |
| `{metric="rpc_client_calls_total"}` | 45 | Normal |
| `{metric="rpc_server_errors_total"}` | 110 | Firing |

각 메트릭 이름(`__name__`)이 별도의 경보 인스턴스가 되므로 어떤 메트릭이 예상 제한을 초과하는지 즉시 알 수 있습니다.

## 갑작스러운 카디널리티 증가 감지하기

활성 시계열 수가 적절한 제한 안에 머물더라도 갑작스러운 증가는 오동작하는 익스포터, 새 배포 또는 예상치 못한 레이블 폭증의 신호일 수 있습니다. 이러한 급증을 파악하면 잠재적인 문제를 예방하거나 조정이 필요할 수 있는 배포 변경을 알 수 있습니다.

앞의 예제에 나온 메트릭 중 어느 것이든 사용하여 전체 활성 시계열의 단기 변화를 추적할 수 있습니다.

```shell
delta(active_series_metric[10m]) > 1000
```

이 경보는 최근 10분 안에 활성 시계열 수가 **1000**개 넘게 증가하면 발생합니다.  
환경의 정상적인 변동성에 맞게 시간 창(예: `[5m]` 또는 `[30m]`)과 임계값을 조정하세요.

## 높은 수집 속도 감지하기

레이블 카디널리티가 통제되고 있더라도 높은 수집 속도는 Prometheus 성능에 영향을 주거나 관측 가능성 비용을 증가시킬 수 있습니다.

Prometheus에서는 일반적으로 스크레이프가 너무 자주 발생하거나 익스포터가 짧은 간격으로 많은 수의 샘플을 생성할 때 이런 일이 발생합니다.

경보를 받을 적절한 임계값을 찾으려면 정상적인 수집 최고치를 모니터링하는 것부터 시작하고, 스크레이프나 WAL 작업이 느려지기 시작하는 지점보다 낮은 값으로 임계값을 설정하세요.

Prometheus에서는 `prometheus_tsdb_head_samples_appended_total` 메트릭을 사용하여 스크레이프당 추가된 샘플 수를 측정합니다.

```shell
rate(prometheus_tsdb_head_samples_appended_total[10m]) > 1e5
```

경보 규칙 쿼리는 최근 10분 동안의 초당 평균 수집 속도를 반환하며, 값이 초당 100,000개 샘플을 초과하면 발생합니다.

Grafana Cloud에서는 `grafanacloud_instance_samples_per_second` 메트릭을 사용하여 Mimir 인스턴스의 전체 수집 속도를 모니터링합니다.

```shell
grafanacloud_instance_samples_per_second
  * on (id) group_left(name) grafanacloud_instance_info
> 1e5
```

한편 Grafana Cloud 메트릭 제한은 모든 활성 시계열에서 분당 전송되는 샘플 수인 [분당 데이터 포인트(DPM)](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/manage-invoices/understand-your-invoice/metrics-invoice/)를 기준으로 합니다.

실제 데이터 포인트 비율이 DPM 제한에 가까워지는 시점을 모니터링하려면 전체 수집량을 플랜의 DPM 제한과 비교할 수 있습니다.

```shell
(
  (grafanacloud_instance_samples_per_second * 60)
  / grafanacloud_org_metrics_included_dpm_per_series
)
> 0.9

```

- `(grafanacloud_instance_samples_per_second * 60)`  
    초당 데이터 포인트인 수집 속도를 분당으로 변환합니다.

- `/ grafanacloud_org_metrics_included_dpm_per_series`  
    현재 DPM 사용량을 DPM 제한으로 나누어 0과 1 사이의 사용률을 계산합니다(`1`은 제한에 도달했음을 의미함).

- `> 0.9`  
    사용량이 DPM 제한의 90%를 초과할 때 발생하도록 임계값 조건을 정의합니다.

이 경보는 조직이 데이터를 더 빠르게 수집하여 제한에 가까워지는 시점을 감지하는 데 도움이 됩니다. 수집 속도 경보를 사용하여 워크로드 급증, 익스포터의 잘못된 설정, 수집량과 비용의 급격한 증가를 감지하세요.

## 더 알아보기

이 예제와 관련된 추가 리소스 목록은 다음과 같습니다.

- [다차원 경보 예제](multi-dimensional-alerts.md): Grafana가 고유한 레이블 집합마다 별도의 경보 인스턴스를 만드는 방법을 알아봅니다.
- [Grafana Cloud 활성 시계열과 DPM 이해하기](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/manage-invoices/understand-your-invoice/metrics-invoice/): 활성 시계열과 분당 데이터 포인트(DPM)가 Grafana Cloud에서 메트릭 사용량을 계산하는 데 어떻게 사용되는지 확인합니다.
- [Grafana Cloud 사용량 경보 만들기](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/usage-cost-alerts/): 사용량이나 비용이 미리 정의한 제한에 가까워지면 경보를 받도록 설정합니다.
- [Mimir 용량 계획하기](https://grafana.com/docs/mimir/latest/manage/run-production-environment/planning-capacity/): Mimir 또는 Prometheus 환경의 수집 속도와 메모리 용량을 계획하는 방법을 알아봅니다.
- [Adaptive Metrics 권장 사항](https://grafana.com/docs/grafana-cloud/adaptive-telemetry/adaptive-metrics/introduction/): Adaptive Metrics를 사용하여 높은 카디널리티 메트릭을 자동으로 줄이고 관측 가능성 비용을 통제합니다.
