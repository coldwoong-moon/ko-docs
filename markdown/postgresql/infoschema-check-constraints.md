<!-- 원문: https://www.postgresql.org/docs/19/infoschema-check-constraints.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.9. `check_constraints` {#INFOSCHEMA-CHECK-CONSTRAINTS}

`check_constraints` 뷰에는 테이블이나 도메인에 정의된, 현재 활성화된 역할이 소유한 모든 체크 제약 조건이 들어 있습니다. (테이블이나 도메인의 소유자가 제약 조건의 소유자입니다.)

SQL 표준은 NOT NULL 제약 조건을 `CHECK (column_name IS NOT NULL)` 표현식을 가진 체크 제약 조건으로 간주합니다. 따라서 NOT NULL 제약 조건도 여기에 포함되며 별도의 뷰가 없습니다.

**표 35.7. `check_constraints` 열**

| 열 타입<br>설명 |
| --- |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
| `check_clause character_data`<br>체크 제약 조건의 체크 표현식입니다 |
