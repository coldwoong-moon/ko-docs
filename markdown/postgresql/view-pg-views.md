<!-- 원문: https://www.postgresql.org/docs/19/view-pg-views.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.39. `pg_views` {#VIEW-PG-VIEWS}

`pg_views` 뷰는 데이터베이스의 각 뷰에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.39. `pg_views` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](catalog-pg-namespace.md).`nspname` 참조)<br>뷰가 들어 있는 스키마의 이름입니다 |
| `viewname name` ([`pg_class`](catalog-pg-class.md).`relname` 참조)<br>뷰의 이름입니다 |
| `viewowner name` ([`pg_authid`](catalog-pg-authid.md).`rolname` 참조)<br>뷰 소유자의 이름입니다 |
| `definition text`<br>뷰 정의입니다(재구성한 [SELECT](sql-select.md) 쿼리) |
