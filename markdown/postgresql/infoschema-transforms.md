<!-- 원문: https://www.postgresql.org/docs/19/infoschema-transforms.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.55. `transforms` {#INFOSCHEMA-TRANSFORMS}

`transforms` 뷰에는 현재 데이터베이스에 정의된 트랜스폼에 관한 정보가 들어 있습니다. 더 정확히 말하면 트랜스폼에 들어 있는 각 함수("from SQL" 함수 또는 "to SQL" 함수)마다 하나의 행이 있습니다.

**표 35.53. `transforms` 열**

| 열 타입<br>설명 |
| --- |
| `udt_catalog sql_identifier`<br>트랜스폼의 대상 타입이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>트랜스폼의 대상 타입이 들어 있는 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>트랜스폼의 대상 타입 이름입니다 |
| `specific_catalog sql_identifier`<br>함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>함수의 "특정 이름(specific name)"입니다. 자세한 내용은 [35.45절](infoschema-routines.md)을 참고하세요. |
| `group_name sql_identifier`<br>SQL 표준에서는 트랜스폼을 "그룹"으로 정의하고 실행 시점에 그룹을 선택할 수 있습니다. PostgreSQL은 이를 지원하지 않습니다. 대신 트랜스폼은 언어에 특정됩니다. 절충안으로 이 필드에는 트랜스폼의 대상 언어가 들어 있습니다. |
| `transform_type character_data`<br>`FROM SQL` 또는 `TO SQL`입니다 |
