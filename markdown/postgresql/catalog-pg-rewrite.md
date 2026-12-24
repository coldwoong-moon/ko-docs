<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-rewrite.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.45. `pg_rewrite` {#CATALOG-PG-REWRITE}

`pg_rewrite` 카탈로그는 테이블과 뷰의 재작성 규칙을 저장합니다.

**표 52.45. `pg_rewrite` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `rulename name`<br>규칙 이름입니다 |
| `ev_class oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 규칙이 적용되는 테이블입니다 |
| `ev_type char`<br>규칙이 적용되는 이벤트 유형입니다. 1 = [SELECT](sql-select.md), 2 = [UPDATE](sql-update.md), 3 = [INSERT](sql-insert.md), 4 = [DELETE](sql-delete.md)입니다 |
| `ev_enabled char`<br>규칙이 어떤 [session_replication_role](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE) 모드에서 발동되는지 제어합니다. `O` = 규칙이 "origin"과 "local" 모드에서 발동됨, `D` = 규칙이 비활성화됨, `R` = 규칙이 "replica" 모드에서 발동됨, `A` = 규칙이 항상 발동됨입니다. |
| `is_instead bool`<br>규칙이 `INSTEAD` 규칙이면 true입니다 |
| `ev_qual pg_node_tree`<br>규칙의 한정 조건에 대한 표현식 트리(`nodeToString()` 표현 형태)입니다 |
| `ev_action pg_node_tree`<br>규칙의 동작에 대한 쿼리 트리(`nodeToString()` 표현 형태)입니다 |

!!! note "Note"

    테이블에 이 카탈로그의 규칙이 하나라도 있으면 `pg_class.relhasrules`가 true여야 합니다.
