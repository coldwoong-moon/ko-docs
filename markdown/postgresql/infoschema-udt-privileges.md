<!-- 원문: https://www.postgresql.org/docs/19/infoschema-udt-privileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.58. `udt_privileges` {#INFOSCHEMA-UDT-PRIVILEGES}

`udt_privileges` 뷰는 현재 활성화된 역할에 부여되었거나 현재 활성화된 역할이 부여한, 사용자 정의 타입에 대한 `USAGE` 권한을 식별합니다. 타입, 부여자, 피부여자의 조합마다 하나의 행이 있습니다. 이 뷰는 복합 타입만 표시합니다(이유는 [35.60절](infoschema-user-defined-types.md)을 참고하세요). 도메인 권한은 [35.59절](infoschema-usage-privileges.md)을 참고하세요.

**표 35.56. `udt_privileges` 열**

| 열 타입<br>설명 |
| --- |
| `grantor sql_identifier`<br>권한을 부여한 역할의 이름입니다 |
| `grantee sql_identifier`<br>권한을 부여받은 역할의 이름입니다 |
| `udt_catalog sql_identifier`<br>타입이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>타입이 들어 있는 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>타입의 이름입니다 |
| `privilege_type character_data`<br>항상 `TYPE USAGE`입니다 |
| `is_grantable yes_or_no`<br>권한을 다시 부여할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
