<!-- 원문: https://www.postgresql.org/docs/19/sql-dropprocedure.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP PROCEDURE {#SQL-DROPPROCEDURE}

DROP PROCEDURE: 프로시저를 제거합니다

## 개요

```text
DROP PROCEDURE [ IF EXISTS ] name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] [, ...]
    [ CASCADE | RESTRICT ]
```

## 설명

`DROP PROCEDURE`는 하나 이상의 기존 프로시저의 정의를 제거합니다. 이 명령을 실행하려면 사용자가 프로시저의 소유자여야 합니다. 이름은 같고 인수 목록이 다른 여러 프로시저가 존재할 수 있으므로 보통 프로시저의 인수 타입을 지정해야 합니다.

## 매개변수

`IF EXISTS`
:   프로시저가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 프로시저의 이름(선택적으로 스키마로 한정)입니다.

`argmode`
:   인수의 모드로, `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다(하지만 아래를 참고하세요).

`argname`
:   인수의 이름입니다. 프로시저를 식별하는 데는 인수 데이터 타입만 사용되므로, `DROP PROCEDURE`는 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   프로시저에 인수가 있는 경우 그 데이터 타입(선택적으로 스키마로 한정)입니다. 자세한 내용은 아래를 참고하세요.

`CASCADE`
:   프로시저에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 프로시저의 삭제를 거부합니다. 이것이 기본값입니다.

## 참고 {#SQL-DROPPROCEDURE-NOTES}

주어진 이름의 프로시저가 하나뿐이면 인수 목록을 생략할 수 있습니다. 이 경우 괄호도 생략하세요.

PostgreSQL에서는 이름이 같은 두 루틴이 같은 입력 인수 목록을 공유할 수 없으므로 입력 인수(`INOUT` 포함)를 나열하는 것으로 충분합니다. 게다가 `DROP` 명령은 `OUT` 인수의 타입을 올바르게 썼는지 실제로 검사하지 않으므로, 명시적으로 `OUT`으로 표시한 인수는 의미 없는 표기일 뿐입니다. 하지만 해당하는 `CREATE` 명령과의 일관성을 위해 쓰는 것이 좋습니다.

SQL 표준과의 호환성을 위해 `argmode` 표시 없이 모든 인수 데이터 타입(`OUT` 인수의 데이터 타입 포함)을 쓰는 것도 허용됩니다. 이렇게 하면 프로시저의 `OUT` 인수 타입을 명령과 대조하여 *검증합니다*. 이 규정은 모호함을 만듭니다. 인수 목록에 `argmode` 표시가 없으면 어떤 규칙을 의도한 것인지 불분명하기 때문입니다. `DROP` 명령은 두 가지 방법으로 모두 조회를 시도하며, 서로 다른 두 프로시저를 찾으면 오류를 발생시킵니다. 그러한 모호함의 위험을 피하려면 `IN` 표시를 기본값에 맡기지 말고 명시적으로 써서 전통적인 PostgreSQL 해석을 사용하도록 강제하는 것이 좋습니다.

방금 설명한 조회 규칙은 `ALTER PROCEDURE`와 `COMMENT ON PROCEDURE`처럼 기존 프로시저에 작용하는 다른 명령에서도 사용됩니다.

## 예제 {#SQL-DROPPROCEDURE-EXAMPLES}

프로시저 `do_db_maintenance`가 하나뿐이면 다음 명령으로 충분히 삭제할 수 있습니다.

```sql
DROP PROCEDURE do_db_maintenance;
```

다음과 같은 프로시저 정의가 있다고 합시다.

```sql
CREATE PROCEDURE do_db_maintenance(IN target_schema text, OUT results text) ...
```

다음 명령 가운데 어느 것으로든 이를 삭제할 수 있습니다.

```sql
DROP PROCEDURE do_db_maintenance(IN target_schema text, OUT results text);
DROP PROCEDURE do_db_maintenance(IN text, OUT text);
DROP PROCEDURE do_db_maintenance(IN text);
DROP PROCEDURE do_db_maintenance(text);
DROP PROCEDURE do_db_maintenance(text, text);  -- potentially ambiguous
```

하지만 예를 들어 다음과 같은 프로시저도 있으면 마지막 예제는 모호해집니다.

```sql
CREATE PROCEDURE do_db_maintenance(IN target_schema text, IN options text) ...
```

## 호환성 {#SQL-DROPPROCEDURE-COMPATIBILITY}

이 명령은 다음과 같은 PostgreSQL 확장과 함께 SQL 표준을 따릅니다.

-   표준은 명령당 프로시저 하나만 삭제할 수 있게 합니다.

-   `IF EXISTS` 옵션은 확장입니다.

-   인수 모드와 이름을 지정하는 기능은 확장이며, 모드를 지정하면 조회 규칙이 달라집니다.

## 함께 보기

-   [CREATE PROCEDURE](sql-createprocedure.md)
-   [ALTER PROCEDURE](sql-alterprocedure.md)
-   [DROP FUNCTION](sql-dropfunction.md)
-   [DROP ROUTINE](sql-droproutine.md)
