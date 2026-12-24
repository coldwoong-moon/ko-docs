<!-- 원문: https://www.postgresql.org/docs/19/view-pg-sequences.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.26. `pg_sequences` {#VIEW-PG-SEQUENCES}

`pg_sequences` 뷰는 데이터베이스의 각 시퀀스에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.26. `pg_sequences` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>시퀀스가 들어 있는 스키마의 이름입니다 |
| `sequencename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>시퀀스의 이름입니다 |
| `sequenceowner name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>시퀀스 소유자의 이름입니다 |
| `data_type regtype` ([`pg_type`](https://www.postgresql.org/docs/19/catalog-pg-type.html).`oid` 참조)<br>시퀀스의 데이터 타입입니다 |
| `start_value int8`<br>시퀀스의 시작 값입니다 |
| `min_value int8`<br>시퀀스의 최솟값입니다 |
| `max_value int8`<br>시퀀스의 최댓값입니다 |
| `increment_by int8`<br>시퀀스의 증가 값입니다 |
| `cycle bool`<br>시퀀스가 순환하는지 여부입니다 |
| `cache_size int8`<br>시퀀스의 캐시 크기입니다 |
| `last_value int8`<br>디스크에 기록된 마지막 시퀀스 값입니다. 캐싱을 사용하면 이 값이 시퀀스에서 마지막으로 내준 값보다 클 수 있습니다. |

다음 가운데 하나라도 참이면 `last_value` 열은 null로 읽힙니다.

-   시퀀스를 아직 읽은 적이 없습니다.

-   현재 사용자에게 시퀀스에 대한 `USAGE` 권한이나 `SELECT` 권한이 없습니다.

-   시퀀스가 로그를 남기지 않으며 서버가 대기 서버입니다.
