<!-- 원문: https://www.postgresql.org/docs/19/view-pg-matviews.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.15. `pg_matviews` {#VIEW-PG-MATVIEWS}

`pg_matviews` 뷰는 데이터베이스의 각 구체화된 뷰에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.15. `pg_matviews` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>구체화된 뷰가 들어 있는 스키마의 이름입니다 |
| `matviewname name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>구체화된 뷰의 이름입니다 |
| `matviewowner name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>구체화된 뷰 소유자의 이름입니다 |
| `tablespace name` ([`pg_tablespace`](https://www.postgresql.org/docs/19/catalog-pg-tablespace.html).`spcname` 참조)<br>구체화된 뷰가 들어 있는 테이블스페이스의 이름입니다(데이터베이스의 기본값이면 null) |
| `hasindexes bool`<br>구체화된 뷰에 인덱스가 있거나 최근에 있었으면 true입니다 |
| `ispopulated bool`<br>구체화된 뷰가 현재 채워져 있으면 true입니다 |
| `definition text`<br>구체화된 뷰 정의입니다(재구성한 [SELECT](sql-select.md) 쿼리) |
