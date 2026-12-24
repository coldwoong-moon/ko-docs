<!-- 원문: https://www.postgresql.org/docs/19/sql-update.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# UPDATE {#SQL-UPDATE}

UPDATE: 테이블의 행을 갱신합니다

## 개요

```text
[ WITH [ RECURSIVE ] with_query [, ...] ]
UPDATE [ ONLY ] table_name [ * ] [ [ AS ] alias ]
    SET { column_name = { expression | DEFAULT } |
          ( column_name [, ...] ) = [ ROW ] ( { expression | DEFAULT } [, ...] ) |
          ( column_name [, ...] ) = ( sub-SELECT )
        } [, ...]
    [ FROM from_item [, ...] ]
    [ WHERE condition | WHERE CURRENT OF cursor_name ]
    [ RETURNING [ WITH ( { OLD | NEW } AS output_alias [, ...] ) ]
                { * | output_expression [ [ AS ] output_name ] } [, ...] ]
```

## 설명

`UPDATE`는 조건을 만족하는 모든 행에서 지정한 열의 값을 변경합니다. `SET` 절에는 수정할 열만 언급하면 됩니다. 명시적으로 수정하지 않은 열은 이전 값을 유지합니다.

데이터베이스의 다른 테이블에 들어 있는 정보를 사용하여 테이블을 수정하는 방법은 하위 SELECT를 사용하는 것과 `FROM` 절에 추가 테이블을 지정하는 것의 두 가지입니다. 어느 기법이 더 적절한지는 구체적인 상황에 따라 다릅니다.

선택적 `RETURNING` 절은 `UPDATE`가 실제로 갱신된 각 행을 기반으로 값을 계산하여 반환하게 합니다. 테이블의 열이나 `FROM`에 언급된 다른 테이블의 열을 사용하는 모든 표현식을 계산할 수 있습니다. 기본적으로 테이블 열의 새(갱신 후) 값을 사용하지만, 이전(갱신 전) 값을 요청할 수도 있습니다. `RETURNING` 목록의 구문은 `SELECT` 출력 목록의 구문과 동일합니다.

테이블에 대한, 또는 적어도 갱신하도록 나열된 열에 대한 `UPDATE` 권한이 있어야 합니다. 또한 `expressions`나 `condition`에서 값을 읽는 모든 열에 대한 `SELECT` 권한이 있어야 합니다.

## 매개변수

`with_query`
:   `WITH` 절을 사용하면 `UPDATE` 쿼리에서 이름으로 참조할 수 있는 하나 이상의 서브쿼리를 지정할 수 있습니다. 자세한 내용은 [7.8절](queries-with.md)과 [SELECT](sql-select.md)를 참고하세요.

`table_name`
:   갱신할 테이블의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 일치하는 행이 이름을 지정한 테이블에서만 갱신됩니다. `ONLY`를 지정하지 않으면 이름을 지정한 테이블을 상속하는 모든 테이블에서도 일치하는 행이 갱신됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다.

`alias`
:   대상 테이블의 대체 이름입니다. 별칭을 제공하면 테이블의 실제 이름은 완전히 가려집니다. 예를 들어 `UPDATE foo AS f`가 주어지면 `UPDATE` 문의 나머지 부분에서는 이 테이블을 `foo`가 아니라 `f`로 참조해야 합니다.

`column_name`
:   `table_name`으로 이름을 지정한 테이블의 열 이름입니다. 필요하면 열 이름을 하위 필드 이름이나 배열 첨자로 한정할 수 있습니다. 대상 열 지정에 테이블 이름을 포함하지 마세요. 예를 들어 `UPDATE table_name SET table_name.col = 1`은 유효하지 않습니다.

`expression`
:   열에 할당할 표현식입니다. 표현식에는 이 열과 테이블의 다른 열의 이전 값을 사용할 수 있습니다.

`DEFAULT`
:   열을 기본값으로 설정합니다(특정 기본 표현식이 할당되지 않았으면 NULL). 식별 열은 연결된 시퀀스가 생성한 새 값으로 설정됩니다. 생성된 열의 경우 이를 지정하는 것이 허용되지만, 단지 생성 표현식에서 열을 계산하는 일반적인 동작을 지정할 뿐입니다.

`sub-SELECT`
:   바로 앞의 괄호로 묶은 열 목록에 나열된 것과 같은 수의 출력 열을 생성하는 `SELECT` 서브쿼리입니다. 서브쿼리는 실행될 때 행을 하나 넘게 산출하지 않아야 합니다. 행을 하나 산출하면 그 열 값이 대상 열에 할당되고, 행을 산출하지 않으면 대상 열에 NULL 값이 할당됩니다. 서브쿼리는 갱신되는 테이블의 현재 행의 이전 값을 참조할 수 있습니다.

