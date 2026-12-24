<!-- 원문: https://www.postgresql.org/docs/19/sql-expressions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 4.2. 값 표현식 {#SQL-EXPRESSIONS}

값 표현식은 `SELECT` 명령의 대상 목록, `INSERT`나 `UPDATE`의 새 열 값, 여러 명령의 검색 조건 등 다양한 문맥에서 사용합니다. 값 표현식의 결과는 테이블 표현식의 결과(테이블)와 구별하기 위해 *스칼라*라고도 합니다. 따라서 값 표현식을 *스칼라 표현식*(또는 단순히 *표현식*)이라고도 합니다. 표현식 구문을 사용하면 산술, 논리, 집합 및 그 밖의 연산을 사용하여 기본 요소로부터 값을 계산할 수 있습니다.

값 표현식은 다음 가운데 하나입니다.

-   상수 또는 리터럴 값

-   열 참조

-   함수 정의의 본문이나 준비된 문에서의 위치 매개변수 참조

-   첨자가 붙은 표현식

-   필드 선택 표현식

-   연산자 호출

-   함수 호출

-   집계 표현식

-   윈도 함수 호출

-   타입 캐스트

-   콜레이션 표현식

-   스칼라 서브쿼리

-   배열 생성자

-   행 생성자

-   괄호로 묶은 다른 값 표현식(하위 표현식을 묶고 우선순위를 재정의하는 데 사용)

이 목록 외에도 표현식으로 분류할 수 있지만 일반적인 구문 규칙을 따르지 않는 구조가 많이 있습니다. 이러한 구조는 일반적으로 함수나 연산자의 의미를 가지며 [9장](functions.md)의 해당 위치에서 설명합니다. 한 예가 `IS NULL` 절입니다.

상수는 이미 [4.1.2절](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS)에서 설명했습니다. 이어지는 절에서는 나머지 선택지를 설명합니다.

## 4.2.1. 열 참조 {#SQL-EXPRESSIONS-COLUMN-REFS}

열은 다음 형식으로 참조할 수 있습니다.

```text
correlation.columnname
```

`correlation`은 테이블의 이름(스키마 이름으로 한정할 수 있음)이거나 `FROM` 절로 정의한 테이블의 별칭입니다. 열 이름이 현재 쿼리에서 사용하는 모든 테이블에서 고유하면 상관 이름과 구분하는 점을 생략할 수 있습니다. ([7장](queries.md)도 참고하세요.)

## 4.2.2. 위치 매개변수 {#SQL-EXPRESSIONS-PARAMETERS-POSITIONAL}

위치 매개변수 참조는 SQL 문 외부에서 제공되는 값을 나타내는 데 사용합니다. 매개변수는 SQL 함수 정의와 준비된 쿼리에서 사용합니다. 일부 클라이언트 라이브러리는 SQL 명령 문자열과 별도로 데이터 값을 지정하는 것도 지원하며, 이 경우 매개변수를 사용하여 별도로 전달되는 데이터 값을 참조합니다. 매개변수 참조의 형식은 다음과 같습니다.

```text
$number
```

예를 들어 다음과 같은 함수 `dept`의 정의를 생각해 보겠습니다.

```sql
CREATE FUNCTION dept(text) RETURNS dept
    AS $$ SELECT * FROM dept WHERE name = $1 $$
    LANGUAGE SQL;
```

여기에서 `$1`은 함수가 호출될 때마다 첫 번째 함수 인수의 값을 참조합니다.

## 4.2.3. 첨자 {#SQL-EXPRESSIONS-SUBSCRIPTS}

표현식이 배열 타입의 값을 산출하면, 다음과 같이 써서 배열 값의 특정 요소를 추출할 수 있습니다.

```text
expression[subscript]
```

또는 다음과 같이 써서 인접한 여러 요소("배열 슬라이스")를 추출할 수 있습니다.

```text
expression[lower_subscript:upper_subscript]
```

(여기에서 대괄호 `[ ]`는 문자 그대로 나타나야 합니다.) 각 `subscript`는 그 자체가 표현식이며 가장 가까운 정수 값으로 반올림됩니다.

일반적으로 배열 `expression`은 괄호로 묶어야 하지만, 첨자를 붙일 표현식이 단순한 열 참조나 위치 매개변수이면 괄호를 생략할 수 있습니다. 또한 원래 배열이 다차원이면 여러 첨자를 이어서 쓸 수 있습니다. 예를 들면 다음과 같습니다.

```text
mytable.arraycolumn[4]
mytable.two_d_column[17][34]
$1[10:42]
(arrayfunction(a,b))[42]
```

마지막 예제의 괄호는 필수입니다. 배열에 관한 자세한 내용은 [8.15절](arrays.md)을 참고하세요.

## 4.2.4. 필드 선택 {#FIELD-SELECTION}

표현식이 복합 타입(행 타입)의 값을 산출하면, 다음과 같이 써서 행의 특정 필드를 추출할 수 있습니다.

```text
expression.fieldname
```

일반적으로 행 `expression`은 괄호로 묶어야 하지만, 선택할 대상 표현식이 단순한 테이블 참조나 위치 매개변수이면 괄호를 생략할 수 있습니다. 예를 들면 다음과 같습니다.

```text
mytable.mycolumn
$1.somecolumn
(rowfunction(a,b)).col3
```

(따라서 한정된 열 참조는 실제로 필드 선택 구문의 특수한 경우일 뿐입니다.) 중요한 특수 사례는 복합 타입인 테이블 열에서 필드를 추출하는 것입니다.

```text
(compositecol).somefield
(mytable.compositecol).somefield
```

여기에서 괄호는 `compositecol`이 테이블 이름이 아니라 열 이름이라는 것, 또는 두 번째 경우 `mytable`이 스키마 이름이 아니라 테이블 이름이라는 것을 나타내기 위해 필요합니다.

`.*`를 써서 복합 값의 모든 필드를 요청할 수 있습니다.

```text
(compositecol).*
```

