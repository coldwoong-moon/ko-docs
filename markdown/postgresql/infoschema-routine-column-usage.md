<!-- 원문: https://www.postgresql.org/docs/19/infoschema-routine-column-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.40. `routine_column_usage` {#INFOSCHEMA-ROUTINE-COLUMN-USAGE}

`routine_column_usage` 뷰는 함수나 프로시저가 SQL 본문이나 매개변수 기본값 표현식에서 사용하는 모든 열을 식별합니다. (이는 따옴표로 묶지 않은 SQL 본문에서만 동작하며, 따옴표로 묶은 본문이나 다른 언어로 작성된 함수에서는 동작하지 않습니다.) 열은 현재 활성화된 역할이 그 테이블을 소유한 경우에만 포함됩니다.

**표 35.38. `routine_column_usage` 열**

| 열 타입<br>설명 |
| --- |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름(specific name)"입니다. 자세한 내용은 [35.45절](infoschema-routines.md)을 참고하세요. |
| `routine_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `routine_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `routine_name sql_identifier`<br>함수의 이름입니다(오버로딩된 경우 중복될 수 있습니다) |
| `table_catalog sql_identifier`<br>함수가 사용하는 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>함수가 사용하는 테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>함수가 사용하는 테이블의 이름입니다 |
| `column_name sql_identifier`<br>함수가 사용하는 열의 이름입니다 |
