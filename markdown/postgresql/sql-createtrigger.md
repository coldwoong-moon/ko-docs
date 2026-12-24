<!-- 원문: https://www.postgresql.org/docs/19/sql-createtrigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TRIGGER {#SQL-CREATETRIGGER}

CREATE TRIGGER: 새 트리거를 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] [ CONSTRAINT ] TRIGGER name { BEFORE | AFTER | INSTEAD OF } { event [ OR ... ] }
    ON table_name
    [ FROM referenced_table_name ]
    [ NOT DEFERRABLE | [ DEFERRABLE ] [ INITIALLY IMMEDIATE | INITIALLY DEFERRED ] ] [ ENFORCED ]
    [ REFERENCING { { OLD | NEW } TABLE [ AS ] transition_relation_name } [ ... ] ]
    [ FOR [ EACH ] { ROW | STATEMENT } ]
    [ WHEN ( condition ) ]
    EXECUTE { FUNCTION | PROCEDURE } function_name ( arguments )

where event can be one of:

    INSERT
    UPDATE [ OF column_name [, ... ] ]
    DELETE
    TRUNCATE
```

## 설명

`CREATE TRIGGER`는 새 트리거를 만듭니다. `CREATE OR REPLACE TRIGGER`는 새 트리거를 만들거나 기존 트리거를 교체합니다. 트리거는 지정한 테이블, 뷰, 외부 테이블과 연결되며, 그 테이블에 특정 작업이 수행될 때 지정한 함수 `function_name`을 실행합니다.

기존 트리거의 현재 정의를 교체하려면 기존 트리거의 이름과 부모 테이블을 지정하여 `CREATE OR REPLACE TRIGGER`를 사용하세요. 다른 모든 속성은 교체됩니다.

트리거는 행에 대한 작업을 시도하기 전(제약 조건을 검사하고 `INSERT`, `UPDATE`, `DELETE`를 시도하기 전), 작업이 완료된 후(제약 조건을 검사하고 `INSERT`, `UPDATE`, `DELETE`가 완료된 후), 또는 작업 대신(뷰에 대한 삽입, 갱신, 삭제의 경우) 실행되도록 지정할 수 있습니다. 트리거가 이벤트 전에 또는 이벤트 대신 실행되면, 트리거는 현재 행에 대한 작업을 건너뛰거나 삽입되는 행을 변경할 수 있습니다(`INSERT`와 `UPDATE` 작업에만 해당). 트리거가 이벤트 후에 실행되면, 다른 트리거의 효과를 포함한 모든 변경이 트리거에 "보입니다".

`FOR EACH ROW`로 표시된 트리거는 작업이 수정하는 모든 행마다 한 번씩 호출됩니다. 예를 들어 10개의 행에 영향을 주는 `DELETE`는 대상 릴레이션의 모든 `ON DELETE` 트리거를 삭제된 각 행마다 한 번씩, 즉 따로 10번 호출합니다. 반면 `FOR EACH STATEMENT`로 표시된 트리거는 작업이 수정하는 행의 수에 관계없이 주어진 작업마다 한 번만 실행됩니다(특히 0개의 행을 수정하는 작업도 해당하는 `FOR EACH STATEMENT` 트리거를 실행합니다).

트리거 이벤트 대신(`INSTEAD OF`) 실행되도록 지정한 트리거는 `FOR EACH ROW`로 표시해야 하며 뷰에만 정의할 수 있습니다. 뷰에 대한 `BEFORE`와 `AFTER` 트리거는 `FOR EACH STATEMENT`로 표시해야 합니다.

또한 `TRUNCATE`에 대해 실행되는 트리거를 정의할 수 있지만, `FOR EACH STATEMENT`만 가능합니다.

다음 표는 테이블, 뷰, 외부 테이블에 사용할 수 있는 트리거 유형을 요약합니다.

<a id="SUPPORTED-TRIGGER-TYPES"></a>

| 시점 | 이벤트 | 행 수준 | 문 수준 |
| --- | --- | --- | --- |
| `BEFORE` | `INSERT`/`UPDATE`/`DELETE` | 테이블과 외부 테이블 | 테이블, 뷰, 외부 테이블 |
| `BEFORE` | `TRUNCATE` | — | 테이블과 외부 테이블 |
| `AFTER` | `INSERT`/`UPDATE`/`DELETE` | 테이블과 외부 테이블 | 테이블, 뷰, 외부 테이블 |
| `AFTER` | `TRUNCATE` | — | 테이블과 외부 테이블 |
| `INSTEAD OF` | `INSERT`/`UPDATE`/`DELETE` | 뷰 | — |
| `INSTEAD OF` | `TRUNCATE` | — | — |

또한 트리거 정의에는 트리거를 실행해야 하는지 확인하기 위해 테스트할 불리언 `WHEN` 조건을 지정할 수 있습니다. 행 수준 트리거에서 `WHEN` 조건은 행의 열의 이전 값과 새 값을 검사할 수 있습니다. 문 수준 트리거도 `WHEN` 조건을 가질 수 있지만, 조건이 테이블의 값을 참조할 수 없으므로 이 기능은 문 수준 트리거에는 그다지 유용하지 않습니다.

같은 이벤트에 대해 같은 종류의 트리거가 여러 개 정의되어 있으면 이름의 알파벳순으로 실행됩니다.

`CONSTRAINT` 옵션을 지정하면 이 명령은 *제약 조건 트리거*를 만듭니다. 이는 [`SET CONSTRAINTS`](sql-set-constraints.md)를 사용하여 트리거 실행 시점을 조정할 수 있다는 점을 제외하면 일반 트리거와 같습니다. 제약 조건 트리거는 일반 테이블(외부 테이블 제외)에 대한 `AFTER ROW` 트리거여야 합니다. 트리거하는 이벤트를 일으킨 문이 끝날 때, 또는 그 문이 들어 있는 트랜잭션이 끝날 때 실행될 수 있습니다. 후자의 경우 *지연되었다*고 합니다. `SET CONSTRAINTS`를 사용하여 대기 중인 지연된 트리거 실행이 즉시 일어나도록 강제할 수도 있습니다. 제약 조건 트리거는 자신이 구현하는 제약 조건이 위반되면 예외를 발생시켜야 합니다.

`REFERENCING` 옵션은 현재 SQL 문이 삽입, 삭제, 수정한 모든 행을 포함하는 행 집합인 *전환 릴레이션*(transition relation)의 수집을 활성화합니다. 이 기능을 사용하면 트리거가 한 번에 한 행만이 아니라 문이 수행한 작업의 전체 모습을 볼 수 있습니다. 이 옵션은 일반 테이블(외부 테이블 제외)에 대한 `AFTER` 트리거에만 허용됩니다. 트리거는 제약 조건 트리거가 아니어야 합니다. 또한 트리거가 `UPDATE` 트리거이면 이 옵션을 사용할 때 `column_name` 목록을 지정하지 않아야 합니다. `OLD TABLE`은 한 번만 지정할 수 있으며 `UPDATE`나 `DELETE`에 대해 실행될 수 있는 트리거에만 지정할 수 있습니다. 이는 문이 갱신하거나 삭제한 모든 행의 *이전 이미지*(before-image)가 들어 있는 전환 릴레이션을 만듭니다. 마찬가지로 `NEW TABLE`은 한 번만 지정할 수 있으며 `UPDATE`나 `INSERT`에 대해 실행될 수 있는 트리거에만 지정할 수 있습니다. 이는 문이 갱신하거나 삽입한 모든 행의 *이후 이미지*(after-image)가 들어 있는 전환 릴레이션을 만듭니다.

`SELECT`는 어떤 행도 수정하지 않으므로 `SELECT` 트리거를 만들 수 없습니다. `SELECT` 트리거가 필요해 보이는 문제에는 규칙과 뷰가 쓸 만한 해결책이 될 수 있습니다.

트리거에 관한 자세한 정보는 [37장](triggers.md)을 참고하세요.

## 매개변수

`name`
:   새 트리거에 줄 이름입니다. 같은 테이블의 다른 모든 트리거의 이름과 달라야 합니다. 이름은 스키마로 한정할 수 없으며, 트리거는 그 테이블의 스키마를 상속합니다. 제약 조건 트리거의 경우, 이 이름은 `SET CONSTRAINTS`를 사용하여 트리거의 동작을 수정할 때 사용하는 이름이기도 합니다.

`BEFORE`
`AFTER`
`INSTEAD OF`
:   함수를 이벤트 전에 호출할지, 후에 호출할지, 또는 이벤트 대신 호출할지를 결정합니다. 제약 조건 트리거는 `AFTER`로만 지정할 수 있습니다.

`event`
:   `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE` 가운데 하나입니다. 이는 트리거를 실행할 이벤트를 지정합니다. 전환 릴레이션을 요청하는 경우를 제외하고 `OR`를 사용하여 여러 이벤트를 지정할 수 있습니다.

    `UPDATE` 이벤트의 경우 다음 구문을 사용하여 열 목록을 지정할 수 있습니다.

    ```text
    UPDATE OF column_name1 [, column_name2 ... ]
    ```

    트리거는 나열된 열 가운데 적어도 하나가 `UPDATE` 명령의 대상으로 언급되거나, 나열된 열 가운데 하나가 `UPDATE`의 대상인 열에 의존하는 생성된 열인 경우에만 실행됩니다.

    `INSTEAD OF UPDATE` 이벤트에는 열 목록이 허용되지 않습니다. 전환 릴레이션을 요청할 때도 열 목록을 지정할 수 없습니다.

`table_name`
:   트리거를 정의할 테이블, 뷰, 외부 테이블의 이름(선택적으로 스키마로 한정)입니다.

`referenced_table_name`
:   제약 조건이 참조하는 다른 테이블의 이름(스키마로 한정할 수 있음)입니다. 이 옵션은 외래 키 제약 조건에 사용되며 일반적인 용도로는 권장되지 않습니다. 제약 조건 트리거에만 지정할 수 있습니다.

`DEFERRABLE`
`NOT DEFERRABLE`
`INITIALLY IMMEDIATE`
`INITIALLY DEFERRED`
:   트리거의 기본 시점입니다. 이 제약 조건 옵션에 관한 자세한 내용은 [CREATE TABLE](sql-createtable.md) 문서를 참고하세요. 제약 조건 트리거에만 지정할 수 있습니다.

`ENFORCED`
:   이것은 의미 없는 단어입니다. 제약 조건 트리거는 항상 적용됩니다.

`REFERENCING`
:   이 키워드는 트리거하는 문의 전환 릴레이션에 접근할 수 있게 해 주는 하나 또는 두 개의 릴레이션 이름의 선언 바로 앞에 옵니다.

`OLD TABLE`
`NEW TABLE`
:   이 절은 뒤따르는 릴레이션 이름이 이전 이미지 전환 릴레이션의 이름인지 이후 이미지 전환 릴레이션의 이름인지를 나타냅니다.

`transition_relation_name`
:   이 전환 릴레이션에 대해 트리거 안에서 사용할 (한정되지 않은) 이름입니다.

`FOR EACH ROW`
`FOR EACH STATEMENT`
:   트리거 함수를 트리거 이벤트의 영향을 받는 모든 행마다 한 번씩 실행할지, 아니면 SQL 문마다 한 번만 실행할지 지정합니다. 둘 다 지정하지 않으면 `FOR EACH STATEMENT`가 기본값입니다. 제약 조건 트리거는 `FOR EACH ROW`로만 지정할 수 있습니다.

`condition`
:   트리거 함수를 실제로 실행할지 여부를 결정하는 불리언 표현식입니다. `WHEN`을 지정하면 `condition`이 `true`를 반환하는 경우에만 함수가 호출됩니다. `FOR EACH ROW` 트리거에서 `WHEN` 조건은 `OLD.column_name`이나 `NEW.column_name`을 써서 각각 이전 행 값과 새 행 값의 열을 참조할 수 있습니다. 물론 `INSERT` 트리거는 `OLD`를 참조할 수 없고 `DELETE` 트리거는 `NEW`를 참조할 수 없습니다.

    `INSTEAD OF` 트리거는 `WHEN` 조건을 지원하지 않습니다.

    현재 `WHEN` 표현식에는 서브쿼리가 들어 있을 수 없습니다.

    제약 조건 트리거의 경우 `WHEN` 조건의 평가는 지연되지 않고 행 갱신 작업이 수행된 직후에 일어난다는 점에 유의하세요. 조건이 true로 평가되지 않으면 트리거는 지연 실행을 위한 큐에 들어가지 않습니다.

`function_name`
:   인수를 받지 않고 `trigger` 타입을 반환하도록 선언된 사용자 제공 함수로, 트리거가 실행될 때 실행됩니다.

    `CREATE TRIGGER`의 구문에서 키워드 `FUNCTION`과 `PROCEDURE`는 동등하지만, 어느 경우든 참조되는 함수는 프로시저가 아니라 함수여야 합니다. 여기에서 키워드 `PROCEDURE`를 사용하는 것은 역사적인 것이며 더 이상 권장되지 않습니다.

`arguments`
:   트리거가 실행될 때 함수에 제공할 인수의 선택적 쉼표로 구분된 목록입니다. 인수는 리터럴 문자열 상수입니다. 단순한 이름과 숫자 상수도 여기에 쓸 수 있지만 모두 문자열로 변환됩니다. 함수 안에서 이 인수에 접근하는 방법은 트리거 함수의 구현 언어에 관한 설명을 확인하세요. 일반 함수 인수와 다를 수 있습니다.

## 참고 {#SQL-CREATETRIGGER-NOTES}

테이블에 트리거를 만들거나 교체하려면 사용자에게 테이블에 대한 `TRIGGER` 권한이 있어야 합니다. 트리거 함수에 대한 `EXECUTE` 권한도 있어야 합니다.

트리거를 제거하려면 [`DROP TRIGGER`](sql-droptrigger.md)를 사용하세요.

파티션된 테이블에 행 수준 트리거를 만들면 기존 파티션마다 동일한 "복제" 트리거가 만들어지며, 나중에 만들거나 연결하는 모든 파티션도 동일한 트리거를 갖습니다. 자식 파티션에 이름이 충돌하는 트리거가 이미 있으면 오류가 발생합니다. 단, `CREATE OR REPLACE TRIGGER`를 사용하면 그 트리거가 복제 트리거로 교체됩니다. 파티션을 부모에서 분리하면 그 파티션의 복제 트리거가 제거됩니다.

열별 트리거(`UPDATE OF column_name` 구문을 사용하여 정의한 트리거)는 그 열 가운데 하나라도 `UPDATE` 명령의 `SET` 목록에 대상으로 나열되면 실행됩니다. `BEFORE UPDATE` 트리거가 행의 내용에 가한 변경은 고려되지 않으므로, 트리거가 실행되지 않더라도 열의 값이 변경될 수 있습니다. 반대로 `UPDATE ... SET x = x ...`와 같은 명령은 열의 값이 변경되지 않더라도 열 `x`에 대한 트리거를 실행합니다.

`BEFORE` 트리거에서 `WHEN` 조건은 함수가 실행되거나 실행될 시점 직전에 평가되므로, `WHEN`을 사용하는 것은 트리거 함수의 시작 부분에서 같은 조건을 테스트하는 것과 실질적으로 다르지 않습니다. 특히 조건이 보는 `NEW` 행은 앞선 트리거가 수정했을 수도 있는 현재 값이라는 점에 유의하세요. 또한 `BEFORE` 트리거의 `WHEN` 조건은 `NEW` 행의 시스템 열(예: `ctid`)을 검사할 수 없습니다. 그 열들이 아직 설정되지 않았기 때문입니다.

`AFTER` 트리거에서 `WHEN` 조건은 행 갱신이 일어난 직후에 평가되며, 문이 끝날 때 트리거를 실행하기 위해 이벤트를 큐에 넣을지 여부를 결정합니다. 따라서 `AFTER` 트리거의 `WHEN` 조건이 true를 반환하지 않으면 이벤트를 큐에 넣을 필요도, 문이 끝날 때 행을 다시 가져올 필요도 없습니다. 많은 행을 수정하는 문에서 일부 행에 대해서만 트리거를 실행하면 되는 경우, 이는 상당한 속도 향상을 가져올 수 있습니다.

경우에 따라 단일 SQL 명령이 둘 이상의 종류의 트리거를 실행할 수 있습니다. 예를 들어 `ON CONFLICT DO UPDATE` 절이 있는 `INSERT`는 삽입 작업과 갱신 작업을 모두 일으킬 수 있으므로 필요에 따라 두 종류의 트리거를 모두 실행합니다. 트리거에 제공되는 전환 릴레이션은 해당 이벤트 유형에 고유합니다. 따라서 `INSERT` 트리거는 삽입된 행만 보고, `UPDATE` 트리거는 갱신된 행만 봅니다.

`ON UPDATE CASCADE`나 `ON DELETE SET NULL`과 같은 외래 키 적용 동작으로 인한 행 갱신이나 삭제는 그것을 일으킨 SQL 명령의 일부로 취급됩니다(그러한 동작은 절대 지연되지 않는다는 점에 유의하세요). 영향을 받는 테이블의 관련 트리거가 실행되므로, 이는 SQL 명령이 자신의 유형과 직접 일치하지 않는 트리거를 실행할 수 있는 또 다른 방법이 됩니다. 단순한 경우, 전환 릴레이션을 요청하는 트리거는 단일 원본 SQL 명령이 자신의 테이블에 일으킨 모든 변경을 단일 전환 릴레이션으로 보게 됩니다. 하지만 전환 릴레이션을 요청하는 `AFTER ROW` 트리거가 있으면 단일 SQL 명령이 유발하는 외래 키 적용 동작이 여러 단계로 나뉘고, 각 단계가 자체 전환 릴레이션을 갖게 되는 경우가 있습니다. 그러한 경우 존재하는 모든 문 수준 트리거는 전환 릴레이션 집합이 만들어질 때마다 한 번씩 실행되어, 트리거가 전환 릴레이션에서 영향을 받은 각 행을 정확히 한 번만 보도록 보장합니다.

뷰에 대한 문 수준 트리거는 뷰에 대한 동작을 행 수준 `INSTEAD OF` 트리거가 처리하는 경우에만 실행됩니다. 동작을 `INSTEAD` 규칙이 처리하면, 뷰를 언급하는 원래 문 대신 규칙이 내보내는 문이 실행되므로, 실행되는 트리거는 대체된 문에 언급된 테이블의 트리거입니다. 마찬가지로 뷰가 자동으로 갱신 가능하면, 문을 뷰의 기반 테이블에 대한 동작으로 자동으로 재작성하여 동작을 처리하므로, 기반 테이블의 문 수준 트리거가 실행됩니다.

파티션된 테이블이나 상속 자식이 있는 테이블을 수정하면 명시적으로 이름을 지정한 테이블에 연결된 문 수준 트리거는 실행되지만, 그 파티션이나 자식 테이블의 문 수준 트리거는 실행되지 않습니다. 반면 행 수준 트리거는 쿼리에 명시적으로 이름을 지정하지 않았더라도 영향을 받는 파티션이나 자식 테이블의 행에 대해 실행됩니다. 문 수준 트리거가 `REFERENCING` 절로 이름을 지정한 전환 릴레이션과 함께 정의되어 있으면, 영향을 받는 모든 파티션이나 자식 테이블의 행의 이전 이미지와 이후 이미지가 보입니다. 상속 자식의 경우 행 이미지에는 트리거가 연결된 테이블에 있는 열만 포함됩니다.

현재 전환 릴레이션이 있는 행 수준 트리거는 파티션이나 상속 자식 테이블에 정의할 수 없습니다. 또한 파티션된 테이블의 트리거는 `INSTEAD OF`일 수 없습니다.

현재 `OR REPLACE` 옵션은 제약 조건 트리거에서 지원되지 않습니다.

트리거의 테이블에 이미 갱신 동작을 수행한 트랜잭션 안에서 기존 트리거를 교체하는 것은 권장되지 않습니다. 이미 내려진 트리거 실행 결정이나 실행 결정의 일부는 다시 고려되지 않으므로 그 효과가 뜻밖일 수 있습니다.

직접 트리거 코드를 작성하지 않고도 일반적인 문제를 해결하는 데 사용할 수 있는 몇 가지 내장 트리거 함수가 있습니다. [9.30절](functions-trigger.md)을 참고하세요.

## 예제 {#SQL-CREATETRIGGER-EXAMPLES}

테이블 `accounts`의 행이 갱신되려고 할 때마다 함수 `check_account_update`를 실행하려면 다음과 같이 합니다.

```sql
CREATE TRIGGER check_update
    BEFORE UPDATE ON accounts
    FOR EACH ROW
    EXECUTE FUNCTION check_account_update();
