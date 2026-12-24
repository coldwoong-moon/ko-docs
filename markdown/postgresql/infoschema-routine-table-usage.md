<!-- 원문: https://www.postgresql.org/docs/19/infoschema-routine-table-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.44. `routine_table_usage` {#INFOSCHEMA-ROUTINE-TABLE-USAGE}

`routine_table_usage` 뷰는 함수나 프로시저가 사용하는 모든 테이블을 식별하기 위한 것입니다. PostgreSQL은 현재 이 정보를 추적하지 않습니다.

**표 35.42. `routine_table_usage` 열**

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
