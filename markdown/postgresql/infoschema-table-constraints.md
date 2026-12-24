<!-- 원문: https://www.postgresql.org/docs/19/infoschema-table-constraints.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.52. `table_constraints` {#INFOSCHEMA-TABLE-CONSTRAINTS}

`table_constraints` 뷰에는 현재 사용자가 소유하거나 `SELECT` 이외의 어떤 권한을 가진 테이블에 속하는 모든 제약 조건이 들어 있습니다.

**표 35.50. `table_constraints` 열**

| 열 타입<br>설명 |
| --- |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `constraint_type character_data`<br>제약 조건의 유형입니다. `CHECK`(not-null 제약 조건 포함), `FOREIGN KEY`, `PRIMARY KEY` 또는 `UNIQUE`입니다 |
| `is_deferrable yes_or_no`<br>제약 조건을 지연할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
| `initially_deferred yes_or_no`<br>제약 조건을 지연할 수 있고 처음부터 지연되면 `YES`, 그렇지 않으면 `NO`입니다 |
| `enforced yes_or_no`<br>제약 조건이 시행되면 `YES`, 그렇지 않으면 `NO`입니다 |
| `nulls_distinct yes_or_no`<br>제약 조건이 고유 제약 조건이면, 제약 조건이 null을 서로 다른 것으로 취급하는 경우 `YES`, 서로 다르지 않은 것으로 취급하는 경우 `NO`입니다. 다른 유형의 제약 조건에서는 null입니다. |
