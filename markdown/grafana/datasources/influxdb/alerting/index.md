<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 경보

InfluxDB와 함께 Grafana Alerting을 사용하여 시계열 데이터를 기반으로 경보를 만들 수 있습니다. 이를 통해 메트릭을 모니터링하고, 이상을 감지하고, 특정 조건이 충족되면 알림을 받을 수 있습니다.

Grafana Alerting에 대한 일반 정보는 [Grafana Alerting](../../../alerting/index.md)을 참고하세요.

## 시작하기 전에

InfluxDB로 경보를 만들기 전에 다음이 있는지 확인합니다.

- Grafana에 설정된 InfluxDB 데이터 소스
- 경보 규칙을 만들 수 있는 적절한 권한
- 모니터링하려는 메트릭에 대한 이해

## 지원되는 쿼리 유형

InfluxDB 경보는 InfluxQL, SQL, Flux의 세 가지 쿼리 언어를 모두 지원합니다. Grafana가 시간에 따른 값을 평가하고 임계값을 넘을 때 경보를 트리거하려면 쿼리가 시계열 데이터를 반환해야 합니다.

### 쿼리 언어 호환성

| 쿼리 언어 | 경보 지원 | 참고 |
| -------------- | ---------------- | --------------------------------------------------------------- |
| InfluxQL | 예 | GROUP BY time과 함께 집계 함수를 사용합니다. |
| Flux | 예 | 시간 기반 집계에는 `aggregateWindow()`를 사용합니다. |
| SQL | 예 | 시간 필터링에는 `$__timeFilter`와 `$__dateBin` 매크로를 사용합니다. |

## 경보 규칙 만들기

InfluxDB를 사용하여 경보 규칙을 만들려면 다음을 수행합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **InfluxDB** 데이터 소스를 선택합니다.
1. 쿼리 편집기를 사용하여 쿼리를 작성합니다.
1. 경보 조건을 설정합니다(예: 평균이 임계값을 초과하는 경우).
1. 평가 간격과 대기 기간을 설정합니다.
1. 알림과 레이블을 설정합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 경보 쿼리 예제

다음 예제는 InfluxDB의 일반적인 경보 시나리오를 보여 줍니다.

### InfluxQL: 높은 CPU 사용량에 대한 경보

CPU 사용량을 모니터링하고 임계값을 초과하면 경보를 보냅니다.

1. **Query:** `mean("usage_system")`을 집계로 사용하여 `cpu` 측정값을 선택합니다.
1. **GROUP BY:** `time($__interval)`
1. **Condition:** 평균이 90을 초과할 때.

원시 쿼리 모드에서는 다음과 같습니다.

```sql
SELECT mean("usage_system") FROM "cpu" WHERE $timeFilter GROUP BY time($__interval) fill(null)
```

### Flux: 메모리 압박에 대한 경보

Flux 쿼리로 메모리 사용량을 모니터링합니다.

```flux
from(bucket: "telegraf")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r["_measurement"] == "mem")
  |> filter(fn: (r) => r["_field"] == "used_percent")
  |> aggregateWindow(every: v.windowPeriod, fn: mean)
  |> yield(name: "mean")
```

평균값이 85를 초과하면 경보를 보내도록 조건을 설정합니다.

### SQL: 디스크 사용량에 대한 경보

SQL 쿼리로 디스크 사용량을 모니터링합니다.

```sql
SELECT $__dateBin(time), mean(used_percent)
FROM disk
WHERE $__timeFilter(time)
GROUP BY $__dateBin(time)
```

평균값이 80을 초과하면 경보를 보내도록 조건을 설정합니다.

## 제한 사항

Grafana Alerting과 함께 InfluxDB를 사용할 때는 다음 제한 사항에 유의하세요.

### 템플릿 변수가 지원되지 않음

경보 쿼리에는 템플릿 변수를 포함할 수 없습니다. Grafana는 대시보드 컨텍스트 없이 백엔드에서 경보 규칙을 평가하므로 `$hostname`이나 `$region` 같은 변수가 해석되지 않습니다.

대시보드 쿼리에서 템플릿 변수를 사용하는 경우 하드코딩된 값을 사용하는 경보용 쿼리를 별도로 만드세요.

### 쿼리 복잡성

중첩된 함수가 많거나 결과 집합이 큰 복잡한 쿼리는 타임아웃되거나 평가에 실패할 수 있습니다. 다음과 같이 경보용 쿼리를 단순화하세요.

- 시간 범위 줄이기
- 적절한 집계 간격 사용하기
- 스캔하는 데이터를 제한하는 필터 추가하기

## 일시적 오류와 타임아웃 처리하기

InfluxDB의 짧은 지연 시간 급증이나 네트워크 중단으로 인해 경보 규칙 평가가 실패할 수 있습니다. 기본적으로 평가가 실패하면 규칙이 오류 상태로 전환되며, 데이터가 정상인데도 불필요한 알림이 한꺼번에 대량으로 발생할 수 있습니다.

경보 규칙이 일시적 오류를 견디도록 하려면 다음을 수행합니다.

1. 경보 규칙 설정에서 **Configure no data and error handling**을 펼치고 **Alert state if execution error or timeout**을 **Keep Last State**로 설정합니다. 그러면 규칙은 짧은 평가 실패 동안 오류 경보를 발생시키는 대신 이전 상태를 유지합니다.
1. 여러 번의 평가에 걸쳐 일정 기간 동안 경보 조건이 계속 충족되어야 경보가 발생하도록 **Pending period**를 설정합니다.
1. 쿼리 시간이 부족하여 평가가 실패하는 경우 데이터 소스 타임아웃을 늘립니다. 자세한 내용은 [고급 HTTP 설정](../configure/index.md#advanced-http-settings)을 참고하세요.
1. 경보 쿼리가 타임아웃 안에 여유 있게 완료되도록 단순화하거나 범위를 좁힙니다. 지침은 [쿼리 복잡성](#query-complexity)을 참고하세요.

오류 상태 처리에 대한 자세한 내용은 [데이터 없음 및 오류 처리](../../../alerting/alerting-rules/create-grafana-managed-rule.md#configure-no-data-and-error-handling)를 참고하세요.

## 모범 사례

InfluxDB 경보를 만들 때는 다음 모범 사례를 따르세요.

- **구체적인 필터 사용:** WHERE 절이나 Flux 필터를 추가하여 관련 데이터에 집중하고 쿼리 성능을 개선합니다.
- **적절한 간격 선택:** GROUP BY 시간 간격을 평가 빈도에 맞춥니다.
- **먼저 쿼리 테스트하기:** 경보를 만들기 전에 Explore에서 쿼리가 예상한 결과를 반환하는지 확인합니다.
- **현실적인 임계값 설정하기:** 과거 데이터 패턴을 기반으로 경보 임계값을 정합니다.
- **의미 있는 이름 사용하기:** 경보 규칙에 무엇을 모니터링하는지 나타내는 설명적인 이름을 지정합니다.

경보 규칙을 만들거나 평가할 때 오류가 발생하면 [InfluxDB 데이터 소스 문제 해결하기](../troubleshooting/index.md#alerting-errors)를 참고하세요.
