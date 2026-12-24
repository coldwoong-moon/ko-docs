<!-- 원문: https://www.postgresql.org/docs/19/infoschema-triggered-update-columns.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.56. `triggered_update_columns` {#INFOSCHEMA-TRIGGERED-UPDATE-COLUMNS}

현재 데이터베이스에서 (`UPDATE OF column1, column2`와 같이) 열 목록을 지정하는 트리거에 대해, `triggered_update_columns` 뷰는 이러한 열을 식별합니다. 열 목록을 지정하지 않는 트리거는 이 뷰에 포함되지 않습니다. 현재 사용자가 소유하거나 `SELECT` 이외의 어떤 권한을 가진 열만 표시됩니다.

**표 35.54. `triggered_update_columns` 열**

| 열 타입<br>설명 |
| --- |
| `trigger_catalog sql_identifier`<br>트리거가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `trigger_schema sql_identifier`<br>트리거가 들어 있는 스키마의 이름입니다 |
| `trigger_name sql_identifier`<br>트리거의 이름입니다 |
| `event_object_catalog sql_identifier`<br>트리거가 정의된 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `event_object_schema sql_identifier`<br>트리거가 정의된 테이블이 들어 있는 스키마의 이름입니다 |
| `event_object_table sql_identifier`<br>트리거가 정의된 테이블의 이름입니다 |
| `event_object_column sql_identifier`<br>트리거가 정의된 열의 이름입니다 |
