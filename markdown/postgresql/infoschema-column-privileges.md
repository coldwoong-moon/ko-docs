<!-- 원문: https://www.postgresql.org/docs/19/infoschema-column-privileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.15. `column_privileges` {#INFOSCHEMA-COLUMN-PRIVILEGES}

`column_privileges` 뷰는 현재 활성화된 역할에 부여되었거나 현재 활성화된 역할이 부여한, 열에 대한 모든 권한을 식별합니다. 열, 부여자, 피부여자의 조합마다 하나의 행이 있습니다.

권한이 전체 테이블에 부여되었으면 이 뷰에는 각 열에 대한 권한 부여로 나타나지만, 열 단위로 부여할 수 있는 권한 유형인 `SELECT`, `INSERT`, `UPDATE`, `REFERENCES`에 대해서만 그렇습니다.

**표 35.13. `column_privileges` 열**

| 열 타입<br>설명 |
| --- |
| `grantor sql_identifier`<br>권한을 부여한 역할의 이름입니다 |
| `grantee sql_identifier`<br>권한을 부여받은 역할의 이름입니다 |
| `table_catalog sql_identifier`<br>열을 포함하는 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>열을 포함하는 테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>열이 들어 있는 테이블의 이름입니다 |
| `column_name sql_identifier`<br>열의 이름입니다 |
| `privilege_type character_data`<br>권한의 유형입니다. `SELECT`, `INSERT`, `UPDATE` 또는 `REFERENCES`입니다 |
| `is_grantable yes_or_no`<br>권한을 다시 부여할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
