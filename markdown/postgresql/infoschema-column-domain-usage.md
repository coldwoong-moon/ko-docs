<!-- 원문: https://www.postgresql.org/docs/19/infoschema-column-domain-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.13. `column_domain_usage` {#INFOSCHEMA-COLUMN-DOMAIN-USAGE}

`column_domain_usage` 뷰는 현재 데이터베이스에 정의되고 현재 활성화된 역할이 소유한 어떤 도메인을 사용하는 모든 열(테이블이나 뷰의 열)을 식별합니다.

**표 35.11. `column_domain_usage` 열**

| 열 타입<br>설명 |
| --- |
| `domain_catalog sql_identifier`<br>도메인이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `domain_schema sql_identifier`<br>도메인이 들어 있는 스키마의 이름입니다 |
| `domain_name sql_identifier`<br>도메인의 이름입니다 |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `column_name sql_identifier`<br>열의 이름입니다 |
