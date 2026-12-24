<!-- 원문: https://www.postgresql.org/docs/19/arrays.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.15. 배열 {#ARRAYS}

PostgreSQL에서는 테이블의 열을 가변 길이 다차원 배열로 정의할 수 있습니다. 내장 또는 사용자 정의 기본 타입, 열거형 타입, 복합 타입, 범위 타입, 도메인의 배열을 생성할 수 있습니다.

## 8.15.1. 배열 타입의 선언 {#ARRAYS-DECLARATION}

배열 타입의 사용을 설명하기 위해 다음 테이블을 생성합니다.

```sql
CREATE TABLE sal_emp (
    name            text,
    pay_by_quarter  integer[],
    schedule        text[][]
);
```

여기에 나온 것처럼 배열 데이터 타입의 이름은 배열 요소의 데이터 타입 이름에 대괄호(`[]`)를 덧붙여 지정합니다. 위의 명령은 `text` 타입의 열(`name`), 직원의 분기별 급여를 나타내는 `integer` 타입의 1차원 배열(`pay_by_quarter`), 직원의 주간 일정을 나타내는 `text`의 2차원 배열(`schedule`)을 가진 `sal_emp`라는 테이블을 생성합니다.

`CREATE TABLE`의 구문에서는 배열의 정확한 크기를 지정할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE tictactoe (
    squares   integer[3][3]
);
```

하지만 현재 구현은 제공된 배열 크기 제한을 무시합니다. 즉 길이를 지정하지 않은 배열과 동작이 같습니다.

현재 구현은 선언된 차원 수도 강제하지 않습니다. 특정 요소 타입의 배열은 크기나 차원 수에 관계없이 모두 같은 타입으로 간주됩니다. 따라서 `CREATE TABLE`에서 배열 크기나 차원 수를 선언하는 것은 단지 문서화일 뿐이며, 런타임 동작에 영향을 주지 않습니다.

1차원 배열에는 `ARRAY` 키워드를 사용하여 SQL 표준을 따르는 다른 구문을 사용할 수 있습니다. `pay_by_quarter`는 다음과 같이 정의할 수도 있습니다.

```text
    pay_by_quarter  integer ARRAY[4],
```

또는 배열 크기를 지정하지 않으려면 다음과 같이 합니다.

```text
    pay_by_quarter  integer ARRAY,
```

하지만 앞에서와 마찬가지로 PostgreSQL은 어떤 경우에도 크기 제한을 강제하지 않습니다.

## 8.15.2. 배열 값 입력 {#ARRAYS-INPUT}

배열 값을 리터럴 상수로 쓰려면 요소 값을 중괄호로 묶고 쉼표로 구분합니다. (C를 안다면 구조체를 초기화하는 C 구문과 비슷합니다.) 어떤 요소 값이든 큰따옴표로 묶을 수 있으며, 쉼표나 중괄호가 들어 있으면 반드시 묶어야 합니다. (자세한 내용은 아래에 나옵니다.) 따라서 배열 상수의 일반적인 형식은 다음과 같습니다.

```text
'{ val1 delim val2 delim ... }'
```

여기에서 `delim`은 `pg_type` 항목에 기록된 해당 타입의 구분자 문자입니다. PostgreSQL 배포판이 제공하는 표준 데이터 타입은 세미콜론(`;`)을 사용하는 `box` 타입을 제외하고 모두 쉼표(`,`)를 사용합니다. 각 `val`은 배열 요소 타입의 상수이거나 하위 배열입니다. 배열 상수의 예는 다음과 같습니다.

```text
'{{1,2,3},{4,5,6},{7,8,9}}'
```

이 상수는 세 개의 정수 하위 배열로 이루어진 3×3의 2차원 배열입니다.

배열 상수의 요소를 NULL로 설정하려면 요소 값으로 `NULL`을 씁니다. (`NULL`은 대문자와 소문자를 어떻게 섞어 써도 됩니다.) 실제 문자열 값 "NULL"을 원한다면 큰따옴표로 묶어야 합니다.

(이런 종류의 배열 상수는 사실 [4.1.2.7절](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS-GENERIC)에서 설명한 일반 타입 상수의 특수한 경우일 뿐입니다. 상수는 처음에 문자열로 취급되어 배열 입력 변환 루틴으로 전달됩니다. 명시적인 타입 지정이 필요할 수 있습니다.)

이제 몇 가지 `INSERT` 문을 보여 줄 수 있습니다.

```sql
INSERT INTO sal_emp
    VALUES ('Bill',
    '{10000, 10000, 10000, 10000}',
    '{{"meeting", "lunch"}, {"training", "presentation"}}');

