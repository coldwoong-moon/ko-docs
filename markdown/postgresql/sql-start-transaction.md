<!-- 원문: https://www.postgresql.org/docs/19/sql-start-transaction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# START TRANSACTION {#SQL-START-TRANSACTION}

START TRANSACTION: 트랜잭션 블록을 시작합니다

## 개요

```text
START TRANSACTION [ transaction_mode [, ...] ]

where transaction_mode is one of:

    ISOLATION LEVEL { SERIALIZABLE | REPEATABLE READ | READ COMMITTED | READ UNCOMMITTED }
    READ WRITE | READ ONLY
    [ NOT ] DEFERRABLE
```

## 설명

이 명령은 새 트랜잭션 블록을 시작합니다. 격리 수준, 읽기/쓰기 모드, 지연 가능 모드를 지정하면, 새 트랜잭션은 [`SET TRANSACTION`](sql-set-transaction.md)을 실행한 것처럼 그러한 특성을 갖습니다. 이는 [`BEGIN`](sql-begin.md) 명령과 같습니다.

## 매개변수

이 문의 매개변수의 의미에 관한 정보는 [SET TRANSACTION](sql-set-transaction.md)을 참고하세요.

## 호환성

표준에서는 트랜잭션 블록을 시작하기 위해 `START TRANSACTION`을 실행할 필요가 없습니다. 모든 SQL 명령이 암시적으로 블록을 시작합니다. PostgreSQL의 동작은 `START TRANSACTION`(또는 `BEGIN`) 뒤에 오지 않는 각 명령 다음에 암시적으로 `COMMIT`을 실행하는 것으로 볼 수 있으며, 따라서 흔히 "자동 커밋"이라고 합니다. 다른 관계형 데이터베이스 시스템도 편의를 위해 자동 커밋 기능을 제공할 수 있습니다.

`DEFERRABLE transaction_mode`는 PostgreSQL 언어 확장입니다.

SQL 표준은 연속된 `transaction_modes` 사이에 쉼표가 있어야 한다고 요구하지만, 역사적인 이유로 PostgreSQL은 쉼표를 생략할 수 있게 합니다.

[SET TRANSACTION](sql-set-transaction.md)의 호환성 섹션도 참고하세요.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [ROLLBACK](sql-rollback.md)
-   [SAVEPOINT](sql-savepoint.md)
-   [SET TRANSACTION](sql-set-transaction.md)
