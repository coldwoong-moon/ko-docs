<!-- 원문: https://www.postgresql.org/docs/19/infoschema-columns.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.17. `columns` {#INFOSCHEMA-COLUMNS}

`columns` 뷰에는 데이터베이스의 모든 테이블 열(또는 뷰 열)에 관한 정보가 들어 있습니다. 시스템 열(`ctid` 등)은 포함되지 않습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 열만 표시됩니다.

**표 35.15. `columns` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>테이블의 이름입니다 |
| `column_name sql_identifier`<br>열의 이름입니다 |
| `ordinal_position cardinal_number`<br>테이블 안에서 열의 순서 위치입니다(1부터 시작) |
| `column_default character_data`<br>열의 기본값 표현식입니다 |
| `is_nullable yes_or_no`<br>열이 null을 허용할 가능성이 있으면 `YES`, null을 허용하지 않는 것으로 알려져 있으면 `NO`입니다. not-null 제약 조건은 열이 null을 허용하지 않는 것으로 알려질 수 있는 한 가지 방법이지만 다른 방법도 있을 수 있습니다. |
| `data_type character_data`<br>내장 타입이면 열의 데이터 타입, 어떤 배열이면 `ARRAY`(이 경우 `element_types` 뷰를 참고하세요), 그 밖에는 `USER-DEFINED`입니다(이 경우 타입은 `udt_name`과 연관된 열에서 식별됩니다). 열이 도메인에 기반하면 이 열은 도메인의 기반 타입을 나타냅니다(그리고 도메인은 `domain_name`과 연관된 열에서 식별됩니다). |
| `character_maximum_length cardinal_number`<br>`data_type`이 문자 또는 비트 문자열 타입을 식별하면 선언된 최대 길이입니다. 다른 모든 데이터 타입이거나 최대 길이가 선언되지 않았으면 null입니다. |
| `character_octet_length cardinal_number`<br>`data_type`이 문자 타입을 식별하면 데이텀의 가능한 최대 길이(옥텟, 즉 바이트 단위)입니다. 다른 모든 데이터 타입에서는 null입니다. 최대 옥텟 길이는 선언된 문자 최대 길이(위 참고)와 서버 인코딩에 따라 다릅니다. |
| `numeric_precision cardinal_number`<br>`data_type`이 숫자 타입을 식별하면, 이 열에는 이 열에 대한 타입의 (선언되었거나 암묵적인) 정밀도가 들어 있습니다. 정밀도는 유효 자릿수를 나타냅니다. `numeric_precision_radix` 열에 지정된 대로 10진(기수 10) 또는 2진(기수 2)으로 표현될 수 있습니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `numeric_precision_radix cardinal_number`<br>`data_type`이 숫자 타입을 식별하면, 이 열은 `numeric_precision` 열과 `numeric_scale` 열의 값이 어떤 기수로 표현되는지 나타냅니다. 값은 2나 10입니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `numeric_scale cardinal_number`<br>`data_type`이 정확한 숫자 타입을 식별하면, 이 열에는 이 열에 대한 타입의 (선언되었거나 암묵적인) 스케일이 들어 있습니다. 스케일은 소수점 오른쪽의 유효 자릿수를 나타냅니다. `numeric_precision_radix` 열에 지정된 대로 10진(기수 10) 또는 2진(기수 2)으로 표현될 수 있습니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `datetime_precision cardinal_number`<br>`data_type`이 날짜, 시간, 타임스탬프, 간격 타입을 식별하면, 이 열에는 이 열에 대한 타입의 (선언되었거나 암묵적인) 소수 초 정밀도, 즉 초 값에서 소수점 뒤에 유지되는 10진 자릿수가 들어 있습니다. 다른 모든 데이터 타입에서는 이 열이 null입니다. |
| `interval_type character_data`<br>`data_type`이 간격 타입을 식별하면, 이 열에는 이 열에 대해 간격이 포함하는 필드의 지정(예: `YEAR TO MONTH`, `DAY TO SECOND` 등)이 들어 있습니다. 필드 제한이 지정되지 않았거나(즉 간격이 모든 필드를 받아들이거나) 다른 모든 데이터 타입에서는 이 필드가 null입니다. |
| `interval_precision cardinal_number`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다(간격 타입 열의 소수 초 정밀도는 `datetime_precision`을 참고하세요) |
| `character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_catalog sql_identifier`<br>열의 콜레이션이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스). 기본값이거나 열의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `collation_schema sql_identifier`<br>열의 콜레이션이 들어 있는 스키마의 이름입니다. 기본값이거나 열의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `collation_name sql_identifier`<br>열의 콜레이션 이름입니다. 기본값이거나 열의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `domain_catalog sql_identifier`<br>열이 도메인 타입이면 도메인이 정의된 데이터베이스의 이름이고(항상 현재 데이터베이스), 그렇지 않으면 null입니다. |
| `domain_schema sql_identifier`<br>열이 도메인 타입이면 도메인이 정의된 스키마의 이름이고, 그렇지 않으면 null입니다. |
| `domain_name sql_identifier`<br>열이 도메인 타입이면 도메인의 이름이고, 그렇지 않으면 null입니다. |
| `udt_catalog sql_identifier`<br>열 데이터 타입(해당하는 경우 도메인의 기반 타입)이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>열 데이터 타입(해당하는 경우 도메인의 기반 타입)이 정의된 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>열 데이터 타입(해당하는 경우 도메인의 기반 타입)의 이름입니다 |
| `scope_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `maximum_cardinality cardinal_number`<br>PostgreSQL에서 배열은 항상 최대 카디널리티가 무제한이므로 항상 null입니다 |
| `dtd_identifier sql_identifier`<br>열의 데이터 타입 디스크립터 식별자이며, 테이블에 속하는 데이터 타입 디스크립터 사이에서 고유합니다. 이는 주로 이러한 식별자의 다른 인스턴스와 조인하는 데 유용합니다. (식별자의 구체적인 형식은 정의되어 있지 않으며, 앞으로의 버전에서 그대로 유지된다고 보장되지 않습니다.) |
| `is_self_referencing yes_or_no`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `is_identity yes_or_no`<br>열이 식별 열이면 `YES`, 그렇지 않으면 `NO`입니다. |
| `identity_generation character_data`<br>열이 식별 열이면 열의 정의를 반영하는 `ALWAYS` 또는 `BY DEFAULT`입니다. |
| `identity_start character_data`<br>열이 식별 열이면 내부 시퀀스의 시작 값이고, 그렇지 않으면 null입니다. |
| `identity_increment character_data`<br>열이 식별 열이면 내부 시퀀스의 증분이고, 그렇지 않으면 null입니다. |
| `identity_maximum character_data`<br>열이 식별 열이면 내부 시퀀스의 최댓값이고, 그렇지 않으면 null입니다. |
| `identity_minimum character_data`<br>열이 식별 열이면 내부 시퀀스의 최솟값이고, 그렇지 않으면 null입니다. |
| `identity_cycle yes_or_no`<br>열이 식별 열이면 내부 시퀀스가 순환하는 경우 `YES`, 순환하지 않는 경우 `NO`이고, 식별 열이 아니면 null입니다. |
| `is_generated character_data`<br>열이 생성된 열이면 `ALWAYS`, 그렇지 않으면 `NEVER`입니다. |
| `generation_expression character_data`<br>열이 생성된 열이면 생성 표현식이고, 그렇지 않으면 null입니다. |
| `is_updatable yes_or_no`<br>열을 갱신할 수 있으면 `YES`, 그렇지 않으면 `NO`입니다(기본 테이블의 열은 항상 갱신할 수 있지만, 뷰의 열은 반드시 그렇지는 않습니다) |

SQL에서는 데이터 타입을 다양한 방법으로 정의할 수 있고 PostgreSQL에는 데이터 타입을 정의하는 추가 방법이 있으므로, 정보 스키마에서 이들을 표현하는 것은 다소 어려울 수 있습니다. `data_type` 열은 열의 기반이 되는 내장 타입을 식별하기 위한 것입니다. PostgreSQL에서 이는 타입이 시스템 카탈로그 스키마 `pg_catalog`에 정의되어 있음을 의미합니다. 이 열은 애플리케이션이 잘 알려진 내장 타입을 특별하게 처리할 수 있는 경우(예를 들어 숫자 타입의 형식을 다르게 지정하거나 정밀도 열의 데이터를 사용하는 경우) 유용할 수 있습니다. `udt_name`, `udt_schema`, `udt_catalog` 열은 열이 도메인에 기반하더라도 항상 열의 기반 데이터 타입을 식별합니다. (PostgreSQL은 내장 타입을 사용자 정의 타입처럼 취급하므로 내장 타입도 여기에 나타납니다. 이는 SQL 표준에 대한 확장입니다.) 애플리케이션이 타입에 따라 데이터를 다르게 처리하려면 이 열들을 사용해야 합니다. 이 경우 열이 실제로 도메인에 기반하는지는 중요하지 않기 때문입니다. 열이 도메인에 기반하면 도메인의 식별 정보는 `domain_name`, `domain_schema`, `domain_catalog` 열에 저장됩니다. 열을 연관된 데이터 타입과 짝짓고 도메인을 별도의 타입으로 취급하려면 `coalesce(domain_name, udt_name)` 등과 같이 작성할 수 있습니다.
