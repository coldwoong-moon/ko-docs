<!-- 원문: https://www.postgresql.org/docs/19/infoschema-view-routine-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.64. `view_routine_usage` {#INFOSCHEMA-VIEW-ROUTINE-USAGE}

`view_routine_usage` 뷰는 뷰의 쿼리 표현식(뷰를 정의하는 `SELECT` 문)에 사용되는 모든 루틴(함수와 프로시저)을 식별합니다. 루틴은 현재 활성화된 역할이 그 루틴을 소유한 경우에만 포함됩니다.

**표 35.62. `view_routine_usage` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>뷰가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>뷰가 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>뷰의 이름입니다 |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름(specific name)"입니다. 자세한 내용은 [35.45절](infoschema-routines.md)을 참고하세요. |
