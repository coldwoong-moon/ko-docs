<!-- 원문: https://www.postgresql.org/docs/19/infoschema-sql-parts.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.50. `sql_parts` {#INFOSCHEMA-SQL-PARTS}

`sql_parts` 테이블에는 SQL 표준의 여러 부분 중 PostgreSQL이 지원하는 부분에 관한 정보가 들어 있습니다.

**표 35.48. `sql_parts` 열**

| 열 타입<br>설명 |
| --- |
| `feature_id character_data`<br>부분의 번호가 들어 있는 식별자 문자열입니다 |
| `feature_name character_data`<br>부분을 설명하는 이름입니다 |
| `is_supported yes_or_no`<br>현재 PostgreSQL 버전이 그 부분을 완전히 지원하면 `YES`, 그렇지 않으면 `NO`입니다 |
| `is_verified_by character_data`<br>PostgreSQL 개발 그룹은 기능 적합성에 대한 공식 테스트를 수행하지 않으므로 항상 null입니다 |
| `comments character_data`<br>부분의 지원 상태에 관한 설명이 있을 수 있습니다 |
