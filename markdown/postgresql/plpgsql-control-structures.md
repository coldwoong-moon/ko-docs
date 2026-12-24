<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-control-structures.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.6. 제어 구조 {#PLPGSQL-CONTROL-STRUCTURES}

제어 구조는 아마도 PL/pgSQL에서 가장 유용하고 중요한 부분일 것입니다. PL/pgSQL의 제어 구조를 사용하면 PostgreSQL 데이터를 매우 유연하고 강력한 방식으로 다룰 수 있습니다.

## 41.6.1. 함수에서 반환 {#PLPGSQL-STATEMENTS-RETURNING}

함수에서 데이터를 반환할 수 있는 명령은 `RETURN`과 `RETURN NEXT` 두 가지입니다.

### 41.6.1.1. `RETURN` {#PLPGSQL-STATEMENTS-RETURNING-RETURN}

```text
RETURN expression;
```

표현식이 있는 `RETURN`은 함수를 종료하고 `expression`의 값을 호출자에게 반환합니다. 이 형태는 집합을 반환하지 않는 PL/pgSQL 함수에 사용됩니다.

스칼라 타입을 반환하는 함수에서는 할당에 대해 설명한 것처럼 표현식의 결과가 함수의 반환 타입으로 자동 캐스트됩니다. 하지만 복합(행) 값을 반환하려면 요청된 열 집합을 정확히 제공하는 표현식을 써야 합니다. 이를 위해 명시적인 캐스트를 사용해야 할 수도 있습니다.

함수를 출력 매개변수로 선언했으면 표현식 없이 `RETURN`만 쓰세요. 출력 매개변수 변수의 현재 값이 반환됩니다.

함수가 `void`를 반환하도록 선언했으면 `RETURN` 문을 사용하여 함수를 일찍 종료할 수 있습니다. 하지만 `RETURN` 뒤에 표현식을 쓰지 마세요.

함수의 반환 값은 정의되지 않은 상태로 둘 수 없습니다. 제어가 `RETURN` 문을 만나지 않고 함수의 최상위 블록 끝에 도달하면 런타임 오류가 발생합니다. 하지만 이 제한은 출력 매개변수가 있는 함수와 `void`를 반환하는 함수에는 적용되지 않습니다. 그런 경우에는 최상위 블록이 끝나면 `RETURN` 문이 자동으로 실행됩니다.

몇 가지 예는 다음과 같습니다.

```text
-- functions returning a scalar type
RETURN 1 + 2;
RETURN scalar_var;

-- functions returning a composite type
RETURN composite_type_var;
RETURN (1, 2, 'three'::text);  -- must cast columns to correct types
```

### 41.6.1.2. `RETURN NEXT`와 `RETURN QUERY` {#PLPGSQL-STATEMENTS-RETURNING-RETURN-NEXT}

```text
RETURN NEXT expression;
RETURN QUERY query;
RETURN QUERY EXECUTE command-string [ USING expression [, ... ] ];
```

PL/pgSQL 함수를 `SETOF sometype`을 반환하도록 선언하면 따라야 할 절차가 약간 다릅니다. 이 경우 반환할 개별 항목은 일련의 `RETURN NEXT`나 `RETURN QUERY` 명령으로 지정하고, 그런 다음 인수가 없는 마지막 `RETURN` 명령을 사용하여 함수의 실행이 끝났음을 나타냅니다. `RETURN NEXT`는 스칼라 데이터 타입과 복합 데이터 타입 모두에 사용할 수 있습니다. 복합 결과 타입을 사용하면 결과의 전체 "테이블"이 반환됩니다. `RETURN QUERY`는 질의를 실행한 결과를 함수의 결과 집합에 추가합니다. 하나의 집합 반환 함수에서 `RETURN NEXT`와 `RETURN QUERY`를 자유롭게 섞어 쓸 수 있으며, 이 경우 그 결과는 이어 붙여집니다.

`RETURN NEXT`와 `RETURN QUERY`는 실제로 함수에서 반환하지 않습니다. 단순히 함수의 결과 집합에 0개 이상의 행을 추가합니다. 그런 다음 PL/pgSQL 함수의 다음 문으로 실행이 계속됩니다. `RETURN NEXT`나 `RETURN QUERY` 명령이 연이어 실행되면서 결과 집합이 만들어집니다. 마지막 `RETURN`은 인수가 없어야 하며, 제어가 함수를 빠져나가게 합니다(또는 제어가 함수의 끝에 도달하도록 두어도 됩니다).

`RETURN QUERY`에는 실행할 질의를 동적으로 지정하는 변형인 `RETURN QUERY EXECUTE`가 있습니다. `EXECUTE` 명령에서와 똑같은 방식으로 `USING`을 통해 계산된 질의 문자열에 매개변수 표현식을 삽입할 수 있습니다.

함수를 출력 매개변수로 선언했으면 표현식 없이 `RETURN NEXT`만 쓰세요. 실행할 때마다 출력 매개변수 변수의 현재 값이 저장되어 나중에 결과의 한 행으로 반환됩니다. 출력 매개변수가 있는 집합 반환 함수를 만들려면, 출력 매개변수가 여러 개일 때는 `SETOF record`를, `sometype` 타입의 출력 매개변수가 하나뿐일 때는 `SETOF sometype`을 반환하도록 함수를 선언해야 한다는 점에 유의하세요.

다음은 `RETURN NEXT`를 사용하는 함수의 예제입니다.

```sql
CREATE TABLE foo (fooid INT, foosubid INT, fooname TEXT);
INSERT INTO foo VALUES (1, 2, 'three');
INSERT INTO foo VALUES (4, 5, 'six');

CREATE OR REPLACE FUNCTION get_all_foo() RETURNS SETOF foo AS
$BODY$
DECLARE
    r foo%rowtype;
BEGIN
    FOR r IN
        SELECT * FROM foo WHERE fooid > 0
    LOOP
        -- can do some processing here
        RETURN NEXT r; -- return current row of SELECT
    END LOOP;
    RETURN;
END;
$BODY$
LANGUAGE plpgsql;

SELECT * FROM get_all_foo();
```

다음은 `RETURN QUERY`를 사용하는 함수의 예제입니다.

```sql
CREATE FUNCTION get_available_flightid(date) RETURNS SETOF integer AS
$BODY$
BEGIN
    RETURN QUERY SELECT flightid
                   FROM flight
                  WHERE flightdate >= $1
                    AND flightdate < ($1 + 1);

    -- Since execution is not finished, we can check whether rows were returned
    -- and raise exception if not.
    IF NOT FOUND THEN
        RAISE EXCEPTION 'No flight at %.', $1;
    END IF;

    RETURN;
 END;
$BODY$
LANGUAGE plpgsql;

-- Returns available flights or raises exception if there are no
-- available flights.
SELECT * FROM get_available_flightid(CURRENT_DATE);
```

!!! note "Note"

    위에서 설명한 것처럼, `RETURN NEXT`와 `RETURN QUERY`의 현재 구현은 함수에서 반환하기 전에 전체 결과 집합을 저장합니다. 즉, PL/pgSQL 함수가 매우 큰 결과 집합을 만들면 성능이 나쁠 수 있습니다. 메모리 고갈을 피하기 위해 데이터가 디스크에 기록되지만, 함수 자체는 전체 결과 집합이 생성될 때까지 반환하지 않습니다. 향후 버전의 PL/pgSQL에서는 이러한 제한이 없는 집합 반환 함수를 사용자가 정의할 수 있게 될 수도 있습니다. 현재 데이터가 디스크에 기록되기 시작하는 시점은 [work_mem](runtime-config-resource.md#GUC-WORK-MEM) 구성 변수로 제어합니다. 더 큰 결과 집합을 메모리에 저장할 만큼 메모리가 충분한 관리자는 이 매개변수를 늘리는 것을 고려해야 합니다.

## 41.6.2. 프로시저에서 반환 {#PLPGSQL-STATEMENTS-RETURNING-PROCEDURE}

프로시저에는 반환 값이 없습니다. 따라서 프로시저는 `RETURN` 문 없이 끝날 수 있습니다. 코드를 일찍 종료하기 위해 `RETURN` 문을 사용하려면 표현식 없이 `RETURN`만 쓰세요.

프로시저에 출력 매개변수가 있으면 출력 매개변수 변수의 최종 값이 호출자에게 반환됩니다.

## 41.6.3. 프로시저 호출 {#PLPGSQL-STATEMENTS-CALLING-PROCEDURE}

PL/pgSQL 함수, 프로시저, `DO` 블록은 `CALL`을 사용하여 프로시저를 호출할 수 있습니다. 출력 매개변수는 일반 SQL에서 `CALL`이 동작하는 방식과 다르게 처리됩니다. 프로시저의 각 `OUT`이나 `INOUT` 매개변수는 `CALL` 문의 변수에 대응해야 하며, 프로시저가 반환하는 값은 프로시저가 반환한 후 그 변수에 다시 할당됩니다. 예를 들면 다음과 같습니다.

```sql
CREATE PROCEDURE triple(INOUT x int)
LANGUAGE plpgsql
AS $$
BEGIN
    x := x * 3;
END;
$$;

DO $$
DECLARE myvar int := 5;
BEGIN
  CALL triple(myvar);
  RAISE NOTICE 'myvar = %', myvar;  -- prints 15
END;
$$;
```

출력 매개변수에 대응하는 변수는 단순 변수이거나 복합 타입 변수의 필드일 수 있습니다. 현재 배열의 요소일 수는 없습니다.

## 41.6.4. 조건문 {#PLPGSQL-CONDITIONALS}

`IF`와 `CASE` 문을 사용하면 특정 조건에 따라 서로 다른 명령을 실행할 수 있습니다. PL/pgSQL에는 다음 세 가지 형태의 `IF`가 있습니다.

-   `IF ... THEN ... END IF`

-   `IF ... THEN ... ELSE ... END IF`

-   `IF ... THEN ... ELSIF ... THEN ... ELSE ... END IF`

그리고 다음 두 가지 형태의 `CASE`가 있습니다.

-   `CASE ... WHEN ... THEN ... ELSE ... END CASE`

-   `CASE WHEN ... THEN ... ELSE ... END CASE`

### 41.6.4.1. `IF-THEN` {#PLPGSQL-CONDITIONALS-IF-THEN}

```text
IF boolean-expression THEN
    statements
END IF;
```

`IF-THEN` 문은 가장 단순한 형태의 `IF`입니다. 조건이 참이면 `THEN`과 `END IF` 사이의 문이 실행됩니다. 그러지 않으면 건너뜁니다.

예를 들면 다음과 같습니다.

```text
IF v_user_id <> 0 THEN
    UPDATE users SET email = v_email WHERE user_id = v_user_id;
END IF;
```

### 41.6.4.2. `IF-THEN-ELSE` {#PLPGSQL-CONDITIONALS-IF-THEN-ELSE}

```text
IF boolean-expression THEN
    statements
ELSE
    statements
END IF;
```

`IF-THEN-ELSE` 문은 `IF-THEN`에 더하여, 조건이 참이 아닐 때 실행해야 하는 다른 문 집합을 지정할 수 있게 합니다. (여기에는 조건이 NULL로 평가되는 경우도 포함된다는 점에 유의하세요.)

예를 들면 다음과 같습니다.

```text
IF parentid IS NULL OR parentid = ''
THEN
    RETURN fullname;
ELSE
    RETURN hp_true_filename(parentid) || '/' || fullname;
END IF;
```

```text
IF v_count > 0 THEN
    INSERT INTO users_count (count) VALUES (v_count);
    RETURN 't';
ELSE
    RETURN 'f';
END IF;
```

### 41.6.4.3. `IF-THEN-ELSIF` {#PLPGSQL-CONDITIONALS-IF-THEN-ELSIF}

```text
IF boolean-expression THEN
    statements
[ ELSIF boolean-expression THEN
    statements
[ ELSIF boolean-expression THEN
    statements
    ...
]
]
[ ELSE
    statements ]
END IF;
```

선택지가 두 개보다 많은 경우가 있습니다. `IF-THEN-ELSIF`는 여러 선택지를 차례로 검사하는 편리한 방법을 제공합니다. 참인 첫 번째 조건을 찾을 때까지 `IF` 조건을 연속으로 검사합니다. 그런 다음 연관된 문을 실행하고, 그 후 제어는 `END IF` 다음 문으로 넘어갑니다. (이후의 `IF` 조건은 *검사하지 않습니다*.) 참인 `IF` 조건이 없으면 `ELSE` 블록(있는 경우)을 실행합니다.

다음은 예제입니다.

```text
IF number = 0 THEN
    result := 'zero';
ELSIF number > 0 THEN
    result := 'positive';
ELSIF number < 0 THEN
    result := 'negative';
ELSE
    -- hmm, the only other possibility is that number is null
    result := 'NULL';
END IF;
```

키워드 `ELSIF`는 `ELSEIF`로 쓸 수도 있습니다.

같은 작업을 수행하는 다른 방법은 다음 예제와 같이 `IF-THEN-ELSE` 문을 중첩하는 것입니다.

```text
IF demo_row.sex = 'm' THEN
    pretty_sex := 'man';
ELSE
    IF demo_row.sex = 'f' THEN
        pretty_sex := 'woman';
    END IF;
END IF;
```

하지만 이 방법은 각 `IF`마다 일치하는 `END IF`를 써야 하므로, 선택지가 많을 때는 `ELSIF`를 사용하는 것보다 훨씬 번거롭습니다.

### 41.6.4.4. 단순 `CASE` {#PLPGSQL-CONDITIONALS-SIMPLE-CASE}

```text
CASE search-expression
    WHEN expression [, expression [ ... ]] THEN
      statements
  [ WHEN expression [, expression [ ... ]] THEN
      statements
    ... ]
  [ ELSE
      statements ]
END CASE;
```

단순한 형태의 `CASE`는 피연산자의 동등성에 따른 조건부 실행을 제공합니다. `search-expression`을 (한 번) 평가하고 `WHEN` 절의 각 `expression`과 연속으로 비교합니다. 일치하는 것을 찾으면 해당하는 `statements`를 실행하고, 그런 다음 제어는 `END CASE` 다음 문으로 넘어갑니다. (이후의 `WHEN` 표현식은 평가하지 않습니다.) 일치하는 것을 찾지 못하면 `ELSE statements`를 실행합니다. 하지만 `ELSE`가 없으면 `CASE_NOT_FOUND` 예외가 발생합니다.

간단한 예는 다음과 같습니다.

```text
CASE x
    WHEN 1, 2 THEN
        msg := 'one or two';
    ELSE
        msg := 'other value than one or two';
END CASE;
```

### 41.6.4.5. 검색 `CASE` {#PLPGSQL-CONDITIONALS-SEARCHED-CASE}

```text
CASE
    WHEN boolean-expression THEN
      statements
  [ WHEN boolean-expression THEN
      statements
    ... ]
  [ ELSE
      statements ]
END CASE;
```

검색 형태의 `CASE`는 불리언 표현식의 참 여부에 따른 조건부 실행을 제공합니다. `true`를 산출하는 것을 찾을 때까지 각 `WHEN` 절의 `boolean-expression`을 차례로 평가합니다. 그런 다음 해당하는 `statements`를 실행하고, 제어는 `END CASE` 다음 문으로 넘어갑니다. (이후의 `WHEN` 표현식은 평가하지 않습니다.) 참인 결과를 찾지 못하면 `ELSE statements`를 실행합니다. 하지만 `ELSE`가 없으면 `CASE_NOT_FOUND` 예외가 발생합니다.

다음은 예제입니다.

```text
CASE
    WHEN x BETWEEN 0 AND 10 THEN
        msg := 'value is between zero and ten';
    WHEN x BETWEEN 11 AND 20 THEN
        msg := 'value is between eleven and twenty';
END CASE;
```

이 형태의 `CASE`는 생략된 `ELSE` 절에 도달하면 아무것도 하지 않는 것이 아니라 오류가 발생한다는 규칙을 제외하면 `IF-THEN-ELSIF`와 완전히 동등합니다.

## 41.6.5. 단순 루프 {#PLPGSQL-CONTROL-STRUCTURES-LOOPS}

`LOOP`, `EXIT`, `CONTINUE`, `WHILE`, `FOR`, `FOREACH` 문을 사용하면 PL/pgSQL 함수가 일련의 명령을 반복하게 할 수 있습니다.

### 41.6.5.1. `LOOP` {#PLPGSQL-CONTROL-STRUCTURES-LOOPS-LOOP}

```text
[ <<label>> ]
LOOP
    statements
END LOOP [ label ];
```

`LOOP`는 `EXIT`나 `RETURN` 문으로 종료될 때까지 무한히 반복되는 무조건 루프를 정의합니다. 선택적인 `label`은 중첩된 루프 안의 `EXIT`와 `CONTINUE` 문이 어느 루프를 가리키는지 지정하는 데 사용할 수 있습니다.

### 41.6.5.2. `EXIT` {#PLPGSQL-CONTROL-STRUCTURES-LOOPS-EXIT}

```text
EXIT [ label ] [ WHEN boolean-expression ];
```

`label`을 지정하지 않으면 가장 안쪽의 루프가 종료되고 `END LOOP` 다음 문이 이어서 실행됩니다. `label`을 지정하는 경우, 그것은 현재 또는 바깥쪽 수준의 중첩된 루프나 블록의 레이블이어야 합니다. 그러면 이름을 지정한 루프나 블록이 종료되고, 제어는 루프나 블록의 해당하는 `END` 다음 문에서 계속됩니다.

`WHEN`을 지정하면 `boolean-expression`이 참인 경우에만 루프를 종료합니다. 그러지 않으면 제어는 `EXIT` 다음 문으로 넘어갑니다.

`EXIT`는 모든 유형의 루프에서 사용할 수 있습니다. 무조건 루프에서만 사용할 수 있는 것은 아닙니다.

`BEGIN` 블록과 함께 사용하면 `EXIT`는 블록의 끝 다음 문으로 제어를 넘깁니다. 이 목적으로는 레이블을 사용해야 한다는 점에 유의하세요. 레이블이 없는 `EXIT`는 결코 `BEGIN` 블록과 일치하는 것으로 간주되지 않습니다. (이는 레이블이 없는 `EXIT`가 `BEGIN` 블록과 일치할 수 있었던 PostgreSQL 8.4 이전 릴리스에서 변경된 것입니다.)

예를 들면 다음과 같습니다.

```text
LOOP
    -- some computations
    IF count > 0 THEN
        EXIT;  -- exit loop
    END IF;
END LOOP;

LOOP
    -- some computations
    EXIT WHEN count > 0;  -- same result as previous example
END LOOP;

<<ablock>>
BEGIN
    -- some computations
    IF stocks > 100000 THEN
        EXIT ablock;  -- causes exit from the BEGIN block
    END IF;
    -- computations here will be skipped when stocks > 100000
END;
```

### 41.6.5.3. `CONTINUE` {#PLPGSQL-CONTROL-STRUCTURES-LOOPS-CONTINUE}

```text
CONTINUE [ label ] [ WHEN boolean-expression ];
```

`label`을 지정하지 않으면 가장 안쪽 루프의 다음 반복이 시작됩니다. 즉, 루프 본문에 남아 있는 모든 문을 건너뛰고, 제어는 루프 제어 표현식(있는 경우)으로 돌아가 루프를 한 번 더 반복해야 하는지 결정합니다. `label`이 있으면 실행을 계속할 루프의 레이블을 지정합니다.

`WHEN`을 지정하면 `boolean-expression`이 참인 경우에만 루프의 다음 반복이 시작됩니다. 그러지 않으면 제어는 `CONTINUE` 다음 문으로 넘어갑니다.

`CONTINUE`는 모든 유형의 루프에서 사용할 수 있습니다. 무조건 루프에서만 사용할 수 있는 것은 아닙니다.

예를 들면 다음과 같습니다.

```text
LOOP
    -- some computations
    EXIT WHEN count > 100;
    CONTINUE WHEN count < 50;
    -- some computations for count IN [50 .. 100]
END LOOP;
```

### 41.6.5.4. `WHILE` {#PLPGSQL-CONTROL-STRUCTURES-LOOPS-WHILE}

```text
[ <<label>> ]
WHILE boolean-expression LOOP
    statements
END LOOP [ label ];
```

`WHILE` 문은 `boolean-expression`이 참으로 평가되는 동안 일련의 문을 반복합니다. 표현식은 루프 본문에 들어가기 직전마다 검사합니다.

예를 들면 다음과 같습니다.

```text
WHILE amount_owed > 0 AND gift_certificate_balance > 0 LOOP
    -- some computations here
END LOOP;

WHILE NOT done LOOP
    -- some computations here
END LOOP;
```

### 41.6.5.5. `FOR`(정수 변형) {#PLPGSQL-INTEGER-FOR}

```text
[ <<label>> ]
FOR name IN [ REVERSE ] expression .. expression [ BY expression ] LOOP
    statements
END LOOP [ label ];
```

이 형태의 `FOR`는 정수 값의 범위를 순회하는 루프를 만듭니다. 변수 `name`은 자동으로 타입 `integer`로 정의되며 루프 안에서만 존재합니다(변수 이름의 기존 정의는 루프 안에서 무시됩니다). 범위의 하한과 상한을 지정하는 두 표현식은 루프에 들어갈 때 한 번 평가됩니다. `BY` 절을 지정하지 않으면 반복 단계는 1이고, 지정하면 `BY` 절에 지정한 값이며, 이 값도 루프에 들어갈 때 한 번 평가됩니다. `REVERSE`를 지정하면 각 반복 후에 단계 값을 더하는 대신 뺍니다.

정수 `FOR` 루프의 몇 가지 예는 다음과 같습니다.

```text
FOR i IN 1..10 LOOP
    -- i will take on the values 1,2,3,4,5,6,7,8,9,10 within the loop
END LOOP;

FOR i IN REVERSE 10..1 LOOP
    -- i will take on the values 10,9,8,7,6,5,4,3,2,1 within the loop
END LOOP;

FOR i IN REVERSE 10..1 BY 2 LOOP
    -- i will take on the values 10,8,6,4,2 within the loop
END LOOP;
```

하한이 상한보다 크면(`REVERSE`의 경우에는 작으면) 루프 본문은 전혀 실행되지 않습니다. 오류는 발생하지 않습니다.

`FOR` 루프에 `label`을 붙이면 그 `label`을 사용하여 한정된 이름으로 정수 루프 변수를 참조할 수 있습니다.

## 41.6.6. 질의 결과 순회 {#PLPGSQL-RECORDS-ITERATING}

다른 유형의 `FOR` 루프를 사용하면 질의의 결과를 순회하면서 그 데이터를 적절히 다룰 수 있습니다. 구문은 다음과 같습니다.

```text
[ <<label>> ]
FOR target IN query LOOP
    statements
END LOOP [ label ];
```

`target`은 레코드 변수, 행 변수, 또는 스칼라 변수의 쉼표로 구분된 목록입니다. `query`에서 나온 각 행이 `target`에 연속으로 할당되고, 각 행마다 루프 본문이 실행됩니다. 예제는 다음과 같습니다.

```sql
CREATE FUNCTION refresh_mviews() RETURNS integer AS $$
DECLARE
    mviews RECORD;
BEGIN
    RAISE NOTICE 'Refreshing all materialized views...';

    FOR mviews IN
       SELECT n.nspname AS mv_schema,
              c.relname AS mv_name,
              pg_catalog.pg_get_userbyid(c.relowner) AS owner
         FROM pg_catalog.pg_class c
    LEFT JOIN pg_catalog.pg_namespace n ON (n.oid = c.relnamespace)
        WHERE c.relkind = 'm'
     ORDER BY 1
    LOOP

        -- Now "mviews" has one record with information about the materialized view

        RAISE NOTICE 'Refreshing materialized view %.% (owner: %)...',
                     quote_ident(mviews.mv_schema),
                     quote_ident(mviews.mv_name),
                     quote_ident(mviews.owner);
        EXECUTE format('REFRESH MATERIALIZED VIEW %I.%I', mviews.mv_schema, mviews.mv_name);
    END LOOP;

    RAISE NOTICE 'Done refreshing materialized views.';
    RETURN 1;
END;
$$ LANGUAGE plpgsql;
```

`EXIT` 문으로 루프가 종료되면 마지막으로 할당된 행 값은 루프가 끝난 후에도 여전히 접근할 수 있습니다.

이 유형의 `FOR` 문에서 사용하는 `query`는 호출자에게 행을 반환하는 모든 SQL 명령일 수 있습니다. `SELECT`가 가장 일반적인 경우이지만, `RETURNING` 절이 있는 `INSERT`, `UPDATE`, `DELETE`, `MERGE`를 사용할 수도 있습니다. `EXPLAIN`과 같은 일부 유틸리티 명령도 동작합니다.

[41.11.1절](plpgsql-implementation.md#PLPGSQL-VAR-SUBST)과 [41.11.2절](plpgsql-implementation.md#PLPGSQL-PLAN-CACHING)에서 자세히 설명하는 것처럼, PL/pgSQL 변수는 질의 매개변수로 바뀌고 질의 플랜은 재사용할 수 있도록 캐시됩니다.

`FOR-IN-EXECUTE` 문은 행을 순회하는 또 다른 방법입니다.

```text
[ <<label>> ]
FOR target IN EXECUTE text_expression [ USING expression [, ... ] ] LOOP
    statements
END LOOP [ label ];
```

이는 원본 질의를 문자열 표현식으로 지정한다는 점을 제외하면 앞의 형태와 같습니다. 이 표현식은 `FOR` 루프에 들어갈 때마다 평가되고 플랜이 다시 만들어집니다. 따라서 일반 `EXECUTE` 문에서와 마찬가지로, 프로그래머는 플랜이 미리 만들어진 질의의 속도와 동적 질의의 유연성 가운데 하나를 선택할 수 있습니다. `EXECUTE`와 마찬가지로 `USING`을 통해 동적 명령에 매개변수 값을 삽입할 수 있습니다.

결과를 순회할 질의를 지정하는 또 다른 방법은 커서로 선언하는 것입니다. 이는 [41.7.4절](plpgsql-cursors.md#PLPGSQL-CURSOR-FOR-LOOP)에 설명되어 있습니다.

## 41.6.7. 배열 순회 {#PLPGSQL-FOREACH-ARRAY}

`FOREACH` 루프는 `FOR` 루프와 매우 비슷하지만, SQL 질의가 반환한 행을 순회하는 대신 배열 값의 요소를 순회합니다. (일반적으로 `FOREACH`는 복합 값을 갖는 표현식의 구성 요소를 순회하기 위한 것입니다. 배열 외의 복합체를 순회하는 변형이 향후 추가될 수 있습니다.) 배열을 순회하는 `FOREACH` 문은 다음과 같습니다.

```text
[ <<label>> ]
FOREACH target [ SLICE number ] IN ARRAY expression LOOP
    statements
END LOOP [ label ];
```

`SLICE`가 없거나 `SLICE 0`을 지정하면, 루프는 `expression`을 평가하여 만들어진 배열의 개별 요소를 순회합니다. `target` 변수에는 각 요소 값이 순서대로 할당되고, 각 요소마다 루프 본문이 실행됩니다. 다음은 정수 배열의 요소를 순회하는 예제입니다.

```sql
CREATE FUNCTION sum(int[]) RETURNS int8 AS $$
DECLARE
  s int8 := 0;
  x int;
BEGIN
  FOREACH x IN ARRAY $1
  LOOP
    s := s + x;
  END LOOP;
  RETURN s;
END;
$$ LANGUAGE plpgsql;
```

배열 차원의 수와 관계없이 요소는 저장 순서대로 방문합니다. `target`은 보통 단일 변수이지만, 복합 값(레코드)의 배열을 순회할 때는 변수 목록일 수 있습니다. 그런 경우 각 배열 요소에 대해 복합 값의 연속된 열이 변수들에 할당됩니다.

양수인 `SLICE` 값을 사용하면 `FOREACH`는 단일 요소가 아니라 배열의 슬라이스를 순회합니다. `SLICE` 값은 배열의 차원 수보다 크지 않은 정수 상수여야 합니다. `target` 변수는 배열이어야 하며, 배열 값의 연속된 슬라이스를 받습니다. 각 슬라이스의 차원 수는 `SLICE`로 지정한 값입니다. 다음은 1차원 슬라이스를 순회하는 예제입니다.

```sql
CREATE FUNCTION scan_rows(int[]) RETURNS void AS $$
DECLARE
  x int[];
BEGIN
  FOREACH x SLICE 1 IN ARRAY $1
  LOOP
    RAISE NOTICE 'row = %', x;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

SELECT scan_rows(ARRAY[[1,2,3],[4,5,6],[7,8,9],[10,11,12]]);

NOTICE:  row = {1,2,3}
NOTICE:  row = {4,5,6}
NOTICE:  row = {7,8,9}
NOTICE:  row = {10,11,12}
```

## 41.6.8. 오류 포착 {#PLPGSQL-ERROR-TRAPPING}

기본적으로 PL/pgSQL 함수에서 오류가 발생하면 함수와 이를 둘러싼 트랜잭션의 실행이 중단됩니다. `EXCEPTION` 절이 있는 `BEGIN` 블록을 사용하면 오류를 포착하고 복구할 수 있습니다. 구문은 `BEGIN` 블록의 일반적인 구문을 확장한 것입니다.

```text
[ <<label>> ]
[ DECLARE
    declarations ]
BEGIN
    statements
EXCEPTION
    WHEN condition [ OR condition ... ] THEN
        handler_statements
    [ WHEN condition [ OR condition ... ] THEN
          handler_statements
      ... ]
END;
```

오류가 발생하지 않으면 이 형태의 블록은 단순히 모든 `statements`를 실행하고, 그런 다음 제어는 `END` 다음 문으로 넘어갑니다. 하지만 `statements` 안에서 오류가 발생하면 `statements`의 추가 처리를 중단하고 제어가 `EXCEPTION` 목록으로 넘어갑니다. 목록에서 발생한 오류와 일치하는 첫 번째 `condition`을 찾습니다. 일치하는 것을 찾으면 해당하는 `handler_statements`를 실행하고, 그런 다음 제어는 `END` 다음 문으로 넘어갑니다. 일치하는 것을 찾지 못하면 `EXCEPTION` 절이 아예 없는 것처럼 오류가 바깥으로 전파됩니다. 오류는 `EXCEPTION`이 있는 바깥쪽 블록에서 포착할 수 있으며, 그러한 블록이 없으면 함수의 처리가 중단됩니다.

`condition` 이름은 [부록 A](https://www.postgresql.org/docs/19/errcodes-appendix.html)에 나와 있는 것 가운데 어느 것이든 될 수 있습니다. 범주 이름은 그 범주 안의 모든 오류와 일치합니다. 특수 조건 이름 `OTHERS`는 `QUERY_CANCELED`와 `ASSERT_FAILURE`를 제외한 모든 오류 유형과 일치합니다. (이 두 오류 유형을 이름으로 포착하는 것은 가능하지만 현명하지 않은 경우가 많습니다.) 조건 이름은 대소문자를 구분하지 않습니다. 또한 오류 조건은 `SQLSTATE` 코드로 지정할 수 있습니다. 예를 들어 다음은 동등합니다.

```text
WHEN division_by_zero THEN ...
WHEN SQLSTATE '22012' THEN ...
```

선택된 `handler_statements` 안에서 새 오류가 발생하면, 이 `EXCEPTION` 절로는 포착할 수 없고 바깥으로 전파됩니다. 이를 둘러싼 `EXCEPTION` 절이 포착할 수 있습니다.

`EXCEPTION` 절이 오류를 포착하면 PL/pgSQL 함수의 지역 변수는 오류가 발생했을 때의 상태로 유지되지만, 블록 안에서 영속적인 데이터베이스 상태에 이루어진 모든 변경 사항은 롤백됩니다. 예를 들어 다음 코드 조각을 생각해 보세요.

```sql
INSERT INTO mytab(firstname, lastname) VALUES('Tom', 'Jones');
BEGIN
    UPDATE mytab SET firstname = 'Joe' WHERE lastname = 'Jones';
    x := x + 1;
    y := x / 0;
EXCEPTION
    WHEN division_by_zero THEN
        RAISE NOTICE 'caught division_by_zero';
        RETURN x;
END;
```

제어가 `y`에 대한 할당에 도달하면 `division_by_zero` 오류로 실패합니다. 이 오류는 `EXCEPTION` 절이 포착합니다. `RETURN` 문에서 반환되는 값은 증가된 `x` 값이지만, `UPDATE` 명령의 효과는 롤백됩니다. 하지만 블록 앞에 있는 `INSERT` 명령은 롤백되지 않으므로, 최종 결과로 데이터베이스에는 `Joe Jones`가 아니라 `Tom Jones`가 들어 있습니다.

!!! tip "Tip"

    `EXCEPTION` 절이 들어 있는 블록은 그러한 절이 없는 블록보다 들어가고 나오는 비용이 상당히 더 큽니다. 따라서 필요하지 않으면 `EXCEPTION`을 사용하지 마세요.

<a id="PLPGSQL-UPSERT-EXAMPLE"></a>**예제 41.2. `UPDATE`/`INSERT`에서의 예외**

이 예제는 예외 처리를 사용하여 상황에 맞게 `UPDATE`나 `INSERT`를 수행합니다. 애플리케이션에서는 실제로 이 패턴을 사용하는 대신 `ON CONFLICT DO UPDATE`가 있는 `INSERT`를 사용하는 것이 좋습니다. 이 예제는 주로 PL/pgSQL 제어 흐름 구조의 사용법을 보여 주기 위한 것입니다.

```sql
CREATE TABLE db (a INT PRIMARY KEY, b TEXT);

CREATE FUNCTION merge_db(key INT, data TEXT) RETURNS VOID AS
$$
BEGIN
    LOOP
        -- first try to update the key
        UPDATE db SET b = data WHERE a = key;
        IF found THEN
            RETURN;
        END IF;
        -- not there, so try to insert the key
        -- if someone else inserts the same key concurrently,
        -- we could get a unique-key failure
        BEGIN
            INSERT INTO db(a,b) VALUES (key, data);
            RETURN;
        EXCEPTION WHEN unique_violation THEN
            -- Do nothing, and loop to try the UPDATE again.
        END;
    END LOOP;
END;
$$
LANGUAGE plpgsql;

SELECT merge_db(1, 'david');
SELECT merge_db(1, 'dennis');
```

이 코드는 `unique_violation` 오류가 예를 들어 테이블의 트리거 함수에 있는 `INSERT`가 아니라 이 `INSERT` 때문에 발생한다고 가정합니다. 또한 테이블에 고유 인덱스가 둘 이상 있으면, 어떤 인덱스가 오류를 일으켰는지와 관계없이 작업을 다시 시도하므로 잘못 동작할 수 있습니다. 다음에 설명하는 기능을 사용하여 포착한 오류가 예상한 오류인지 검사하면 더 안전하게 만들 수 있습니다.

### 41.6.8.1. 오류에 관한 정보 얻기 {#PLPGSQL-EXCEPTION-DIAGNOSTICS}

예외 처리기는 발생한 구체적인 오류를 식별해야 하는 경우가 자주 있습니다. PL/pgSQL에서 현재 예외에 관한 정보를 얻는 방법은 특수 변수와 `GET STACKED DIAGNOSTICS` 명령 두 가지입니다.

예외 처리기 안에서 특수 변수 `SQLSTATE`에는 발생한 예외에 해당하는 오류 코드가 들어 있습니다(가능한 오류 코드의 목록은 [표 A.1](https://www.postgresql.org/docs/19/errcodes-appendix.html#ERRCODES-TABLE) 참고). 특수 변수 `SQLERRM`에는 예외와 연관된 오류 메시지가 들어 있습니다. 이 변수들은 예외 처리기 외부에서는 정의되지 않습니다.

예외 처리기 안에서 `GET STACKED DIAGNOSTICS` 명령을 사용하여 현재 예외에 관한 정보를 가져올 수도 있습니다. 이 명령의 형태는 다음과 같습니다.

```text
GET STACKED DIAGNOSTICS variable { = | := } item [ , ... ];
```

각 `item`은 지정한 `variable`(값을 받을 수 있는 올바른 데이터 타입이어야 함)에 할당할 상태 값을 식별하는 키워드입니다. 현재 사용할 수 있는 상태 항목은 [표 41.2](#PLPGSQL-EXCEPTION-DIAGNOSTICS-VALUES)에 나와 있습니다.

<a id="PLPGSQL-EXCEPTION-DIAGNOSTICS-VALUES"></a>**표 41.2. 오류 진단 항목**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `RETURNED_SQLSTATE` | `text` | 예외의 SQLSTATE 오류 코드 |
| `COLUMN_NAME` | `text` | 예외와 관련된 열의 이름 |
| `CONSTRAINT_NAME` | `text` | 예외와 관련된 제약 조건의 이름 |
| `PG_DATATYPE_NAME` | `text` | 예외와 관련된 데이터 타입의 이름 |
| `MESSAGE_TEXT` | `text` | 예외의 기본 메시지 텍스트 |
| `TABLE_NAME` | `text` | 예외와 관련된 테이블의 이름 |
| `SCHEMA_NAME` | `text` | 예외와 관련된 스키마의 이름 |
| `PG_EXCEPTION_DETAIL` | `text` | 예외의 상세 메시지 텍스트(있는 경우) |
| `PG_EXCEPTION_HINT` | `text` | 예외의 힌트 메시지 텍스트(있는 경우) |
| `PG_EXCEPTION_CONTEXT` | `text` | 예외가 발생한 시점의 호출 스택을 설명하는 텍스트 줄([41.6.9절](#PLPGSQL-CALL-STACK) 참고) |

예외가 항목의 값을 설정하지 않았으면 빈 문자열이 반환됩니다.

다음은 예제입니다.

```sql
DECLARE
  text_var1 text;
  text_var2 text;
  text_var3 text;
BEGIN
  -- some processing which might cause an exception
  ...
EXCEPTION WHEN OTHERS THEN
  GET STACKED DIAGNOSTICS text_var1 = MESSAGE_TEXT,
                          text_var2 = PG_EXCEPTION_DETAIL,
                          text_var3 = PG_EXCEPTION_HINT;
END;
```

## 41.6.9. 실행 위치 정보 얻기 {#PLPGSQL-CALL-STACK}

앞서 [41.5.5절](plpgsql-statements.md#PLPGSQL-STATEMENTS-DIAGNOSTICS)에서 설명한 `GET DIAGNOSTICS` 명령은 현재 실행 상태에 관한 정보를 가져옵니다(반면 위에서 설명한 `GET STACKED DIAGNOSTICS` 명령은 이전 오류가 발생한 시점의 실행 상태에 관한 정보를 보고합니다). 그 상태 항목인 `PG_CONTEXT`는 현재 실행 위치를 식별하는 데 유용합니다. `PG_CONTEXT`는 호출 스택을 설명하는 텍스트 줄이 있는 텍스트 문자열을 반환합니다. 첫 번째 줄은 현재 함수와 현재 실행 중인 `GET DIAGNOSTICS` 명령을 가리킵니다. 두 번째 줄과 이후의 줄은 호출 스택의 더 위쪽에 있는 호출 함수들을 가리킵니다. 예를 들면 다음과 같습니다.

```text
CREATE OR REPLACE FUNCTION outer_func() RETURNS integer AS $$
BEGIN
  RETURN inner_func();
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION inner_func() RETURNS integer AS $$
DECLARE
  stack text;
BEGIN
  GET DIAGNOSTICS stack = PG_CONTEXT;
  RAISE NOTICE E'--- Call Stack ---\n%', stack;
  RETURN 1;
END;
$$ LANGUAGE plpgsql;

SELECT outer_func();

NOTICE:  --- Call Stack ---
PL/pgSQL function inner_func() line 5 at GET DIAGNOSTICS
PL/pgSQL function outer_func() line 3 at RETURN
CONTEXT:  PL/pgSQL function outer_func() line 3 at RETURN
 outer_func
 ------------
           1
(1 row)
```

`GET STACKED DIAGNOSTICS ... PG_EXCEPTION_CONTEXT`는 같은 종류의 스택 추적을 반환하지만, 현재 위치가 아니라 오류가 감지된 위치를 설명합니다.
