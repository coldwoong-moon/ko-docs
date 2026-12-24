<!-- 원문: https://www.postgresql.org/docs/19/tutorial-window.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 3.5. 윈도 함수 {#TUTORIAL-WINDOW}

*윈도 함수*는 현재 행과 어떤 식으로든 관련된 테이블 행 집합에 걸쳐 계산을 수행합니다. 이는 집계 함수로 할 수 있는 계산의 종류와 비슷합니다. 하지만 윈도 함수는 윈도가 아닌 집계 호출처럼 행을 하나의 출력 행으로 그룹화하지 않습니다. 대신 각 행이 별개의 정체성을 유지합니다. 내부적으로 윈도 함수는 쿼리 결과의 현재 행 외의 다른 행에도 접근할 수 있습니다.

다음은 각 직원의 급여를 소속 부서의 평균 급여와 비교하는 방법을 보여 주는 예제입니다.

```sql
SELECT depname, empno, salary, avg(salary) OVER (PARTITION BY depname) FROM empsalary;
```

```text
  depname  | empno | salary |          avg
-----------+-------+--------+-----------------------
 develop   |    11 |   5200 | 5020.0000000000000000
 develop   |     7 |   4200 | 5020.0000000000000000
 develop   |     9 |   4500 | 5020.0000000000000000
 develop   |     8 |   6000 | 5020.0000000000000000
 develop   |    10 |   5200 | 5020.0000000000000000
 personnel |     5 |   3500 | 3700.0000000000000000
 personnel |     2 |   3900 | 3700.0000000000000000
 sales     |     3 |   4800 | 4866.6666666666666667
 sales     |     1 |   5000 | 4866.6666666666666667
 sales     |     4 |   4800 | 4866.6666666666666667
(10 rows)
```

처음 세 출력 열은 `empsalary` 테이블에서 직접 가져온 것이며, 테이블의 각 행마다 출력 행이 하나씩 있습니다. 네 번째 열은 현재 행과 `depname` 값이 같은 모든 테이블 행에 걸쳐 구한 평균을 나타냅니다. (이것은 실제로 윈도가 아닌 `avg` 집계와 같은 함수이지만, `OVER` 절로 인해 윈도 함수로 취급되어 윈도 프레임에 걸쳐 계산됩니다.)

윈도 함수 호출에는 항상 윈도 함수의 이름과 인수 바로 뒤에 `OVER` 절이 있습니다. 이것이 구문상 일반 함수나 윈도가 아닌 집계와 구별되는 점입니다. `OVER` 절은 윈도 함수가 처리할 수 있도록 쿼리의 행을 정확히 어떻게 나눌지 결정합니다. `OVER` 안의 `PARTITION BY` 절은 `PARTITION BY` 표현식의 값이 같은 행들을 그룹, 즉 파티션으로 나눕니다. 각 행에 대해 윈도 함수는 현재 행과 같은 파티션에 속하는 행들에 걸쳐 계산됩니다.

`OVER` 안에 `ORDER BY`를 사용하여 윈도 함수가 행을 처리하는 순서도 제어할 수 있습니다. (윈도의 `ORDER BY`가 행이 출력되는 순서와 일치할 필요도 없습니다.) 다음은 예제입니다.

```sql
SELECT depname, empno, salary,
       row_number() OVER (PARTITION BY depname ORDER BY salary DESC)
FROM empsalary;
```

```text
  depname  | empno | salary | row_number
-----------+-------+--------+------------
 develop   |     8 |   6000 |          1
 develop   |    10 |   5200 |          2
 develop   |    11 |   5200 |          3
 develop   |     9 |   4500 |          4
 develop   |     7 |   4200 |          5
 personnel |     2 |   3900 |          1
 personnel |     5 |   3500 |          2
 sales     |     1 |   5000 |          1
 sales     |     4 |   4800 |          2
 sales     |     3 |   4800 |          3
(10 rows)
```

여기에서 보듯이 `row_number` 윈도 함수는 각 파티션 안의 행에 `ORDER BY` 절이 정의한 순서대로 일련번호를 할당합니다(순위가 같은 행의 번호 순서는 정해져 있지 않습니다). `row_number`의 동작은 전적으로 `OVER` 절이 결정하므로 명시적인 매개변수가 필요하지 않습니다.

윈도 함수가 고려하는 행은 쿼리의 `FROM` 절이 생성하고, `WHERE`, `GROUP BY`, `HAVING` 절이 있으면 이들로 필터링한 "가상 테이블"의 행입니다. 예를 들어 `WHERE` 조건을 충족하지 않아 제거된 행은 어떤 윈도 함수에도 보이지 않습니다. 쿼리에는 서로 다른 `OVER` 절을 사용하여 데이터를 여러 방식으로 나누는 윈도 함수가 여러 개 있을 수 있지만, 모두 이 가상 테이블이 정의하는 같은 행의 모음에 대해 작동합니다.

