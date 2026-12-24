<!-- 원문: https://prometheus.io/docs/prometheus/latest/querying/examples/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 쿼리 예제

## 간단한 시계열 선택

메트릭 `http_requests_total`을 가진 모든 시계열을 반환합니다.

```text
http_requests_total
```

메트릭 `http_requests_total`과 주어진 `job` 및 `handler` 레이블을 가진 모든 시계열을 반환합니다.

```text
http_requests_total{job="apiserver", handler="/api/comments"}
```

같은 벡터에 대해 전체 시간 범위(이 경우 쿼리 시간까지의 5분)를 반환하여 [범위 벡터](basics.md#range-vector-selectors)로 만듭니다.

```text
http_requests_total{job="apiserver", handler="/api/comments"}[5m]
```

결과가 범위 벡터인 표현식은 직접 그래프로 그릴 수 없고, 표현식 브라우저의 표("Console") 뷰에서 볼 수 있다는 점에 유의하세요.

[정규식](basics.md#regular-expressions)을 사용하면 이름이 특정 패턴과 일치하는 작업의 시계열만 선택할 수 있습니다. 이 경우에는 `server`로 끝나는 모든 작업입니다.

```text
http_requests_total{job=~".*server"}
```

4xx를 제외한 모든 HTTP 상태 코드를 선택하려면 다음을 실행합니다.

```text
http_requests_total{status!~"4.."}
```

## 서브쿼리

지난 30분 동안 `http_requests_total` 메트릭의 5분 [rate](functions.md#rate)를 1분 해상도로 반환합니다.

```text
rate(http_requests_total[5m])[30m:1m]
```

다음은 중첩된 서브쿼리의 예입니다. `deriv` 함수의 서브쿼리는 기본 해상도를 사용합니다. 서브쿼리를 불필요하게 사용하는 것은 현명하지 않다는 점에 유의하세요.

```text
max_over_time(deriv(rate(distance_covered_total[5s])[30s:5s])[10m:])
```

## 함수, 연산자 등의 사용

최근 5분 동안 측정한, 메트릭 이름이 `http_requests_total`인 모든 시계열의 초당 비율을 반환합니다.

```text
rate(http_requests_total[5m])
```

`http_requests_total` 시계열에 모두 `job`(작업 이름별 펼침)과 `instance`(작업의 인스턴스별 펼침) 레이블이 있다고 가정하면, 출력 시계열의 수를 줄이면서도 `job` 차원을 보존하도록 모든 인스턴스의 비율을 합산할 수 있습니다.

```text
sum by (job) (
  rate(http_requests_total[5m])
)
```

차원 레이블이 같은 서로 다른 메트릭이 두 개 있으면 이항 연산자를 적용할 수 있으며, 양쪽에서 레이블 집합이 같은 요소가 매칭되어 출력으로 전달됩니다. 예를 들어 다음 표현식은 모든 인스턴스의 사용하지 않는 메모리를 MiB 단위로 반환합니다(실행 중인 인스턴스에 대한 메트릭을 노출하는 가상의 클러스터 스케줄러 기준).

```text
(instance_memory_limit_bytes - instance_memory_usage_bytes) / 1024 / 1024
```

같은 표현식을 애플리케이션별로 합산하려면 다음과 같이 쓸 수 있습니다.

```text
sum by (app, proc) (
  instance_memory_limit_bytes - instance_memory_usage_bytes
) / 1024 / 1024
```

같은 가상의 클러스터 스케줄러가 모든 인스턴스에 대해 다음과 같은 CPU 사용량 메트릭을 노출한다면,

```text
instance_cpu_time_ns{app="lion", proc="web", rev="34d0f99", env="prod", job="cluster-manager"}
instance_cpu_time_ns{app="elephant", proc="worker", rev="34d0f99", env="prod", job="cluster-manager"}
instance_cpu_time_ns{app="turtle", proc="api", rev="4d3a513", env="prod", job="cluster-manager"}
instance_cpu_time_ns{app="fox", proc="widget", rev="4d3a513", env="prod", job="cluster-manager"}
...
```

...애플리케이션(`app`)과 프로세스 유형(`proc`)별로 그룹화한 상위 3개 CPU 사용자를 다음과 같이 구할 수 있습니다.

```text
topk(3, sum by (app, proc) (rate(instance_cpu_time_ns[5m])))
```

이 메트릭에 실행 중인 인스턴스마다 시계열이 하나씩 있다고 가정하면, 애플리케이션별로 실행 중인 인스턴스 수를 다음과 같이 셀 수 있습니다.

```text
count by (app) (instance_cpu_time_ns)
```

예를 들어 일부 레이블에 걸쳐 집계할 수 있도록 메트릭의 레이블을 살펴보고 있다면 다음을 사용할 수 있습니다.

```text
limitk(10, app_foo_metric_bar)
```

또는 반환되는 시계열이 더 고르게 샘플링되기를 원한다면, 다음을 사용해 약 10%를 얻을 수 있습니다.

```text
limit_ratio(0.1, app_foo_metric_bar)
```

노드별 시간당 비용이 주어졌을 때 지난 일주일의 총 비용을 계산합니다(`integral()`에는 `--enable-feature=promql-experimental-functions`가 필요함).

```text
integral(hourly_cost[7d]) / 3600
```

위와 같지만 적분에 왼쪽 점 샘플링을 사용합니다. 예를 들어 순간 시점이 구간의 시작에 해당하는 경우입니다(오른쪽 점에는 `1`을 사용).

```text
integral(hourly_cost[7d], 0) / 3600
```

와트 단위의 순간 전력 소비량이 주어졌을 때 지난 하루 동안 소비한 총 에너지를 kWh 단위로 계산합니다.

```text
integral(power_rate[1d]) / 1000 / 3600
```

`1` 또는 `0`을 만드는 "불리언" 메트릭의 경우, 시간에 따라 적분하면 값이 `1`이었던 *초 단위 시간*을 얻습니다. 예를 들어 지난 하루 동안 특정 메트릭이 없었던 *시간의 양*을 구하려면 다음과 같이 합니다(5분마다 샘플링).

```text
integral((absent(metric_name) or vector(0))[1d:5m])
```

`or vector(0)`은 메트릭이 있을 때 0을 제공하므로, 적분이 정상 기간을 사이에 둔 별개의 부재 기간들을 연결하지 않습니다.

*시간의 양*을 측정하는 또 다른 경우로, 예를 들어 서비스 수준 계약(SLA)의 충족 여부를 나타내는 불리언 메트릭을 전체 시간으로 나누면 SLA 비율을 얻습니다.

```text
integral(service_sla_ok[7d]) / (3600 * 24 * 7)
```
