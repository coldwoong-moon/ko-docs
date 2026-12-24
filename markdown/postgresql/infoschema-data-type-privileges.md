<!-- 원문: https://www.postgresql.org/docs/19/infoschema-data-type-privileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.20. `data_type_privileges` {#INFOSCHEMA-DATA-TYPE-PRIVILEGES}

`data_type_privileges` 뷰는 현재 사용자가 설명 대상 객체의 소유자이거나 그 객체에 대한 어떤 권한을 가져서 접근할 수 있는 모든 데이터 타입 디스크립터를 식별합니다. 데이터 타입 디스크립터는 테이블 열, 도메인, 함수의 정의에서 (매개변수나 반환 타입으로) 데이터 타입을 사용할 때마다 생성되며, 그 경우에 데이터 타입이 어떻게 사용되는지에 관한 일부 정보(예를 들어 해당하는 경우 선언된 최대 길이)를 저장합니다. 각 데이터 타입 디스크립터에는 하나의 객체(테이블, 도메인, 함수)에 할당된 데이터 타입 디스크립터 식별자 사이에서 고유한 임의의 식별자가 할당됩니다. 이 뷰는 아마 애플리케이션에는 유용하지 않겠지만, 정보 스키마의 다른 일부 뷰를 정의하는 데 사용됩니다.

**표 35.18. `data_type_privileges` 열**

| 열 타입<br>설명 |
| --- |
| `object_catalog sql_identifier`<br>설명 대상 객체가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `object_schema sql_identifier`<br>설명 대상 객체가 들어 있는 스키마의 이름입니다 |
| `object_name sql_identifier`<br>설명 대상 객체의 이름입니다 |
| `object_type character_data`<br>설명 대상 객체의 유형입니다. `TABLE`(데이터 타입 디스크립터가 그 테이블의 열에 속함), `DOMAIN`(데이터 타입 디스크립터가 그 도메인에 속함), `ROUTINE`(데이터 타입 디스크립터가 그 함수의 매개변수나 반환 데이터 타입에 속함) 중 하나입니다. |
| `dtd_identifier sql_identifier`<br>데이터 타입 디스크립터의 식별자이며, 같은 객체의 데이터 타입 디스크립터 사이에서 고유합니다. |