행의 순서가 중요하지 않으면 `ORDER BY`를 생략할 수 있다는 것은 이미 보았습니다. `PARTITION BY`도 생략할 수 있으며, 이 경우 모든 행을 포함하는 단일 파티션이 됩니다.

윈도 함수와 관련된 중요한 개념이 하나 더 있습니다. 각 행마다 파티션 안에 *윈도 프레임*이라고 하는 행의 집합이 있습니다. 일부 윈도 함수는 전체 파티션이 아니라 윈도 프레임의 행에 대해서만 작동합니다. 기본적으로 `ORDER BY`를 지정하면 프레임은 파티션의 시작부터 현재 행까지의 모든 행과, `ORDER BY` 절에 따라 현재 행과 같은 그 뒤의 행들로 구성됩니다. `ORDER BY`를 생략하면 기본 프레임은 파티션의 모든 행으로 구성됩니다. [^1] 다음은 `sum`을 사용하는 예제입니다.

```sql
SELECT salary, sum(salary) OVER () FROM empsalary;
```

```text
 salary |  sum
--------+-------
   5200 | 47100
   5000 | 47100
   3500 | 47100
   4800 | 47100
   3900 | 47100
   4200 | 47100
   4500 | 47100
   4800 | 47100
   6000 | 47100
   5200 | 47100
(10 rows)
```

위에서는 `OVER` 절에 `ORDER BY`가 없으므로 윈도 프레임이 파티션과 같고, `PARTITION BY`가 없으므로 파티션은 전체 테이블입니다. 즉 각 합계는 전체 테이블에 걸쳐 계산되므로 모든 출력 행에서 같은 결과를 얻습니다. 하지만 `ORDER BY` 절을 추가하면 매우 다른 결과를 얻습니다.

```sql
SELECT salary, sum(salary) OVER (ORDER BY salary) FROM empsalary;
```

```text
 salary |  sum
--------+-------
   3500 |  3500
   3900 |  7400
   4200 | 11600
   4500 | 16100
   4800 | 25700
   4800 | 25700
   5000 | 30700
   5200 | 41100
   5200 | 41100
   6000 | 47100
(10 rows)
```

여기에서 합계는 첫 번째(가장 낮은) 급여부터 현재 급여까지, 현재 급여와 중복된 값을 포함하여 계산됩니다(중복된 급여의 결과를 살펴보세요).

윈도 함수는 쿼리의 `SELECT` 목록과 `ORDER BY` 절에서만 허용됩니다. `GROUP BY`, `HAVING`, `WHERE` 절과 같은 다른 곳에서는 금지됩니다. 윈도 함수는 논리적으로 이러한 절을 처리한 뒤에 실행되기 때문입니다. 또한 윈도 함수는 윈도가 아닌 집계 함수보다 나중에 실행됩니다. 즉 윈도 함수의 인수에 집계 함수 호출을 포함하는 것은 유효하지만 그 반대는 유효하지 않습니다.

윈도 계산을 수행한 뒤에 행을 필터링하거나 그룹화해야 한다면 서브셀렉트를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT depname, empno, salary, enroll_date
FROM
  (SELECT depname, empno, salary, enroll_date,
     row_number() OVER (PARTITION BY depname ORDER BY salary DESC, empno) AS pos
     FROM empsalary
  ) AS ss
WHERE pos < 3;
```

위 쿼리는 내부 쿼리의 행 가운데 `row_number`가 3보다 작은 행(즉 각 부서의 처음 두 행)만 표시합니다.

쿼리에 여러 윈도 함수가 관련된 경우 각각 별도의 `OVER` 절로 작성할 수 있지만, 여러 함수에 같은 윈도 동작을 원한다면 이 방식은 중복이 많고 오류가 생기기 쉽습니다. 대신 각 윈도 동작에 `WINDOW` 절에서 이름을 붙인 다음 `OVER`에서 참조할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT sum(salary) OVER w, avg(salary) OVER w
  FROM empsalary
  WINDOW w AS (PARTITION BY depname ORDER BY salary DESC);
```

윈도 함수에 관한 자세한 내용은 [4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS), [9.23절](functions-window.md), [7.2.5절](queries-table-expressions.md#QUERIES-WINDOW)과 [SELECT](sql-select.md) 레퍼런스 페이지에서 볼 수 있습니다.

[^1]: 윈도 프레임을 다른 방식으로 정의하는 옵션이 있지만 이 자습서에서는 다루지 않습니다. 자세한 내용은 [4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS)을 참고하세요.
