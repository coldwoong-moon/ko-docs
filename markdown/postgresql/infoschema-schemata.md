<!-- 원문: https://www.postgresql.org/docs/19/infoschema-schemata.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.46. `schemata` {#INFOSCHEMA-SCHEMATA}

`schemata` 뷰에는 현재 데이터베이스에서 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 모든 스키마가 들어 있습니다.

**표 35.44. `schemata` 열**

| 열 타입<br>설명 |
| --- |
| `catalog_name sql_identifier`<br>스키마가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `schema_name sql_identifier`<br>스키마의 이름입니다 |
| `schema_owner sql_identifier`<br>스키마 소유자의 이름입니다 |
| `default_character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `default_character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `default_character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `sql_path character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
