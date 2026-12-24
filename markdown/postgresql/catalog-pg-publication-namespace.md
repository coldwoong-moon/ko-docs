<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-publication-namespace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.41. `pg_publication_namespace` {#CATALOG-PG-PUBLICATION-NAMESPACE}

`pg_publication_namespace` 카탈로그에는 데이터베이스의 스키마와 발행 사이의 매핑이 들어 있습니다. 이는 다대다 매핑입니다.

**표 52.41. `pg_publication_namespace` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `pnpubid oid` ([`pg_publication`](catalog-pg-publication.md).`oid` 참조)<br>발행에 대한 참조입니다 |
| `pnnspid oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>스키마에 대한 참조입니다 |
