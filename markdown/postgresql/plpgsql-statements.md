<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-statements.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.5. 기본 문 {#PLPGSQL-STATEMENTS}

이 절과 다음 절들에서는 PL/pgSQL이 명시적으로 이해하는 모든 문 유형을 설명합니다. 이러한 문 유형 가운데 하나로 인식되지 않는 것은 모두 SQL 명령으로 간주되어, [41.5.2절](#PLPGSQL-STATEMENTS-GENERAL-SQL)에 설명된 것처럼 실행을 위해 메인 데이터베이스 엔진으로 보내집니다.

## 41.5.1. 할당 {#PLPGSQL-STATEMENTS-ASSIGNMENT}

PL/pgSQL 변수에 값을 할당하는 것은 다음과 같이 씁니다.

```text
variable { := | = } expression;
```

앞서 설명한 것처럼, 그러한 문의 표현식은 메인 데이터베이스 엔진으로 보내는 SQL `SELECT` 명령을 통해 평가됩니다. 표현식은 단일 값(변수가 행 변수나 레코드 변수이면 행 값일 수도 있음)을 산출해야 합니다. 대상 변수는 단순 변수(선택적으로 블록 이름으로 한정), 행이나 레코드 대상의 필드, 또는 배열 대상의 요소나 슬라이스일 수 있습니다. PL/SQL과 호환되는 `:=` 대신 등호(`=`)를 사용할 수 있습니다.

표현식의 결과 데이터 타입이 변수의 데이터 타입과 일치하지 않으면, 값은 할당 캐스트([10.4절](typeconv-query.md) 참고)를 거친 것처럼 강제 변환됩니다. 관련된 데이터 타입 쌍에 대해 알려진 할당 캐스트가 없으면, PL/pgSQL 인터프리터는 결과 값을 텍스트로, 즉 결과 타입의 출력 함수를 적용한 다음 변수 타입의 입력 함수를 적용하여 변환하려고 시도합니다. 결과 값의 문자열 형태를 입력 함수가 받아들일 수 없으면 입력 함수가 런타임 오류를 발생시킬 수 있다는 점에 유의하세요.

예를 들면 다음과 같습니다.

```text
tax := subtotal * 0.06;
my_record.user_id := 20;
my_array[j] := 20;
my_array[1:3] := ARRAY[1, 2, 3];
complex_array[n].realpart = 12.3;
```

## 41.5.2. SQL 명령 실행 {#PLPGSQL-STATEMENTS-GENERAL-SQL}

일반적으로 행을 반환하지 않는 모든 SQL 명령은 명령을 쓰는 것만으로 PL/pgSQL 함수 안에서 실행할 수 있습니다. 예를 들어 다음과 같이 써서 테이블을 만들고 채울 수 있습니다.

```sql
CREATE TABLE mytable (id int PRIMARY KEY, data text);
INSERT INTO mytable VALUES (1,'one'), (2,'two');
```

명령이 행을 반환하면(예: `SELECT`, 또는 `RETURNING`이 있는 `INSERT`/`UPDATE`/`DELETE`/`MERGE`) 진행하는 방법은 두 가지입니다. 명령이 최대 하나의 행을 반환하거나 출력의 첫 번째 행에만 관심이 있으면, 평소처럼 명령을 쓰되 [41.5.3절](#PLPGSQL-STATEMENTS-SQL-ONEROW)에 설명된 것처럼 `INTO` 절을 추가하여 출력을 가져오세요. 모든 출력 행을 처리하려면 [41.6.6절](plpgsql-control-structures.md#PLPGSQL-RECORDS-ITERATING)에 설명된 것처럼 명령을 `FOR` 루프의 데이터 소스로 쓰세요.

보통은 정적으로 정의된 SQL 명령을 실행하는 것만으로는 충분하지 않습니다. 일반적으로 명령이 다양한 데이터 값을 사용하거나, 시점에 따라 다른 테이블 이름을 사용하는 것처럼 더 근본적인 방식으로 달라지기를 원합니다. 이번에도 상황에 따라 진행하는 방법은 두 가지입니다.

PL/pgSQL 변수 값은 최적화할 수 있는 SQL 명령에 자동으로 삽입될 수 있습니다. 여기에는 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`와, `EXPLAIN`이나 `CREATE TABLE ... AS SELECT`처럼 이 가운데 하나를 포함하는 특정 유틸리티 명령이 해당합니다. 이러한 명령에서 명령 텍스트에 나타나는 모든 PL/pgSQL 변수 이름은 질의 매개변수로 바뀌고, 그런 다음 런타임에 변수의 현재 값이 매개변수 값으로 제공됩니다. 이는 앞서 표현식에 대해 설명한 처리와 정확히 같습니다. 자세한 내용은 [41.11.1절](plpgsql-implementation.md#PLPGSQL-VAR-SUBST)을 참고하세요.

이런 방식으로 최적화할 수 있는 SQL 명령을 실행할 때 PL/pgSQL은 [41.11.2절](plpgsql-implementation.md#PLPGSQL-PLAN-CACHING)에서 설명하는 것처럼 명령의 실행 플랜을 캐시하고 재사용할 수 있습니다.

최적화할 수 없는 SQL 명령(유틸리티 명령이라고도 함)은 질의 매개변수를 받을 수 없습니다. 따라서 PL/pgSQL 변수의 자동 치환은 그러한 명령에서 동작하지 않습니다. PL/pgSQL에서 실행하는 유틸리티 명령에 상수가 아닌 텍스트를 포함하려면, [41.5.4절](#PLPGSQL-STATEMENTS-EXECUTING-DYN)에서 설명하는 것처럼 유틸리티 명령을 문자열로 만든 다음 `EXECUTE`해야 합니다.

데이터 값을 제공하는 것 외의 다른 방식으로 명령을 수정하려는 경우, 예를 들어 테이블 이름을 변경하려는 경우에도 `EXECUTE`를 사용해야 합니다.

표현식이나 `SELECT` 질의를 평가하되 결과를 버리는 것이 유용한 경우가 있습니다. 예를 들어 부작용은 있지만 유용한 결과 값이 없는 함수를 호출할 때입니다. PL/pgSQL에서 이렇게 하려면 `PERFORM` 문을 사용하세요.

```text
PERFORM query;
```

이는 `query`를 실행하고 결과를 버립니다. SQL `SELECT` 명령을 쓰는 것과 같은 방식으로 `query`를 쓰되, 처음의 키워드 `SELECT`를 `PERFORM`으로 바꾸세요. `WITH` 질의의 경우 `PERFORM`을 사용한 다음 질의를 괄호 안에 넣으세요. (이 경우 질의는 행을 하나만 반환할 수 있습니다.) PL/pgSQL 변수는 위에서 설명한 것과 똑같이 질의에 치환되며, 플랜도 같은 방식으로 캐시됩니다. 또한 특수 변수 `FOUND`는 질의가 적어도 하나의 행을 만들었으면 true로, 행을 만들지 않았으면 false로 설정됩니다([41.5.5절](#PLPGSQL-STATEMENTS-DIAGNOSTICS) 참고).

!!! note "Note"

    `SELECT`를 직접 쓰면 이 결과를 얻을 것이라고 예상할 수도 있지만, 현재 허용되는 유일한 방법은 `PERFORM`입니다. `SELECT`처럼 행을 반환할 수 있는 SQL 명령은 다음 절에서 설명하는 `INTO` 절이 없으면 오류로 거부됩니다.

예를 들면 다음과 같습니다.

```text
PERFORM create_mv('cs_session_page_requests_mv', my_query);
```

## 41.5.3. 단일 행 결과를 반환하는 명령 실행 {#PLPGSQL-STATEMENTS-SQL-ONEROW}

단일 행(여러 열일 수도 있음)을 산출하는 SQL 명령의 결과는 레코드 변수, 행 타입 변수, 또는 스칼라 변수 목록에 할당할 수 있습니다. 이렇게 하려면 기본 SQL 명령을 쓰고 `INTO` 절을 추가합니다. 예를 들면 다음과 같습니다.

```text
SELECT select_expressions INTO [STRICT] target FROM ...;
INSERT ... RETURNING expressions INTO [STRICT] target;
UPDATE ... RETURNING expressions INTO [STRICT] target;
DELETE ... RETURNING expressions INTO [STRICT] target;
MERGE ... RETURNING expressions INTO [STRICT] target;
```

여기서 `target`은 레코드 변수, 행 변수, 또는 단순 변수와 레코드/행 필드의 쉼표로 구분된 목록일 수 있습니다. PL/pgSQL 변수는 위에서 설명한 것과 똑같이 명령의 나머지 부분(즉, `INTO` 절을 제외한 모든 부분)에 치환되며, 플랜도 같은 방식으로 캐시됩니다. 이는 `SELECT`, `RETURNING`이 있는 `INSERT`/`UPDATE`/`DELETE`/`MERGE`, 그리고 `EXPLAIN`처럼 행 집합을 반환하는 특정 유틸리티 명령에서 동작합니다. `INTO` 절을 제외하면 SQL 명령은 PL/pgSQL 외부에서 쓰는 것과 같습니다.

!!! tip "Tip"

    `INTO`가 있는 `SELECT`에 대한 이러한 해석은 `INTO` 대상이 새로 만들어진 테이블인 PostgreSQL의 일반 `SELECT INTO` 명령과 상당히 다르다는 점에 유의하세요. PL/pgSQL 함수 안에서 `SELECT` 결과로 테이블을 만들려면 `CREATE TABLE ... AS SELECT` 구문을 사용하세요.

행 변수나 변수 목록을 대상으로 사용하면, 명령의 결과 열은 개수와 데이터 타입에서 대상의 구조와 정확히 일치해야 합니다. 그러지 않으면 런타임 오류가 발생합니다. 레코드 변수가 대상이면 명령의 결과 열의 행 타입에 맞게 자동으로 구성됩니다.

`INTO` 절은 SQL 명령의 거의 모든 곳에 나타날 수 있습니다. 관례적으로 `SELECT` 명령에서는 `select_expressions` 목록의 바로 앞이나 바로 뒤에 쓰고, 다른 명령 유형에서는 명령의 끝에 씁니다. PL/pgSQL 파서가 향후 버전에서 더 엄격해질 경우에 대비하여 이 관례를 따르는 것이 좋습니다.

`INTO` 절에 `STRICT`를 지정하지 않으면, `target`은 명령이 반환한 첫 번째 행으로 설정되거나, 명령이 행을 반환하지 않았으면 null로 설정됩니다. (`ORDER BY`를 사용하지 않으면 "첫 번째 행"이 명확하게 정의되지 않는다는 점에 유의하세요.) 첫 번째 행 이후의 모든 결과 행은 버려집니다. 특수 변수 `FOUND`([41.5.5절](#PLPGSQL-STATEMENTS-DIAGNOSTICS) 참고)를 검사하여 행이 반환되었는지 확인할 수 있습니다.

```sql
SELECT * INTO myrec FROM emp WHERE empname = myname;
IF NOT FOUND THEN
    RAISE EXCEPTION 'employee % not found', myname;
END IF;
```

`STRICT` 옵션을 지정하면 명령은 정확히 하나의 행을 반환해야 합니다. 그러지 않으면 `NO_DATA_FOUND`(행 없음)나 `TOO_MANY_ROWS`(둘 이상의 행) 런타임 오류가 보고됩니다. 오류를 포착하려면 예외 블록을 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
BEGIN
    SELECT * INTO STRICT myrec FROM emp WHERE empname = myname;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE EXCEPTION 'employee % not found', myname;
        WHEN TOO_MANY_ROWS THEN
            RAISE EXCEPTION 'employee % not unique', myname;
END;
```

`STRICT`가 있는 명령이 성공적으로 실행되면 항상 `FOUND`가 true로 설정됩니다.

`RETURNING`이 있는 `INSERT`/`UPDATE`/`DELETE`/`MERGE`의 경우, `STRICT`를 지정하지 않더라도 PL/pgSQL은 둘 이상의 행이 반환되면 오류를 보고합니다. 영향을 받은 행 가운데 어느 것을 반환해야 하는지 결정할 수 있는 `ORDER BY`와 같은 옵션이 없기 때문입니다.

함수에 대해 `print_strict_params`가 활성화되어 있으면, `STRICT`의 요구 사항이 충족되지 않아 오류가 발생할 때 오류 메시지의 `DETAIL` 부분에 명령에 전달된 매개변수에 관한 정보가 포함됩니다. `plpgsql.print_strict_params`를 설정하여 모든 함수의 `print_strict_params` 설정을 변경할 수 있지만, 이후의 함수 컴파일에만 영향을 줍니다. 컴파일러 옵션을 사용하여 함수별로 활성화할 수도 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION get_userid(username text) RETURNS int
AS $$
#print_strict_params on
DECLARE
userid int;
BEGIN
    SELECT users.userid INTO STRICT userid
        FROM users WHERE users.username = get_userid.username;
    RETURN userid;
END;
$$ LANGUAGE plpgsql;
```

실패하면 이 함수는 다음과 같은 오류 메시지를 만들 수 있습니다.

```text
ERROR:  query returned no rows
DETAIL:  parameters: username = 'nosuchuser'
CONTEXT:  PL/pgSQL function get_userid(text) line 6 at SQL statement
```

!!! note "Note"

    `STRICT` 옵션은 Oracle PL/SQL의 `SELECT INTO` 및 관련 문의 동작과 일치합니다.

## 41.5.4. 동적 명령 실행 {#PLPGSQL-STATEMENTS-EXECUTING-DYN}

PL/pgSQL 함수 안에서 동적 명령, 즉 실행할 때마다 다른 테이블이나 다른 데이터 타입이 관련되는 명령을 생성하고 싶은 경우가 자주 있습니다. 명령의 플랜을 캐시하려는 PL/pgSQL의 일반적인 시도([41.11.2절](plpgsql-implementation.md#PLPGSQL-PLAN-CACHING)에서 설명)는 그러한 시나리오에서 동작하지 않습니다. 이런 종류의 문제를 처리하기 위해 `EXECUTE` 문이 제공됩니다.

```text
EXECUTE command-string [ INTO [STRICT] target ] [ USING expression [, ... ] ];
```

여기서 `command-string`은 실행할 명령이 들어 있는 (`text` 타입의) 문자열을 산출하는 표현식입니다. 선택적인 `target`은 명령의 결과를 저장할 레코드 변수, 행 변수, 또는 단순 변수와 레코드/행 필드의 쉼표로 구분된 목록입니다. 선택적인 `USING` 표현식은 명령에 삽입할 값을 제공합니다.

계산된 명령 문자열에서는 PL/pgSQL 변수의 치환이 이루어지지 않습니다. 필요한 모든 변수 값은 명령 문자열을 구성할 때 삽입해야 합니다. 또는 아래에 설명된 것처럼 매개변수를 사용할 수 있습니다.

또한 `EXECUTE`를 통해 실행하는 명령에는 플랜 캐싱이 없습니다. 대신 문을 실행할 때마다 항상 명령의 플랜을 만듭니다. 따라서 서로 다른 테이블과 열에 대한 동작을 수행하도록 함수 안에서 명령 문자열을 동적으로 만들 수 있습니다.

`INTO` 절은 행을 반환하는 SQL 명령의 결과를 할당할 곳을 지정합니다. 행 변수나 변수 목록을 제공하면 명령 결과의 구조와 정확히 일치해야 합니다. 레코드 변수를 제공하면 결과 구조와 일치하도록 자동으로 구성됩니다. 여러 행이 반환되면 첫 번째 행만 `INTO` 변수에 할당됩니다. 행이 반환되지 않으면 `INTO` 변수에 NULL이 할당됩니다. `INTO` 절을 지정하지 않으면 명령 결과는 버려집니다.

`STRICT` 옵션을 지정하면 명령이 정확히 하나의 행을 만들지 않는 한 오류가 보고됩니다.

명령 문자열은 매개변수 값을 사용할 수 있으며, 명령에서 `$1`, `$2` 등으로 참조합니다. 이 기호들은 `USING` 절에 제공된 값을 가리킵니다. 이 방법은 데이터 값을 텍스트로 명령 문자열에 삽입하는 것보다 바람직한 경우가 많습니다. 값을 텍스트로 변환했다가 다시 되돌리는 런타임 오버헤드를 피할 수 있고, 인용이나 이스케이프가 필요 없으므로 SQL 주입 공격에 훨씬 덜 취약합니다. 예제는 다음과 같습니다.

```sql
EXECUTE 'SELECT count(*) FROM mytable WHERE inserted_by = $1 AND inserted <= $2'
   INTO c
   USING checked_user, checked_date;
```

매개변수 기호는 데이터 값에만 사용할 수 있다는 점에 유의하세요. 동적으로 결정되는 테이블 이름이나 열 이름을 사용하려면 이를 명령 문자열에 텍스트로 삽입해야 합니다. 예를 들어 앞의 질의를 동적으로 선택한 테이블에 대해 수행해야 한다면 다음과 같이 할 수 있습니다.

```sql
EXECUTE 'SELECT count(*) FROM '
    || quote_ident(tabname)
    || ' WHERE inserted_by = $1 AND inserted <= $2'
   INTO c
   USING checked_user, checked_date;
```

더 깔끔한 방법은 `format()`의 `%I` 지정을 사용하여 자동으로 인용하면서 테이블이나 열 이름을 삽입하는 것입니다.

```sql
EXECUTE format('SELECT count(*) FROM %I '
   'WHERE inserted_by = $1 AND inserted <= $2', tabname)
   INTO c
   USING checked_user, checked_date;
```

(이 예제는 줄바꿈으로 구분된 문자열 리터럴이 암시적으로 연결된다는 SQL 규칙에 의존합니다.)

매개변수 기호에 대한 또 다른 제한은 최적화할 수 있는 SQL 명령(`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`, 그리고 이 가운데 하나가 들어 있는 특정 명령)에서만 동작한다는 것입니다. 다른 문 유형(일반적으로 유틸리티 문이라고 함)에서는 단순한 데이터 값이더라도 값을 텍스트로 삽입해야 합니다.

위의 첫 번째 예제처럼 단순한 상수 명령 문자열과 몇 개의 `USING` 매개변수가 있는 `EXECUTE`는, PL/pgSQL에서 명령을 직접 쓰고 PL/pgSQL 변수의 치환이 자동으로 일어나게 하는 것과 기능적으로 동등합니다. 중요한 차이점은 `EXECUTE`는 실행할 때마다 명령의 플랜을 다시 만들어 현재 매개변수 값에 특화된 플랜을 생성하는 반면, 그러지 않으면 PL/pgSQL은 일반 플랜을 만들고 재사용을 위해 캐시할 수 있다는 것입니다. 최적의 플랜이 매개변수 값에 크게 의존하는 상황에서는, 일반 플랜이 선택되지 않도록 확실히 보장하기 위해 `EXECUTE`를 사용하는 것이 도움이 될 수 있습니다.

`SELECT INTO`는 현재 `EXECUTE` 안에서 지원되지 않습니다. 대신 일반 `SELECT` 명령을 실행하고 `EXECUTE` 자체의 일부로 `INTO`를 지정하세요.

!!! note "Note"

    PL/pgSQL의 `EXECUTE` 문은 PostgreSQL 서버가 지원하는 [`EXECUTE`](sql-execute.md) SQL 문과 관련이 없습니다. 서버의 `EXECUTE` 문은 PL/pgSQL 함수 안에서 직접 사용할 수 없습니다(그리고 필요하지도 않습니다).

<a id="PLPGSQL-QUOTE-LITERAL-EXAMPLE"></a>**예제 41.1. 동적 질의에서 값 인용**

동적 명령을 다룰 때는 작은따옴표의 이스케이프를 처리해야 하는 경우가 많습니다. 함수 본문에서 고정된 텍스트를 인용하는 데 권장되는 방법은 달러 인용입니다. (달러 인용을 사용하지 않는 레거시 코드가 있으면 [41.12.1절](plpgsql-development-tips.md#PLPGSQL-QUOTE-TIPS)의 개요를 참고하세요. 해당 코드를 더 합리적인 방식으로 옮길 때 수고를 덜 수 있습니다.)

동적 값에는 따옴표 문자가 들어 있을 수 있으므로 주의해서 처리해야 합니다. `format()`을 사용하는 예제는 다음과 같습니다(함수 본문을 달러 인용하여 따옴표를 두 번 쓸 필요가 없다고 가정합니다).

```sql
EXECUTE format('UPDATE tbl SET %I = $1 '
   'WHERE key = $2', colname) USING newvalue, keyvalue;
```

인용 함수를 직접 호출할 수도 있습니다.

```sql
EXECUTE 'UPDATE tbl SET '
        || quote_ident(colname)
        || ' = '
        || quote_literal(newvalue)
        || ' WHERE key = '
        || quote_literal(keyvalue);
```

이 예제는 `quote_ident`와 `quote_literal` 함수([9.4절](functions-string.md) 참고)의 사용법을 보여 줍니다. 안전을 위해 열이나 테이블 식별자가 들어 있는 표현식은 동적 질의에 삽입하기 전에 `quote_ident`를 거쳐야 합니다. 구성된 명령에서 리터럴 문자열이어야 하는 값이 들어 있는 표현식은 `quote_literal`을 거쳐야 합니다. 이 함수들은 적절한 단계를 거쳐, 포함된 모든 특수 문자를 제대로 이스케이프하면서 입력 텍스트를 각각 큰따옴표나 작은따옴표로 묶어 반환합니다.

`quote_literal`은 `STRICT`로 표시되어 있으므로 null 인수로 호출하면 항상 null을 반환합니다. 위의 예제에서 `newvalue`나 `keyvalue`가 null이면 동적 질의 문자열 전체가 null이 되어 `EXECUTE`에서 오류가 발생합니다. `quote_nullable` 함수를 사용하면 이 문제를 피할 수 있습니다. 이 함수는 null 인수로 호출할 때 문자열 `NULL`을 반환한다는 점을 제외하면 `quote_literal`과 똑같이 동작합니다. 예를 들면 다음과 같습니다.

```sql
EXECUTE 'UPDATE tbl SET '
        || quote_ident(colname)
        || ' = '
        || quote_nullable(newvalue)
        || ' WHERE key = '
        || quote_nullable(keyvalue);
```

null일 수 있는 값을 다루는 경우에는 보통 `quote_literal` 대신 `quote_nullable`을 사용해야 합니다.

언제나처럼 질의의 null 값이 의도하지 않은 결과를 내지 않도록 주의해야 합니다. 예를 들어 다음 `WHERE` 절은

```text
'WHERE key = ' || quote_nullable(keyvalue)
```

`keyvalue`가 null이면 결코 성공하지 않습니다. null 피연산자와 함께 등호 연산자 `=`를 사용한 결과는 항상 null이기 때문입니다. null이 일반적인 키 값처럼 동작하게 하려면 위의 절을 다음과 같이 다시 써야 합니다.

```text
'WHERE key IS NOT DISTINCT FROM ' || quote_nullable(keyvalue)
```

(현재 `IS NOT DISTINCT FROM`은 `=`보다 훨씬 비효율적으로 처리되므로, 꼭 필요한 경우가 아니면 이렇게 하지 마세요. null과 `IS DISTINCT`에 관한 자세한 정보는 [9.2절](functions-comparison.md)을 참고하세요.)

달러 인용은 고정된 텍스트를 인용하는 데만 유용하다는 점에 유의하세요. 이 예제를 다음과 같이 쓰려고 하는 것은 매우 나쁜 생각입니다.

```sql
EXECUTE 'UPDATE tbl SET '
        || quote_ident(colname)
        || ' = $$'
        || newvalue
        || '$$ WHERE key = '
        || quote_literal(keyvalue);
```

`newvalue`의 내용에 우연히 `$$`가 들어 있으면 깨지기 때문입니다. 다른 어떤 달러 인용 구분자를 선택하더라도 같은 문제가 적용됩니다. 따라서 미리 알 수 없는 텍스트를 안전하게 인용하려면 상황에 맞게 `quote_literal`, `quote_nullable`, `quote_ident`를 *반드시* 사용해야 합니다.

동적 SQL 문은 `format` 함수([9.4.1절](functions-string.md#FUNCTIONS-STRING-FORMAT) 참고)를 사용하여 안전하게 구성할 수도 있습니다. 예를 들면 다음과 같습니다.

```sql
EXECUTE format('UPDATE tbl SET %I = %L '
   'WHERE key = %L', colname, newvalue, keyvalue);
```

`%I`는 `quote_ident`와 동등하고 `%L`은 `quote_nullable`과 동등합니다. `format` 함수는 `USING` 절과 함께 사용할 수 있습니다.

```sql
EXECUTE format('UPDATE tbl SET %I = $1 WHERE key = $2', colname)
   USING newvalue, keyvalue;
```

이 형태가 더 좋습니다. 변수를 무조건 텍스트로 변환하고 `%L`을 통해 인용하는 대신, 변수가 원래의 데이터 타입 형식으로 처리되기 때문입니다. 또한 더 효율적입니다.

동적 명령과 `EXECUTE`의 훨씬 더 큰 예제는 [예제 41.10](plpgsql-porting.md#PLPGSQL-PORTING-EX2)에서 볼 수 있으며, 이 예제는 `CREATE FUNCTION` 명령을 만들고 실행하여 새 함수를 정의합니다.

## 41.5.5. 결과 상태 얻기 {#PLPGSQL-STATEMENTS-DIAGNOSTICS}

명령의 효과를 확인하는 방법은 여러 가지입니다. 첫 번째 방법은 다음과 같은 형태의 `GET DIAGNOSTICS` 명령을 사용하는 것입니다.

```text
GET [ CURRENT ] DIAGNOSTICS variable { = | := } item [ , ... ];
```

이 명령을 사용하면 시스템 상태 표시자를 가져올 수 있습니다. `CURRENT`는 의미 없는 단어입니다(하지만 [41.6.8.1절](plpgsql-control-structures.md#PLPGSQL-EXCEPTION-DIAGNOSTICS)의 `GET STACKED DIAGNOSTICS`도 참고하세요). 각 `item`은 지정한 `variable`(값을 받을 수 있는 올바른 데이터 타입이어야 함)에 할당할 상태 값을 식별하는 키워드입니다. 현재 사용할 수 있는 상태 항목은 [표 41.1](#PLPGSQL-CURRENT-DIAGNOSTICS-VALUES)에 나와 있습니다. SQL 표준 `=` 토큰 대신 콜론-등호(`:=`)를 사용할 수 있습니다. 예제는 다음과 같습니다.

```text
GET DIAGNOSTICS integer_var = ROW_COUNT;
```

<a id="PLPGSQL-CURRENT-DIAGNOSTICS-VALUES"></a>**표 41.1. 사용 가능한 진단 항목**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `ROW_COUNT` | `bigint` | 가장 최근의 SQL 명령이 처리한 행의 수 |
| `PG_CONTEXT` | `text` | 현재 호출 스택을 설명하는 텍스트 줄([41.6.9절](plpgsql-control-structures.md#PLPGSQL-CALL-STACK) 참고) |
| `PG_ROUTINE_OID` | `oid` | 현재 함수의 OID |

명령의 효과를 확인하는 두 번째 방법은 `boolean` 타입의 특수 변수 `FOUND`를 검사하는 것입니다. `FOUND`는 각 PL/pgSQL 함수 호출 안에서 false로 시작합니다. 다음 유형의 문 각각에 의해 설정됩니다.

-   `SELECT INTO` 문은 행이 할당되면 `FOUND`를 true로, 행이 반환되지 않으면 false로 설정합니다.

-   `PERFORM` 문은 하나 이상의 행을 만들면(그리고 버리면) `FOUND`를 true로, 행을 만들지 않으면 false로 설정합니다.

-   `UPDATE`, `INSERT`, `DELETE`, `MERGE` 문은 적어도 하나의 행이 영향을 받으면 `FOUND`를 true로, 영향을 받은 행이 없으면 false로 설정합니다.

-   `FETCH` 문은 행을 반환하면 `FOUND`를 true로, 행이 반환되지 않으면 false로 설정합니다.

-   `MOVE` 문은 커서의 위치를 성공적으로 변경하면 `FOUND`를 true로, 그러지 않으면 false로 설정합니다.

-   `FOR`나 `FOREACH` 문은 한 번 이상 반복하면 `FOUND`를 true로, 그러지 않으면 false로 설정합니다. `FOUND`는 루프가 종료될 때 이렇게 설정됩니다. 루프를 실행하는 동안에는 루프 본문 안의 다른 문을 실행하여 `FOUND`가 변경될 수는 있지만, 루프 문이 `FOUND`를 수정하지는 않습니다.

-   `RETURN QUERY`와 `RETURN QUERY EXECUTE` 문은 질의가 적어도 하나의 행을 반환하면 `FOUND`를 true로, 행이 반환되지 않으면 false로 설정합니다.

다른 PL/pgSQL 문은 `FOUND`의 상태를 변경하지 않습니다. 특히 `EXECUTE`는 `GET DIAGNOSTICS`의 출력을 변경하지만 `FOUND`는 변경하지 않는다는 점에 유의하세요.

`FOUND`는 각 PL/pgSQL 함수 안의 지역 변수이며, 이에 대한 변경은 현재 함수에만 영향을 줍니다.

## 41.5.6. 아무것도 하지 않기 {#PLPGSQL-STATEMENTS-NULL}

아무것도 하지 않는 자리 표시자 문이 유용한 경우가 있습니다. 예를 들어 if/then/else 체인의 한 분기가 의도적으로 비어 있음을 나타낼 수 있습니다. 이 목적에는 `NULL` 문을 사용하세요.

```text
NULL;
```

예를 들어 다음 두 코드 조각은 동등합니다.

```sql
BEGIN
    y := x / 0;
EXCEPTION
    WHEN division_by_zero THEN
        NULL;  -- ignore the error
END;
```

```sql
BEGIN
    y := x / 0;
EXCEPTION
    WHEN division_by_zero THEN  -- ignore the error
END;
```

어느 쪽이 더 좋은지는 취향의 문제입니다.

!!! note "Note"

    Oracle의 PL/SQL에서는 빈 문 목록이 허용되지 않으므로, 이와 같은 상황에서 `NULL` 문이 *필수입니다*. PL/pgSQL에서는 대신 아무것도 쓰지 않아도 됩니다.
