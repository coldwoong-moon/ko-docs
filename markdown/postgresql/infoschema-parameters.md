<!-- 원문: https://www.postgresql.org/docs/19/infoschema-parameters.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.33. `parameters` {#INFOSCHEMA-PARAMETERS}

`parameters` 뷰에는 현재 데이터베이스에 있는 모든 함수의 매개변수(인수)에 관한 정보가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 함수만 표시됩니다.

**표 35.31. `parameters` 열**

| 열 타입<br>설명 |
| --- |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름(specific name)"입니다. 자세한 내용은 [35.45절](infoschema-routines.md)을 참고하세요. |
| `ordinal_position cardinal_number`<br>함수의 인수 목록에서 매개변수의 순서 위치입니다(1부터 시작) |
| `parameter_mode character_data`<br>입력 매개변수이면 `IN`, 출력 매개변수이면 `OUT`, 입출력 매개변수이면 `INOUT`입니다. |
| `is_result yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `as_locator yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `parameter_name sql_identifier`<br>매개변수의 이름이며, 매개변수에 이름이 없으면 null입니다 |
| `data_type character_data`<br>내장 타입이면 매개변수의 데이터 타입, 어떤 배열이면 `ARRAY`(이 경우 `element_types` 뷰를 참고하세요), 그 밖에는 `USER-DEFINED`입니다(이 경우 타입은 `udt_name`과 연관된 열에서 식별됩니다). |
| `character_maximum_length cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `character_octet_length cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_catalog sql_identifier`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `collation_schema sql_identifier`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `collation_name sql_identifier`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_precision cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_precision_radix cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_scale cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `datetime_precision cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `interval_type character_data`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `interval_precision cardinal_number`<br>이 정보는 PostgreSQL에서 매개변수 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `udt_catalog sql_identifier`<br>매개변수의 데이터 타입이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>매개변수의 데이터 타입이 정의된 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>매개변수의 데이터 타입 이름입니다 |
| `scope_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `maximum_cardinality cardinal_number`<br>PostgreSQL에서 배열은 항상 최대 카디널리티가 무제한이므로 항상 null입니다 |
| `dtd_identifier sql_identifier`<br>매개변수의 데이터 타입 디스크립터 식별자이며, 함수에 속하는 데이터 타입 디스크립터 사이에서 고유합니다. 이는 주로 이러한 식별자의 다른 인스턴스와 조인하는 데 유용합니다. (식별자의 구체적인 형식은 정의되어 있지 않으며, 앞으로의 버전에서 그대로 유지된다고 보장되지 않습니다.) |
| `parameter_default character_data`<br>매개변수의 기본값 표현식이며, 없거나 현재 활성화된 역할이 함수를 소유하지 않으면 null입니다. |
