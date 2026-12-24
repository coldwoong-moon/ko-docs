<!-- 원문: https://www.postgresql.org/docs/19/infoschema-referential-constraints.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.34. `referential_constraints` {#INFOSCHEMA-REFERENTIAL-CONSTRAINTS}

`referential_constraints` 뷰에는 현재 데이터베이스의 모든 참조(외래 키) 제약 조건이 들어 있습니다. 현재 사용자가 (소유자이거나 `SELECT` 이외의 어떤 권한을 가져서) 참조하는 테이블에 쓰기 접근 권한을 가진 제약 조건만 표시됩니다.

**표 35.32. `referential_constraints` 열**

| 열 타입<br>설명 |
| --- |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
| `unique_constraint_catalog sql_identifier`<br>외래 키 제약 조건이 참조하는 고유 또는 기본 키 제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `unique_constraint_schema sql_identifier`<br>외래 키 제약 조건이 참조하는 고유 또는 기본 키 제약 조건이 들어 있는 스키마의 이름입니다 |
| `unique_constraint_name sql_identifier`<br>외래 키 제약 조건이 참조하는 고유 또는 기본 키 제약 조건의 이름입니다 |
| `match_option character_data`<br>외래 키 제약 조건의 일치 옵션입니다. `FULL`, `PARTIAL` 또는 `NONE`입니다. |
| `update_rule character_data`<br>외래 키 제약 조건의 갱신 규칙입니다. `CASCADE`, `SET NULL`, `SET DEFAULT`, `RESTRICT` 또는 `NO ACTION`입니다. |
| `delete_rule character_data`<br>외래 키 제약 조건의 삭제 규칙입니다. `CASCADE`, `SET NULL`, `SET DEFAULT`, `RESTRICT` 또는 `NO ACTION`입니다. |
