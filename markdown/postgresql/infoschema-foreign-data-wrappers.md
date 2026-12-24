<!-- 원문: https://www.postgresql.org/docs/19/infoschema-foreign-data-wrappers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.27. `foreign_data_wrappers` {#INFOSCHEMA-FOREIGN-DATA-WRAPPERS}

`foreign_data_wrappers` 뷰에는 현재 데이터베이스에 정의된 모든 외부 데이터 래퍼가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 외부 데이터 래퍼만 표시됩니다.

**표 35.25. `foreign_data_wrappers` 열**

| 열 타입<br>설명 |
| --- |
| `foreign_data_wrapper_catalog sql_identifier`<br>외부 데이터 래퍼가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `foreign_data_wrapper_name sql_identifier`<br>외부 데이터 래퍼의 이름입니다 |
| `authorization_identifier sql_identifier`<br>외부 서버 소유자의 이름입니다 |
| `library_name character_data`<br>이 외부 데이터 래퍼를 구현하는 라이브러리의 파일 이름입니다 |
| `foreign_data_wrapper_language character_data`<br>이 외부 데이터 래퍼를 구현하는 데 사용된 언어입니다 |
