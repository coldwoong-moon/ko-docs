<!-- 원문: https://www.postgresql.org/docs/19/sql-delete.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DELETE {#SQL-DELETE}

DELETE: 테이블의 행을 삭제합니다

## 개요

```text
[ WITH [ RECURSIVE ] with_query [, ...] ]
DELETE FROM [ ONLY ] table_name [ * ] [ [ AS ] alias ]
    [ USING from_item [, ...] ]
    [ WHERE condition | WHERE CURRENT OF cursor_name ]
    [ RETURNING [ WITH ( { OLD | NEW } AS output_alias [, ...] ) ]
                { * | output_expression [ [ AS ] output_name ] } [, ...] ]
```

## 설명

`DELETE`는 지정한 테이블에서 `WHERE` 절을 만족하는 행을 삭제합니다. `WHERE` 절이 없으면 테이블의 모든 행을 삭제하는 효과가 있습니다. 결과는 유효하지만 비어 있는 테이블입니다.

!!! tip "Tip"

    [`TRUNCATE`](sql-truncate.md)는 테이블에서 모든 행을 제거하는 더 빠른 메커니즘을 제공합니다.

데이터베이스의 다른 테이블에 들어 있는 정보를 사용하여 테이블의 행을 삭제하는 방법은 하위 SELECT를 사용하는 것과 `USING` 절에 추가 테이블을 지정하는 것의 두 가지입니다. 어느 기법이 더 적절한지는 구체적인 상황에 따라 다릅니다.

선택적 `RETURNING` 절은 `DELETE`가 실제로 삭제된 각 행을 기반으로 값을 계산하여 반환하게 합니다. 테이블의 열이나 `USING`에 언급된 다른 테이블의 열을 사용하는 모든 표현식을 계산할 수 있습니다. `RETURNING` 목록의 구문은 `SELECT` 출력 목록의 구문과 동일합니다.

테이블에서 삭제하려면 그 테이블에 대한 `DELETE` 권한이 있어야 하며, `USING` 절에 있거나 `condition`에서 값을 읽는 모든 테이블에 대한 `SELECT` 권한도 있어야 합니다.

## 매개변수

`with_query`
:   `WITH` 절을 사용하면 `DELETE` 쿼리에서 이름으로 참조할 수 있는 하나 이상의 서브쿼리를 지정할 수 있습니다. 자세한 내용은 [7.8절](queries-with.md)과 [SELECT](sql-select.md)를 참고하세요.

`table_name`
:   행을 삭제할 테이블의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 일치하는 행이 이름을 지정한 테이블에서만 삭제됩니다. `ONLY`를 지정하지 않으면 이름을 지정한 테이블을 상속하는 모든 테이블에서도 일치하는 행이 삭제됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다.

`alias`
:   대상 테이블의 대체 이름입니다. 별칭을 제공하면 테이블의 실제 이름은 완전히 가려집니다. 예를 들어 `DELETE FROM foo AS f`가 주어지면 `DELETE` 문의 나머지 부분에서는 이 테이블을 `foo`가 아니라 `f`로 참조해야 합니다.