INSERT INTO sal_emp
    VALUES ('Carol',
    '{20000, 25000, 25000, 25000}',
    '{{"breakfast", "consulting"}, {"meeting", "lunch"}}');
```

앞의 두 삽입의 결과는 다음과 같습니다.

```text
SELECT * FROM sal_emp;
 name  |      pay_by_quarter       |                 schedule
-------+---------------------------+-------------------------------------------
 Bill  | {10000,10000,10000,10000} | {{meeting,lunch},{training,presentation}}
 Carol | {20000,25000,25000,25000} | {{breakfast,consulting},{meeting,lunch}}
(2 rows)
```

다차원 배열은 각 차원의 크기가 일치해야 합니다. 일치하지 않으면 오류가 발생합니다. 예를 들면 다음과 같습니다.

```sql
INSERT INTO sal_emp
    VALUES ('Bill',
    '{10000, 10000, 10000, 10000}',
    '{{"meeting", "lunch"}, {"meeting"}}');
ERROR:  malformed array literal: "{{"meeting", "lunch"}, {"meeting"}}"
DETAIL:  Multidimensional arrays must have sub-arrays with matching dimensions.
```

`ARRAY` 생성자 구문도 사용할 수 있습니다.

```sql
INSERT INTO sal_emp
    VALUES ('Bill',
    ARRAY[10000, 10000, 10000, 10000],
    ARRAY[['meeting', 'lunch'], ['training', 'presentation']]);

INSERT INTO sal_emp
    VALUES ('Carol',
    ARRAY[20000, 25000, 25000, 25000],
    ARRAY[['breakfast', 'consulting'], ['meeting', 'lunch']]);
```

배열 요소는 일반적인 SQL 상수나 표현식이라는 점에 주목하세요. 예를 들어 문자열 리터럴은 배열 리터럴에서처럼 큰따옴표가 아니라 작은따옴표로 묶습니다. `ARRAY` 생성자 구문에 관해서는 [4.2.12절](sql-expressions.md#SQL-SYNTAX-ARRAY-CONSTRUCTORS)에서 더 자세히 설명합니다.

## 8.15.3. 배열 접근 {#ARRAYS-ACCESSING}

이제 테이블에 몇 가지 쿼리를 실행할 수 있습니다. 먼저 배열의 단일 요소에 접근하는 방법을 보여 줍니다. 다음 쿼리는 2분기에 급여가 바뀐 직원의 이름을 가져옵니다.

```text
SELECT name FROM sal_emp WHERE pay_by_quarter[1] <> pay_by_quarter[2];

 name
-------
 Carol
(1 row)
```

배열 첨자 숫자는 대괄호 안에 씁니다. 기본적으로 PostgreSQL은 배열에 1부터 시작하는 번호 규칙을 사용합니다. 즉 요소가 `n`개인 배열은 `array[1]`로 시작하여 `array[n]`으로 끝납니다.

다음 쿼리는 모든 직원의 3분기 급여를 가져옵니다.

```text
SELECT pay_by_quarter[3] FROM sal_emp;

 pay_by_quarter
----------------
          10000
          25000
