<!-- 원문: https://www.postgresql.org/docs/19/infoschema-sequences.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.47. `sequences` {#INFOSCHEMA-SEQUENCES}

`sequences` 뷰에는 현재 데이터베이스에 정의된 모든 시퀀스가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 시퀀스만 표시됩니다.

**표 35.45. `sequences` 열**

| 열 타입<br>설명 |
| --- |
| `sequence_catalog sql_identifier`<br>시퀀스가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `sequence_schema sql_identifier`<br>시퀀스가 들어 있는 스키마의 이름입니다 |
| `sequence_name sql_identifier`<br>시퀀스의 이름입니다 |
| `data_type character_data`<br>시퀀스의 데이터 타입입니다. |
| `numeric_precision cardinal_number`<br>이 열에는 시퀀스 데이터 타입(위 참고)의 (선언되었거나 암묵적인) 정밀도가 들어 있습니다. 정밀도는 유효 자릿수를 나타냅니다. `numeric_precision_radix` 열에 지정된 대로 10진(기수 10) 또는 2진(기수 2)으로 표현될 수 있습니다. |
| `numeric_precision_radix cardinal_number`<br>이 열은 `numeric_precision` 열과 `numeric_scale` 열의 값이 어떤 기수로 표현되는지 나타냅니다. 값은 2나 10입니다. |
| `numeric_scale cardinal_number`<br>이 열에는 시퀀스 데이터 타입(위 참고)의 (선언되었거나 암묵적인) 스케일이 들어 있습니다. 스케일은 소수점 오른쪽의 유효 자릿수를 나타냅니다. `numeric_precision_radix` 열에 지정된 대로 10진(기수 10) 또는 2진(기수 2)으로 표현될 수 있습니다. |
| `start_value character_data`<br>시퀀스의 시작 값입니다 |
| `minimum_value character_data`<br>시퀀스의 최솟값입니다 |
| `maximum_value character_data`<br>시퀀스의 최댓값입니다 |
| `increment character_data`<br>시퀀스의 증분입니다 |
| `cycle_option yes_or_no`<br>시퀀스가 순환하면 `YES`, 그렇지 않으면 `NO`입니다 |

SQL 표준에 따라 시작 값, 최솟값, 최댓값, 증분 값은 문자열로 반환된다는 점에 유의하세요.
