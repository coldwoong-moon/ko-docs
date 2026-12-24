<!-- 원문: https://www.postgresql.org/docs/19/infoschema-constraint-column-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.18. `constraint_column_usage` {#INFOSCHEMA-CONSTRAINT-COLUMN-USAGE}

`constraint_column_usage` 뷰는 현재 데이터베이스에서 어떤 제약 조건이 사용하는 모든 열을 식별합니다. 현재 활성화된 역할이 소유한 테이블에 들어 있는 열만 표시됩니다. 체크 제약 조건의 경우 이 뷰는 체크 표현식에 사용된 열을 식별합니다. not-null 제약 조건의 경우 이 뷰는 제약 조건이 정의된 열을 식별합니다. 외래 키 제약 조건의 경우 이 뷰는 외래 키가 참조하는 열을 식별합니다. 고유 제약 조건이나 기본 키 제약 조건의 경우 이 뷰는 제약을 받는 열을 식별합니다.

**표 35.16. `constraint_column_usage` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>어떤 제약 조건이 사용하는 열을 포함하는 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>어떤 제약 조건이 사용하는 열을 포함하는 테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>어떤 제약 조건이 사용하는 열이 들어 있는 테이블의 이름입니다 |
| `column_name sql_identifier`<br>어떤 제약 조건이 사용하는 열의 이름입니다 |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