이 표기법은 문맥에 따라 다르게 동작합니다. 자세한 내용은 [8.16.5절](rowtypes.md#ROWTYPES-USAGE)을 참고하세요.

## 4.2.5. 연산자 호출 {#SQL-EXPRESSIONS-OPERATOR-CALLS}

연산자 호출에는 두 가지 구문이 가능합니다.

-   `expression operator expression` (이항 중위 연산자)
-   `operator expression` (단항 전위 연산자)

여기에서 `operator` 토큰은 [4.1.3절](sql-syntax-lexical.md#SQL-SYNTAX-OPERATORS)의 구문 규칙을 따르거나, 키워드 `AND`, `OR`, `NOT` 가운데 하나이거나, 다음 형식의 한정된 연산자 이름입니다.

```text
OPERATOR(schema.operatorname)
```

어떤 연산자가 존재하는지, 그리고 그것이 단항인지 이항인지는 시스템이나 사용자가 정의한 연산자에 따라 다릅니다. 내장 연산자는 [9장](functions.md)에서 설명합니다.

## 4.2.6. 함수 호출 {#SQL-EXPRESSIONS-FUNCTION-CALLS}

함수 호출의 구문은 함수 이름(스키마 이름으로 한정할 수 있음) 다음에 괄호로 묶은 인수 목록을 쓰는 것입니다.

```text
function_name ([expression [, expression ... ]] )
```

예를 들어 다음은 2의 제곱근을 계산합니다.

```text
sqrt(2)
```

내장 함수의 목록은 [9장](functions.md)에 있습니다. 사용자가 다른 함수를 추가할 수 있습니다.

일부 사용자가 다른 사용자를 신뢰하지 않는 데이터베이스에서 쿼리를 실행할 때는, 함수 호출을 작성할 때 [10.3절](typeconv-func.md)의 보안 주의 사항을 지키세요.

인수에는 선택적으로 이름을 붙일 수 있습니다. 자세한 내용은 [4.3절](sql-syntax-calling-funcs.md)을 참고하세요.

!!! note "Note"

    복합 타입의 단일 인수를 받는 함수는 선택적으로 필드 선택 구문으로 호출할 수 있으며, 반대로 필드 선택은 함수 스타일로 쓸 수 있습니다. 즉 `col(table)`과 `table.col` 표기법은 서로 바꿔 쓸 수 있습니다. 이 동작은 SQL 표준이 아니지만, 함수를 사용하여 "계산된 필드"를 흉내 낼 수 있으므로 PostgreSQL에서 제공합니다. 자세한 내용은 [8.16.5절](rowtypes.md#ROWTYPES-USAGE)을 참고하세요.

## 4.2.7. 집계 표현식 {#SYNTAX-AGGREGATES}

*집계 표현식*은 쿼리가 선택한 행에 걸쳐 집계 함수를 적용하는 것을 나타냅니다. 집계 함수는 입력의 합계나 평균처럼 여러 입력을 하나의 출력 값으로 줄입니다. 집계 표현식의 구문은 다음 가운데 하나입니다.

```text
aggregate_name (expression [ , ... ] [ order_by_clause ] ) [ FILTER ( WHERE filter_clause ) ]
aggregate_name (ALL expression [ , ... ] [ order_by_clause ] ) [ FILTER ( WHERE filter_clause ) ]
aggregate_name (DISTINCT expression [ , ... ] [ order_by_clause ] ) [ FILTER ( WHERE filter_clause ) ]
aggregate_name ( * ) [ FILTER ( WHERE filter_clause ) ]
aggregate_name ( [ expression [ , ... ] ] ) WITHIN GROUP ( order_by_clause ) [ FILTER ( WHERE filter_clause ) ]
```

여기에서 `aggregate_name`은 이전에 정의된 집계(스키마 이름으로 한정할 수 있음)이고, `expression`은 그 자체에 집계 표현식이나 윈도 함수 호출이 들어 있지 않은 모든 값 표현식입니다. 선택적인 `order_by_clause`와 `filter_clause`는 아래에서 설명합니다.

집계 표현식의 첫 번째 형식은 각 입력 행마다 집계를 한 번씩 호출합니다. `ALL`이 기본값이므로 두 번째 형식은 첫 번째와 같습니다. 세 번째 형식은 입력 행에서 발견된 표현식의 각 고유 값(여러 표현식의 경우 고유한 값 집합)마다 집계를 한 번씩 호출합니다. 네 번째 형식은 각 입력 행마다 집계를 한 번씩 호출합니다. 특정 입력 값을 지정하지 않으므로 일반적으로 `count(*)` 집계 함수에만 유용합니다. 마지막 형식은 아래에서 설명하는 *순서 집합* 집계 함수에 사용합니다.

대부분의 집계 함수는 null 입력을 무시하므로, 하나 이상의 표현식이 null을 산출하는 행은 버려집니다. 달리 명시하지 않는 한 모든 내장 집계에서 그렇다고 볼 수 있습니다.

예를 들어 다음 쿼리에서,

```text
WITH vals (f1) AS ( VALUES (1),(3),(4),(3),(2),(null) )
SELECT count(*) AS total, count(f1) AS non_null, COUNT(DISTINCT f1) AS distinct
FROM vals;
 total | non_null | distinct
-------+----------+----------
     6 |        5 |        4
```

`total`은 입력 행의 총 개수를 산출합니다. `count`는 null을 무시하므로 `non_null`은 `f1`이 null이 아닌 입력 행의 개수를 산출합니다. `distinct`는 `f1`의 null이 아닌 고유 값의 개수를 산출합니다.

보통 입력 행은 정해지지 않은 순서로 집계 함수에 전달됩니다. 많은 경우 이는 문제가 되지 않습니다. 예를 들어 `min`은 입력을 어떤 순서로 받든 같은 결과를 냅니다. 하지만 일부 집계 함수(`array_agg`와 `string_agg` 등)는 입력 행의 순서에 따라 다른 결과를 냅니다. 이런 집계를 사용할 때는 선택적인 `order_by_clause`를 사용하여 원하는 순서를 지정할 수 있습니다. `order_by_clause`의 구문은 [7.5절](queries-order.md)에서 설명하는 쿼리 수준의 `ORDER BY` 절과 같지만, 그 표현식은 항상 표현식일 뿐이며 출력 열의 이름이나 번호가 될 수 없습니다. 예를 들면 다음과 같습니다.

```text
WITH vals (v) AS ( VALUES (1),(3),(4),(3),(2) )
SELECT array_agg(v ORDER BY v DESC) FROM vals;
  array_agg
-------------
 {4,3,3,2,1}
```

`jsonb`는 일치하는 마지막 키만 유지하므로 키의 순서가 중요할 수 있습니다.

```text
WITH vals (k, v) AS ( VALUES ('key0','1'), ('key1','3'), ('key1','2') )
SELECT jsonb_object_agg(k, v ORDER BY v) FROM vals;
      jsonb_object_agg
----------------------------
 {"key0": "1", "key1": "3"}
```

인수가 여러 개인 집계 함수를 다룰 때는 `ORDER BY` 절이 모든 집계 인수 뒤에 온다는 점에 유의하세요. 예를 들어 다음과 같이 써야 하며,

```sql
SELECT string_agg(a, ',' ORDER BY a) FROM table;
```

다음과 같이 쓰면 안 됩니다.

```sql
SELECT string_agg(a ORDER BY a, ',') FROM table;  -- incorrect
```

후자는 구문상 유효하지만, `ORDER BY` 키가 두 개 있는 단일 인수 집계 함수의 호출을 나타냅니다(두 번째 키는 상수이므로 별로 쓸모가 없습니다).

`order_by_clause`와 함께 `DISTINCT`를 지정하면 `ORDER BY` 표현식은 `DISTINCT` 목록에 있는 열만 참조할 수 있습니다. 예를 들면 다음과 같습니다.

```text
WITH vals (v) AS ( VALUES (1),(3),(4),(3),(2) )
SELECT array_agg(DISTINCT v ORDER BY v DESC) FROM vals;
 array_agg
-----------
 {4,3,2,1}
```

지금까지 설명한 것처럼 집계의 일반 인수 목록 안에 `ORDER BY`를 두는 것은, 순서가 선택 사항인 범용 집계와 통계 집계의 입력 행을 정렬할 때 사용합니다. *순서 집합 집계*(ordered-set aggregate)라고 하는 집계 함수의 하위 부류에는 `order_by_clause`가 *필수*입니다. 보통 집계의 계산이 입력 행의 특정 순서에 대해서만 의미가 있기 때문입니다. 순서 집합 집계의 전형적인 예로는 순위와 백분위수 계산이 있습니다. 순서 집합 집계에서 `order_by_clause`는 위 구문의 마지막 대안에 표시된 것처럼 `WITHIN GROUP (...)` 안에 씁니다. `order_by_clause`의 표현식은 일반 집계 인수와 마찬가지로 입력 행마다 한 번씩 평가되고, `order_by_clause`의 요구 사항에 따라 정렬된 뒤, 집계 함수에 입력 인수로 전달됩니다. (이것은 `WITHIN GROUP`이 아닌 `order_by_clause`가 집계 함수의 인수로 취급되지 않는 것과 다릅니다.) `WITHIN GROUP` 앞에 인수 표현식이 있으면, `order_by_clause`에 나열된 *집계 인수*(aggregated argument)와 구별하기 위해 *직접 인수*(direct argument)라고 합니다. 일반 집계 인수와 달리 직접 인수는 입력 행마다 한 번이 아니라 집계 호출마다 한 번만 평가됩니다. 즉 직접 인수에는 `GROUP BY`로 그룹화된 변수만 포함할 수 있습니다. 이 제한은 직접 인수가 집계 표현식 안에 전혀 있지 않은 경우와 같습니다. 직접 인수는 보통 집계 계산마다 하나의 값으로서만 의미가 있는 백분위수 비율 같은 것에 사용합니다. 직접 인수 목록은 비어 있을 수 있으며, 이 경우 `(*)`가 아니라 `()`만 씁니다. (PostgreSQL은 실제로 두 표기를 모두 허용하지만 첫 번째 방식만 SQL 표준을 준수합니다.)

순서 집합 집계 호출의 예는 다음과 같습니다.

```text
SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY income) FROM households;
 percentile_cont
-----------------
           50489
```

이 쿼리는 `households` 테이블에서 `income` 열의 50번째 백분위수, 즉 중앙값을 얻습니다. 여기에서 `0.5`는 직접 인수입니다. 백분위수 비율이 행마다 달라지는 값이라면 의미가 없을 것입니다.

`FILTER`를 지정하면 `filter_clause`가 참으로 평가되는 입력 행만 집계 함수에 전달되고 다른 행은 버려집니다. 예를 들면 다음과 같습니다.

```text
SELECT
    count(*) AS unfiltered,
    count(*) FILTER (WHERE i < 5) AS filtered
FROM generate_series(1,10) AS s(i);
 unfiltered | filtered
------------+----------
         10 |        4
(1 row)
```

미리 정의된 집계 함수는 [9.22절](functions-aggregate.md)에서 설명합니다. 사용자가 다른 집계 함수를 추가할 수 있습니다.

집계 표현식은 `SELECT` 명령의 결과 목록이나 `HAVING` 절에만 나타날 수 있습니다. `WHERE` 같은 다른 절은 논리적으로 집계의 결과가 만들어지기 전에 평가되므로 집계 표현식을 사용할 수 없습니다.

집계 표현식이 서브쿼리에 나타나면([4.2.11절](#SQL-SYNTAX-SCALAR-SUBQUERIES) 및 [9.25절](functions-subquery.md) 참고), 집계는 보통 서브쿼리의 행에 걸쳐 평가됩니다. 하지만 집계의 인수(그리고 `filter_clause`가 있으면 그것도)에 외부 수준 변수만 포함된 경우는 예외입니다. 이때 집계는 가장 가까운 해당 외부 수준에 속하며 그 쿼리의 행에 걸쳐 평가됩니다. 그러면 집계 표현식 전체가 그것이 나타나는 서브쿼리에 대한 외부 참조가 되어, 그 서브쿼리를 한 번 평가하는 동안 상수로 작용합니다. 결과 목록이나 `HAVING` 절에만 나타날 수 있다는 제한은 집계가 속한 쿼리 수준을 기준으로 적용됩니다.

## 4.2.8. 윈도 함수 호출 {#SYNTAX-WINDOW-FUNCTIONS}

*윈도 함수 호출*은 쿼리가 선택한 행의 일부에 걸쳐 집계와 비슷한 함수를 적용하는 것을 나타냅니다. 윈도가 아닌 집계 호출과 달리, 선택한 행을 하나의 출력 행으로 그룹화하는 것과 연결되어 있지 않으며 각 행은 쿼리 출력에서 별개로 남습니다. 하지만 윈도 함수는 윈도 함수 호출의 그룹화 지정(`PARTITION BY` 목록)에 따라 현재 행의 그룹에 속하는 모든 행에 접근할 수 있습니다. 윈도 함수 호출의 구문은 다음 가운데 하나입니다.

```text
function_name ([expression [, expression ... ]]) [null treatment] [ FILTER ( WHERE filter_clause ) ] OVER window_name
function_name ([expression [, expression ... ]]) [null treatment] [ FILTER ( WHERE filter_clause ) ] OVER ( window_definition )
function_name ( * ) [ FILTER ( WHERE filter_clause ) ] OVER window_name
function_name ( * ) [ FILTER ( WHERE filter_clause ) ] OVER ( window_definition )
```

여기에서 `window_definition`의 구문은 다음과 같습니다.

```text
[ existing_window_name ]
[ PARTITION BY expression [, ...] ]
[ ORDER BY expression [ ASC | DESC | USING operator ] [ NULLS { FIRST | LAST } ] [, ...] ]
[ frame_clause ]
```

선택적인 `frame_clause`는 다음 가운데 하나일 수 있습니다.

```text
{ RANGE | ROWS | GROUPS } frame_start [ frame_exclusion ]
{ RANGE | ROWS | GROUPS } BETWEEN frame_start AND frame_end [ frame_exclusion ]
```

여기에서 `frame_start`와 `frame_end`는 다음 가운데 하나일 수 있습니다.

```text
UNBOUNDED PRECEDING
offset PRECEDING
CURRENT ROW
offset FOLLOWING
UNBOUNDED FOLLOWING
```

그리고 `frame_exclusion`은 다음 가운데 하나일 수 있습니다.

```text
EXCLUDE CURRENT ROW
EXCLUDE GROUP
EXCLUDE TIES
EXCLUDE NO OTHERS
```

여기에서 `expression`은 그 자체에 윈도 함수 호출이 들어 있지 않은 모든 값 표현식을 나타냅니다. 일부 집계가 아닌 함수는 [9.23절](functions-window.md)에서 설명하는 `null treatment` 절을 허용합니다.

`window_name`은 쿼리의 `WINDOW` 절에 정의된 이름 있는 윈도 지정에 대한 참조입니다. 또는 `WINDOW` 절에서 이름 있는 윈도를 정의할 때와 같은 구문을 사용하여 전체 `window_definition`을 괄호 안에 쓸 수 있습니다. 자세한 내용은 [SELECT](sql-select.md) 레퍼런스 페이지를 참고하세요. `OVER wname`이 `OVER (wname ...)`와 정확히 같지는 않다는 점을 짚어 둘 필요가 있습니다. 후자는 윈도 정의를 복사하여 수정하는 것을 의미하며, 참조된 윈도 지정에 프레임 절이 포함되어 있으면 거부됩니다.

`PARTITION BY` 절은 쿼리의 행을 *파티션*으로 그룹화하며, 윈도 함수는 각 파티션을 별도로 처리합니다. `PARTITION BY`는 쿼리 수준의 `GROUP BY` 절과 비슷하게 작동하지만, 그 표현식은 항상 표현식일 뿐이며 출력 열의 이름이나 번호가 될 수 없습니다. `PARTITION BY`가 없으면 쿼리가 생성한 모든 행을 단일 파티션으로 취급합니다. `ORDER BY` 절은 윈도 함수가 파티션의 행을 처리하는 순서를 결정합니다. 쿼리 수준의 `ORDER BY` 절과 비슷하게 작동하지만, 마찬가지로 출력 열의 이름이나 번호를 사용할 수 없습니다. `ORDER BY`가 없으면 행은 정해지지 않은 순서로 처리됩니다.

`frame_clause`는 전체 파티션이 아니라 프레임에 대해 작동하는 윈도 함수를 위해, 현재 파티션의 부분 집합인 *윈도 프레임*을 구성하는 행의 집합을 지정합니다. 프레임의 행 집합은 어느 행이 현재 행인지에 따라 달라질 수 있습니다. 프레임은 `RANGE`, `ROWS`, `GROUPS` 모드로 지정할 수 있으며, 각 경우 `frame_start`부터 `frame_end`까지 이어집니다. `frame_end`를 생략하면 끝의 기본값은 `CURRENT ROW`입니다.

`frame_start`가 `UNBOUNDED PRECEDING`이면 프레임이 파티션의 첫 번째 행으로 시작한다는 뜻이고, 마찬가지로 `frame_end`가 `UNBOUNDED FOLLOWING`이면 프레임이 파티션의 마지막 행으로 끝난다는 뜻입니다.

`RANGE` 또는 `GROUPS` 모드에서 `frame_start`가 `CURRENT ROW`이면 프레임이 현재 행의 첫 번째 *피어(peer)* 행(윈도의 `ORDER BY` 절이 현재 행과 동등하게 정렬하는 행)으로 시작한다는 뜻이고, `frame_end`가 `CURRENT ROW`이면 프레임이 현재 행의 마지막 피어 행으로 끝난다는 뜻입니다. `ROWS` 모드에서 `CURRENT ROW`는 단순히 현재 행을 뜻합니다.

`offset PRECEDING`과 `offset FOLLOWING` 프레임 옵션에서 `offset`은 변수, 집계 함수, 윈도 함수가 들어 있지 않은 표현식이어야 합니다. `offset`의 의미는 프레임 모드에 따라 다릅니다.

-   `ROWS` 모드에서 `offset`은 null이 아닌 음수가 아닌 정수를 산출해야 하며, 이 옵션은 프레임이 현재 행에서 지정한 행 수만큼 앞이나 뒤에서 시작하거나 끝난다는 뜻입니다.

-   `GROUPS` 모드에서도 `offset`은 null이 아닌 음수가 아닌 정수를 산출해야 하며, 이 옵션은 프레임이 현재 행의 피어 그룹에서 지정한 *피어 그룹* 수만큼 앞이나 뒤에서 시작하거나 끝난다는 뜻입니다. 여기서 피어 그룹은 `ORDER BY` 순서에서 동등한 행의 집합입니다. (`GROUPS` 모드를 사용하려면 윈도 정의에 `ORDER BY` 절이 있어야 합니다.)

-   `RANGE` 모드에서 이러한 옵션을 사용하려면 `ORDER BY` 절이 정확히 하나의 열을 지정해야 합니다. `offset`은 현재 행의 해당 열 값과 프레임에서 그 앞이나 뒤에 있는 행의 해당 열 값 사이의 최대 차이를 지정합니다. `offset` 표현식의 데이터 타입은 정렬 열의 데이터 타입에 따라 달라집니다. 숫자 정렬 열의 경우 보통 정렬 열과 같은 타입이지만, 날짜/시간 정렬 열의 경우에는 `interval`입니다. 예를 들어 정렬 열이 `date`나 `timestamp` 타입이면 `RANGE BETWEEN '1 day' PRECEDING AND '10 days' FOLLOWING`이라고 쓸 수 있습니다. `offset`은 여전히 null이 아니고 음수가 아니어야 하지만, "음수가 아닌"의 의미는 데이터 타입에 따라 다릅니다.

어떤 경우든 프레임의 끝까지의 거리는 파티션의 끝까지의 거리로 제한되므로, 파티션 끝 근처의 행에서는 프레임에 포함되는 행이 다른 곳보다 적을 수 있습니다.

`ROWS`와 `GROUPS` 모드 모두에서 `0 PRECEDING`과 `0 FOLLOWING`은 `CURRENT ROW`와 같다는 점에 주목하세요. 이는 보통 `RANGE` 모드에서도 데이터 타입별로 적절한 "0"의 의미에 대해 성립합니다.

`frame_exclusion` 옵션을 사용하면 프레임 시작 및 프레임 끝 옵션에 따라 포함될 행이라도 현재 행 주변의 행을 프레임에서 제외할 수 있습니다. `EXCLUDE CURRENT ROW`는 프레임에서 현재 행을 제외합니다. `EXCLUDE GROUP`은 프레임에서 현재 행과 그 정렬 피어를 제외합니다. `EXCLUDE TIES`는 프레임에서 현재 행의 모든 피어를 제외하지만 현재 행 자체는 제외하지 않습니다. `EXCLUDE NO OTHERS`는 현재 행이나 그 피어를 제외하지 않는 기본 동작을 명시적으로 지정할 뿐입니다.

기본 프레임 옵션은 `RANGE UNBOUNDED PRECEDING`이며, 이는 `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`와 같습니다. `ORDER BY`가 있으면 프레임은 파티션 시작부터 현재 행의 마지막 `ORDER BY` 피어까지의 모든 행으로 설정됩니다. `ORDER BY`가 없으면 모든 행이 현재 행의 피어가 되므로 파티션의 모든 행이 윈도 프레임에 포함됩니다.

제한 사항은 다음과 같습니다. `frame_start`는 `UNBOUNDED FOLLOWING`일 수 없고, `frame_end`는 `UNBOUNDED PRECEDING`일 수 없으며, `frame_end`로 선택한 항목은 위의 `frame_start` 및 `frame_end` 옵션 목록에서 `frame_start`로 선택한 항목보다 앞에 나올 수 없습니다. 예를 들어 `RANGE BETWEEN CURRENT ROW AND offset PRECEDING`은 허용되지 않습니다. 하지만 예를 들어 `ROWS BETWEEN 7 PRECEDING AND 8 PRECEDING`은 어떤 행도 선택하지 않지만 허용됩니다.

`FILTER`를 지정하면 `filter_clause`가 참으로 평가되는 입력 행만 윈도 함수에 전달되고 다른 행은 버려집니다. 집계인 윈도 함수만 `FILTER` 절을 허용합니다.

내장 윈도 함수는 [표 9.68](functions-window.md#FUNCTIONS-WINDOW-TABLE)에서 설명합니다. 사용자가 다른 윈도 함수를 추가할 수 있습니다. 또한 모든 내장 또는 사용자 정의 범용 집계나 통계 집계를 윈도 함수로 사용할 수 있습니다. (순서 집합 집계와 가상 집합 집계는 현재 윈도 함수로 사용할 수 없습니다.)

`*`를 사용하는 구문은 매개변수가 없는 집계 함수를 윈도 함수로 호출하는 데 사용합니다. 예를 들면 `count(*) OVER (PARTITION BY x ORDER BY y)`입니다. 별표(`*`)는 관례적으로 윈도 전용 함수에는 사용하지 않습니다. 윈도 전용 함수에서는 함수 인수 목록 안에 `DISTINCT`나 `ORDER BY`를 사용할 수 없습니다.

윈도 함수 호출은 쿼리의 `SELECT` 목록과 `ORDER BY` 절에서만 허용됩니다.

윈도 함수에 관한 자세한 정보는 [3.5절](tutorial-window.md), [9.23절](functions-window.md), [7.2.5절](queries-table-expressions.md#QUERIES-WINDOW)에서 볼 수 있습니다.

## 4.2.9. 타입 캐스트 {#SQL-SYNTAX-TYPE-CASTS}

타입 캐스트는 한 데이터 타입에서 다른 데이터 타입으로의 변환을 지정합니다. PostgreSQL은 타입 캐스트에 두 가지 동등한 구문을 허용합니다.

```text
CAST ( expression AS type )
expression::type
```

`CAST` 구문은 SQL을 준수하며, `::`를 사용하는 구문은 PostgreSQL에서 역사적으로 사용해 온 것입니다.

타입이 알려진 값 표현식에 캐스트를 적용하면 런타임 타입 변환을 나타냅니다. 적절한 타입 변환 작업이 정의되어 있는 경우에만 캐스트가 성공합니다. 이것은 [4.1.2.7절](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS-GENERIC)에 나온 상수에 대한 캐스트와 미묘하게 다르다는 점에 주목하세요. 꾸밈없는 문자열 리터럴에 적용된 캐스트는 리터럴 상수 값에 타입을 처음 할당하는 것을 나타내므로, 어떤 타입에 대해서도 성공합니다(문자열 리터럴의 내용이 해당 데이터 타입에 허용되는 입력 구문인 경우).

값 표현식이 산출해야 하는 타입이 모호하지 않으면(예를 들어 테이블 열에 대입할 때) 보통 명시적 타입 캐스트를 생략할 수 있습니다. 이런 경우 시스템이 자동으로 타입 캐스트를 적용합니다. 하지만 자동 캐스트는 시스템 카탈로그에 "암시적으로 적용해도 됨"으로 표시된 캐스트에 대해서만 수행됩니다. 다른 캐스트는 명시적 캐스트 구문으로 호출해야 합니다. 이 제한은 예상치 못한 변환이 조용히 적용되는 것을 막기 위한 것입니다.

함수와 비슷한 구문을 사용하여 타입 캐스트를 지정할 수도 있습니다.

```text
typename ( expression )
```

하지만 이것은 이름이 함수 이름으로도 유효한 타입에만 작동합니다. 예를 들어 `double precision`은 이렇게 사용할 수 없지만, 동등한 `float8`은 사용할 수 있습니다. 또한 `interval`, `time`, `timestamp`라는 이름은 구문 충돌 때문에 큰따옴표로 묶은 경우에만 이런 방식으로 사용할 수 있습니다. 따라서 함수와 비슷한 캐스트 구문을 사용하면 일관성이 없어지므로 피하는 것이 좋습니다.

!!! note "Note"

    함수와 비슷한 구문은 사실 함수 호출일 뿐입니다. 두 가지 표준 캐스트 구문 가운데 하나를 런타임 변환에 사용하면, 내부적으로 등록된 함수를 호출하여 변환을 수행합니다. 관례상 이러한 변환 함수는 출력 타입과 이름이 같으므로, "함수와 비슷한 구문"은 기반이 되는 변환 함수를 직접 호출하는 것에 지나지 않습니다. 당연히 이식성 있는 애플리케이션이 의존해서는 안 되는 동작입니다. 자세한 내용은 [CREATE CAST](sql-createcast.md)를 참고하세요.

## 4.2.10. 콜레이션 표현식 {#SQL-SYNTAX-COLLATE-EXPRS}

`COLLATE` 절은 표현식의 콜레이션을 재정의합니다. 적용할 표현식 뒤에 덧붙입니다.

```text
expr COLLATE collation
```

여기에서 `collation`은 스키마로 한정할 수 있는 식별자입니다. `COLLATE` 절은 연산자보다 강하게 결합합니다. 필요하면 괄호를 사용할 수 있습니다.

콜레이션을 명시적으로 지정하지 않으면 데이터베이스 시스템은 표현식에 관련된 열에서 콜레이션을 도출하거나, 표현식에 관련된 열이 없으면 데이터베이스의 기본 콜레이션을 사용합니다.

`COLLATE` 절의 두 가지 일반적인 용도는, 다음 예와 같이 `ORDER BY` 절에서 정렬 순서를 재정의하는 것과

```sql
SELECT a, b, c FROM tbl WHERE ... ORDER BY a COLLATE "C";
```

다음 예와 같이 로캘에 따라 결과가 달라지는 함수나 연산자 호출의 콜레이션을 재정의하는 것입니다.

```sql
SELECT * FROM tbl WHERE a > 'foo' COLLATE "C";
```

후자의 경우 `COLLATE` 절이 영향을 주려는 연산자의 입력 인수에 붙는다는 점에 유의하세요. 연산자나 함수 호출의 어느 인수에 `COLLATE` 절을 붙이는지는 중요하지 않습니다. 연산자나 함수가 적용하는 콜레이션은 모든 인수를 고려하여 도출되며, 명시적인 `COLLATE` 절은 다른 모든 인수의 콜레이션을 재정의하기 때문입니다. (하지만 둘 이상의 인수에 서로 일치하지 않는 `COLLATE` 절을 붙이는 것은 오류입니다. 자세한 내용은 [23.2절](collation.md)을 참고하세요.) 따라서 다음은 앞의 예제와 같은 결과를 냅니다.

```sql
SELECT * FROM tbl WHERE a COLLATE "C" > 'foo';
```

하지만 다음은 오류입니다.

```sql
SELECT * FROM tbl WHERE (a > 'foo') COLLATE "C";
```

콜레이션을 적용할 수 없는 데이터 타입 `boolean`인 `>` 연산자의 결과에 콜레이션을 적용하려고 하기 때문입니다.

## 4.2.11. 스칼라 서브쿼리 {#SQL-SYNTAX-SCALAR-SUBQUERIES}

스칼라 서브쿼리는 정확히 하나의 열이 있는 하나의 행을 반환하는, 괄호로 묶은 일반 `SELECT` 쿼리입니다. (쿼리 작성에 관한 정보는 [7장](queries.md)을 참고하세요.) `SELECT` 쿼리가 실행되고 반환된 단일 값이 주변의 값 표현식에 사용됩니다. 둘 이상의 행이나 둘 이상의 열을 반환하는 쿼리를 스칼라 서브쿼리로 사용하는 것은 오류입니다. (하지만 특정 실행에서 서브쿼리가 행을 반환하지 않으면 오류가 아니며, 스칼라 결과는 null로 간주됩니다.) 서브쿼리는 주변 쿼리의 변수를 참조할 수 있으며, 이 변수는 서브쿼리를 한 번 평가하는 동안 상수로 작용합니다. 서브쿼리와 관련된 다른 표현식은 [9.25절](functions-subquery.md)도 참고하세요.

예를 들어 다음은 각 주에서 인구가 가장 많은 도시의 인구를 찾습니다.

```sql
SELECT name, (SELECT max(pop) FROM cities WHERE cities.state = states.name)
    FROM states;
```

## 4.2.12. 배열 생성자 {#SQL-SYNTAX-ARRAY-CONSTRUCTORS}

배열 생성자는 구성 요소의 값을 사용하여 배열 값을 만드는 표현식입니다. 간단한 배열 생성자는 키워드 `ARRAY`, 왼쪽 대괄호 `[`, 배열 요소 값을 위한 표현식 목록(쉼표로 구분), 그리고 마지막으로 오른쪽 대괄호 `]`로 구성됩니다. 예를 들면 다음과 같습니다.

```text
SELECT ARRAY[1,2,3+4];
  array
---------
 {1,2,7}
(1 row)
```

기본적으로 배열 요소 타입은 구성 표현식의 공통 타입이며, `UNION`이나 `CASE` 구조와 같은 규칙을 사용하여 결정됩니다([10.5절](typeconv-union-case.md) 참고). 다음 예와 같이 배열 생성자를 원하는 타입으로 명시적으로 캐스트하여 이를 재정의할 수 있습니다.

```text
SELECT ARRAY[1,2,22.7]::integer[];
  array
----------
 {1,2,23}
(1 row)
```

이것은 각 표현식을 개별적으로 배열 요소 타입으로 캐스트하는 것과 같은 효과가 있습니다. 캐스트에 관한 자세한 내용은 [4.2.9절](#SQL-SYNTAX-TYPE-CASTS)을 참고하세요.

다차원 배열 값은 배열 생성자를 중첩하여 만들 수 있습니다. 안쪽 생성자에서는 키워드 `ARRAY`를 생략할 수 있습니다. 예를 들어 다음은 같은 결과를 냅니다.

```text
SELECT ARRAY[ARRAY[1,2], ARRAY[3,4]];
     array
---------------
 {{1,2},{3,4}}
(1 row)

SELECT ARRAY[[1,2],[3,4]];
     array
---------------
 {{1,2},{3,4}}
(1 row)
```

다차원 배열은 직사각형이어야 하므로, 같은 수준의 안쪽 생성자는 차원이 동일한 하위 배열을 생성해야 합니다. 바깥쪽 `ARRAY` 생성자에 적용한 캐스트는 모든 안쪽 생성자에 자동으로 전파됩니다.

다차원 배열 생성자의 요소는 하위 `ARRAY` 구조뿐만 아니라 적절한 종류의 배열을 산출하는 어떤 것이든 될 수 있습니다. 예를 들면 다음과 같습니다.

```text
CREATE TABLE arr(f1 int[], f2 int[]);

INSERT INTO arr VALUES (ARRAY[[1,2],[3,4]], ARRAY[[5,6],[7,8]]);

SELECT ARRAY[f1, f2, '{{9,10},{11,12}}'::int[]] FROM arr;
                     array
------------------------------------------------
 {{{1,2},{3,4}},{{5,6},{7,8}},{{9,10},{11,12}}}
(1 row)
```

빈 배열을 만들 수 있지만, 타입이 없는 배열은 있을 수 없으므로 빈 배열을 원하는 타입으로 명시적으로 캐스트해야 합니다. 예를 들면 다음과 같습니다.

```text
SELECT ARRAY[]::integer[];
 array
-------
 {}
(1 row)
```

서브쿼리의 결과로 배열을 만들 수도 있습니다. 이 형식에서는 배열 생성자를 키워드 `ARRAY` 다음에 (대괄호가 아니라) 괄호로 묶은 서브쿼리로 씁니다. 예를 들면 다음과 같습니다.

```text
SELECT ARRAY(SELECT oid FROM pg_proc WHERE proname LIKE 'bytea%');
                              array
------------------------------------------------------------------
 {2011,1954,1948,1952,1951,1244,1950,2005,1949,1953,2006,31,2412}
(1 row)

SELECT ARRAY(SELECT ARRAY[i, i*2] FROM generate_series(1,5) AS a(i));
              array
----------------------------------
 {{1,2},{2,4},{3,6},{4,8},{5,10}}
(1 row)
```

서브쿼리는 단일 열을 반환해야 합니다. 서브쿼리의 출력 열이 배열이 아닌 타입이면, 결과로 나오는 1차원 배열에는 서브쿼리 결과의 각 행에 대한 요소가 있으며 요소 타입은 서브쿼리 출력 열의 타입과 같습니다. 서브쿼리의 출력 열이 배열 타입이면, 결과는 같은 타입이지만 차원이 하나 더 높은 배열입니다. 이 경우 서브쿼리의 모든 행은 차원이 동일한 배열을 산출해야 합니다. 그러지 않으면 결과가 직사각형이 되지 않습니다.

`ARRAY`로 만든 배열 값의 첨자는 항상 1부터 시작합니다. 배열에 관한 자세한 정보는 [8.15절](arrays.md)을 참고하세요.

## 4.2.13. 행 생성자 {#SQL-SYNTAX-ROW-CONSTRUCTORS}

행 생성자는 구성 필드의 값을 사용하여 행 값(복합 값이라고도 함)을 만드는 표현식입니다. 행 생성자는 키워드 `ROW`, 왼쪽 괄호, 행 필드 값을 위한 0개 이상의 표현식(쉼표로 구분), 그리고 마지막으로 오른쪽 괄호로 구성됩니다. 예를 들면 다음과 같습니다.

```sql
SELECT ROW(1,2.5,'this is a test');
```

목록에 표현식이 둘 이상 있으면 키워드 `ROW`는 선택 사항입니다.

행 생성자에는 `rowvalue.*` 구문을 포함할 수 있으며, 이 구문은 `SELECT` 목록의 최상위 수준에서 `.*` 구문을 사용할 때와 마찬가지로 행 값의 요소 목록으로 확장됩니다([8.16.5절](rowtypes.md#ROWTYPES-USAGE) 참고). 예를 들어 `t` 테이블에 `f1`과 `f2` 열이 있다면 다음 둘은 같습니다.

```sql
SELECT ROW(t.*, 42) FROM t;
SELECT ROW(t.f1, t.f2, 42) FROM t;
```

!!! note "Note"

    PostgreSQL 8.2 이전에는 `.*` 구문이 행 생성자에서 확장되지 않았으므로, `ROW(t.*, 42)`라고 쓰면 첫 번째 필드가 또 다른 행 값인 2필드 행이 만들어졌습니다. 보통 새로운 동작이 더 유용합니다. 행 값이 중첩되는 이전 동작이 필요하다면 `ROW(t, 42)`와 같이 안쪽 행 값을 `.*` 없이 쓰세요.

기본적으로 `ROW` 표현식으로 만든 값은 익명 레코드 타입입니다. 필요하면 이름 있는 복합 타입, 즉 테이블의 행 타입이나 `CREATE TYPE AS`로 생성한 복합 타입으로 캐스트할 수 있습니다. 모호함을 피하기 위해 명시적 캐스트가 필요할 수 있습니다. 예를 들면 다음과 같습니다.

```text
CREATE TABLE mytable(f1 int, f2 float, f3 text);

CREATE FUNCTION getf1(mytable) RETURNS int AS 'SELECT $1.f1' LANGUAGE SQL;

-- No cast needed since only one getf1() exists
SELECT getf1(ROW(1,2.5,'this is a test'));
 getf1
-------
     1
(1 row)

CREATE TYPE myrowtype AS (f1 int, f2 text, f3 numeric);

CREATE FUNCTION getf1(myrowtype) RETURNS int AS 'SELECT $1.f1' LANGUAGE SQL;

-- Now we need a cast to indicate which function to call:
SELECT getf1(ROW(1,2.5,'this is a test'));
ERROR:  function getf1(record) is not unique

SELECT getf1(ROW(1,2.5,'this is a test')::mytable);
 getf1
-------
     1
(1 row)

SELECT getf1(CAST(ROW(11,'this is a test',2.5) AS myrowtype));
 getf1
-------
    11
(1 row)
```

행 생성자를 사용하여 복합 타입 테이블 열에 저장하거나 복합 매개변수를 받는 함수에 전달할 복합 값을 만들 수 있습니다. 또한 [9.2절](functions-comparison.md)에서 설명하는 표준 비교 연산자를 사용하여 행을 검사하고, [9.26절](functions-comparisons.md)에서 설명하는 대로 한 행을 다른 행과 비교하고, [9.25절](functions-subquery.md)에서 설명하는 대로 서브쿼리와 함께 사용할 수 있습니다.

## 4.2.14. 표현식 평가 규칙 {#SYNTAX-EXPRESS-EVAL}

하위 표현식의 평가 순서는 정의되어 있지 않습니다. 특히 연산자나 함수의 입력이 반드시 왼쪽에서 오른쪽으로, 또는 다른 고정된 순서로 평가되는 것은 아닙니다.

더욱이 표현식의 일부만 평가하여 결과를 결정할 수 있다면 다른 하위 표현식은 전혀 평가되지 않을 수도 있습니다. 예를 들어 다음과 같이 쓰면,

```sql
SELECT true OR somefunc();
```

`somefunc()`는 (아마도) 전혀 호출되지 않을 것입니다. 다음과 같이 쓰는 경우도 마찬가지입니다.

```sql
SELECT somefunc() OR true;
```

이것은 일부 프로그래밍 언어에서 볼 수 있는, 불리언 연산자의 왼쪽에서 오른쪽으로의 "단락 평가"와 다르다는 점에 유의하세요.

따라서 부수 효과가 있는 함수를 복잡한 표현식의 일부로 사용하는 것은 현명하지 않습니다. `WHERE`와 `HAVING` 절은 실행 플랜을 만드는 과정에서 광범위하게 재처리되므로, 이런 절에서 부수 효과나 평가 순서에 의존하는 것은 특히 위험합니다. 이런 절의 불리언 표현식(`AND`/`OR`/`NOT` 조합)은 불리언 대수 법칙이 허용하는 어떤 방식으로든 재구성될 수 있습니다.

평가 순서를 반드시 강제해야 할 때는 `CASE` 구조([9.19절](functions-conditional.md) 참고)를 사용할 수 있습니다. 예를 들어 다음은 `WHERE` 절에서 0으로 나누기를 피하려는 신뢰할 수 없는 방법입니다.

```sql
SELECT ... WHERE x > 0 AND y/x > 1.5;
```

하지만 다음은 안전합니다.

```sql
SELECT ... WHERE CASE WHEN x > 0 THEN y/x > 1.5 ELSE false END;
```

이런 식으로 사용한 `CASE` 구조는 최적화 시도를 무력화하므로 필요한 경우에만 사용해야 합니다. (이 예제에서는 대신 `y > 1.5*x`라고 써서 문제를 피하는 것이 더 좋습니다.)

하지만 `CASE`가 이런 문제의 만병통치약은 아닙니다. 위에서 보인 기법의 한 가지 한계는 상수 하위 표현식이 일찍 평가되는 것을 막지 못한다는 것입니다. [36.7절](xfunc-volatility.md)에서 설명하는 것처럼 `IMMUTABLE`로 표시된 함수와 연산자는 쿼리를 실행할 때가 아니라 플랜을 세울 때 평가될 수 있습니다. 따라서 예를 들어 다음은

```sql
SELECT CASE WHEN x > 0 THEN x ELSE 1/0 END FROM tab;
```

테이블의 모든 행에서 `x > 0`이어서 런타임에 `ELSE` 분기에 들어갈 일이 전혀 없더라도, 플래너가 상수 하위 표현식을 단순화하려고 하기 때문에 0으로 나누기 오류가 발생할 가능성이 큽니다.

이 예제는 어리석어 보일 수 있지만, 함수 안에서 실행되는 쿼리에서는 상수가 명백히 드러나지 않는 관련 사례가 발생할 수 있습니다. 함수 인수와 지역 변수의 값이 플랜을 세우기 위해 상수로 쿼리에 삽입될 수 있기 때문입니다. 예를 들어 PL/pgSQL 함수 안에서는 위험한 계산을 보호하기 위해 `CASE` 표현식 안에 중첩하는 것보다 `IF`-`THEN`-`ELSE` 문을 사용하는 것이 훨씬 안전합니다.

같은 종류의 또 다른 한계는 `CASE`가 그 안에 포함된 집계 표현식의 평가를 막을 수 없다는 것입니다. 집계 표현식은 `SELECT` 목록이나 `HAVING` 절의 다른 표현식을 고려하기 전에 계산되기 때문입니다. 예를 들어 다음 쿼리는 방지책이 있는 것처럼 보이지만 0으로 나누기 오류를 일으킬 수 있습니다.

```sql
SELECT CASE WHEN min(employees) > 0
            THEN avg(expenses / employees)
       END
    FROM departments;
```

`min()`과 `avg()` 집계는 모든 입력 행에 걸쳐 동시에 계산되므로, `employees`가 0인 행이 하나라도 있으면 `min()`의 결과를 검사할 기회가 오기 전에 0으로 나누기 오류가 발생합니다. 대신 `WHERE`나 `FILTER` 절을 사용하여 문제가 되는 입력 행이 애초에 집계 함수에 도달하지 않도록 하세요.
