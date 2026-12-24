<!-- 원문: https://www.postgresql.org/docs/19/infoschema-sql-implementation-info.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.49. `sql_implementation_info` {#INFOSCHEMA-SQL-IMPLEMENTATION-INFO}

`sql_implementation_info` 테이블에는 SQL 표준이 구현에서 정의하도록 남겨 둔 여러 측면에 관한 정보가 들어 있습니다. 이 정보는 주로 ODBC 인터페이스의 맥락에서 사용하기 위한 것이며, 다른 인터페이스의 사용자에게는 아마 거의 쓸모가 없을 것입니다. 이런 이유로 개별 구현 정보 항목은 여기에서 설명하지 않습니다. ODBC 인터페이스의 설명에서 찾을 수 있습니다.

**표 35.47. `sql_implementation_info` 열**

| 열 타입<br>설명 |
| --- |
| `implementation_info_id character_data`<br>구현 정보 항목의 식별자 문자열입니다 |
| `implementation_info_name character_data`<br>구현 정보 항목을 설명하는 이름입니다 |
| `integer_value cardinal_number`<br>구현 정보 항목의 값이며, 값이 `character_value` 열에 들어 있으면 null입니다 |
| `character_value character_data`<br>구현 정보 항목의 값이며, 값이 `integer_value` 열에 들어 있으면 null입니다 |
| `comments character_data`<br>구현 정보 항목에 관한 설명이 있을 수 있습니다 |