```

열 `balance`가 `UPDATE` 명령의 대상으로 지정된 경우에만 함수를 실행하도록 그 트리거 정의를 수정하려면 다음과 같이 합니다.

```sql
CREATE OR REPLACE TRIGGER check_update
    BEFORE UPDATE OF balance ON accounts
    FOR EACH ROW
    EXECUTE FUNCTION check_account_update();
```

다음 형식은 열 `balance`의 값이 실제로 변경된 경우에만 함수를 실행합니다.

```sql
CREATE TRIGGER check_update
    BEFORE UPDATE ON accounts
    FOR EACH ROW
    WHEN (OLD.balance IS DISTINCT FROM NEW.balance)
    EXECUTE FUNCTION check_account_update();
```

`accounts`의 갱신을 기록하는 함수를 호출하되 무언가 변경된 경우에만 호출하려면 다음과 같이 합니다.

```sql
CREATE TRIGGER log_update
    AFTER UPDATE ON accounts
    FOR EACH ROW
    WHEN (OLD.* IS DISTINCT FROM NEW.*)
    EXECUTE FUNCTION log_account_update();
```

각 행에 대해 함수 `view_insert_row`를 실행하여 뷰의 기반이 되는 테이블에 행을 삽입하려면 다음과 같이 합니다.

```sql
CREATE TRIGGER view_insert
    INSTEAD OF INSERT ON my_view
    FOR EACH ROW
    EXECUTE FUNCTION view_insert_row();
