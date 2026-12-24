<!-- 원문: https://www.postgresql.org/docs/19/plpython-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.5. 트리거 함수 {#PLPYTHON-TRIGGER}

PL/Python을 사용하여 트리거 함수를 정의할 수 있습니다. PostgreSQL에서는 트리거로 호출할 함수를 인수가 없고 반환 타입이 `trigger`인 함수로 선언해야 합니다.

함수를 트리거로 사용하면 딕셔너리 `TD`에 트리거 관련 값이 들어 있습니다.

`TD["event"]`
:   이벤트가 문자열로 들어 있습니다. `INSERT`, `UPDATE`, `DELETE` 또는 `TRUNCATE`입니다.

`TD["when"]`
:   `BEFORE`, `AFTER`, `INSTEAD OF` 중 하나가 들어 있습니다.

`TD["level"]`
:   `ROW` 또는 `STATEMENT`가 들어 있습니다.

`TD["new"]`
`TD["old"]`
:   행 수준 트리거의 경우, 트리거 이벤트에 따라 이 필드 중 하나 또는 둘 다에 각각의 트리거 행이 들어 있습니다.

`TD["name"]`
:   트리거 이름이 들어 있습니다.

`TD["table_name"]`
:   트리거가 발생한 테이블의 이름이 들어 있습니다.

`TD["table_schema"]`
:   트리거가 발생한 테이블의 스키마가 들어 있습니다.

`TD["relid"]`
:   트리거가 발생한 테이블의 OID가 들어 있습니다.

`TD["args"]`
:   `CREATE TRIGGER` 명령에 인수가 포함되어 있으면 `TD["args"][0]`부터 `TD["args"][n-1]`까지에서 사용할 수 있습니다.

`TD["when"]`이 `BEFORE` 또는 `INSTEAD OF`이고 `TD["level"]`이 `ROW`이면, Python 함수에서 행이 수정되지 않았음을 나타내는 `None`이나 `"OK"`를 반환하거나, 이벤트를 중단하는 `"SKIP"`을 반환하거나, `TD["event"]`가 `INSERT` 또는 `UPDATE`인 경우 새 행을 수정했음을 나타내는 `"MODIFY"`를 반환할 수 있습니다. 그 외의 경우 반환 값은 무시됩니다.
