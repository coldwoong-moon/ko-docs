<!-- 원문: https://www.postgresql.org/docs/19/view-pg-tables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.34. `pg_tables` {#VIEW-PG-TABLES}

`pg_tables` 뷰는 데이터베이스의 각 테이블에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.34. `pg_tables` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>테이블의 이름입니다 |
| `tableowner name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>테이블 소유자의 이름입니다 |
| `tablespace name` ([`pg_tablespace`](https://www.postgresql.org/docs/19/catalog-pg-tablespace.html).`spcname` 참조)<br>테이블이 들어 있는 테이블스페이스의 이름입니다(데이터베이스의 기본값이면 null) |
| `hasindexes bool` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relhasindex` 참조)<br>테이블에 인덱스가 있거나 최근에 있었으면 true입니다 |
| `hasrules bool` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relhasrules` 참조)<br>테이블에 규칙이 있거나 한 번이라도 있었으면 true입니다 |
| `hastriggers bool` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relhastriggers` 참조)<br>테이블에 트리거가 있거나 한 번이라도 있었으면 true입니다 |
| `rowsecurity bool` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relrowsecurity` 참조)<br>테이블에 행 보안이 활성화되어 있으면 true입니다 |
