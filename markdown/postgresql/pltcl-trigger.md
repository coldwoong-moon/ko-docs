<!-- 원문: https://www.postgresql.org/docs/19/pltcl-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.6. PL/Tcl의 트리거 함수 {#PLTCL-TRIGGER}

트리거 함수를 PL/Tcl로 작성할 수 있습니다. PostgreSQL에서는 트리거로 호출할 함수를 인수가 없고 반환 타입이 `trigger`인 함수로 선언해야 합니다.

트리거 관리자의 정보는 다음 변수로 함수 본문에 전달됩니다.

`$TG_name`
:   `CREATE TRIGGER` 문에 있는 트리거의 이름입니다.

`$TG_relid`
:   트리거 함수를 호출하게 한 테이블의 객체 ID입니다.

`$TG_table_name`
:   트리거 함수를 호출하게 한 테이블의 이름입니다.

`$TG_table_schema`
:   트리거 함수를 호출하게 한 테이블의 스키마입니다.

`$TG_relatts`
:   앞에 빈 리스트 요소가 붙은, 테이블 열 이름의 Tcl 리스트입니다. 따라서 Tcl의 `lsearch` 명령으로 리스트에서 열 이름을 찾으면, PostgreSQL에서 관례적으로 열에 번호를 매기는 방식과 똑같이 첫 번째 열을 1로 시작하는 요소 번호가 반환됩니다. (삭제된 열의 위치에도 빈 리스트 요소가 나타나므로, 그 오른쪽에 있는 열의 속성 번호가 올바르게 됩니다.)

`$TG_when`
:   트리거 이벤트의 유형에 따라 문자열 `BEFORE`, `AFTER` 또는 `INSTEAD OF`입니다.

`$TG_level`
:   트리거 이벤트의 유형에 따라 문자열 `ROW` 또는 `STATEMENT`입니다.

`$TG_op`
:   트리거 이벤트의 유형에 따라 문자열 `INSERT`, `UPDATE`, `DELETE` 또는 `TRUNCATE`입니다.

`$NEW`
:   `INSERT`나 `UPDATE` 동작의 경우 새 테이블 행의 값이 들어 있는 연관 배열이며, `DELETE`의 경우 비어 있습니다. 배열은 열 이름으로 인덱싱됩니다. 널인 열은 배열에 나타나지 않습니다. 문 수준 트리거에서는 설정되지 않습니다.

`$OLD`
:   `UPDATE`나 `DELETE` 동작의 경우 이전 테이블 행의 값이 들어 있는 연관 배열이며, `INSERT`의 경우 비어 있습니다. 배열은 열 이름으로 인덱싱됩니다. 널인 열은 배열에 나타나지 않습니다. 문 수준 트리거에서는 설정되지 않습니다.

`$args`
:   `CREATE TRIGGER` 문에서 제공한 함수 인수의 Tcl 리스트입니다. 이 인수는 함수 본문에서 `$1` ... `$n`으로도 접근할 수 있습니다.

트리거 함수의 반환 값은 문자열 `OK`나 `SKIP` 중 하나이거나 열 이름/값 쌍의 리스트일 수 있습니다. 반환 값이 `OK`이면 트리거를 발생시킨 작업(`INSERT`/`UPDATE`/`DELETE`)이 정상적으로 진행됩니다. `SKIP`은 이 행에 대한 작업을 조용히 억제하도록 트리거 관리자에 지시합니다. 리스트가 반환되면 PL/Tcl이 수정된 행을 트리거 관리자에 반환하도록 지시합니다. 수정된 행의 내용은 리스트의 열 이름과 값으로 지정됩니다. 리스트에 언급되지 않은 열은 널로 설정됩니다. 수정된 행을 반환하는 것은 `$NEW`에 주어진 행 대신 수정된 행이 삽입되는 행 수준 `BEFORE INSERT` 또는 `UPDATE` 트리거나, 반환된 행이 `INSERT RETURNING` 또는 `UPDATE RETURNING` 절의 소스 데이터로 사용되는 행 수준 `INSTEAD OF INSERT` 또는 `UPDATE` 트리거에서만 의미가 있습니다. 행 수준 `BEFORE DELETE`나 `INSTEAD OF DELETE` 트리거에서 수정된 행을 반환하면 `OK`를 반환하는 것과 같은 효과가 있습니다. 즉 작업이 진행됩니다. 다른 모든 유형의 트리거에서는 트리거 반환 값이 무시됩니다.

!!! tip "Tip"

    결과 리스트는 `array get` Tcl 명령을 사용하여 수정된 튜플의 배열 표현에서 만들 수 있습니다.

다음은 테이블의 정수 값이 그 행에 수행된 갱신 횟수를 추적하도록 강제하는 간단한 트리거 함수 예입니다. 새로 삽입되는 행의 경우 값은 0으로 초기화된 다음 갱신 작업마다 증가합니다.

```sql
CREATE FUNCTION trigfunc_modcount() RETURNS trigger AS $$
    switch $TG_op {
        INSERT {
            set NEW($1) 0
        }
        UPDATE {
            set NEW($1) $OLD($1)
            incr NEW($1)
        }
        default {
            return OK
        }
    }
    return [array get NEW]
$$ LANGUAGE pltcl;

CREATE TABLE mytab (num integer, description text, modcnt integer);

CREATE TRIGGER trig_mytab_modcount BEFORE INSERT OR UPDATE ON mytab
    FOR EACH ROW EXECUTE FUNCTION trigfunc_modcount('modcnt');
```

트리거 함수 자체는 열 이름을 알지 못한다는 점에 주목하세요. 열 이름은 트리거 인수로 제공됩니다. 이렇게 하면 트리거 함수를 여러 테이블에 재사용할 수 있습니다.