`from_item`
:   다른 테이블의 열이 `WHERE` 조건과 갱신 표현식에 나타날 수 있게 하는 테이블 표현식입니다. `SELECT` 문의 [`FROM`](sql-select.md#SQL-FROM) 절과 같은 구문을 사용합니다. 예를 들어 테이블 이름의 별칭을 지정할 수 있습니다. 자체 조인을 의도하는 경우가 아니면 대상 테이블을 `from_item`으로 반복하지 마세요(자체 조인의 경우 `from_item`에 별칭과 함께 나타나야 합니다).

`condition`
:   `boolean` 타입의 값을 반환하는 표현식입니다. 이 표현식이 `true`를 반환하는 행만 갱신됩니다.

`cursor_name`
:   `WHERE CURRENT OF` 조건에 사용할 커서의 이름입니다. 갱신할 행은 이 커서에서 가장 최근에 가져온 행입니다. 커서는 `UPDATE`의 대상 테이블에 대한 그룹화하지 않는 쿼리여야 합니다. `WHERE CURRENT OF`는 불리언 조건과 함께 지정할 수 없다는 점에 유의하세요. `WHERE CURRENT OF`와 함께 커서를 사용하는 방법에 관한 자세한 정보는 [DECLARE](sql-declare.md)를 참고하세요.

`output_alias`
:   `RETURNING` 목록에서 `OLD`나 `NEW` 행의 선택적 대체 이름입니다.

    기본적으로 `OLD.column_name`이나 `OLD.*`를 써서 대상 테이블의 이전 값을 반환하고, `NEW.column_name`이나 `NEW.*`를 써서 새 값을 반환할 수 있습니다. 별칭을 제공하면 이 이름들은 가려지며, 별칭을 사용하여 이전 행이나 새 행을 참조해야 합니다. 예를 들면 `RETURNING WITH (OLD AS o, NEW AS n) o.*, n.*`입니다.

`output_expression`
:   각 행이 갱신된 후 `UPDATE` 명령이 계산하여 반환할 표현식입니다. 표현식에는 `table_name`으로 이름을 지정한 테이블이나 `FROM`에 나열된 테이블의 모든 열 이름을 사용할 수 있습니다. 모든 열을 반환하려면 `*`를 쓰세요.

    열 이름이나 `*`를 `OLD`나 `NEW`, 또는 `OLD`나 `NEW`에 해당하는 `output_alias`로 한정하여 이전 값이나 새 값을 반환하게 할 수 있습니다. 한정하지 않은 열 이름이나 `*`, 또는 대상 테이블 이름이나 별칭으로 한정한 열 이름이나 `*`는 새 값을 반환합니다.

`output_name`
:   반환되는 열에 사용할 이름입니다.

## 출력

성공적으로 완료되면 `UPDATE` 명령은 다음 형식의 명령 태그를 반환합니다.

```text
UPDATE count
```

`count`는 갱신된 행의 수이며, 값이 바뀌지 않은 일치하는 행도 포함합니다. `BEFORE UPDATE` 트리거가 갱신을 억제한 경우 이 수가 `condition`과 일치한 행의 수보다 적을 수 있다는 점에 유의하세요. `count`가 0이면 쿼리가 행을 갱신하지 않은 것입니다(이는 오류로 간주되지 않습니다).

`UPDATE` 명령에 `RETURNING` 절이 들어 있으면, 결과는 명령이 갱신한 행에 대해 계산된, `RETURNING` 목록에 정의된 열과 값이 들어 있는 `SELECT` 문의 결과와 비슷합니다.

## 참고

`FROM` 절이 있을 때 본질적으로 일어나는 일은 대상 테이블이 `from_item` 목록에 언급된 테이블과 조인되고, 조인의 각 출력 행이 대상 테이블에 대한 갱신 작업을 나타내는 것입니다. `FROM`을 사용할 때는 조인이 수정할 각 행마다 출력 행을 최대 하나 생성하도록 해야 합니다. 즉, 대상 행은 다른 테이블의 행 둘 이상과 조인되지 않아야 합니다. 그렇게 되면 조인 행 가운데 하나만 대상 행을 갱신하는 데 사용되지만, 어느 것이 사용될지 쉽게 예측할 수 없습니다.

이러한 불확정성 때문에 하위 SELECT 안에서만 다른 테이블을 참조하는 것이 더 안전하지만, 조인을 사용하는 것보다 읽기 어렵고 느린 경우가 많습니다.

파티션된 테이블의 경우 행을 갱신하면 행이 자신이 들어 있는 파티션의 파티션 제약 조건을 더 이상 만족하지 않게 될 수 있습니다. 이 경우 파티션 트리에 이 행이 파티션 제약 조건을 만족하는 다른 파티션이 있으면 행은 그 파티션으로 이동됩니다. 그런 파티션이 없으면 오류가 발생합니다. 내부적으로 행 이동은 실제로 `DELETE`와 `INSERT` 작업입니다.

이동되는 행에 대한 동시 `UPDATE`나 `DELETE`는 직렬화 실패 오류를 받을 가능성이 있습니다. 세션 1이 파티션 키에 `UPDATE`를 수행하고 있고, 그동안 이 행이 보이는 동시 세션 2가 이 행에 `UPDATE`나 `DELETE` 작업을 수행한다고 가정해 보겠습니다. 이 경우 세션 2의 `UPDATE`나 `DELETE`는 행 이동을 감지하고 직렬화 실패 오류(항상 SQLSTATE 코드 '40001'과 함께 반환됨)를 발생시킵니다. 이런 일이 발생하면 애플리케이션은 트랜잭션을 재시도하는 것이 좋을 수 있습니다. 테이블이 파티션되어 있지 않거나 행 이동이 없는 일반적인 경우라면, 세션 2는 새로 갱신된 행을 식별하고 이 새 행 버전에 `UPDATE`/`DELETE`를 수행했을 것입니다.

행을 로컬 파티션에서 외부 테이블 파티션으로 이동할 수 있지만(외부 데이터 래퍼가 튜플 라우팅을 지원하는 경우), 외부 테이블 파티션에서 다른 파티션으로는 이동할 수 없다는 점에 유의하세요.

외래 키가 `UPDATE` 쿼리에 언급된 상위 테이블과 같지 않은 원본 파티션의 상위 테이블을 직접 참조하는 것으로 확인되면, 한 파티션에서 다른 파티션으로 행을 이동하려는 시도는 실패합니다.

## 예제

테이블 `films`의 열 `kind`에서 단어 `Drama`를 `Dramatic`으로 변경합니다.

```sql
UPDATE films SET kind = 'Dramatic' WHERE kind = 'Drama';
```

테이블 `weather`의 한 행에서 온도 항목을 조정하고 강수량을 기본값으로 재설정합니다.

```sql
UPDATE weather SET temp_lo = temp_lo+1, temp_hi = temp_lo+15, prcp = DEFAULT
  WHERE city = 'San Francisco' AND date = '2003-07-03';
```

같은 작업을 수행하고 갱신된 항목과 이전 강수량 값을 반환합니다.

```sql
UPDATE weather SET temp_lo = temp_lo+1, temp_hi = temp_lo+15, prcp = DEFAULT
  WHERE city = 'San Francisco' AND date = '2003-07-03'
  RETURNING temp_lo, temp_hi, prcp, old.prcp AS old_prcp;
```

대체 열 목록 구문을 사용하여 같은 갱신을 수행합니다.

```sql
UPDATE weather SET (temp_lo, temp_hi, prcp) = (temp_lo+1, temp_lo+15, DEFAULT)
  WHERE city = 'San Francisco' AND date = '2003-07-03';
```

`FROM` 절 구문을 사용하여 Acme Corporation의 계정을 관리하는 영업 사원의 판매 횟수를 증가시킵니다.

```sql
UPDATE employees SET sales_count = sales_count + 1 FROM accounts
  WHERE accounts.name = 'Acme Corporation'
  AND employees.id = accounts.sales_person;
```

`WHERE` 절에 하위 SELECT를 사용하여 같은 작업을 수행합니다.

```sql
UPDATE employees SET sales_count = sales_count + 1 WHERE id =
  (SELECT sales_person FROM accounts WHERE name = 'Acme Corporation');
```

현재 할당된 영업 사원과 일치하도록 accounts 테이블의 연락처 이름을 갱신합니다.

```sql
UPDATE accounts SET (contact_first_name, contact_last_name) =
    (SELECT first_name, last_name FROM employees
     WHERE employees.id = accounts.sales_person);
```

조인으로도 비슷한 결과를 얻을 수 있습니다.

```sql
UPDATE accounts SET contact_first_name = first_name,
                    contact_last_name = last_name
  FROM employees WHERE employees.id = accounts.sales_person;
```

하지만 `employees.id`가 고유 키가 아니면 두 번째 쿼리는 예상하지 않은 결과를 낼 수 있는 반면, 첫 번째 쿼리는 일치하는 `id`가 여러 개 있으면 오류를 발생시키도록 보장됩니다. 또한 특정 `accounts.sales_person` 항목과 일치하는 것이 없으면, 첫 번째 쿼리는 해당 이름 필드를 NULL로 설정하는 반면 두 번째 쿼리는 그 행을 전혀 갱신하지 않습니다.

현재 데이터와 일치하도록 요약 테이블의 통계를 갱신합니다.

```sql
UPDATE summary s SET (sum_x, sum_y, avg_x, avg_y) =
    (SELECT sum(x), sum(y), avg(x), avg(y) FROM data d
     WHERE d.group_id = s.group_id);
```

재고 수량과 함께 새 재고 품목을 삽입하려고 시도합니다. 품목이 이미 존재하면 대신 기존 품목의 재고 수를 갱신합니다. 전체 트랜잭션을 실패하게 하지 않고 이렇게 하려면 세이브포인트를 사용하세요.

```sql
BEGIN;
-- other operations
SAVEPOINT sp1;
INSERT INTO wines VALUES('Chateau Lafite 2003', '24');
-- Assume the above fails because of a unique key violation,
-- so now we issue these commands:
ROLLBACK TO sp1;
UPDATE wines SET stock = stock + 24 WHERE winename = 'Chateau Lafite 2003';
-- continue with other operations, and eventually
COMMIT;
```

커서 `c_films`가 현재 위치한 행에서 테이블 `films`의 `kind` 열을 변경합니다.

```sql
UPDATE films SET kind = 'Dramatic' WHERE CURRENT OF c_films;
```

많은 행에 영향을 주는 갱신은 테이블 부풀음, 복제본 지연 증가, 잠금 경합 증가 등 시스템 성능에 부정적인 영향을 줄 수 있습니다. 이런 상황에서는 작업을 더 작은 배치로 수행하고, 가능하면 배치 사이에 테이블에 `VACUUM` 작업을 수행하는 것이 합리적일 수 있습니다. `UPDATE`에는 `LIMIT` 절이 없지만, [공통 테이블 표현식](queries-with.md)과 자체 조인을 사용하여 비슷한 효과를 얻을 수 있습니다. 표준 PostgreSQL 테이블 접근 메서드에서는 시스템 열 [ctid](ddl-system-columns.md#DDL-SYSTEM-COLUMNS-CTID)에 대한 자체 조인이 매우 효율적입니다.

```sql
WITH exceeded_max_retries AS (
  SELECT w.ctid FROM work_item AS w
    WHERE w.status = 'active' AND w.num_retries > 10
    ORDER BY w.retry_timestamp
    FOR UPDATE
    LIMIT 5000
)
UPDATE work_item SET status = 'failed'
  FROM exceeded_max_retries AS emr
  WHERE work_item.ctid = emr.ctid;
```

갱신할 행이 남지 않을 때까지 이 명령을 반복해야 합니다. (이러한 `ctid`의 사용은 쿼리를 반복하여 실행하므로 `ctid`가 변경되는 문제를 피할 수 있어서만 안전합니다.) `ORDER BY` 절을 사용하면 명령이 어떤 행을 갱신할지 우선순위를 정할 수 있습니다. 또한 다른 갱신 작업이 같은 순서를 사용하면 교착 상태를 방지할 수도 있습니다. 잠금 경합이 우려되면 CTE에 `SKIP LOCKED`를 추가하여 여러 명령이 같은 행을 갱신하지 못하게 할 수 있습니다. 하지만 그러면 일치하는 행을 놓치지 않았는지 확인하기 위해 마지막에 `SKIP LOCKED`나 `LIMIT` 없는 `UPDATE`가 필요합니다.

## 호환성

이 명령은 SQL 표준을 따릅니다. 단, `FROM`과 `RETURNING` 절은 PostgreSQL 확장이며, `UPDATE`와 함께 `WITH`를 사용하는 기능도 마찬가지입니다.

일부 다른 데이터베이스 시스템은 `FROM` 안에 대상 테이블을 다시 나열해야 하는 `FROM` 옵션을 제공합니다. PostgreSQL은 `FROM`을 그렇게 해석하지 않습니다. 이 확장을 사용하는 애플리케이션을 이식할 때 주의하세요.

표준에 따르면 괄호로 묶은 대상 열 이름의 하위 목록에 대한 원본 값은 올바른 수의 열을 산출하는 행 값을 가지는 어떤 표현식이든 될 수 있습니다. PostgreSQL에서는 원본 값이 [행 생성자](sql-expressions.md#SQL-SYNTAX-ROW-CONSTRUCTORS)나 하위 `SELECT`인 경우만 허용됩니다. 행 생성자의 경우 개별 열의 갱신된 값을 `DEFAULT`로 지정할 수 있지만, 하위 `SELECT` 안에서는 지정할 수 없습니다.
