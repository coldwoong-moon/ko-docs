<!-- 원문: https://www.postgresql.org/docs/19/tutorial-agg.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.7. 집계 함수 {#TUTORIAL-AGG}

대부분의 다른 관계형 데이터베이스 제품과 마찬가지로 PostgreSQL은 *집계 함수*를 지원합니다. 집계 함수는 여러 입력 행에서 하나의 결과를 계산합니다. 예를 들어 행 집합에 대해 `count`(개수), `sum`(합계), `avg`(평균), `max`(최댓값), `min`(최솟값)을 계산하는 집계가 있습니다.

예를 들어 모든 곳을 통틀어 가장 높은 최저 기온 측정값을 다음과 같이 찾을 수 있습니다.

```sql
SELECT max(temp_lo) FROM weather;
```

```text
 max
-----
  46
(1 row)
```

그 측정값이 어느 도시(또는 도시들)에서 나왔는지 알고 싶다면 다음과 같이 시도할 수 있습니다.

```sql
SELECT city FROM weather WHERE temp_lo = max(temp_lo);     -- WRONG
```

하지만 집계 `max`는 `WHERE` 절에 사용할 수 없으므로 이것은 작동하지 않습니다. (이 제한은 `WHERE` 절이 집계 계산에 어떤 행을 포함할지 결정하기 때문에 존재합니다. 따라서 당연히 집계 함수를 계산하기 전에 평가되어야 합니다.) 하지만 흔히 그렇듯이 쿼리를 다시 작성하여 원하는 결과를 얻을 수 있습니다. 여기에서는 *서브쿼리*를 사용합니다.

```sql
SELECT city FROM weather
    WHERE temp_lo = (SELECT max(temp_lo) FROM weather);
```

```text
     city
---------------
 San Francisco
(1 row)
```

서브쿼리는 외부 쿼리에서 일어나는 일과 별개로 자체 집계를 계산하는 독립적인 계산이므로 이것은 괜찮습니다.

집계는 `GROUP BY` 절과 함께 사용할 때도 매우 유용합니다. 예를 들어 다음과 같이 각 도시에서 관측한 측정 횟수와 최저 기온의 최댓값을 얻을 수 있습니다.

```sql
SELECT city, count(*), max(temp_lo)
    FROM weather
    GROUP BY city;
```

```text
     city      | count | max
---------------+-------+-----
 Hayward       |     1 |  37
 San Francisco |     2 |  46
(2 rows)
```

이 쿼리는 도시마다 하나의 출력 행을 제공합니다. 각 집계 결과는 해당 도시와 일치하는 테이블 행에 대해 계산됩니다. `HAVING`을 사용하여 이렇게 그룹화된 행을 필터링할 수 있습니다.

```sql
SELECT city, count(*), max(temp_lo)
    FROM weather
    GROUP BY city
    HAVING max(temp_lo) < 40;
```

```text
  city   | count | max
---------+-------+-----
 Hayward |     1 |  37
(1 row)
```

이 쿼리는 모든 `temp_lo` 값이 40 미만인 도시에 대해서만 같은 결과를 제공합니다. 마지막으로 이름이 "`S`"로 시작하는 도시에만 관심이 있다면 다음과 같이 할 수 있습니다.

```sql
SELECT city, count(*), max(temp_lo)
    FROM weather
    WHERE city LIKE 'S%'            -- (1)
    GROUP BY city;
```

```text
     city      | count | max
---------------+-------+-----
 San Francisco |     2 |  46
(1 row)
```

1.  `LIKE` 연산자는 패턴 매칭을 수행하며 [9.7절](functions-matching.md)에서 설명합니다.

집계와 SQL의 `WHERE` 및 `HAVING` 절 사이의 상호 작용을 이해하는 것이 중요합니다. `WHERE`와 `HAVING`의 근본적인 차이는 다음과 같습니다. `WHERE`는 그룹과 집계를 계산하기 전에 입력 행을 선택합니다(따라서 어떤 행이 집계 계산에 들어갈지를 제어합니다). 반면 `HAVING`은 그룹과 집계를 계산한 뒤에 그룹 행을 선택합니다. 따라서 `WHERE` 절에는 집계 함수가 들어갈 수 없습니다. 집계의 입력이 될 행을 결정하는 데 집계를 사용하려는 것은 말이 되지 않습니다. 반면 `HAVING` 절에는 항상 집계 함수가 들어갑니다. (엄밀히 말하면 집계를 사용하지 않는 `HAVING` 절을 작성할 수도 있지만 유용한 경우는 드뭅니다. 같은 조건을 `WHERE` 단계에서 더 효율적으로 사용할 수 있습니다.)

앞의 예제에서 도시 이름 제한은 집계가 필요하지 않으므로 `WHERE`에 적용할 수 있습니다. `WHERE` 검사를 통과하지 못하는 모든 행에 대해 그룹화와 집계 계산을 하지 않아도 되므로, `HAVING`에 제한을 추가하는 것보다 더 효율적입니다.

집계 계산에 들어갈 행을 선택하는 또 다른 방법은 집계별 옵션인 `FILTER`를 사용하는 것입니다.

```sql
SELECT city, count(*) FILTER (WHERE temp_lo < 45), max(temp_lo)
    FROM weather
    GROUP BY city;
```

```text
     city      | count | max
---------------+-------+-----
 Hayward       |     1 |  37
 San Francisco |     1 |  46
(2 rows)
```

`FILTER`는 `WHERE`와 매우 비슷하지만, 그것이 붙은 특정 집계 함수의 입력에서만 행을 제거합니다. 여기에서 `count` 집계는 `temp_lo`가 45 미만인 행만 세지만, `max` 집계는 여전히 모든 행에 적용되므로 여전히 측정값 46을 찾습니다.
