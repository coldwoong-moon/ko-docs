<!-- 원문: https://www.postgresql.org/docs/19/infoschema-view-column-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.63. `view_column_usage` {#INFOSCHEMA-VIEW-COLUMN-USAGE}

`view_column_usage` 뷰는 뷰의 쿼리 표현식(뷰를 정의하는 `SELECT` 문)에 사용되는 모든 열을 식별합니다. 열은 현재 활성화된 역할이 그 열이 들어 있는 테이블을 소유한 경우에만 포함됩니다.

!!! note "Note"

    시스템 테이블의 열은 포함되지 않습니다. 이는 언젠가 수정되어야 합니다.

**표 35.61. `view_column_usage` 열**

| 열 타입<br>설명 |
| --- |
| `view_catalog sql_identifier`<br>뷰가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `view_schema sql_identifier`<br>뷰가 들어 있는 스키마의 이름입니다 |
| `view_name sql_identifier`<br>뷰의 이름입니다 |
| `table_catalog sql_identifier`<br>뷰가 사용하는 열을 포함하는 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>뷰가 사용하는 열을 포함하는 테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>뷰가 사용하는 열이 들어 있는 테이블의 이름입니다 |
| `column_name sql_identifier`<br>뷰가 사용하는 열의 이름입니다 |
