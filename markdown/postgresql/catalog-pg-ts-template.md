<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-ts-template.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.63. `pg_ts_template` {#CATALOG-PG-TS-TEMPLATE}

`pg_ts_template` 카탈로그에는 텍스트 검색 템플릿을 정의하는 항목이 들어 있습니다. 템플릿은 텍스트 검색 사전 부류의 구현 골격입니다. 템플릿은 C 언어 수준 함수로 구현해야 하므로 새 템플릿의 생성은 데이터베이스 슈퍼유저로 제한됩니다.

PostgreSQL의 텍스트 검색 기능은 [12장](textsearch.md)에서 자세히 설명합니다.

**표 52.63. `pg_ts_template` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `tmplname name`<br>텍스트 검색 템플릿 이름입니다 |
| `tmplnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 템플릿이 들어 있는 네임스페이스의 OID입니다 |
| `tmplinit regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>템플릿의 초기화 함수의 OID입니다(없으면 0) |
| `tmpllexize regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>템플릿의 lexize 함수의 OID입니다 |
