<!-- 원문: https://www.postgresql.org/docs/19/sql-prepare-transaction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# PREPARE TRANSACTION {#SQL-PREPARE-TRANSACTION}

PREPARE TRANSACTION: 현재 트랜잭션을 2단계 커밋을 위해 준비합니다

## 개요

```text
PREPARE TRANSACTION transaction_id
```

## 설명

`PREPARE TRANSACTION`은 현재 트랜잭션을 2단계 커밋을 위해 준비합니다. 이 명령 후에 트랜잭션은 더 이상 현재 세션과 연관되지 않습니다. 대신 그 상태가 디스크에 완전히 저장되며, 커밋을 요청하기 전에 데이터베이스가 충돌하더라도 성공적으로 커밋될 가능성이 매우 높습니다.

준비된 트랜잭션은 나중에 [`COMMIT PREPARED`](sql-commit-prepared.md)나 [`ROLLBACK PREPARED`](sql-rollback-prepared.md)로 각각 커밋하거나 롤백할 수 있습니다. 이 명령들은 원래 트랜잭션을 실행한 세션뿐만 아니라 어떤 세션에서든 실행할 수 있습니다.

명령을 실행하는 세션의 관점에서 `PREPARE TRANSACTION`은 `ROLLBACK` 명령과 다르지 않습니다. 실행한 후에는 활성 상태의 현재 트랜잭션이 없으며, 준비된 트랜잭션의 효과가 더 이상 보이지 않습니다. (트랜잭션이 커밋되면 효과가 다시 보이게 됩니다.)

어떤 이유로든 `PREPARE TRANSACTION` 명령이 실패하면 `ROLLBACK`이 됩니다. 즉 현재 트랜잭션이 취소됩니다.

## 매개변수

`transaction_id`
:   나중에 `COMMIT PREPARED`나 `ROLLBACK PREPARED`에서 이 트랜잭션을 식별하는 임의의 식별자입니다. 식별자는 문자열 리터럴로 써야 하며 길이가 200바이트보다 작아야 합니다. 현재 준비된 다른 트랜잭션에 사용된 식별자와 같으면 안 됩니다.

## 참고

`PREPARE TRANSACTION`은 애플리케이션이나 대화형 세션에서 사용하기 위한 것이 아닙니다. 그 목적은 외부 트랜잭션 관리자가 여러 데이터베이스나 그 밖의 트랜잭션 자원에 걸쳐 원자적인 전역 트랜잭션을 수행할 수 있게 하는 것입니다. 트랜잭션 관리자를 작성하고 있는 것이 아니라면 아마도 `PREPARE TRANSACTION`을 사용해서는 안 됩니다.

이 명령은 트랜잭션 블록 안에서 사용해야 합니다. 트랜잭션 블록을 시작하려면 [`BEGIN`](sql-begin.md)을 사용하세요.

현재 임시 테이블이나 세션의 임시 네임스페이스와 관련된 작업을 실행했거나, `WITH HOLD` 커서를 만들었거나, `LISTEN`, `UNLISTEN`, `NOTIFY`를 실행한 트랜잭션에는 `PREPARE`가 허용되지 않습니다. 이 기능들은 현재 세션에 너무 밀접하게 묶여 있어 준비할 트랜잭션에서 유용하지 않습니다.

트랜잭션이 (`LOCAL` 옵션 없이) `SET`으로 런타임 매개변수를 수정했으면 그 효과는 `PREPARE TRANSACTION` 후에도 지속되며, 이후의 `COMMIT PREPARED`나 `ROLLBACK PREPARED`의 영향을 받지 않습니다. 따라서 이 한 가지 측면에서 `PREPARE TRANSACTION`은 `ROLLBACK`보다 `COMMIT`에 가깝게 동작합니다.

현재 사용할 수 있는 모든 준비된 트랜잭션은 [`pg_prepared_xacts`](https://www.postgresql.org/docs/19/view-pg-prepared-xacts.html) 시스템 뷰에 나열됩니다.

!!! caution "Caution"

    트랜잭션을 오랫동안 준비된 상태로 두는 것은 현명하지 않습니다. 이는 `VACUUM`이 저장 공간을 회수하는 것을 방해하며, 극단적인 경우 트랜잭션 ID 순환을 막기 위해 데이터베이스가 종료되게 할 수 있습니다([24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND) 참고). 또한 트랜잭션이 보유하고 있던 잠금을 계속 보유한다는 점도 기억하세요. 이 기능의 의도된 사용법은, 외부 트랜잭션 관리자가 다른 데이터베이스도 커밋할 준비가 되었음을 확인하자마자 준비된 트랜잭션을 보통 커밋하거나 롤백하는 것입니다.

    준비된 트랜잭션을 추적하고 신속하게 마무리되도록 하는 외부 트랜잭션 관리자를 설정하지 않았다면, [max_prepared_transactions](runtime-config-resource.md#GUC-MAX-PREPARED-TRANSACTIONS)를 0으로 설정하여 준비된 트랜잭션 기능을 비활성화해 두는 것이 가장 좋습니다. 그러면 준비된 트랜잭션이 실수로 만들어진 다음 잊혀져 결국 문제를 일으키는 것을 막을 수 있습니다.

## 예제 {#SQL-PREPARE-TRANSACTION-EXAMPLES}

`foobar`를 트랜잭션 식별자로 사용하여 현재 트랜잭션을 2단계 커밋을 위해 준비합니다.

```sql
PREPARE TRANSACTION 'foobar';
```

## 호환성

`PREPARE TRANSACTION`은 PostgreSQL 확장입니다. 이것은 외부 트랜잭션 관리 시스템에서 사용하기 위한 것이며, 그 시스템 가운데 일부는 표준(예: X/Open XA)의 적용을 받지만 그 시스템의 SQL 쪽은 표준화되어 있지 않습니다.

## 함께 보기

-   [COMMIT PREPARED](sql-commit-prepared.md)
-   [ROLLBACK PREPARED](sql-rollback-prepared.md)
