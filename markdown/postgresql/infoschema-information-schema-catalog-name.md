<!-- 원문: https://www.postgresql.org/docs/19/infoschema-information-schema-catalog-name.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.3. `information_schema_catalog_name` {#INFOSCHEMA-INFORMATION-SCHEMA-CATALOG-NAME}

`information_schema_catalog_name`은 현재 데이터베이스(SQL 용어로는 현재 카탈로그)의 이름이 들어 있는 행 하나와 열 하나를 항상 포함하는 테이블입니다.

**표 35.1. `information_schema_catalog_name` 열**

| 열 타입<br>설명 |
| --- |
| `catalog_name sql_identifier`<br>이 정보 스키마가 들어 있는 데이터베이스의 이름입니다 |
