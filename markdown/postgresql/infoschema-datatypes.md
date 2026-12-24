<!-- 원문: https://www.postgresql.org/docs/19/infoschema-datatypes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.2. 데이터 타입 {#INFOSCHEMA-DATATYPES}

정보 스키마 뷰의 열은 정보 스키마에 정의된 특별한 데이터 타입을 사용합니다. 이들은 일반 내장 타입에 대한 단순한 도메인으로 정의됩니다. 정보 스키마 밖의 작업에는 이 타입들을 사용하지 말아야 하지만, 애플리케이션이 정보 스키마에서 조회한다면 이 타입들에 대비해야 합니다.

이 타입들은 다음과 같습니다.

`cardinal_number`
:   음이 아닌 정수입니다.

`character_data`
:   (특정한 최대 길이가 없는) 문자열입니다.

`sql_identifier`
:   문자열입니다. 이 타입은 SQL 식별자에 사용되며, 다른 모든 종류의 텍스트 데이터에는 `character_data` 타입이 사용됩니다.

`time_stamp`
:   `timestamp with time zone` 타입에 대한 도메인입니다

`yes_or_no`
:   `YES`나 `NO`가 들어 있는 문자열 도메인입니다. 이는 정보 스키마에서 부울(참/거짓) 데이터를 나타내는 데 사용됩니다. (정보 스키마는 `boolean` 타입이 SQL 표준에 추가되기 전에 만들어졌으므로, 정보 스키마의 하위 호환성을 유지하려면 이 관례가 필요합니다.)

정보 스키마의 모든 열은 이 다섯 가지 타입 중 하나를 가집니다.
