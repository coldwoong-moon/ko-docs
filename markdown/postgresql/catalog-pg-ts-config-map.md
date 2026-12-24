<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-ts-config-map.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.60. `pg_ts_config_map` {#CATALOG-PG-TS-CONFIG-MAP}

`pg_ts_config_map` 카탈로그에는 각 텍스트 검색 구성 파서의 출력 토큰 유형마다 어떤 텍스트 검색 사전을 어떤 순서로 참조해야 하는지 보여 주는 항목이 들어 있습니다.

PostgreSQL의 텍스트 검색 기능은 [12장](textsearch.md)에서 자세히 설명합니다.

**표 52.60. `pg_ts_config_map` 열**

| 열 타입<br>설명 |
| --- |
| `mapcfg oid` ([`pg_ts_config`](catalog-pg-ts-config.md).`oid` 참조)<br>이 매핑 항목을 소유한 [`pg_ts_config`](catalog-pg-ts-config.md) 항목의 OID입니다 |
| `maptokentype int4`<br>구성의 파서가 내보내는 토큰 유형입니다 |
| `mapseqno int4`<br>이 항목을 참조할 순서입니다(`mapseqno`가 낮은 것부터) |
| `mapdict oid` ([`pg_ts_dict`](catalog-pg-ts-dict.md).`oid` 참조)<br>참조할 텍스트 검색 사전의 OID입니다 |
