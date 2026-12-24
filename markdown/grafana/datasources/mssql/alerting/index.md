<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 경보

Microsoft SQL Server와 함께 Grafana 경보를 사용하여 SQL Server 데이터를 기반으로 경보를 만들 수 있습니다. 이를 통해 메트릭을 모니터링하고, 이상을 감지하고, 특정 조건이 충족되면 알림을 받을 수 있습니다.

Grafana Alerting에 대한 일반 정보는 [Grafana Alerting](../../../alerting/index.md)을 참고하세요.

## 시작하기 전에

Microsoft SQL Server로 경보를 만들기 전에 다음이 준비되어 있는지 확인합니다.

- [설정된 Microsoft SQL Server 데이터 소스](../configure/index.md)
- 경보 규칙을 만들 수 있는 적절한 권한
- 모니터링할 메트릭에 대한 이해

## 지원되는 쿼리 유형

Microsoft SQL Server 경보는 시간에 따른 숫자 데이터를 반환하는 **시계열 쿼리**와 함께 작동합니다. 테이블 형식 쿼리는 경보 규칙 조건에서 지원되지 않습니다.

유효한 경보 쿼리를 만들려면 다음을 수행합니다.

- SQL `datetime`/`datetime2` 또는 Unix 에포크 타임스탬프를 반환하는 `time` 열을 포함합니다.
- 경보를 설정하려는 메트릭의 숫자 값을 반환합니다
- 결과를 시간 열로 정렬합니다

시계열 쿼리 작성에 대한 자세한 내용은 [Microsoft SQL Server 쿼리 편집기](../query-editor/index.md)를 참고하세요.

### 쿼리 형식 요구 사항

| 쿼리 형식 | 경보 지원 | 참고 |
| ------------ | ---------------- | ---------------------------------------- |
| Time series | 예 | 경보에 필요합니다 |
| Table | 아니요 | 경보에는 시계열 형식으로 변환합니다 |

## 경보 규칙 만들기

Microsoft SQL Server를 사용하는 경보 규칙을 만들려면 다음을 수행합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **Microsoft SQL Server** 데이터 소스를 선택합니다.
1. 쿼리 편집기를 사용하여 쿼리를 작성합니다.
    - **Format**을 **Time series**로 설정합니다.
    - `$__timeGroup()` 또는 `$__timeGroupAlias()` 매크로를 사용하여 시간 열을 포함합니다.
    - 모니터링할 값에 대한 숫자 열을 추가합니다.
    - `$__timeFilter()`를 사용하여 평가 시간 범위로 데이터를 필터링합니다.
1. 경보 조건을 설정합니다(예: 평균이 임계값을 초과하는 경우).
1. 평가 간격과 대기 기간을 설정합니다.
1. 알림과 레이블을 설정합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 경보 쿼리 예제

다음 예제는 Microsoft SQL Server의 일반적인 경보 시나리오를 보여 줍니다.

### 높은 오류 수에 대한 경보

시간에 따른 오류 수를 모니터링합니다.

```sql
SELECT
  $__timeGroupAlias(created_at, '1m'),
  COUNT(*) AS error_count
FROM error_logs
WHERE $__timeFilter(created_at)
  AND level = 'error'
GROUP BY $__timeGroup(created_at, '1m')
ORDER BY 1
```

**조건:** `error_count`가 100을 초과할 때.

### 평균 응답 시간에 대한 경보

API 응답 시간을 모니터링합니다.

```sql
SELECT
  $__timeGroupAlias(request_time, '5m'),
  AVG(response_time_ms) AS avg_response_time
FROM api_requests
WHERE $__timeFilter(request_time)
GROUP BY $__timeGroup(request_time, '5m')
ORDER BY 1
```

**조건:** `avg_response_time`이 500(밀리초)을 초과할 때.

### 낮은 주문량에 대한 경보

주문 활동의 감소를 감지합니다.

```sql
SELECT
  $__timeGroupAlias(order_date, '1h'),
  COUNT(*) AS order_count
FROM orders
WHERE $__timeFilter(order_date)
GROUP BY $__timeGroup(order_date, '1h')
ORDER BY 1
```

**조건:** `order_count`가 10 미만일 때.

### 높은 CPU 사용률에 대한 경보

서버 리소스 메트릭을 모니터링합니다.

```sql
SELECT
  $__timeGroupAlias(recorded_at, '5m'),
  AVG(cpu_percent) AS avg_cpu
FROM sys_metrics
WHERE $__timeFilter(recorded_at)
GROUP BY $__timeGroup(recorded_at, '5m')
ORDER BY 1
```

**조건:** `avg_cpu`가 85를 초과할 때.

## 제한 사항

Grafana 경보에서 Microsoft SQL Server를 사용할 때 다음 제한 사항에 유의하세요.

### 템플릿 변수가 지원되지 않음

경보 쿼리에는 템플릿 변수를 포함할 수 없습니다. Grafana는 대시보드 컨텍스트 없이 백엔드에서 경보 규칙을 평가하므로 `$hostname`이나 `$environment` 같은 변수는 해석되지 않습니다.

대시보드 쿼리가 템플릿 변수를 사용한다면 하드코딩된 값으로 경보용 쿼리를 별도로 만드세요.

### 테이블 형식이 지원되지 않음

**Table** 형식을 사용하는 쿼리는 경보에 사용할 수 없습니다. 쿼리 형식을 **Time series**로 설정하고 쿼리가 시간 열을 반환하는지 확인하세요.

### 쿼리 타임아웃

대규모 데이터셋을 다루는 복잡한 쿼리는 경보 평가 중에 타임아웃될 수 있습니다. 다음과 같은 방법으로 경보용 쿼리를 최적화하세요.

- 데이터를 제한하는 적절한 `WHERE` 절을 추가합니다
- 시간 열과 필터 열에 인덱스를 사용합니다
- 평가하는 시간 범위를 줄입니다

### Current User 인증이 지원되지 않음

데이터 소스가 Azure Entra ID **Current User** 인증을 사용하면 경보, 보고, 기록된 쿼리가 지원되지 않습니다. 이러한 기능에는 특정 사용자의 세션에 의존하지 않는 백엔드 수준 자격 증명이 필요합니다.

## 모범 사례

Microsoft SQL Server 경보를 만들 때 다음 모범 사례를 따르세요.

- **시계열 형식 사용하기:** 경보 쿼리에는 항상 쿼리 형식을 시계열로 설정합니다.
- **시간 필터 포함하기:** `$__timeFilter()` 매크로를 사용하여 데이터를 평가 기간으로 제한합니다.
- **MSSQL 매크로 사용하기:** 수동 시간 버킷 표현식보다 `$__timeGroupAlias()`와 `$__timeGroup()`을 우선 사용합니다.
- **쿼리 최적화하기:** `WHERE` 절과 `GROUP BY`에 사용되는 열에 인덱스를 추가합니다.
- **먼저 쿼리 테스트하기:** 경보를 만들기 전에 Explore에서 쿼리가 예상한 결과를 반환하는지 확인합니다.
- **현실적인 임계값 설정하기:** 과거 데이터 패턴을 기반으로 경보 임계값을 정합니다.
- **의미 있는 이름 사용하기:** 경보 규칙에 무엇을 모니터링하는지 나타내는 설명적인 이름을 지정합니다.
