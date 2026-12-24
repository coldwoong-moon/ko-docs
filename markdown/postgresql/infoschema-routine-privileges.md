<!-- 원문: https://www.postgresql.org/docs/19/infoschema-routine-privileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.41. `routine_privileges` {#INFOSCHEMA-ROUTINE-PRIVILEGES}

`routine_privileges` 뷰는 현재 활성화된 역할에 부여되었거나 현재 활성화된 역할이 부여한, 함수에 대한 모든 권한을 식별합니다. 함수, 부여자, 피부여자의 조합마다 하나의 행이 있습니다.

**표 35.39. `routine_privileges` 열**

| 열 타입<br>설명 |
| --- |
| `grantor sql_identifier`<br>권한을 부여한 역할의 이름입니다 |
| `grantee sql_identifier`<br>권한을 부여받은 역할의 이름입니다 |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름(specific name)"입니다. 자세한 내용은 [35.45절](infoschema-routines.md)을 참고하세요. |
| `routine_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `routine_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `routine_name sql_identifier`<br>함수의 이름입니다(오버로딩된 경우 중복될 수 있습니다) |
| `privilege_type character_data`<br>항상 `EXECUTE`입니다(함수에 대한 유일한 권한 유형) |
| `is_grantable yes_or_no`<br>권한을 다시 부여할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