(2 rows)
```

배열의 임의의 직사각형 슬라이스, 즉 하위 배열에도 접근할 수 있습니다. 배열 슬라이스는 하나 이상의 배열 차원에 `lower-bound:upper-bound`를 써서 나타냅니다. 예를 들어 다음 쿼리는 한 주의 처음 이틀에 대한 Bill의 일정에서 첫 번째 항목을 가져옵니다.

```text
SELECT schedule[1:2][1:1] FROM sal_emp WHERE name = 'Bill';

        schedule
------------------------
 {{meeting},{training}}
(1 row)
```

어느 한 차원이라도 슬라이스로 쓰면, 즉 콜론이 들어 있으면 모든 차원을 슬라이스로 취급합니다. (콜론 없이) 숫자만 하나 있는 차원은 1부터 지정한 숫자까지로 취급합니다. 예를 들어 다음 예제처럼 `[2]`는 `[1:2]`로 취급합니다.

```text
SELECT schedule[1:2][2] FROM sal_emp WHERE name = 'Bill';

                 schedule
-------------------------------------------
 {{meeting,lunch},{training,presentation}}
(1 row)
```

슬라이스가 아닌 경우와 혼동하지 않으려면 모든 차원에 슬라이스 구문을 사용하는 것이 가장 좋습니다. 예를 들어 `[2][1:1]`이 아니라 `[1:2][1:1]`을 사용하세요.

슬라이스 지정자의 `lower-bound`와 `upper-bound` 가운데 하나 또는 둘 다 생략할 수 있으며, 빠진 경계는 배열 첨자의 하한이나 상한으로 대체됩니다. 예를 들면 다음과 같습니다.

```text
SELECT schedule[:2][2:] FROM sal_emp WHERE name = 'Bill';

        schedule
------------------------
 {{lunch},{presentation}}
(1 row)

SELECT schedule[:][1:1] FROM sal_emp WHERE name = 'Bill';

        schedule
------------------------
 {{meeting},{training}}
(1 row)
```

배열 자체나 첨자 표현식 가운데 하나가 null이면 배열 첨자 표현식은 null을 반환합니다. 또한 첨자가 배열 경계 밖에 있으면 null이 반환됩니다(이 경우 오류가 발생하지 않습니다). 예를 들어 `schedule`의 차원이 현재 `[1:3][1:2]`이면 `schedule[3][3]`을 참조하면 NULL이 나옵니다. 마찬가지로 첨자의 수가 잘못된 배열 참조는 오류가 아니라 null을 냅니다.

배열 자체나 첨자 표현식 가운데 하나가 null이면 배열 슬라이스 표현식도 마찬가지로 null을 냅니다. 하지만 현재 배열 경계를 완전히 벗어난 배열 슬라이스를 선택하는 것과 같은 다른 경우에는 슬라이스 표현식이 null 대신 빈(0차원) 배열을 냅니다. (이는 슬라이스가 아닌 경우의 동작과 일치하지 않으며 역사적인 이유로 이렇게 되어 있습니다.) 요청한 슬라이스가 배열 경계와 부분적으로 겹치면 null을 반환하는 대신 겹치는 영역으로만 조용히 줄어듭니다.

배열 값의 현재 차원은 `array_dims` 함수로 가져올 수 있습니다.

```text
SELECT array_dims(schedule) FROM sal_emp WHERE name = 'Carol';

 array_dims
------------
 [1:2][1:2]
(1 row)
```

`array_dims`는 `text` 결과를 생성하므로 사람이 읽기에는 편리하지만 프로그램에는 불편할 수 있습니다. 차원은 지정한 배열 차원의 상한과 하한을 각각 반환하는 `array_upper`와 `array_lower`로도 가져올 수 있습니다.

```text
SELECT array_upper(schedule, 1) FROM sal_emp WHERE name = 'Carol';

 array_upper
-------------
           2
(1 row)
```

`array_length`는 지정한 배열 차원의 길이를 반환합니다.

```text
SELECT array_length(schedule, 1) FROM sal_emp WHERE name = 'Carol';

 array_length
