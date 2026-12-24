<!-- 원문: https://www.postgresql.org/docs/19/infoschema-user-defined-types.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.60. `user_defined_types` {#INFOSCHEMA-USER-DEFINED-TYPES}

`user_defined_types` 뷰에는 현재 데이터베이스에 정의된 모든 복합 타입이 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 타입만 표시됩니다.

SQL에는 두 종류의 사용자 정의 타입이 있습니다. 구조적 타입(PostgreSQL에서는 복합 타입이라고도 함)과 고유 타입(distinct type, PostgreSQL에는 구현되지 않음)입니다. 앞으로의 변화에 대비하려면 `user_defined_type_category` 열을 사용하여 이들을 구별하세요. PostgreSQL 확장인 기본 타입과 열거형 같은 다른 사용자 정의 타입은 여기에 표시되지 않습니다. 도메인은 대신 [35.23절](infoschema-domains.md)을 참고하세요.

**표 35.58. `user_defined_types` 열**

| 열 타입<br>설명 |
| --- |
| `user_defined_type_catalog sql_identifier`<br>타입이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `user_defined_type_schema sql_identifier`<br>타입이 들어 있는 스키마의 이름입니다 |
| `user_defined_type_name sql_identifier`<br>타입의 이름입니다 |
| `user_defined_type_category character_data`<br>현재 항상 `STRUCTURED`입니다 |
| `is_instantiable yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `is_final yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `ordering_form character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `ordering_category character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `ordering_routine_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `ordering_routine_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `ordering_routine_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `reference_type character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `data_type character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_maximum_length cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_octet_length cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `numeric_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `numeric_precision_radix cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `numeric_scale cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `datetime_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `interval_type character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `interval_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `source_dtd_identifier sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `ref_dtd_identifier sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
