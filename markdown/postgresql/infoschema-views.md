<!-- 원문: https://www.postgresql.org/docs/19/infoschema-views.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.66. `views` {#INFOSCHEMA-VIEWS}

`views` 뷰에는 현재 데이터베이스에 정의된 모든 뷰가 들어 있습니다. 현재 사용자가 (소유자이거나 어떤 권한을 가져서) 접근할 수 있는 뷰만 표시됩니다.

**표 35.64. `views` 열**

| 열 타입<br>설명 |
| --- |
| `table_catalog sql_identifier`<br>뷰가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `table_schema sql_identifier`<br>뷰가 들어 있는 스키마의 이름입니다 |
| `table_name sql_identifier`<br>뷰의 이름입니다 |
| `view_definition character_data`<br>뷰를 정의하는 쿼리 표현식입니다(현재 활성화된 역할이 뷰를 소유하지 않으면 null) |
| `check_option character_data`<br>뷰에 `CHECK OPTION`이 정의되어 있으면 `CASCADED` 또는 `LOCAL`, 그렇지 않으면 `NONE`입니다 |
| `is_updatable yes_or_no`<br>뷰를 갱신할 수 있으면(`UPDATE`와 `DELETE`를 허용하면) `YES`, 그렇지 않으면 `NO`입니다 |
| `is_insertable_into yes_or_no`<br>뷰에 삽입할 수 있으면(`INSERT`를 허용하면) `YES`, 그렇지 않으면 `NO`입니다 |
| `is_trigger_updatable yes_or_no`<br>뷰에 `INSTEAD OF UPDATE` 트리거가 정의되어 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
| `is_trigger_deletable yes_or_no`<br>뷰에 `INSTEAD OF DELETE` 트리거가 정의되어 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
| `is_trigger_insertable_into yes_or_no`<br>뷰에 `INSTEAD OF INSERT` 트리거가 정의되어 있으면 `YES`, 그렇지 않으면 `NO`입니다 |
