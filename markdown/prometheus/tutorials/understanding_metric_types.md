<!-- 원문: https://prometheus.io/docs/tutorials/understanding_metric_types/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 메트릭 타입 이해하기

Prometheus는 네 가지 타입의 메트릭을 지원합니다.

* 카운터
* 게이지
* 히스토그램
* 서머리

## 카운터(Counter)

카운터는 증가하거나 재설정되기만 하는 메트릭 값입니다. 즉, 값이 이전 값보다 줄어들 수 없습니다. 요청 수, 오류 수 같은 메트릭에 사용할 수 있습니다.

쿼리 입력란에 아래 쿼리를 입력하고 실행을 클릭합니다.

<code>go\_gc\_duration\_seconds\_count</code>

[![카운터](../../../prometheus/img/counter_example.png.webp)](../../../prometheus/img/counter_example.png.webp)

PromQL의 rate() 함수는 일정 시간 범위의 메트릭 기록을 가져와 값이 초당 얼마나 빠르게 증가하는지 계산합니다. rate는 카운터 값에만 적용할 수 있습니다.

<code> rate(go\_gc\_duration\_seconds\_count[5m])</code>
[![카운터의 비율](../../../prometheus/img/rate_example.png.webp)](../../../prometheus/img/rate_example.png.webp)

## 게이지(Gauge)

게이지는 올라가거나 내려갈 수 있는 숫자입니다. 클러스터의 파드 수, 큐의 이벤트 수 같은 메트릭에 사용할 수 있습니다.

<code> go\_memstats\_heap\_alloc\_bytes</code>
[![게이지](../../../prometheus/img/gauge_example.png.webp)](../../../prometheus/img/gauge_example.png.webp)

게이지 메트릭에는 `max_over_time`, `min_over_time`, `avg_over_time` 같은 PromQL 함수를 사용할 수 있습니다.

## 히스토그램(Histogram)

히스토그램은 앞의 두 가지에 비해 더 복잡한 메트릭 타입입니다. 히스토그램은 버킷 값을 기준으로 세는 모든 계산된 값에 사용할 수 있습니다. 버킷 경계는 개발자가 설정할 수 있습니다. 일반적인 예는 지연 시간이라고 하는, 요청에 응답하는 데 걸리는 시간입니다.

예: API 요청을 처리하는 데 걸린 시간을 관측하려 한다고 가정해 보겠습니다. 히스토그램을 사용하면 각 요청의 요청 시간을 저장하는 대신 버킷에 저장할 수 있습니다. 걸린 시간에 대한 버킷을 정의합니다. 예를 들면 `lower or equal 0.3`, `le 0.5`, `le 0.7`, `le 1`, `le 1.2`입니다. 이것이 버킷이며, 요청에 걸린 시간이 계산되면 버킷 경계가 측정값보다 높은 모든 버킷의 개수에 추가됩니다.

“/ping” 엔드포인트에 대한 요청 1이 0.25초 걸린다고 해 보겠습니다. 버킷의 개수 값은 다음과 같습니다.

> /ping

| 버킷 | 개수 |
| --------- | ----- |
| 0 - 0.3   | 1     |
| 0 - 0.5   | 1     |
| 0 - 0.7   | 1     |
| 0 - 1     | 1     |
| 0 - 1.2   | 1     |
| 0 - +Inf  | 1     |

참고: +Inf 버킷은 기본적으로 추가됩니다.

(히스토그램은 누적 빈도이므로 값보다 큰 모든 버킷에 1이 추가됩니다.)

“/ping” 엔드포인트에 대한 요청 2는 0.4초 걸립니다. 버킷의 개수 값은 다음과 같습니다.

> /ping

| 버킷 | 개수 |
| --------- | ----- |
| 0 - 0.3   | 1     |
| 0 - 0.5   | 2     |
| 0 - 0.7   | 2     |
| 0 - 1     | 2     |
| 0 - 1.2   | 2     |
| 0 - +Inf  | 2     |

0.4는 0.5보다 작으므로 그 경계 이상의 모든 버킷 개수가 증가합니다.

Prometheus UI에서 히스토그램 메트릭을 살펴보고 몇 가지 함수를 적용해 보겠습니다.

<code>prometheus\_http\_request\_duration\_seconds\_bucket{handler="/graph"}</code>

[![히스토그램](../../../prometheus/img/histogram_example.png.webp)](../../../prometheus/img/histogram_example.png.webp)

`histogram_quantile()` 함수를 사용해 히스토그램에서 분위수를 계산할 수 있습니다.

<code>histogram\_quantile(0.9,prometheus\_http\_request\_duration\_seconds\_bucket{handler="/graph"})</code>

[![히스토그램 분위수](../../../prometheus/img/histogram_quantile_example.png.webp)](../../../prometheus/img/histogram_quantile_example.png.webp)

그래프는 90번째 백분위수가 0.09임을 보여 줍니다. 최근 5분 동안의 histogram_quantile을 구하려면 rate()와 시간 범위를 사용할 수 있습니다.

<code>histogram_quantile(0.9, rate(prometheus\_http\_request\_duration\_seconds\_bucket{handler="/graph"}[5m]))</code>

[![히스토그램 분위수 비율](../../../prometheus/img/histogram_rate_example.png.webp)](../../../prometheus/img/histogram_rate_example.png.webp)

## 요약

서머리도 이벤트를 측정하며 히스토그램의 대안입니다. 비용이 더 저렴하지만 더 많은 데이터를 잃습니다. 애플리케이션 수준에서 계산되므로 같은 프로세스의 여러 인스턴스에서 나온 메트릭을 집계할 수 없습니다. 메트릭의 버킷을 미리 알 수 없을 때 사용하지만, 가능하면 서머리보다 히스토그램을 사용하는 것을 강력히 권장합니다.

이 튜토리얼에서는 메트릭의 타입과 rate, histogram_quantile 같은 몇 가지 PromQL 연산을 자세히 다루었습니다.
