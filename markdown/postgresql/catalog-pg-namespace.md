<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-namespace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.32. `pg_namespace` {#CATALOG-PG-NAMESPACE}

`pg_namespace` 카탈로그는 네임스페이스를 저장합니다. 네임스페이스는 SQL 스키마의 기반이 되는 구조입니다. 각 네임스페이스는 이름 충돌 없이 릴레이션, 타입 등의 별도 모음을 가질 수 있습니다.

**표 52.32. `pg_namespace` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `nspname name`<br>네임스페이스의 이름입니다 |
| `nspowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>네임스페이스의 소유자입니다 |
| `nspacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