```

각 문에 대해 함수 `check_transfer_balances_to_zero`를 실행하여 `transfer` 행들이 서로 상쇄되어 순액이 0이 되는지 확인하려면 다음과 같이 합니다.

```sql
CREATE TRIGGER transfer_insert
    AFTER INSERT ON transfer
    REFERENCING NEW TABLE AS inserted
    FOR EACH STATEMENT
    EXECUTE FUNCTION check_transfer_balances_to_zero();
```

각 행에 대해 함수 `check_matching_pairs`를 실행하여 일치하는 쌍에 대한 변경이 동시에(같은 문으로) 이루어지는지 확인하려면 다음과 같이 합니다.

```sql
CREATE TRIGGER paired_items_update
    AFTER UPDATE ON paired_items
    REFERENCING NEW TABLE AS newtab OLD TABLE AS oldtab
    FOR EACH ROW
    EXECUTE FUNCTION check_matching_pairs();
```

[37.4절](trigger-example.md)에는 C로 작성한 트리거 함수의 완전한 예제가 있습니다.

## 호환성 {#SQL-CREATETRIGGER-COMPATIBILITY}

PostgreSQL의 `CREATE TRIGGER` 문은 SQL 표준의 일부를 구현합니다. 현재 다음 기능이 빠져 있습니다.

-   `AFTER` 트리거의 전환 테이블 이름은 표준 방식대로 `REFERENCING` 절을 사용하여 지정하지만, `FOR EACH ROW` 트리거에서 사용하는 행 변수는 `REFERENCING` 절에 지정할 수 없습니다. 행 변수는 트리거 함수를 작성한 언어에 따라 달라지지만 한 언어에서는 고정된 방식으로 사용할 수 있습니다. 일부 언어는 사실상 `OLD ROW AS OLD NEW ROW AS NEW`가 들어 있는 `REFERENCING` 절이 있는 것처럼 동작합니다.

-   표준에서는 열별 `UPDATE` 트리거에 전환 테이블을 사용할 수 있지만, 그러면 전환 테이블에 보여야 하는 행의 집합이 트리거의 열 목록에 따라 달라집니다. 이는 현재 PostgreSQL에 구현되어 있지 않습니다.

-   PostgreSQL에서는 트리거되는 동작으로 사용자 정의 함수의 실행만 허용됩니다. 표준은 트리거되는 동작으로 `CREATE TABLE`과 같은 여러 다른 SQL 명령의 실행을 허용합니다. 원하는 명령을 실행하는 사용자 정의 함수를 만들면 이 제한을 어렵지 않게 우회할 수 있습니다.

SQL은 여러 트리거를 만든 시간 순서대로 실행해야 한다고 지정합니다. PostgreSQL은 이름 순서를 사용하며, 이 방식이 더 편리하다고 판단했습니다.

SQL은 연쇄 삭제에 대한 `BEFORE DELETE` 트리거가 연쇄 `DELETE`가 완료된 *후*에 실행된다고 지정합니다. PostgreSQL의 동작은 연쇄 삭제라 하더라도 `BEFORE DELETE`가 항상 삭제 동작 전에 실행되는 것입니다. 이 방식이 더 일관성 있다고 간주됩니다. 또한 참조 동작으로 인한 갱신 중에 `BEFORE` 트리거가 행을 수정하거나 갱신을 막는 경우에도 비표준 동작이 있습니다. 이로 인해 제약 조건이 위반되거나 참조 제약 조건을 지키지 않는 데이터가 저장될 수 있습니다.

`OR`를 사용하여 단일 트리거에 여러 동작을 지정하는 기능은 SQL 표준에 대한 PostgreSQL 확장입니다.

`TRUNCATE`에 대해 트리거를 실행하는 기능은 뷰에 문 수준 트리거를 정의하는 기능과 마찬가지로 SQL 표준에 대한 PostgreSQL 확장입니다.

`CREATE CONSTRAINT TRIGGER`는 SQL 표준에 대한 PostgreSQL 확장입니다. `OR REPLACE` 옵션도 마찬가지입니다.

## 함께 보기

-   [ALTER TRIGGER](sql-altertrigger.md)
-   [DROP TRIGGER](sql-droptrigger.md)
-   [CREATE FUNCTION](sql-createfunction.md)
-   [SET CONSTRAINTS](sql-set-constraints.md)
