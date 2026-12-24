<!-- 원문: https://www.postgresql.org/docs/19/infoschema-constraint-table-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.19. `constraint_table_usage` {#INFOSCHEMA-CONSTRAINT-TABLE-USAGE}

`constraint_table_usage` 뷰는 현재 데이터베이스에서 어떤 제약 조건이 사용하고 현재 활성화된 역할이 소유한 모든 테이블을 식별합니다. (이는 모든 테이블 제약 조건을 그것이 정의된 테이블과 함께 식별하는 `table_constraints` 뷰와 다릅니다.) 외래 키 제약 조건의 경우 이 뷰는 외래 키가 참조하는 테이블을 식별합니다. 고유 제약 조건이나 기본 키 제약 조건의 경우 이 뷰는 단순히 제약 조건이 속한 테이블을 식별합니다. 체크 제약 조건과 not-null 제약 조건은 이 뷰에 포함되지 않습니다.

**표 35.17. `constraint_table_usage` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>어떤 제약 조건이 사용하는 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>어떤 제약 조건이 사용하는 테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>어떤 제약 조건이 사용하는 테이블의 이름입니다 |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
