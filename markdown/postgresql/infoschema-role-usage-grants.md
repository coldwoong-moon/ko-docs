<!-- 원문: https://www.postgresql.org/docs/19/infoschema-role-usage-grants.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.39. `role_usage_grants` {#INFOSCHEMA-ROLE-USAGE-GRANTS}

`role_usage_grants` 뷰는 부여자나 피부여자가 현재 활성화된 역할인, 여러 종류의 객체에 부여된 `USAGE` 권한을 식별합니다. 자세한 정보는 `usage_privileges`에서 찾을 수 있습니다. 이 뷰와 `usage_privileges`의 유일한 실질적 차이는 이 뷰가 `PUBLIC`에 대한 권한 부여를 통해 현재 사용자가 접근할 수 있게 된 객체를 생략한다는 것입니다.

**표 35.37. `role_usage_grants` 열**

| 열 타입<br>설명 |
| --- |
| `grantor sql_identifier`<br>권한을 부여한 역할의 이름입니다 |
| `grantee sql_identifier`<br>권한을 부여받은 역할의 이름입니다 |
| `object_catalog sql_identifier`<br>객체가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `object_schema sql_identifier`<br>해당하는 경우 객체가 들어 있는 스키마의 이름이고, 그렇지 않으면 빈 문자열입니다 |
| `object_name sql_identifier`<br>객체의 이름입니다 |
| `object_type character_data`<br>`COLLATION`, `DOMAIN`, `FOREIGN DATA WRAPPER`, `FOREIGN SERVER` 또는 `SEQUENCE`입니다 |
| `privilege_type character_data`<br>항상 `USAGE`입니다 |
| `is_grantable yes_or_no`<br>권한을 다시 부여할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
