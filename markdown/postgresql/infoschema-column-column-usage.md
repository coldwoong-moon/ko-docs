<!-- 원문: https://www.postgresql.org/docs/19/infoschema-column-column-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.12. `column_column_usage` {#INFOSCHEMA-COLUMN-COLUMN-USAGE}

`column_column_usage` 뷰는 같은 테이블의 다른 기본 열에 의존하는 모든 생성 열을 식별합니다. 현재 활성화된 역할이 소유한 테이블만 포함됩니다.

**표 35.10. `column_column_usage` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `column_name sql_identifier`<br>생성 열이 의존하는 기본 열의 이름입니다 |
| `dependent_column sql_identifier`<br>생성 열의 이름입니다 |
