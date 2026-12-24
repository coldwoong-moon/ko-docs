<!-- 원문: https://www.postgresql.org/docs/19/view-pg-rules.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.24. `pg_rules` {#VIEW-PG-RULES}

`pg_rules` 뷰는 쿼리 재작성 규칙에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.24. `pg_rules` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>규칙이 속한 테이블의 이름입니다 |
| `rulename name` ([`pg_rewrite`](https://www.postgresql.org/docs/19/catalog-pg-rewrite.html).`rulename` 참조)<br>규칙의 이름입니다 |
| `definition text`<br>규칙 정의입니다(재구성한 생성 명령) |

`pg_rules` 뷰는 뷰와 구체화된 뷰의 `ON SELECT` 규칙을 제외합니다. 이들은 [`pg_views`](view-pg-views.md)와 [`pg_matviews`](view-pg-matviews.md)에서 볼 수 있습니다.
