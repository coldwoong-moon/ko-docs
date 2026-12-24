<!-- 원문: https://www.postgresql.org/docs/19/rowtypes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.16. 복합 타입 {#ROWTYPES}

*복합 타입*은 행이나 레코드의 구조를 나타냅니다. 본질적으로 필드 이름과 그 데이터 타입의 목록일 뿐입니다. PostgreSQL에서는 단순한 타입을 사용할 수 있는 많은 방식 그대로 복합 타입을 사용할 수 있습니다. 예를 들어 테이블의 열을 복합 타입으로 선언할 수 있습니다.

## 8.16.1. 복합 타입의 선언 {#ROWTYPES-DECLARING}

복합 타입을 정의하는 두 가지 간단한 예는 다음과 같습니다.

```sql
CREATE TYPE complex AS (
    r       double precision,
    i       double precision
);

CREATE TYPE inventory_item AS (
    name            text,
    supplier_id     integer,
    price           numeric
);
```

구문은 `CREATE TABLE`과 비슷하지만 필드 이름과 타입만 지정할 수 있습니다. 현재는 (`NOT NULL` 같은) 제약 조건을 포함할 수 없습니다. `AS` 키워드가 필수라는 점에 유의하세요. 이 키워드가 없으면 시스템이 다른 종류의 `CREATE TYPE` 명령을 의도한 것으로 생각하여 이상한 구문 오류가 발생합니다.

타입을 정의했으면 이를 사용하여 테이블을 생성하거나

```sql
CREATE TABLE on_hand (
    item      inventory_item,
    count     integer
);

INSERT INTO on_hand VALUES (ROW('fuzzy dice', 42, 1.99), 1000);
```

함수를 생성할 수 있습니다.

```sql
CREATE FUNCTION price_extension(inventory_item, integer) RETURNS numeric
AS 'SELECT $1.price * $2' LANGUAGE SQL;

SELECT price_extension(item, 10) FROM on_hand;
```

테이블을 생성할 때마다 테이블의 행 타입을 나타내는, 테이블과 이름이 같은 복합 타입도 자동으로 생성됩니다. 예를 들어 다음과 같이 했다면

```sql
CREATE TABLE inventory_item (
    name            text,
    supplier_id     integer REFERENCES suppliers,
    price           numeric CHECK (price > 0)
);
```

위에 나온 것과 같은 `inventory_item` 복합 타입이 부산물로 생기며, 위와 똑같이 사용할 수 있습니다. 하지만 현재 구현의 중요한 제한에 유의하세요. 복합 타입에는 제약 조건이 연결되지 않으므로, 테이블 정의에 나온 제약 조건은 테이블 밖의 복합 타입 값에 *적용되지 않습니다*. (이를 우회하려면 복합 타입에 대한 *도메인*을 생성하고, 원하는 제약 조건을 도메인의 `CHECK` 제약 조건으로 적용하세요.)

## 8.16.2. 복합 값 구성 {#ROWTYPES-CONSTRUCTING}

