<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-foreign-table.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.25. `pg_foreign_table` {#CATALOG-PG-FOREIGN-TABLE}

`pg_foreign_table` 카탈로그에는 외부 테이블에 대한 보조 정보가 들어 있습니다. 외부 테이블은 일반 테이블과 마찬가지로 주로 [`pg_class`](catalog-pg-class.md) 항목으로 표현됩니다. 그 `pg_foreign_table` 항목에는 다른 종류의 릴레이션에는 해당하지 않고 외부 테이블에만 해당하는 정보가 들어 있습니다.

**표 52.25. `pg_foreign_table` 열**

| 열 타입<br>설명 |
| --- |
| `ftrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 외부 테이블에 대한 [`pg_class`](catalog-pg-class.md) 항목의 OID입니다 |
| `ftserver oid` ([`pg_foreign_server`](catalog-pg-foreign-server.md).`oid` 참조)<br>이 외부 테이블의 외부 서버의 OID입니다 |
| `ftoptions text[]`<br>"keyword=value" 문자열로 된 외부 테이블 옵션입니다 |
