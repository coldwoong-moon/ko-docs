<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-inherits.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.27. `pg_inherits` {#CATALOG-PG-INHERITS}

`pg_inherits` 카탈로그는 테이블과 인덱스의 상속 계층 구조에 대한 정보를 기록합니다. 데이터베이스의 직접적인 부모-자식 테이블 또는 인덱스 관계마다 항목이 하나씩 있습니다. (간접 상속은 항목의 체인을 따라가서 판단할 수 있습니다.)

**표 52.27. `pg_inherits` 열**

| 열 타입<br>설명 |
| --- |
| `inhrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>자식 테이블 또는 인덱스의 OID입니다 |
| `inhparent oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>부모 테이블 또는 인덱스의 OID입니다 |
| `inhseqno int4`<br>자식 테이블의 직접 부모가 둘 이상이면(다중 상속), 이 숫자는 상속된 열을 배열할 순서를 알려 줍니다. 개수는 1부터 시작합니다.<br>인덱스는 선언적 파티셔닝을 사용할 때만 상속할 수 있으므로 다중 상속을 가질 수 없습니다. |
| `inhdetachpending bool`<br>분리되는 중인 파티션이면 `true`이고, 그렇지 않으면 `false`입니다. |
