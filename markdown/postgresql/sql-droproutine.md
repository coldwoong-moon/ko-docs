<!-- 원문: https://www.postgresql.org/docs/19/sql-droproutine.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP ROUTINE {#SQL-DROPROUTINE}

DROP ROUTINE: 루틴을 제거합니다

## 개요

```text
DROP ROUTINE [ IF EXISTS ] name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] [, ...]
    [ CASCADE | RESTRICT ]
```

## 설명

`DROP ROUTINE`은 하나 이상의 기존 루틴의 정의를 제거합니다. "루틴"이라는 용어에는 집계 함수, 일반 함수, 프로시저가 포함됩니다. 매개변수에 관한 설명, 더 많은 예제, 추가 세부 정보는 [DROP AGGREGATE](sql-dropaggregate.md), [DROP FUNCTION](sql-dropfunction.md), [DROP PROCEDURE](sql-dropprocedure.md)를 참고하세요.

## 참고 {#SQL-DROPROUTINE-NOTES}

`DROP ROUTINE`이 사용하는 조회 규칙은 기본적으로 `DROP PROCEDURE`와 같습니다. 특히 `DROP ROUTINE`은 `argmode` 표시가 없는 인수 목록을 `OUT` 인수가 목록에 포함된다는 SQL 표준의 정의를 사용한 것일 수 있다고 간주하는 그 명령의 동작을 공유합니다. (`DROP AGGREGATE`와 `DROP FUNCTION`은 그렇게 하지 않습니다.)

서로 다른 종류의 루틴이 같은 이름을 공유하는 일부 경우에는, 더 구체적인 명령(`DROP FUNCTION` 등)이 동작하는 상황에서 `DROP ROUTINE`이 모호성 오류로 실패할 수 있습니다. 인수 타입 목록을 더 주의 깊게 지정하는 것으로도 이러한 문제를 해결할 수 있습니다.

이 조회 규칙은 `ALTER ROUTINE`과 `COMMENT ON ROUTINE`처럼 기존 루틴에 작용하는 다른 명령에서도 사용됩니다.

## 예제 {#SQL-DROPROUTINE-EXAMPLES}

타입 `integer`에 대한 루틴 `foo`를 삭제하려면 다음과 같이 합니다.

```sql
DROP ROUTINE foo(integer);
```

이 명령은 `foo`가 집계, 함수, 프로시저 가운데 무엇이든 관계없이 동작합니다.

## 호환성 {#SQL-DROPROUTINE-COMPATIBILITY}

이 명령은 다음과 같은 PostgreSQL 확장과 함께 SQL 표준을 따릅니다.

-   표준은 명령당 루틴 하나만 삭제할 수 있게 합니다.

-   `IF EXISTS` 옵션은 확장입니다.

-   인수 모드와 이름을 지정하는 기능은 확장이며, 모드를 지정하면 조회 규칙이 달라집니다.

-   사용자가 정의할 수 있는 집계 함수는 확장입니다.

## 함께 보기

-   [DROP AGGREGATE](sql-dropaggregate.md)
-   [DROP FUNCTION](sql-dropfunction.md)
-   [DROP PROCEDURE](sql-dropprocedure.md)
-   [ALTER ROUTINE](sql-alterroutine.md)

`CREATE ROUTINE` 명령은 없다는 점에 유의하세요.
