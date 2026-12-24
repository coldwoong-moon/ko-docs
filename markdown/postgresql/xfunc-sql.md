<!-- 원문: https://www.postgresql.org/docs/19/xfunc-sql.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.5. 질의 언어(SQL) 함수 {#XFUNC-SQL}

SQL 함수는 임의의 SQL 문 목록을 실행하고 목록의 마지막 쿼리 결과를 반환합니다. 단순한(집합이 아닌) 경우 마지막 쿼리 결과의 첫 번째 행이 반환됩니다. (`ORDER BY`를 사용하지 않으면 여러 행으로 된 결과의 "첫 번째 행"은 명확하게 정의되지 않는다는 점을 기억하세요.) 마지막 쿼리가 행을 전혀 반환하지 않으면 null 값이 반환됩니다.

또는 함수의 반환 타입을 `SETOF sometype`으로 지정하거나, 이와 동등하게 `RETURNS TABLE(columns)`로 선언하여 SQL 함수가 집합(즉 여러 행)을 반환하도록 선언할 수 있습니다. 이 경우 마지막 쿼리 결과의 모든 행이 반환됩니다. 자세한 내용은 아래에 나옵니다.

SQL 함수의 본문은 세미콜론으로 구분된 SQL 문의 목록이어야 합니다. 마지막 문 뒤의 세미콜론은 선택 사항입니다. 함수가 `void`를 반환하도록 선언되지 않았다면 마지막 문은 `SELECT`이거나, `RETURNING` 절이 있는 `INSERT`, `UPDATE`, `DELETE`, `MERGE`여야 합니다.

SQL 언어의 모든 명령 모음을 함께 묶어 함수로 정의할 수 있습니다. 명령에는 `SELECT` 쿼리 외에 데이터 수정 쿼리(`INSERT`, `UPDATE`, `DELETE`, `MERGE`)와 다른 SQL 명령이 포함될 수 있습니다. (SQL 함수에서는 `COMMIT`, `SAVEPOINT`와 같은 트랜잭션 제어 명령과 `VACUUM`과 같은 일부 유틸리티 명령을 사용할 수 없습니다.) 하지만 마지막 명령은 `SELECT`이거나, 함수의 반환 타입으로 지정된 것을 반환하는 `RETURNING` 절이 있어야 합니다. 또는 동작을 수행하지만 반환할 유용한 값이 없는 SQL 함수를 정의하려면 `void`를 반환하는 것으로 정의할 수 있습니다. 예를 들어 다음 함수는 `emp` 테이블에서 급여가 음수인 행을 제거합니다.

```text
CREATE FUNCTION clean_emp() RETURNS void AS '
    DELETE FROM emp
        WHERE salary < 0;
' LANGUAGE SQL;

SELECT clean_emp();

 clean_emp
-----------

(1 row)
```

이것을 프로시저로 작성하여 반환 타입 문제를 피할 수도 있습니다. 예를 들면 다음과 같습니다.

```text
CREATE PROCEDURE clean_emp() AS '
    DELETE FROM emp
        WHERE salary < 0;
' LANGUAGE SQL;

CALL clean_emp();
```

이와 같은 단순한 경우에는 `void`를 반환하는 함수와 프로시저의 차이가 대부분 스타일의 문제입니다. 하지만 프로시저는 트랜잭션 제어와 같이 함수에서 사용할 수 없는 추가 기능을 제공합니다. 또한 프로시저는 SQL 표준이지만 `void`를 반환하는 것은 PostgreSQL 확장입니다.

