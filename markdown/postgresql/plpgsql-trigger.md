<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.10. 트리거 함수 {#PLPGSQL-TRIGGER}

PL/pgSQL을 사용하여 데이터 변경이나 데이터베이스 이벤트에 대한 트리거 함수를 정의할 수 있습니다. 트리거 함수는 `CREATE FUNCTION` 명령으로 만들며, 인수가 없고 반환 타입이 `trigger`(데이터 변경 트리거의 경우)나 `event_trigger`(데이터베이스 이벤트 트리거의 경우)인 함수로 선언합니다. 호출을 일으킨 조건을 설명하기 위해 `TG_something`이라는 이름의 특수 지역 변수들이 자동으로 정의됩니다.

## 41.10.1. 데이터 변경에 대한 트리거 {#PLPGSQL-DML-TRIGGER}

[데이터 변경 트리거](triggers.md)는 인수가 없고 반환 타입이 `trigger`인 함수로 선언합니다. 함수가 `CREATE TRIGGER`에 지정된 인수를 받을 것으로 예상하더라도 인수가 없는 것으로 선언해야 한다는 점에 유의하세요. 그러한 인수는 아래에 설명된 것처럼 `TG_ARGV`를 통해 전달됩니다.

PL/pgSQL 함수가 트리거로 호출되면 최상위 블록에 몇 가지 특수 변수가 자동으로 만들어집니다. 이 변수들은 다음과 같습니다.

<a id="PLPGSQL-DML-TRIGGER-NEW"></a>`NEW record`
:   행 수준 트리거의 `INSERT`/`UPDATE` 작업에 대한 새 데이터베이스 행입니다. 이 변수는 문 수준 트리거와 `DELETE` 작업에서는 null입니다.

<a id="PLPGSQL-DML-TRIGGER-OLD"></a>`OLD record`
:   행 수준 트리거의 `UPDATE`/`DELETE` 작업에 대한 이전 데이터베이스 행입니다. 이 변수는 문 수준 트리거와 `INSERT` 작업에서는 null입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-NAME"></a>`TG_NAME name`
:   실행된 트리거의 이름입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-WHEN"></a>`TG_WHEN text`
:   트리거의 정의에 따라 `BEFORE`, `AFTER`, `INSTEAD OF` 가운데 하나입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-LEVEL"></a>`TG_LEVEL text`
:   트리거의 정의에 따라 `ROW`나 `STATEMENT`입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-OP"></a>`TG_OP text`
:   트리거가 실행된 작업으로, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE` 가운데 하나입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-RELID"></a>`TG_RELID oid`([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)
:   트리거 호출을 일으킨 테이블의 객체 ID입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-RELNAME"></a>`TG_RELNAME name`
:   트리거 호출을 일으킨 테이블입니다. 이 변수는 이제 더 이상 권장되지 않으며 향후 릴리스에서 사라질 수 있습니다. 대신 `TG_TABLE_NAME`을 사용하세요.

<a id="PLPGSQL-DML-TRIGGER-TG-TABLE-NAME"></a>`TG_TABLE_NAME name`
:   트리거 호출을 일으킨 테이블입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-TABLE-SCHEMA"></a>`TG_TABLE_SCHEMA name`
:   트리거 호출을 일으킨 테이블의 스키마입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-NARGS"></a>`TG_NARGS integer`
:   `CREATE TRIGGER` 문에서 트리거 함수에 지정한 인수의 개수입니다.

<a id="PLPGSQL-DML-TRIGGER-TG-ARGV"></a>`TG_ARGV text[]`
:   `CREATE TRIGGER` 문의 인수입니다. 인덱스는 0부터 셉니다. 유효하지 않은 인덱스(0보다 작거나 `tg_nargs`보다 크거나 같음)를 사용하면 null 값이 됩니다.

트리거 함수는 `NULL`을 반환하거나, 트리거가 실행된 테이블과 정확히 같은 구조를 가진 레코드/행 값을 반환해야 합니다.

`BEFORE`로 실행된 행 수준 트리거는 null을 반환하여, 이 행에 대한 나머지 작업을 건너뛰도록 트리거 관리자에 알릴 수 있습니다(즉, 이후의 트리거는 실행되지 않으며 이 행에 대한 `INSERT`/`UPDATE`/`DELETE`도 일어나지 않습니다). null이 아닌 값을 반환하면 그 행 값으로 작업이 진행됩니다. `NEW`의 원래 값과 다른 행 값을 반환하면 삽입되거나 갱신될 행이 변경됩니다. 따라서 트리거 함수가 행 값을 변경하지 않고 트리거를 일으킨 동작이 정상적으로 성공하기를 원하면 `NEW`(또는 그와 같은 값)를 반환해야 합니다. 저장할 행을 변경하려면 `NEW`에서 개별 값을 직접 바꾸고 수정된 `NEW`를 반환하거나, 완전히 새로운 레코드/행을 만들어 반환할 수 있습니다. `DELETE`에 대한 before 트리거의 경우 반환된 값은 직접적인 효과가 없지만, 트리거 동작이 진행되게 하려면 null이 아니어야 합니다. `DELETE` 트리거에서는 `NEW`가 null이므로 이를 반환하는 것은 보통 합리적이지 않다는 점에 유의하세요. `DELETE` 트리거에서 일반적인 관용구는 `OLD`를 반환하는 것입니다.

`INSTEAD OF` 트리거(항상 행 수준 트리거이며 뷰에만 사용할 수 있음)는 null을 반환하여, 아무런 갱신도 수행하지 않았으며 이 행에 대한 나머지 작업을 건너뛰어야 한다고 알릴 수 있습니다(즉, 이후의 트리거는 실행되지 않으며, 이를 둘러싼 `INSERT`/`UPDATE`/`DELETE`의 영향받은 행 상태에 이 행이 집계되지 않습니다). 그러지 않으면 트리거가 요청된 작업을 수행했음을 알리기 위해 null이 아닌 값을 반환해야 합니다. `INSERT`와 `UPDATE` 작업의 경우 반환 값은 `NEW`여야 하며, 트리거 함수는 `INSERT RETURNING`과 `UPDATE RETURNING`을 지원하기 위해 이를 수정할 수 있습니다(이는 이후의 트리거에 전달되는 행 값이나, `ON CONFLICT DO UPDATE` 절이 있는 `INSERT` 문 안에서 특수한 `EXCLUDED` 별칭 참조에 전달되는 행 값에도 영향을 줍니다). `DELETE` 작업의 경우 반환 값은 `OLD`여야 합니다.

`AFTER`로 실행된 행 수준 트리거나, `BEFORE` 또는 `AFTER`로 실행된 문 수준 트리거의 반환 값은 항상 무시됩니다. 따라서 null이어도 됩니다. 하지만 이러한 유형의 트리거는 모두 오류를 발생시켜 전체 작업을 중단할 수 있습니다.

[예제 41.3](#PLPGSQL-TRIGGER-EXAMPLE)은 PL/pgSQL 트리거 함수의 예를 보여 줍니다.

<a id="PLPGSQL-TRIGGER-EXAMPLE"></a>**예제 41.3. PL/pgSQL 트리거 함수**

이 예제 트리거는 테이블에 행이 삽입되거나 갱신될 때마다 현재 사용자 이름과 시각이 행에 기록되도록 합니다. 또한 직원의 이름이 지정되어 있는지와 급여가 양수 값인지 검사합니다.

```sql
CREATE TABLE emp (
    empname           text,
    salary            integer,
    last_date         timestamp,
    last_user         text
);

CREATE FUNCTION emp_stamp() RETURNS trigger AS $emp_stamp$
    BEGIN
        -- Check that empname and salary are given
        IF NEW.empname IS NULL THEN
            RAISE EXCEPTION 'empname cannot be null';
        END IF;
        IF NEW.salary IS NULL THEN
            RAISE EXCEPTION '% cannot have null salary', NEW.empname;
        END IF;

        -- Who works for us when they must pay for it?
        IF NEW.salary < 0 THEN
            RAISE EXCEPTION '% cannot have a negative salary', NEW.empname;
        END IF;

        -- Remember who changed the payroll when
        NEW.last_date := current_timestamp;
        NEW.last_user := current_user;
        RETURN NEW;
    END;
$emp_stamp$ LANGUAGE plpgsql;

CREATE TRIGGER emp_stamp BEFORE INSERT OR UPDATE ON emp
    FOR EACH ROW EXECUTE FUNCTION emp_stamp();
```

테이블의 변경 사항을 기록하는 또 다른 방법은 발생하는 각 삽입, 갱신, 삭제에 대한 행을 담는 새 테이블을 만드는 것입니다. 이 방식은 테이블의 변경 사항을 감사하는 것으로 생각할 수 있습니다. [예제 41.4](#PLPGSQL-TRIGGER-AUDIT-EXAMPLE)는 PL/pgSQL 감사 트리거 함수의 예를 보여 줍니다.

<a id="PLPGSQL-TRIGGER-AUDIT-EXAMPLE"></a>**예제 41.4. 감사를 위한 PL/pgSQL 트리거 함수**

이 예제 트리거는 `emp` 테이블에서 일어나는 모든 행의 삽입, 갱신, 삭제가 `emp_audit` 테이블에 기록되도록(즉, 감사되도록) 합니다. 현재 시각과 사용자 이름이 수행된 작업의 유형과 함께 행에 기록됩니다.

```sql
CREATE TABLE emp (
    empname           text NOT NULL,
    salary            integer
);

CREATE TABLE emp_audit(
    operation         char(1)   NOT NULL,
    stamp             timestamp NOT NULL,
    userid            text      NOT NULL,
    empname           text      NOT NULL,
    salary            integer
);

CREATE OR REPLACE FUNCTION process_emp_audit() RETURNS TRIGGER AS $emp_audit$
    BEGIN
        --
        -- Create a row in emp_audit to reflect the operation performed on emp,
        -- making use of the special variable TG_OP to work out the operation.
        --
        IF (TG_OP = 'DELETE') THEN
            INSERT INTO emp_audit SELECT 'D', now(), current_user, OLD.*;
        ELSIF (TG_OP = 'UPDATE') THEN
            INSERT INTO emp_audit SELECT 'U', now(), current_user, NEW.*;
        ELSIF (TG_OP = 'INSERT') THEN
            INSERT INTO emp_audit SELECT 'I', now(), current_user, NEW.*;
        END IF;
        RETURN NULL; -- result is ignored since this is an AFTER trigger
    END;
$emp_audit$ LANGUAGE plpgsql;

CREATE TRIGGER emp_audit
AFTER INSERT OR UPDATE OR DELETE ON emp
    FOR EACH ROW EXECUTE FUNCTION process_emp_audit();
```

앞의 예제를 변형한 것으로, 메인 테이블을 감사 테이블과 조인하는 뷰를 사용하여 각 항목이 마지막으로 수정된 시점을 보여 줄 수 있습니다. 이 방식은 여전히 테이블 변경 사항의 전체 감사 추적을 기록하지만, 각 항목에 대해 감사 추적에서 얻은 마지막 수정 타임스탬프만 보여 주는 단순화된 감사 추적 뷰도 제공합니다. [예제 41.5](#PLPGSQL-VIEW-TRIGGER-AUDIT-EXAMPLE)는 PL/pgSQL로 작성된 뷰에 대한 감사 트리거의 예를 보여 줍니다.

<a id="PLPGSQL-VIEW-TRIGGER-AUDIT-EXAMPLE"></a>**예제 41.5. 감사를 위한 PL/pgSQL 뷰 트리거 함수**

이 예제는 뷰에 트리거를 사용하여 뷰를 갱신할 수 있게 하고, 뷰에서 일어나는 모든 행의 삽입, 갱신, 삭제가 `emp_audit` 테이블에 기록되도록(즉, 감사되도록) 합니다. 현재 시각과 사용자 이름이 수행된 작업의 유형과 함께 기록되며, 뷰는 각 행의 마지막 수정 시각을 표시합니다.

```sql
CREATE TABLE emp (
    empname           text PRIMARY KEY,
    salary            integer
);

CREATE TABLE emp_audit(
    operation         char(1)   NOT NULL,
    userid            text      NOT NULL,
    empname           text      NOT NULL,
    salary            integer,
    stamp             timestamp NOT NULL
);

CREATE VIEW emp_view AS
    SELECT e.empname,
           e.salary,
           max(ea.stamp) AS last_updated
      FROM emp e
      LEFT JOIN emp_audit ea ON ea.empname = e.empname
     GROUP BY 1, 2;

CREATE OR REPLACE FUNCTION update_emp_view() RETURNS TRIGGER AS $$
    BEGIN
        --
        -- Perform the required operation on emp, and create a row in emp_audit
        -- to reflect the change made to emp.
        --
        IF (TG_OP = 'DELETE') THEN
            DELETE FROM emp WHERE empname = OLD.empname;
            IF NOT FOUND THEN RETURN NULL; END IF;

            OLD.last_updated = now();
            INSERT INTO emp_audit VALUES('D', current_user, OLD.*);
            RETURN OLD;
        ELSIF (TG_OP = 'UPDATE') THEN
            UPDATE emp SET salary = NEW.salary WHERE empname = OLD.empname;
            IF NOT FOUND THEN RETURN NULL; END IF;

            NEW.last_updated = now();
            INSERT INTO emp_audit VALUES('U', current_user, NEW.*);
            RETURN NEW;
        ELSIF (TG_OP = 'INSERT') THEN
            INSERT INTO emp VALUES(NEW.empname, NEW.salary);

            NEW.last_updated = now();
            INSERT INTO emp_audit VALUES('I', current_user, NEW.*);
            RETURN NEW;
        END IF;
    END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER emp_audit
INSTEAD OF INSERT OR UPDATE OR DELETE ON emp_view
    FOR EACH ROW EXECUTE FUNCTION update_emp_view();
```

트리거의 한 가지 용도는 다른 테이블의 요약 테이블을 유지하는 것입니다. 만들어진 요약은 특정 질의에서 원래 테이블 대신 사용할 수 있으며, 실행 시간이 크게 줄어드는 경우가 많습니다. 이 기법은 측정하거나 관찰한 데이터의 테이블(팩트 테이블이라고 함)이 매우 클 수 있는 데이터 웨어하우징에서 흔히 사용됩니다. [예제 41.6](#PLPGSQL-TRIGGER-SUMMARY-EXAMPLE)은 데이터 웨어하우스에 있는 팩트 테이블의 요약 테이블을 유지하는 PL/pgSQL 트리거 함수의 예를 보여 줍니다.

<a id="PLPGSQL-TRIGGER-SUMMARY-EXAMPLE"></a>**예제 41.6. 요약 테이블을 유지하기 위한 PL/pgSQL 트리거 함수**

여기에 자세히 설명된 스키마는 부분적으로 Ralph Kimball의 *The Data Warehouse Toolkit*에 있는 *Grocery Store* 예제를 바탕으로 합니다.

```sql
--
-- Main tables - time dimension and sales fact.
--
CREATE TABLE time_dimension (
    time_key                    integer NOT NULL,
    day_of_week                 integer NOT NULL,
    day_of_month                integer NOT NULL,
    month                       integer NOT NULL,
    quarter                     integer NOT NULL,
    year                        integer NOT NULL
);
CREATE UNIQUE INDEX time_dimension_key ON time_dimension(time_key);

CREATE TABLE sales_fact (
    time_key                    integer NOT NULL,
    product_key                 integer NOT NULL,
    store_key                   integer NOT NULL,
    amount_sold                 numeric(12,2) NOT NULL,
    units_sold                  integer NOT NULL,
    amount_cost                 numeric(12,2) NOT NULL
);
CREATE INDEX sales_fact_time ON sales_fact(time_key);

--
-- Summary table - sales by time.
--
CREATE TABLE sales_summary_bytime (
    time_key                    integer NOT NULL,
    amount_sold                 numeric(15,2) NOT NULL,
    units_sold                  numeric(12) NOT NULL,
    amount_cost                 numeric(15,2) NOT NULL
);
CREATE UNIQUE INDEX sales_summary_bytime_key ON sales_summary_bytime(time_key);

--
-- Function and trigger to amend summarized column(s) on UPDATE, INSERT, DELETE.
--
CREATE OR REPLACE FUNCTION maint_sales_summary_bytime() RETURNS TRIGGER
AS $maint_sales_summary_bytime$
    DECLARE
        delta_time_key          integer;
        delta_amount_sold       numeric(15,2);
        delta_units_sold        numeric(12);
        delta_amount_cost       numeric(15,2);
    BEGIN

        -- Work out the increment/decrement amount(s).
        IF (TG_OP = 'DELETE') THEN

            delta_time_key = OLD.time_key;
            delta_amount_sold = -1 * OLD.amount_sold;
            delta_units_sold = -1 * OLD.units_sold;
            delta_amount_cost = -1 * OLD.amount_cost;

        ELSIF (TG_OP = 'UPDATE') THEN

            -- forbid updates that change the time_key -
            -- (probably not too onerous, as DELETE + INSERT is how most
            -- changes will be made).
            IF ( OLD.time_key != NEW.time_key) THEN
                RAISE EXCEPTION 'Update of time_key : % -> % not allowed',
                                                      OLD.time_key, NEW.time_key;
            END IF;

            delta_time_key = OLD.time_key;
            delta_amount_sold = NEW.amount_sold - OLD.amount_sold;
            delta_units_sold = NEW.units_sold - OLD.units_sold;
            delta_amount_cost = NEW.amount_cost - OLD.amount_cost;

        ELSIF (TG_OP = 'INSERT') THEN

            delta_time_key = NEW.time_key;
            delta_amount_sold = NEW.amount_sold;
            delta_units_sold = NEW.units_sold;
            delta_amount_cost = NEW.amount_cost;

        END IF;


        -- Insert or update the summary row with the new values.
        <<insert_update>>
        LOOP
            UPDATE sales_summary_bytime
                SET amount_sold = amount_sold + delta_amount_sold,
                    units_sold = units_sold + delta_units_sold,
                    amount_cost = amount_cost + delta_amount_cost
                WHERE time_key = delta_time_key;

            EXIT insert_update WHEN found;

            BEGIN
                INSERT INTO sales_summary_bytime (
                            time_key,
                            amount_sold,
                            units_sold,
                            amount_cost)
                    VALUES (
                            delta_time_key,
                            delta_amount_sold,
                            delta_units_sold,
                            delta_amount_cost
                           );

                EXIT insert_update;

            EXCEPTION
                WHEN UNIQUE_VIOLATION THEN
                    -- do nothing
            END;
        END LOOP insert_update;

        RETURN NULL;

    END;
$maint_sales_summary_bytime$ LANGUAGE plpgsql;

CREATE TRIGGER maint_sales_summary_bytime
AFTER INSERT OR UPDATE OR DELETE ON sales_fact
    FOR EACH ROW EXECUTE FUNCTION maint_sales_summary_bytime();

INSERT INTO sales_fact VALUES(1,1,1,10,3,15);
INSERT INTO sales_fact VALUES(1,2,1,20,5,35);
INSERT INTO sales_fact VALUES(2,2,1,40,15,135);
INSERT INTO sales_fact VALUES(2,3,1,10,1,13);
SELECT * FROM sales_summary_bytime;
DELETE FROM sales_fact WHERE product_key = 1;
SELECT * FROM sales_summary_bytime;
UPDATE sales_fact SET units_sold = units_sold * 2;
SELECT * FROM sales_summary_bytime;
```

`AFTER` 트리거는 *전환 테이블*을 활용하여 트리거를 일으킨 문이 변경한 전체 행 집합을 검사할 수도 있습니다. `CREATE TRIGGER` 명령은 전환 테이블 하나 또는 둘 다에 이름을 할당하며, 그러면 함수는 그 이름을 읽기 전용 임시 테이블인 것처럼 참조할 수 있습니다. [예제 41.7](#PLPGSQL-TRIGGER-AUDIT-TRANSITION-EXAMPLE)은 그 예를 보여 줍니다.

<a id="PLPGSQL-TRIGGER-AUDIT-TRANSITION-EXAMPLE"></a>**예제 41.7. 전환 테이블을 사용한 감사**

이 예제는 [예제 41.4](#PLPGSQL-TRIGGER-AUDIT-EXAMPLE)와 같은 결과를 내지만, 모든 행에 대해 실행되는 트리거를 사용하는 대신 관련 정보를 전환 테이블에 모은 후 문마다 한 번 실행되는 트리거를 사용합니다. 호출한 문이 많은 행을 수정한 경우 이 방식은 행 트리거 방식보다 훨씬 더 빠를 수 있습니다. 각 경우마다 `REFERENCING` 절이 달라야 하므로 이벤트의 종류마다 별도의 트리거를 선언해야 한다는 점에 주목하세요. 하지만 원한다면 단일 트리거 함수를 사용할 수 있습니다. (실제로는 별도의 함수 세 개를 사용하여 `TG_OP`에 대한 런타임 검사를 피하는 것이 더 좋을 수 있습니다.)

```sql
CREATE TABLE emp (
    empname           text NOT NULL,
    salary            integer
);

CREATE TABLE emp_audit(
    operation         char(1)   NOT NULL,
    stamp             timestamp NOT NULL,
    userid            text      NOT NULL,
    empname           text      NOT NULL,
    salary            integer
);

CREATE OR REPLACE FUNCTION process_emp_audit() RETURNS TRIGGER AS $emp_audit$
    BEGIN
        --
        -- Create rows in emp_audit to reflect the operations performed on emp,
        -- making use of the special variable TG_OP to work out the operation.
        --
        IF (TG_OP = 'DELETE') THEN
            INSERT INTO emp_audit
                SELECT 'D', now(), current_user, o.* FROM old_table o;
        ELSIF (TG_OP = 'UPDATE') THEN
            INSERT INTO emp_audit
                SELECT 'U', now(), current_user, n.* FROM new_table n;
        ELSIF (TG_OP = 'INSERT') THEN
            INSERT INTO emp_audit
                SELECT 'I', now(), current_user, n.* FROM new_table n;
        END IF;
        RETURN NULL; -- result is ignored since this is an AFTER trigger
    END;
$emp_audit$ LANGUAGE plpgsql;

CREATE TRIGGER emp_audit_ins
    AFTER INSERT ON emp
    REFERENCING NEW TABLE AS new_table
    FOR EACH STATEMENT EXECUTE FUNCTION process_emp_audit();
CREATE TRIGGER emp_audit_upd
    AFTER UPDATE ON emp
    REFERENCING OLD TABLE AS old_table NEW TABLE AS new_table
    FOR EACH STATEMENT EXECUTE FUNCTION process_emp_audit();
CREATE TRIGGER emp_audit_del
    AFTER DELETE ON emp
    REFERENCING OLD TABLE AS old_table
    FOR EACH STATEMENT EXECUTE FUNCTION process_emp_audit();
```

## 41.10.2. 이벤트에 대한 트리거 {#PLPGSQL-EVENT-TRIGGER}

PL/pgSQL을 사용하여 [이벤트 트리거](event-triggers.md)를 정의할 수 있습니다. PostgreSQL에서는 이벤트 트리거로 호출될 함수를 인수가 없고 반환 타입이 `event_trigger`인 함수로 선언해야 합니다.

PL/pgSQL 함수가 이벤트 트리거로 호출되면 최상위 블록에 몇 가지 특수 변수가 자동으로 만들어집니다. 이 변수들은 다음과 같습니다.

<a id="PLPGSQL-EVENT-TRIGGER-TG-EVENT"></a>`TG_EVENT text`
:   트리거가 실행된 이벤트입니다.

<a id="PLPGSQL-EVENT-TRIGGER-TG-TAG"></a>`TG_TAG text`
:   트리거가 실행된 명령 태그입니다.

[예제 41.8](#PLPGSQL-EVENT-TRIGGER-EXAMPLE)은 PL/pgSQL 이벤트 트리거 함수의 예를 보여 줍니다.

<a id="PLPGSQL-EVENT-TRIGGER-EXAMPLE"></a>**예제 41.8. PL/pgSQL 이벤트 트리거 함수**

이 예제 트리거는 지원되는 명령이 실행될 때마다 단순히 `NOTICE` 메시지를 발생시킵니다.

```sql
CREATE OR REPLACE FUNCTION snitch() RETURNS event_trigger AS $$
BEGIN
    RAISE NOTICE 'snitch: % %', tg_event, tg_tag;
END;
$$ LANGUAGE plpgsql;

CREATE EVENT TRIGGER snitch ON ddl_command_start EXECUTE FUNCTION snitch();
```
