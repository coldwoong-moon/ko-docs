<!-- 원문: https://www.postgresql.org/docs/19/infoschema-role-table-grants.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.37. `role_table_grants` {#INFOSCHEMA-ROLE-TABLE-GRANTS}

`role_table_grants` 뷰는 부여자나 피부여자가 현재 활성화된 역할인, 테이블이나 뷰에 부여된 모든 권한을 식별합니다. 자세한 정보는 `table_privileges`에서 찾을 수 있습니다. 이 뷰와 `table_privileges`의 유일한 실질적 차이는 이 뷰가 `PUBLIC`에 대한 권한 부여를 통해 현재 사용자가 접근할 수 있게 된 테이블을 생략한다는 것입니다.

**표 35.35. `role_table_grants` 열**

| 열 타입<br>설명 |
| --- |
| `grantor sql_identifier`<br>권한을 부여한 역할의 이름입니다 |
| `grantee sql_identifier`<br>권한을 부여받은 역할의 이름입니다 |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `privilege_type character_data`<br>권한의 유형입니다. `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES` 또는 `TRIGGER`입니다 |
| `is_grantable yes_or_no`<br>권한을 다시 부여할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
| `with_hierarchy yes_or_no`<br>SQL 표준에서 `WITH HIERARCHY OPTION`은 테이블 상속 계층 구조에 대한 특정 작업을 허용하는 별도의 (하위) 권한입니다. PostgreSQL에서는 이것이 `SELECT` 권한에 포함되므로, 이 열은 권한이 `SELECT`이면 `YES`, 그렇지 않으면 `NO`를 표시합니다. |
