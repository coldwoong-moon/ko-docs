<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-partitioned-table.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.37. `pg_partitioned_table` {#CATALOG-PG-PARTITIONED-TABLE}

`pg_partitioned_table` 카탈로그는 테이블이 어떻게 파티션되는지에 대한 정보를 저장합니다.

**표 52.37. `pg_partitioned_table` 열**

| 열 타입<br>설명 |
| --- |
| `partrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 파티션된 테이블에 대한 [`pg_class`](catalog-pg-class.md) 항목의 OID입니다 |
| `partstrat char`<br>파티셔닝 전략입니다. `h` = 해시 파티션된 테이블, `l` = 리스트 파티션된 테이블, `r` = 범위 파티션된 테이블입니다 |
| `partnatts int2`<br>파티션 키에 있는 열의 수입니다 |
| `partdefid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 파티션된 테이블의 기본 파티션에 대한 [`pg_class`](catalog-pg-class.md) 항목의 OID이며, 이 파티션된 테이블에 기본 파티션이 없으면 0입니다 |
| `partattrs int2vector` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>어떤 테이블 열이 파티션 키의 일부인지 나타내는 `partnatts`개 값의 배열입니다. 예를 들어 값 `1 3`은 첫 번째와 세 번째 테이블 열이 파티션 키를 구성함을 의미합니다. 이 배열의 0은 해당 파티션 키 열이 단순 열 참조가 아니라 표현식임을 나타냅니다. |
| `partclass oidvector` ([`pg_opclass`](catalog-pg-opclass.md).`oid` 참조)<br>파티션 키의 각 열에 대해, 사용할 연산자 클래스의 OID가 들어 있습니다. 자세한 내용은 [`pg_opclass`](catalog-pg-opclass.md)를 참고하세요. |
| `partcollation oidvector` ([`pg_collation`](catalog-pg-collation.md).`oid` 참조)<br>파티션 키의 각 열에 대해, 파티셔닝에 사용할 콜레이션의 OID가 들어 있으며, 열이 콜레이션 가능한 데이터 타입이 아니면 0입니다. |
| `partexprs pg_node_tree`<br>단순 열 참조가 아닌 파티션 키 열의 표현식 트리(`nodeToString()` 표현)입니다. `partattrs`의 0 항목마다 요소가 하나씩 있는 목록입니다. 모든 파티션 키 열이 단순 참조이면 null입니다. |
