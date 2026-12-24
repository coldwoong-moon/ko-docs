<!-- 원문: https://www.postgresql.org/docs/19/infoschema-element-types.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.24. `element_types` {#INFOSCHEMA-ELEMENT-TYPES}

`element_types` 뷰에는 배열 요소의 데이터 타입 디스크립터가 들어 있습니다. 테이블 열, 복합 타입 어트리뷰트, 도메인, 함수 매개변수, 함수 반환 값이 배열 타입으로 정의되면, 각각의 정보 스키마 뷰는 `data_type` 열에 `ARRAY`만 담습니다. 배열의 요소 타입에 관한 정보를 얻으려면 해당 뷰를 이 뷰와 조인할 수 있습니다. 예를 들어 테이블의 열을 데이터 타입 및 (해당하는 경우) 배열 요소 타입과 함께 표시하려면 다음과 같이 할 수 있습니다.

```sql
SELECT c.column_name, c.data_type, e.data_type AS element_type
FROM information_schema.columns c LEFT JOIN information_schema.element_types e
     ON ((c.table_catalog, c.table_schema, c.table_name, 'TABLE', c.dtd_identifier)
       = (e.object_catalog, e.object_schema, e.object_name, e.object_type, e.collection_type_identifier))
WHERE c.table_schema = '...' AND c.table_name = '...'
ORDER BY c.ordinal_position;
```

이 뷰에는 현재 사용자가 소유자이거나 어떤 권한을 가져서 접근할 수 있는 객체만 포함됩니다.

**표 35.22. `element_types` 열**

| 열 타입<br>설명 |
| --- |
| `object_catalog sql_identifier`<br>설명 대상 배열을 사용하는 객체가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `object_schema sql_identifier`<br>설명 대상 배열을 사용하는 객체가 들어 있는 스키마의 이름입니다 |
| `object_name sql_identifier`<br>설명 대상 배열을 사용하는 객체의 이름입니다 |
| `object_type character_data`<br>설명 대상 배열을 사용하는 객체의 유형입니다. `TABLE`(그 테이블의 열이 배열을 사용함), `USER-DEFINED TYPE`(그 복합 타입의 어트리뷰트가 배열을 사용함), `DOMAIN`(그 도메인이 배열을 사용함), `ROUTINE`(그 함수의 매개변수나 반환 데이터 타입이 배열을 사용함) 중 하나입니다. |
| `collection_type_identifier sql_identifier`<br>설명 대상 배열의 데이터 타입 디스크립터 식별자입니다. 이를 사용하여 다른 정보 스키마 뷰의 `dtd_identifier` 열과 조인합니다. |
| `data_type character_data`<br>내장 타입이면 배열 요소의 데이터 타입, 그 밖에는 `USER-DEFINED`입니다(이 경우 타입은 `udt_name`과 연관된 열에서 식별됩니다). |
| `character_maximum_length cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `character_octet_length cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `character_set_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `character_set_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `collation_catalog sql_identifier`<br>요소 타입의 콜레이션이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스). 기본값이거나 요소의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `collation_schema sql_identifier`<br>요소 타입의 콜레이션이 들어 있는 스키마의 이름입니다. 기본값이거나 요소의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `collation_name sql_identifier`<br>요소 타입의 콜레이션 이름입니다. 기본값이거나 요소의 데이터 타입에 콜레이션을 적용할 수 없으면 null입니다 |
| `numeric_precision cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_precision_radix cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `numeric_scale cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `datetime_precision cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `interval_type character_data`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `interval_precision cardinal_number`<br>이 정보는 PostgreSQL에서 배열 요소 데이터 타입에 적용되지 않으므로 항상 null입니다 |
| `udt_catalog sql_identifier`<br>요소의 데이터 타입이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>요소의 데이터 타입이 정의된 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>요소의 데이터 타입 이름입니다 |
| `scope_catalog sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_schema sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `scope_name sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `maximum_cardinality cardinal_number`<br>PostgreSQL에서 배열은 항상 최대 카디널리티가 무제한이므로 항상 null입니다 |
| `dtd_identifier sql_identifier`<br>요소의 데이터 타입 디스크립터 식별자입니다. 현재는 유용하지 않습니다. |
