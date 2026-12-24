<!-- 원문: https://www.postgresql.org/docs/19/infoschema-role-routine-grants.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.36. `role_routine_grants` {#INFOSCHEMA-ROLE-ROUTINE-GRANTS}

`role_routine_grants` 뷰는 부여자나 피부여자가 현재 활성화된 역할인, 함수에 부여된 모든 권한을 식별합니다. 자세한 정보는 `routine_privileges`에서 찾을 수 있습니다. 이 뷰와 `routine_privileges`의 유일한 실질적 차이는 이 뷰가 `PUBLIC`에 대한 권한 부여를 통해 현재 사용자가 접근할 수 있게 된 함수를 생략한다는 것입니다.

**표 35.34. `role_routine_grants` 열**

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
