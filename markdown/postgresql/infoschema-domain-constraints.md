<!-- 원문: https://www.postgresql.org/docs/19/infoschema-domain-constraints.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.21. `domain_constraints` {#INFOSCHEMA-DOMAIN-CONSTRAINTS}

`domain_constraints` 뷰에는 현재 데이터베이스에 정의된 도메인에 속하는 모든 제약 조건이 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 도메인만 표시됩니다.

**표 35.19. `domain_constraints` 열**

| 열 타입<br>설명 |
| --- |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
| `domain_catalog sql_identifier`<br>도메인이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `domain_schema sql_identifier`<br>도메인이 들어 있는 스키마의 이름입니다 |
| `domain_name sql_identifier`<br>도메인의 이름입니다 |
| `is_deferrable yes_or_no`<br>제약 조건을 지연할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
| `initially_deferred yes_or_no`<br>제약 조건을 지연할 수 있고 처음부터 지연되면 `YES`, 그렇지 않으면 `NO`입니다 |
