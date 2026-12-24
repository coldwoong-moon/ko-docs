<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/postgres/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# PostgreSQL 경보

PostgreSQL 데이터 소스는 [Grafana 경보](../../../alerting/index.md)를 지원합니다. PostgreSQL 데이터베이스에 대한 시계열 쿼리를 평가하고 조건이 충족되면 알림을 보내는 경보 규칙을 만들 수 있습니다.

## 시작하기 전에

- [PostgreSQL 데이터 소스가 설정되어 있는지](../configure/index.md) 확인합니다.
- [경보 규칙](../../../alerting/fundamentals/alert-rules/index.md)과 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 숙지합니다.

## 지원되는 쿼리 형식

경보 규칙 조건에는 **시계열** 쿼리만 사용할 수 있습니다.

- 쿼리는 `time`이라는 열(네이티브 SQL 날짜/시간 또는 UNIX 에포크)과 하나 이상의 숫자 값 열을 반환해야 합니다.
- **Table** 형식의 쿼리는 경보 규칙 조건에서 지원되지 않습니다.

시계열 쿼리 작성에 대한 자세한 내용은 PostgreSQL 쿼리 편집기의 [시계열 쿼리](../query-editor/index.md#time-series-queries)를 참고하세요.

## 제한 사항

Grafana 경보에서 PostgreSQL을 사용할 때 다음 제한 사항을 염두에 두세요.

- **시계열 형식만 지원:** 경보 규칙에는 쿼리 **Format**이 **Time series**로 설정되어 있어야 합니다. 테이블 형식 쿼리는 경보 조건으로 사용할 수 없습니다.
- **경보에서 채우기 모드 미지원:** `$__timeGroup`의 채우기 매개변수(예: `$__timeGroup(col, '5m', 0)`)는 경보 평가 중에 적용되지 않습니다. 누락된 데이터 포인트는 간격으로 남습니다.
- **조건당 단일 쿼리:** 각 경보 조건은 단일 쿼리를 평가합니다. 여러 쿼리의 결과를 결합해야 하면 경보 규칙에서 [수학 표현식](../../../alerting/alerting-rules/create-grafana-managed-rule.md#add-expressions)을 사용합니다.
- **템플릿 변수 미지원:** 경보는 대시보드 컨텍스트와 독립적으로 평가되므로 경보 쿼리는 대시보드 템플릿 변수를 지원하지 않습니다. 대신 값을 하드코딩하거나 [경보 규칙 레이블](../../../alerting/fundamentals/alert-rules/annotation-label.md)을 사용합니다.

## 경보 규칙 만들기

PostgreSQL을 사용하는 경보 규칙을 만들려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Alerting**으로 이동하여 **Alert rules**를 선택합니다.
1. **New alert rule**을 클릭합니다.
1. 쿼리 섹션에서 **PostgreSQL** 데이터 소스를 선택합니다.
1. 쿼리 **Format**을 **Time series**로 설정합니다.
1. `time` 열과 하나 이상의 숫자 값을 반환하는 SQL 쿼리를 작성합니다.
1. 조건, 평가 그룹, 알림 설정을 구성합니다.
1. 규칙을 저장합니다.

단계별 안내는 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 경보 쿼리 예제

다음 예제는 일반적인 PostgreSQL 경보 패턴을 보여 줍니다.

### 임계값 경보

다음 쿼리는 임계값 경보에 적합한 시계열을 반환합니다(예: 평균값이 한도를 초과하면 경보).

```sql
SELECT
  $__timeGroupAlias("time_date_time", '5m'),
  avg("value_double") AS value
FROM test_data
WHERE $__timeFilter("time_date_time")
GROUP BY time
ORDER BY time
```

경보 규칙에서 **Is above**나 **Is below** 같은 조건 유형을 사용하여 시리즈를 평가합니다.

### 다차원 경보

레이블 열의 값마다 별도의 경보 인스턴스를 만들려면 쿼리에 문자열 열을 포함합니다. Grafana는 고유한 레이블 값마다 경보 인스턴스를 하나씩 만들므로 각 호스트, 서비스, 리전을 독립적으로 모니터링할 수 있습니다.

```sql
SELECT
  $__timeGroupAlias("time_date_time", '5m'),
  avg("value_double") AS value,
  hostname
FROM test_data
WHERE $__timeFilter("time_date_time")
GROUP BY time, hostname
ORDER BY time
```

이 쿼리는 `hostname`마다 별도의 시계열을 생성합니다. 경보 규칙은 각 시리즈에 대해 조건을 독립적으로 평가하므로 호스트마다 개별 알림을 받습니다.

### 행 수에 대한 경보

특정 시간 구간의 행 수가 임계값을 초과할 때(예: 오류 수) 경보를 발생시키려면 다음과 같이 합니다.

```sql
SELECT
  $__timeGroupAlias("created_at", '5m'),
  count(*) AS error_count
FROM error_logs
WHERE $__timeFilter("created_at")
  AND severity = 'ERROR'
GROUP BY time
ORDER BY time
```

## 어노테이션과 레이블 템플릿 지정하기

[템플릿 어노테이션과 레이블](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/)을 사용하여 경보 알림과 레이블에 쿼리 결과나 메타데이터를 포함할 수 있습니다.

## 모범 사례

경보에 PostgreSQL을 사용할 때 다음 모범 사례를 따르세요.

- **쿼리를 빠르게 유지하기:** 경보 규칙은 일정에 따라 평가됩니다(예: 1분마다). 비용이 큰 조인, 서브쿼리, 인덱스 없는 큰 테이블 스캔을 피하세요. 시간 열과 `WHERE` 절에 사용되는 모든 열에 인덱스를 추가합니다.
- **`$__timeFilter` 사용하기:** 데이터를 평가 구간으로 제한하려면 항상 `$__timeFilter`나 `$__unixEpochFilter` 매크로를 포함합니다. 이 매크로가 없으면 평가할 때마다 쿼리가 전체 테이블을 스캔합니다.
- **`NULL` 값 처리하기:** 데이터에 `NULL` 값이 포함되어 있으면 Grafana는 이를 "데이터 없음"으로 취급합니다. 경보 규칙의 **No data** 동작을 기대에 맞게 설정합니다(예: **Alerting**, **No data**, **OK**).
- **먼저 Explore에서 테스트하기:** 경보 규칙에 사용하기 전에 [Explore](../../../visualizations/explore/index.md)에서 쿼리가 예상한 시계열을 반환하는지 확인합니다. **Format**이 **Time series**로 설정되어 있고 결과가 시간순으로 정렬되어 있는지 확인합니다.
- **현실적인 평가 간격 설정하기:** 쿼리가 완료될 충분한 시간을 주는 평가 간격을 선택합니다. 쿼리에 10초가 걸린다면 10초마다 평가하지 말고 여유를 두세요.
