<!-- 원문: https://www.postgresql.org/docs/19/infoschema-domains.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.23. `domains` {#INFOSCHEMA-DOMAINS}

`domains` 뷰에는 현재 데이터베이스에 정의된 모든 *도메인*이 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 도메인만 표시됩니다.

**표 35.21. `domains` 열**

| 열 타입<br>설명 |
| --- |
| `domain_catalog sql_identifier`<br>도메인이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `domain_schema sql_identifier`<br>도메인이 들어 있는 스키마의 이름입니다 |
| `domain_name sql_identifier`<br>도메인의 이름입니다 |
| `data_type character_data`<br>내장 타입이면 도메인의 데이터 타입, 어떤 배열이면 `ARRAY`(이 경우 `element_types` 뷰를 참고하세요), 그 밖에는 `USER-DEFINED`입니다(이 경우 타입은 `udt_name`과 연관된 열에서 식별됩니다). |
| `character_maximum_length cardinal_number`<br>도메인이 문자 또는 비트 문자열 타입이면 선언된 최대 길이입니다. 다른 모든 데이터 타입이거나 최대 길이가 선언되지 않았으면 null입니다. |
| `character_octet_length cardinal_number`<br>도메인이 문자 타입이면 데이텀의 가능한 최대 길이(옥텟, 즉 바이트 단위)입니다. 다른 모든 데이터 타입에서는 null입니다. 최대 옥텟 길이는 선언된 문자 최대 길이(위 참고)와 서버 인코딩에 따라 달라집니다. |
| `character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_catalog sql_identifier`<br>도메인의 콜레이션이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스). 기본값이거나 도메인의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `collation_schema sql_identifier`<br>도메인의 콜레이션이 들어 있는 스키마의 이름입니다. 기본값이거나 도메인의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `collation_name sql_identifier`<br>도메인의 콜레이션 이름입니다. 기본값이거나 도메인의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `numeric_precision cardinal_number`<br>도메인이 숫자 타입이면, 이 열에는 이 도메인에 대한 타입의 (선언되었거나 암묵적인) 정밀도가 들어 있습니다. 정밀도는 유효 자릿수를 나타냅니다. `numeric_precision_radix` 열에 지정된 대로 10진(기수 10) 또는 2진(기수 2)으로 표현될 수 있습니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `numeric_precision_radix cardinal_number`<br>도메인이 숫자 타입이면, 이 열은 `numeric_precision` 열과 `numeric_scale` 열의 값이 어떤 기수로 표현되는지 나타냅니다. 값은 2나 10입니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `numeric_scale cardinal_number`<br>도메인이 정확한 숫자 타입이면, 이 열에는 이 도메인에 대한 타입의 (선언되었거나 암묵적인) 스케일이 들어 있습니다. 스케일은 소수점 오른쪽의 유효 자릿수를 나타냅니다. `numeric_precision_radix` 열에 지정된 대로 10진(기수 10) 또는 2진(기수 2)으로 표현될 수 있습니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `datetime_precision cardinal_number`<br>`data_type`이 날짜, 시간, 타임스탬프, 간격 타입을 식별하면, 이 열에는 이 도메인에 대한 타입의 (선언되었거나 암묵적인) 소수 초 정밀도, 즉 초 값에서 소수점 뒤에 유지되는 10진 자릿수가 들어 있습니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `interval_type character_data`<br>`data_type`이 간격 타입을 식별하면, 이 열에는 이 도메인에 대해 간격이 포함하는 필드의 지정(예: `YEAR TO MONTH`, `DAY TO SECOND` 등)이 들어 있습니다. 필드 제한이 지정되지 않았거나(즉 간격이 모든 필드를 받아들이거나) 다른 모든 데이터 타입에서는 이 필드가 null입니다. |
| `interval_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다(간격 타입 도메인의 소수 초 정밀도는 `datetime_precision`을 참고하세요) |
| `domain_default character_data`<br>도메인의 기본값 표현식입니다 |
| `udt_catalog sql_identifier`<br>도메인 데이터 타입이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>도메인 데이터 타입이 정의된 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>도메인 데이터 타입의 이름입니다 |
| `scope_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `maximum_cardinality cardinal_number`<br>PostgreSQL에서 배열은 항상 최대 카디널리티가 무제한이므로 항상 null입니다 |
| `dtd_identifier sql_identifier`<br>도메인의 데이터 타입 디스크립터 식별자이며, 도메인에 속하는 데이터 타입 디스크립터 사이에서 고유합니다(도메인에는 데이터 타입 디스크립터가 하나만 있으므로 이는 자명합니다). 이는 주로 이러한 식별자의 다른 인스턴스와 조인하는 데 유용합니다. (식별자의 구체적인 형식은 정의되어 있지 않으며, 앞으로의 버전에서 그대로 유지된다고 보장되지 않습니다.) |
