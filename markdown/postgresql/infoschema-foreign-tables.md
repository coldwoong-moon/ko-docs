<!-- 원문: https://www.postgresql.org/docs/19/infoschema-foreign-tables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.31. `foreign_tables` {#INFOSCHEMA-FOREIGN-TABLES}

`foreign_tables` 뷰에는 현재 데이터베이스에 정의된 모든 외부 테이블이 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 외부 테이블만 표시됩니다.

**표 35.29. `foreign_tables` 열**

| 열 타입<br>설명 |
| --- |
| `foreign_table_catalog sql_identifier`<br>외부 테이블이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_table_schema sql_identifier`<br>외부 테이블이 들어 있는 스키마의 이름입니다 |
| `foreign_table_name sql_identifier`<br>외부 테이블의 이름입니다 |
| `foreign_server_catalog sql_identifier`<br>외부 서버가 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_server_name sql_identifier`<br>외부 서버의 이름입니다 |
