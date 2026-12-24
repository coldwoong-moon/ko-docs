<!-- 원문: https://prometheus.io/docs/prometheus/latest/querying/functions/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 쿼리 함수

일부 함수에는 기본 인수가 있습니다. 예: `year(v=vector(time()) instant-vector)`. 이는 인스턴트 벡터인 인수 `v`가 하나 있고, 제공하지 않으면 표현식 `vector(time())`의 값이 기본값이 된다는 뜻입니다.

## `abs()`

`abs(v instant-vector)`는 입력 벡터의 모든 부동소수점 샘플을 절댓값으로 변환한 벡터를 반환합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `absent()`

`absent(v instant-vector)`는 전달된 벡터에 요소(부동소수점 샘플 또는 히스토그램 샘플)가 하나라도 있으면 빈 벡터를 반환하고, 전달된 벡터에 요소가 없으면 값이 1인 단일 요소 벡터를 반환합니다.

이는 주어진 메트릭 이름과 레이블 조합에 대한 시계열이 존재하지 않을 때 경보를 보내는 데 유용합니다.

```
absent(nonexistent{job="myjob"})
# => {job="myjob"}

absent(nonexistent{job="myjob",instance=~".*"})
# => {job="myjob"}

absent(sum(nonexistent{job="myjob"}))
# => {}
```

처음 두 예제에서 `absent()`는 입력 벡터로부터 단일 요소 출력 벡터의 레이블을 똑똑하게 도출하려고 합니다.

## `absent_over_time()`

`absent_over_time(v range-vector)`는 전달된 범위 벡터에 요소(부동소수점 샘플 또는 히스토그램 샘플)가 하나라도 있으면 빈 벡터를 반환하고, 전달된 범위 벡터에 요소가 없으면 값이 1인 단일 요소 벡터를 반환합니다.

이는 주어진 메트릭 이름과 레이블 조합에 대한 시계열이 일정 시간 동안 존재하지 않을 때 경보를 보내는 데 유용합니다.

```
absent_over_time(nonexistent{job="myjob"}[1h])
# => {job="myjob"}

absent_over_time(nonexistent{job="myjob",instance=~".*"}[1h])
# => {job="myjob"}

absent_over_time(sum(nonexistent{job="myjob"})[1h:])
# => {}
```

처음 두 예제에서 `absent_over_time()`은 입력 벡터로부터 단일 요소 출력 벡터의 레이블을 똑똑하게 도출하려고 합니다.

## `ceil()`

`ceil(v instant-vector)`는 입력 벡터의 모든 부동소수점 샘플을 원래 값보다 크거나 같은 가장 가까운 정수 값으로 올림한 벡터를 반환합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

* `ceil(+Inf) = +Inf`
* `ceil(±0) = ±0`
* `ceil(1.49) = 2.0`
* `ceil(1.78) = 2.0`

## `changes()`

각 입력 시계열에 대해 `changes(v range-vector)`는 제공된 시간 범위 안에서 값이 바뀐 횟수를 인스턴트 벡터로 반환합니다. 부동소수점 샘플 뒤에 히스토그램 샘플이 오거나 그 반대인 경우는 변경으로 셉니다. 그 밖의 값이 정확히 같은 카운터 히스토그램 샘플 뒤에 게이지 히스토그램 샘플이 오거나 그 반대인 경우는 변경으로 세지 않습니다.

## `clamp()`

`clamp(v instant-vector, min scalar, max scalar)`는 `v`에 있는 모든 부동소수점 샘플의 값을 하한 `min`, 상한 `max`가 되도록 제한합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

특수한 경우는 다음과 같습니다.

* `min > max`이면 빈 벡터를 반환합니다.
* `min` 또는 `max`가 `NaN`이면 함수는 `NaN`을 반환합니다.
* `min`이 `-Inf`이고 `max`가 `+Inf`이면 부동소수점 샘플은 바뀌지 않습니다.

## `clamp_max()`

`clamp_max(v instant-vector, max scalar)`는 `v`에 있는 모든 부동소수점 샘플의 값을 상한 `max`가 되도록 제한합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

특수한 경우는 다음과 같습니다.

* `max` 인수가 `NaN`이면 함수는 `NaN`을 반환합니다.
* `max`가 `+Inf`이면 부동소수점 샘플은 바뀌지 않습니다.
* `max`가 `-Inf`이면 모든 부동소수점 샘플이 `-Inf`로 설정됩니다.

## `clamp_min()`

`clamp_min(v instant-vector, min scalar)`는 `v`에 있는 모든 부동소수점 샘플의 값을 하한 `min`이 되도록 제한합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

특수한 경우는 다음과 같습니다.

* `min` 인수가 `NaN`이면 함수는 `NaN`을 반환합니다.
* `min`이 `-Inf`이면 부동소수점 샘플은 바뀌지 않습니다.
* `min`이 `+Inf`이면 모든 부동소수점 샘플이 `+Inf`로 설정됩니다.

## `day_of_month()`

