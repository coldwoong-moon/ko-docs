<!-- 원문: https://www.postgresql.org/docs/19/infoschema-foreign-servers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.29. `foreign_servers` {#INFOSCHEMA-FOREIGN-SERVERS}

`foreign_servers` 뷰에는 현재 데이터베이스에 정의된 모든 외부 서버가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 외부 서버만 표시됩니다.

**표 35.27. `foreign_servers` 열**

| 열 타입<br>설명 |
| --- |
| `foreign_server_catalog sql_identifier`<br>외부 서버가 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_server_name sql_identifier`<br>외부 서버의 이름입니다 |
| `foreign_data_wrapper_catalog sql_identifier`<br>외부 서버가 사용하는 외부 데이터 래퍼가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_data_wrapper_name sql_identifier`<br>외부 서버가 사용하는 외부 데이터 래퍼의 이름입니다 |
| `foreign_server_type character_data`<br>생성할 때 지정한 경우 외부 서버의 타입 정보입니다 |
| `foreign_server_version character_data`<br>생성할 때 지정한 경우 외부 서버의 버전 정보입니다 |
| `authorization_identifier sql_identifier`<br>외부 서버 소유자의 이름입니다 |
