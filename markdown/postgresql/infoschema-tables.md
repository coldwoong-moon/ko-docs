<!-- 원문: https://www.postgresql.org/docs/19/infoschema-tables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.54. `tables` {#INFOSCHEMA-TABLES}

`tables` 뷰에는 현재 데이터베이스에 정의된 모든 테이블과 뷰가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 테이블과 뷰만 표시됩니다.

**표 35.52. `tables` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `table_type character_data`<br>테이블의 유형입니다. 영구 기본 테이블(일반적인 테이블 유형)이면 `BASE TABLE`, 뷰이면 `VIEW`, 외부 테이블이면 `FOREIGN`, 임시 테이블이면 `LOCAL TEMPORARY`입니다 |
| `self_referencing_column_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `reference_generation character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `user_defined_type_catalog sql_identifier`<br>테이블이 타입 지정 테이블이면 기반 데이터 타입이 들어 있는 데이터베이스의 이름이고(항상 현재 데이터베이스), 그렇지 않으면 null입니다. |
| `user_defined_type_schema sql_identifier`<br>테이블이 타입 지정 테이블이면 기반 데이터 타입이 들어 있는 스키마의 이름이고, 그렇지 않으면 null입니다. |
| `user_defined_type_name sql_identifier`<br>테이블이 타입 지정 테이블이면 기반 데이터 타입의 이름이고, 그렇지 않으면 null입니다. |
| `is_insertable_into yes_or_no`<br>테이블에 삽입할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다(기본 테이블에는 항상 삽입할 수 있지만, 뷰는 반드시 그렇지는 않습니다.) |
| `is_typed yes_or_no`<br>테이블이 타입 지정 테이블이면 `YES`, 그렇지 않으면 `NO`입니다 |
| `commit_action character_data`<br>아직 구현되지 않았습니다 |
