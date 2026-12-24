<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-ts-parser.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.62. `pg_ts_parser` {#CATALOG-PG-TS-PARSER}

`pg_ts_parser` 카탈로그에는 텍스트 검색 파서를 정의하는 항목이 들어 있습니다. 파서는 입력 텍스트를 어휘소로 나누고 각 어휘소에 토큰 유형을 할당하는 일을 담당합니다. 파서는 C 언어 수준 함수로 구현해야 하므로 새 파서의 생성은 데이터베이스 슈퍼유저로 제한됩니다.

PostgreSQL의 텍스트 검색 기능은 [12장](textsearch.md)에서 자세히 설명합니다.

**표 52.62. `pg_ts_parser` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `prsname name`<br>텍스트 검색 파서 이름입니다 |
| `prsnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 파서가 들어 있는 네임스페이스의 OID입니다 |
| `prsstart regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>파서의 시작 함수의 OID입니다 |
| `prstoken regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>파서의 다음 토큰 함수의 OID입니다 |
| `prsend regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>파서의 종료 함수의 OID입니다 |
| `prsheadline regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>파서의 headline 함수의 OID입니다(없으면 0) |
| `prslextype regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>파서의 lextype 함수의 OID입니다 |
