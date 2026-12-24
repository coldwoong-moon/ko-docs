<!-- 원문: https://www.postgresql.org/docs/19/view-pg-prepared-xacts.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.18. `pg_prepared_xacts` {#VIEW-PG-PREPARED-XACTS}

`pg_prepared_xacts` 뷰는 현재 2단계 커밋을 위해 준비된 트랜잭션에 관한 정보를 표시합니다(자세한 내용은 [PREPARE TRANSACTION](sql-prepare-transaction.md) 참고).

`pg_prepared_xacts`에는 준비된 트랜잭션마다 행이 하나씩 들어 있습니다. 트랜잭션이 커밋되거나 롤백되면 항목이 제거됩니다.

**표 53.18. `pg_prepared_xacts` 열**

| 열 타입<br>설명 |
| --- |
| `transaction xid`<br>준비된 트랜잭션의 숫자 트랜잭션 식별자입니다 |
| `gid text`<br>트랜잭션에 할당된 전역 트랜잭션 식별자입니다 |
| `prepared timestamptz`<br>트랜잭션이 커밋을 위해 준비된 시각입니다 |
| `owner name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>트랜잭션을 실행한 사용자의 이름입니다 |
| `database name` ([`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`datname` 참조)<br>트랜잭션이 실행된 데이터베이스의 이름입니다 |

`pg_prepared_xacts` 뷰에 접근하면 내부 트랜잭션 관리자 데이터 구조가 순간적으로 잠기고, 뷰가 표시할 사본이 만들어집니다. 이렇게 하면 일반 작업을 필요 이상으로 오래 막지 않으면서 뷰가 일관된 결과 집합을 내놓을 수 있습니다. 그렇지만 이 뷰에 자주 접근하면 데이터베이스 성능에 어느 정도 영향이 있을 수 있습니다.
