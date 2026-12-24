<!-- 원문: https://www.postgresql.org/docs/19/sql-commit-prepared.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# COMMIT PREPARED {#SQL-COMMIT-PREPARED}

COMMIT PREPARED: 이전에 2단계 커밋을 위해 준비된 트랜잭션을 커밋합니다

## 개요

```text
COMMIT PREPARED transaction_id
```

## 설명

`COMMIT PREPARED`는 준비된 상태에 있는 트랜잭션을 커밋합니다.

## 매개변수

`transaction_id`
:   커밋할 트랜잭션의 트랜잭션 식별자입니다.

## 참고

준비된 트랜잭션을 커밋하려면 원래 트랜잭션을 실행한 것과 같은 사용자이거나 슈퍼유저여야 합니다. 하지만 트랜잭션을 실행한 것과 같은 세션에 있을 필요는 없습니다.

이 명령은 트랜잭션 블록 안에서 실행할 수 없습니다. 준비된 트랜잭션은 즉시 커밋됩니다.

현재 사용할 수 있는 모든 준비된 트랜잭션은 [`pg_prepared_xacts`](https://www.postgresql.org/docs/19/view-pg-prepared-xacts.html) 시스템 뷰에 나열됩니다.

## 예제 {#SQL-COMMIT-PREPARED-EXAMPLES}

트랜잭션 식별자 `foobar`로 식별되는 트랜잭션을 커밋합니다.

```sql
COMMIT PREPARED 'foobar';
```

## 호환성

`COMMIT PREPARED`는 PostgreSQL 확장입니다. 이것은 외부 트랜잭션 관리 시스템에서 사용하기 위한 것이며, 그 시스템 가운데 일부는 표준(예: X/Open XA)의 적용을 받지만 그 시스템의 SQL 쪽은 표준화되어 있지 않습니다.

## 함께 보기

-   [PREPARE TRANSACTION](sql-prepare-transaction.md)
-   [ROLLBACK PREPARED](sql-rollback-prepared.md)
