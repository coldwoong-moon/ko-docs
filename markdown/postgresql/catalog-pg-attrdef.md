<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-attrdef.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.6. `pg_attrdef` {#CATALOG-PG-ATTRDEF}

`pg_attrdef` 카탈로그는 열의 기본값 표현식과 생성 표현식을 저장합니다. 열에 대한 주요 정보는 [`pg_attribute`](catalog-pg-attribute.md)에 저장됩니다. 기본값 표현식이나 생성 표현식을 명시적으로 설정한 열만 여기에 항목이 있습니다.

**표 52.6. `pg_attrdef` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `adrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 열이 속한 테이블입니다 |
| `adnum int2` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>열의 번호입니다 |
| `adbin pg_node_tree`<br>`nodeToString()` 표현으로 된 열 기본값 또는 생성 표현식입니다. SQL 표현식으로 변환하려면 `pg_get_expr(adbin, adrelid)`를 사용하세요. |
