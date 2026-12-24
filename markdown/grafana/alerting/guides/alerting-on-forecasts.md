<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/guides/alerting-on-forecasts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 예측에 대한 경보

예측은 다음 달의 예상 디스크 공간 사용률과 같은 신호의 미래 상태를 내다봅니다. 일반적인 예측 사용 사례는 다음과 같습니다.

- **용량 계획:** 디스크 공간, 메모리, CPU, 데이터베이스 연결 같은 리소스가 한계에 가까워질 것으로 예상되는 시점을 감지합니다.
- **수요 및 비즈니스 계획:** 예상 수요, 비용, 생산량 또는 기타 비즈니스 메트릭을 분석합니다.

표준 경보 규칙은 신호의 현재 상태를 평가합니다. 예측 기반 경보는 예측된 미래 값을 임계값 조건과 비교하므로 그 상황이 발생하기 전에 조치할 수 있습니다.

[그림: 표준 경보와 예측 기반 경보의 비교.](https://grafana.com/media/docs/alerting/forecast-vs-standard-alert2.svg)

예측 도구마다 서로 다른 예측 방식을 제공하며, 방식은 보통 신호의 동작에 따라 선택합니다.

- **선형 예측**은 비교적 꾸준한 추세를 따르는 신호에 사용됩니다.
- **계절성 예측**은 일별 또는 주별 트래픽처럼 반복 패턴이 있는 신호에 더 적합합니다.

다음 예제에서는 두 유형의 예측을 모두 사용하여 경보를 만드는 방법을 보여 줍니다.

## `predict_linear`를 사용한 선형 예측

신호가 비교적 꾸준한 추세를 따를 때는 PromQL [`predict_linear`](https://prometheus.io/docs/prometheus/latest/querying/functions/#predict_linear) 함수를 사용하여 미래 값을 예측할 수 있습니다.

`predict_linear`는 범위 벡터의 값에 대해 선형 회귀를 수행하고 그 결과로 얻은 추세를 미래로 외삽합니다. 이 함수는 인수 두 개를 받습니다.

```promql
predict_linear(<range-vector>, <seconds>)
```

- `<range-vector>`는 추세를 계산하는 데 사용되는 과거 데이터를 제공합니다.
- `<seconds>`는 얼마나 먼 미래를 예측할지 초 단위로 지정합니다.

예를 들면 다음과 같습니다.

```promql
predict_linear(<metric>[14d], 7 * 24 * 3600)
```

이 쿼리는 최근 `14`일의 데이터를 사용하여 선형 추세를 계산하고 현재 평가 시간으로부터 `7`일 후의 값을 예측합니다.

### `predict_linear`의 작동 방식

계산은 단순 선형 회귀를 기반으로 합니다. 과거 데이터에서 기울기를 계산하고 그 기울기를 미래로 외삽합니다.

```text
predicted_value = value_at_evaluation_time + slope * time
```

결과는 미래 기간 전체를 다루는 예측 시계열이 아니라 **요청한 미래 시점의 단일 예측값**입니다.

#### `predict_linear`를 사용하는 경우

`predict_linear`는 꾸준히 증가하는 디스크 사용률처럼 신호가 비교적 일정한 추세를 따를 때 유용합니다.

[그림: predict_linear 예측에 적합한 안정적인 추세 신호.](https://grafana.com/media/docs/alerting/alerting_on_forecast_trend_signal2.png)

반복 패턴이 강한 신호에는 적합하지 않습니다. 예를 들어 신호가 일별 또는 주별 주기를 따른다면 직선 투영은 신호의 정상적인 동작을 반영하지 않는 값을 생성할 수 있습니다.

또 다른 고려 사항은 `predict_linear`가 현재 추세가 계속된다고 가정한다는 점입니다. 갑작스러운 신호 변화는 외삽된 추세를 부정확하게 만들어 부정확한 예측으로 이어질 수 있습니다.

### 미래 예측값에 대한 경보

경보 규칙에서 예측값을 임계값과 직접 비교할 수 있습니다.

```promql
predict_linear(<metric>[14d], 7 * 24 * 3600) > 85
```

이 규칙은 **지금부터 7일 후**의 예측값이 `85`를 초과하는지 평가합니다.

다음 예제에서는 `predict_linear`를 사용하여 PostgreSQL 영구 볼륨 클레임의 디스크 사용률을 예측합니다.

```promql
predict_linear(
  max by (persistentvolumeclaim) (
    100 * (
      1 - kubelet_volume_stats_available_bytes{persistentvolumeclaim="<id>"}
      /
      kubelet_volume_stats_capacity_bytes{persistentvolumeclaim="<id>"}
    )
  )[14d:1h],
  7 * 24 * 3600
)
```

쿼리는 다음과 같이 작동합니다.

1. 볼륨의 디스크 사용률 백분율을 계산합니다.
2. `predict_linear`는 지난 `14`일의 디스크 사용률을 사용하여 `7`일 후의 값을 예측합니다.
3. 서브쿼리 `[14d:1h]`는 `1`시간 간격으로 과거 데이터를 평가합니다. 이 해상도는 장기간 예측에 충분합니다.
4. 경보 규칙은 예측 사용률이 `85%`를 초과할 때 발생하는 임계값 조건을 사용합니다.
5. 디스크 사용률은 비교적 느리게 변하므로 경보 규칙은 `12`시간마다 평가합니다.

## Grafana Cloud Machine Learning을 사용한 계절성 예측

신호가 일별 또는 주별 트래픽 주기 같은 반복 패턴을 따르는 경우 선형 예측으로는 미래 동작을 정확하게 나타낼 수 없습니다.

[그림: 계절성 패턴이 있는 신호(녹색 선)와 선형 예측(노란색 선).](https://grafana.com/media/docs/alerting/seasonal_signal_and_linear_forecast2.png)

이런 경우 [Grafana Machine Learning 예측](https://grafana.com/docs/grafana-cloud/ai-tools/dynamic-alerting/forecasting/)을 사용하여 추세와 계절성을 고려한 예측을 생성할 수 있습니다.

미래의 특정 시점에 대한 단일 예측값을 반환하는 `predict_linear`와 달리 Grafana Machine Learning 예측은 예측 기간에 걸친 일련의 예측값을 생성합니다. 또한 예측의 불확실성을 나타내는 상한과 하한을 제공합니다.

각 예측은 다음 Prometheus 메트릭을 생성합니다.

- `<forecast_metric_name>:predicted{ml_forecast="yhat"}`: 예측값이며 파란색 선으로 표시됩니다.
- `<forecast_metric_name>:predicted{ml_forecast="yhat_upper"}`: 예측 구간의 상한이며 파란색 띠의 위쪽 가장자리로 표시됩니다.
- `<forecast_metric_name>:predicted{ml_forecast="yhat_lower"}`: 예측 구간의 하한이며 파란색 띠의 아래쪽 가장자리로 표시됩니다.
- `<forecast_metric_name>:actual`: 신호의 현재 값이며 녹색 선으로 표시됩니다.

[그림: Grafana Machine Learning의 예측 예제.](https://grafana.com/media/docs/grafana-cloud/machine-learning/screenshot-traffic-latency-example.png)

예측은 `grafanacloud-ml-metrics` Prometheus 데이터 소스에 저장되므로 경보 규칙에서 예측 메트릭을 직접 사용하여 다음을 감지할 수 있습니다.

1. 예측이 미래의 어느 시점에 임계값을 위반할 것으로 예상되는 경우.
2. 현재 신호가 예상된 예측 범위를 벗어나는 경우.

### 미래 예측에 대한 경보

`predict_linear` 예제와 마찬가지로 예측 경보는 신호가 미래의 시간 범위 안에 임계값을 초과할 것으로 예상되는지 감지할 수 있습니다.

이 예제에서 경보 쿼리는 중앙 예측값이 아니라 예측 상한(`yhat_upper`)을 사용합니다. 이는 예측의 불확실성을 고려하며 더 보수적인 용량 계획 신호를 제공합니다.

```promql
<forecast_metric_name>:predicted{ml_forecast="yhat_upper"} over the next 7 days > 80%
```

[그림: 용량 계획 예측 경보의 스크린샷.](https://grafana.com/media/docs/grafana-cloud/machine-learning/screenshot-db-utilization-forecast-alert-example.png)

이 예제에서 예측은 최대 15일의 미래 예측 데이터를 제공합니다. 향후 7일 중 어느 시점에든 예측이 임계값을 초과할 것으로 예상되면 경보가 발생하도록 최댓값 함수를 사용합니다.

### 실제 상태가 예측을 벗어날 때의 경보

예측 기반 경보는 현재 신호가 예측에서 벗어나는 경우도 감지할 수 있습니다.

앞의 예제에서 예측 경보는 잠재적인 미래 상황을 감지합니다. 즉, 신호가 미래의 어느 시점에 임계값을 초과할 것으로 예상될 때 경보를 보냅니다. 이 경우의 핵심적인 차이점은 다음과 같습니다.

1. 경보가 미래의 임계값 위반을 찾지 않습니다. 대신 현재 값을 예측 범위와 비교하고 실제 값이 예측 범위를 벗어나면 경보를 보냅니다.
2. 예측이 **적응형 기준선** 역할을 합니다. 표준 경보 규칙은 고정된 임계값에 대해 신호를 평가하지만, 예측 기반 경보 규칙은 계절성 패턴에 따라 시간이 지나면서 변할 수 있는 예측에 대해 신호를 평가합니다.

[그림: 예측 기반 경보 규칙은 예측에 대해 신호를 평가할 수 있습니다.](https://grafana.com/media/docs/alerting/forecast-deviation-alert-v3.svg)

경보를 위해 각 예측은 실제 값이 예측 구간 안에 있을 때 `0`을 반환하는 [이상 메트릭](https://grafana.com/docs/grafana-cloud/ai-tools/machine-learning/forecasting/detect-anomalies/#the-anomalous-metric)(`<forecast_metric_name>:anomalous`)을 생성합니다. 예측 경보에서 이 메트릭을 직접 사용할 수 있습니다.

```promql
# Fires when the actual value is outside the prediction interval
<forecast_metric_name>:anomalous
```

#### 예상보다 높은 값에 대해서만 경보 보내기

실제 값이 예측 상한을 초과할 때만 경보가 발생하도록 설정할 수도 있습니다.

[그림: 예상보다 높은 값에 대해서만 발생하도록 설정된 예측 기반 경보 규칙.](https://grafana.com/media/docs/alerting/forecast-deviation-alert-v2.svg)

이 경우 경보 규칙은 `<forecast_metric_name>:anomalous`를 쿼리할 수도 있습니다. 이 메트릭은 실제 값이 상한보다 높으면 `1`을, 하한보다 낮으면 `-1`을 반환합니다.

```promql
<forecast_metric_name>:anomalous == 1
```

또는 실제 값을 예측 상한과 직접 비교할 수 있습니다.

```promql
<forecast_metric_name>:actual >
ignoring (ml_forecast) <forecast_metric_name>:predicted{ml_forecast="yhat_upper"}
```

!!! note

    **적응형 경보**는 신호가 시간에 따라 변하고 고정된 임계값으로는 의미 있는 편차를 놓치거나 정상적인 동작 변화 중에 경보를 생성할 수 있는 경우에 유용합니다.

    예를 들어 트래픽은 업무 시간에 더 많고 밤에는 더 적을 수 있습니다. 현재 값을 예측 범위와 비교하면 이러한 반복 패턴에 적응합니다.

### 더 알아보기

Grafana Cloud Machine Learning을 사용한 예측과 경보에 대한 자세한 내용은 다음을 참고하세요.

- [예측 시작하기](https://grafana.com/docs/grafana-cloud/ai-tools/dynamic-alerting/forecasting/)
- [예측에 대한 경보](https://grafana.com/docs/grafana-cloud/ai-tools/dynamic-alerting/forecasting/query-and-alerting/)
- [예측 예제](https://grafana.com/docs/grafana-cloud/ai-tools/dynamic-alerting/forecasting/examples)
