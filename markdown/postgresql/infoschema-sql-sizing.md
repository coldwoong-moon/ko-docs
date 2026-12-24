<!-- 원문: https://www.postgresql.org/docs/19/infoschema-sql-sizing.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.51. `sql_sizing` {#INFOSCHEMA-SQL-SIZING}

`sql_sizing` 테이블에는 PostgreSQL의 여러 크기 제한과 최댓값에 관한 정보가 들어 있습니다. 이 정보는 주로 ODBC 인터페이스의 맥락에서 사용하기 위한 것이며, 다른 인터페이스의 사용자에게는 아마 거의 쓸모가 없을 것입니다. 이런 이유로 개별 크기 항목은 여기에서 설명하지 않습니다. ODBC 인터페이스의 설명에서 찾을 수 있습니다.

**표 35.49. `sql_sizing` 열**

| 열 타입<br>설명 |
| --- |
| `sizing_id cardinal_number`<br>크기 항목의 식별자입니다 |
| `sizing_name character_data`<br>크기 항목을 설명하는 이름입니다 |
| `supported_value cardinal_number`<br>크기 항목의 값이며, 크기에 제한이 없거나 크기를 판단할 수 없으면 0이고, 크기 항목이 적용되는 기능이 지원되지 않으면 null입니다 |
| `comments character_data`<br>크기 항목에 관한 설명이 있을 수 있습니다 |
