<!-- 원문: https://www.postgresql.org/docs/19/sql-call.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CALL {#SQL-CALL}

CALL: 프로시저를 호출합니다

## 개요

```text
CALL name ( [ argument ] [, ...] )
```

## 설명

`CALL`은 프로시저를 실행합니다.

프로시저에 출력 매개변수가 있으면 그 매개변수들의 값이 들어 있는 결과 행이 반환됩니다.

## 매개변수

`name`
:   프로시저의 이름(선택적으로 스키마로 한정)입니다.

`argument`
:   프로시저 호출의 인수 표현식입니다.

    인수에는 `name => value` 구문을 사용하여 매개변수 이름을 포함할 수 있습니다. 이는 일반 함수 호출에서와 똑같이 동작합니다. 자세한 내용은 [4.3절](sql-syntax-calling-funcs.md)을 참고하세요.

    `OUT` 매개변수를 포함하여 기본값이 없는 모든 프로시저 매개변수에 인수를 제공해야 합니다. 하지만 `OUT` 매개변수에 해당하는 인수는 평가되지 않으므로 관례적으로 그냥 `NULL`을 씁니다. (`OUT` 매개변수에 다른 것을 쓰면 향후 PostgreSQL 버전과의 호환성 문제가 생길 수 있습니다.)

## 참고

프로시저를 호출하려면 사용자에게 프로시저에 대한 `EXECUTE` 권한이 있어야 합니다.

(프로시저가 아니라) 함수를 호출하려면 대신 `SELECT`를 사용하세요.

`CALL`을 트랜잭션 블록 안에서 실행하면 호출된 프로시저는 트랜잭션 제어 문을 실행할 수 없습니다. 트랜잭션 제어 문은 `CALL`을 자체 트랜잭션에서 실행하는 경우에만 허용됩니다.

PL/pgSQL은 `CALL` 명령의 출력 매개변수를 다르게 처리합니다. [41.6.3절](plpgsql-control-structures.md#PLPGSQL-STATEMENTS-CALLING-PROCEDURE)을 참고하세요.

## 예제

```sql
CALL do_db_maintenance();
```

## 호환성

`CALL`은 출력 매개변수의 처리를 제외하고 SQL 표준을 따릅니다. 표준에 따르면 사용자는 출력 매개변수의 값을 받을 변수를 써야 합니다.

## 함께 보기

-   [CREATE PROCEDURE](sql-createprocedure.md)
