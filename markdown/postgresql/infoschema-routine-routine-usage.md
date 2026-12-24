<!-- 원문: https://www.postgresql.org/docs/19/infoschema-routine-routine-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.42. `routine_routine_usage` {#INFOSCHEMA-ROUTINE-ROUTINE-USAGE}

`routine_routine_usage` 뷰는 다른 (또는 같은) 함수나 프로시저가 SQL 본문이나 매개변수 기본값 표현식에서 사용하는 모든 함수나 프로시저를 식별합니다. (이는 따옴표로 묶지 않은 SQL 본문에서만 동작하며, 따옴표로 묶은 본문이나 다른 언어로 작성된 함수에서는 동작하지 않습니다.) 현재 활성화된 역할이 사용되는 함수를 소유한 경우에만 여기에 항목이 포함됩니다. (사용하는 함수에는 이러한 제한이 없습니다.)

열 이름이 루틴에 관한 다른 정보 스키마 뷰와 일관되지 않은 방식으로 사용되지만, 이 뷰에서 두 함수의 항목은 모두 루틴의 "특정" 이름을 가리킨다는 점에 유의하세요. 이는 잘못된 설계라고 할 수도 있지만 SQL 표준에 따른 것입니다. 특정 이름에 관한 자세한 내용은 [35.45절](infoschema-routines.md)을 참고하세요.

**표 35.40. `routine_routine_usage` 열**

| 열 타입<br>설명 |
| --- |
| `specific_catalog sql_identifier`<br>사용하는 함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `specific_schema sql_identifier`<br>사용하는 함수가 들어 있는 스키마의 이름입니다 |
| `specific_name sql_identifier`<br>사용하는 함수의 "특정 이름"입니다. |
| `routine_catalog sql_identifier`<br>첫 번째 함수가 사용하는 함수가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `routine_schema sql_identifier`<br>첫 번째 함수가 사용하는 함수가 들어 있는 스키마의 이름입니다 |
| `routine_name sql_identifier`<br>첫 번째 함수가 사용하는 함수의 "특정 이름"입니다. |
