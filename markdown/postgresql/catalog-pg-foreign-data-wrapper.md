<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-foreign-data-wrapper.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.23. `pg_foreign_data_wrapper` {#CATALOG-PG-FOREIGN-DATA-WRAPPER}

`pg_foreign_data_wrapper` 카탈로그는 외부 데이터 래퍼 정의를 저장합니다. 외부 데이터 래퍼는 외부 서버에 있는 외부 데이터에 접근하는 메커니즘입니다.

**표 52.23. `pg_foreign_data_wrapper` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `fdwname name`<br>외부 데이터 래퍼의 이름입니다 |
| `fdwowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>외부 데이터 래퍼의 소유자입니다 |
| `fdwhandler oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>외부 데이터 래퍼의 실행 루틴을 제공하는 핸들러 함수를 참조합니다. 핸들러를 제공하지 않으면 0입니다 |
| `fdwvalidator oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>외부 데이터 래퍼에 지정된 옵션과, 외부 데이터 래퍼를 사용하는 외부 서버 및 사용자 매핑의 옵션이 유효한지 검사하는 검증 함수를 참조합니다. 검증 함수를 제공하지 않으면 0입니다 |
| `fdwconnection oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>구독이 이 외부 데이터 래퍼를 기반으로 하는 서버를 사용할 때 구독의 연결 문자열을 생성하는 연결 함수를 참조합니다. 이 외부 데이터 래퍼가 구독 연결을 지원하지 않으면 0입니다. |
| `fdwacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
| `fdwoptions text[]`<br>"keyword=value" 문자열로 된 외부 데이터 래퍼별 옵션입니다 |
