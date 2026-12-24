<!-- 원문: https://www.postgresql.org/docs/19/infoschema-user-mapping-options.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.61. `user_mapping_options` {#INFOSCHEMA-USER-MAPPING-OPTIONS}

`user_mapping_options` 뷰에는 현재 데이터베이스의 사용자 매핑에 정의된 모든 옵션이 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 해당 외부 서버에 접근할 수 있는 사용자 매핑만 표시됩니다.

**표 35.59. `user_mapping_options` 열**

| 열 타입<br>설명 |
| --- |
| `authorization_identifier sql_identifier`<br>매핑되는 사용자의 이름이며, 매핑이 공개이면 `PUBLIC`입니다 |
| `foreign_server_catalog sql_identifier`<br>이 매핑이 사용하는 외부 서버가 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_server_name sql_identifier`<br>이 매핑이 사용하는 외부 서버의 이름입니다 |
| `option_name sql_identifier`<br>옵션의 이름입니다 |
| `option_value character_data`<br>옵션의 값입니다. 현재 사용자가 매핑되는 사용자이거나, 매핑이 `PUBLIC`에 대한 것이고 현재 사용자가 서버 소유자이거나, 현재 사용자가 슈퍼유저인 경우가 아니면 이 열은 null로 표시됩니다. 이는 사용자 매핑 옵션으로 저장된 비밀번호 정보를 보호하기 위한 것입니다. |
