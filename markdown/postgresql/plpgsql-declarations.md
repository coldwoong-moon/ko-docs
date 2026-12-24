<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-declarations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.3. 선언 {#PLPGSQL-DECLARATIONS}

블록에서 사용하는 모든 변수는 블록의 선언 섹션에서 선언해야 합니다. (유일한 예외는 정수 값의 범위를 순회하는 `FOR` 루프의 루프 변수가 자동으로 정수 변수로 선언되고, 마찬가지로 커서의 결과를 순회하는 `FOR` 루프의 루프 변수가 자동으로 레코드 변수로 선언된다는 것입니다.)

PL/pgSQL 변수는 `integer`, `varchar`, `char`와 같은 모든 SQL 데이터 타입을 가질 수 있습니다.

다음은 변수 선언의 몇 가지 예입니다.

```text
user_id integer;
quantity numeric(5);
url varchar;
myrow tablename%ROWTYPE;
myfield tablename.columnname%TYPE;
arow RECORD;
```

변수 선언의 일반적인 구문은 다음과 같습니다.

```text
name [ CONSTANT ] type [ COLLATE collation_name ] [ NOT NULL ] [ { DEFAULT | := | = } expression ];
```

`DEFAULT` 절을 지정하면 블록에 들어갈 때 변수에 할당되는 초깃값을 지정합니다. `DEFAULT` 절을 지정하지 않으면 변수는 SQL null 값으로 초기화됩니다. `CONSTANT` 옵션은 초기화 후 변수에 값을 할당하지 못하게 하여, 블록이 지속되는 동안 그 값이 일정하게 유지되도록 합니다. `COLLATE` 옵션은 변수에 사용할 콜레이션을 지정합니다([41.3.6절](#PLPGSQL-DECLARATION-COLLATION) 참고). `NOT NULL`을 지정하면 null 값을 할당할 때 런타임 오류가 발생합니다. `NOT NULL`로 선언한 모든 변수에는 null이 아닌 기본값을 지정해야 합니다. PL/SQL과 호환되는 `:=` 대신 등호(`=`)를 사용할 수 있습니다.

변수의 기본값은 (함수 호출마다 한 번이 아니라) 블록에 들어갈 때마다 평가되어 변수에 할당됩니다. 따라서 예를 들어 `timestamp` 타입의 변수에 `now()`를 할당하면, 변수는 함수가 미리 컴파일된 시각이 아니라 현재 함수 호출의 시각을 갖게 됩니다.

예를 들면 다음과 같습니다.

```text
quantity integer DEFAULT 32;
url varchar := 'http://mysite.com';
transaction_time CONSTANT timestamp with time zone := now();
```

일단 선언되면 변수의 값은 같은 블록의 이후 초기화 표현식에서 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
DECLARE
  x integer := 1;
  y integer := x + 1;
```

## 41.3.1. 함수 매개변수 선언 {#PLPGSQL-DECLARATION-PARAMETERS}

함수에 전달된 매개변수에는 식별자 `$1`, `$2` 등의 이름이 붙습니다. 선택적으로 가독성을 높이기 위해 `$n` 매개변수 이름에 대한 별칭을 선언할 수 있습니다. 그러면 별칭이나 숫자 식별자 가운데 어느 것으로든 매개변수 값을 참조할 수 있습니다.

별칭을 만드는 방법은 두 가지입니다. 선호되는 방법은 `CREATE FUNCTION` 명령에서 매개변수에 이름을 지정하는 것입니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION sales_tax(subtotal real) RETURNS real AS $$
BEGIN
    RETURN subtotal * 0.06;
END;
$$ LANGUAGE plpgsql;
```

다른 방법은 다음과 같은 선언 구문을 사용하여 별칭을 명시적으로 선언하는 것입니다.

```text
name ALIAS FOR $n;
```

같은 예제를 이 스타일로 쓰면 다음과 같습니다.

```sql
CREATE FUNCTION sales_tax(real) RETURNS real AS $$
DECLARE
    subtotal ALIAS FOR $1;
BEGIN
    RETURN subtotal * 0.06;
END;
$$ LANGUAGE plpgsql;
```

!!! note "Note"

    이 두 예제는 완전히 동등하지는 않습니다. 첫 번째 경우에는 `subtotal`을 `sales_tax.subtotal`로 참조할 수 있지만, 두 번째 경우에는 그럴 수 없습니다. (안쪽 블록에 레이블을 붙였다면 대신 그 레이블로 `subtotal`을 한정할 수 있습니다.)

몇 가지 예를 더 들면 다음과 같습니다.

```sql
CREATE FUNCTION instr(varchar, integer) RETURNS integer AS $$
DECLARE
    v_string ALIAS FOR $1;
    index ALIAS FOR $2;
BEGIN
    -- some computations using v_string and index here
END;
$$ LANGUAGE plpgsql;


CREATE FUNCTION concat_selected_fields(in_t sometablename) RETURNS text AS $$
BEGIN
    RETURN in_t.f1 || in_t.f3 || in_t.f5 || in_t.f7;
END;
$$ LANGUAGE plpgsql;
```

PL/pgSQL 함수를 출력 매개변수로 선언하면, 출력 매개변수에도 일반 입력 매개변수와 똑같은 방식으로 `$n` 이름과 선택적인 별칭이 주어집니다. 출력 매개변수는 사실상 NULL로 시작하는 변수이며, 함수를 실행하는 동안 값을 할당해야 합니다. 매개변수의 최종 값이 반환되는 값입니다. 예를 들어 판매세 예제는 다음과 같이 할 수도 있습니다.

```sql
CREATE FUNCTION sales_tax(subtotal real, OUT tax real) AS $$
BEGIN
    tax := subtotal * 0.06;
END;
$$ LANGUAGE plpgsql;
```

`RETURNS real`을 생략했다는 점에 주목하세요. 포함할 수도 있었지만 중복됩니다.

`OUT` 매개변수가 있는 함수를 호출하려면 함수 호출에서 출력 매개변수를 생략하세요.

```sql
SELECT sales_tax(100.00);
```

출력 매개변수는 여러 값을 반환할 때 가장 유용합니다. 간단한 예제는 다음과 같습니다.

```text
CREATE FUNCTION sum_n_product(x int, y int, OUT sum int, OUT prod int) AS $$
BEGIN
    sum := x + y;
    prod := x * y;
END;
$$ LANGUAGE plpgsql;

SELECT * FROM sum_n_product(2, 4);
 sum | prod
-----+------
   6 |    8
```

[36.5.4절](xfunc-sql.md#XFUNC-OUTPUT-PARAMETERS)에서 설명한 것처럼, 이는 사실상 함수의 결과에 대한 익명 레코드 타입을 만듭니다. `RETURNS` 절을 지정하는 경우 `RETURNS record`라고 써야 합니다.

이는 프로시저에서도 동작합니다. 예를 들면 다음과 같습니다.

```sql
CREATE PROCEDURE sum_n_product(x int, y int, OUT sum int, OUT prod int) AS $$
BEGIN
    sum := x + y;
    prod := x * y;
END;
$$ LANGUAGE plpgsql;
```

프로시저를 호출할 때는 모든 매개변수를 지정해야 합니다. 일반 SQL에서 프로시저를 호출할 때 출력 매개변수에는 `NULL`을 지정할 수 있습니다.

```text
CALL sum_n_product(2, 4, NULL, NULL);
 sum | prod
-----+------
   6 |    8
```

하지만 PL/pgSQL에서 프로시저를 호출할 때는 대신 모든 출력 매개변수에 변수를 써야 합니다. 그 변수가 호출의 결과를 받습니다. 자세한 내용은 [41.6.3절](plpgsql-control-structures.md#PLPGSQL-STATEMENTS-CALLING-PROCEDURE)을 참고하세요.

PL/pgSQL 함수를 선언하는 또 다른 방법은 `RETURNS TABLE`을 사용하는 것입니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION extended_sales(p_itemno int)
RETURNS TABLE(quantity int, total numeric) AS $$
BEGIN
    RETURN QUERY SELECT s.quantity, s.quantity * s.price FROM sales AS s
                 WHERE s.itemno = p_itemno;
END;
$$ LANGUAGE plpgsql;
```

이는 하나 이상의 `OUT` 매개변수를 선언하고 `RETURNS SETOF sometype`을 지정하는 것과 정확히 동등합니다.

PL/pgSQL 함수의 반환 타입을 다형성 타입([36.2.5절](extend-type-system.md#EXTEND-TYPES-POLYMORPHIC) 참고)으로 선언하면 특수 매개변수 `$0`이 만들어집니다. 그 데이터 타입은 실제 입력 타입에서 추론한 함수의 실제 반환 타입입니다. 이를 통해 함수는 [41.3.3절](#PLPGSQL-DECLARATION-TYPE)에 표시된 것처럼 실제 반환 타입에 접근할 수 있습니다. `$0`은 null로 초기화되며 함수가 수정할 수 있으므로, 필수는 아니지만 원하면 반환 값을 보관하는 데 사용할 수 있습니다. `$0`에 별칭을 지정할 수도 있습니다. 예를 들어 다음 함수는 `+` 연산자가 있는 모든 데이터 타입에서 동작합니다.

```sql
CREATE FUNCTION add_three_values(v1 anyelement, v2 anyelement, v3 anyelement)
RETURNS anyelement AS $$
DECLARE
    result ALIAS FOR $0;
BEGIN
    result := v1 + v2 + v3;
    RETURN result;
END;
$$ LANGUAGE plpgsql;
```

하나 이상의 출력 매개변수를 다형성 타입으로 선언하여 같은 효과를 얻을 수 있습니다. 이 경우 특수 매개변수 `$0`은 사용되지 않으며, 출력 매개변수 자체가 같은 목적을 수행합니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION add_three_values(v1 anyelement, v2 anyelement, v3 anyelement,
                                 OUT sum anyelement)
AS $$
BEGIN
    sum := v1 + v2 + v3;
END;
$$ LANGUAGE plpgsql;
```

실제로는 입력 인수가 공통 타입으로 자동 승격되도록 `anycompatible` 타입 패밀리를 사용하여 다형성 함수를 선언하는 것이 더 유용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION add_three_values(v1 anycompatible, v2 anycompatible, v3 anycompatible)
RETURNS anycompatible AS $$
BEGIN
    RETURN v1 + v2 + v3;
END;
$$ LANGUAGE plpgsql;
```

이 예제에서 다음과 같은 호출은

```sql
SELECT add_three_values(1, 2, 4.7);
```

정수 입력을 numeric으로 자동으로 승격하여 동작합니다. `anyelement`를 사용하는 함수에서는 세 입력을 같은 타입으로 수동으로 캐스트해야 합니다.

## 41.3.2. `ALIAS` {#PLPGSQL-DECLARATION-ALIAS}

```text
newname ALIAS FOR oldname;
```

`ALIAS` 구문은 앞 절에서 제시한 것보다 더 일반적입니다. 함수 매개변수뿐 아니라 모든 변수에 대한 별칭을 선언할 수 있습니다. 이 기능의 주된 실제 용도는 트리거 함수 안의 `NEW`나 `OLD`처럼 이름이 미리 정해진 변수에 다른 이름을 할당하는 것입니다.

예를 들면 다음과 같습니다.

```sql
DECLARE
  prior ALIAS FOR old;
  updated ALIAS FOR new;
```

`ALIAS`는 같은 객체에 이름을 붙이는 두 가지 다른 방법을 만들기 때문에 제한 없이 사용하면 혼란스러울 수 있습니다. 미리 정해진 이름을 재정의하는 목적으로만 사용하는 것이 가장 좋습니다.

## 41.3.3. 타입 복사 {#PLPGSQL-DECLARATION-TYPE}

```text
name table.column%TYPE
name variable%TYPE
```

`%TYPE`은 테이블 열이나 이전에 선언한 PL/pgSQL 변수의 데이터 타입을 제공합니다. 이를 사용하여 데이터베이스 값을 담을 변수를 선언할 수 있습니다. 예를 들어 `users` 테이블에 `user_id`라는 이름의 열이 있다고 합시다. `users.user_id`와 같은 데이터 타입의 변수를 선언하려면 다음과 같이 씁니다.

```text
user_id users.user_id%TYPE;
```

`%TYPE` 뒤에 배열 장식을 써서, 참조하는 타입의 배열을 담는 변수를 만들 수도 있습니다.

```text
user_ids users.user_id%TYPE[];
user_ids users.user_id%TYPE ARRAY[4];  -- equivalent to the above
```

배열인 테이블 열을 선언할 때와 마찬가지로, 대괄호 쌍을 여러 개 쓰든 특정 배열 차원을 쓰든 상관없습니다. PostgreSQL은 차원 수와 관계없이 주어진 요소 타입의 모든 배열을 같은 타입으로 처리합니다. ([8.15.1절](arrays.md#ARRAYS-DECLARATION)을 참고하세요.)

`%TYPE`을 사용하면 참조하는 구조의 데이터 타입을 알 필요가 없습니다. 그리고 가장 중요한 점은, 참조하는 항목의 데이터 타입이 나중에 변경되더라도(예: `user_id`의 타입을 `integer`에서 `real`로 변경) 함수 정의를 변경할 필요가 없을 수 있다는 것입니다.

내부 변수에 필요한 데이터 타입이 호출마다 달라질 수 있으므로 `%TYPE`은 다형성 함수에서 특히 유용합니다. 함수의 인수나 결과 자리 표시자에 `%TYPE`을 적용하여 적절한 변수를 만들 수 있습니다.

## 41.3.4. 행 타입 {#PLPGSQL-DECLARATION-ROWTYPES}

```text
name table_name%ROWTYPE;
name composite_type_name;
```

복합 타입의 변수를 *행* 변수(또는 *행 타입* 변수)라고 합니다. 그러한 변수는 질의의 열 집합이 변수의 선언된 타입과 일치하기만 하면 `SELECT`나 `FOR` 질의 결과의 전체 행을 담을 수 있습니다. 행 값의 개별 필드는 `rowvar.field`와 같이 일반적인 점 표기법을 사용하여 접근합니다.

행 변수는 `table_name%ROWTYPE` 표기법을 사용하여 기존 테이블이나 뷰의 행과 같은 타입을 갖도록 선언할 수 있습니다. 또는 복합 타입의 이름을 지정하여 선언할 수도 있습니다. (모든 테이블에는 같은 이름의 연관된 복합 타입이 있으므로, PostgreSQL에서는 실제로 `%ROWTYPE`을 쓰든 쓰지 않든 상관없습니다. 하지만 `%ROWTYPE`이 있는 형태가 이식성이 더 좋습니다.)

`%TYPE`과 마찬가지로 `%ROWTYPE` 뒤에 배열 장식을 붙여, 참조하는 복합 타입의 배열을 담는 변수를 선언할 수 있습니다.

함수의 매개변수는 복합 타입(완전한 테이블 행)일 수 있습니다. 그런 경우 해당하는 식별자 `$n`은 행 변수가 되며, 예를 들어 `$1.user_id`와 같이 거기에서 필드를 선택할 수 있습니다.

다음은 복합 타입을 사용하는 예제입니다. `table1`과 `table2`는 적어도 언급된 필드가 있는 기존 테이블입니다.

```sql
CREATE FUNCTION merge_fields(t_row table1) RETURNS text AS $$
DECLARE
    t2_row table2%ROWTYPE;
BEGIN
    SELECT * INTO t2_row FROM table2 WHERE ... ;
    RETURN t_row.f1 || t2_row.f3 || t_row.f5 || t2_row.f7;
END;
$$ LANGUAGE plpgsql;

SELECT merge_fields(t.*) FROM table1 t WHERE ... ;
```

## 41.3.5. 레코드 타입 {#PLPGSQL-DECLARATION-RECORDS}

```text
name RECORD;
```

레코드 변수는 행 타입 변수와 비슷하지만 미리 정의된 구조가 없습니다. 레코드 변수는 `SELECT`나 `FOR` 명령 중에 할당되는 행의 실제 행 구조를 취합니다. 레코드 변수의 하위 구조는 값이 할당될 때마다 변경될 수 있습니다. 그 결과로 레코드 변수에는 처음 값이 할당될 때까지 하위 구조가 없으며, 그 안의 필드에 접근하려고 하면 런타임 오류가 발생합니다.

`RECORD`는 진정한 데이터 타입이 아니라 자리 표시자일 뿐이라는 점에 유의하세요. 또한 PL/pgSQL 함수를 타입 `record`를 반환하도록 선언하는 것은, 그러한 함수가 결과를 담는 데 레코드 변수를 사용할 수 있다고 하더라도 레코드 변수와 완전히 같은 개념은 아니라는 점을 알아야 합니다. 두 경우 모두 함수를 작성할 때는 실제 행 구조를 알 수 없지만, `record`를 반환하는 함수의 경우 실제 구조는 호출하는 질의의 구문을 분석할 때 결정되는 반면, 레코드 변수는 실행 중에 행 구조를 변경할 수 있습니다.

## 41.3.6. PL/pgSQL 변수의 콜레이션 {#PLPGSQL-DECLARATION-COLLATION}

PL/pgSQL 함수에 콜레이션을 적용할 수 있는 데이터 타입의 매개변수가 하나 이상 있으면, [23.2절](collation.md)에 설명된 대로 실제 인수에 할당된 콜레이션에 따라 각 함수 호출에 대한 콜레이션이 식별됩니다. 콜레이션이 성공적으로 식별되면(즉, 인수들 사이에 암시적 콜레이션의 충돌이 없으면), 콜레이션을 적용할 수 있는 모든 매개변수는 암시적으로 그 콜레이션을 갖는 것으로 처리됩니다. 이는 함수 안에서 콜레이션에 민감한 작업의 동작에 영향을 줍니다. 예를 들어 다음을 생각해 보세요.

```sql
CREATE FUNCTION less_than(a text, b text) RETURNS boolean AS $$
BEGIN
    RETURN a < b;
END;
$$ LANGUAGE plpgsql;

SELECT less_than(text_field_1, text_field_2) FROM table1;
SELECT less_than(text_field_1, text_field_2 COLLATE "C") FROM table1;
```

`less_than`의 첫 번째 사용은 비교에 `text_field_1`과 `text_field_2`의 공통 콜레이션을 사용하고, 두 번째 사용은 `C` 콜레이션을 사용합니다.

나아가, 식별된 콜레이션은 콜레이션을 적용할 수 있는 타입의 모든 지역 변수의 콜레이션으로도 간주됩니다. 따라서 이 함수는 다음과 같이 작성하더라도 다르게 동작하지 않습니다.

```sql
CREATE FUNCTION less_than(a text, b text) RETURNS boolean AS $$
DECLARE
    local_a text := a;
    local_b text := b;
BEGIN
    RETURN local_a < local_b;
END;
$$ LANGUAGE plpgsql;
```

콜레이션을 적용할 수 있는 데이터 타입의 매개변수가 없거나 매개변수들의 공통 콜레이션을 식별할 수 없으면, 매개변수와 지역 변수는 해당 데이터 타입의 기본 콜레이션을 사용합니다(보통은 데이터베이스의 기본 콜레이션이지만, 도메인 타입의 변수에서는 다를 수 있습니다).

콜레이션을 적용할 수 있는 데이터 타입의 지역 변수는 선언에 `COLLATE` 옵션을 포함하여 다른 콜레이션과 연관시킬 수 있습니다. 예를 들면 다음과 같습니다.

```sql
DECLARE
    local_a text COLLATE "en_US";
```

이 옵션은 위의 규칙에 따라 그러지 않았으면 변수에 주어졌을 콜레이션을 재정의합니다.

또한 물론 특정 작업에서 특정 콜레이션을 사용하도록 강제하고 싶으면 함수 안에 명시적인 `COLLATE` 절을 쓸 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION less_than_c(a text, b text) RETURNS boolean AS $$
BEGIN
    RETURN a < b COLLATE "C";
END;
$$ LANGUAGE plpgsql;
```

이는 일반 SQL 명령에서와 마찬가지로 표현식에 사용된 테이블 열, 매개변수, 지역 변수와 연관된 콜레이션을 재정의합니다.
