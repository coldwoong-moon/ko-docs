<!-- 원문: https://www.postgresql.org/docs/19/infoschema-column-udt-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.16. `column_udt_usage` {#INFOSCHEMA-COLUMN-UDT-USAGE}

`column_udt_usage` 뷰는 현재 활성화된 역할이 소유한 데이터 타입을 사용하는 모든 열을 식별합니다. PostgreSQL에서는 내장 데이터 타입이 사용자 정의 타입처럼 동작하므로 여기에도 포함된다는 점에 유의하세요. 자세한 내용은 [35.17절](infoschema-columns.md)도 참고하세요.

**표 35.14. `column_udt_usage` 열**

| 열 타입<br>설명 |
| --- |
| `udt_catalog sql_identifier`<br>열 데이터 타입(해당하는 경우 도메인의 기반 타입)이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>열 데이터 타입(해당하는 경우 도메인의 기반 타입)이 정의된 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>열 데이터 타입(해당하는 경우 도메인의 기반 타입)의 이름입니다 |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `column_name sql_identifier`<br>열의 이름입니다 |
