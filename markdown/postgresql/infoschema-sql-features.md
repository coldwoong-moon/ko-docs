<!-- 원문: https://www.postgresql.org/docs/19/infoschema-sql-features.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.48. `sql_features` {#INFOSCHEMA-SQL-FEATURES}

`sql_features` 테이블에는 SQL 표준에 정의된 형식적 기능 중 PostgreSQL이 지원하는 기능에 관한 정보가 들어 있습니다. 이는 [부록 D](https://www.postgresql.org/docs/19/features.html)에 제시된 것과 같은 정보입니다. 그곳에서 추가 배경 정보도 찾을 수 있습니다.

**표 35.46. `sql_features` 열**

| 열 타입<br>설명 |
| --- |
| `feature_id character_data`<br>기능의 식별자 문자열입니다 |
| `feature_name character_data`<br>기능을 설명하는 이름입니다 |
| `sub_feature_id character_data`<br>하위 기능의 식별자 문자열이며, 하위 기능이 아니면 길이가 0인 문자열입니다 |
| `sub_feature_name character_data`<br>하위 기능을 설명하는 이름이며, 하위 기능이 아니면 길이가 0인 문자열입니다 |
| `is_supported yes_or_no`<br>현재 PostgreSQL 버전이 기능을 완전히 지원하면 `YES`, 그렇지 않으면 `NO`입니다 |
| `is_verified_by character_data`<br>PostgreSQL 개발 그룹은 기능 적합성에 대한 공식 테스트를 수행하지 않으므로 항상 null입니다 |
| `comments character_data`<br>기능의 지원 상태에 관한 설명이 있을 수 있습니다 |
