<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-publication-rel.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.42. `pg_publication_rel` {#CATALOG-PG-PUBLICATION-REL}

`pg_publication_rel` 카탈로그에는 데이터베이스의 릴레이션과 발행 사이의 매핑이 들어 있습니다. 이는 다대다 매핑입니다. 이 정보를 더 사용자 친화적으로 보려면 [53.20절](view-pg-publication-tables.md)도 참고하세요.

**표 52.42. `pg_publication_rel` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `prpubid oid` ([`pg_publication`](catalog-pg-publication.md).`oid` 참조)<br>발행에 대한 참조입니다 |
| `prrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>테이블에 대한 참조입니다 |
| `prexcept bool`<br>테이블이 발행에서 제외되면 true입니다. [`EXCEPT`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-EXCEPT-TABLE)를 참고하세요. |
| `prqual pg_node_tree`<br>릴레이션의 발행 한정 조건에 대한 표현식 트리(`nodeToString()` 표현)입니다. 발행 한정 조건이 없으면 null입니다. |
| `prattrs int2vector` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>어떤 테이블 열이 발행의 일부인지 나타내는 값의 배열입니다. 예를 들어 값 `1 3`은 첫 번째와 세 번째 테이블 열이 발행됨을 의미합니다. null 값은 모든 열이 발행됨을 나타냅니다. |
