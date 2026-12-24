<!-- 원문: https://www.postgresql.org/docs/19/sql-savepoint.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SAVEPOINT {#SQL-SAVEPOINT}

SAVEPOINT: 현재 트랜잭션 안에 새 세이브포인트를 정의합니다

## 개요

```text
SAVEPOINT savepoint_name
```

## 설명

`SAVEPOINT`는 현재 트랜잭션 안에 새 세이브포인트를 설정합니다.

세이브포인트는 트랜잭션 안의 특수한 표시로, 세이브포인트를 설정한 후 실행한 모든 명령을 롤백하여 트랜잭션 상태를 세이브포인트 시점의 상태로 복원할 수 있게 합니다.

## 매개변수

`savepoint_name`
:   새 세이브포인트에 지정할 이름입니다. 같은 이름의 세이브포인트가 이미 존재하면, 같은 이름의 더 새로운 세이브포인트가 해제될 때까지 기존 세이브포인트에 접근할 수 없습니다.

## 참고

세이브포인트로 롤백하려면 [`ROLLBACK TO`](sql-rollback-to.md)를 사용하세요. 세이브포인트를 설정한 후 실행한 명령의 효과를 유지하면서 세이브포인트를 파괴하려면 [`RELEASE SAVEPOINT`](sql-release-savepoint.md)를 사용하세요.

세이브포인트는 트랜잭션 블록 안에서만 설정할 수 있습니다. 하나의 트랜잭션 안에 여러 세이브포인트를 정의할 수 있습니다.

## 예제

세이브포인트를 설정하고 나중에 설정 이후 실행한 모든 명령의 효과를 취소하려면 다음과 같이 합니다.

```sql
BEGIN;
    INSERT INTO table1 VALUES (1);
    SAVEPOINT my_savepoint;
    INSERT INTO table1 VALUES (2);
    ROLLBACK TO SAVEPOINT my_savepoint;
    INSERT INTO table1 VALUES (3);
COMMIT;
```

위의 트랜잭션은 값 1과 3을 삽입하지만 2는 삽입하지 않습니다.

세이브포인트를 설정하고 나중에 파괴하려면 다음과 같이 합니다.

```sql
BEGIN;
    INSERT INTO table1 VALUES (3);
    SAVEPOINT my_savepoint;
    INSERT INTO table1 VALUES (4);
    RELEASE SAVEPOINT my_savepoint;
COMMIT;
```

위의 트랜잭션은 3과 4를 모두 삽입합니다.

하나의 세이브포인트 이름을 사용하려면 다음과 같이 합니다.

```sql
BEGIN;
    INSERT INTO table1 VALUES (1);
    SAVEPOINT my_savepoint;
    INSERT INTO table1 VALUES (2);
    SAVEPOINT my_savepoint;
    INSERT INTO table1 VALUES (3);

    -- rollback to the second savepoint
    ROLLBACK TO SAVEPOINT my_savepoint;
    SELECT * FROM table1;               -- shows rows 1 and 2

    -- release the second savepoint
    RELEASE SAVEPOINT my_savepoint;

    -- rollback to the first savepoint
    ROLLBACK TO SAVEPOINT my_savepoint;
    SELECT * FROM table1;               -- shows only row 1
COMMIT;
```

위의 트랜잭션은 행 3이 먼저 롤백되고 그다음 행 2가 롤백되는 것을 보여 줍니다.

## 호환성

SQL에서는 같은 이름의 다른 세이브포인트가 설정되면 세이브포인트가 자동으로 파괴되어야 합니다. PostgreSQL에서는 이전 세이브포인트가 유지되지만, 롤백하거나 해제할 때는 더 최근의 세이브포인트만 사용됩니다. (`RELEASE SAVEPOINT`로 더 새로운 세이브포인트를 해제하면 `ROLLBACK TO SAVEPOINT`와 `RELEASE SAVEPOINT`가 이전 세이브포인트에 다시 접근할 수 있게 됩니다.) 그 밖에는 `SAVEPOINT`가 SQL을 완전히 따릅니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [RELEASE SAVEPOINT](sql-release-savepoint.md)
-   [ROLLBACK](sql-rollback.md)
-   [ROLLBACK TO SAVEPOINT](sql-rollback-to.md)