복합 값을 리터럴 상수로 쓰려면 필드 값을 괄호로 묶고 쉼표로 구분합니다. 어떤 필드 값이든 큰따옴표로 묶을 수 있으며, 쉼표나 괄호가 들어 있으면 반드시 묶어야 합니다. (자세한 내용은 [아래](#ROWTYPES-IO-SYNTAX)에 나옵니다.) 따라서 복합 상수의 일반적인 형식은 다음과 같습니다.

```text
'( val1 , val2 , ... )'
```

예를 들면 다음과 같습니다.

```text
'("fuzzy dice",42,1.99)'
```

이는 위에서 정의한 `inventory_item` 타입의 유효한 값입니다. 필드를 NULL로 만들려면 목록의 해당 위치에 아무 문자도 쓰지 않습니다. 예를 들어 다음 상수는 세 번째 필드를 NULL로 지정합니다.

```text
'("fuzzy dice",42,)'
```

NULL이 아니라 빈 문자열을 원한다면 큰따옴표를 씁니다.

```text
'("",42,)'
```

여기에서 첫 번째 필드는 NULL이 아닌 빈 문자열이고 세 번째 필드는 NULL입니다.

(이 상수들은 사실 [4.1.2.7절](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS-GENERIC)에서 설명한 일반 타입 상수의 특수한 경우일 뿐입니다. 상수는 처음에 문자열로 취급되어 복합 타입 입력 변환 루틴으로 전달됩니다. 상수를 어떤 타입으로 변환할지 알려 주기 위해 명시적인 타입 지정이 필요할 수 있습니다.)

`ROW` 표현식 구문을 사용하여 복합 값을 구성할 수도 있습니다. 여러 겹의 따옴표를 걱정할 필요가 없으므로 대부분의 경우 문자열 리터럴 구문보다 훨씬 간단하게 사용할 수 있습니다. 위에서 이미 이 방법을 사용했습니다.

```text
ROW('fuzzy dice', 42, 1.99)
ROW('', 42, NULL)
```

표현식에 필드가 둘 이상 있으면 ROW 키워드는 사실 선택 사항이므로 다음과 같이 단순화할 수 있습니다.

```text
('fuzzy dice', 42, 1.99)
('', 42, NULL)
```

`ROW` 표현식 구문에 관해서는 [4.2.13절](sql-expressions.md#SQL-SYNTAX-ROW-CONSTRUCTORS)에서 더 자세히 설명합니다.

## 8.16.3. 복합 타입 접근 {#ROWTYPES-ACCESSING}

복합 열의 필드에 접근하려면 테이블 이름에서 필드를 선택하는 것과 매우 비슷하게 점과 필드 이름을 씁니다. 사실 테이블 이름에서 선택하는 것과 너무 비슷해서, 파서를 혼란스럽게 하지 않으려면 괄호를 사용해야 하는 경우가 많습니다. 예를 들어 `on_hand` 예제 테이블에서 일부 하위 필드를 다음과 같이 선택하려고 할 수 있습니다.

```sql
SELECT item.name FROM on_hand WHERE item.price > 9.99;
```

SQL 구문 규칙에 따라 `item`이라는 이름은 `on_hand`의 열 이름이 아니라 테이블 이름으로 간주되므로 이 쿼리는 작동하지 않습니다. 다음과 같이 써야 합니다.

```sql
SELECT (item).name FROM on_hand WHERE (item).price > 9.99;
```

또는 (예를 들어 여러 테이블을 사용하는 쿼리에서) 테이블 이름도 사용해야 한다면 다음과 같이 씁니다.

```sql
SELECT (on_hand.item).name FROM on_hand WHERE (on_hand.item).price > 9.99;
```

이제 괄호로 묶은 객체가 `item` 열에 대한 참조로 올바르게 해석되고, 거기에서 하위 필드를 선택할 수 있습니다.

복합 값에서 필드를 선택할 때마다 비슷한 구문 문제가 적용됩니다. 예를 들어 복합 값을 반환하는 함수의 결과에서 필드 하나만 선택하려면 다음과 같이 써야 합니다.

```sql
SELECT (my_func(...)).field FROM ...
```

추가 괄호가 없으면 구문 오류가 발생합니다.

특수 필드 이름 `*`는 "모든 필드"를 의미하며, [8.16.5절](#ROWTYPES-USAGE)에서 더 자세히 설명합니다.

## 8.16.4. 복합 타입 수정 {#ROWTYPES-MODIFYING}

복합 열을 삽입하고 갱신하는 올바른 구문의 예는 다음과 같습니다. 먼저 전체 열을 삽입하거나 갱신하는 예입니다.

```sql
INSERT INTO mytab (complex_col) VALUES((1.1,2.2));

UPDATE mytab SET complex_col = ROW(1.1,2.2) WHERE ...;
```

첫 번째 예는 `ROW`를 생략하고 두 번째 예는 사용합니다. 어느 쪽으로든 할 수 있습니다.

복합 열의 개별 하위 필드를 갱신할 수 있습니다.

```sql
UPDATE mytab SET complex_col.r = (complex_col).r + 1 WHERE ...;
```

여기에서 `SET` 바로 뒤에 나타나는 열 이름은 괄호로 묶을 필요가 없지만(사실 묶을 수도 없습니다), 등호 오른쪽의 표현식에서 같은 열을 참조할 때는 괄호가 필요하다는 점에 주목하세요.

`INSERT`의 대상으로 하위 필드를 지정할 수도 있습니다.

```sql
INSERT INTO mytab (complex_col.r, complex_col.i) VALUES(1.1, 2.2);
```

열의 모든 하위 필드에 값을 제공하지 않으면 나머지 하위 필드는 null 값으로 채워집니다.

## 8.16.5. 쿼리에서 복합 타입 사용하기 {#ROWTYPES-USAGE}

쿼리의 복합 타입과 관련된 여러 가지 특수 구문 규칙과 동작이 있습니다. 이 규칙들은 유용한 지름길을 제공하지만, 그 뒤에 있는 논리를 모르면 혼란스러울 수 있습니다.

PostgreSQL에서 쿼리의 테이블 이름(또는 별칭)에 대한 참조는 사실상 테이블의 현재 행의 복합 값에 대한 참조입니다. 예를 들어 [위](#ROWTYPES-DECLARING)에 나온 `inventory_item` 테이블이 있다면 다음과 같이 쓸 수 있습니다.

```sql
SELECT c FROM inventory_item c;
```

이 쿼리는 하나의 복합 값 열을 생성하므로 다음과 같은 출력을 얻을 수 있습니다.

```text
           c
------------------------
 ("fuzzy dice",42,1.99)
(1 row)
```

하지만 단순한 이름은 테이블 이름보다 먼저 열 이름과 대조되므로, 이 예제는 쿼리의 테이블에 `c`라는 열이 없기 때문에 작동한다는 점에 유의하세요.

일반적인 한정된 열 이름 구문 `table_name.column_name`은 테이블의 현재 행의 복합 값에 [필드 선택](sql-expressions.md#FIELD-SELECTION)을 적용하는 것으로 이해할 수 있습니다. (효율성을 위해 실제로 그렇게 구현되어 있지는 않습니다.)

다음과 같이 쓰면

```sql
SELECT c.* FROM inventory_item c;
```

SQL 표준에 따라 테이블의 내용이 별도의 열로 확장되어 나와야 합니다.

```text
    name    | supplier_id | price
------------+-------------+-------
 fuzzy dice |          42 |  1.99
(1 row)
```

쿼리가 다음과 같은 것처럼 됩니다.

```sql
SELECT c.name, c.supplier_id, c.price FROM inventory_item c;
```

PostgreSQL은 이 확장 동작을 모든 복합 값 표현식에 적용합니다. 하지만 [위](#ROWTYPES-ACCESSING)에 나온 것처럼 `.*`를 적용하는 값이 단순한 테이블 이름이 아닐 때는 항상 괄호로 묶어야 합니다. 예를 들어 `myfunc()`가 `a`, `b`, `c` 열이 있는 복합 타입을 반환하는 함수라면 다음 두 쿼리의 결과는 같습니다.

```sql
SELECT (myfunc(x)).* FROM some_table;
SELECT (myfunc(x)).a, (myfunc(x)).b, (myfunc(x)).c FROM some_table;
```

!!! tip "Tip"

    PostgreSQL은 실제로 첫 번째 형식을 두 번째 형식으로 변환하여 열 확장을 처리합니다. 따라서 이 예제에서는 어느 구문을 사용하든 `myfunc()`가 행마다 세 번 호출됩니다. 비용이 많이 드는 함수라면 이를 피하고 싶을 수 있으며, 다음과 같은 쿼리로 피할 수 있습니다.

    ```sql
    SELECT m.* FROM some_table, LATERAL myfunc(x) AS m;
    ```

    함수를 `LATERAL FROM` 항목에 두면 행마다 두 번 이상 호출되지 않습니다. `m.*`는 여전히 `m.a, m.b, m.c`로 확장되지만, 이제 이 변수들은 `FROM` 항목의 출력에 대한 참조일 뿐입니다. (여기에서 `LATERAL` 키워드는 선택 사항이지만, 함수가 `some_table`에서 `x`를 얻는다는 것을 명확히 하기 위해 표시했습니다.)

`composite_value.*` 구문은 [`SELECT` 출력 목록](queries-select-lists.md), `INSERT`/`UPDATE`/`DELETE`/`MERGE`의 [`RETURNING` 목록](dml-returning.md), [`VALUES` 절](queries-values.md), [행 생성자](sql-expressions.md#SQL-SYNTAX-ROW-CONSTRUCTORS)의 최상위 수준에 나타날 때 이런 종류의 열 확장을 일으킵니다. 다른 모든 상황에서는 (이러한 구성 가운데 하나의 안에 중첩된 경우 포함) 복합 값에 `.*`를 붙여도 값이 바뀌지 않습니다. "모든 열"을 의미하므로 같은 복합 값이 다시 생성되기 때문입니다. 예를 들어 `somefunc()`가 복합 값 인수를 받아들인다면 다음 쿼리들은 같습니다.

```sql
SELECT somefunc(c.*) FROM inventory_item c;
SELECT somefunc(c) FROM inventory_item c;
```

두 경우 모두 `inventory_item`의 현재 행이 하나의 복합 값 인수로 함수에 전달됩니다. 이런 경우 `.*`는 아무 일도 하지 않지만, 복합 값을 의도했음을 분명히 하므로 사용하는 것이 좋은 스타일입니다. 특히 파서는 `c.*`의 `c`가 열 이름이 아니라 테이블 이름이나 별칭을 참조하는 것으로 간주하므로 모호함이 없습니다. 반면 `.*`가 없으면 `c`가 테이블 이름을 의미하는지 열 이름을 의미하는지 분명하지 않으며, 사실 `c`라는 열이 있으면 열 이름 해석이 우선합니다.

이 개념을 보여 주는 또 다른 예로, 다음 쿼리들은 모두 같은 의미입니다.

```sql
SELECT * FROM inventory_item c ORDER BY c;
SELECT * FROM inventory_item c ORDER BY c.*;
SELECT * FROM inventory_item c ORDER BY ROW(c.*);
```

이 `ORDER BY` 절은 모두 행의 복합 값을 지정하므로, [9.26.6절](functions-comparisons.md#COMPOSITE-TYPE-COMPARISON)에서 설명하는 규칙에 따라 행을 정렬합니다. 하지만 `inventory_item`에 `c`라는 열이 있다면 첫 번째 경우는 그 열로만 정렬한다는 뜻이 되므로 다른 경우와 달라집니다. 앞에 나온 열 이름을 고려하면 다음 쿼리들도 위의 쿼리와 동등합니다.

```sql
SELECT * FROM inventory_item c ORDER BY ROW(c.name, c.supplier_id, c.price);
SELECT * FROM inventory_item c ORDER BY (c.name, c.supplier_id, c.price);
```

(마지막 경우는 `ROW` 키워드를 생략한 행 생성자를 사용합니다.)

복합 값과 관련된 또 다른 특수 구문 동작은 복합 값의 필드를 추출하는 데 *함수 표기*를 사용할 수 있다는 것입니다. 간단히 설명하면 `field(table)`과 `table.field` 표기는 서로 바꿔 쓸 수 있습니다. 예를 들어 다음 쿼리들은 동등합니다.

```sql
SELECT c.name FROM inventory_item c WHERE c.price > 1000;
SELECT name(c) FROM inventory_item c WHERE price(c) > 1000;
```

더욱이 복합 타입의 단일 인수를 받아들이는 함수가 있다면 어느 표기로든 호출할 수 있습니다. 다음 쿼리들은 모두 동등합니다.

```sql
SELECT somefunc(c) FROM inventory_item c;
SELECT somefunc(c.*) FROM inventory_item c;
SELECT c.somefunc FROM inventory_item c;
```

함수 표기와 필드 표기 사이의 이러한 동등성 덕분에 복합 타입에 대한 함수를 사용하여 "계산된 필드"를 구현할 수 있습니다. 위의 마지막 쿼리를 사용하는 애플리케이션은 `somefunc`가 테이블의 실제 열이 아니라는 것을 직접 알 필요가 없습니다.

!!! tip "Tip"

    이러한 동작 때문에, 단일 복합 타입 인수를 받는 함수에 그 복합 타입의 필드와 같은 이름을 지정하는 것은 현명하지 않습니다. 모호한 경우 필드 이름 구문을 사용하면 필드 이름 해석이 선택되고, 함수 호출 구문을 사용하면 함수가 선택됩니다. 하지만 PostgreSQL 11 이전 버전은 호출 구문상 반드시 함수 호출이어야 하는 경우가 아니면 항상 필드 이름 해석을 선택했습니다. 이전 버전에서 함수 해석을 강제하는 한 가지 방법은 함수 이름을 스키마로 한정하는 것, 즉 `schema.func(compositevalue)`라고 쓰는 것입니다.

## 8.16.6. 복합 타입 입력 및 출력 구문 {#ROWTYPES-IO-SYNTAX}

복합 값의 외부 텍스트 표현은 개별 필드 타입의 I/O 변환 규칙에 따라 해석되는 항목과, 복합 구조를 나타내는 장식으로 이루어집니다. 장식은 전체 값을 감싸는 괄호(`(`와 `)`)와 인접한 항목 사이의 쉼표(`,`)로 이루어집니다. 괄호 밖의 공백은 무시되지만, 괄호 안의 공백은 필드 값의 일부로 간주되며, 필드 데이터 타입의 입력 변환 규칙에 따라 의미가 있을 수도 있고 없을 수도 있습니다. 예를 들어 다음에서

```text
'(  42)'
```

필드 타입이 정수이면 공백이 무시되지만 텍스트이면 무시되지 않습니다.

앞에서 본 것처럼 복합 값을 쓸 때 개별 필드 값을 큰따옴표로 묶을 수 있습니다. 그러지 않으면 필드 값이 복합 값 파서를 혼란스럽게 할 경우에는 *반드시* 묶어야 합니다. 특히 괄호, 쉼표, 큰따옴표, 백슬래시가 있는 필드는 큰따옴표로 묶어야 합니다. 따옴표로 묶은 복합 필드 값에 큰따옴표나 백슬래시를 넣으려면 그 앞에 백슬래시를 붙입니다. (또한 큰따옴표로 묶은 필드 값 안의 큰따옴표 쌍은 SQL 리터럴 문자열의 작은따옴표 규칙과 비슷하게 큰따옴표 문자 하나를 나타내는 것으로 간주됩니다.) 또는 따옴표를 사용하지 않고, 복합 구문으로 간주될 수 있는 모든 데이터 문자를 백슬래시 이스케이프로 보호할 수도 있습니다.

완전히 빈 필드 값(쉼표나 괄호 사이에 아무 문자도 없음)은 NULL을 나타냅니다. NULL이 아니라 빈 문자열인 값을 쓰려면 `""`를 씁니다.

복합 출력 루틴은 필드 값이 빈 문자열이거나 괄호, 쉼표, 큰따옴표, 백슬래시, 공백이 들어 있으면 큰따옴표로 묶습니다. (공백의 경우 꼭 필요하지는 않지만 읽기 쉽게 해 줍니다.) 필드 값에 포함된 큰따옴표와 백슬래시는 두 번 표시됩니다.

!!! tip "Tip"

    SQL 명령에서 복합 값을 쓸 때는 보통 복합 리터럴 구문보다 `ROW` 생성자 구문이 다루기 쉽습니다. `ROW`에서 개별 필드 값은 복합 값의 구성원이 아닐 때와 같은 방식으로 씁니다.
