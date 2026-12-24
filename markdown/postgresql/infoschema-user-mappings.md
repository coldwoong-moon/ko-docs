<!-- 원문: https://www.postgresql.org/docs/19/infoschema-user-mappings.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.62. `user_mappings` {#INFOSCHEMA-USER-MAPPINGS}

`user_mappings` 뷰에는 현재 데이터베이스에 정의된 모든 사용자 매핑이 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 해당 외부 서버에 접근할 수 있는 사용자 매핑만 표시됩니다.

**표 35.60. `user_mappings` 열**

| 열 타입<br>설명 |
| --- |
| `authorization_identifier sql_identifier`<br>매핑되는 사용자의 이름이며, 매핑이 공개이면 `PUBLIC`입니다 |
| `foreign_server_catalog sql_identifier`<br>이 매핑이 사용하는 외부 서버가 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_server_name sql_identifier`<br>이 매핑이 사용하는 외부 서버의 이름입니다 |
