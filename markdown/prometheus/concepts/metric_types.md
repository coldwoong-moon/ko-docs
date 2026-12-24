<!-- 원문: https://prometheus.io/docs/concepts/metric_types/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 메트릭 타입

Prometheus 계측 라이브러리는 네 가지 핵심 메트릭 타입을 제공합니다. 네이티브 히스토그램을 제외하면, 이들은 현재 계측 라이브러리의 API와 노출 프로토콜에서만 구분됩니다. Prometheus 서버는 아직 타입 정보를 활용하지 않으며, 네이티브 히스토그램을 제외한 모든 타입을 타입이 없는 부동소수점 값의 시계열로 평탄화합니다. 그러나 네이티브 히스토그램은 특수한 복합 히스토그램 샘플의 시계열로 수집됩니다. 앞으로 Prometheus는 다른 메트릭 타입도 [복합 타입](https://prometheus.io/blog/2026/02/14/modernizing-prometheus-composite-samples/)으로 처리할 수 있습니다. 단순 부동소수점 샘플의 타입 정보를 저장하는 작업도 진행 중입니다.

## 카운터(Counter)

*카운터*는 값이 증가하거나 재시작 시 0으로 재설정될 수만 있는 단일 [단조 증가 카운터](https://en.wikipedia.org/wiki/Monotonic_function)를 나타내는 누적 메트릭입니다. 예를 들어 처리한 요청 수, 완료한 작업 수, 오류 수를 나타내는 데 카운터를 사용할 수 있습니다.

감소할 수 있는 값을 노출하는 데는 카운터를 사용하지 마세요. 예를 들어 현재 실행 중인 프로세스 수에는 카운터를 사용하지 말고 게이지를 사용하세요.

카운터에 관한 계측 라이브러리 사용법 문서는 다음과 같습니다.

* [Go](http://godoc.org/github.com/prometheus/client_golang/prometheus#Counter)
* [Java](https://prometheus.github.io/client_java/getting-started/metric-types/#counter)
* [Python](../client_python/instrumenting/counter.md)
* [Ruby](https://github.com/prometheus/client_ruby#counter)
* [.Net](https://github.com/prometheus-net/prometheus-net#counters)
* [Rust](https://docs.rs/prometheus-client/latest/prometheus_client/metrics/counter/index.html)

## 게이지(Gauge)

*게이지*는 임의로 올라가고 내려갈 수 있는 단일 수치 값을 나타내는 메트릭입니다.

게이지는 보통 온도나 현재 메모리 사용량 같은 측정값에 사용하지만, 동시 요청 수처럼 올라가고 내려갈 수 있는 "개수"에도 사용합니다.

게이지에 관한 계측 라이브러리 사용법 문서는 다음과 같습니다.

* [Go](http://godoc.org/github.com/prometheus/client_golang/prometheus#Gauge)
* [Java](https://prometheus.github.io/client_java/getting-started/metric-types/#gauge)
* [Python](../client_python/instrumenting/gauge.md)
* [Ruby](https://github.com/prometheus/client_ruby#gauge)
* [.Net](https://github.com/prometheus-net/prometheus-net#gauges)
* [Rust](https://docs.rs/prometheus-client/latest/prometheus_client/metrics/gauge/index.html)

## 히스토그램(Histogram)

*히스토그램*은 관측값(보통 요청 소요 시간이나 응답 크기 같은 것)을 설정 가능한 버킷에 세어 기록합니다. 관측된 모든 값의 합도 제공합니다. 따라서 히스토그램은 본질적으로 버킷으로 나뉜 카운터입니다. 그러나 히스토그램은 분포의 현재 상태를 나타낼 수도 있으며, 이 경우 *게이지 히스토그램*이라고 합니다. 일반적인 카운터형 히스토그램과 달리 게이지 히스토그램은 계측된 프로그램이 직접 노출하는 일이 드물어 계측 라이브러리에서는 (아직) 사용할 수 없지만, protobuf 노출 형식의 최신 버전과 [OpenMetrics](https://openmetrics.io/)에는 표현되어 있습니다. 또한 PromQL 표현식에 의해 자주 생성됩니다. 예를 들어 카운터에 `rate` 함수를 적용한 결과가 게이지인 것과 마찬가지로, 카운터 히스토그램에 `rate` 함수를 적용한 결과는 게이지 히스토그램입니다.

히스토그램에는 근본적으로 다른 두 가지 버전이 있습니다. 더 최근의 *네이티브 히스토그램*과 더 오래된 *클래식 히스토그램*입니다.

네이티브 히스토그램은 복합 샘플로 노출되고 수집되며, 각 샘플은 관측값의 개수와 합, 그리고 동적인 버킷 집합을 함께 나타냅니다.

반면 클래식 히스토그램은 단순 부동소수점 샘플로 이루어진 여러 시계열로 구성됩니다. 기본 메트릭 이름이 `<basename>`인 클래식 히스토그램은 다음 시계열을 만듭니다.

* 관측 버킷에 대한 누적 카운터. `<basename>_bucket{le="<upper inclusive bound>"}`로 노출됩니다.
* 관측된 모든 값의 **총합**. `<basename>_sum`으로 노출됩니다.
* 관측된 이벤트의 **개수**. `<basename>_count`로 노출됩니다(위의 `<basename>_bucket{le="+Inf"}`와 같음).

네이티브 히스토그램은 일반적으로 클래식 히스토그램보다 훨씬 효율적이고, 훨씬 높은 해상도를 허용하며, 계측할 때 버킷 경계를 명시적으로 설정할 필요가 없고, 네트워크로 전송할 때 원자성을 제공합니다(예를 들어 Prometheus 원격 쓰기 프로토콜을 통해 전송할 때, 클래식 히스토그램은 구성 시계열들이 독립적으로 전송되므로 부분 전송이 일어날 수 있습니다). 네이티브 히스토그램의 버킷 스키마는 해상도가 바뀌었더라도 항상 서로 집계할 수 있도록 보장하는 반면, 버킷 경계가 다른 클래식 히스토그램은 일반적으로 집계할 수 없습니다. 사용하는 계측 라이브러리가 네이티브 히스토그램을 지원한다면(현재 Go와 Java가 해당) [클래식 히스토그램보다 네이티브 히스토그램을 선호](../practices/histograms.md)하는 것이 좋습니다.

어떤 이유로든 클래식 히스토그램을 써야 한다면, 네이티브 히스토그램의 장점 중 적어도 일부를 얻는 방법이 있습니다. 클래식 히스토그램을 사용자 정의 버킷 경계를 가진 네이티브 히스토그램(Native Histograms with Custom Bucket boundaries, NHCB)이라는 특수한 형태의 네이티브 히스토그램으로 수집하도록 Prometheus를 설정할 수 있습니다. NHCB는 일반 네이티브 히스토그램과 같은 복합 샘플로 저장되어, 일반 네이티브 히스토그램과 비슷하게 향상된 효율성과 원자적인 네트워크 전송을 제공합니다. 그러나 NHCB의 버킷은 여전히 클래식 히스토그램과 같은 배치를 가지며, 계측할 때 정적으로 설정되고, 해상도와 범위가 똑같이 제한되며, 버킷 경계를 변경할 때 집계 가능성에 관한 같은 문제를 갖습니다.

히스토그램이나 히스토그램의 집계에서 분위수를 계산하려면 [`histogram_quantile()` 함수](../prometheus/querying/functions.md#histogram_quantile)를 사용합니다. 이 함수는 약간 다른 문법으로 클래식 히스토그램과 네이티브 히스토그램 모두에 작동합니다. 히스토그램은 [Apdex 점수](http://en.wikipedia.org/wiki/Apdex)를 계산하는 데도 적합합니다.

클래식 히스토그램의 버킷은 개별 시계열(위에서 설명한 대로 `<basename>_bucket{le="<upper inclusive bound>"}`라고 함)로 표현되므로 직접 다룰 수 있습니다. 그러나 이 버킷은 [누적](https://en.wikipedia.org/wiki/Histogram#Cumulative_histogram)된다는 점, 즉 각 버킷이 레이블로 제공된 상한 경계보다 작거나 같은 모든 관측값을 센다는 점을 기억하세요. 네이티브 히스토그램에서는 [`histogram_fraction()` 함수](../prometheus/querying/functions.md#histogram_fraction)(관측값의 비율을 계산)와 [트림 연산자]()(원하는 관측값 대역을 필터링)로 주어진 경계 안의 관측값을 살펴볼 수 있습니다.

히스토그램 사용법과 [서머리](#summary)와의 차이에 관한 자세한 내용은 [히스토그램과 서머리](../practices/histograms.md)를 참고하세요.

!!! note

    Prometheus v3.0부터 클래식 히스토그램의 `le` 레이블 값은 수집하는 동안 [OpenMetrics 정규 숫자](https://github.com/prometheus/OpenMetrics/blob/main/specification/OpenMetrics.md#considerations-canonical-numbers) 형식을 따르도록 정규화됩니다.

히스토그램에 관한 계측 라이브러리 사용법 문서는 다음과 같습니다.

* [Go](http://godoc.org/github.com/prometheus/client_golang/prometheus#Histogram)
* [Java](https://prometheus.github.io/client_java/getting-started/metric-types/#histogram)
* [Python](../client_python/instrumenting/histogram.md)
* [Ruby](https://github.com/prometheus/client_ruby#histogram)
* [.Net](https://github.com/prometheus-net/prometheus-net#histogram)
* [Rust](https://docs.rs/prometheus-client/latest/prometheus_client/metrics/histogram/index.html)

## 서머리(Summary)

*히스토그램*과 비슷하게 *서머리*도 관측값(보통 요청 소요 시간이나 응답 크기 같은 것)을 샘플링합니다. 관측값의 총개수와 관측된 모든 값의 합도 제공하지만, 슬라이딩 시간 창에 대해 설정 가능한 분위수를 계산합니다.

기본 메트릭 이름이 `<basename>`인 서머리는 스크레이프할 때 여러 시계열을 노출합니다.

* 관측된 이벤트의 스트리밍 **φ-분위수**(0 ≤ φ ≤ 1). `<basename>{quantile="<φ>"}`로 노출됩니다.
* 관측된 모든 값의 **총합**. `<basename>_sum`으로 노출됩니다.
* 관측된 이벤트의 **개수**. `<basename>_count`로 노출됩니다.

φ-분위수, 서머리 사용법, [히스토그램](#histogram)과의 차이에 관한 자세한 설명은 [히스토그램과 서머리](../practices/histograms.md)를 참고하세요.

!!! note

    Prometheus v3.0부터 `quantile` 레이블의 값은 수집하는 동안 [OpenMetrics 정규 숫자](https://github.com/prometheus/OpenMetrics/blob/main/specification/OpenMetrics.md#considerations-canonical-numbers) 형식을 따르도록 정규화됩니다.

서머리에 관한 계측 라이브러리 사용법 문서는 다음과 같습니다.

* [Go](http://godoc.org/github.com/prometheus/client_golang/prometheus#Summary)
* [Java](https://prometheus.github.io/client_java/getting-started/metric-types/#summary)
* [Python](../client_python/instrumenting/summary.md)
* [Ruby](https://github.com/prometheus/client_ruby#summary)
* [.Net](https://github.com/prometheus-net/prometheus-net#summary)
