<!-- 원문: https://www.postgresql.org/docs/19/view-pg-publication-tables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.20. `pg_publication_tables` {#VIEW-PG-PUBLICATION-TABLES}

`pg_publication_tables` 뷰는 발행과 그 발행에 포함된 테이블의 정보 사이의 매핑에 관한 정보를 제공합니다. 기반 카탈로그인 [`pg_publication_rel`](https://www.postgresql.org/docs/19/catalog-pg-publication-rel.html)과 달리 이 뷰는 [`FOR ALL TABLES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-TABLES)와 [`FOR TABLES IN SCHEMA`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-TABLES-IN-SCHEMA)로 정의된 발행을 펼치므로, 그런 발행의 경우 해당되는 테이블마다 행이 하나씩 있습니다.

**표 53.20. `pg_publication_tables` 열**

| 열 타입<br>설명 |
| --- |
| `pubname name` ([`pg_publication`](https://www.postgresql.org/docs/19/catalog-pg-publication.html).`pubname` 참조)<br>발행의 이름입니다 |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>테이블의 이름입니다 |
| `attnames name[]` ([`pg_attribute`](https://www.postgresql.org/docs/19/catalog-pg-attribute.html).`attname` 참조)<br>발행에 포함된 테이블 열의 이름입니다. 사용자가 테이블의 열 목록을 지정하지 않았으면 테이블의 모든 열이 들어 있습니다. |
| `rowfilter text`<br>테이블의 발행 자격 조건에 대한 표현식입니다 |