`CREATE FUNCTION` 명령의 구문에서는 함수 본문을 문자열 상수로 작성해야 합니다. 보통 문자열 상수에 달러 인용([4.1.2.4절](sql-syntax-lexical.md#SQL-SYNTAX-DOLLAR-QUOTING) 참고)을 사용하는 것이 가장 편리합니다. 작은따옴표로 묶는 일반 문자열 상수 구문을 사용하기로 하면, 함수 본문에서 작은따옴표(`'`)와 백슬래시(`\`)를 (이스케이프 문자열 구문을 가정하면) 두 번씩 써야 합니다([4.1.2.1절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS) 참고).

## 36.5.1. SQL 함수의 인수 {#XFUNC-SQL-FUNCTION-ARGUMENTS}

SQL 함수의 인수는 함수 본문에서 이름이나 번호를 사용하여 참조할 수 있습니다. 두 방법의 예는 아래에 나옵니다.

이름을 사용하려면 함수 인수를 이름이 있는 것으로 선언한 다음 함수 본문에 그 이름을 쓰면 됩니다. 인수 이름이 함수 안의 현재 SQL 명령에 있는 열 이름과 같으면 열 이름이 우선합니다. 이를 재정의하려면 인수 이름을 함수 자체의 이름으로 한정하세요. 즉 `function_name.argument_name`과 같이 씁니다. (이것이 한정된 열 이름과 충돌하면 이번에도 열 이름이 우선합니다. SQL 명령 안에서 테이블에 다른 별칭을 선택하여 모호함을 피할 수 있습니다.)

이전의 숫자 방식에서는 `$n` 구문을 사용하여 인수를 참조합니다. `$1`은 첫 번째 입력 인수를, `$2`는 두 번째 입력 인수를 가리키며, 그다음도 마찬가지입니다. 이 방식은 해당 인수가 이름과 함께 선언되었는지와 관계없이 동작합니다.

인수가 복합 타입이면 `argname.fieldname`이나 `$1.fieldname`과 같은 점 표기법을 사용하여 인수의 어트리뷰트에 접근할 수 있습니다. 이 경우에도 인수 이름을 사용하는 형식이 모호하지 않게 하려면 인수의 이름을 함수 이름으로 한정해야 할 수 있습니다.

SQL 함수 인수는 식별자가 아니라 데이터 값으로만 사용할 수 있습니다. 따라서 예를 들어 다음은 타당합니다.

```sql
INSERT INTO mytable VALUES ($1);
```

하지만 다음은 동작하지 않습니다.

```sql
INSERT INTO $1 VALUES (42);
```

!!! note "Note"

    이름을 사용하여 SQL 함수 인수를 참조하는 기능은 PostgreSQL 9.2에서 추가되었습니다. 더 오래된 서버에서 사용할 함수는 `$n` 표기법을 사용해야 합니다.

## 36.5.2. 기본 타입에 대한 SQL 함수 {#XFUNC-SQL-BASE-FUNCTIONS}

가능한 가장 단순한 SQL 함수는 인수가 없고 `integer`와 같은 기본 타입을 반환합니다.

```text
CREATE FUNCTION one() RETURNS integer AS $$
    SELECT 1 AS result;
$$ LANGUAGE SQL;

-- Alternative syntax for string literal:
CREATE FUNCTION one() RETURNS integer AS '
    SELECT 1 AS result;
' LANGUAGE SQL;

SELECT one();

 one
-----
   1
```

함수 본문 안에서 함수의 결과에 대한 열 별칭(이름은 `result`)을 정의했지만, 이 열 별칭은 함수 밖에서 보이지 않는다는 점에 주목하세요. 그래서 결과의 레이블이 `result`가 아니라 `one`입니다.

기본 타입을 인수로 받는 SQL 함수를 정의하는 것도 거의 마찬가지로 쉽습니다.

```text
CREATE FUNCTION add_em(x integer, y integer) RETURNS integer AS $$
    SELECT x + y;
$$ LANGUAGE SQL;

SELECT add_em(1, 2) AS answer;

 answer
--------
      3
```

또는 인수의 이름을 생략하고 번호를 사용할 수도 있습니다.

```text
CREATE FUNCTION add_em(integer, integer) RETURNS integer AS $$
    SELECT $1 + $2;
$$ LANGUAGE SQL;

SELECT add_em(1, 2) AS answer;

 answer
--------
      3
```

다음은 은행 계좌에서 출금하는 데 사용할 수 있는 좀 더 유용한 함수입니다.

```sql
CREATE FUNCTION tf1 (accountno integer, debit numeric) RETURNS numeric AS $$
    UPDATE bank
        SET balance = balance - debit
        WHERE accountno = tf1.accountno;
    SELECT 1;
$$ LANGUAGE SQL;
```

사용자는 다음과 같이 이 함수를 실행하여 계좌 17에서 $100.00를 출금할 수 있습니다.

```sql
SELECT tf1(17, 100.0);
```

이 예제에서는 첫 번째 인수의 이름으로 `accountno`를 선택했지만, 이는 `bank` 테이블에 있는 열의 이름과 같습니다. `UPDATE` 명령 안에서 `accountno`는 열 `bank.accountno`를 가리키므로, 인수를 가리키려면 `tf1.accountno`를 사용해야 합니다. 물론 인수에 다른 이름을 사용하여 이를 피할 수도 있습니다.

실제로는 함수에서 상수 1보다 더 유용한 결과를 원할 것이므로, 다음과 같은 정의가 더 그럴듯합니다.

```sql
CREATE FUNCTION tf1 (accountno integer, debit numeric) RETURNS numeric AS $$
    UPDATE bank
        SET balance = balance - debit
        WHERE accountno = tf1.accountno;
    SELECT balance FROM bank WHERE accountno = tf1.accountno;
$$ LANGUAGE SQL;
```

이 함수는 잔액을 조정하고 새 잔액을 반환합니다. `RETURNING`을 사용하여 같은 작업을 한 명령으로 수행할 수 있습니다.

```sql
CREATE FUNCTION tf1 (accountno integer, debit numeric) RETURNS numeric AS $$
    UPDATE bank
        SET balance = balance - debit
        WHERE accountno = tf1.accountno
    RETURNING balance;
$$ LANGUAGE SQL;
```

SQL 함수의 마지막 `SELECT`나 `RETURNING` 절이 함수에 선언된 결과 타입을 정확히 반환하지 않으면, PostgreSQL은 암시적 캐스트나 할당 캐스트로 가능한 경우 값을 필요한 타입으로 자동으로 캐스트합니다. 그렇지 않으면 명시적 캐스트를 작성해야 합니다. 예를 들어 앞의 `add_em` 함수가 대신 `float8` 타입을 반환하기를 원한다고 가정해 보겠습니다. 다음과 같이 쓰면 충분합니다.

```sql
CREATE FUNCTION add_em(integer, integer) RETURNS float8 AS $$
    SELECT $1 + $2;
$$ LANGUAGE SQL;
```

`integer` 합계를 암시적으로 `float8`로 캐스트할 수 있기 때문입니다. (캐스트에 관한 자세한 내용은 [10장](typeconv.md)이나 [CREATE CAST](sql-createcast.md)를 참고하세요.)

## 36.5.3. 복합 타입에 대한 SQL 함수 {#XFUNC-SQL-COMPOSITE-FUNCTIONS}

복합 타입의 인수를 받는 함수를 작성할 때는 어떤 인수를 원하는지뿐만 아니라 그 인수의 어떤 어트리뷰트(필드)를 원하는지도 지정해야 합니다. 예를 들어 `emp`가 직원 데이터가 들어 있는 테이블이고, 따라서 테이블의 각 행에 대한 복합 타입의 이름이기도 하다고 가정해 보겠습니다. 다음은 어떤 사람의 급여를 두 배로 하면 얼마가 되는지 계산하는 함수 `double_salary`입니다.

```text
CREATE TABLE emp (
    name        text,
    salary      numeric,
    age         integer,
    cubicle     point
);

INSERT INTO emp VALUES ('Bill', 4200, 45, '(2,1)');

CREATE FUNCTION double_salary(emp) RETURNS numeric AS $$
    SELECT $1.salary * 2 AS salary;
$$ LANGUAGE SQL;

SELECT name, double_salary(emp.*) AS dream
    FROM emp
    WHERE emp.cubicle ~= point '(2,1)';

 name | dream
------+-------
 Bill |  8400
```

인수 행 값에서 한 필드를 선택하기 위해 `$1.salary` 구문을 사용한다는 점에 주목하세요. 또한 호출하는 `SELECT` 명령이 `table_name.*`를 사용하여 테이블의 현재 행 전체를 복합 값으로 선택하는 방식에도 주목하세요. 다음과 같이 테이블 이름만 사용하여 테이블 행을 참조할 수도 있습니다.

```text
SELECT name, double_salary(emp) AS dream
    FROM emp
    WHERE emp.cubicle ~= point '(2,1)';
```

하지만 이 용법은 혼동하기 쉬우므로 사용이 권장되지 않습니다. (테이블 행의 복합 값에 대한 이 두 표기법에 관한 자세한 내용은 [8.16.5절](rowtypes.md#ROWTYPES-USAGE)을 참고하세요.)

복합 인수 값을 즉석에서 구성하는 것이 편리할 때가 있습니다. `ROW` 구문으로 이렇게 할 수 있습니다. 예를 들어 함수에 전달하는 데이터를 다음과 같이 조정할 수 있습니다.

```text
SELECT name, double_salary(ROW(name, salary*1.1, age, cubicle)) AS dream
    FROM emp;
```

복합 타입을 반환하는 함수를 만들 수도 있습니다. 다음은 단일 `emp` 행을 반환하는 함수의 예입니다.

```sql
CREATE FUNCTION new_emp() RETURNS emp AS $$
    SELECT text 'None' AS name,
        1000.0 AS salary,
        25 AS age,
        point '(2,2)' AS cubicle;
$$ LANGUAGE SQL;
```

이 예제에서는 각 어트리뷰트를 상수 값으로 지정했지만, 이 상수 대신 어떤 계산이든 사용할 수 있습니다.

이 함수의 정의에 관한 두 가지 중요한 점에 주목하세요.

-   쿼리의 선택 목록 순서는 복합 타입에 열이 나타나는 순서와 정확히 같아야 합니다. (위에서 한 것처럼 열에 이름을 붙이는 것은 시스템에는 의미가 없습니다.)

-   각 표현식의 타입을 복합 타입의 해당 열의 타입으로 캐스트할 수 있어야 합니다. 그렇지 않으면 다음과 같은 오류가 발생합니다.

    ```text

    ERROR:  return type mismatch in function declared to return emp
    DETAIL:  Final statement returns text instead of point at column 4.
    ```

    기본 타입의 경우와 마찬가지로 시스템은 명시적 캐스트를 자동으로 삽입하지 않으며, 암시적 캐스트나 할당 캐스트만 삽입합니다.

같은 함수를 정의하는 다른 방법은 다음과 같습니다.

```sql
CREATE FUNCTION new_emp() RETURNS emp AS $$
    SELECT ROW('None', 1000.0, 25, '(2,2)')::emp;
$$ LANGUAGE SQL;
```

여기서는 올바른 복합 타입의 열 하나만 반환하는 `SELECT`를 작성했습니다. 이 상황에서 정말로 더 나은 것은 아니지만, 일부 경우에는 편리한 대안입니다. 예를 들어 원하는 복합 값을 반환하는 다른 함수를 호출하여 결과를 계산해야 하는 경우가 그렇습니다. 또 다른 예로, 일반 복합 타입이 아니라 복합 타입에 대한 도메인을 반환하는 함수를 작성하려는 경우에는 전체 행 결과의 강제 변환을 일으킬 방법이 없으므로 항상 단일 열을 반환하는 것으로 작성해야 합니다.

이 함수를 값 표현식에 사용하여 직접 호출하거나

```text
SELECT new_emp();

         new_emp
--------------------------
 (None,1000.0,25,"(2,2)")
```

테이블 함수로 호출할 수 있습니다.

```text
SELECT * FROM new_emp();

 name | salary | age | cubicle
------+--------+-----+---------
 None | 1000.0 |  25 | (2,2)
```

두 번째 방법은 [36.5.8절](#XFUNC-SQL-TABLE-FUNCTIONS)에서 더 자세히 설명합니다.

복합 타입을 반환하는 함수를 사용할 때 그 결과에서 필드(어트리뷰트) 하나만 원할 수 있습니다. 다음과 같은 구문으로 그렇게 할 수 있습니다.

```text
SELECT (new_emp()).name;

 name
------
 None
```

파서가 혼동하지 않도록 추가 괄호가 필요합니다. 괄호 없이 시도하면 다음과 같은 결과가 나옵니다.

```text
SELECT new_emp().name;
ERROR:  syntax error at or near "."
LINE 1: SELECT new_emp().name;
                        ^
```

또 다른 방법은 어트리뷰트를 추출하는 데 함수 표기법을 사용하는 것입니다.

```text
SELECT name(new_emp());

 name
------
 None
```

[8.16.5절](rowtypes.md#ROWTYPES-USAGE)에 설명된 것처럼 필드 표기법과 함수 표기법은 동등합니다.

복합 타입을 반환하는 함수를 사용하는 또 다른 방법은 올바른 행 타입을 입력으로 받는 다른 함수에 결과를 전달하는 것입니다.

```text
CREATE FUNCTION getname(emp) RETURNS text AS $$
    SELECT $1.name;
$$ LANGUAGE SQL;

SELECT getname(new_emp());
 getname
---------
 None
(1 row)
```

## 36.5.4. 출력 매개변수가 있는 SQL 함수 {#XFUNC-OUTPUT-PARAMETERS}

함수의 결과를 설명하는 다른 방법은 다음 예제처럼 *출력 매개변수*로 정의하는 것입니다.

```text
CREATE FUNCTION add_em (IN x int, IN y int, OUT sum int)
AS 'SELECT x + y'
LANGUAGE SQL;

SELECT add_em(3,7);
 add_em
--------
     10
(1 row)
```

이것은 [36.5.2절](#XFUNC-SQL-BASE-FUNCTIONS)에 나온 `add_em` 버전과 본질적으로 다르지 않습니다. 출력 매개변수의 진정한 가치는 여러 열을 반환하는 함수를 정의하는 편리한 방법을 제공한다는 것입니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION sum_n_product (x int, y int, OUT sum int, OUT product int)
AS 'SELECT x + y, x * y'
LANGUAGE SQL;

 SELECT * FROM sum_n_product(11,42);
 sum | product
-----+---------
  53 |     462
(1 row)
```

여기서 본질적으로 일어난 일은 함수의 결과에 대한 익명 복합 타입을 만든 것입니다. 위 예제의 최종 결과는 다음과 같습니다.

```text
CREATE TYPE sum_prod AS (sum int, product int);

CREATE FUNCTION sum_n_product (int, int) RETURNS sum_prod
AS 'SELECT $1 + $2, $1 * $2'
LANGUAGE SQL;
```

하지만 별도의 복합 타입 정의에 신경 쓰지 않아도 되는 것이 편리할 때가 많습니다. 출력 매개변수에 붙인 이름은 단순한 장식이 아니라 익명 복합 타입의 열 이름을 결정한다는 점에 주목하세요. (출력 매개변수의 이름을 생략하면 시스템이 스스로 이름을 선택합니다.)

SQL에서 그러한 함수를 호출할 때 출력 매개변수는 호출 인수 목록에 포함되지 않는다는 점에 주목하세요. PostgreSQL이 입력 매개변수만 함수의 호출 시그니처를 정의하는 것으로 간주하기 때문입니다. 이는 함수를 삭제하는 것과 같은 목적으로 함수를 참조할 때도 입력 매개변수만 중요하다는 뜻입니다. 위 함수는 다음 가운데 어느 것으로든 삭제할 수 있습니다.

```text
DROP FUNCTION sum_n_product (x int, y int, OUT sum int, OUT product int);
DROP FUNCTION sum_n_product (int, int);
```

매개변수는 `IN`(기본값), `OUT`, `INOUT`, `VARIADIC`으로 표시할 수 있습니다. `INOUT` 매개변수는 입력 매개변수(호출 인수 목록의 일부)와 출력 매개변수(결과 레코드 타입의 일부)의 역할을 모두 합니다. `VARIADIC` 매개변수는 입력 매개변수이지만 아래에 설명된 것처럼 특별하게 취급됩니다.

## 36.5.5. 출력 매개변수가 있는 SQL 프로시저 {#XFUNC-OUTPUT-PARAMETERS-PROC}

출력 매개변수는 프로시저에서도 지원되지만 함수와는 조금 다르게 동작합니다. `CALL` 명령에서는 출력 매개변수를 인수 목록에 포함해야 합니다. 예를 들어 앞에 나온 은행 계좌 출금 루틴을 다음과 같이 작성할 수 있습니다.

```sql
CREATE PROCEDURE tp1 (accountno integer, debit numeric, OUT new_balance numeric) AS $$
    UPDATE bank
        SET balance = balance - debit
        WHERE accountno = tp1.accountno
    RETURNING balance;
$$ LANGUAGE SQL;
```

이 프로시저를 호출하려면 `OUT` 매개변수에 대응하는 인수를 포함해야 합니다. 관례상 `NULL`을 씁니다.

```sql
CALL tp1(17, 100.0, NULL);
```

다른 것을 쓰면, 입력 매개변수와 마찬가지로 매개변수에 선언된 타입으로 암시적으로 강제 변환할 수 있는 표현식이어야 합니다. 하지만 그러한 표현식은 평가되지 않는다는 점에 유의하세요.

PL/pgSQL에서 프로시저를 호출할 때는 `NULL`을 쓰는 대신 프로시저의 출력을 받을 변수를 써야 합니다. 자세한 내용은 [41.6.3절](plpgsql-control-structures.md#PLPGSQL-STATEMENTS-CALLING-PROCEDURE)을 참고하세요.

## 36.5.6. 가변 개수의 인수를 받는 SQL 함수 {#XFUNC-SQL-VARIADIC-FUNCTIONS}

모든 "선택적" 인수의 데이터 타입이 같으면 SQL 함수가 가변 개수의 인수를 받도록 선언할 수 있습니다. 선택적 인수는 배열로 함수에 전달됩니다. 마지막 매개변수를 `VARIADIC`으로 표시하여 함수를 선언하며, 이 매개변수는 배열 타입으로 선언해야 합니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION mleast(VARIADIC arr numeric[]) RETURNS numeric AS $$
    SELECT min($1[i]) FROM generate_subscripts($1, 1) g(i);
$$ LANGUAGE SQL;

SELECT mleast(10, -1, 5, 4.4);
 mleast
--------
     -1
(1 row)
```

사실상 `VARIADIC` 위치와 그 이후에 있는 모든 실제 인수가, 다음과 같이 쓴 것처럼 1차원 배열로 모아집니다.

```text
SELECT mleast(ARRAY[10, -1, 5, 4.4]);    -- doesn't work
```

하지만 실제로 그렇게 쓸 수는 없습니다. 적어도 그렇게 쓰면 이 함수 정의와 일치하지 않습니다. `VARIADIC`으로 표시된 매개변수는 자신의 타입이 아니라 그 요소 타입이 하나 이상 나타나는 것과 일치합니다.

이미 구성된 배열을 가변 인수 함수에 전달할 수 있으면 유용할 때가 있습니다. 이는 한 가변 인수 함수가 자신의 배열 매개변수를 다른 가변 인수 함수에 넘기려고 할 때 특히 편리합니다. 또한 이것은 신뢰할 수 없는 사용자가 객체를 만들도록 허용하는 스키마에 있는 가변 인수 함수를 호출하는 유일하게 안전한 방법입니다. [10.3절](typeconv-func.md)을 참고하세요. 호출에서 `VARIADIC`을 지정하여 이렇게 할 수 있습니다.

```text
SELECT mleast(VARIADIC ARRAY[10, -1, 5, 4.4]);
```

이렇게 하면 함수의 가변 인수 매개변수가 그 요소 타입으로 확장되지 않으므로 배열 인수 값이 정상적으로 일치할 수 있습니다. `VARIADIC`은 함수 호출의 마지막 실제 인수에만 붙일 수 있습니다.

호출에서 `VARIADIC`을 지정하는 것은 가변 인수 함수에 빈 배열을 전달하는 유일한 방법이기도 합니다. 예를 들면 다음과 같습니다.

```text
SELECT mleast(VARIADIC ARRAY[]::numeric[]);
```

가변 인수 매개변수는 적어도 하나의 실제 인수와 일치해야 하므로 단순히 `SELECT mleast()`라고 쓰면 동작하지 않습니다. (그러한 호출을 허용하려면 이름이 역시 `mleast`이고 매개변수가 없는 두 번째 함수를 정의할 수 있습니다.)

가변 인수 매개변수에서 생성된 배열 요소 매개변수는 자체 이름이 없는 것으로 취급됩니다. 이는 `VARIADIC`을 지정하는 경우를 제외하면 이름 있는 인수([4.3절](sql-syntax-calling-funcs.md))를 사용하여 가변 인수 함수를 호출할 수 없다는 뜻입니다. 예를 들어 다음은 동작합니다.

```text
SELECT mleast(VARIADIC arr => ARRAY[10, -1, 5, 4.4]);
```

하지만 다음은 동작하지 않습니다.

```text
SELECT mleast(arr => 10);
SELECT mleast(arr => ARRAY[10, -1, 5, 4.4]);
```

## 36.5.7. 인수에 기본값이 있는 SQL 함수 {#XFUNC-SQL-PARAMETER-DEFAULTS}

일부 또는 모든 입력 인수에 기본값을 지정하여 함수를 선언할 수 있습니다. 함수를 호출할 때 실제 인수의 개수가 부족하면 기본값이 삽입됩니다. 인수는 실제 인수 목록의 끝에서만 생략할 수 있으므로, 기본값이 있는 매개변수 뒤의 모든 매개변수에도 기본값이 있어야 합니다. (이름 있는 인수 표기법을 사용하면 이 제한을 완화할 수 있지만, 위치 인수 표기법이 합리적으로 동작하도록 여전히 강제됩니다.) 사용 여부와 관계없이 이 기능 때문에, 일부 사용자가 다른 사용자를 신뢰하지 않는 데이터베이스에서 함수를 호출할 때는 예방 조치가 필요합니다. [10.3절](typeconv-func.md)을 참고하세요.

예를 들면 다음과 같습니다.

```text
CREATE FUNCTION foo(a int, b int DEFAULT 2, c int DEFAULT 3)
RETURNS int
LANGUAGE SQL
AS $$
    SELECT $1 + $2 + $3;
$$;

SELECT foo(10, 20, 30);
 foo
-----
  60
(1 row)

SELECT foo(10, 20);
 foo
-----
  33
(1 row)

SELECT foo(10);
 foo
-----
  15
(1 row)

SELECT foo();  -- fails since there is no default for the first argument
ERROR:  function foo() does not exist
```

키워드 `DEFAULT` 대신 `=` 기호를 사용할 수도 있습니다.

## 36.5.8. 테이블 소스로 사용하는 SQL 함수 {#XFUNC-SQL-TABLE-FUNCTIONS}

모든 SQL 함수는 쿼리의 `FROM` 절에 사용할 수 있지만, 이는 복합 타입을 반환하는 함수에 특히 유용합니다. 함수가 기본 타입을 반환하도록 정의되어 있으면 테이블 함수는 열이 하나인 테이블을 만듭니다. 함수가 복합 타입을 반환하도록 정의되어 있으면 테이블 함수는 복합 타입의 각 어트리뷰트마다 열을 하나씩 만듭니다.

다음은 예제입니다.

```text
CREATE TABLE foo (fooid int, foosubid int, fooname text);
INSERT INTO foo VALUES (1, 1, 'Joe');
INSERT INTO foo VALUES (1, 2, 'Ed');
INSERT INTO foo VALUES (2, 1, 'Mary');

CREATE FUNCTION getfoo(int) RETURNS foo AS $$
    SELECT * FROM foo WHERE fooid = $1;
$$ LANGUAGE SQL;

SELECT *, upper(fooname) FROM getfoo(1) AS t1;

 fooid | foosubid | fooname | upper
-------+----------+---------+-------
     1 |        1 | Joe     | JOE
(1 row)
```

예제에서 보듯이 함수 결과의 열을 일반 테이블의 열인 것처럼 똑같이 다룰 수 있습니다.

함수에서 행을 하나만 얻었다는 점에 유의하세요. `SETOF`를 사용하지 않았기 때문입니다. 이에 관해서는 다음 절에서 설명합니다.

## 36.5.9. 집합을 반환하는 SQL 함수 {#XFUNC-SQL-FUNCTIONS-RETURNING-SET}

SQL 함수가 `SETOF sometype`을 반환하도록 선언되면 함수의 마지막 쿼리가 끝까지 실행되고, 쿼리가 출력하는 각 행이 결과 집합의 요소로 반환됩니다.

이 기능은 보통 `FROM` 절에서 함수를 호출할 때 사용합니다. 이 경우 함수가 반환하는 각 행은 쿼리가 보는 테이블의 행이 됩니다. 예를 들어 테이블 `foo`의 내용이 위와 같다고 가정하고 다음과 같이 실행하면

```sql
CREATE FUNCTION getfoo(int) RETURNS SETOF foo AS $$
    SELECT * FROM foo WHERE fooid = $1;
$$ LANGUAGE SQL;

SELECT * FROM getfoo(1) AS t1;
```

다음과 같은 결과를 얻습니다.

```text
 fooid | foosubid | fooname
-------+----------+---------
     1 |        1 | Joe
     1 |        2 | Ed
(2 rows)
```

다음과 같이 출력 매개변수로 정의된 열이 있는 여러 행을 반환할 수도 있습니다.

```text
CREATE TABLE tab (y int, z int);
INSERT INTO tab VALUES (1, 2), (3, 4), (5, 6), (7, 8);

CREATE FUNCTION sum_n_product_with_tab (x int, OUT sum int, OUT product int)
RETURNS SETOF record
AS $$
    SELECT $1 + tab.y, $1 * tab.y FROM tab;
$$ LANGUAGE SQL;

SELECT * FROM sum_n_product_with_tab(10);
 sum | product
-----+---------
  11 |      10
  13 |      30
  15 |      50
  17 |      70
(4 rows)
```

여기서 핵심은 함수가 행을 하나가 아니라 여러 개 반환함을 나타내기 위해 `RETURNS SETOF record`라고 써야 한다는 것입니다. 출력 매개변수가 하나뿐이면 `record` 대신 그 매개변수의 타입을 쓰세요.

테이블이나 서브쿼리의 연속된 행에서 각 호출의 매개변수를 가져와, 집합 반환 함수를 여러 번 호출하여 쿼리의 결과를 구성하는 것이 유용한 경우가 많습니다. 이렇게 하는 데 선호되는 방법은 [7.2.1.5절](queries-table-expressions.md#QUERIES-LATERAL)에 설명된 `LATERAL` 키워드를 사용하는 것입니다. 다음은 집합 반환 함수를 사용하여 트리 구조의 요소를 열거하는 예입니다.

```text
SELECT * FROM nodes;
   name    | parent
-----------+--------
 Top       |
 Child1    | Top
 Child2    | Top
 Child3    | Top
 SubChild1 | Child1
 SubChild2 | Child1
(6 rows)

CREATE FUNCTION listchildren(text) RETURNS SETOF text AS $$
    SELECT name FROM nodes WHERE parent = $1
$$ LANGUAGE SQL STABLE;

SELECT * FROM listchildren('Top');
 listchildren
--------------
 Child1
 Child2
 Child3
(3 rows)

SELECT name, child FROM nodes, LATERAL listchildren(name) AS child;
  name  |   child
--------+-----------
 Top    | Child1
 Top    | Child2
 Top    | Child3
 Child1 | SubChild1
 Child1 | SubChild2
(5 rows)
```

이 예제는 단순한 조인으로 할 수 없는 일을 하는 것은 아니지만, 더 복잡한 계산에서는 작업의 일부를 함수에 넣을 수 있는 것이 상당히 편리할 수 있습니다.

집합을 반환하는 함수는 쿼리의 선택 목록에서도 호출할 수 있습니다. 쿼리가 자체적으로 생성하는 각 행마다 집합 반환 함수가 호출되고, 함수 결과 집합의 각 요소마다 출력 행이 생성됩니다. 앞의 예제는 다음과 같은 쿼리로도 할 수 있습니다.

```text
SELECT listchildren('Top');
 listchildren
--------------
 Child1
 Child2
 Child3
(3 rows)

SELECT name, listchildren(name) FROM nodes;
  name  | listchildren
--------+--------------
 Top    | Child1
 Top    | Child2
 Top    | Child3
 Child1 | SubChild1
 Child1 | SubChild2
(5 rows)
```

마지막 `SELECT`에서 `Child2`, `Child3` 등에 대한 출력 행이 나타나지 않는다는 점에 주목하세요. `listchildren`이 그 인수들에 대해 빈 집합을 반환하여 결과 행이 생성되지 않기 때문입니다. 이는 `LATERAL` 구문을 사용하여 함수 결과와 내부 조인을 했을 때 얻은 것과 같은 동작입니다.

쿼리의 선택 목록에 있는 집합 반환 함수에 대한 PostgreSQL의 동작은 집합 반환 함수를 대신 `LATERAL FROM` 절 항목에 쓴 것과 거의 똑같습니다. 예를 들어 다음은

```sql
SELECT x, generate_series(1,5) AS g FROM tab;
```

다음과 거의 동등합니다.

```sql
SELECT x, g FROM tab, LATERAL generate_series(1,5) AS g;
```

이 특정 예제에서는 `g`가 `tab`에 대한 실제 lateral 종속성이 없으므로 플래너가 `g`를 중첩 루프 조인의 바깥쪽에 두기로 선택할 수 있다는 점을 제외하면 똑같을 것입니다. 그러면 출력 행의 순서가 달라집니다. 선택 목록의 집합 반환 함수는 항상 나머지 `FROM` 절과의 중첩 루프 조인에서 안쪽에 있는 것처럼 평가되므로, `FROM` 절의 다음 행을 고려하기 전에 함수가 끝까지 실행됩니다.

쿼리의 선택 목록에 집합 반환 함수가 둘 이상 있으면, 그 동작은 함수들을 단일 `LATERAL ROWS FROM( ... ) FROM` 절 항목에 넣었을 때와 비슷합니다. 기반 쿼리의 각 행마다 각 함수의 첫 번째 결과를 사용하는 출력 행이 있고, 그다음 두 번째 결과를 사용하는 출력 행이 있으며, 이런 식으로 이어집니다. 일부 집합 반환 함수가 다른 함수보다 적은 출력을 만들면 빠진 데이터를 null 값으로 대체하므로, 한 기반 행에 대해 내보내는 행의 총수는 가장 많은 출력을 만든 집합 반환 함수의 행 수와 같습니다. 따라서 집합 반환 함수들은 모두 소진될 때까지 "보조를 맞추어" 실행되며, 그 후 다음 기반 행으로 실행이 계속됩니다.

`FROM` 절 항목에서는 허용되지 않지만, 선택 목록에서는 집합 반환 함수를 중첩할 수 있습니다. 그러한 경우 각 중첩 수준은 별도의 `LATERAL ROWS FROM( ... )` 항목인 것처럼 따로 취급됩니다. 예를 들어 다음에서

```sql
SELECT srf1(srf2(x), srf3(y)), srf4(srf5(z)) FROM tab;
```

집합 반환 함수 `srf2`, `srf3`, `srf5`는 `tab`의 각 행에 대해 보조를 맞추어 실행된 다음, 하위 함수가 만든 각 행에 대해 `srf1`과 `srf4`가 보조를 맞추어 적용됩니다.

집합 반환 함수는 `CASE`나 `COALESCE`와 같은 조건부 평가 구문 안에서 사용할 수 없습니다. 예를 들어 다음을 생각해 보세요.

```sql
SELECT x, CASE WHEN x > 0 THEN generate_series(1, 5) ELSE 0 END FROM tab;
```

이것은 `x > 0`인 입력 행을 다섯 번 반복하고 그렇지 않은 행은 한 번만 반복해야 하는 것처럼 보일 수 있습니다. 하지만 실제로는 `generate_series(1, 5)`가 `CASE` 표현식이 평가되기 전에 암시적인 `LATERAL FROM` 항목에서 실행되므로 모든 입력 행을 다섯 번 반복하게 될 것입니다. 혼동을 줄이기 위해 그러한 경우에는 대신 파싱 시점 오류가 발생합니다.

!!! note "Note"

    함수의 마지막 명령이 `RETURNING`이 있는 `INSERT`, `UPDATE`, `DELETE`, `MERGE`이면, 함수가 `SETOF`로 선언되지 않았거나 호출하는 쿼리가 모든 결과 행을 가져오지 않더라도 그 명령은 항상 끝까지 실행됩니다. `RETURNING` 절이 만든 추가 행은 조용히 버려지지만, 명령한 테이블 수정은 여전히 일어납니다(그리고 함수에서 반환하기 전에 모두 완료됩니다).

!!! note "Note"

    PostgreSQL 10 이전에는 같은 선택 목록에 집합 반환 함수를 둘 이상 넣으면, 항상 같은 수의 행을 만드는 경우가 아니면 그다지 합리적으로 동작하지 않았습니다. 그렇지 않은 경우 집합 반환 함수들이 만든 행 수의 최소공배수와 같은 수의 출력 행을 얻었습니다. 또한 중첩된 집합 반환 함수는 위에서 설명한 대로 동작하지 않았습니다. 대신 집합 반환 함수는 최대 하나의 집합 반환 인수를 가질 수 있었고, 집합 반환 함수의 각 중첩은 독립적으로 실행되었습니다. 또한 이전에는 조건부 실행(`CASE` 등의 안에 있는 집합 반환 함수)이 허용되어 상황을 더욱 복잡하게 만들었습니다. 이전 PostgreSQL 버전에서도 동작해야 하는 쿼리를 작성할 때는 `LATERAL` 구문을 사용하는 것이 좋습니다. 그러면 여러 버전에서 일관된 결과를 얻을 수 있기 때문입니다. 집합 반환 함수의 조건부 실행에 의존하는 쿼리가 있으면, 조건 검사를 사용자 정의 집합 반환 함수로 옮겨 고칠 수 있습니다. 예를 들어 다음은

    ```sql
    SELECT x, CASE WHEN y > 0 THEN generate_series(1, z) ELSE 5 END FROM tab;
    ```

    다음과 같이 바꿀 수 있습니다.

    ```sql
    CREATE FUNCTION case_generate_series(cond bool, start int, fin int, els int)
      RETURNS SETOF int AS $$
    BEGIN
      IF cond THEN
        RETURN QUERY SELECT generate_series(start, fin);
      ELSE
        RETURN QUERY SELECT els;
      END IF;
    END$$ LANGUAGE plpgsql;

    SELECT x, case_generate_series(y > 0, 1, z, 5) FROM tab;
    ```

    이 형식은 모든 PostgreSQL 버전에서 똑같이 동작합니다.

## 36.5.10. `TABLE`을 반환하는 SQL 함수 {#XFUNC-SQL-FUNCTIONS-RETURNING-TABLE}

집합을 반환하는 함수를 선언하는 또 다른 방법은 `RETURNS TABLE(columns)` 구문을 사용하는 것입니다. 이는 하나 이상의 `OUT` 매개변수를 사용하고 함수가 `SETOF record`(또는 적절한 경우 단일 출력 매개변수 타입의 `SETOF`)를 반환하는 것으로 표시하는 것과 동등합니다. 이 표기법은 SQL 표준의 최근 버전에 명시되어 있으므로 `SETOF`를 사용하는 것보다 이식성이 더 좋을 수 있습니다.

예를 들어 앞의 합계와 곱 예제를 다음과 같이 할 수도 있습니다.

```sql
CREATE FUNCTION sum_n_product_with_tab (x int)
RETURNS TABLE(sum int, product int) AS $$
    SELECT $1 + tab.y, $1 * tab.y FROM tab;
$$ LANGUAGE SQL;
```

`RETURNS TABLE` 표기법에는 명시적인 `OUT`이나 `INOUT` 매개변수를 사용할 수 없습니다. 모든 출력 열을 `TABLE` 목록에 넣어야 합니다.

## 36.5.11. 다형성 SQL 함수 {#XFUNC-SQL-POLYMORPHIC-FUNCTIONS}

SQL 함수는 [36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC)에 설명된 다형성 타입을 받고 반환하도록 선언할 수 있습니다. 다음은 임의의 데이터 타입 요소 두 개로 배열을 만드는 다형성 함수 `make_array`입니다.

```text
CREATE FUNCTION make_array(anyelement, anyelement) RETURNS anyarray AS $$
    SELECT ARRAY[$1, $2];
$$ LANGUAGE SQL;

SELECT make_array(1, 2) AS intarray, make_array('a'::text, 'b') AS textarray;
 intarray | textarray
----------+-----------
 {1,2}    | {a,b}
(1 row)
```

인수가 `text` 타입임을 지정하기 위해 타입 캐스트 `'a'::text`를 사용했다는 점에 주목하세요. 인수가 단순한 문자열 리터럴이면 이것이 필요합니다. 그렇지 않으면 타입 `unknown`으로 취급되는데, `unknown`의 배열은 유효한 타입이 아니기 때문입니다. 타입 캐스트가 없으면 다음과 같은 오류가 발생합니다.

```text
ERROR:  could not determine polymorphic type because input has type unknown
```

`make_array`가 위와 같이 선언되어 있으면 데이터 타입이 정확히 같은 인수 두 개를 제공해야 합니다. 시스템은 타입 차이를 해결하려고 하지 않습니다. 따라서 예를 들어 다음은 동작하지 않습니다.

```text
SELECT make_array(1, 2.5) AS numericarray;
ERROR:  function make_array(integer, numeric) does not exist
```

또 다른 접근 방식은 "공통" 다형성 타입 패밀리를 사용하는 것으로, 시스템이 적합한 공통 타입을 식별하려고 시도할 수 있게 합니다.

```text
CREATE FUNCTION make_array2(anycompatible, anycompatible)
RETURNS anycompatiblearray AS $$
    SELECT ARRAY[$1, $2];
$$ LANGUAGE SQL;

SELECT make_array2(1, 2.5) AS numericarray;
 numericarray
--------------
 {1,2.5}
(1 row)
```

공통 타입 결정 규칙은 모든 입력의 타입을 알 수 없을 때 기본적으로 `text` 타입을 선택하므로 다음도 동작합니다.

```text
SELECT make_array2('a', 'b') AS textarray;
 textarray
-----------
 {a,b}
(1 row)
```

고정된 반환 타입에 다형성 인수를 사용하는 것은 허용되지만 그 반대는 허용되지 않습니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION is_greater(anyelement, anyelement) RETURNS boolean AS $$
    SELECT $1 > $2;
$$ LANGUAGE SQL;

SELECT is_greater(1, 2);
 is_greater
------------
 f
(1 row)

CREATE FUNCTION invalid_func() RETURNS anyelement AS $$
    SELECT 1;
$$ LANGUAGE SQL;
ERROR:  cannot determine result data type
DETAIL:  A result of type anyelement requires at least one input of type anyelement, anyarray, anynonarray, anyenum, or anyrange.
```

다형성은 출력 인수가 있는 함수에 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION dup (f1 anyelement, OUT f2 anyelement, OUT f3 anyarray)
AS 'SELECT $1, ARRAY[$1, $1]' LANGUAGE SQL;

SELECT * FROM dup(22);
 f2 |   f3
----+---------
 22 | {22,22}
(1 row)
```

다형성은 가변 인수 함수에도 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION anyleast (VARIADIC anyarray) RETURNS anyelement AS $$
    SELECT min($1[i]) FROM generate_subscripts($1, 1) g(i);
$$ LANGUAGE SQL;

SELECT anyleast(10, -1, 5, 4);
 anyleast
----------
       -1
(1 row)

SELECT anyleast('abc'::text, 'def');
 anyleast
----------
 abc
(1 row)

CREATE FUNCTION concat_values(text, VARIADIC anyarray) RETURNS text AS $$
    SELECT array_to_string($2, $1);
$$ LANGUAGE SQL;

SELECT concat_values('|', 1, 4, 2);
 concat_values
---------------
 1|4|2
(1 row)
```

## 36.5.12. 콜레이션이 있는 SQL 함수 {#XFUNC-SQL-COLLATIONS}

SQL 함수에 콜레이션을 지정할 수 있는 데이터 타입의 매개변수가 하나 이상 있으면, [23.2절](collation.md)에 설명된 것처럼 실제 인수에 할당된 콜레이션에 따라 각 함수 호출마다 콜레이션이 식별됩니다. 콜레이션이 성공적으로 식별되면(즉 인수들 사이에 암시적 콜레이션의 충돌이 없으면) 콜레이션을 지정할 수 있는 모든 매개변수가 암시적으로 그 콜레이션을 갖는 것으로 취급됩니다. 이는 함수 안에서 콜레이션에 민감한 작업의 동작에 영향을 줍니다. 예를 들어 위에서 설명한 `anyleast` 함수를 사용하면 다음의 결과는

```sql
SELECT anyleast('abc'::text, 'ABC');
```

데이터베이스의 기본 콜레이션에 따라 달라집니다. `C` 로케일에서는 결과가 `ABC`이지만 다른 많은 로케일에서는 `abc`입니다. 인수 가운데 어느 것에든 `COLLATE` 절을 추가하여 사용할 콜레이션을 강제할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT anyleast('abc'::text, 'ABC' COLLATE "C");
```

또는 어떤 것으로 호출되는지와 관계없이 함수가 특정 콜레이션으로 동작하기를 원하면 함수 정의에 필요한 대로 `COLLATE` 절을 삽입하세요. 다음 버전의 `anyleast`는 문자열을 비교하는 데 항상 `en_US` 로케일을 사용합니다.

```sql
CREATE FUNCTION anyleast (VARIADIC anyarray) RETURNS anyelement AS $$
    SELECT min($1[i] COLLATE "en_US") FROM generate_subscripts($1, 1) g(i);
$$ LANGUAGE SQL;
```

하지만 콜레이션을 지정할 수 없는 데이터 타입에 적용하면 오류가 발생한다는 점에 유의하세요.

실제 인수들 사이에서 공통 콜레이션을 식별할 수 없으면, SQL 함수는 매개변수가 그 데이터 타입의 기본 콜레이션(보통 데이터베이스의 기본 콜레이션이지만 도메인 타입의 매개변수에서는 다를 수 있음)을 갖는 것으로 취급합니다.

콜레이션을 지정할 수 있는 매개변수의 동작은 텍스트 데이터 타입에만 적용되는 제한된 형태의 다형성으로 생각할 수 있습니다.
