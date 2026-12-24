<!-- 원문: https://www.postgresql.org/docs/19/tutorial-select.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.5. 테이블 쿼리하기 {#TUTORIAL-SELECT}

테이블에서 데이터를 가져오려면 테이블을 *쿼리*합니다. 이를 위해 SQL `SELECT` 문을 사용합니다. 이 문은 선택 목록(반환할 열을 나열하는 부분), 테이블 목록(데이터를 가져올 테이블을 나열하는 부분), 선택적인 조건(제한을 지정하는 부분)으로 나뉩니다. 예를 들어 `weather` 테이블의 모든 행을 가져오려면 다음과 같이 입력합니다.

```sql
SELECT * FROM weather;
```

여기서 `*`는 "모든 열"의 줄임 표기입니다. [^1] 따라서 다음과 같이 해도 같은 결과를 얻습니다.

```sql
SELECT city, temp_lo, temp_hi, prcp, date FROM weather;
```

출력은 다음과 같아야 합니다.

```text
     city      | temp_lo | temp_hi | prcp |    date
---------------+---------+---------+------+------------
 San Francisco |      46 |      50 | 0.25 | 1994-11-27
 San Francisco |      43 |      57 |    0 | 1994-11-29
 Hayward       |      37 |      54 |      | 1994-11-29
(3 rows)
```

선택 목록에는 단순한 열 참조뿐만 아니라 표현식도 쓸 수 있습니다. 예를 들어 다음과 같이 할 수 있습니다.

```sql
SELECT city, (temp_hi+temp_lo)/2 AS temp_avg, date FROM weather;
```

결과는 다음과 같아야 합니다.

```text
     city      | temp_avg |    date
---------------+----------+------------
 San Francisco |       48 | 1994-11-27
 San Francisco |       50 | 1994-11-29
 Hayward       |       45 | 1994-11-29
(3 rows)
```

`AS` 절로 출력 열의 이름을 다시 붙인 것에 주목하세요. (`AS` 절은 선택 사항입니다.)

원하는 행을 지정하는 `WHERE` 절을 추가하여 쿼리에 "조건을 붙일" 수 있습니다. `WHERE` 절에는 불리언(진릿값) 표현식이 들어가며, 불리언 표현식이 참인 행만 반환됩니다. 조건에는 일반적인 불리언 연산자(`AND`, `OR`, `NOT`)를 사용할 수 있습니다. 예를 들어 다음은 비가 온 날의 샌프란시스코 날씨를 가져옵니다.

```sql
SELECT * FROM weather
    WHERE city = 'San Francisco' AND prcp > 0.0;
```

결과:

```text
     city      | temp_lo | temp_hi | prcp |    date
---------------+---------+---------+------+------------
 San Francisco |      46 |      50 | 0.25 | 1994-11-27
(1 row)
```

쿼리 결과를 정렬된 순서로 반환하도록 요청할 수 있습니다.

```sql
SELECT * FROM weather
    ORDER BY city;
```

```text
     city      | temp_lo | temp_hi | prcp |    date
---------------+---------+---------+------+------------
 Hayward       |      37 |      54 |      | 1994-11-29
 San Francisco |      43 |      57 |    0 | 1994-11-29
 San Francisco |      46 |      50 | 0.25 | 1994-11-27
```

이 예제에서는 정렬 순서가 완전히 지정되지 않았으므로 샌프란시스코의 행이 어느 순서로든 나올 수 있습니다. 하지만 다음과 같이 하면 항상 위와 같은 결과를 얻습니다.

```sql
SELECT * FROM weather
    ORDER BY city, temp_lo;
```

쿼리 결과에서 중복된 행을 제거하도록 요청할 수 있습니다.

```sql
SELECT DISTINCT city
    FROM weather;
```

```text
     city
---------------
 Hayward
 San Francisco
(2 rows)
```

여기에서도 결과 행의 순서가 달라질 수 있습니다. `DISTINCT`와 `ORDER BY`를 함께 사용하면 일관된 결과를 보장할 수 있습니다. [^2]

```sql
SELECT DISTINCT city
    FROM weather
    ORDER BY city;
```

[^1]: `SELECT *`는 즉석 쿼리에는 유용하지만, 테이블에 열을 추가하면 결과가 달라지므로 운영 코드에서는 나쁜 스타일로 널리 여겨집니다.

[^2]: 이전 버전의 PostgreSQL을 포함한 일부 데이터베이스 시스템에서는 `DISTINCT` 구현이 행을 자동으로 정렬하므로 `ORDER BY`가 필요하지 않습니다. 하지만 SQL 표준이 이를 요구하는 것은 아니며, 현재 PostgreSQL은 `DISTINCT`로 인해 행이 정렬된다고 보장하지 않습니다.
