<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-cursors.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.7. 커서 {#PLPGSQL-CURSORS}

전체 질의를 한 번에 실행하는 대신, 질의를 캡슐화하는 *커서*를 설정한 다음 질의 결과를 한 번에 몇 행씩 읽을 수 있습니다. 이렇게 하는 한 가지 이유는 결과에 많은 수의 행이 들어 있을 때 메모리 초과를 피하기 위한 것입니다. (하지만 `FOR` 루프는 메모리 문제를 피하기 위해 내부적으로 자동으로 커서를 사용하므로, PL/pgSQL 사용자는 보통 이에 대해 걱정할 필요가 없습니다.) 더 흥미로운 사용법은 함수가 만든 커서에 대한 참조를 반환하여 호출자가 행을 읽을 수 있게 하는 것입니다. 이는 함수에서 대규모 행 집합을 반환하는 효율적인 방법을 제공합니다.

## 41.7.1. 커서 변수 선언 {#PLPGSQL-CURSOR-DECLARATIONS}

PL/pgSQL에서 커서에 대한 모든 접근은 커서 변수를 통해 이루어지며, 커서 변수는 항상 특수 데이터 타입 `refcursor`입니다. 커서 변수를 만드는 한 가지 방법은 단순히 `refcursor` 타입의 변수로 선언하는 것입니다. 또 다른 방법은 커서 선언 구문을 사용하는 것으로, 일반적인 형태는 다음과 같습니다.

```text
name [ [ NO ] SCROLL ] CURSOR [ ( arguments ) ] FOR query;
```

(Oracle과의 호환성을 위해 `FOR`를 `IS`로 바꿀 수 있습니다.) `SCROLL`을 지정하면 커서를 뒤로 스크롤할 수 있습니다. `NO SCROLL`을 지정하면 역방향 가져오기가 거부됩니다. 둘 다 지정하지 않으면 역방향 가져오기가 허용되는지는 질의에 따라 다릅니다. `arguments`를 지정하는 경우, 주어진 질의에서 매개변수 값으로 바꿀 이름을 정의하는 `name datatype` 쌍의 쉼표로 구분된 목록입니다. 이 이름을 대체할 실제 값은 나중에 커서를 열 때 지정합니다.

몇 가지 예는 다음과 같습니다.

```sql
DECLARE
    curs1 refcursor;
    curs2 CURSOR FOR SELECT * FROM tenk1;
    curs3 CURSOR (key integer) FOR SELECT * FROM tenk1 WHERE unique1 = key;
```

이 세 변수의 데이터 타입은 모두 `refcursor`이지만, 첫 번째는 어떤 질의와도 사용할 수 있고, 두 번째에는 완전히 지정된 질의가 이미 *바인딩되어* 있으며, 마지막에는 매개변수화된 질의가 바인딩되어 있습니다. (`key`는 커서를 열 때 정수 매개변수 값으로 바뀝니다.) 변수 `curs1`은 특정 질의에 바인딩되어 있지 않으므로 *바인딩되지 않았다*고 합니다.

커서의 질의가 `FOR UPDATE/SHARE`를 사용하면 `SCROLL` 옵션을 사용할 수 없습니다. 또한 휘발성 함수가 관련된 질의에는 `NO SCROLL`을 사용하는 것이 가장 좋습니다. `SCROLL`의 구현은 질의의 출력을 다시 읽으면 일관된 결과를 얻는다고 가정하는데, 휘발성 함수는 그렇지 않을 수 있습니다.

## 41.7.2. 커서 열기 {#PLPGSQL-CURSOR-OPENING}

커서를 사용하여 행을 가져오려면 먼저 커서를 *열어야* 합니다. (이는 SQL 명령 [`DECLARE CURSOR`](sql-declare.md)와 동등한 동작입니다.) PL/pgSQL에는 세 가지 형태의 `OPEN` 문이 있으며, 그 가운데 둘은 바인딩되지 않은 커서 변수를 사용하고 세 번째는 바인딩된 커서 변수를 사용합니다.

!!! note "Note"

    [41.7.4절](#PLPGSQL-CURSOR-FOR-LOOP)에 설명된 `FOR` 문을 통해, 커서를 명시적으로 열지 않고 바인딩된 커서 변수를 사용할 수도 있습니다. `FOR` 루프는 커서를 연 다음 루프가 완료되면 다시 닫습니다.

커서를 열면 *포털*이라는 서버 내부 데이터 구조가 만들어지며, 여기에 커서 질의의 실행 상태가 보관됩니다. 포털에는 이름이 있으며, 이 이름은 포털이 존재하는 동안 세션 안에서 고유해야 합니다. 기본적으로 PL/pgSQL은 만드는 각 포털에 고유한 이름을 할당합니다. 하지만 커서 변수에 null이 아닌 문자열 값을 할당하면 그 문자열이 포털 이름으로 사용됩니다. 이 기능은 [41.7.3.5절](#PLPGSQL-CURSOR-RETURNING)에 설명된 대로 사용할 수 있습니다.

### 41.7.2.1. `OPEN FOR query` {#PLPGSQL-CURSOR-OPENING-OPEN-FOR-QUERY}

```text
OPEN unbound_cursorvar [ [ NO ] SCROLL ] FOR query;
```

커서 변수를 열고 실행할 지정된 질의를 제공합니다. 커서는 이미 열려 있으면 안 되며, 바인딩되지 않은 커서 변수(즉, 단순한 `refcursor` 변수)로 선언되어 있어야 합니다. 질의는 `SELECT`이거나 행을 반환하는 다른 것(예: `EXPLAIN`)이어야 합니다. 질의는 PL/pgSQL의 다른 SQL 명령과 같은 방식으로 처리됩니다. PL/pgSQL 변수 이름이 치환되고, 질의 플랜은 재사용할 수 있도록 캐시됩니다. PL/pgSQL 변수를 커서 질의에 치환할 때 치환되는 값은 `OPEN` 시점의 값입니다. 이후 변수를 변경해도 커서의 동작에 영향을 주지 않습니다. `SCROLL`과 `NO SCROLL` 옵션은 바인딩된 커서에서와 같은 의미를 갖습니다.

예를 들면 다음과 같습니다.

```text
OPEN curs1 FOR SELECT * FROM foo WHERE key = mykey;
```

### 41.7.2.2. `OPEN FOR EXECUTE` {#PLPGSQL-CURSOR-OPENING-OPEN-FOR-EXECUTE}

```text
OPEN unbound_cursorvar [ [ NO ] SCROLL ] FOR EXECUTE query_string
                                     [ USING expression [, ... ] ];
```

커서 변수를 열고 실행할 지정된 질의를 제공합니다. 커서는 이미 열려 있으면 안 되며, 바인딩되지 않은 커서 변수(즉, 단순한 `refcursor` 변수)로 선언되어 있어야 합니다. 질의는 `EXECUTE` 명령에서와 같은 방식으로 문자열 표현식으로 지정합니다. 평소와 같이 이는 질의 플랜이 실행할 때마다 달라질 수 있는 유연성을 제공하며([41.11.2절](plpgsql-implementation.md#PLPGSQL-PLAN-CACHING) 참고), 명령 문자열에서 변수 치환이 이루어지지 않는다는 것도 의미합니다. `EXECUTE`와 마찬가지로 `format()`과 `USING`을 통해 동적 명령에 매개변수 값을 삽입할 수 있습니다. `SCROLL`과 `NO SCROLL` 옵션은 바인딩된 커서에서와 같은 의미를 갖습니다.

예를 들면 다음과 같습니다.

```text
OPEN curs1 FOR EXECUTE format('SELECT * FROM %I WHERE col1 = $1',tabname) USING keyvalue;
```

이 예제에서 테이블 이름은 `format()`을 통해 질의에 삽입됩니다. `col1`에 대한 비교 값은 `USING` 매개변수를 통해 삽입되므로 인용할 필요가 없습니다.

### 41.7.2.3. 바인딩된 커서 열기 {#PLPGSQL-OPEN-BOUND-CURSOR}

```text
OPEN bound_cursorvar [ ( [ argument_name { := | => } ] argument_value [, ...] ) ];
```

이 형태의 `OPEN`은 선언할 때 질의가 바인딩된 커서 변수를 여는 데 사용됩니다. 커서는 이미 열려 있으면 안 됩니다. 실제 인수 값 표현식의 목록은 커서가 인수를 받도록 선언된 경우에만, 그리고 그런 경우에는 반드시 나타나야 합니다. 이 값들은 질의에 치환됩니다.

바인딩된 커서의 질의 플랜은 항상 캐시할 수 있는 것으로 간주됩니다. 이 경우 `EXECUTE`에 해당하는 것은 없습니다. 커서의 스크롤 동작은 이미 결정되었으므로 `OPEN`에서 `SCROLL`과 `NO SCROLL`을 지정할 수 없다는 점에 주목하세요.

인수 값은 *위치* 표기법이나 *이름* 표기법을 사용하여 전달할 수 있습니다. 위치 표기법에서는 모든 인수를 순서대로 지정합니다. 이름 표기법에서는 `:=`나 `=>`를 사용하여 인수 표현식과 구분하면서 각 인수의 이름을 지정합니다. [4.3절](sql-syntax-calling-funcs.md)에 설명된 함수 호출과 마찬가지로 위치 표기법과 이름 표기법을 섞어 쓰는 것도 허용됩니다.

예제는 다음과 같습니다(위의 커서 선언 예제를 사용합니다).

```text
OPEN curs2;
OPEN curs3(42);
OPEN curs3(key := 42);
OPEN curs3(key => 42);
```

바인딩된 커서의 질의에서 변수 치환이 이루어지므로, 커서에 값을 전달하는 방법은 사실 두 가지입니다. `OPEN`에 명시적인 인수를 사용하거나, 질의에서 PL/pgSQL 변수를 참조하여 암시적으로 전달할 수 있습니다. 하지만 바인딩된 커서를 선언하기 전에 선언한 변수만 커서에 치환됩니다. 두 경우 모두 전달할 값은 `OPEN` 시점에 결정됩니다. 예를 들어 위의 `curs3` 예제와 같은 효과를 얻는 또 다른 방법은 다음과 같습니다.

```sql
DECLARE
    key integer;
    curs4 CURSOR FOR SELECT * FROM tenk1 WHERE unique1 = key;
BEGIN
    key := 42;
    OPEN curs4;
```

## 41.7.3. 커서 사용 {#PLPGSQL-CURSOR-USING}

커서를 연 다음에는 여기에 설명된 문으로 커서를 조작할 수 있습니다.

이러한 조작이 처음에 커서를 연 것과 같은 함수에서 일어날 필요는 없습니다. 함수에서 `refcursor` 값을 반환하여 호출자가 커서를 다루게 할 수 있습니다. (내부적으로 `refcursor` 값은 단순히 커서의 활성 질의가 들어 있는 포털의 문자열 이름입니다. 이 이름은 포털에 영향을 주지 않고 전달하거나 다른 `refcursor` 변수에 할당하는 등의 작업을 할 수 있습니다.)

모든 포털은 트랜잭션이 끝날 때 암시적으로 닫힙니다. 따라서 `refcursor` 값은 트랜잭션이 끝날 때까지만 열린 커서를 참조하는 데 사용할 수 있습니다.

### 41.7.3.1. `FETCH` {#PLPGSQL-CURSOR-USING-FETCH}

```text
FETCH [ direction { FROM | IN } ] cursor INTO target;
```

`FETCH`는 커서에서 (표시된 방향으로) 다음 행을 가져와 대상에 넣습니다. 대상은 `SELECT INTO`와 마찬가지로 행 변수, 레코드 변수, 또는 단순 변수의 쉼표로 구분된 목록일 수 있습니다. 적합한 행이 없으면 대상은 NULL로 설정됩니다. `SELECT INTO`와 마찬가지로 특수 변수 `FOUND`를 검사하여 행을 얻었는지 확인할 수 있습니다. 행을 얻지 못하면 커서는 이동 방향에 따라 마지막 행 뒤나 첫 번째 행 앞에 놓입니다.

`direction` 절은 SQL [FETCH](sql-fetch.md) 명령에서 허용되는 변형 가운데 둘 이상의 행을 가져올 수 있는 것을 제외한 어느 것이든 될 수 있습니다. 즉, `NEXT`, `PRIOR`, `FIRST`, `LAST`, `ABSOLUTE count`, `RELATIVE count`, `FORWARD`, `BACKWARD`일 수 있습니다. `direction`을 생략하는 것은 `NEXT`를 지정하는 것과 같습니다. `count`를 사용하는 형태에서 `count`는 정수 값을 갖는 모든 표현식일 수 있습니다(정수 상수만 허용하는 SQL `FETCH` 명령과 다릅니다). 뒤로 이동해야 하는 `direction` 값은 커서를 `SCROLL` 옵션으로 선언하거나 열지 않았으면 실패할 가능성이 큽니다.

`cursor`는 열린 커서 포털을 참조하는 `refcursor` 변수의 이름이어야 합니다.

예를 들면 다음과 같습니다.

```sql
FETCH curs1 INTO rowvar;
FETCH curs2 INTO foo, bar, baz;
FETCH LAST FROM curs3 INTO x, y;
FETCH RELATIVE -2 FROM curs4 INTO x;
```

### 41.7.3.2. `MOVE` {#PLPGSQL-CURSOR-USING-MOVE}

```text
MOVE [ direction { FROM | IN } ] cursor;
```

`MOVE`는 데이터를 가져오지 않고 커서의 위치를 변경합니다. `MOVE`는 커서의 위치만 변경하고 이동한 행을 반환하지 않는다는 점을 제외하면 `FETCH` 명령처럼 동작합니다. `direction` 절은 둘 이상의 행을 가져올 수 있는 것을 포함하여 SQL [FETCH](sql-fetch.md) 명령에서 허용되는 변형 가운데 어느 것이든 될 수 있으며, 커서는 그러한 행 가운데 마지막 행에 놓입니다. (하지만 `direction` 절이 키워드 없이 단순히 `count` 표현식인 경우는 PL/pgSQL에서 더 이상 권장되지 않습니다. 그 구문은 `direction` 절을 완전히 생략한 경우와 모호하므로 `count`가 상수가 아니면 실패할 수 있습니다.) `SELECT INTO`와 마찬가지로 특수 변수 `FOUND`를 검사하여 이동할 행이 있었는지 확인할 수 있습니다. 그러한 행이 없으면 커서는 이동 방향에 따라 마지막 행 뒤나 첫 번째 행 앞에 놓입니다.

예를 들면 다음과 같습니다.

```text
MOVE curs1;
MOVE LAST FROM curs3;
MOVE RELATIVE -2 FROM curs4;
MOVE FORWARD 2 FROM curs4;
```

### 41.7.3.3. `UPDATE/DELETE WHERE CURRENT OF` {#PLPGSQL-CURSOR-USING-UPDATE-DELETE}

```text
UPDATE table SET ... WHERE CURRENT OF cursor;
DELETE FROM table WHERE CURRENT OF cursor;
```

커서가 테이블 행에 놓여 있으면, 커서를 사용하여 행을 식별하면서 그 행을 갱신하거나 삭제할 수 있습니다. 커서의 질의가 될 수 있는 것에는 제한이 있으며(특히 그룹화가 없어야 합니다), 커서에서 `FOR UPDATE`를 사용하는 것이 가장 좋습니다. 자세한 정보는 [DECLARE](sql-declare.md) 참조 페이지를 참고하세요.

예를 들면 다음과 같습니다.

```sql
UPDATE foo SET dataval = myval WHERE CURRENT OF curs1;
```

### 41.7.3.4. `CLOSE` {#PLPGSQL-CURSOR-USING-CLOSE}

```text
CLOSE cursor;
```

`CLOSE`는 열린 커서의 기반이 되는 포털을 닫습니다. 이를 사용하여 트랜잭션이 끝나기 전에 자원을 해제하거나, 커서 변수를 다시 열 수 있도록 비울 수 있습니다.

예를 들면 다음과 같습니다.

```text
CLOSE curs1;
```

### 41.7.3.5. 커서 반환 {#PLPGSQL-CURSOR-RETURNING}

PL/pgSQL 함수는 호출자에게 커서를 반환할 수 있습니다. 이는 여러 행이나 열을 반환할 때, 특히 결과 집합이 매우 클 때 유용합니다. 이렇게 하려면 함수가 커서를 열고 커서 이름을 호출자에게 반환합니다(또는 단순히 호출자가 지정했거나 호출자가 달리 알고 있는 포털 이름을 사용하여 커서를 엽니다). 그러면 호출자가 커서에서 행을 가져올 수 있습니다. 커서는 호출자가 닫을 수 있으며, 그러지 않으면 트랜잭션이 닫힐 때 자동으로 닫힙니다.

커서에 사용되는 포털 이름은 프로그래머가 지정하거나 자동으로 생성할 수 있습니다. 포털 이름을 지정하려면 `refcursor` 변수를 열기 전에 변수에 문자열을 할당하기만 하면 됩니다. `OPEN`은 `refcursor` 변수의 문자열 값을 기반 포털의 이름으로 사용합니다. 하지만 `refcursor` 변수의 값이 null이면(기본적으로 그렇습니다), `OPEN`은 기존 포털과 충돌하지 않는 이름을 자동으로 생성하여 `refcursor` 변수에 할당합니다.

!!! note "Note"

    PostgreSQL 16 이전에는 바인딩된 커서 변수가 null로 남는 대신 자신의 이름을 담도록 초기화되었으므로, 기반 포털의 이름은 기본적으로 커서 변수의 이름과 같았습니다. 이는 서로 다른 함수에 있는 비슷한 이름의 커서들 사이에서 충돌이 일어날 위험이 너무 컸기 때문에 변경되었습니다.

다음 예제는 호출자가 커서 이름을 제공할 수 있는 한 가지 방법을 보여 줍니다.

```sql
CREATE TABLE test (col text);
INSERT INTO test VALUES ('123');

CREATE FUNCTION reffunc(refcursor) RETURNS refcursor AS '
BEGIN
    OPEN $1 FOR SELECT col FROM test;
    RETURN $1;
END;
' LANGUAGE plpgsql;

BEGIN;
SELECT reffunc('funccursor');
FETCH ALL IN funccursor;
COMMIT;
```

다음 예제는 자동 커서 이름 생성을 사용합니다.

```text
CREATE FUNCTION reffunc2() RETURNS refcursor AS '
DECLARE
    ref refcursor;
BEGIN
    OPEN ref FOR SELECT col FROM test;
    RETURN ref;
END;
' LANGUAGE plpgsql;

-- need to be in a transaction to use cursors.
BEGIN;
SELECT reffunc2();

      reffunc2
--------------------
 <unnamed cursor 1>
(1 row)

FETCH ALL IN "<unnamed cursor 1>";
COMMIT;
```

다음 예제는 단일 함수에서 여러 커서를 반환하는 한 가지 방법을 보여 줍니다.

```sql
CREATE FUNCTION myfunc(refcursor, refcursor) RETURNS SETOF refcursor AS $$
BEGIN
    OPEN $1 FOR SELECT * FROM table_1;
    RETURN NEXT $1;
    OPEN $2 FOR SELECT * FROM table_2;
    RETURN NEXT $2;
END;
$$ LANGUAGE plpgsql;

-- need to be in a transaction to use cursors.
BEGIN;

SELECT * FROM myfunc('a', 'b');

FETCH ALL FROM a;
FETCH ALL FROM b;
COMMIT;
```

## 41.7.4. 커서 결과 순회 {#PLPGSQL-CURSOR-FOR-LOOP}

커서가 반환하는 행을 순회할 수 있게 하는 `FOR` 문의 변형이 있습니다. 구문은 다음과 같습니다.

```text
[ <<label>> ]
FOR recordvar IN bound_cursorvar [ ( [ argument_name { := | => } ] argument_value [, ...] ) ] LOOP
    statements
END LOOP [ label ];
```

커서 변수는 선언할 때 어떤 질의에 바인딩되어 있어야 하며, 이미 열려 있으면 *안 됩니다*. `FOR` 문은 커서를 자동으로 열고, 루프가 종료되면 커서를 다시 닫습니다. 실제 인수 값 표현식의 목록은 커서가 인수를 받도록 선언된 경우에만, 그리고 그런 경우에는 반드시 나타나야 합니다. 이 값들은 `OPEN` 중에 하는 것과 똑같은 방식으로 질의에 치환됩니다([41.7.2.3절](#PLPGSQL-OPEN-BOUND-CURSOR) 참고).

변수 `recordvar`는 자동으로 타입 `record`로 정의되며 루프 안에서만 존재합니다(변수 이름의 기존 정의는 루프 안에서 무시됩니다). 커서가 반환하는 각 행이 이 레코드 변수에 연속으로 할당되고 루프 본문이 실행됩니다.