--------------
            2
(1 row)
```

`cardinality`는 모든 차원에 걸쳐 배열에 있는 요소의 총개수를 반환합니다. 이는 사실상 `unnest`를 호출했을 때 나오는 행의 수입니다.

```text
SELECT cardinality(schedule) FROM sal_emp WHERE name = 'Carol';

 cardinality
-------------
           4
(1 row)
```

## 8.15.4. 배열 수정 {#ARRAYS-MODIFYING}

배열 값은 완전히 대체할 수 있습니다.

```sql
UPDATE sal_emp SET pay_by_quarter = '{25000,25000,27000,27000}'
    WHERE name = 'Carol';
```

또는 `ARRAY` 표현식 구문을 사용할 수 있습니다.

```sql
UPDATE sal_emp SET pay_by_quarter = ARRAY[25000,25000,27000,27000]
    WHERE name = 'Carol';
```

배열의 단일 요소를 갱신하거나

```sql
UPDATE sal_emp SET pay_by_quarter[4] = 15000
    WHERE name = 'Bill';
```

슬라이스를 갱신할 수도 있습니다.

```sql
UPDATE sal_emp SET pay_by_quarter[1:2] = '{27000,27000}'
    WHERE name = 'Carol';
```

`lower-bound`와 `upper-bound` 가운데 하나 또는 둘 다 생략한 슬라이스 구문도 사용할 수 있지만, NULL이나 0차원이 아닌 배열 값을 갱신할 때만 가능합니다(그러지 않으면 대신 사용할 기존 첨자 한계가 없습니다).

저장된 배열 값은 아직 없는 요소에 할당하여 확장할 수 있습니다. 이전에 있던 요소와 새로 할당한 요소 사이의 위치는 null로 채워집니다. 예를 들어 배열 `myarray`에 현재 요소가 4개 있다면 `myarray[6]`에 할당하는 갱신을 한 후에는 요소가 6개가 되며, `myarray[5]`에는 null이 들어갑니다. 현재 이런 방식의 확장은 다차원 배열이 아니라 1차원 배열에만 허용됩니다.

첨자를 사용한 할당으로 1부터 시작하는 첨자를 사용하지 않는 배열을 생성할 수 있습니다. 예를 들어 `myarray[-2:7]`에 할당하면 첨자 값이 -2부터 7까지인 배열을 생성할 수 있습니다.

연결 연산자 `||`를 사용하여 새 배열 값을 구성할 수도 있습니다.

```text
SELECT ARRAY[1,2] || ARRAY[3,4];
 ?column?
-----------
 {1,2,3,4}
(1 row)

SELECT ARRAY[5,6] || ARRAY[[1,2],[3,4]];
      ?column?
---------------------
 {{5,6},{1,2},{3,4}}
(1 row)
```

연결 연산자를 사용하면 1차원 배열의 앞이나 뒤에 단일 요소를 밀어 넣을 수 있습니다. 또한 두 개의 `N`차원 배열이나, `N`차원 배열과 `N+1`차원 배열도 받아들입니다.

1차원 배열의 앞이나 뒤에 단일 요소를 밀어 넣으면 결과는 배열 피연산자와 하한 첨자가 같은 배열입니다. 예를 들면 다음과 같습니다.

```text
SELECT array_dims(1 || '[0:1]={2,3}'::int[]);
 array_dims
------------
 [0:2]
(1 row)

SELECT array_dims(ARRAY[1,2] || 3);
 array_dims
------------
 [1:3]
(1 row)
```

차원 수가 같은 두 배열을 연결하면 결과는 왼쪽 피연산자의 바깥쪽 차원의 하한 첨자를 유지합니다. 결과는 왼쪽 피연산자의 모든 요소 뒤에 오른쪽 피연산자의 모든 요소가 오는 배열입니다. 예를 들면 다음과 같습니다.

```text
SELECT array_dims(ARRAY[1,2] || ARRAY[3,4,5]);
 array_dims
