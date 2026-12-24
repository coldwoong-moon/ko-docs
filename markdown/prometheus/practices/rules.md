<!-- 원문: https://prometheus.io/docs/practices/rules/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기록 규칙

[기록 규칙](../prometheus/configuration/recording_rules.md)에 일관된 이름 짓기 체계를 사용하면 규칙의 의미를 한눈에 더 쉽게 해석할 수 있습니다. 또한 잘못되었거나 의미 없는 계산이 눈에 띄게 하여 실수를 막아 줍니다.

이 페이지는 기록 규칙의 올바른 이름 짓기 규칙과 집계를 문서화합니다.

## 이름 짓기

* 기록 규칙은 일반적으로 `level:metric:operations` 형식이어야 합니다.
* `level`은 규칙 출력의 집계 수준과 레이블을 나타냅니다.
* `metric`은 메트릭 이름이며, `rate()`나 `irate()`를 사용할 때 카운터에서 `_total`을 떼어 내는 것 외에는 바꾸지 않아야 합니다.
* `operations`는 메트릭에 적용된 연산의 목록이며 최신 연산이 먼저 옵니다.

메트릭 이름을 바꾸지 않으면 메트릭이 무엇인지 쉽게 알 수 있고 코드베이스에서 쉽게 찾을 수 있습니다.

연산을 깔끔하게 유지하기 위해 `sum()`인 경우 다른 연산이 있으면 `_sum`을 생략합니다. 결합 법칙이 성립하는 연산은 합칠 수 있습니다(예: `min_min`은 `min`과 같음).

사용할 만한 분명한 연산이 없으면 `sum`을 사용합니다. 나눗셈으로 비율을 구할 때는 `_per_`를 사용해 메트릭을 구분하고 연산을 `ratio`라고 부릅니다.

## 집계

* 비율을 집계할 때는 분자와 분모를 따로 집계한 다음 나눕니다.
* 비율의 평균이나 평균의 평균은 통계적으로 유효하지 않으므로 구하지 마세요.

* 평균 관측 크기를 계산하기 위해 서머리의 `_count`와 `_sum`을 집계하고 나눌 때, 이를 비율로 취급하면 다루기 번거롭습니다. 대신 `_count`나 `_sum` 접미사 없이 메트릭 이름을 유지하고 연산의 `rate`를 `mean`으로 바꿉니다. 이는 그 기간의 평균 관측 크기를 나타냅니다.

* 집계로 제거하는 레이블을 담은 `without` 절을 항상 지정합니다. 이렇게 하면 `job` 같은 다른 모든 레이블이 보존되어 충돌을 피하고 더 유용한 메트릭과 경보를 얻을 수 있습니다.

## 예제

*두 벡터 사이의 연산자를 별도의 줄에 내어쓰기한 들여쓰기 스타일에 유의하세요. YAML에서 이 스타일을 가능하게 하기 위해 [들여쓰기 표시자가 있는 블록 인용](https://yaml.org/spec/1.2/spec.html#style/block/scalar)(예: `|2`)을 사용합니다.*

`path` 레이블이 있는 초당 요청 수 집계:

```
- record: instance_path:requests:rate5m
  expr: rate(requests_total{job="myjob"}[5m])

- record: path:requests:rate5m
  expr: sum without (instance)(instance_path:requests:rate5m{job="myjob"})
```

요청 실패 비율을 계산하고 작업 수준의 실패 비율로 집계:

```
- record: instance_path:request_failures:rate5m
  expr: rate(request_failures_total{job="myjob"}[5m])

- record: instance_path:request_failures_per_requests:ratio_rate5m
  expr: |2
      instance_path:request_failures:rate5m{job="myjob"}
    /
      instance_path:requests:rate5m{job="myjob"}

# Aggregate up numerator and denominator, then divide to get path-level ratio.
- record: path:request_failures_per_requests:ratio_rate5m
  expr: |2
      sum without (instance)(instance_path:request_failures:rate5m{job="myjob"})
    /
      sum without (instance)(instance_path:requests:rate5m{job="myjob"})

# No labels left from instrumentation or distinguishing instances,
# so we use 'job' as the level.
- record: job:request_failures_per_requests:ratio_rate5m
  expr: |2
      sum without (instance, path)(instance_path:request_failures:rate5m{job="myjob"})
    /
      sum without (instance, path)(instance_path:requests:rate5m{job="myjob"})
```

서머리에서 일정 기간의 평균 지연 시간 계산:

```
- record: instance_path:request_latency_seconds_count:rate5m
  expr: rate(request_latency_seconds_count{job="myjob"}[5m])

- record: instance_path:request_latency_seconds_sum:rate5m
  expr: rate(request_latency_seconds_sum{job="myjob"}[5m])

- record: instance_path:request_latency_seconds:mean5m
  expr: |2
      instance_path:request_latency_seconds_sum:rate5m{job="myjob"}
    /
      instance_path:request_latency_seconds_count:rate5m{job="myjob"}

# Aggregate up numerator and denominator, then divide.
- record: path:request_latency_seconds:mean5m
  expr: |2
      sum without (instance)(instance_path:request_latency_seconds_sum:rate5m{job="myjob"})
    /
      sum without (instance)(instance_path:request_latency_seconds_count:rate5m{job="myjob"})
```

인스턴스와 경로 전체의 평균 쿼리 비율은 `avg()` 함수를 사용해 계산합니다.

```
- record: job:request_latency_seconds_count:avg_rate5m
  expr: avg without (instance, path)(instance_path:request_latency_seconds_count:rate5m{job="myjob"})
```

집계할 때 `without` 절의 레이블이 입력 메트릭 이름과 비교해 출력 메트릭 이름의 수준에서 제거된다는 점에 주목하세요. 집계가 없으면 수준은 항상 일치합니다. 그렇지 않다면 규칙에 실수가 있을 가능성이 높습니다.
