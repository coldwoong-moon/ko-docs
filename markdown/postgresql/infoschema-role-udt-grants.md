<!-- 원문: https://www.postgresql.org/docs/19/infoschema-role-udt-grants.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.38. `role_udt_grants` {#INFOSCHEMA-ROLE-UDT-GRANTS}

`role_udt_grants` 뷰는 부여자나 피부여자가 현재 활성화된 역할인, 사용자 정의 타입에 부여된 `USAGE` 권한을 식별하기 위한 것입니다. 자세한 정보는 `udt_privileges`에서 찾을 수 있습니다. 이 뷰와 `udt_privileges`의 유일한 실질적 차이는 이 뷰가 `PUBLIC`에 대한 권한 부여를 통해 현재 사용자가 접근할 수 있게 된 객체를 생략한다는 것입니다. PostgreSQL에서 데이터 타입에는 실제 권한이 없고 `PUBLIC`에 대한 암묵적인 권한 부여만 있으므로 이 뷰는 비어 있습니다.

**표 35.36. `role_udt_grants` 열**

| 열 타입<br>설명 |
| --- |
| `grantor sql_identifier`<br>권한을 부여한 역할의 이름입니다 |
| `grantee sql_identifier`<br>권한을 부여받은 역할의 이름입니다 |
| `udt_catalog sql_identifier`<br>타입이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>타입이 들어 있는 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>타입의 이름입니다 |
| `privilege_type character_data`<br>항상 `TYPE USAGE`입니다 |
| `is_grantable yes_or_no`<br>권한을 다시 부여할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
