<!-- 원문: https://www.postgresql.org/docs/19/view-pg-publication-sequences.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.19. `pg_publication_sequences` {#VIEW-PG-PUBLICATION-SEQUENCES}

`pg_publication_sequences` 뷰는 발행과 시퀀스 사이의 매핑에 관한 정보를 제공합니다.

**표 53.19. `pg_publication_sequences` 열**

| 열 타입<br>설명 |
| --- |
| `pubname name` ([`pg_publication`](https://www.postgresql.org/docs/19/catalog-pg-publication.html).`pubname` 참조)<br>발행의 이름입니다 |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>시퀀스가 들어 있는 스키마의 이름입니다 |
| `sequencename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>시퀀스의 이름입니다 |