`from_item`
:   다른 테이블의 열이 `WHERE` 조건에 나타날 수 있게 하는 테이블 표현식입니다. `SELECT` 문의 [`FROM`](sql-select.md#SQL-FROM) 절과 같은 구문을 사용합니다. 예를 들어 테이블 이름의 별칭을 지정할 수 있습니다. 자체 조인을 설정하려는 경우가 아니면 대상 테이블을 `from_item`으로 반복하지 마세요(자체 조인의 경우 `from_item`에 별칭과 함께 나타나야 합니다).

`condition`
:   `boolean` 타입의 값을 반환하는 표현식입니다. 이 표현식이 `true`를 반환하는 행만 삭제됩니다.

`cursor_name`
:   `WHERE CURRENT OF` 조건에 사용할 커서의 이름입니다. 삭제할 행은 이 커서에서 가장 최근에 가져온 행입니다. 커서는 `DELETE`의 대상 테이블에 대한 그룹화하지 않는 쿼리여야 합니다. `WHERE CURRENT OF`는 불리언 조건과 함께 지정할 수 없다는 점에 유의하세요. `WHERE CURRENT OF`와 함께 커서를 사용하는 방법에 관한 자세한 정보는 [DECLARE](sql-declare.md)를 참고하세요.

`output_alias`
:   `RETURNING` 목록에서 `OLD`나 `NEW` 행의 선택적 대체 이름입니다.

    기본적으로 `OLD.column_name`이나 `OLD.*`를 써서 대상 테이블의 이전 값을 반환하고, `NEW.column_name`이나 `NEW.*`를 써서 새 값을 반환할 수 있습니다. 별칭을 제공하면 이 이름들은 가려지며, 별칭을 사용하여 이전 행이나 새 행을 참조해야 합니다. 예를 들면 `RETURNING WITH (OLD AS o, NEW AS n) o.*, n.*`입니다.

`output_expression`
:   각 행이 삭제된 후 `DELETE` 명령이 계산하여 반환할 표현식입니다. 표현식에는 `table_name`으로 이름을 지정한 테이블이나 `USING`에 나열된 테이블의 모든 열 이름을 사용할 수 있습니다. 모든 열을 반환하려면 `*`를 쓰세요.

    열 이름이나 `*`를 `OLD`나 `NEW`, 또는 `OLD`나 `NEW`에 해당하는 `output_alias`로 한정하여 이전 값이나 새 값을 반환하게 할 수 있습니다. 한정하지 않은 열 이름이나 `*`, 또는 대상 테이블 이름이나 별칭으로 한정한 열 이름이나 `*`는 이전 값을 반환합니다.

    단순한 `DELETE`의 경우 모든 새 값은 `NULL`입니다. 하지만 `ON DELETE` 규칙으로 인해 대신 `INSERT`나 `UPDATE`가 실행되면 새 값이 `NULL`이 아닐 수 있습니다.

`output_name`
:   반환되는 열에 사용할 이름입니다.

## 출력

성공적으로 완료되면 `DELETE` 명령은 다음 형식의 명령 태그를 반환합니다.

```text
DELETE count
```

`count`는 삭제된 행의 수입니다. `BEFORE DELETE` 트리거가 삭제를 억제한 경우 이 수가 `condition`과 일치한 행의 수보다 적을 수 있다는 점에 유의하세요. `count`가 0이면 쿼리가 행을 삭제하지 않은 것입니다(이는 오류로 간주되지 않습니다).

`DELETE` 명령에 `RETURNING` 절이 들어 있으면, 결과는 명령이 삭제한 행에 대해 계산된, `RETURNING` 목록에 정의된 열과 값이 들어 있는 `SELECT` 문의 결과와 비슷합니다.

## 참고

PostgreSQL에서는 `USING` 절에 다른 테이블을 지정하여 `WHERE` 조건에서 다른 테이블의 열을 참조할 수 있습니다. 예를 들어 주어진 제작자가 제작한 모든 영화를 삭제하려면 다음과 같이 할 수 있습니다.

```sql
DELETE FROM films USING producers
  WHERE producer_id = producers.id AND producers.name = 'foo';
```

여기에서 본질적으로 일어나는 일은 `films`와 `producers`의 조인이며, 성공적으로 조인된 모든 `films` 행이 삭제 대상으로 표시됩니다. 이 구문은 표준이 아닙니다. 더 표준적인 방법은 다음과 같습니다.

```sql
DELETE FROM films
  WHERE producer_id IN (SELECT id FROM producers WHERE name = 'foo');
```

경우에 따라 조인 스타일이 하위 SELECT 스타일보다 작성하기 쉽거나 더 빠르게 실행됩니다.

## 예제

뮤지컬을 제외한 모든 영화를 삭제합니다.

```sql
DELETE FROM films WHERE kind <> 'Musical';
```

`films` 테이블을 비웁니다.

```sql
DELETE FROM films;
```

완료된 작업을 삭제하고 삭제된 행의 전체 세부 정보를 반환합니다.

```sql
DELETE FROM tasks WHERE status = 'DONE' RETURNING *;
```

커서 `c_tasks`가 현재 위치한 `tasks`의 행을 삭제합니다.

```sql
DELETE FROM tasks WHERE CURRENT OF c_tasks;
```

`DELETE`에는 `LIMIT` 절이 없지만, [`UPDATE` 문서](sql-update.md#UPDATE-LIMIT)에 설명된 것과 같은 방법을 사용하여 비슷한 효과를 얻을 수 있습니다.

```sql
WITH delete_batch AS (
  SELECT l.ctid FROM user_logs AS l
    WHERE l.status = 'archived'
    ORDER BY l.creation_date
    FOR UPDATE
    LIMIT 10000
)
DELETE FROM user_logs AS dl
  USING delete_batch AS del
  WHERE dl.ctid = del.ctid;
```

이러한 `ctid`의 사용은 쿼리를 반복하여 실행하므로 `ctid`가 변경되는 문제를 피할 수 있어서만 안전합니다.

## 호환성

이 명령은 SQL 표준을 따릅니다. 단, `USING`과 `RETURNING` 절은 PostgreSQL 확장이며, `DELETE`와 함께 `WITH`를 사용하는 기능도 마찬가지입니다.

## 함께 보기

-   [TRUNCATE](sql-truncate.md)
