<!-- 원문: https://www.postgresql.org/docs/19/infoschema-routines.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.45. `routines` {#INFOSCHEMA-ROUTINES}

`routines` 뷰에는 현재 데이터베이스의 모든 함수와 프로시저가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 함수와 프로시저만 표시됩니다.

**표 35.43. `routines` 열**

| 열 타입<br>설명 |
| --- |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름"입니다. 이는 함수의 실제 이름이 오버로딩되어 있더라도 스키마에서 함수를 고유하게 식별하는 이름입니다. 특정 이름의 형식은 정의되어 있지 않으며, 특정 루틴 이름의 다른 인스턴스와 비교하는 데만 사용해야 합니다. |
| `routine_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `routine_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `routine_name sql_identifier`<br>함수의 이름입니다(오버로딩된 경우 중복될 수 있습니다) |
| `routine_type character_data`<br>함수이면 `FUNCTION`, 프로시저이면 `PROCEDURE`입니다 |
| `module_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `module_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `module_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `udt_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `udt_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `udt_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `data_type character_data`<br>내장 타입이면 함수의 반환 데이터 타입, 어떤 배열이면 `ARRAY`(이 경우 `element_types` 뷰를 참고하세요), 그 밖에는 `USER-DEFINED`입니다(이 경우 타입은 `type_udt_name`과 연관된 열에서 식별됩니다). 프로시저에서는 null입니다. |
| `character_maximum_length cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `character_octet_length cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_catalog sql_identifier`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `collation_schema sql_identifier`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `collation_name sql_identifier`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_precision cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_precision_radix cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_scale cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `datetime_precision cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `interval_type character_data`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `interval_precision cardinal_number`<br>이 정보는 PostgreSQL에서 반환 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `type_udt_catalog sql_identifier`<br>함수의 반환 데이터 타입이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스). 프로시저에서는 null입니다. |
| `type_udt_schema sql_identifier`<br>함수의 반환 데이터 타입이 정의된 스키마의 이름입니다. 프로시저에서는 null입니다. |
| `type_udt_name sql_identifier`<br>함수의 반환 데이터 타입 이름입니다. 프로시저에서는 null입니다. |
| `scope_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `maximum_cardinality cardinal_number`<br>PostgreSQL에서 배열은 항상 최대 카디널리티가 무제한이므로 항상 null입니다 |
| `dtd_identifier sql_identifier`<br>이 함수의 반환 데이터 타입에 대한 데이터 타입 디스크립터 식별자이며, 함수에 속하는 데이터 타입 디스크립터 사이에서 고유합니다. 이는 주로 이러한 식별자의 다른 인스턴스와 조인하는 데 유용합니다. (식별자의 구체적인 형식은 정의되어 있지 않으며, 앞으로의 버전에서 그대로 유지된다고 보장되지 않습니다.) |
| `routine_body character_data`<br>함수가 SQL 함수이면 `SQL`, 그렇지 않으면 `EXTERNAL`입니다. |
| `routine_definition character_data`<br>함수의 소스 텍스트입니다(현재 활성화된 역할이 함수를 소유하지 않으면 null). (SQL 표준에 따르면 이 열은 `routine_body`가 `SQL`인 경우에만 적용되지만, PostgreSQL에서는 함수를 생성할 때 지정한 소스 텍스트가 무엇이든 들어 있습니다.) |
| `external_name character_data`<br>이 함수가 C 함수이면 함수의 외부 이름(링크 심볼)이고, 그렇지 않으면 null입니다. (결과적으로 `routine_definition`에 표시되는 것과 같은 값입니다.) |
| `external_language character_data`<br>함수를 작성한 언어입니다 |
| `parameter_style character_data`<br>항상 `GENERAL`입니다(SQL 표준은 다른 매개변수 스타일도 정의하지만 PostgreSQL에서는 사용할 수 없습니다.) |
| `is_deterministic yes_or_no`<br>함수가 immutable(SQL 표준에서는 deterministic이라고 함)로 선언되었으면 `YES`, 그렇지 않으면 `NO`입니다. (PostgreSQL에서 사용할 수 있는 다른 변동성 수준은 정보 스키마를 통해 쿼리할 수 없습니다.) |
| `sql_data_access character_data`<br>항상 `MODIFIES`이며, 이는 함수가 SQL 데이터를 수정할 가능성이 있음을 의미합니다. 이 정보는 PostgreSQL에서는 유용하지 않습니다. |
| `is_null_call yes_or_no`<br>인수 중 하나라도 null이면 함수가 자동으로 null을 반환하는 경우 `YES`, 그렇지 않으면 `NO`입니다. 프로시저에서는 null입니다. |
| `sql_path character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `schema_level_routine yes_or_no`<br>항상 `YES`입니다(반대는 사용자 정의 타입의 메서드이며, 이는 PostgreSQL에서 사용할 수 없는 기능입니다.) |
| `max_dynamic_result_sets cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `is_user_defined_cast yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `is_implicitly_invocable yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `security_type character_data`<br>함수가 현재 사용자의 권한으로 실행되면 `INVOKER`, 함수를 정의한 사용자의 권한으로 실행되면 `DEFINER`입니다. |
| `to_sql_specific_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `to_sql_specific_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `to_sql_specific_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `as_locator yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `created time_stamp`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `last_altered time_stamp`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `new_savepoint_level yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `is_udt_dependent yes_or_no`<br>현재 항상 `NO`입니다. 다른 값인 `YES`는 PostgreSQL에서 사용할 수 없는 기능에 적용됩니다. |
| `result_cast_from_data_type character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_as_locator yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_char_max_length cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_char_octet_length cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_char_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_char_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_char_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_collation_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_collation_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_collation_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_numeric_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_numeric_precision_radix cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_numeric_scale cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_datetime_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_interval_type character_data`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_interval_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_type_udt_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_type_udt_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_type_udt_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_scope_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_scope_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_scope_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_maximum_cardinality cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `result_cast_dtd_identifier sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
