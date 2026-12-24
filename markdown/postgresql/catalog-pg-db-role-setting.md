<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-db-role-setting.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.16. `pg_db_role_setting` {#CATALOG-PG-DB-ROLE-SETTING}

`pg_db_role_setting` 카탈로그는 각 역할과 데이터베이스 조합에 대해 설정된 런타임 구성 변수의 기본값을 기록합니다.

대부분의 시스템 카탈로그와 달리 `pg_db_role_setting`은 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_db_role_setting` 사본이 하나만 있습니다.

**표 52.16. `pg_db_role_setting` 열**

| 열 타입<br>설명 |
| --- |
| `setdatabase oid` ([`pg_database`](catalog-pg-database.md).`oid` 참조)<br>설정이 적용되는 데이터베이스의 OID이며, 특정 데이터베이스에 한정되지 않으면 0입니다 |
| `setrole oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>설정이 적용되는 역할의 OID이며, 특정 역할에 한정되지 않으면 0입니다 |
| `setconfig text[]`<br>런타임 구성 변수의 기본값입니다 |
