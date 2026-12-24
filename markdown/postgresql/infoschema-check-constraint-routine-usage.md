<!-- 원문: https://www.postgresql.org/docs/19/infoschema-check-constraint-routine-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.8. `check_constraint_routine_usage` {#INFOSCHEMA-CHECK-CONSTRAINT-ROUTINE-USAGE}

`check_constraint_routine_usage` 뷰는 체크 제약 조건이 사용하는 루틴(함수와 프로시저)을 식별합니다. 현재 활성화된 역할이 소유한 루틴만 표시됩니다.

**표 35.6. `check_constraint_routine_usage` 열**

| 열 타입<br>설명 |
| --- |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름(specific name)"입니다. 자세한 내용은 [35.45절](https://www.postgresql.org/docs/19/infoschema-routines.html)을 참고하세요. |
