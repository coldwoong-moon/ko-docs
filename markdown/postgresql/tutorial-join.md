<!-- 원문: https://www.postgresql.org/docs/19/tutorial-join.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2.6. 테이블 간 조인 {#TUTORIAL-JOIN}

지금까지의 쿼리는 한 번에 한 테이블에만 접근했습니다. 쿼리는 한 번에 여러 테이블에 접근하거나, 같은 테이블의 여러 행이 동시에 처리되는 방식으로 같은 테이블에 접근할 수 있습니다. 한 번에 여러 테이블(또는 같은 테이블의 여러 인스턴스)에 접근하는 쿼리를 *조인* 쿼리라고 합니다. 조인 쿼리는 어떤 행을 짝지을지 지정하는 표현식을 사용하여 한 테이블의 행을 두 번째 테이블의 행과 결합합니다. 예를 들어 모든 날씨 기록을 해당 도시의 위치와 함께 반환하려면, 데이터베이스는 `weather` 테이블 각 행의 `city` 열을 `cities` 테이블에 있는 모든 행의 `name` 열과 비교하여 이 값들이 일치하는 행 쌍을 선택해야 합니다.[^1] 다음 쿼리로 이 작업을 수행할 수 있습니다.

```sql
SELECT * FROM weather JOIN cities ON city = name;
```

```text
     city      | temp_lo | temp_hi | prcp |    date    |     name      | location
---------------+---------+---------+------+------------+---------------+-----------
 San Francisco |      46 |      50 | 0.25 | 1994-11-27 | San Francisco | (-194,53)
 San Francisco |      43 |      57 |    0 | 1994-11-29 | San Francisco | (-194,53)
(2 rows)
```

결과 집합에서 두 가지를 살펴보세요.

-   Hayward 시에 대한 결과 행이 없습니다. `cities` 테이블에 Hayward와 일치하는 항목이 없어서, 조인이 `weather` 테이블의 일치하지 않는 행을 무시하기 때문입니다. 이를 어떻게 해결하는지 곧 살펴보겠습니다.

-   도시 이름이 들어 있는 열이 두 개 있습니다. `weather`와 `cities` 테이블의 열 목록이 이어 붙여지므로 이것은 올바른 결과입니다. 하지만 실제로는 바람직하지 않으므로, `*`를 사용하는 대신 출력 열을 명시적으로 나열하는 것이 좋습니다.

    ```sql
    SELECT city, temp_lo, temp_hi, prcp, date, location
        FROM weather JOIN cities ON city = name;
    ```

모든 열의 이름이 서로 달랐기 때문에 파서가 각 열이 어느 테이블에 속하는지 자동으로 찾았습니다. 두 테이블에 중복된 열 이름이 있다면, 다음과 같이 열 이름을 *한정*(qualify)하여 어느 쪽을 뜻하는지 밝혀야 합니다.

```sql
SELECT weather.city, weather.temp_lo, weather.temp_hi,
       weather.prcp, weather.date, cities.location
    FROM weather JOIN cities ON weather.city = cities.name;
```

조인 쿼리에서는 모든 열 이름을 한정하는 것이 좋은 스타일로 널리 여겨집니다. 그러면 나중에 테이블 중 하나에 중복된 열 이름이 추가되더라도 쿼리가 실패하지 않습니다.

지금까지 본 종류의 조인 쿼리는 다음과 같은 형태로도 작성할 수 있습니다.

```sql
SELECT *
    FROM weather, cities
    WHERE city = name;
```

이 구문은 SQL-92에서 도입된 `JOIN`/`ON` 구문보다 먼저 나왔습니다. 테이블은 `FROM` 절에 단순히 나열하고, 비교 표현식은 `WHERE` 절에 추가합니다. 이 오래된 암시적 구문과 새로운 명시적 `JOIN`/`ON` 구문의 결과는 동일합니다. 하지만 쿼리를 읽는 사람에게는 명시적 구문이 의미를 이해하기 더 쉽습니다. 조인 조건이 자체 키워드로 도입되는 반면, 이전에는 조건이 다른 조건과 함께 `WHERE` 절에 섞여 있었기 때문입니다.

이제 Hayward 기록을 다시 나오게 하는 방법을 알아보겠습니다. 쿼리가 할 일은 `weather` 테이블을 스캔하면서 각 행에 대해 일치하는 `cities` 행을 찾는 것입니다. 일치하는 행이 없으면 `cities` 테이블의 열 자리에 "빈 값"이 대신 들어가기를 원합니다. 이런 종류의 쿼리를 *외부 조인*(outer join)이라고 합니다. (지금까지 본 조인은 *내부 조인*(inner join)입니다.) 명령은 다음과 같습니다.

```sql
SELECT *
    FROM weather LEFT OUTER JOIN cities ON weather.city = cities.name;
```

```text
     city      | temp_lo | temp_hi | prcp |    date    |     name      | location
---------------+---------+---------+------+------------+---------------+-----------
 Hayward       |      37 |      54 |      | 1994-11-29 |               |
 San Francisco |      46 |      50 | 0.25 | 1994-11-27 | San Francisco | (-194,53)
 San Francisco |      43 |      57 |    0 | 1994-11-29 | San Francisco | (-194,53)
(3 rows)
```

이 쿼리를 *왼쪽 외부 조인*(left outer join)이라고 합니다. 조인 연산자의 왼쪽에 언급된 테이블의 각 행은 출력에 적어도 한 번 나타나는 반면, 오른쪽 테이블은 왼쪽 테이블의 어떤 행과 일치하는 행만 출력되기 때문입니다. 오른쪽 테이블에 일치하는 행이 없는 왼쪽 테이블 행을 출력할 때는 오른쪽 테이블의 열에 빈 값(null)이 대신 들어갑니다.

**연습 문제:** 오른쪽 외부 조인과 완전 외부 조인도 있습니다. 이것들이 무엇을 하는지 알아보세요.

테이블을 자기 자신과 조인할 수도 있습니다. 이것을 *셀프 조인*(self join)이라고 합니다. 예를 들어 다른 날씨 기록의 온도 범위 안에 있는 날씨 기록을 모두 찾고 싶다고 가정해 보겠습니다. 그러려면 각 `weather` 행의 `temp_lo`와 `temp_hi` 열을 다른 모든 `weather` 행의 `temp_lo`와 `temp_hi` 열과 비교해야 합니다. 다음 쿼리로 할 수 있습니다.

```sql
SELECT w1.city, w1.temp_lo AS low, w1.temp_hi AS high,
       w2.city, w2.temp_lo AS low, w2.temp_hi AS high
    FROM weather w1 JOIN weather w2
        ON w1.temp_lo < w2.temp_lo AND w1.temp_hi > w2.temp_hi;
```

```text
     city      | low | high |     city      | low | high
---------------+-----+------+---------------+-----+------
 San Francisco |  43 |   57 | San Francisco |  46 |   50
 Hayward       |  37 |   54 | San Francisco |  46 |   50
(2 rows)
```

여기에서는 조인의 왼쪽과 오른쪽을 구별할 수 있도록 weather 테이블에 `w1`과 `w2`라는 새 이름을 붙였습니다. 다른 쿼리에서도 입력을 줄이기 위해 이런 별칭을 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT *
    FROM weather w JOIN cities c ON w.city = c.name;
```

이런 식으로 줄여 쓰는 스타일을 꽤 자주 만나게 될 것입니다.

[^1]: 이것은 개념적인 모델일 뿐입니다. 조인은 보통 가능한 모든 행 쌍을 실제로 비교하는 것보다 더 효율적인 방식으로 수행되지만, 이는 사용자에게 보이지 않습니다.
