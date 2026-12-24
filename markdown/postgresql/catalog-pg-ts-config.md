<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-ts-config.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.59. `pg_ts_config` {#CATALOG-PG-TS-CONFIG}

`pg_ts_config` 카탈로그에는 텍스트 검색 구성을 나타내는 항목이 들어 있습니다. 구성은 특정 텍스트 검색 파서와, 파서의 각 출력 토큰 유형에 사용할 사전의 목록을 지정합니다. 파서는 `pg_ts_config` 항목에 표시되지만, 토큰과 사전의 매핑은 [`pg_ts_config_map`](catalog-pg-ts-config-map.md)의 하위 항목으로 정의됩니다.

PostgreSQL의 텍스트 검색 기능은 [12장](textsearch.md)에서 자세히 설명합니다.

**표 52.59. `pg_ts_config` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `cfgname name`<br>텍스트 검색 구성 이름입니다 |
| `cfgnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 구성이 들어 있는 네임스페이스의 OID입니다 |
| `cfgowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>구성의 소유자입니다 |
| `cfgparser oid` ([`pg_ts_parser`](catalog-pg-ts-parser.md).`oid` 참조)<br>이 구성의 텍스트 검색 파서의 OID입니다 |
