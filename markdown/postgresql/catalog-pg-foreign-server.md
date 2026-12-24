<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-foreign-server.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.24. `pg_foreign_server` {#CATALOG-PG-FOREIGN-SERVER}

`pg_foreign_server` 카탈로그는 외부 서버 정의를 저장합니다. 외부 서버는 원격 서버 같은 외부 데이터의 소스를 설명합니다. 외부 서버는 외부 데이터 래퍼를 통해 접근합니다.

**표 52.24. `pg_foreign_server` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `srvname name`<br>외부 서버의 이름입니다 |
| `srvowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>외부 서버의 소유자입니다 |
| `srvfdw oid` ([`pg_foreign_data_wrapper`](catalog-pg-foreign-data-wrapper.md).`oid` 참조)<br>이 외부 서버의 외부 데이터 래퍼의 OID입니다 |
| `srvtype text`<br>서버의 유형입니다(선택 사항) |
| `srvversion text`<br>서버의 버전입니다(선택 사항) |
| `srvacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
| `srvoptions text[]`<br>"keyword=value" 문자열로 된 외부 서버별 옵션입니다 |
