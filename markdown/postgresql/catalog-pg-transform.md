<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-transform.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.57. `pg_transform` {#CATALOG-PG-TRANSFORM}

`pg_transform` 카탈로그는 데이터 타입을 절차적 언어에 맞게 조정하는 메커니즘인 트랜스폼에 대한 정보를 저장합니다. 자세한 내용은 [CREATE TRANSFORM](sql-createtransform.md)을 참고하세요.

**표 52.57. `pg_transform` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `trftype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 트랜스폼이 적용되는 데이터 타입의 OID입니다 |
| `trflang oid` ([`pg_language`](catalog-pg-language.md).`oid` 참조)<br>이 트랜스폼이 적용되는 언어의 OID입니다 |
| `trffromsql regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>절차적 언어에 대한 입력(예: 함수 매개변수)을 위해 데이터 타입을 변환할 때 사용할 함수의 OID입니다. 기본 동작을 사용해야 하면 0이 저장됩니다. |
| `trftosql regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>절차적 언어의 출력(예: 반환 값)을 데이터 타입으로 변환할 때 사용할 함수의 OID입니다. 기본 동작을 사용해야 하면 0이 저장됩니다. |
