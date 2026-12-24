<!-- 원문: https://www.postgresql.org/docs/19/infoschema-key-column-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.32. `key_column_usage` {#INFOSCHEMA-KEY-COLUMN-USAGE}

`key_column_usage` 뷰는 현재 데이터베이스에서 어떤 고유, 기본 키, 외래 키 제약 조건으로 제한되는 모든 열을 식별합니다. 체크 제약 조건은 이 뷰에 포함되지 않습니다. 현재 사용자가 소유자이거나 어떤 권한을 가져서 접근할 수 있는 열만 표시됩니다.

**표 35.30. `key_column_usage` 열**

| 열 타입<br>설명 |
| --- |
| `constraint_catalog sql_identifier`<br>제약 조건이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `constraint_schema sql_identifier`<br>제약 조건이 들어 있는 스키마의 이름입니다 |
| `constraint_name sql_identifier`<br>제약 조건의 이름입니다 |
| `table_catalog sql_identifier`<br>이 제약 조건으로 제한되는 열을 포함하는 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>이 제약 조건으로 제한되는 열을 포함하는 테이블이 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>이 제약 조건으로 제한되는 열이 들어 있는 테이블의 이름입니다 |
| `column_name sql_identifier`<br>이 제약 조건으로 제한되는 열의 이름입니다 |
| `ordinal_position cardinal_number`<br>제약 조건 키 안에서 열의 순서 위치입니다(1부터 시작) |
| `position_in_unique_constraint cardinal_number`<br>외래 키 제약 조건의 경우 참조되는 열이 그 고유 제약 조건 안에서 갖는 순서 위치입니다(1부터 시작). 그렇지 않으면 null입니다 |
