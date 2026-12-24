<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-implementation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.11. PL/pgSQL의 내부 동작 {#PLPGSQL-IMPLEMENTATION}

이 절에서는 PL/pgSQL 사용자가 알아 두는 것이 중요한 경우가 많은 몇 가지 구현 세부 사항을 설명합니다.

## 41.11.1. 변수 치환 {#PLPGSQL-VAR-SUBST}

PL/pgSQL 함수 안의 SQL 문과 표현식은 함수의 변수와 매개변수를 참조할 수 있습니다. 내부적으로 PL/pgSQL은 그러한 참조를 질의 매개변수로 치환합니다. 질의 매개변수는 구문상 허용되는 곳에서만 치환됩니다. 극단적인 예로, 다음과 같은 나쁜 프로그래밍 스타일의 예를 생각해 보세요.

```sql
INSERT INTO foo (foo) VALUES (foo(foo));
```

`foo`의 첫 번째 출현은 구문상 테이블 이름이어야 하므로, 함수에 `foo`라는 이름의 변수가 있더라도 치환되지 않습니다. 두 번째 출현은 그 테이블의 열 이름이어야 하므로 역시 치환되지 않습니다. 마찬가지로 세 번째 출현은 함수 이름이어야 하므로 이것도 치환되지 않습니다. 마지막 출현만 PL/pgSQL 함수의 변수에 대한 참조가 될 수 있는 후보입니다.

이를 이해하는 또 다른 방법은 변수 치환이 SQL 명령에 데이터 값만 삽입할 수 있다고 보는 것입니다. 명령이 참조하는 데이터베이스 객체를 동적으로 변경할 수는 없습니다. (그렇게 하려면 [41.5.4절](plpgsql-statements.md#PLPGSQL-STATEMENTS-EXECUTING-DYN)에 설명된 것처럼 명령 문자열을 동적으로 만들어야 합니다.)

변수의 이름은 구문상 테이블 열의 이름과 다르지 않으므로, 테이블도 참조하는 문에서는 모호함이 있을 수 있습니다. 주어진 이름이 테이블 열을 가리키는 것일까요, 아니면 변수를 가리키는 것일까요? 앞의 예제를 다음과 같이 바꿔 보겠습니다.

```sql
INSERT INTO dest (col) SELECT foo + bar FROM src;
```

여기서 `dest`와 `src`는 테이블 이름이어야 하고 `col`은 `dest`의 열이어야 하지만, `foo`와 `bar`는 함수의 변수일 수도 있고 `src`의 열일 수도 있습니다.

기본적으로 PL/pgSQL은 SQL 문의 이름이 변수나 테이블 열 가운데 어느 것이든 가리킬 수 있으면 오류를 보고합니다. 변수나 열의 이름을 바꾸거나, 모호한 참조를 한정하거나, PL/pgSQL에 어느 해석을 우선할지 알려 주어 이러한 문제를 해결할 수 있습니다.

가장 간단한 해결책은 변수나 열의 이름을 바꾸는 것입니다. 일반적인 코딩 규칙은 PL/pgSQL 변수에 열 이름과 다른 명명 규칙을 사용하는 것입니다. 예를 들어 함수 변수의 이름을 일관되게 `v_something`으로 지정하고 열 이름 가운데 `v_`로 시작하는 것이 없으면 충돌이 발생하지 않습니다.

또는 모호한 참조를 한정하여 명확하게 만들 수 있습니다. 위의 예제에서 `src.foo`는 테이블 열에 대한 모호하지 않은 참조입니다. 변수에 대한 모호하지 않은 참조를 만들려면 레이블이 있는 블록에서 변수를 선언하고 블록의 레이블을 사용하세요([41.2절](plpgsql-structure.md) 참고). 예를 들면 다음과 같습니다.

```text
<<block>>
DECLARE
    foo int;
BEGIN
    foo := ...;
    INSERT INTO dest (col) SELECT block.foo + bar FROM src;
```

여기서 `block.foo`는 `src`에 `foo` 열이 있더라도 변수를 의미합니다. 함수 매개변수와 `FOUND`와 같은 특수 변수는 함수의 이름이 레이블로 붙은 바깥쪽 블록에 암시적으로 선언되므로 함수의 이름으로 한정할 수 있습니다.

많은 양의 PL/pgSQL 코드에 있는 모호한 참조를 모두 고치는 것이 실용적이지 않은 경우가 있습니다. 그러한 경우 PL/pgSQL이 모호한 참조를 변수로 해석하거나(PostgreSQL 9.0 이전의 PL/pgSQL 동작과 호환됩니다), 테이블 열로 해석하도록(Oracle과 같은 일부 다른 시스템과 호환됩니다) 지정할 수 있습니다.

시스템 전체에서 이 동작을 변경하려면 구성 매개변수 `plpgsql.variable_conflict`를 `error`, `use_variable`, `use_column` 가운데 하나로 설정하세요(`error`가 초기 기본값입니다). 이 매개변수는 PL/pgSQL 함수에 있는 문의 이후 컴파일에 영향을 주지만, 현재 세션에서 이미 컴파일된 문에는 영향을 주지 않습니다. 이 설정을 변경하면 PL/pgSQL 함수의 동작에 예상치 못한 변화가 생길 수 있으므로 슈퍼유저만 변경할 수 있습니다.

함수 텍스트의 시작 부분에 다음 특수 명령 가운데 하나를 삽입하여 함수별로 동작을 설정할 수도 있습니다.

```text
#variable_conflict error
#variable_conflict use_variable
#variable_conflict use_column
```

이 명령들은 작성된 함수에만 영향을 주며 `plpgsql.variable_conflict`의 설정을 재정의합니다. 예제는 다음과 같습니다.

```sql
CREATE FUNCTION stamp_user(id int, comment text) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        curtime timestamp := now();
    BEGIN
        UPDATE users SET last_modified = curtime, comment = comment
          WHERE users.id = id;
    END;
$$ LANGUAGE plpgsql;
```

`UPDATE` 명령에서 `curtime`, `comment`, `id`는 `users`에 그 이름의 열이 있는지와 관계없이 함수의 변수와 매개변수를 가리킵니다. 테이블 열을 가리키게 하려면 `WHERE` 절에서 `users.id`에 대한 참조를 한정해야 했다는 점에 주목하세요. 하지만 `UPDATE` 목록의 대상인 `comment`에 대한 참조는 구문상 `users`의 열이어야 하므로 한정할 필요가 없었습니다. `variable_conflict` 설정에 의존하지 않고 같은 함수를 다음과 같이 작성할 수 있습니다.

```sql
CREATE FUNCTION stamp_user(id int, comment text) RETURNS void AS $$
    <<fn>>
    DECLARE
        curtime timestamp := now();
    BEGIN
        UPDATE users SET last_modified = fn.curtime, comment = stamp_user.comment
          WHERE users.id = stamp_user.id;
    END;
$$ LANGUAGE plpgsql;
```

`EXECUTE`나 그 변형 가운데 하나에 지정한 명령 문자열에서는 변수 치환이 일어나지 않습니다. 그러한 명령에 달라지는 값을 삽입해야 하면 [41.5.4절](plpgsql-statements.md#PLPGSQL-STATEMENTS-EXECUTING-DYN)에 설명된 것처럼 문자열 값을 구성하는 과정의 일부로 삽입하거나 `USING`을 사용하세요.

메인 SQL 엔진이 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`와 이 가운데 하나가 들어 있는 명령(예: `EXPLAIN`과 `CREATE TABLE ... AS SELECT`)에서만 질의 매개변수를 허용하므로, 현재 변수 치환은 이러한 명령에서만 동작합니다. 다른 문 유형(일반적으로 유틸리티 문이라고 함)에서 상수가 아닌 이름이나 값을 사용하려면, 유틸리티 문을 문자열로 구성하여 `EXECUTE`해야 합니다.

## 41.11.2. 플랜 캐싱 {#PLPGSQL-PLAN-CACHING}

PL/pgSQL 인터프리터는 (각 세션 안에서) 함수가 처음 호출될 때 함수의 소스 텍스트를 구문 분석하고 내부 바이너리 명령 트리를 만듭니다. 명령 트리는 PL/pgSQL 문 구조를 완전히 변환하지만, 함수에서 사용하는 개별 SQL 표현식과 SQL 명령은 즉시 변환되지 않습니다.

함수에서 각 표현식과 SQL 명령이 처음 실행될 때, PL/pgSQL 인터프리터는 SPI 관리자의 `SPI_prepare` 함수를 사용하여 명령의 구문을 분석하고 해석하여 준비된 문을 만듭니다. 이후 그 표현식이나 명령에 다시 도달하면 준비된 문을 재사용합니다. 따라서 거의 도달하지 않는 조건부 코드 경로가 있는 함수에서는 현재 세션 안에서 결코 실행되지 않는 명령을 분석하는 오버헤드가 발생하지 않습니다. 단점은 함수의 해당 부분에 실행이 도달할 때까지 특정 표현식이나 명령의 오류를 감지할 수 없다는 것입니다. (사소한 구문 오류는 초기 구문 분석 단계에서 감지되지만, 그보다 깊은 오류는 실행할 때까지 감지되지 않습니다.)

나아가 PL/pgSQL(더 정확히는 SPI 관리자)은 특정 준비된 문과 연관된 실행 플랜을 캐시하려고 시도할 수 있습니다. 캐시된 플랜을 사용하지 않으면 문에 도달할 때마다 새로운 실행 플랜이 생성되며, 현재 매개변수 값(즉, PL/pgSQL 변수 값)을 사용하여 선택된 플랜을 최적화할 수 있습니다. 문에 매개변수가 없거나 여러 번 실행되면, SPI 관리자는 특정 매개변수 값에 의존하지 않는 *일반* 플랜을 만들고 재사용을 위해 캐시하는 것을 고려합니다. 보통 이는 실행 플랜이 참조하는 PL/pgSQL 변수의 값에 그다지 민감하지 않은 경우에만 일어납니다. 민감한 경우에는 매번 플랜을 생성하는 것이 전체적으로 이득입니다. 준비된 문의 동작에 관한 자세한 정보는 [PREPARE](sql-prepare.md)를 참고하세요.

PL/pgSQL은 이런 방식으로 준비된 문과 때로는 실행 플랜을 저장하므로, PL/pgSQL 함수에 직접 나타나는 SQL 명령은 실행할 때마다 같은 테이블과 열을 참조해야 합니다. 즉, SQL 명령에서 매개변수를 테이블이나 열의 이름으로 사용할 수 없습니다. 이 제한을 피하려면 PL/pgSQL `EXECUTE` 문을 사용하여 동적 명령을 구성할 수 있습니다. 대신 실행할 때마다 새로 구문 해석을 수행하고 새로운 실행 플랜을 만드는 대가를 치릅니다.

레코드 변수의 변경 가능한 성질은 이와 관련하여 또 다른 문제를 일으킵니다. 레코드 변수의 필드를 표현식이나 문에서 사용하는 경우, 각 표현식은 처음 도달했을 때의 데이터 타입을 사용하여 분석되므로 필드의 데이터 타입이 함수 호출마다 달라져서는 안 됩니다. 필요하면 `EXECUTE`를 사용하여 이 문제를 피할 수 있습니다.

같은 함수를 둘 이상의 테이블에 대한 트리거로 사용하면, PL/pgSQL은 그러한 각 테이블에 대해 독립적으로 문을 준비하고 캐시합니다. 즉, 함수마다가 아니라 트리거 함수와 테이블의 조합마다 캐시가 있습니다. 이는 데이터 타입이 달라지는 문제 가운데 일부를 완화합니다. 예를 들어 트리거 함수는 `key`라는 이름의 열이 우연히 테이블마다 다른 타입을 갖더라도 성공적으로 동작할 수 있습니다.

마찬가지로 다형성 인수 타입이 있는 함수는 호출된 실제 인수 타입의 조합마다 별도의 문 캐시를 가지므로, 데이터 타입의 차이가 예상치 못한 실패를 일으키지 않습니다.

문 캐싱은 시간에 민감한 값의 해석에 놀라운 영향을 줄 때가 있습니다. 예를 들어 다음 두 함수가 하는 일에는 차이가 있습니다.

```sql
CREATE FUNCTION logfunc1(logtxt text) RETURNS void AS $$
    BEGIN
        INSERT INTO logtable VALUES (logtxt, 'now');
    END;
$$ LANGUAGE plpgsql;
```

그리고 다음과 같습니다.

```sql
CREATE FUNCTION logfunc2(logtxt text) RETURNS void AS $$
    DECLARE
        curtime timestamp;
    BEGIN
        curtime := 'now';
        INSERT INTO logtable VALUES (logtxt, curtime);
    END;
$$ LANGUAGE plpgsql;
```

`logfunc1`의 경우, `logtable`의 대상 열이 `timestamp` 타입이므로 PostgreSQL 메인 파서는 `INSERT`를 분석할 때 문자열 `'now'`를 `timestamp`로 해석해야 한다는 것을 압니다. 따라서 `'now'`는 `INSERT`를 분석할 때 `timestamp` 상수로 변환되고, 세션이 지속되는 동안 `logfunc1`의 모든 호출에서 사용됩니다. 말할 필요도 없이 이는 프로그래머가 원한 것이 아닙니다. 더 좋은 방법은 `now()`나 `current_timestamp` 함수를 사용하는 것입니다.

`logfunc2`의 경우, PostgreSQL 메인 파서는 `'now'`가 어떤 타입이 되어야 하는지 알지 못하므로 문자열 `now`가 들어 있는 `text` 타입의 데이터 값을 반환합니다. 이어지는 지역 변수 `curtime`에 대한 할당 중에, PL/pgSQL 인터프리터는 변환을 위해 `textout`과 `timestamp_in` 함수를 호출하여 이 문자열을 `timestamp` 타입으로 캐스트합니다. 따라서 계산된 타임스탬프는 프로그래머가 예상하는 대로 실행할 때마다 갱신됩니다. 이 방법이 예상대로 동작하기는 하지만 그다지 효율적이지는 않으므로, 여전히 `now()` 함수를 사용하는 것이 더 좋습니다.
