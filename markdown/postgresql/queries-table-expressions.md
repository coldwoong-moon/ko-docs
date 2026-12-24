<!-- 원문: https://www.postgresql.org/docs/19/queries-table-expressions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.2. 테이블 표현식 {#QUERIES-TABLE-EXPRESSIONS}

*테이블 표현식*은 테이블을 계산합니다. 테이블 표현식에는 `FROM` 절이 있고, 그 뒤에 선택적으로 `WHERE`, `GROUP BY`, `HAVING` 절이 옵니다. 단순한 테이블 표현식은 이른바 기본 테이블이라고 하는 디스크의 테이블을 참조할 뿐이지만, 더 복잡한 표현식을 사용하면 기본 테이블을 여러 방식으로 수정하거나 결합할 수 있습니다.

테이블 표현식의 선택적인 `WHERE`, `GROUP BY`, `HAVING` 절은 `FROM` 절에서 파생된 테이블에 차례로 수행되는 변환의 파이프라인을 지정합니다. 이 모든 변환은 가상 테이블을 만들어 내며, 이 가상 테이블이 제공하는 행이 SELECT 목록으로 전달되어 쿼리의 출력 행을 계산합니다.

## 7.2.1. `FROM` 절 {#QUERIES-FROM}

[`FROM`](sql-select.md#SQL-FROM) 절은 쉼표로 구분된 테이블 참조 목록에 주어진 하나 이상의 다른 테이블에서 테이블을 파생합니다.

```text
FROM table_reference [, table_reference [, ...]]
```

테이블 참조는 테이블 이름(스키마로 한정할 수 있음)이거나, 서브쿼리, `JOIN` 구성 또는 이들의 복잡한 조합 같은 파생 테이블일 수 있습니다. `FROM` 절에 둘 이상의 테이블 참조를 나열하면 테이블이 교차 조인됩니다(즉, 행의 데카르트 곱이 만들어집니다. 아래 참고). `FROM` 목록의 결과는 중간 가상 테이블이며, 이어서 `WHERE`, `GROUP BY`, `HAVING` 절에 의한 변환을 거쳐 마지막으로 전체 테이블 표현식의 결과가 됩니다.

테이블 참조가 테이블 상속 계층의 부모인 테이블을 가리키면, 테이블 이름 앞에 `ONLY` 키워드가 없는 한 테이블 참조는 그 테이블뿐만 아니라 모든 하위 테이블의 행을 생성합니다. 하지만 참조는 이름을 지정한 테이블에 나타나는 열만 생성하며, 하위 테이블에 추가된 열은 무시합니다.

테이블 이름 뒤에 `*`를 써서 하위 테이블이 포함된다고 명시적으로 지정할 수 있으며, 이는 `ONLY`의 반대입니다. PostgreSQL 버전 10부터 하위 테이블을 검색하는 것이 기본 동작이므로 이제 `*`를 쓸 실질적인 이유는 없습니다. 하지만 이전 릴리스와의 호환성을 위해 계속 지원합니다.

### 7.2.1.1. 조인된 테이블 {#QUERIES-JOIN}

조인된 테이블은 특정 조인 유형의 규칙에 따라 다른 두 (실제 또는 파생) 테이블에서 파생된 테이블입니다. 내부 조인, 외부 조인, 교차 조인을 사용할 수 있습니다. 조인된 테이블의 일반 구문은 다음과 같습니다.

```text
T1 join_type T2 [ join_condition ]
```

모든 유형의 조인은 서로 연결하거나 중첩할 수 있습니다. `T1`과 `T2` 가운데 하나 또는 둘 다 조인된 테이블일 수 있습니다. `JOIN` 절을 괄호로 묶어 조인 순서를 제어할 수 있습니다. 괄호가 없으면 `JOIN` 절은 왼쪽에서 오른쪽으로 중첩됩니다.

**조인 유형**

교차 조인
:   &nbsp;

    ```text
    T1 CROSS JOIN T2
    ```

    `T1`과 `T2`의 행으로 가능한 모든 조합(즉, 데카르트 곱)에 대해, 조인된 테이블에는 `T1`의 모든 열 뒤에 `T2`의 모든 열이 오는 행이 들어갑니다. 테이블에 각각 N개와 M개의 행이 있으면 조인된 테이블에는 N \* M개의 행이 있습니다.

    `FROM T1 CROSS JOIN T2`는 `FROM T1 INNER JOIN T2 ON TRUE`(아래 참고)와 동등합니다. `FROM T1, T2`와도 동등합니다.

    !!! note "Note"

        `JOIN`은 쉼표보다 더 강하게 결합하므로, 테이블이 세 개 이상 나타나면 후자의 동등성은 정확히 성립하지 않습니다. 예를 들어 `FROM T1 CROSS JOIN T2 INNER JOIN T3 ON condition`은 `FROM T1, T2 INNER JOIN T3 ON condition`과 같지 않습니다. 첫 번째 경우에는 `condition`이 `T1`을 참조할 수 있지만 두 번째 경우에는 참조할 수 없기 때문입니다.

한정 조인
:   &nbsp;

    ```text
    T1 { [INNER] | { LEFT | RIGHT | FULL } [OUTER] } JOIN T2 ON boolean_expression
    T1 { [INNER] | { LEFT | RIGHT | FULL } [OUTER] } JOIN T2 USING ( join column list )
    T1 NATURAL { [INNER] | { LEFT | RIGHT | FULL } [OUTER] } JOIN T2
    ```

    `INNER`와 `OUTER`라는 단어는 모든 형식에서 선택 사항입니다. `INNER`가 기본값이며, `LEFT`, `RIGHT`, `FULL`은 외부 조인을 의미합니다.

    *조인 조건*은 `ON` 절이나 `USING` 절에 지정하거나, `NATURAL`이라는 단어로 암묵적으로 지정합니다. 조인 조건은 아래에서 자세히 설명하는 것처럼 두 원본 테이블의 어느 행이 "일치"하는 것으로 간주되는지 결정합니다.

    가능한 한정 조인의 유형은 다음과 같습니다.

    `INNER JOIN`
    :   T1의 각 행 R1에 대해, 조인된 테이블에는 R1과의 조인 조건을 충족하는 T2의 각 행마다 행이 하나씩 있습니다.

    `LEFT OUTER JOIN`
    :   먼저 내부 조인을 수행합니다. 그런 다음 T2의 어떤 행과도 조인 조건을 충족하지 않는 T1의 각 행에 대해, T2의 열이 null 값인 조인된 행을 추가합니다. 따라서 조인된 테이블에는 항상 T1의 각 행마다 행이 하나 이상 있습니다.

    `RIGHT OUTER JOIN`
    :   먼저 내부 조인을 수행합니다. 그런 다음 T1의 어떤 행과도 조인 조건을 충족하지 않는 T2의 각 행에 대해, T1의 열이 null 값인 조인된 행을 추가합니다. 이는 왼쪽 조인의 반대입니다. 결과 테이블에는 항상 T2의 각 행마다 행이 있습니다.

    `FULL OUTER JOIN`
    :   먼저 내부 조인을 수행합니다. 그런 다음 T2의 어떤 행과도 조인 조건을 충족하지 않는 T1의 각 행에 대해, T2의 열이 null 값인 조인된 행을 추가합니다. 또한 T1의 어떤 행과도 조인 조건을 충족하지 않는 T2의 각 행에 대해, T1의 열이 null 값인 조인된 행을 추가합니다.

    `ON` 절은 가장 일반적인 종류의 조인 조건입니다. `WHERE` 절에 사용하는 것과 같은 종류의 불리언 값 표현식을 받습니다. `ON` 표현식이 참으로 평가되면 `T1`과 `T2`의 행 쌍이 일치합니다.

    `USING` 절은 조인의 양쪽이 조인하는 열에 같은 이름을 사용하는 특정 상황을 활용할 수 있게 해 주는 줄임 표기입니다. 공유하는 열 이름을 쉼표로 구분한 목록을 받아, 각각에 대한 같음 비교를 포함하는 조인 조건을 만듭니다. 예를 들어 `T1`과 `T2`를 `USING (a, b)`로 조인하면 조인 조건 `ON T1.a = T2.a AND T1.b = T2.b`가 만들어집니다.

    또한 `JOIN USING`의 출력은 중복된 열을 억제합니다. 일치하는 두 열은 값이 같을 수밖에 없으므로 둘 다 출력할 필요가 없습니다. `JOIN ON`은 `T1`의 모든 열 뒤에 `T2`의 모든 열을 생성하지만, `JOIN USING`은 나열된 각 열 쌍에 대해 (나열된 순서대로) 출력 열을 하나씩 생성하고, 이어서 `T1`의 나머지 열, 그다음 `T2`의 나머지 열을 생성합니다.

    마지막으로 `NATURAL`은 `USING`의 줄임 형식입니다. 두 입력 테이블에 모두 나타나는 모든 열 이름으로 이루어진 `USING` 목록을 만듭니다. `USING`과 마찬가지로 이 열들은 출력 테이블에 한 번만 나타납니다. 공통 열 이름이 없으면 `NATURAL JOIN`은 `CROSS JOIN`처럼 동작합니다.

    !!! note "Note"

        `USING`은 나열된 열만 결합하므로 조인된 릴레이션의 열 변경으로부터 비교적 안전합니다. `NATURAL`은 상당히 더 위험합니다. 어느 릴레이션에서든 스키마가 변경되어 일치하는 새 열 이름이 생기면 조인이 그 새 열도 결합하기 때문입니다.

종합해 보기 위해 다음과 같은 테이블 `t1`이 있고,

```text
 num | name
-----+------
   1 | a
   2 | b
   3 | c
```

다음과 같은 `t2`가 있다고 가정해 보겠습니다.

```text
 num | value
-----+-------
   1 | xxx
   3 | yyy
   5 | zzz
```

그러면 여러 조인에 대해 다음과 같은 결과를 얻습니다.

```text
=> SELECT * FROM t1 CROSS JOIN t2;
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
   1 | a    |   3 | yyy
   1 | a    |   5 | zzz
   2 | b    |   1 | xxx
   2 | b    |   3 | yyy
   2 | b    |   5 | zzz
   3 | c    |   1 | xxx
   3 | c    |   3 | yyy
   3 | c    |   5 | zzz
(9 rows)

=> SELECT * FROM t1 INNER JOIN t2 ON t1.num = t2.num;
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
   3 | c    |   3 | yyy
(2 rows)

=> SELECT * FROM t1 INNER JOIN t2 USING (num);
 num | name | value
-----+------+-------
   1 | a    | xxx
   3 | c    | yyy
(2 rows)

=> SELECT * FROM t1 NATURAL INNER JOIN t2;
 num | name | value
-----+------+-------
   1 | a    | xxx
   3 | c    | yyy
(2 rows)

=> SELECT * FROM t1 LEFT JOIN t2 ON t1.num = t2.num;
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
   2 | b    |     |
   3 | c    |   3 | yyy
(3 rows)

=> SELECT * FROM t1 LEFT JOIN t2 USING (num);
 num | name | value
-----+------+-------
   1 | a    | xxx
   2 | b    |
   3 | c    | yyy
(3 rows)

=> SELECT * FROM t1 RIGHT JOIN t2 ON t1.num = t2.num;
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
   3 | c    |   3 | yyy
     |      |   5 | zzz
(3 rows)

=> SELECT * FROM t1 FULL JOIN t2 ON t1.num = t2.num;
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
   2 | b    |     |
   3 | c    |   3 | yyy
     |      |   5 | zzz
(4 rows)
```

`ON`으로 지정한 조인 조건에는 조인과 직접 관련이 없는 조건도 포함할 수 있습니다. 이는 일부 쿼리에 유용할 수 있지만 신중하게 생각해야 합니다. 예를 들면 다음과 같습니다.

```text
=> SELECT * FROM t1 LEFT JOIN t2 ON t1.num = t2.num AND t2.value = 'xxx';
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
   2 | b    |     |
   3 | c    |     |
(3 rows)
```

제한을 `WHERE` 절에 두면 다른 결과가 나온다는 점에 주목하세요.

```text
=> SELECT * FROM t1 LEFT JOIN t2 ON t1.num = t2.num WHERE t2.value = 'xxx';
 num | name | num | value
-----+------+-----+-------
   1 | a    |   1 | xxx
(1 row)
```

이는 `ON` 절에 둔 제한은 조인 *전*에 처리되고, `WHERE` 절에 둔 제한은 조인 *후*에 처리되기 때문입니다. 내부 조인에서는 상관없지만 외부 조인에서는 큰 차이가 있습니다.

### 7.2.1.2. 테이블과 열 별칭 {#QUERIES-TABLE-ALIASES}

테이블과 복잡한 테이블 참조에 임시 이름을 부여하여, 쿼리의 나머지 부분에서 파생 테이블을 참조할 때 사용할 수 있습니다. 이를 *테이블 별칭*이라고 합니다.

테이블 별칭을 만들려면 다음과 같이 쓰거나,

```text
FROM table_reference AS alias
```

또는 다음과 같이 할 수도 있습니다.

```text
FROM table_reference alias
```

`AS` 키워드는 선택적이며 없어도 되는 단어입니다. `alias`는 어떤 식별자든 될 수 있습니다.

테이블 별칭의 전형적인 용도는 조인 절을 읽기 쉽게 유지하기 위해 긴 테이블 이름에 짧은 식별자를 할당하는 것입니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM some_very_long_table_name s JOIN another_fairly_long_name a ON s.id = a.num;
```

현재 쿼리에서는 별칭이 테이블 참조의 새 이름이 됩니다. 쿼리의 다른 곳에서 원래 이름으로 테이블을 참조하는 것은 허용되지 않습니다. 따라서 다음은 유효하지 않습니다.

```sql
SELECT * FROM my_table AS m WHERE my_table.a > 5;    -- wrong
```

테이블 별칭은 주로 표기의 편의를 위한 것이지만, 다음과 같이 테이블을 자기 자신과 조인할 때는 반드시 사용해야 합니다.

```sql
SELECT * FROM people AS mother JOIN people AS child ON mother.id = child.mother_id;
```

괄호는 모호함을 해소하는 데 사용합니다. 다음 예제에서 첫 번째 문은 `my_table`의 두 번째 인스턴스에 별칭 `b`를 할당하지만, 두 번째 문은 조인의 결과에 별칭을 할당합니다.

```sql
SELECT * FROM my_table AS a CROSS JOIN my_table AS b ...
SELECT * FROM (my_table AS a CROSS JOIN my_table) AS b ...
```

테이블 별칭의 또 다른 형식은 테이블 자체뿐만 아니라 테이블의 열에도 임시 이름을 부여합니다.

```text
FROM table_reference [AS] alias ( column1 [, column2 [, ...]] )
```

실제 테이블의 열보다 적은 수의 열 별칭을 지정하면 나머지 열의 이름은 바뀌지 않습니다. 이 구문은 셀프 조인이나 서브쿼리에 특히 유용합니다.

`JOIN` 절의 출력에 별칭을 적용하면 별칭이 `JOIN` 안의 원래 이름을 숨깁니다. 예를 들어 다음은

```sql
SELECT a.* FROM my_table AS a JOIN your_table AS b ON ...
```

유효한 SQL이지만, 다음은

```sql
SELECT a.* FROM (my_table AS a JOIN your_table AS b ON ...) AS c
```

유효하지 않습니다. 테이블 별칭 `a`는 별칭 `c` 밖에서 보이지 않습니다.

### 7.2.1.3. 서브쿼리 {#QUERIES-SUBQUERIES}

파생 테이블을 지정하는 서브쿼리는 반드시 괄호로 묶어야 합니다. 테이블 별칭 이름과 선택적으로 열 별칭 이름을 할당할 수 있습니다([7.2.1.2절](#QUERIES-TABLE-ALIASES) 참고). 예를 들면 다음과 같습니다.

```sql
FROM (SELECT * FROM table1) AS alias_name
```

이 예제는 `FROM table1 AS alias_name`과 동등합니다. 단순한 조인으로 줄일 수 없는 더 흥미로운 경우는 서브쿼리에 그룹화나 집계가 포함될 때 생깁니다.

서브쿼리는 `VALUES` 목록일 수도 있습니다.

```sql
FROM (VALUES ('anne', 'smith'), ('bob', 'jones'), ('joe', 'blow'))
     AS names(first, last)
```

여기에서도 테이블 별칭은 선택 사항입니다. `VALUES` 목록의 열에 별칭 이름을 할당하는 것은 선택 사항이지만 좋은 관행입니다. 자세한 정보는 [7.7절](queries-values.md)을 참고하세요.

SQL 표준에 따르면 서브쿼리에는 테이블 별칭 이름을 반드시 제공해야 합니다. PostgreSQL은 `AS`와 별칭을 생략할 수 있게 하지만, 다른 시스템으로 이식할 수 있는 SQL 코드에서는 별칭을 쓰는 것이 좋은 관행입니다.

### 7.2.1.4. 테이블 함수 {#QUERIES-TABLEFUNCTIONS}

테이블 함수는 기본 데이터 타입(스칼라 타입)이나 복합 데이터 타입(테이블 행)으로 이루어진 행 집합을 생성하는 함수입니다. 쿼리의 `FROM` 절에서 테이블, 뷰 또는 서브쿼리처럼 사용합니다. 테이블 함수가 반환하는 열은 테이블, 뷰 또는 서브쿼리의 열과 같은 방식으로 `SELECT`, `JOIN` 또는 `WHERE` 절에 포함할 수 있습니다.

`ROWS FROM` 구문을 사용하여 테이블 함수를 결합할 수도 있으며, 결과는 나란한 열로 반환됩니다. 이 경우 결과 행의 수는 가장 큰 함수 결과의 행 수이며, 더 작은 결과는 이에 맞게 null 값으로 채워집니다.

```text
function_call [WITH ORDINALITY] [[AS] table_alias [(column_alias [, ... ])]]
ROWS FROM( function_call [, ... ] ) [WITH ORDINALITY] [[AS] table_alias [(column_alias [, ... ])]]
```

`WITH ORDINALITY` 절을 지정하면 함수 결과 열에 `bigint` 타입의 열이 추가됩니다. 이 열은 함수 결과 집합의 행에 1부터 번호를 매깁니다. (이는 `UNNEST ... WITH ORDINALITY`에 대한 SQL 표준 구문을 일반화한 것입니다.) 기본적으로 순번 열의 이름은 `ordinality`이지만 `AS` 절을 사용하여 다른 열 이름을 할당할 수 있습니다.

특수 테이블 함수 `UNNEST`는 임의 개수의 배열 매개변수로 호출할 수 있으며, 각 매개변수에 대해 `UNNEST`([9.20절](functions-array.md))를 따로 호출하고 `ROWS FROM` 구성으로 결합한 것처럼 그에 해당하는 수의 열을 반환합니다.

```text
UNNEST( array_expression [, ... ] ) [WITH ORDINALITY] [[AS] table_alias [(column_alias [, ... ])]]
```

`table_alias`를 지정하지 않으면 함수 이름이 테이블 이름으로 사용됩니다. `ROWS FROM()` 구성의 경우 첫 번째 함수의 이름이 사용됩니다.

열 별칭을 제공하지 않으면, 기본 데이터 타입을 반환하는 함수의 경우 열 이름도 함수 이름과 같습니다. 복합 타입을 반환하는 함수의 경우 결과 열은 타입의 개별 속성 이름을 갖습니다.

몇 가지 예는 다음과 같습니다.

```sql
CREATE TABLE foo (fooid int, foosubid int, fooname text);

CREATE FUNCTION getfoo(int) RETURNS SETOF foo AS $$
    SELECT * FROM foo WHERE fooid = $1;
$$ LANGUAGE SQL;

SELECT * FROM getfoo(1) AS t1;

SELECT * FROM foo
    WHERE foosubid IN (
                        SELECT foosubid
                        FROM getfoo(foo.fooid) z
                        WHERE z.fooid = foo.fooid
                      );

CREATE VIEW vw_getfoo AS SELECT * FROM getfoo(1);

SELECT * FROM vw_getfoo;
```

호출하는 방법에 따라 서로 다른 열 집합을 반환할 수 있는 테이블 함수를 정의하는 것이 유용한 경우가 있습니다. 이를 지원하기 위해 `OUT` 매개변수 없이 의사 타입 `record`를 반환하도록 테이블 함수를 선언할 수 있습니다. 이런 함수를 쿼리에서 사용할 때는, 시스템이 쿼리를 구문 분석하고 플랜을 세우는 방법을 알 수 있도록 예상되는 행 구조를 쿼리 자체에 지정해야 합니다. 이 구문은 다음과 같습니다.

```text
function_call [AS] alias (column_definition [, ... ])
function_call AS [alias] (column_definition [, ... ])
ROWS FROM( ... function_call AS (column_definition [, ... ]) [, ... ] )
```

`ROWS FROM()` 구문을 사용하지 않을 때는 `column_definition` 목록이 `FROM` 항목에 붙일 수 있는 열 별칭 목록을 대신하며, 열 정의의 이름이 열 별칭 역할을 합니다. `ROWS FROM()` 구문을 사용할 때는 `column_definition` 목록을 각 구성 함수에 따로 붙일 수 있습니다. 또는 구성 함수가 하나뿐이고 `WITH ORDINALITY` 절이 없으면, `ROWS FROM()` 뒤에 열 별칭 목록 대신 `column_definition` 목록을 쓸 수 있습니다.

다음 예제를 생각해 보세요.

```sql
SELECT *
    FROM dblink('dbname=mydb', 'SELECT proname, prosrc FROM pg_proc')
      AS t1(proname name, prosrc text)
    WHERE proname LIKE 'bytea%';
```

[dblink](https://www.postgresql.org/docs/19/contrib-dblink-function.html) 함수([dblink](https://www.postgresql.org/docs/19/dblink.html) 모듈의 일부)는 원격 쿼리를 실행합니다. 어떤 종류의 쿼리에든 사용할 수 있으므로 `record`를 반환하도록 선언되어 있습니다. 예를 들어 `*`가 무엇으로 확장되어야 하는지 파서가 알 수 있도록, 호출하는 쿼리에 실제 열 집합을 지정해야 합니다.

다음 예제는 `ROWS FROM`을 사용합니다.

```text
SELECT *
FROM ROWS FROM
    (
        json_to_recordset('[{"a":40,"b":"foo"},{"a":"100","b":"bar"}]')
            AS (a INTEGER, b TEXT),
        generate_series(1, 3)
    ) AS x (p, q, s)
ORDER BY p;

  p  |  q  | s
-----+-----+---
  40 | foo | 1
 100 | bar | 2
     |     | 3
```

이 쿼리는 두 함수를 하나의 `FROM` 대상으로 조인합니다. `json_to_recordset()`에는 첫 번째는 `integer`, 두 번째는 `text`인 두 열을 반환하도록 지시합니다. `generate_series()`의 결과는 그대로 사용합니다. `ORDER BY` 절은 열 값을 정수로 정렬합니다.

### 7.2.1.5. `LATERAL` 서브쿼리 {#QUERIES-LATERAL}

`FROM`에 나타나는 서브쿼리 앞에는 `LATERAL` 키워드가 올 수 있습니다. 이렇게 하면 앞에 나온 `FROM` 항목이 제공하는 열을 참조할 수 있습니다. (`LATERAL`이 없으면 각 서브쿼리는 독립적으로 평가되므로 다른 `FROM` 항목을 상호 참조할 수 없습니다.)

`FROM`에 나타나는 테이블 함수 앞에도 `LATERAL` 키워드가 올 수 있지만, 함수에서는 이 키워드가 선택 사항입니다. 함수의 인수에는 어떤 경우든 앞에 나온 `FROM` 항목이 제공하는 열에 대한 참조를 포함할 수 있습니다.

`LATERAL` 항목은 `FROM` 목록의 최상위 수준이나 `JOIN` 트리 안에 나타날 수 있습니다. 후자의 경우, 자신이 오른쪽에 있는 `JOIN`의 왼쪽에 있는 모든 항목도 참조할 수 있습니다.

`FROM` 항목에 `LATERAL` 상호 참조가 있으면 평가는 다음과 같이 진행됩니다. 상호 참조되는 열을 제공하는 `FROM` 항목의 각 행, 또는 열을 제공하는 여러 `FROM` 항목의 행 집합마다, 그 행이나 행 집합의 열 값을 사용하여 `LATERAL` 항목을 평가합니다. 결과 행은 평소처럼 그 계산에 사용된 행과 조인됩니다. 이 과정을 열 원본 테이블의 각 행이나 행 집합에 대해 반복합니다.

`LATERAL`의 간단한 예는 다음과 같습니다.

```sql
SELECT * FROM foo, LATERAL (SELECT * FROM bar WHERE bar.id = foo.bar_id) ss;
```

이것은 다음과 같은 더 일반적인 형식과 결과가 정확히 같으므로 특별히 유용하지는 않습니다.

```sql
SELECT * FROM foo, bar WHERE bar.id = foo.bar_id;
```

`LATERAL`은 주로 조인할 행을 계산하는 데 상호 참조되는 열이 필요할 때 유용합니다. 흔한 용도는 집합 반환 함수에 인수 값을 제공하는 것입니다. 예를 들어 `vertices(polygon)`이 다각형의 꼭짓점 집합을 반환한다고 가정하면, 다음과 같이 테이블에 저장된 다각형들의 서로 가까운 꼭짓점을 찾을 수 있습니다.

```sql
SELECT p1.id, p2.id, v1, v2
FROM polygons p1, polygons p2,
     LATERAL vertices(p1.poly) v1,
     LATERAL vertices(p2.poly) v2
WHERE (v1 <-> v2) < 10 AND p1.id != p2.id;
```

이 쿼리는 다음과 같이 쓸 수도 있고,

```sql
SELECT p1.id, p2.id, v1, v2
FROM polygons p1 CROSS JOIN LATERAL vertices(p1.poly) v1,
     polygons p2 CROSS JOIN LATERAL vertices(p2.poly) v2
WHERE (v1 <-> v2) < 10 AND p1.id != p2.id;
```

그 밖의 여러 동등한 방식으로 표현할 수도 있습니다. (이미 언급했듯이 이 예제에서 `LATERAL` 키워드는 필요하지 않지만, 명확하게 하기 위해 사용합니다.)

`LATERAL` 서브쿼리에 `LEFT JOIN`하면 특히 편리한 경우가 많습니다. 이렇게 하면 `LATERAL` 서브쿼리가 원본 행에 대해 아무 행도 생성하지 않더라도 원본 행이 결과에 나타납니다. 예를 들어 `get_product_names()`가 제조업체가 만든 제품의 이름을 반환하지만 테이블의 일부 제조업체가 현재 아무 제품도 생산하지 않는다면, 어느 제조업체가 그런지 다음과 같이 알아낼 수 있습니다.

```sql
SELECT m.name
FROM manufacturers m LEFT JOIN LATERAL get_product_names(m.id) pname ON true
WHERE pname IS NULL;
```

## 7.2.2. `WHERE` 절 {#QUERIES-WHERE}

[`WHERE`](sql-select.md#SQL-WHERE) 절의 구문은 다음과 같습니다.

```text
WHERE search_condition
```

여기에서 `search_condition`은 `boolean` 타입의 값을 반환하는 임의의 값 표현식([4.2절](sql-expressions.md) 참고)입니다.

`FROM` 절의 처리가 끝나면 파생된 가상 테이블의 각 행을 검색 조건에 비추어 검사합니다. 조건의 결과가 참이면 행을 출력 테이블에 유지하고, 그러지 않으면(즉, 결과가 거짓이거나 null이면) 버립니다. 검색 조건은 보통 `FROM` 절에서 생성된 테이블의 열을 하나 이상 참조합니다. 필수는 아니지만, 그러지 않으면 `WHERE` 절은 거의 쓸모가 없습니다.

!!! note "Note"

    내부 조인의 조인 조건은 `WHERE` 절이나 `JOIN` 절에 쓸 수 있습니다. 예를 들어 다음 테이블 표현식들은 동등합니다.

    ```sql
    FROM a, b WHERE a.id = b.id AND b.val > 5
    ```

    그리고 다음과 같습니다.

    ```sql
    FROM a INNER JOIN b ON (a.id = b.id) WHERE b.val > 5
    ```

    또는 다음과도 동등합니다.

    ```sql
    FROM a NATURAL JOIN b WHERE b.val > 5
    ```

    이 가운데 어느 것을 사용할지는 주로 스타일의 문제입니다. `FROM` 절의 `JOIN` 구문은 SQL 표준에 있지만 다른 SQL 데이터베이스 관리 시스템으로의 이식성은 아마 그만큼 좋지 않을 것입니다. 외부 조인에는 선택의 여지가 없으며, 반드시 `FROM` 절에서 수행해야 합니다. 외부 조인의 `ON`이나 `USING` 절은 `WHERE` 조건과 동등하지 *않습니다*. 최종 결과에서 행을 제거할 뿐만 아니라 (일치하지 않는 입력 행에 대해) 행을 추가하기도 하기 때문입니다.

`WHERE` 절의 몇 가지 예는 다음과 같습니다.

```sql
SELECT ... FROM fdt WHERE c1 > 5

SELECT ... FROM fdt WHERE c1 IN (1, 2, 3)

SELECT ... FROM fdt WHERE c1 IN (SELECT c1 FROM t2)

SELECT ... FROM fdt WHERE c1 IN (SELECT c3 FROM t2 WHERE c2 = fdt.c1 + 10)

SELECT ... FROM fdt WHERE c1 BETWEEN (SELECT c3 FROM t2 WHERE c2 = fdt.c1 + 10) AND 100

SELECT ... FROM fdt WHERE EXISTS (SELECT c1 FROM t2 WHERE c2 > fdt.c1)
```

`fdt`는 `FROM` 절에서 파생된 테이블입니다. `WHERE` 절의 검색 조건을 충족하지 않는 행은 `fdt`에서 제거됩니다. 스칼라 서브쿼리를 값 표현식으로 사용한 점에 주목하세요. 다른 쿼리와 마찬가지로 서브쿼리에도 복잡한 테이블 표현식을 사용할 수 있습니다. 서브쿼리에서 `fdt`를 참조하는 방식에도 주목하세요. `c1`을 `fdt.c1`로 한정하는 것은 `c1`이 서브쿼리의 파생 입력 테이블에 있는 열의 이름이기도 할 때만 필요합니다. 하지만 필요하지 않더라도 열 이름을 한정하면 더 명확해집니다. 이 예제는 외부 쿼리의 열 이름 범위가 내부 쿼리로 확장되는 방식을 보여 줍니다.

## 7.2.3. `GROUP BY`와 `HAVING` 절 {#QUERIES-GROUP}

`WHERE` 필터를 통과한 뒤, 파생된 입력 테이블은 `GROUP BY` 절을 사용한 그룹화와 `HAVING` 절을 사용한 그룹 행 제거를 거칠 수 있습니다.

```text
SELECT select_list
    FROM ...
    [WHERE ...]
    GROUP BY grouping_column_reference [, grouping_column_reference]...
```

[`GROUP BY`](sql-select.md#SQL-GROUPBY) 절은 테이블에서 나열된 모든 열의 값이 같은 행을 그룹으로 묶는 데 사용합니다. 열을 나열하는 순서는 중요하지 않습니다. 그 효과는 공통 값을 가진 각 행 집합을 그룹의 모든 행을 대표하는 하나의 그룹 행으로 결합하는 것입니다. 이렇게 하는 이유는 출력의 중복을 제거하거나 이 그룹에 적용되는 집계를 계산하기 위해서입니다. 예를 들면 다음과 같습니다.

```text
=> SELECT * FROM test1;
 x | y
---+---
 a | 3
 c | 2
 b | 5
 a | 1
(4 rows)

=> SELECT x FROM test1 GROUP BY x;
 x
---
 a
 b
 c
(3 rows)
```

두 번째 쿼리에서는 `SELECT * FROM test1 GROUP BY x`라고 쓸 수 없습니다. 각 그룹과 연결할 수 있는 `y` 열의 값이 하나로 정해지지 않기 때문입니다. 그룹화 기준 열은 각 그룹에서 값이 하나이므로 SELECT 목록에서 참조할 수 있습니다.

일반적으로 테이블이 그룹화되면 `GROUP BY`에 나열되지 않은 열은 집계 표현식에서만 참조할 수 있습니다. 집계 표현식을 사용하는 예는 다음과 같습니다.

```text
=> SELECT x, sum(y) FROM test1 GROUP BY x;
 x | sum
---+-----
 a |   4
 b |   5
 c |   2
(3 rows)
```

여기에서 `sum`은 전체 그룹에 대해 하나의 값을 계산하는 집계 함수입니다. 사용 가능한 집계 함수에 관한 자세한 정보는 [9.22절](functions-aggregate.md)에 있습니다.

!!! tip "Tip"

    집계 표현식 없이 그룹화하면 사실상 열에 있는 고유한 값의 집합을 계산합니다. `DISTINCT` 절([7.3.3절](queries-select-lists.md#QUERIES-DISTINCT) 참고)을 사용해도 같은 결과를 얻을 수 있습니다.

다음은 또 다른 예로, (모든 제품의 총판매액이 아니라) 각 제품의 총판매액을 계산합니다.

```sql
SELECT product_id, p.name, (sum(s.units) * p.price) AS sales
    FROM products p LEFT JOIN sales s USING (product_id)
    GROUP BY product_id, p.name, p.price;
```

이 예제에서 `product_id`, `p.name`, `p.price` 열은 쿼리의 SELECT 목록에서 참조되므로 반드시 `GROUP BY` 절에 있어야 합니다(하지만 아래를 참고하세요). `s.units` 열은 제품의 판매액을 나타내는 집계 표현식(`sum(...)`)에서만 사용되므로 `GROUP BY` 목록에 있을 필요가 없습니다. 쿼리는 각 제품에 대해 그 제품의 모든 판매를 요약한 행을 반환합니다.

예를 들어 `product_id`가 기본 키가 되도록 제품 테이블을 설정했다면, 위의 예제에서는 `product_id`로 그룹화하는 것으로 충분합니다. 이름과 가격이 제품 ID에 *함수적으로 종속*되므로, 각 제품 ID 그룹에 대해 어떤 이름과 가격 값을 반환해야 하는지 모호하지 않기 때문입니다.

엄격한 SQL에서 `GROUP BY`는 원본 테이블의 열로만 그룹화할 수 있지만, PostgreSQL은 이를 확장하여 `GROUP BY`가 SELECT 목록의 열로 그룹화할 수도 있게 합니다. 단순한 열 이름 대신 값 표현식으로 그룹화하는 것도 허용됩니다(하지만 `GROUP BY` 표현식에는 집계 함수나 윈도 함수가 들어갈 수 없습니다).

`GROUP BY`를 사용하여 테이블을 그룹화했지만 특정 그룹에만 관심이 있다면, `WHERE` 절과 매우 비슷하게 `HAVING` 절을 사용하여 결과에서 그룹을 제거할 수 있습니다. 구문은 다음과 같습니다.

```text
SELECT select_list FROM ... [WHERE ...] GROUP BY ... HAVING boolean_expression
```

`HAVING` 절의 표현식은 그룹화된 표현식과 그룹화되지 않은 표현식(반드시 집계 함수를 포함해야 함)을 모두 참조할 수 있습니다.

예를 들면 다음과 같습니다.

```text
=> SELECT x, sum(y) FROM test1 GROUP BY x HAVING sum(y) > 3;
 x | sum
---+-----
 a |   4
 b |   5
(2 rows)

=> SELECT x, sum(y) FROM test1 GROUP BY x HAVING x < 'c';
 x | sum
---+-----
 a |   4
 b |   5
(2 rows)
```

다시 더 현실적인 예를 들면 다음과 같습니다.

```sql
SELECT product_id, p.name, (sum(s.units) * (p.price - p.cost)) AS profit
    FROM products p LEFT JOIN sales s USING (product_id)
    WHERE s.date > CURRENT_DATE - INTERVAL '4 weeks'
    GROUP BY product_id, p.name, p.price, p.cost
    HAVING sum(p.price * s.units) > 5000;
```

위의 예제에서 `WHERE` 절은 그룹화되지 않은 열로 행을 선택하고(표현식은 최근 4주 동안의 판매에 대해서만 참입니다), `HAVING` 절은 총매출이 5000을 넘는 그룹으로 출력을 제한합니다. 집계 표현식이 쿼리의 모든 부분에서 같을 필요는 없다는 점에 유의하세요.

쿼리에 집계 함수 호출이 있지만 `GROUP BY` 절이 없어도 여전히 그룹화가 일어납니다. 결과는 하나의 그룹 행입니다(그 행이 `HAVING`으로 제거되면 행이 전혀 없을 수도 있습니다). 집계 함수 호출이나 `GROUP BY` 절이 없더라도 `HAVING` 절이 있으면 마찬가지입니다.

## 7.2.4. `GROUPING SETS`, `CUBE`, `ROLLUP` {#QUERIES-GROUPING-SETS}

*그룹화 집합*(grouping sets)이라는 개념을 사용하면 위에서 설명한 것보다 더 복잡한 그룹화 작업을 할 수 있습니다. `FROM`과 `WHERE` 절로 선택한 데이터를 지정한 각 그룹화 집합별로 따로 그룹화하고, 단순한 `GROUP BY` 절과 마찬가지로 각 그룹에 대해 집계를 계산한 다음 결과를 반환합니다. 예를 들면 다음과 같습니다.

```text
=> SELECT * FROM items_sold;
 brand | size | sales
-------+------+-------
 Foo   | L    |  10
 Foo   | M    |  20
 Bar   | M    |  15
 Bar   | L    |  5
(4 rows)

=> SELECT brand, size, sum(sales) FROM items_sold GROUP BY GROUPING SETS ((brand), (size), ());
 brand | size | sum
-------+------+-----
 Foo   |      |  30
 Bar   |      |  20
       | L    |  15
       | M    |  35
       |      |  50
(5 rows)
```

`GROUPING SETS`의 각 하위 목록은 0개 이상의 열이나 표현식을 지정할 수 있으며, `GROUP BY` 절에 직접 있는 것과 같은 방식으로 해석됩니다. 빈 그룹화 집합은 모든 행이 하나의 그룹으로 집계됨을 의미합니다(입력 행이 없어도 출력됩니다). 이는 위에서 `GROUP BY` 절이 없는 집계 함수의 경우에 대해 설명한 것과 같습니다.

그룹화 열이나 표현식이 나타나지 않는 그룹화 집합의 결과 행에서는, 그 열이나 표현식에 대한 참조가 null 값으로 대체됩니다. 특정 출력 행이 어느 그룹화에서 나온 것인지 구별하려면 [표 9.67](functions-aggregate.md#FUNCTIONS-GROUPING-TABLE)을 참고하세요.

흔히 사용하는 두 가지 유형의 그룹화 집합을 지정하기 위한 줄임 표기가 제공됩니다. 다음 형식의 절은

```text
ROLLUP ( e1, e2, e3, ... )
```

주어진 표현식 목록과, 빈 목록을 포함한 그 목록의 모든 접두사를 나타냅니다. 따라서 다음과 동등합니다.

```text
GROUPING SETS (
    ( e1, e2, e3, ... ),
    ...
    ( e1, e2 ),
    ( e1 ),
    ( )
)
```

이는 부서별, 사업부별, 회사 전체의 급여 총액처럼 계층적 데이터를 분석하는 데 흔히 사용합니다.

다음 형식의 절은

```text
CUBE ( e1, e2, ... )
```

주어진 목록과 그 가능한 모든 부분 집합(즉, 멱집합)을 나타냅니다. 따라서 다음은

```text
CUBE ( a, b, c )
```

다음과 동등합니다.

```text
GROUPING SETS (
    ( a, b, c ),
    ( a, b    ),
    ( a,    c ),
    ( a       ),
    (    b, c ),
    (    b    ),
    (       c ),
    (         )
)
```

`CUBE`나 `ROLLUP` 절의 개별 요소는 개별 표현식이거나 괄호로 묶은 요소의 하위 목록일 수 있습니다. 후자의 경우 개별 그룹화 집합을 생성할 때 하위 목록을 하나의 단위로 취급합니다. 예를 들면 다음과 같습니다.

```text
CUBE ( (a, b), (c, d) )
```

다음과 동등합니다.

```text
GROUPING SETS (
    ( a, b, c, d ),
    ( a, b       ),
    (       c, d ),
    (            )
)
```

그리고 다음은

```text
ROLLUP ( a, (b, c), d )
```

다음과 동등합니다.

```text
GROUPING SETS (
    ( a, b, c, d ),
    ( a, b, c    ),
    ( a          ),
    (            )
)
```

`CUBE`와 `ROLLUP` 구성은 `GROUP BY` 절에서 직접 사용하거나 `GROUPING SETS` 절 안에 중첩하여 사용할 수 있습니다. 한 `GROUPING SETS` 절을 다른 절 안에 중첩하면, 안쪽 절의 모든 요소를 바깥쪽 절에 직접 쓴 것과 효과가 같습니다.

하나의 `GROUP BY` 절에 여러 그룹화 항목을 지정하면 최종 그룹화 집합 목록은 개별 항목의 데카르트 곱이 됩니다. 예를 들면 다음과 같습니다.

```text
GROUP BY a, CUBE (b, c), GROUPING SETS ((d), (e))
```

다음과 동등합니다.

```text
GROUP BY GROUPING SETS (
    (a, b, c, d), (a, b, c, e),
    (a, b, d),    (a, b, e),
    (a, c, d),    (a, c, e),
    (a, d),       (a, e)
)
```

여러 그룹화 항목을 함께 지정하면 최종 그룹화 집합에 중복이 있을 수 있습니다. 예를 들면 다음과 같습니다.

```text
GROUP BY ROLLUP (a, b), ROLLUP (a, c)
```

다음과 동등합니다.

```text
GROUP BY GROUPING SETS (
    (a, b, c),
    (a, b),
    (a, b),
    (a, c),
    (a),
    (a),
    (a, c),
    (a),
    ()
)
```

이러한 중복이 바람직하지 않다면 `GROUP BY`에 직접 `DISTINCT` 절을 사용하여 제거할 수 있습니다. 따라서 다음은

```text
GROUP BY DISTINCT ROLLUP (a, b), ROLLUP (a, c)
```

다음과 동등합니다.

```text
GROUP BY GROUPING SETS (
    (a, b, c),
    (a, b),
    (a, c),
    (a),
    ()
)
```

이는 `SELECT DISTINCT`를 사용하는 것과 다릅니다. 출력 행에 여전히 중복이 있을 수 있기 때문입니다. 그룹화되지 않은 열에 NULL이 있으면, 같은 열이 그룹화될 때 사용되는 NULL과 구별할 수 없습니다.

!!! note "Note"

    `(a, b)` 구성은 보통 표현식에서 [행 생성자](sql-expressions.md#SQL-SYNTAX-ROW-CONSTRUCTORS)로 인식됩니다. `GROUP BY` 절 안에서는 표현식의 최상위 수준에 이것이 적용되지 않으며, `(a, b)`는 위에서 설명한 것처럼 표현식 목록으로 구문 분석됩니다. 어떤 이유로든 그룹화 표현식에 행 생성자가 *필요*하다면 `ROW(a, b)`를 사용하세요.

## 7.2.5. 윈도 함수 처리 {#QUERIES-WINDOW}

쿼리에 윈도 함수([3.5절](tutorial-window.md), [9.23절](functions-window.md), [4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS) 참고)가 있으면, 이 함수는 모든 그룹화, 집계, `HAVING` 필터링이 수행된 후에 평가됩니다. 즉 쿼리가 집계, `GROUP BY` 또는 `HAVING`을 사용하면 윈도 함수가 보는 행은 `FROM`/`WHERE`에서 나온 원래 테이블 행이 아니라 그룹 행입니다.

여러 윈도 함수를 사용할 때, 윈도 정의에서 동등한 `PARTITION BY`와 `ORDER BY` 절을 가진 모든 윈도 함수는 `ORDER BY`가 순서를 고유하게 결정하지 않더라도 같은 순서의 입력 행을 보는 것이 보장됩니다. 하지만 `PARTITION BY`나 `ORDER BY` 지정이 다른 함수의 평가에 대해서는 아무런 보장이 없습니다. (이런 경우 보통 윈도 함수 평가 단계 사이에 정렬 단계가 필요하며, 정렬은 자신의 `ORDER BY`가 동등하다고 보는 행의 순서를 보존한다고 보장되지 않습니다.)

현재 윈도 함수는 항상 미리 정렬된 데이터가 필요하므로, 쿼리 출력은 윈도 함수의 `PARTITION BY`/`ORDER BY` 절 가운데 하나에 따라 정렬됩니다. 하지만 이에 의존하는 것은 권장하지 않습니다. 결과가 특정한 방식으로 정렬되게 하려면 명시적인 최상위 `ORDER BY` 절을 사용하세요.