------------
 [1:5]
(1 row)

SELECT array_dims(ARRAY[[1,2],[3,4]] || ARRAY[[5,6],[7,8],[9,0]]);
 array_dims
------------
 [1:5][1:2]
(1 row)
```

`N`차원 배열을 `N+1`차원 배열의 앞이나 뒤에 밀어 넣으면 결과는 위의 요소와 배열의 경우와 비슷합니다. 각 `N`차원 하위 배열은 본질적으로 `N+1`차원 배열의 바깥쪽 차원의 요소입니다. 예를 들면 다음과 같습니다.

```text
SELECT array_dims(ARRAY[1,2] || ARRAY[[3,4],[5,6]]);
 array_dims
------------
 [1:3][1:2]
(1 row)
```

`array_prepend`, `array_append`, `array_cat` 함수를 사용하여 배열을 구성할 수도 있습니다. 앞의 두 함수는 1차원 배열만 지원하지만 `array_cat`은 다차원 배열을 지원합니다. 몇 가지 예는 다음과 같습니다.

```text
SELECT array_prepend(1, ARRAY[2,3]);
 array_prepend
---------------
 {1,2,3}
(1 row)

SELECT array_append(ARRAY[1,2], 3);
 array_append
--------------
 {1,2,3}
(1 row)

SELECT array_cat(ARRAY[1,2], ARRAY[3,4]);
 array_cat
-----------
 {1,2,3,4}
(1 row)

SELECT array_cat(ARRAY[[1,2],[3,4]], ARRAY[5,6]);
      array_cat
---------------------
 {{1,2},{3,4},{5,6}}
(1 row)

SELECT array_cat(ARRAY[5,6], ARRAY[[1,2],[3,4]]);
      array_cat
---------------------
 {{5,6},{1,2},{3,4}}
```

단순한 경우에는 이 함수들을 직접 사용하는 것보다 위에서 설명한 연결 연산자를 사용하는 것이 좋습니다. 하지만 연결 연산자는 세 가지 경우를 모두 처리하도록 오버로드되어 있으므로, 모호함을 피하기 위해 함수 가운데 하나를 사용하는 것이 도움이 되는 상황이 있습니다. 예를 들어 다음을 생각해 보세요.

```text
SELECT ARRAY[1, 2] || '{3, 4}';  -- the untyped literal is taken as an array
 ?column?
-----------
 {1,2,3,4}

SELECT ARRAY[1, 2] || '7';                 -- so is this one
ERROR:  malformed array literal: "7"

SELECT ARRAY[1, 2] || NULL;                -- so is an undecorated NULL
 ?column?
----------
 {1,2}
(1 row)

SELECT array_append(ARRAY[1, 2], NULL);    -- this might have been meant
 array_append
--------------
 {1,2,NULL}
```

위의 예제에서 파서는 연결 연산자의 한쪽에서 정수 배열을, 다른 쪽에서 타입이 결정되지 않은 상수를 봅니다. 파서가 상수의 타입을 해석하는 데 사용하는 휴리스틱은 연산자의 다른 입력과 같은 타입, 즉 이 경우 정수 배열이라고 가정하는 것입니다. 따라서 연결 연산자는 `array_append`가 아니라 `array_cat`을 나타내는 것으로 추정됩니다. 이것이 잘못된 선택일 때는 상수를 배열의 요소 타입으로 캐스트하여 고칠 수 있지만, `array_append`를 명시적으로 사용하는 것이 더 나은 해결책일 수 있습니다.

## 8.15.5. 배열 검색 {#ARRAYS-SEARCHING}

배열에서 값을 검색하려면 각 값을 검사해야 합니다. 배열의 크기를 안다면 수동으로 할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM sal_emp WHERE pay_by_quarter[1] = 10000 OR
                            pay_by_quarter[2] = 10000 OR
                            pay_by_quarter[3] = 10000 OR
                            pay_by_quarter[4] = 10000;
```

