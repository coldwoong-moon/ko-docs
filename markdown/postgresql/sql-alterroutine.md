<!-- 원문: https://www.postgresql.org/docs/19/sql-alterroutine.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER ROUTINE {#SQL-ALTERROUTINE}

ALTER ROUTINE: 루틴의 정의를 변경합니다

## 개요

```text
ALTER ROUTINE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    action [ ... ] [ RESTRICT ]
ALTER ROUTINE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    RENAME TO new_name
ALTER ROUTINE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER ROUTINE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    SET SCHEMA new_schema
ALTER ROUTINE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    [ NO ] DEPENDS ON EXTENSION extension_name

where action is one of:

    IMMUTABLE | STABLE | VOLATILE
    [ NOT ] LEAKPROOF
    [ EXTERNAL ] SECURITY INVOKER | [ EXTERNAL ] SECURITY DEFINER
    PARALLEL { UNSAFE | RESTRICTED | SAFE }
    COST execution_cost
    ROWS result_rows
    SET configuration_parameter { TO | = } { value | DEFAULT }
    SET configuration_parameter FROM CURRENT
    RESET configuration_parameter
    RESET ALL
```

## 설명

`ALTER ROUTINE`은 집계 함수, 일반 함수 또는 프로시저일 수 있는 루틴의 정의를 변경합니다. 매개변수에 관한 설명과 더 많은 예제, 자세한 내용은 [ALTER AGGREGATE](sql-alteraggregate.md), [ALTER FUNCTION](sql-alterfunction.md), [ALTER PROCEDURE](sql-alterprocedure.md)를 참고하세요.

## 예제

타입 `integer`에 대한 루틴 `foo`의 이름을 `foobar`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER ROUTINE foo(integer) RENAME TO foobar;
```

이 명령은 `foo`가 집계, 함수, 프로시저 가운데 무엇이든 관계없이 동작합니다.

## 호환성

이 문은 SQL 표준의 `ALTER ROUTINE` 문과 부분적으로 호환됩니다. 자세한 내용은 [ALTER FUNCTION](sql-alterfunction.md)과 [ALTER PROCEDURE](sql-alterprocedure.md)를 참고하세요. 루틴 이름이 집계 함수를 가리킬 수 있게 하는 것은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER AGGREGATE](sql-alteraggregate.md)
-   [ALTER FUNCTION](sql-alterfunction.md)
-   [ALTER PROCEDURE](sql-alterprocedure.md)
-   [DROP ROUTINE](sql-droproutine.md)

`CREATE ROUTINE` 명령은 없다는 점에 유의하세요.
