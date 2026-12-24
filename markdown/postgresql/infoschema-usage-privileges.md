<!-- 원문: https://www.postgresql.org/docs/19/infoschema-usage-privileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.59. `usage_privileges` {#INFOSCHEMA-USAGE-PRIVILEGES}

`usage_privileges` 뷰는 현재 활성화된 역할에 부여되었거나 현재 활성화된 역할이 부여한, 여러 종류의 객체에 대한 `USAGE` 권한을 식별합니다. PostgreSQL에서 이는 현재 콜레이션, 도메인, 외부 데이터 래퍼, 외부 서버, 시퀀스에 적용됩니다. 객체, 부여자, 피부여자의 조합마다 하나의 행이 있습니다.

PostgreSQL에서 콜레이션에는 실제 권한이 없으므로, 이 뷰는 모든 콜레이션에 대해 소유자가 `PUBLIC`에 부여한, 다시 부여할 수 없는 암묵적인 `USAGE` 권한을 표시합니다. 하지만 다른 객체 유형은 실제 권한을 표시합니다.

PostgreSQL에서 시퀀스는 `USAGE` 권한 외에 `SELECT`와 `UPDATE` 권한도 지원합니다. 이는 비표준이므로 정보 스키마에 보이지 않습니다.

**표 35.57. `usage_privileges` 열**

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
