<!-- 원문: https://www.postgresql.org/docs/19/infoschema-triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.57. `triggers` {#INFOSCHEMA-TRIGGERS}

`triggers` 뷰에는 현재 데이터베이스에서 현재 사용자가 소유하거나 `SELECT` 이외의 어떤 권한을 가진 테이블과 뷰에 정의된 모든 트리거가 들어 있습니다.

**표 35.55. `triggers` 열**

| 열 타입<br>설명 |
| --- |
| `trigger_catalog sql_identifier`<br>트리거가 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `trigger_schema sql_identifier`<br>트리거가 들어 있는 스키마의 이름입니다 |
| `trigger_name sql_identifier`<br>트리거의 이름입니다 |
| `event_manipulation character_data`<br>트리거를 발생시키는 이벤트입니다(`INSERT`, `UPDATE` 또는 `DELETE`) |
| `event_object_catalog sql_identifier`<br>트리거가 정의된 테이블이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `event_object_schema sql_identifier`<br>트리거가 정의된 테이블이 들어 있는 스키마의 이름입니다 |
| `event_object_table sql_identifier`<br>트리거가 정의된 테이블의 이름입니다 |
| `action_order cardinal_number`<br>같은 `event_manipulation`, `action_timing`, `action_orientation`을 가진, 같은 테이블의 트리거 사이의 발생 순서입니다. PostgreSQL에서 트리거는 이름 순서로 발생하므로 이 열은 이를 반영합니다. |
| `action_condition character_data`<br>트리거의 `WHEN` 조건이며, 없으면 null입니다(현재 활성화된 역할이 테이블을 소유하지 않는 경우에도 null입니다) |
| `action_statement character_data`<br>트리거가 실행하는 문입니다(현재 항상 `EXECUTE FUNCTION function(...)`) |
| `action_orientation character_data`<br>트리거가 처리된 행마다 한 번 발생하는지 문마다 한 번 발생하는지를 식별합니다(`ROW` 또는 `STATEMENT`) |
| `action_timing character_data`<br>트리거가 발생하는 시점입니다(`BEFORE`, `AFTER` 또는 `INSTEAD OF`) |
| `action_reference_old_table sql_identifier`<br>"old" 전환 테이블의 이름이며, 없으면 null입니다 |
| `action_reference_new_table sql_identifier`<br>"new" 전환 테이블의 이름이며, 없으면 null입니다 |
| `action_reference_old_row sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `action_reference_new_row sql_identifier`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |
| `created time_stamp`<br>PostgreSQL에서 사용할 수 없는 기능에 적용됩니다 |

PostgreSQL의 트리거에는 정보 스키마의 표현에 영향을 주는, SQL 표준과 호환되지 않는 점이 두 가지 있습니다. 첫째, PostgreSQL에서 트리거 이름은 독립적인 스키마 객체가 아니라 각 테이블에 국한됩니다. 따라서 서로 다른 테이블에 속하기만 하면 한 스키마에 중복된 트리거 이름이 정의될 수 있습니다. (`trigger_catalog`와 `trigger_schema`는 실제로 트리거가 정의된 테이블에 속하는 값입니다.) 둘째, PostgreSQL에서는 트리거가 여러 이벤트에서 발생하도록 정의할 수 있지만(예: `ON INSERT OR UPDATE`) SQL 표준은 하나만 허용합니다. 트리거가 여러 이벤트에서 발생하도록 정의되면, 정보 스키마에서는 이벤트 유형마다 하나씩 여러 행으로 표현됩니다. 이 두 가지 문제의 결과로, `triggers` 뷰의 기본 키는 SQL 표준이 지정하는 `(trigger_catalog, trigger_schema, trigger_name)`이 아니라 실제로 `(trigger_catalog, trigger_schema, event_object_table, trigger_name, event_manipulation)`입니다. 그럼에도 SQL 표준에 맞는 방식으로 트리거를 정의하면(스키마 안에서 고유한 트리거 이름, 트리거마다 하나의 이벤트 유형만 사용) 이로 인한 영향을 받지 않습니다.

!!! note "Note"

    PostgreSQL 9.1 이전에는 이 뷰의 열 `action_timing`, `action_reference_old_table`, `action_reference_new_table`, `action_reference_old_row`, `action_reference_new_row`의 이름이 각각 `condition_timing`, `condition_reference_old_table`, `condition_reference_new_table`, `condition_reference_old_row`, `condition_reference_new_row`였습니다. 이는 SQL:1999 표준에서 붙인 이름이었습니다. 새 이름은 SQL:2003 이상을 따릅니다.
