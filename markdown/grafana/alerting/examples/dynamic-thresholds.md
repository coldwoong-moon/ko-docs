<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/examples/dynamic-thresholds/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 차원별 동적 임계값 예제

Grafana 경보에서 각 경보 규칙은 하나의 조건 표현식만 지원합니다.

많은 경우 이것으로 충분합니다. 대부분의 경보는 `latency > 3s`나 `error_rate > 5%` 같은 고정된 숫자 임계값을 사용하여 상태를 결정합니다.

경보 구성이 커지면 대상마다 서로 다른 임계값이 필요할 수 있습니다.

경보 규칙을 복제하는 대신 같은 조건을 유지하면서 **각 대상에 서로 다른 임계값**을 할당할 수 있습니다. 이렇게 하면 경보 유지 관리가 단순해집니다.

이 예제에서는 [다차원 경보](multi-dimensional-alerts.md)와 [Math 표현식](../fundamentals/alert-rules/queries-conditions.md#math)을 사용하여 이를 수행하는 방법을 보여 줍니다.

## 예제 개요

여러 API 서비스의 지연 시간을 모니터링하고 있다고 가정합니다. 처음에는 95번째 백분위수 지연 시간(`p95_api_latency`)이 3초를 초과하면 경보를 받으려 하므로 경보 규칙은 하나의 정적 임계값을 사용합니다.

```
p95_api_latency > 3
```

하지만 팀은 일부 서비스에 더 엄격한 임계값이 필요하다는 것을 곧 알게 됩니다. 예를 들어 결제 API의 지연 시간은 1.5초 미만으로 유지되어야 하지만 백그라운드 작업은 최대 5초까지 허용할 수 있습니다. 팀은 서비스별로 서로 다른 임계값을 설정합니다.

- `p95_api_latency{service="checkout-api"}`: `1.5s` 미만으로 유지되어야 합니다.
- `p95_api_latency{service="auth-api"}`: 역시 엄격하게 `1.5s`입니다.
- `p95_api_latency{service="catalog-api"}`: 덜 중요하며 `3s`입니다.
- `p95_api_latency{service="async-tasks"}`: 백그라운드 작업은 최대 `5s`까지 허용할 수 있습니다.

서비스마다 경보 규칙을 하나씩 만드는 것은 유지 관리가 더 어려우므로 피하려고 합니다.

Grafana 경보에서는 이 시나리오처럼 여러 비슷한 구성 요소를 모니터링하는 경보 규칙 하나를 정의할 수 있습니다. 이를 [다차원 경보](multi-dimensional-alerts.md)라고 합니다. 하나의 경보 규칙에 많은 경보 인스턴스가 있으며 **고유한 레이블 집합마다 하나씩** 있습니다.

하지만 문제가 있습니다. Grafana는 **규칙당 하나의 경보 조건**만 지원합니다.

```
One alert rule
├─ One condition ( e.g., $A > 3)
│  └─ Applies to all returned series in $A
│     ├─ {service="checkout-api"}
│     ├─ {service="auth-api"}
│     ├─ {service="catalog-api"}
│     └─ {service="async-tasks"}
```

서비스별 임계값을 평가하려면 반환된 시계열마다 별개의 임계값이 필요합니다.

## Math 표현식을 사용한 동적 임계값

[Math 표현식](../fundamentals/alert-rules/queries-conditions.md#math)으로 두 쿼리에 대해 연산하여 동적 경보 조건을 만들 수 있습니다.

- `$A`는 쿼리 결과입니다(예: `p95_api_latency`).
- `$B`는 서비스별 임계값입니다(CSV 데이터나 다른 쿼리에서).
- `$A > $B`는 경보 조건을 정의하는 *Math* 표현식입니다.

Grafana는 표현식을 적용하기 전에 공유 레이블을 기준으로 `$A`와 `$B`의 시계열을 조인하여 *Math* 표현식을 **시계열별로** 평가합니다.

다음은 산술 연산의 예입니다.

- `$A`는 `{host="web01"} 30`과 `{host="web02"} 20` 시리즈를 반환합니다.
- `$B`는 `{host="web01"} 10`과 `{host="web02"} 0` 시리즈를 반환합니다.
- `$A + $B`는 `{host="web01"} 40`과 `{host="web02"} 20`을 반환합니다.

실제로는 임계값 입력을 경보 쿼리가 반환하는 레이블 집합과 맞춰야 합니다.

다음 표는 앞의 예제에서 서비스별 임계값이 평가되는 방식을 보여 줍니다.

| $A: p95 지연 시간 쿼리 | $B: 임계값 | $C: $A\>$B | 상태 |
| :--------------------------- | :----------------------------- | :--------------------------- | :--------- |
| `{service="checkout-api"} 3` | `{service="checkout-api"} 1.5` | `{service="checkout-api"} 1` | **Firing** |
| `{service="auth-api"} 1` | `{service="auth-api"} 1.5` | `{service="auth-api"} 0` | **Normal** |
| `{service="catalog-api"} 2` | `{service="catalog-api"} 3` | `{service="catalog-api"} 0` | **Normal** |
| `{service="sync-work"} 3` | `{service="sync-work"} 5` | `{service="sync-work"} 0` | **Normal** |

이 예제에서는 다음과 같습니다.

- `$A`는 `p95_api_latency` 쿼리에서 나옵니다.
- `$B`는 `$A`의 각 시계열에 대한 임계값으로 수동 정의됩니다.
- 경보 조건은 일치하는 레이블로 시계열을 조인하는 *Math* 관계 연산자(예: `>`, `<`, `>=`, `<=`, `==`, `!=`)를 사용하여 `$A>$B`를 비교합니다.
- Grafana는 경보 조건을 평가하고 조건이 참인 곳에 발생 중 상태를 설정합니다.

*Math* 표현식은 `$A`의 각 시계열이 `$B`의 정확히 한 시계열과 일치할 수 있는 한 동작합니다. `$A`와 `$B`의 시계열이 일대일로 일치하도록 맞아야 합니다.

!!! caution

    한 쿼리의 시계열이 다른 쿼리의 어떤 시계열과도 일치하지 않으면 결과에서 제외되고 경고 메시지가 표시됩니다.

    _1 items **dropped from union(s)**: ["$A > $B": ($B: {service=payment-api})]_

**두 시계열의 레이블이 동일할 필요는 없습니다**. 한쪽 레이블이 다른 쪽의 부분 집합이면 조인할 수 있습니다. 예를 들면 다음과 같습니다.

- `$A`는 시계열 `{host="web01", job="event"}` 30과 `{host="web02", job="event"}` 20을 반환합니다.
- `$B`는 시계열 `{host="web01"}` 10과 `{host="web02"}` 0을 반환합니다.
- `$A` + `$B`는 `{host="web01", job="event"}` 40과 `{host="web02", job="event"}` 20을 반환합니다.

### TestData로 사용해 보기

[TestData 데이터 소스](../../datasources/testdata/index.md)를 사용하여 이 예제를 재현할 수 있습니다.

1. **Connections** 메뉴를 통해 **TestData** 데이터 소스를 추가합니다.
1. 경보 규칙을 만듭니다.

    **Alerting** → **Alert rules**로 이동하여 **New alert rule**을 클릭합니다.

1. 각 서비스의 지연 시간을 반환하는 쿼리(`$A`)를 시뮬레이션합니다.

    데이터 소스로 **TestData**를 선택하고 시나리오를 설정합니다.

    - Scenario: Random Walk
    - Alias: latency
    - Labels: service=api-$seriesIndex
    - Series count: 4
    - Start value: 1
    - Min: 1, Max: 4

        이 설정은 `$seriesIndex`를 사용하여 `api-0`, `api-1` 등 고유한 서비스 레이블을 할당합니다.

    [그림: TestData 데이터 소스가 서로 다른 API 서비스의 지연 시간을 시뮬레이션하기 위해 4개의 시계열을 반환함.](https://grafana.com/media/docs/alerting/example-dynamic-thresholds-latency-series-v2.png)

1. 정적 데이터로 서비스별 임계값을 정의합니다.

    새 쿼리(`$B`)를 추가하고 데이터 소스로 **TestData**를 선택합니다.

    **Scenario**에서 **CSV Content**를 선택하고 다음 CSV를 붙여 넣습니다.

    ```
     service,value
     api-0,1.5
     api-1,1.5
     api-2,3
     api-3,5
    ```

    `service` 열은 `$A`의 레이블과 일치해야 합니다.

    `value` 열은 경보 비교에 사용되는 숫자 값입니다.

    CSV 형식 요구 사항에 대한 자세한 내용은 [테이블 데이터 예제](table-data.md)를 참고하세요.

1. 새 **Reduce** 표현식(`$C`)을 추가합니다.
    - Type: Reduce
    - Input: A
    - Function: Mean
    - Name: C

    이는 `api-0`, `api-1` 등 각 서비스의 평균 지연 시간을 계산합니다.

1. 새 **Math** 표현식을 추가합니다.
    - Type: Math
    - Expression: `$C > $B`
    - 이 표현식을 **경보 조건**으로 설정합니다.

    어떤 서비스든 평균 지연 시간(`$C`)이 `$B`의 임계값을 초과하면 발생합니다.

1. 경보를 **Preview**합니다.

    [그림: Math 표현식을 사용하여 서로 다른 임계값으로 여러 시계열을 평가하는 경보 미리보기](https://grafana.com/media/docs/alerting/example-dynamic-thresholds-preview-v3.png)

    !!! tip

        이 **[경보 예제를 Grafana Play에서](https://play.grafana.org/alerting/grafana/dynamic-thresholds/view?tech=docs&pg=alerting-examples&plcmt=callout-tip&cta=alert-dynamic-thresholds)** 살펴볼 수 있습니다.

        예제를 열어 경보 평가 결과, 생성된 경보 인스턴스, 경보 규칙 세부 정보를 확인하세요.

## SQL 표현식을 사용한 동적 임계값

Math 표현식 대신 [SQL 표현식](../../visualizations/panels-visualizations/query-transform-data/sql-expressions/index.md)으로 동적 임계값을 정의할 수 있습니다.

SQL 표현식을 사용하면 임계값을 위한 두 번째 쿼리가 필요하지 않습니다. SQL 표현식은 각 시계열을 자체 임계값과 비교하고 경보 조건 결과를 반환할 수 있습니다.

다음 표는 평가를 보여 줍니다.

| $A: p95 지연 시간 쿼리 | $B: 임계값 | $B: SQL 결과 | 상태 |
| :--------------------------- | :------------ | :--------------------------- | :--------- |
| `{service="checkout-api"} 3` | `1.5` | `{service="checkout-api"} 1` | **Firing** |
| `{service="auth-api"} 1` | `1.5` | `{service="auth-api"} 0` | **Normal** |
| `{service="catalog-api"} 2` | `3` | `{service="catalog-api"} 0` | **Normal** |
| `{service="sync-work"} 3` | `5` | `{service="sync-work"} 0` | **Normal** |

`CASE` 문을 사용하여 쿼리 안에서 임계값을 정의할 수 있습니다.

```sql
SELECT
  A.service AS service,
  CASE
    WHEN A.__value__ > CASE A.service
                     WHEN 'checkout-api' THEN 1.5
                     WHEN 'auth-api' THEN 1.5
                     WHEN 'catalog-api' THEN 3
                     WHEN 'sync-work' THEN 5
                     ELSE 2.0 -- default threshold
                   END
    THEN 1 ELSE 0
  END AS alert_result
FROM A
```

이 예제에서는 다음과 같습니다.

- `A`는 p95 지연 시간 쿼리가 반환한 데이터입니다.
- 안쪽 `CASE`는 각 `service`에 임계값을 할당합니다. Math 표현식과 달리 `ELSE` 절을 사용하면 나열되지 않은 서비스가 결과에서 제외되는 대신 기본 임계값 `2.0`을 사용합니다.

- 바깥쪽 `CASE`는 지연 시간 `A.__value__`를 임계값과 비교하여 지연 시간이 임계값을 초과하면 `1`을, 그렇지 않으면 `0`을 반환합니다.

- `service` 열은 각 경보 인스턴스의 레이블이 되고 `alert_result` 열은 **경보 조건**으로 사용되는 숫자 출력입니다.

    > SQL 표현식의 출력은 [테이블 데이터 형식](table-data.md)을 따라야 합니다. 즉, Grafana가 경보 조건을 평가하는 데 사용하는 숫자 열이 하나만 있어야 합니다. 숫자가 아닌 열은 여러 개 반환할 수 있으며 각 열은 경보 인스턴스의 레이블이 됩니다.

    SQL 표현식이 **경보 조건**이므로 `alert_result`가 `1`이면 발생 중 상태를 설정합니다.

### TestData로 사용해 보기

[TestData 데이터 소스](../../datasources/testdata/index.md)를 사용하여 이 예제를 재현할 수 있습니다.

1. **Connections** 메뉴를 통해 **TestData** 데이터 소스를 추가합니다.
1. 경보 규칙을 만듭니다.

    **Alerting** → **Alert rules**로 이동하여 **New alert rule**을 클릭합니다.

1. 각 서비스의 지연 시간을 반환하는 쿼리(`$A`)를 시뮬레이션합니다.

    데이터 소스로 **TestData**를 선택하고 시나리오를 설정합니다. **Scenario**에서 **CSV Content**를 선택하고 다음 CSV를 붙여 넣습니다.

    ```
     service, __value__
     checkout-api, 5
     auth-api,  1
     catalog-api, 3
     sync-work, 8
     public-api, 3
    ```

1. SQL 표현식(`$B`)을 추가하여 동적 임계값을 정의합니다.

    **Add expression**을 클릭하고 **SQL**을 선택한 다음 다음 쿼리를 붙여 넣습니다.

    ```sql
     SELECT
       A.service AS service,
       CASE
         WHEN A.__value__ > CASE A.service
                         WHEN 'checkout-api' THEN 1.5
                         WHEN 'auth-api' THEN 1.5
                         WHEN 'catalog-api' THEN 3
                         WHEN 'sync-work' THEN 5
                         ELSE 2.0 -- default threshold
                       END
         THEN 1 ELSE 0
       END AS alert_result
     FROM A
    ```

1. SQL 표현식(`$B`)을 **경보 조건**으로 설정합니다.

1. 경보를 **Preview**합니다.

    [그림: SQL 표현식을 사용하여 서로 다른 임계값으로 여러 시계열을 평가하는 경보 미리보기](https://grafana.com/media/docs/alerting/example-dynamic-thresholds-with-sql-expression-preview.png)

    !!! tip

        이 **[경보 예제를 Grafana Play에서](https://play.grafana.org/alerting/grafana/dynamic-thresholds-sql-expression/view?tech=docs&pg=alerting-examples&plcmt=callout-tip&cta=alert-dynamic-thresholds-sql-expression)** 살펴볼 수 있습니다.

        예제를 열어 경보 평가 결과, 생성된 경보 인스턴스, 경보 규칙 세부 정보를 확인하세요.

### 다른 쿼리의 임계값 조인하기

SQL 표현식에 정적 임계값을 정의하는 대신 다른 쿼리에서 임계값을 가져올 수 있습니다.

```B
service, threshold
checkout-api, 1.5
auth-api, 2
catalog-api, 4
sync-work, 5
```

두 쿼리를 결합하려면 `service` 같은 공유 열을 기준으로 두 쿼리 사이에 `LEFT JOIN`을 사용합니다.

```sql
SELECT
  A.service AS service,
  CASE
    WHEN A.__value__ > COALESCE(B.threshold, 2) THEN 1
    ELSE 0
  END AS alert_result
FROM A
LEFT JOIN B ON A.service = B.service
```

이 예제에서는 다음과 같습니다.

- `A`는 p95 지연 시간 쿼리가 반환한 데이터입니다.
- `B`는 임계값 쿼리가 반환한 데이터입니다. `service` 열과 `threshold` 열을 포함해야 합니다.
- `LEFT JOIN`은 `A`의 모든 행을 유지하고 `service`가 같은 `B`의 행과 일치시킵니다.
- `COALESCE(B.threshold, 2)`는 `B`에 서비스의 행이 없을 때 `2`를 기본 임계값으로 사용합니다. `LEFT JOIN`과 기본값이 없으면 임계값이 없는 서비스는 결과에서 제외됩니다.
- `service` 열은 각 경보 인스턴스의 레이블이 되고 `alert_result`는 **경보 조건**으로 사용되는 숫자 출력입니다.

## 여러 조건 결합하기

이 예제에서는 [다차원 경보](multi-dimensional-alerts.md)를 사용하여 시계열별로 서로 다른 임계값이 있는 단일 경보 규칙을 만드는 방법을 보여 주었습니다.

이 접근 방식은 신뢰성 목표가 서로 다른 비슷한 구성 요소를 모니터링할 때 잘 확장됩니다. 두 쿼리의 시계열을 맞추면 규칙을 복제하지 않고도 레이블 집합당 하나의 값인 동적 임계값을 적용할 수 있습니다.

같은 기법을 다른 시나리오에서도 사용하여 지연 시간, 오류율, 트래픽 양 같은 여러 조건을 결합해 더 고급 임계값 로직을 만들 수 있습니다. 예를 들어 트래픽에 따라 조정되는 지연 시간 임계값을 설정하여 부하가 높은 기간에는 더 긴 응답 시간을 허용하는 PromQL 표현식을 정의할 수 있습니다.

```
(
  // Fires when p95 latency > 2s during usual traffic (≤ 1000 req/s)
  service:latency:p95 > 2 and service:request_rate:rate1m <= 1000
)
or
(
  // Fires when p95 latency > 4s during high traffic (> 1000 req/s)
  service:latency:p95 > 4 and service:request_rate:rate1m > 1000
)
```
