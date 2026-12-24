<!-- 원문: https://www.postgresql.org/docs/19/view-pg-indexes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.13. `pg_indexes` {#VIEW-PG-INDEXES}

`pg_indexes` 뷰는 데이터베이스의 각 인덱스에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.13. `pg_indexes` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블과 인덱스가 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>인덱스가 속한 테이블의 이름입니다 |
| `indexname name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>인덱스의 이름입니다 |
| `tablespace name` ([`pg_tablespace`](https://www.postgresql.org/docs/19/catalog-pg-tablespace.html).`spcname` 참조)<br>인덱스가 들어 있는 테이블스페이스의 이름입니다(데이터베이스의 기본값이면 null) |
| `indexdef text`<br>인덱스 정의입니다(재구성한 [CREATE INDEX](sql-createindex.md) 명령) |
