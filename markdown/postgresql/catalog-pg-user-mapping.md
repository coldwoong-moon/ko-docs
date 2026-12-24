<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-user-mapping.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.65. `pg_user_mapping` {#CATALOG-PG-USER-MAPPING}

`pg_user_mapping` 카탈로그는 로컬 사용자에서 원격 사용자로의 매핑을 저장합니다. 일반 사용자는 이 카탈로그에 접근할 수 없도록 제한되어 있으므로, 대신 [`pg_user_mappings`](view-pg-user-mappings.md) 뷰를 사용하세요.

**표 52.66. `pg_user_mapping` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `umuser oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>매핑되는 로컬 역할의 OID이며, 사용자 매핑이 공개이면 0입니다 |
| `umserver oid` ([`pg_foreign_server`](catalog-pg-foreign-server.md).`oid` 참조)<br>이 매핑이 들어 있는 외부 서버의 OID입니다 |
| `umoptions text[]`<br>"keyword=value" 문자열로 된 사용자 매핑별 옵션입니다 |
