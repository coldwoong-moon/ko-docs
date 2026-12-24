<!-- 원문: https://www.postgresql.org/docs/19/infoschema-table-privileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.53. `table_privileges` {#INFOSCHEMA-TABLE-PRIVILEGES}

`table_privileges` 뷰는 현재 활성화된 역할에 부여되었거나 현재 활성화된 역할이 부여한, 테이블이나 뷰에 대한 모든 권한을 식별합니다. 테이블, 부여자, 피부여자의 조합마다 하나의 행이 있습니다.

**표 35.51. `table_privileges` 열**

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
