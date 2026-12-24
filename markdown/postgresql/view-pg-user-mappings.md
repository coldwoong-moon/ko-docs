<!-- 원문: https://www.postgresql.org/docs/19/view-pg-user-mappings.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.38. `pg_user_mappings` {#VIEW-PG-USER-MAPPINGS}

`pg_user_mappings` 뷰는 사용자 매핑에 관한 정보에 접근할 수 있게 해 줍니다. 이는 본질적으로 [`pg_user_mapping`](https://www.postgresql.org/docs/19/catalog-pg-user-mapping.html)을 공개적으로 읽을 수 있게 한 뷰로, 사용자에게 옵션 필드를 사용할 권한이 없으면 그 필드를 제외합니다.

**표 53.38. `pg_user_mappings` 열**

| 열 타입<br>설명 |
| --- |
| `umid oid` ([`pg_user_mapping`](https://www.postgresql.org/docs/19/catalog-pg-user-mapping.html).`oid` 참조)<br>사용자 매핑의 OID입니다 |
| `srvid oid` ([`pg_foreign_server`](https://www.postgresql.org/docs/19/catalog-pg-foreign-server.html).`oid` 참조)<br>이 매핑이 들어 있는 외부 서버의 OID입니다 |
| `srvname name` ([`pg_foreign_server`](https://www.postgresql.org/docs/19/catalog-pg-foreign-server.html).`srvname` 참조)<br>외부 서버의 이름입니다 |
| `umuser oid` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`oid` 참조)<br>매핑되는 로컬 역할의 OID이며, 사용자 매핑이 공개이면 0입니다 |
| `usename name`<br>매핑할 로컬 사용자의 이름입니다 |
| `umoptions text[]`<br>"keyword=value" 문자열로 된 사용자 매핑별 옵션입니다 |

사용자 매핑 옵션으로 저장된 비밀번호 정보를 보호하기 위해, 다음 중 하나에 해당하지 않으면 `umoptions` 열은 null로 읽힙니다.

-   현재 사용자가 매핑되는 사용자이고, 서버를 소유하거나 서버에 대한 `USAGE` 권한을 가지고 있음

-   현재 사용자가 서버 소유자이고 매핑이 `PUBLIC`에 대한 것임

-   현재 사용자가 슈퍼유저임