하지만 이는 큰 배열에서는 금방 번거로워지고, 배열의 크기를 모를 때는 도움이 되지 않습니다. 다른 방법은 [9.26절](functions-comparisons.md)에 설명되어 있습니다. 위의 쿼리는 다음으로 바꿀 수 있습니다.

```sql
SELECT * FROM sal_emp WHERE 10000 = ANY (pay_by_quarter);
```

또한 배열의 모든 값이 10000인 행을 다음과 같이 찾을 수 있습니다.

```sql
SELECT * FROM sal_emp WHERE 10000 = ALL (pay_by_quarter);
```

또는 `generate_subscripts` 함수를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM
   (SELECT pay_by_quarter,
           generate_subscripts(pay_by_quarter, 1) AS s
      FROM sal_emp) AS foo
 WHERE pay_by_quarter[s] = 10000;
```

이 함수는 [표 9.71](functions-srf.md#FUNCTIONS-SRF-SUBSCRIPTS)에 설명되어 있습니다.

왼쪽 피연산자가 오른쪽 피연산자와 겹치는지 검사하는 `&&` 연산자를 사용하여 배열을 검색할 수도 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM sal_emp WHERE pay_by_quarter && ARRAY[10000];
```

이 연산자와 다른 배열 연산자는 [9.20절](functions-array.md)에 더 자세히 설명되어 있습니다. [11.2절](indexes-types.md)에서 설명하는 것처럼 적절한 인덱스로 속도를 높일 수 있습니다.

`array_position`과 `array_positions` 함수를 사용하여 배열에서 특정 값을 검색할 수도 있습니다. 전자는 배열에서 값이 처음 나타나는 위치의 첨자를 반환하고, 후자는 배열에서 값이 나타나는 모든 위치의 첨자가 들어 있는 배열을 반환합니다. 예를 들면 다음과 같습니다.

```text
SELECT array_position(ARRAY['sun','mon','tue','wed','thu','fri','sat'], 'mon');
 array_position
----------------
              2
(1 row)

SELECT array_positions(ARRAY[1, 4, 3, 1, 3, 4, 2, 1], 1);
 array_positions
-----------------
 {1,4,8}
(1 row)
```

!!! tip "Tip"

    배열은 집합이 아닙니다. 특정 배열 요소를 검색하는 것은 데이터베이스 설계가 잘못되었다는 신호일 수 있습니다. 배열 요소가 될 각 항목마다 행이 하나씩 있는 별도의 테이블을 사용하는 것을 고려하세요. 이렇게 하면 검색하기 더 쉽고, 요소 수가 많을 때 확장성도 더 좋을 가능성이 높습니다.

## 8.15.6. 배열 입력 및 출력 구문 {#ARRAYS-IO}

배열 값의 외부 텍스트 표현은 배열 요소 타입의 I/O 변환 규칙에 따라 해석되는 항목과, 배열 구조를 나타내는 장식으로 이루어집니다. 장식은 배열 값을 감싸는 중괄호(`{`와 `}`)와 인접한 항목 사이의 구분자 문자로 이루어집니다. 구분자 문자는 보통 쉼표(`,`)이지만 다른 문자일 수도 있으며, 배열 요소 타입의 `typdelim` 설정으로 결정됩니다. PostgreSQL 배포판이 제공하는 표준 데이터 타입은 세미콜론(`;`)을 사용하는 `box` 타입을 제외하고 모두 쉼표를 사용합니다. 다차원 배열에서는 각 차원(행, 평면, 정육면체 등)이 자체 수준의 중괄호를 가지며, 같은 수준에서 인접한 중괄호 항목 사이에 구분자를 써야 합니다.

