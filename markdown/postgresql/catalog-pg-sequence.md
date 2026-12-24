<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-sequence.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.47. `pg_sequence` {#CATALOG-PG-SEQUENCE}

`pg_sequence` 카탈로그에는 시퀀스에 대한 정보가 들어 있습니다. 이름과 스키마 같은 시퀀스에 대한 일부 정보는 [`pg_class`](catalog-pg-class.md)에 있습니다

**표 52.47. `pg_sequence` 열**

| 열 타입<br>설명 |
| --- |
| `seqrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 시퀀스에 대한 [`pg_class`](catalog-pg-class.md) 항목의 OID입니다 |
| `seqtypid oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>시퀀스의 데이터 타입입니다 |
| `seqstart int8`<br>시퀀스의 시작 값입니다 |
| `seqincrement int8`<br>시퀀스의 증가 값입니다 |
| `seqmax int8`<br>시퀀스의 최댓값입니다 |
| `seqmin int8`<br>시퀀스의 최솟값입니다 |
| `seqcache int8`<br>시퀀스의 캐시 크기입니다 |
| `seqcycle bool`<br>시퀀스가 순환하는지 여부입니다 |
