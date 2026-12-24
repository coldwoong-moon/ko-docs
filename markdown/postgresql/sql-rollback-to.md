<!-- 원문: https://www.postgresql.org/docs/19/sql-rollback-to.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ROLLBACK TO SAVEPOINT {#SQL-ROLLBACK-TO}

ROLLBACK TO SAVEPOINT: 세이브포인트로 롤백합니다

## 개요

```text
ROLLBACK [ WORK | TRANSACTION ] TO [ SAVEPOINT ] savepoint_name
```

## 설명

세이브포인트를 설정한 후 실행한 모든 명령을 롤백한 다음, 같은 트랜잭션 수준에서 새 서브트랜잭션을 시작합니다. 세이브포인트는 유효한 상태로 남으며, 필요하면 나중에 다시 그 세이브포인트로 롤백할 수 있습니다.

`ROLLBACK TO SAVEPOINT`는 이름을 지정한 세이브포인트 이후에 설정된 모든 세이브포인트를 암시적으로 파괴합니다.

## 매개변수

`savepoint_name`
:   롤백할 세이브포인트입니다.

## 참고

세이브포인트를 설정한 후 실행한 명령의 효과를 버리지 않고 세이브포인트를 파괴하려면 [`RELEASE SAVEPOINT`](sql-release-savepoint.md)를 사용하세요.

설정하지 않은 세이브포인트 이름을 지정하면 오류입니다.

커서는 세이브포인트와 관련하여 다소 비트랜잭션적으로 동작합니다. 세이브포인트 안에서 연 모든 커서는 세이브포인트가 롤백될 때 닫힙니다. 이전에 연 커서가 나중에 롤백되는 세이브포인트 안에서 `FETCH`나 `MOVE` 명령의 영향을 받으면, 커서는 `FETCH`가 가리키게 한 위치에 그대로 남습니다(즉, `FETCH`로 인한 커서 이동은 롤백되지 않습니다). 커서를 닫는 것도 롤백으로 취소되지 않습니다. 하지만 커서의 질의로 인한 다른 부작용(예: 질의가 호출한 휘발성 함수의 부작용)은 나중에 롤백되는 세이브포인트 중에 발생하면 *롤백됩니다*. 실행 중에 트랜잭션을 중단시킨 커서는 실행할 수 없는 상태가 되므로, `ROLLBACK TO SAVEPOINT`를 사용하여 트랜잭션을 복원할 수는 있어도 그 커서는 더 이상 사용할 수 없습니다.

## 예제

`my_savepoint`를 설정한 후 실행한 명령의 효과를 취소하려면 다음과 같이 합니다.

```sql
ROLLBACK TO SAVEPOINT my_savepoint;
```

커서 위치는 세이브포인트 롤백의 영향을 받지 않습니다.

```text
BEGIN;

DECLARE foo CURSOR FOR SELECT 1 UNION SELECT 2;

SAVEPOINT foo;

FETCH 1 FROM foo;
 ?column?
----------
        1

ROLLBACK TO SAVEPOINT foo;

FETCH 1 FROM foo;
 ?column?
----------
        2

COMMIT;
```

## 호환성

SQL 표준은 키워드 `SAVEPOINT`가 필수라고 규정하지만, PostgreSQL과 Oracle은 생략할 수 있게 합니다. SQL은 `ROLLBACK` 뒤의 의미 없는 단어로 `TRANSACTION`이 아니라 `WORK`만 허용합니다. 또한 SQL에는 선택적인 절 `AND [ NO ] CHAIN`이 있지만, PostgreSQL은 현재 이를 지원하지 않습니다. 그 밖에는 이 명령이 SQL 표준을 따릅니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [RELEASE SAVEPOINT](sql-release-savepoint.md)
-   [ROLLBACK](sql-rollback.md)
-   [SAVEPOINT](sql-savepoint.md)