`day_of_month(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프의 일(UTC 기준)을 반환합니다. 반환값은 1부터 31까지입니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `day_of_week()`

`day_of_week(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프의 요일(UTC 기준)을 반환합니다. 반환값은 0부터 6까지이며, 0은 일요일을 뜻하고 나머지도 이어지는 요일을 뜻합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `day_of_year()`

`day_of_year(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프가 그 해의 몇 번째 날인지(UTC 기준) 반환합니다. 반환값은 평년에는 1부터 365까지, 윤년에는 1부터 366까지입니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `days_in_month()`

`days_in_month(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프가 속한 달의 일수(UTC 기준)를 반환합니다. 반환값은 28부터 31까지입니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `delta()`

`delta(v range-vector)`는 범위 벡터 `v`에 있는 각 시계열 요소의 첫 값과 마지막 값의 차이를 계산하여, 주어진 델타와 동등한 레이블을 가진 인스턴트 벡터를 반환합니다. 델타는 범위 벡터 셀렉터에 지정된 전체 시간 범위를 포괄하도록 외삽되므로, 샘플 값이 모두 정수이더라도 정수가 아닌 결과가 나올 수 있습니다.

다음 예제 표현식은 현재와 2시간 전의 CPU 온도 차이를 반환합니다.

```
delta(cpu_temp_celsius{host="zeus"}[2h])
```

`delta`는 히스토그램 샘플에 대해, 각 구성 요소(관측값의 합과 개수, 버킷)가 `v`의 첫 번째와 마지막 네이티브 히스토그램의 해당 구성 요소 간 차이인 새 히스토그램을 계산하는 방식으로 작동합니다. 그러나 `v`에서 범위 안에 부동소수점 샘플과 히스토그램 샘플이 섞여 있는 각 요소는 결과 벡터에서 빠지며 경고 수준 어노테이션으로 표시됩니다.

`delta`는 (부동소수점과 히스토그램 모두) 게이지에만 사용해야 합니다.

## `deriv()`

`deriv(v range-vector)`는 [단순 선형 회귀](https://en.wikipedia.org/wiki/Simple_linear_regression)를 사용해 범위 벡터 `v`에 있는 각 부동소수점 시계열의 초당 미분값을 계산합니다. 계산을 수행하려면 범위 벡터에 부동소수점 샘플이 두 개 이상 있어야 합니다. 범위 벡터에서 `+Inf` 또는 `-Inf`가 발견되면 계산되는 기울기와 오프셋 값은 `NaN`이 됩니다.

`deriv`는 게이지에만 사용해야 하며 부동소수점 샘플에만 작동합니다. 범위 벡터에서 히스토그램 샘플만 들어 있는 요소는 완전히 무시됩니다. 부동소수점 샘플과 히스토그램 샘플이 섞여 있는 요소의 경우 부동소수점 샘플만 입력으로 사용되며, 이는 정보 수준 어노테이션으로 표시됩니다.

## `end()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`end()`는 현재 쿼리 범위 평가의 종료 타임스탬프를 1970년 1월 1일 UTC 이후의 초 수로 반환합니다. 인스턴트 쿼리에서는 평가 타임스탬프와 같습니다.

## `double_exponential_smoothing()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`double_exponential_smoothing(v range-vector, sf scalar, tf scalar)`는 `v`의 범위에 있는 각 부동소수점 시계열에 대해 평활화된 값을 만듭니다. 평활 계수 `sf`가 낮을수록 오래된 데이터에 더 큰 중요도가 부여됩니다. 추세 계수 `tf`가 높을수록 데이터의 추세가 더 많이 고려됩니다. `sf`와 `tf`는 모두 0과 1 사이여야 합니다. 자세한 내용은 [NIST 공학 통계 핸드북](https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc433.htm)을 참고하세요. Prometheus V2에서는 이 함수의 이름이 `holt_winters`였습니다. Holt-Winters 방법은 일반적으로 삼중 지수 평활을 가리키므로 이 이름은 혼란을 일으켰습니다. 여기에 구현된 이중 지수 평활은 "Holt Linear"라고도 합니다.

`double_exponential_smoothing`은 게이지에만 사용해야 하며 부동소수점 샘플에만 작동합니다. 범위 벡터에서 히스토그램 샘플만 들어 있는 요소는 완전히 무시됩니다. 부동소수점 샘플과 히스토그램 샘플이 섞여 있는 요소의 경우 부동소수점 샘플만 입력으로 사용되며, 이는 정보 수준 어노테이션으로 표시됩니다.

## `exp()`

`exp(v instant-vector)`는 `v`에 있는 모든 부동소수점 샘플의 지수 함수를 계산합니다. 히스토그램 샘플은 조용히 무시됩니다. 특수한 경우는 다음과 같습니다.

* `Exp(+Inf) = +Inf`
* `Exp(NaN) = NaN`

## `floor()`

`floor(v instant-vector)`는 입력 벡터의 모든 부동소수점 샘플을 원래 값보다 작거나 같은 가장 가까운 정수 값으로 내림한 벡터를 반환합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

* `floor(+Inf) = +Inf`
* `floor(±0) = ±0`
* `floor(1.49) = 1.0`
* `floor(1.78) = 1.0`

## `histogram_avg()`

`histogram_avg(v instant-vector)`는 `v`의 각 네이티브 히스토그램 샘플에 저장된 관측값의 산술 평균을 반환합니다. 부동소수점 샘플은 무시되며 반환된 벡터에 나타나지 않습니다.

네이티브 히스토그램에서 5분 구간의 평균 요청 지속 시간을 계산하려면 아래와 같이 `histogram_avg`를 사용합니다.

```text
histogram_avg(rate(http_request_duration_seconds[5m]))
```

이는 다음 쿼리와 동등합니다.

```text
  histogram_sum(rate(http_request_duration_seconds[5m]))
/
  histogram_count(rate(http_request_duration_seconds[5m]))
```

## `histogram_count()`와 `histogram_sum()`

`histogram_count(v instant-vector)`는 `v`의 각 네이티브 히스토그램 샘플에 저장된 관측값의 개수를 반환합니다. 부동소수점 샘플은 무시되며 반환된 벡터에 나타나지 않습니다.

마찬가지로 `histogram_sum(v instant-vector)`는 각 네이티브 히스토그램 샘플에 저장된 관측값의 합을 반환합니다.

일련의 히스토그램 샘플에서 관측 비율(이 경우 “초당 요청 수”에 해당)을 계산하려면 다음과 같이 `histogram_count`를 사용합니다.

```text
histogram_count(rate(http_request_duration_seconds[10m]))
```

## `histogram_fraction()`

`histogram_fraction(lower scalar, upper scalar, b instant-vector)`는 `b`에 들어 있는 각 클래식 또는 네이티브 히스토그램에 대해 제공된 하한 값과 상한 값 사이에 있는 관측값의 추정 비율을 반환합니다. `b`의 부동소수점 샘플은 하나 이상의 클래식 히스토그램의 각 버킷에 있는 관측값 개수로 간주되고, `b`의 네이티브 히스토그램 샘플은 각각 별개의 히스토그램으로 취급됩니다. 이는 `histogram_quantile()`과 같은 방식으로 작동합니다. (자세한 내용은 해당 항목을 참고하세요.)

제공된 하한 값과 상한 값이 버킷 경계와 일치하지 않으면, 계산된 비율은 `histogram_quantile()`과 같은 보간 방법을 사용한 추정치입니다. (자세한 내용은 해당 항목을 참고하세요.) 특히 클래식 히스토그램에서는 실수로 어떤 버킷 경계와도 매우 멀리 떨어진 하한 값이나 상한 값을 고르기 쉬우며, 그러면 오차 범위가 커집니다. 비율을 계산할 때는 클래식 히스토그램에 `histogram_fraction()`을 사용하기보다 버킷 시계열을 직접 다루는 편이 더 견고한 경우가 많습니다. 전형적인 예로 [Apdex 점수 계산](../../practices/histograms.md#apdex-score)을 참고하세요.

예를 들어 다음 표현식은 지난 1시간 동안의 HTTP 요청 중 200ms 이하가 걸린 요청의 비율을 계산합니다.

```text
histogram_fraction(0, 0.2, rate(http_request_duration_seconds[1h]))
```

추정 오차는 기반이 되는 네이티브 히스토그램의 해상도와, 제공된 경계가 히스토그램의 버킷 경계와 얼마나 가깝게 맞는지에 따라 달라집니다.

`+Inf`와 `-Inf`는 유효한 경계 값입니다. 예를 들어 위 표현식의 히스토그램에 음수 관측값이 포함되어 있다면(요청 지속 시간에서는 그럴 일이 없어야 함), 0.2 이하의 모든 관측값을 포함하기에 적절한 하한은 `0`이 아니라 `-Inf`입니다.

제공된 경계가 포함인지 제외인지는, 제공된 경계가 기반이 되는 네이티브 히스토그램의 버킷 경계와 정확히 맞는 경우에만 의미가 있습니다. 이 경우 동작은 히스토그램의 스키마 정의에 따라 달라집니다. (일반적인 표준 지수형 스키마는 모두 양수 값에 대해 포함 상한과 제외 하한을 가지며, 음수 값에 대해서는 그 반대입니다.) 경계가 정확히 맞지 않으면 함수는 보간을 사용해 비율을 추정합니다. 그로 인한 불확실성 때문에 경계가 포함인지 제외인지는 무의미해집니다.

표준 지수형 버킷을 사용하는 네이티브 히스토그램의 특수한 경우: 이 경우 `NaN` 관측값은 모든 버킷의 바깥에 있는 것으로 간주됩니다. `histogram_fraction(-Inf, +Inf, b)`는 사실상 `NaN`이 아닌 관측값의 비율을 반환하므로 1보다 작을 수 있습니다.

## `histogram_quantile()`

`histogram_quantile(φ scalar, b instant-vector)`는 [클래식 히스토그램](../../concepts/metric_types.md#histogram) 또는 네이티브 히스토그램에서 φ-분위수(0 ≤ φ ≤ 1)를 계산합니다. (φ-분위수와 일반적인 (클래식) 히스토그램 메트릭 타입 사용법에 대한 자세한 설명은 [히스토그램과 서머리](../../practices/histograms.md)를 참고하세요.)

`b`의 부동소수점 샘플은 하나 이상의 클래식 히스토그램의 각 버킷에 있는 관측값 개수로 간주됩니다. 각 부동소수점 샘플에는 `le` 레이블이 있어야 하며, 레이블 값은 버킷의 포함 상한을 나타냅니다. (이러한 레이블이 없는 부동소수점 샘플은 조용히 무시됩니다.) 나머지 레이블과 메트릭 이름은 각 클래식 히스토그램에 속하는 버킷을 식별하는 데 사용됩니다. [히스토그램 메트릭 타입](../../concepts/metric_types.md#histogram)은 `_bucket` 접미사와 적절한 레이블이 있는 시계열을 자동으로 제공합니다.

`b`의 (네이티브) 히스토그램 샘플은 각각 분위수를 계산할 별개의 히스토그램으로 취급됩니다.

이름 충돌이 발생하지 않는 한 `b`에는 클래식 히스토그램과 네이티브 히스토그램이 섞여 있을 수 있습니다.

분위수 계산의 시간 구간을 지정하려면 `rate()` 함수를 사용합니다.

예: 히스토그램 메트릭의 이름이 `http_request_duration_seconds`라고 합시다(따라서 클래식 히스토그램의 버킷에 대한 메트릭 이름은 `http_request_duration_seconds_bucket`입니다). `http_request_duration_seconds`가 클래식 히스토그램인 경우 최근 10분 동안의 요청 지속 시간의 90번째 백분위수를 계산하려면 다음 표현식을 사용합니다.

```text
histogram_quantile(0.9, rate(http_request_duration_seconds_bucket[10m]))
```

네이티브 히스토그램의 경우에는 대신 다음 표현식을 사용합니다.

```text
histogram_quantile(0.9, rate(http_request_duration_seconds[10m]))
```

분위수는 `http_request_duration_seconds`의 각 레이블 조합에 대해 계산됩니다. 집계하려면 `rate()` 함수를 `sum()` 집계 연산자로 감쌉니다. `histogram_quantile()`이 클래식 히스토그램을 처리하려면 `le` 레이블이 필요하므로, `by` 절에 이를 포함해야 합니다. 다음 표현식은 클래식 히스토그램에 대해 `job`별로 90번째 백분위수를 집계합니다.

```text
histogram_quantile(0.9, sum by (job, le) (rate(http_request_duration_seconds_bucket[10m])))
```

네이티브 히스토그램을 집계할 때는 표현식이 다음과 같이 단순해집니다.

```text
histogram_quantile(0.9, sum by (job) (rate(http_request_duration_seconds[10m])))
```

모든 클래식 히스토그램을 집계하려면 `le` 레이블만 지정합니다.

```text
histogram_quantile(0.9, sum by (le) (rate(http_request_duration_seconds_bucket[10m])))
```

네이티브 히스토그램에서는 `by` 절 없이 평소처럼 모든 것을 집계할 수 있습니다.

```text
histogram_quantile(0.9, sum(rate(http_request_duration_seconds[10m])))
```

분위수 값이 버킷 경계와 일치하지 않는 (흔한) 경우, `histogram_quantile()` 함수는 분위수 값이 속하는 버킷 안에서 분위수 값을 보간합니다. 클래식 히스토그램, 사용자 지정 버킷 경계가 있는 네이티브 히스토그램, 그 밖의 네이티브 히스토그램의 0 버킷에 대해서는 버킷 안에 관측값이 균등하게 분포한다고 가정합니다(*선형 보간*이라고도 함). 표준 지수형 버킷 스키마를 사용하는 네이티브 히스토그램의 0이 아닌 버킷에 대해서는, 버킷 안의 샘플이 해상도가 더 높은 가상의 히스토그램의 버킷을 균등하게 채우는 방식으로 분포한다는 가정하에 보간합니다. (이는 *지수 보간*이라고도 합니다. 자세한 내용은 [네이티브 히스토그램 명세](https://prometheus.io/docs/specs/native_histograms/#interpolation-within-a-bucket)를 참고하세요.)

`b`에 관측값이 0개이면 `NaN`이 반환됩니다. φ < 0이면 `-Inf`가 반환됩니다. φ > 1이면 `+Inf`가 반환됩니다. φ = `NaN`이면 `NaN`이 반환됩니다.

클래식 히스토그램의 특수한 경우는 다음과 같습니다.

* `b`에 버킷이 두 개보다 적게 있으면 `NaN`이 반환됩니다.
* 가장 높은 버킷의 상한은 `+Inf`여야 합니다. (그렇지 않으면 `NaN`이 반환됩니다.)
* 분위수가 가장 높은 버킷에 위치하면 두 번째로 높은 버킷의 상한이 반환됩니다.
* 가장 낮은 버킷의 상한이 0보다 크면 그 버킷의 하한은 0으로 가정합니다. 이 경우 그 버킷 안에서 일반적인 선형 보간이 적용됩니다. 그렇지 않으면 가장 낮은 버킷에 위치한 분위수에 대해 가장 낮은 버킷의 상한이 반환됩니다.

네이티브 히스토그램의 특수한 경우는 다음과 같습니다.

* 표준 지수형 버킷을 사용하는 네이티브 히스토그램에 `NaN` 관측값이 있고 분위수가 기존 지수형 버킷 중 하나에 속하면, `NaN` 관측값이 `+Inf`로 취급되므로 결과가 더 높은 값 쪽으로 치우칩니다. 이는 정보 수준 어노테이션으로 표시됩니다.
* 표준 지수형 버킷을 사용하는 네이티브 히스토그램에 `NaN` 관측값이 있고 분위수가 기존의 모든 지수형 버킷보다 위에 속하면 `NaN`이 반환됩니다. 이는 정보 수준 어노테이션으로 표시됩니다.
* 히스토그램에서 양수 버킷에는 관측값이 있지만 음수 버킷에는 없으면, 너비가 유한한 0 버킷에는 음수 관측값이 없는 것으로 가정합니다.
* 히스토그램에서 음수 버킷에는 관측값이 있지만 양수 버킷에는 없으면, 너비가 유한한 0 버킷에는 양수 관측값이 없는 것으로 가정합니다.

`histogram_quantile(0, v instant-vector)`를 사용하면 히스토그램에 저장된 추정 최솟값을 얻을 수 있습니다.

`histogram_quantile(1, v instant-vector)`를 사용하면 히스토그램에 저장된 추정 최댓값을 얻을 수 있습니다.

클래식 히스토그램의 버킷은 누적됩니다. 따라서 다음이 항상 성립해야 합니다.

* 버킷의 개수는 단조 증가합니다(엄밀히는 감소하지 않음).
* 연속된 두 버킷의 상한 사이에 관측값이 없으면 두 버킷의 개수가 같습니다.

그러나 부동소수점 정밀도 문제(예: `sum(rate(...))`로 버킷을 계산하면서 생기는 작은 차이)나 유효하지 않은 데이터가 이 가정을 위반할 수 있습니다. 그런 경우 `histogram_quantile`은 의미 있는 결과를 반환할 수 없습니다. 이 문제를 완화하기 위해 `histogram_quantile`은 연속된 버킷 사이의 아주 작은 상대적 차이가 부동소수점 정밀도 오차 때문에 생긴 것으로 가정하고 무시합니다. (두 버킷의 차이를 무시하는 임계값은 두 버킷 합의 1조분의 1(1e-12)입니다.) 또한 이렇게 조정한 뒤에도 단조롭지 않은 버킷 개수가 있으면, 단조성을 강제하기 위해 이전 버킷의 값으로 높입니다. 후자는 입력 데이터에 실제 문제가 있다는 증거이므로 `input to histogram_quantile needed to be fixed for monotonicity`라는 정보 수준 어노테이션으로 표시됩니다. 이 어노테이션이 나타나면 유효하지 않은 데이터의 원인을 찾아 제거해야 합니다.

## `histogram_quantiles()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`histogram_quantiles(v instant-vector, quantile_label string, φ_1 scalar, φ_2 scalar, ...)`는 [클래식 히스토그램](../../concepts/metric_types.md#histogram) 또는 네이티브 히스토그램에서 여러 개(1~10개)의 φ-분위수(0 ≤ φ ≤ 1)를 계산합니다. 분위수 계산은 `histogram_quantile()`과 같은 방식으로 작동합니다. 두 번째 인수(문자열)는 쿼리 결과에서 서로 다른 분위수를 식별하는 데 사용할 레이블 이름을 지정합니다.

```
histogram_quantiles(sum(rate(foo[1m])), "quantile", 0.9, 0.99)
# => {quantile="0.9"} 123
     {quantile="0.99"} 128
```

## `histogram_stddev()`와 `histogram_stdvar()`

`histogram_stddev(v instant-vector)`는 `v`의 각 네이티브 히스토그램 샘플에 대한 관측값의 추정 표준편차를 반환합니다. 이 추정에서는 한 버킷의 모든 관측값이 버킷 경계의 평균값을 가진다고 가정합니다. 0 버킷과 사용자 지정 경계가 있는 버킷에는 산술 평균을 사용합니다. 일반적인 지수형 버킷에는 기하 평균을 사용합니다. 부동소수점 샘플은 무시되며 반환된 벡터에 나타나지 않습니다.

마찬가지로 `histogram_stdvar(v instant-vector)`는 `v`의 각 네이티브 히스토그램 샘플에 대한 관측값의 추정 분산을 반환합니다.

## `hour()`

`hour(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프의 시(UTC 기준)를 반환합니다. 반환값은 0부터 23까지입니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `idelta()`

`idelta(v range-vector)`는 범위 벡터 `v`의 마지막 두 샘플 사이의 차이를 계산하여, 주어진 델타와 동등한 레이블을 가진 인스턴트 벡터를 반환합니다. 두 샘플은 모두 부동소수점 샘플이거나 모두 히스토그램 샘플이어야 합니다. 마지막 두 샘플 중 하나가 부동소수점 샘플이고 다른 하나가 히스토그램 샘플인 `v`의 요소는 결과 벡터에서 빠지며 경고 수준 어노테이션으로 표시됩니다.

`idelta`는 (부동소수점과 히스토그램 모두) 게이지에만 사용해야 합니다.

## `increase()`

`increase(v range-vector)`는 범위 벡터에 있는 시계열의 증가량을 계산합니다. 단조성이 깨지는 경우(예: 타깃 재시작으로 인한 카운터 재설정)는 자동으로 조정됩니다. 증가량은 범위 벡터 셀렉터에 지정된 전체 시간 범위를 포괄하도록 외삽되므로, 카운터가 정수 단위로만 증가하더라도 정수가 아닌 결과가 나올 수 있습니다.

다음 예제 표현식은 범위 벡터의 시계열별로 최근 5분 동안 측정한 HTTP 요청 수를 반환합니다.

```
increase(http_requests_total{job="api-server"}[5m])
```

`increase`는 히스토그램 샘플에 대해, 각 구성 요소(관측값의 합과 개수, 버킷)가 `v`의 첫 번째와 마지막 네이티브 히스토그램의 해당 구성 요소 사이의 증가량인 새 히스토그램을 계산하는 방식으로 작동합니다. 그러나 `v`에서 범위 안에 부동소수점 샘플과 히스토그램 샘플이 섞여 있는 각 요소는 결과 벡터에서 빠지며 경고 수준 어노테이션으로 표시됩니다.

`increase`는 (부동소수점과 히스토그램 모두) 카운터에만 사용해야 합니다. 이는 `rate(v)`에 지정된 시간 범위 구간의 초 수를 곱한 것의 문법적 편의 표현이며, 주로 사람이 읽기 쉽게 하는 데 사용해야 합니다. 증가량이 초당 기준으로 일관되게 추적되도록 기록 규칙에서는 `rate`를 사용하세요.

## `info()`

*`info` 함수는 [정보 메트릭](https://grafana.com/blog/2021/08/04/how-to-use-promql-joins-for-more-effective-queries-of-prometheus-metrics-at-scale/#info-metrics)의 레이블을 포함하는 사용자 경험을 개선하기 위한 실험입니다. 이 함수의 동작은 향후 Prometheus 버전에서 바뀔 수 있으며, PromQL에서 제거될 수도 있습니다. `info`는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.*

`info(v instant-vector, [data-label-selector instant-vector])`는 `v`의 각 시계열에 대해 *식별* 레이블이 일치하는 모든 정보 시계열을 찾고(자세한 내용은 뒤에서 설명), 이들의 *데이터*(즉, 비식별) 레이블의 합집합을 시계열에 추가합니다. 두 번째 인수 `data-label-selector`는 선택 사항입니다. 이는 실제 인스턴트 벡터가 아니라 그 문법의 일부를 사용합니다. 중괄호(`{ ... }`)로 시작하고 끝나야 하고, 레이블 매처만 포함할 수 있으며, 하나 이상을 포함해야 합니다. 모든 데이터 레이블을 추가하려면 `{}`를 쓰는 대신 인수를 생략하세요. 레이블 매처는 어떤 정보 시계열을 고려하고 어떤 데이터 레이블을 `v`에 추가할지 제한하는 데 사용됩니다.

특정 타임스탬프에서 `v`의 주어진 시계열과 일치하는 정보 시계열이 없으면(예: 정보 시계열이 스테일이 된 경우) 동작은 데이터 레이블 매처에 따라 달라집니다. `data-label-selector`에 빈 문자열과 일치하지 않는 매처가 하나라도 있으면(예: `{data=~".+"}`) 필요한 보강을 사용할 수 없으므로 그 타임스탬프의 결과에서 해당 시계열이 제거됩니다. 모든 매처가 빈 문자열과 일치하거나(예: `{data=~".*"}`) `data-label-selector`를 제공하지 않으면 시계열은 보강 없이 반환됩니다.

정보 시계열의 식별 레이블은 정보 시계열을 고유하게 식별하는 레이블의 부분집합입니다. 나머지 레이블은 *데이터 레이블*(비식별 레이블이라고도 함)로 간주됩니다. (Prometheus의 시계열 정체성 개념에는 항상 *모든* 레이블이 포함된다는 점에 유의하세요. `info` 함수를 위해 정보 시계열의 정체성을 기존 Prometheus의 관점과는 다르게 “논리적으로” 정의합니다.) 정보 시계열의 식별 레이블은 이를 일반(정보가 아닌) 시계열, 즉 정보 시계열의 식별 레이블과 같은 레이블을 가진 시계열과 조인하는 데 사용됩니다. `info` 함수가 일반 시계열에 추가하는 데이터 레이블은 사실상 메타데이터 키 값 쌍을 인코딩합니다. (이는 기존 Prometheus의 관점에서 데이터 레이블이 바뀌면 한 정보 시계열이 끝나고 새 정보 시계열이 시작된다는 뜻이지만, `info` 함수의 “논리적” 관점에서는 같은 정보 시계열이 “데이터”만 달라진 채 계속 존재한다는 뜻입니다.)

데이터 레이블을 추가하는 기존 방식은 “조인 쿼리”라고 부르기도 하며, 다음 예제와 같습니다.

```
  rate(http_server_request_duration_seconds_count[2m])
* on (job, instance) group_left (k8s_cluster_name)
  target_info
```

쿼리의 핵심은 표현식 `rate(http_server_request_duration_seconds_count[2m])`입니다. 그러나 정보 메트릭의 데이터 레이블을 추가하려면, 어떤 정보 메트릭을 사용할지(`target_info`), 식별 레이블이 무엇인지(`on (job, instance)`), 어떤 데이터 레이블을 추가할지(`group_left (k8s_cluster_name)`)를 지정하기 위해 복잡한(그리고 그다지 명확하지 않은) 문법을 사용해야 합니다.

이 쿼리는 장황하고 작성하기 어려울 뿐만 아니라 “정체성 위기”에 빠질 수도 있습니다. `target_info`의 데이터 레이블 중 하나라도 바뀌면 Prometheus는 이를 시계열의 변경으로 봅니다(위에서 언급했듯이 Prometheus에는 비식별 레이블이라는 기본 개념이 없습니다). 이전 `target_info` 시계열이 스테일로 제대로 표시되지 않으면(특정 수집 경로에서 발생할 수 있음), 위 쿼리는 `target_info`의 이전 버전과 새 버전 모두와 충돌하는 매칭을 찾게 되므로 최대 5분(룩백 델타) 동안 실패합니다.

`info` 함수는 이 충돌을 더 새로운 시계열을 우선하여 해결할 뿐만 아니라, 사용할 수 있는 정보 시계열과 그 식별 레이블이 무엇인지 알고 있으므로 문법도 단순하게 만듭니다. `info` 함수를 사용하면 예제 쿼리는 다음과 같습니다.

```
info(
  rate(http_server_request_duration_seconds_count[2m]),
  {k8s_cluster_name=~".+"}
)
```

*모든* 데이터 레이블을 추가하는 일반적인 경우는 `info` 함수의 두 번째 인수를 완전히 생략하면 되므로 예제가 더욱 단순해집니다.

```
info(rate(http_server_request_duration_seconds_count[2m]))
```

`info`는 보통 일치하는 모든 정보 시계열을 자동으로 찾지만, `__name__` 레이블 매처를 제공하여 이를 제한할 수 있습니다. 예: `{__name__="target_info"}`.

`v`에 `data-label-selector`(또는 그 인수를 지정하지 않은 경우 기본값인 `target_info`)와 일치하는 시계열이 있으면, 이들은 정보 시계열로 취급되어 변경 없이 반환된다는 점에 유의하세요.

### 제한 사항

현재 구현에서 `info`는 기본적으로 이름이 `target_info`인 정보 시계열만 고려합니다. 또한 정보 시계열의 식별 레이블이 `instance`와 `job`이라고 가정합니다. 그러나 `info`는 `__name__` 레이블 매처를 통해 다른 정보 시계열 이름도 지원합니다. 예를 들어 다음과 같이 `target_info`와 `build_info`를 모두 고려하도록 명시적으로 지정할 수 있습니다: `{__name__=~"(target|build)_info"}`. 그러나 식별 레이블은 항상 `instance`와 `job`이어야 합니다.

부정 `__name__` 매처만 제공하면(예: `{__name__!="target_info"}`) `info`는 `.+_info`와 일치하는 모든 메트릭을 고려한 다음 부정 매처를 필터로 적용합니다. 부정 매처만으로는 어떤 정보 메트릭을 고려할지 확정적으로 식별할 수 없기 때문입니다.

식별 레이블의 존재 여부는 입력 시계열마다 평가됩니다. 따라서 `job`만, `instance`만, 또는 둘 다 있는 입력은 해당하는 정보 시계열 그룹에서 데이터 레이블을 얻을 수 있습니다. 누락된 식별 레이블은 와일드카드로 취급되지 않습니다.

이러한 제한은 `info` 함수의 목적을 부분적으로 무색하게 합니다. 현 단계에서 이는 이 방식이 실제로 얼마나 유용한지 알아보기 위한 실험입니다. `info` 함수의 최종 버전은 일치하는 모든 정보 시계열을 적절한 식별 레이블과 함께 고려하게 될 것입니다.

## `integral()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`integral(v range-vector, strategy=2 scalar)`는 시계열의 초 단위 시간에 대한 적분을 계산합니다. 선택적 `strategy`는 각 구간에 사용할 구적법 규칙을 제어합니다. `0`은 왼쪽 점 직사각형 규칙, `1`은 오른쪽 점 직사각형 규칙, `2`는 인접한 샘플의 평균을 사용하는 사다리꼴 규칙입니다. 기본값은 `2`입니다.

`integral`은 게이지에만 사용해야 하며, 대개 초당 단위의 비율을 나타내는 게이지에 사용합니다.

예를 들어 노드의 시간당 비용이 주어졌을 때, 최근 7일 동안 누적된 총 노드 비용을 계산하려면 다음과 같이 합니다.

```
integral(hourly_cost{job="nodes"}[7d]) / 3600
```

## `irate()`

`irate(v range-vector)`는 범위 벡터에 있는 시계열의 초당 순간 증가율을 계산합니다. 이는 마지막 두 데이터 포인트를 기반으로 합니다. 단조성이 깨지는 경우(예: 타깃 재시작으로 인한 카운터 재설정)는 자동으로 조정됩니다. 두 샘플은 모두 부동소수점 샘플이거나 모두 히스토그램 샘플이어야 합니다. 마지막 두 샘플 중 하나가 부동소수점 샘플이고 다른 하나가 히스토그램 샘플인 `v`의 요소는 결과 벡터에서 빠지며 경고 수준 어노테이션으로 표시됩니다.

`irate`는 (부동소수점과 히스토그램 모두) 카운터에만 사용해야 합니다.

다음 예제 표현식은 범위 벡터의 시계열별로, 가장 최근의 두 데이터 포인트를 찾아 최대 5분 전까지 되돌아보며 HTTP 요청의 초당 비율을 반환합니다.

```
irate(http_requests_total{job="api-server"}[5m])
```

`irate`는 변동이 심하고 빠르게 움직이는 카운터를 그래프로 그릴 때만 사용해야 합니다. 비율의 짧은 변화가 `FOR` 절을 재설정할 수 있고, 드문 스파이크로만 이루어진 그래프는 읽기 어려우므로 경보와 느리게 움직이는 카운터에는 `rate`를 사용하세요.

`irate()`를 [집계 연산자](operators.md#aggregation-operators)(예: `sum()`)나 시간에 따라 집계하는 함수(`_over_time`으로 끝나는 모든 함수)와 결합할 때는 항상 `irate()`를 먼저 적용한 다음 집계해야 한다는 점에 유의하세요. 그렇지 않으면 타깃이 재시작될 때 `irate()`가 카운터 재설정을 감지할 수 없습니다.

## `label_join()`

`label_join(v instant-vector, dst_label string, separator string, src_label_1 string, src_label_2 string, ...)`은 `v`의 각 시계열에 대해 모든 `src_labels`의 값을 `separator`로 결합하고, 결합된 값이 들어 있는 `dst_label` 레이블이 있는 시계열을 반환합니다. 이 함수에는 `src_labels`가 몇 개든 있을 수 있습니다.

`label_join`은 부동소수점 샘플과 히스토그램 샘플에 같은 방식으로 작동합니다.

이 예제는 각 시계열에 값이 `a,b,c`인 `foo` 레이블이 추가된 벡터를 반환합니다.

```
label_join(up{job="api-server",src1="a",src2="b",src3="c"}, "foo", ",", "src1", "src2", "src3")
```

## `label_replace()`

`label_replace(v instant-vector, dst_label string, replacement string, src_label string, regex string)`는 `v`의 각 시계열에 대해 [정규식](basics.md#regular-expressions) `regex`를 `src_label` 레이블의 값과 매칭합니다. 일치하면 반환된 시계열의 `dst_label` 레이블 값은 `replacement`를 확장한 것이 되며, 입력의 원래 레이블도 함께 유지됩니다. 정규식의 캡처 그룹은 `$1`, `$2` 등으로 참조할 수 있습니다. 정규식의 이름 있는 캡처 그룹은 `$name`(여기서 `name`은 캡처 그룹 이름)으로 참조할 수 있습니다. 정규식이 일치하지 않으면 시계열은 변경 없이 반환됩니다.

`label_replace`는 부동소수점 샘플과 히스토그램 샘플에 같은 방식으로 작동합니다.

이 예제는 `service` 레이블에 `a:c` 값, `foo` 레이블에 `a` 값이 있는 시계열을 반환합니다.

```
label_replace(up{job="api-server",service="a:c"}, "foo", "$1", "service", "(.*):.*")
```

다음 두 번째 예제는 첫 번째 예제와 같은 효과를 내며, 이름 있는 캡처 그룹의 사용을 보여 줍니다.

```
label_replace(up{job="api-server",service="a:c"}, "foo", "$name", "service", "(?P<name>.*):(?P<version>.*)")
```

## `max_of()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`max_of(a scalar, b scalar)`는 두 스칼라 값 `a`와 `b` 중 더 큰 값을 반환합니다. [`max` 집계 연산자](operators.md#min-and-max)와 마찬가지로 `a`와 `b`가 모두 `NaN`인 경우에만 `NaN`이 반환됩니다.

## `min_of()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`min_of(a scalar, b scalar)`는 두 스칼라 값 `a`와 `b` 중 더 작은 값을 반환합니다. [`min` 집계 연산자](operators.md#min-and-max)와 마찬가지로 `a`와 `b`가 모두 `NaN`인 경우에만 `NaN`이 반환됩니다.

## `ln()`

`ln(v instant-vector)`는 `v`에 있는 모든 부동소수점 샘플의 자연로그를 계산합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다. 특수한 경우는 다음과 같습니다.

* `ln(+Inf) = +Inf`
* `ln(0) = -Inf`
* `ln(x < 0) = NaN`
* `ln(NaN) = NaN`

## `log2()`

`log2(v instant-vector)`는 `v`에 있는 모든 부동소수점 샘플의 이진로그를 계산합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다. 특수한 경우는 `ln`과 동등합니다.

## `log10()`

`log10(v instant-vector)`는 `v`에 있는 모든 부동소수점 샘플의 상용로그를 계산합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다. 특수한 경우는 `ln`과 동등합니다.

## `minute()`

`minute(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프의 분(UTC 기준)을 반환합니다. 반환값은 0부터 59까지입니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `month()`

`month(v=vector(time()) instant-vector)`는 `v`의 부동소수점 샘플을 타임스탬프(1970년 1월 1일 UTC 이후의 초 수)로 해석하고 각 타임스탬프의 월(UTC 기준)을 반환합니다. 반환값은 1부터 12까지이며, 1은 1월을 뜻하고 나머지도 이어지는 달을 뜻합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `predict_linear()`

`predict_linear(v range-vector, t scalar)`는 범위 벡터 `v`를 기반으로 [단순 선형 회귀](https://en.wikipedia.org/wiki/Simple_linear_regression)를 사용해 지금부터 `t`초 뒤의 시계열 값을 예측합니다. 계산을 수행하려면 범위 벡터에 부동소수점 샘플이 두 개 이상 있어야 합니다. 범위 벡터에서 `+Inf` 또는 `-Inf`가 발견되면 예측값은 `NaN`이 됩니다.

`predict_linear`는 게이지에만 사용해야 하며 부동소수점 샘플에만 작동합니다. 범위 벡터에서 히스토그램 샘플만 들어 있는 요소는 완전히 무시됩니다. 부동소수점 샘플과 히스토그램 샘플이 섞여 있는 요소의 경우 부동소수점 샘플만 입력으로 사용되며, 이는 정보 수준 어노테이션으로 표시됩니다.

## `range()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`range()`는 현재 쿼리 범위 평가의 범위 기간을 초 단위로 반환하며 `end() - start()`와 동등합니다. 인스턴트 쿼리에서는 `0`을 반환합니다.

## `rate()`

`rate(v range-vector)`는 범위 벡터에 있는 시계열의 초당 평균 증가율을 계산합니다. 단조성이 깨지는 경우(예: 타깃 재시작으로 인한 카운터 재설정)는 자동으로 조정됩니다. 또한 계산은 시간 범위의 양끝으로 외삽되므로, 누락된 스크레이프나 스크레이프 주기가 범위의 기간과 완벽하게 맞지 않는 경우를 허용합니다.

다음 예제 표현식은 범위 벡터의 시계열별로 최근 5분 동안의 HTTP 요청의 초당 평균 비율을 반환합니다.

```
rate(http_requests_total{job="api-server"}[5m])
```

`rate`는 네이티브 히스토그램에 대해, 각 구성 요소(관측값의 합과 개수, 버킷)가 `v`의 첫 번째와 마지막 네이티브 히스토그램의 해당 구성 요소 사이의 증가율인 새 히스토그램을 계산하는 방식으로 작동합니다. 그러나 `v`에서 범위 안에 부동소수점 샘플과 네이티브 히스토그램 샘플이 섞여 있는 각 요소는 결과 벡터에서 빠지며 경고 수준 어노테이션으로 표시됩니다.

`rate`는 (부동소수점과 히스토그램 모두) 카운터에만 사용해야 합니다. 경보와 느리게 움직이는 카운터의 그래프에 가장 적합합니다.

`rate()`를 집계 연산자(예: `sum()`)나 시간에 따라 집계하는 함수(`_over_time`으로 끝나는 모든 함수)와 결합할 때는 항상 `rate()`를 먼저 적용한 다음 집계해야 한다는 점에 유의하세요. 그렇지 않으면 타깃이 재시작될 때 `rate()`가 카운터 재설정을 감지할 수 없습니다.

## `resets()`

각 입력 시계열에 대해 `resets(v range-vector)`는 제공된 시간 범위 안에서 발생한 카운터 재설정 횟수를 인스턴트 벡터로 반환합니다. 연속된 두 부동소수점 샘플 사이에서 값이 감소하면 카운터 재설정으로 해석합니다. 네이티브 히스토그램의 재설정은 더 복잡한 방식으로 감지됩니다. 0 버킷을 포함한 어떤 버킷이나 관측값 개수의 감소는 카운터 재설정이며, 이전에 채워져 있던 버킷의 소멸, 0 버킷 너비의 감소, 호환되는 해상도 감소가 아닌 스키마 변경도 카운터 재설정입니다.

`resets`는 (부동소수점과 히스토그램 모두) 카운터에만 사용해야 합니다.

부동소수점 샘플 뒤에 히스토그램 샘플이 오거나 그 반대인 경우는 재설정으로 셉니다. 카운터 히스토그램 샘플 뒤에 게이지 히스토그램 샘플이 오거나 그 반대인 경우도 재설정으로 셉니다(다만 위에서 설명한 것처럼 애초에 `resets`를 게이지에 사용해서는 안 된다는 점에 유의하세요).

## `round()`

`round(v instant-vector, to_nearest=1 scalar)`는 `v`에 있는 모든 요소의 샘플 값을 가장 가까운 정수로 반올림합니다. 정확히 중간이면 올림합니다. 선택적 `to_nearest` 인수를 사용하면 샘플 값을 반올림할 가장 가까운 배수를 지정할 수 있습니다. 이 배수는 소수일 수도 있습니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `scalar()`

부동소수점 샘플이 있는 요소가 하나만 들어 있는 입력 벡터가 주어지면, `scalar(v instant-vector)`는 그 부동소수점 샘플의 샘플 값을 스칼라로 반환합니다. 입력 벡터에 부동소수점 샘플이 있는 요소가 정확히 하나가 아니면 `scalar`는 `NaN`을 반환합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `sgn()`

`sgn(v instant-vector)`는 모든 부동소수점 샘플 값을 부호로 변환한 벡터를 반환합니다. 부호는 v가 양수이면 1, 음수이면 -1, 0과 같으면 0으로 정의됩니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `sort()`

`sort(v instant-vector)`는 벡터 요소를 부동소수점 샘플 값의 오름차순으로 정렬해 반환합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

범위 쿼리 결과는 항상 고정된 출력 순서를 가지므로, `sort`는 인스턴트 쿼리의 결과에만 영향을 준다는 점에 유의하세요.

## `sort_desc()`

`sort`와 같지만 내림차순으로 정렬합니다.

## `sort_by_label()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`sort_by_label(v instant-vector, label string, ...)`은 벡터 요소를 주어진 레이블 값의 오름차순으로 정렬해 반환합니다. 이 레이블 값이 같으면 요소는 전체 레이블 집합을 기준으로 정렬됩니다. `sort_by_label`은 부동소수점 샘플과 히스토그램 샘플에 같은 방식으로 작동합니다.

범위 쿼리 결과는 항상 고정된 출력 순서를 가지므로, `sort_by_label`은 인스턴트 쿼리의 결과에만 영향을 준다는 점에 유의하세요.

`sort_by_label`은 [자연 정렬 순서](https://en.wikipedia.org/wiki/Natural_sort_order)를 사용합니다.

## `sort_by_label_desc()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`sort_by_label`과 같지만 내림차순으로 정렬합니다.

## `sqrt()`

`sqrt(v instant-vector)`는 `v`에 있는 모든 부동소수점 샘플의 제곱근을 계산합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `start()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`start()`는 현재 쿼리 범위 평가의 시작 타임스탬프를 1970년 1월 1일 UTC 이후의 초 수로 반환합니다. 인스턴트 쿼리에서는 평가 타임스탬프와 같습니다.

## `start_timestamp()`

`start_timestamp(v instant-vector)`는 주어진 벡터의 각 샘플의 시작 타임스탬프를 1970년 1월 1일 UTC 이후의 초 수로 반환합니다. 부동소수점 샘플과 히스토그램 샘플에 같은 방식으로 작동합니다.

이 함수는 인스턴트 벡터에 직접 사용하고 `use-start-timestamps` 기능 플래그가 활성화된 경우에만 작동합니다. 그렇지 않고 표현식에 사용하거나 `use-start-timestamps`가 비활성화되어 있으면 빈 결과를 반환합니다.

## `step()`

**이 함수는 [기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`로 활성화해야 합니다.**

`step()`은 쿼리 해상도 단계를 초 수로 반환합니다. 인스턴트 쿼리에서는 `0`을 반환합니다.

## `time()`

`time()`은 1970년 1월 1일 UTC 이후의 초 수를 반환합니다. 이는 실제로 현재 시간이 아니라 표현식을 평가할 시간을 반환한다는 점에 유의하세요.

## `timestamp()`

`timestamp(v instant-vector)`는 주어진 벡터의 각 샘플의 타임스탬프를 1970년 1월 1일 UTC 이후의 초 수로 반환합니다. 부동소수점 샘플과 히스토그램 샘플에 같은 방식으로 작동합니다.

## `vector()`

`vector(s scalar)`는 스칼라 `s`를 부동소수점 샘플로 변환하고, 레이블이 없는 단일 요소 인스턴트 벡터로 반환합니다.

## `year()`

`year(v=vector(time()) instant-vector)`는 주어진 각 시간의 연도를 UTC 기준으로 반환합니다. 입력 벡터의 히스토그램 샘플은 조용히 무시됩니다.

## `<aggregation>_over_time()`

다음 함수를 사용하면 주어진 범위 벡터의 각 시계열을 시간에 따라 집계하고, 시계열별 집계 결과가 담긴 인스턴트 벡터를 반환할 수 있습니다.

* `avg_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 또는 히스토그램 샘플의 평균값(아래 자세한 내용 참고).
* `min_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플의 최솟값.
* `max_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플의 최댓값.
* `sum_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 또는 히스토그램 샘플의 합(아래 자세한 내용 참고).
* `count_over_time(range-vector)`: 지정된 구간에 있는 모든 샘플의 개수.
* `quantile_over_time(scalar, range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플의 φ-분위수(0 ≤ φ ≤ 1).
* `stddev_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플의 모표준편차.
* `stdvar_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플의 모분산.
* `last_over_time(range-vector)`: 지정된 구간에서 가장 최근 샘플.
* `first_over_time(range-vector)`: 지정된 구간에서 가장 오래된 샘플.
* `present_over_time(range-vector)`: 지정된 구간에 있는 모든 시계열에 대해 값 1.

[기능 플래그](../feature_flags.md#experimental-promql-functions) `--enable-feature=promql-experimental-functions`가 설정되어 있으면 다음 함수를 추가로 사용할 수 있습니다.

* `mad_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플의 중앙값 절대 편차.
* `ts_of_min_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플 중 최솟값을 가진 마지막 부동소수점 샘플의 타임스탬프.
* `ts_of_max_over_time(range-vector)`: 지정된 구간에 있는 모든 부동소수점 샘플 중 최댓값을 가진 마지막 부동소수점 샘플의 타임스탬프.
* `ts_of_last_over_time(range-vector)`: 지정된 구간에서 마지막 샘플의 타임스탬프.
* `ts_of_first_over_time(range-vector)`: 지정된 구간에서 가장 이른 샘플의 타임스탬프.

값들이 구간 전체에 균등한 간격으로 있지 않더라도, 지정된 구간의 모든 값은 집계에서 같은 가중치를 가진다는 점에 유의하세요.

이 함수들은 히스토그램에 대해 다음과 같은 방식으로 작동합니다.

- `count_over_time`, `first_over_time`, `last_over_time`, `present_over_time()`은 부동소수점 샘플과 히스토그램 샘플에 같은 방식으로 작동합니다.
- `avg_over_time()`과 `sum_over_time()`은 히스토그램 샘플에 대해 해당 집계 연산자에 대응하는 방식으로 작동합니다. 시계열의 범위 안에 부동소수점 샘플과 히스토그램 샘플이 섞여 있으면 해당 결과가 출력 벡터에서 완전히 제거됩니다. 이러한 제거는 경고 수준 어노테이션으로 표시됩니다.
- 그 밖의 모든 함수는 다음과 같은 방식으로 히스토그램 샘플을 무시합니다. 히스토그램 샘플만 들어 있는 입력 범위는 출력에서 조용히 제거됩니다. 히스토그램 샘플과 부동소수점 샘플이 섞여 있는 범위에서는 부동소수점 샘플만 처리되며, 히스토그램 샘플이 빠진 것은 정보 수준 어노테이션으로 표시됩니다.

`first_over_time(m[1m])`은 `m offset 1m`과 다릅니다. 전자는 1m 범위 *안에서* `m`의 첫 번째 샘플을 선택하는 반면, `m offset 1m`은 룩백 구간에서 1m 오프셋의 *바깥이자 그 이전에* 있는 가장 최근 샘플을 선택합니다. 이는 범위 쿼리에서 `first_over_time(m[step()])`와 함께 사용하여 선택된 샘플이 범위 단계 안에 있도록 보장할 때 특히 유용합니다.

## 삼각 함수

삼각 함수는 라디안으로 작동합니다. 입력 벡터의 히스토그램 샘플은 무시합니다.

* `acos(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 아크코사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Acos)).
* `acosh(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 역쌍곡코사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Acosh)).
* `asin(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 아크사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Asin)).
* `asinh(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 역쌍곡사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Asinh)).
* `atan(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 아크탄젠트를 계산합니다([특수한 경우](https://pkg.go.dev/math#Atan)).
* `atanh(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 역쌍곡탄젠트를 계산합니다([특수한 경우](https://pkg.go.dev/math#Atanh)).
* `cos(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 코사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Cos)).
* `cosh(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 쌍곡코사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Cosh)).
* `sin(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Sin)).
* `sinh(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 쌍곡사인을 계산합니다([특수한 경우](https://pkg.go.dev/math#Sinh)).
* `tan(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 탄젠트를 계산합니다([특수한 경우](https://pkg.go.dev/math#Tan)).
* `tanh(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플의 쌍곡탄젠트를 계산합니다([특수한 경우](https://pkg.go.dev/math#Tanh)).

다음은 도와 라디안을 변환하는 데 유용합니다.

* `deg(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플을 라디안에서 도로 변환합니다.
* `pi()`: 파이를 반환합니다.
* `rad(v instant-vector)`: `v`에 있는 모든 부동소수점 샘플을 도에서 라디안으로 변환합니다.