배열 출력 루틴은 요소 값이 빈 문자열이거나, 중괄호, 구분자 문자, 큰따옴표, 백슬래시, 공백이 들어 있거나, `NULL`이라는 단어와 일치하면 큰따옴표로 묶습니다. 요소 값에 포함된 큰따옴표와 백슬래시는 백슬래시로 이스케이프됩니다. 숫자 데이터 타입에서는 큰따옴표가 절대 나타나지 않는다고 가정해도 안전하지만, 텍스트 데이터 타입에서는 따옴표가 있는 경우와 없는 경우에 모두 대비해야 합니다.

기본적으로 배열 차원의 하한 인덱스 값은 1로 설정됩니다. 하한이 다른 배열을 나타내려면 배열 내용을 쓰기 전에 배열 첨자 범위를 명시적으로 지정할 수 있습니다. 이 장식은 각 배열 차원의 하한과 상한을 감싸는 대괄호(`[]`)와 그 사이의 콜론(`:`) 구분자 문자로 이루어집니다. 배열 차원 장식 뒤에는 등호(`=`)가 옵니다. 예를 들면 다음과 같습니다.

```text
SELECT f1[1][-2][3] AS e1, f1[1][-1][5] AS e2
 FROM (SELECT '[1:1][-2:-1][3:5]={{{1,2,3},{4,5,6}}}'::int[] AS f1) AS ss;

 e1 | e2
----+----
  1 |  6
(1 row)
```

배열 출력 루틴은 하한 가운데 하나 이상이 1이 아닐 때만 결과에 명시적인 차원을 포함합니다.

요소에 쓴 값이 `NULL`이면(대소문자 변형 포함) 그 요소를 NULL로 간주합니다. 따옴표나 백슬래시가 있으면 이 동작이 비활성화되므로 리터럴 문자열 값 "NULL"을 입력할 수 있습니다. 또한 PostgreSQL 8.2 이전 버전과의 하위 호환성을 위해 [array_nulls](runtime-config-compatible.md#GUC-ARRAY-NULLS) 구성 매개변수를 `off`로 설정하여 `NULL`을 NULL로 인식하지 않게 할 수 있습니다.

앞에서 본 것처럼 배열 값을 쓸 때 개별 배열 요소를 큰따옴표로 묶을 수 있습니다. 그러지 않으면 요소 값이 배열 값 파서를 혼란스럽게 할 경우에는 *반드시* 묶어야 합니다. 예를 들어 중괄호, 쉼표(또는 데이터 타입의 구분자 문자), 큰따옴표, 백슬래시, 앞뒤 공백이 있는 요소는 큰따옴표로 묶어야 합니다. 빈 문자열과 `NULL`이라는 단어와 일치하는 문자열도 따옴표로 묶어야 합니다. 따옴표로 묶은 배열 요소 값에 큰따옴표나 백슬래시를 넣으려면 그 앞에 백슬래시를 붙입니다. 또는 따옴표를 사용하지 않고, 배열 구문으로 간주될 수 있는 모든 데이터 문자를 백슬래시 이스케이프로 보호할 수도 있습니다.

왼쪽 중괄호 앞이나 오른쪽 중괄호 뒤에 공백을 추가할 수 있습니다. 개별 항목 문자열의 앞이나 뒤에도 공백을 추가할 수 있습니다. 이 모든 경우에 공백은 무시됩니다. 하지만 큰따옴표로 묶은 요소 안의 공백이나, 양쪽이 요소의 공백이 아닌 문자로 둘러싸인 공백은 무시되지 않습니다.

!!! tip "Tip"

    SQL 명령에서 배열 값을 쓸 때는 배열 리터럴 구문보다 `ARRAY` 생성자 구문([4.2.12절](sql-expressions.md#SQL-SYNTAX-ARRAY-CONSTRUCTORS) 참고)이 다루기 쉬운 경우가 많습니다. `ARRAY`에서 개별 요소 값은 배열의 구성원이 아닐 때와 같은 방식으로 씁니다.
