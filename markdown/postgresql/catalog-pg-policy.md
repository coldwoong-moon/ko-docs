<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-policy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.38. `pg_policy` {#CATALOG-PG-POLICY}

`pg_policy` 카탈로그는 테이블의 행 수준 보안 정책을 저장합니다. 정책에는 정책이 적용되는 명령의 종류(모든 명령일 수도 있음), 정책이 적용되는 역할, 테이블을 포함하는 쿼리에 보안 장벽 한정 조건으로 추가할 표현식, 테이블에 새 레코드를 추가하려는 쿼리에 `WITH CHECK` 옵션으로 추가할 표현식이 포함됩니다.

**표 52.38. `pg_policy` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `polname name`<br>정책의 이름입니다 |
| `polrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>정책이 적용되는 테이블입니다 |
| `polcmd char`<br>정책이 적용되는 명령 유형입니다. [SELECT](sql-select.md)는 `r`, [INSERT](sql-insert.md)는 `a`, [UPDATE](sql-update.md)는 `w`, [DELETE](sql-delete.md)는 `d`이고, 모두이면 `*`입니다 |
| `polpermissive bool`<br>정책이 허용적인지 제한적인지 여부입니다 |
| `polroles oid[]` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>정책이 적용되는 역할입니다. 0은 `PUBLIC`을 의미합니다(보통 배열에 단독으로 나타납니다) |
| `polqual pg_node_tree`<br>테이블을 사용하는 쿼리의 보안 장벽 한정 조건에 추가할 표현식 트리입니다 |
| `polwithcheck pg_node_tree`<br>테이블에 행을 추가하려는 쿼리의 WITH CHECK 한정 조건에 추가할 표현식 트리입니다 |

!!! note "Note"

    `pg_policy`에 저장된 정책은 해당 테이블에 [`pg_class`](catalog-pg-class.md).`relrowsecurity`가 설정된 경우에만 적용됩니다.
