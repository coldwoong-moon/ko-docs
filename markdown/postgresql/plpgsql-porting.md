<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-porting.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.13. Oracle PL/SQL에서 이식 {#PLPGSQL-PORTING}

이 절에서는 Oracle에서 PostgreSQL로 애플리케이션을 이식하는 개발자를 돕기 위해, PostgreSQL의 PL/pgSQL 언어와 Oracle의 PL/SQL 언어 사이의 차이점을 설명합니다.

PL/pgSQL은 많은 면에서 PL/SQL과 비슷합니다. 블록 구조의 명령형 언어이며 모든 변수를 선언해야 합니다. 할당, 루프, 조건문도 비슷합니다. PL/SQL에서 PL/pgSQL로 이식할 때 염두에 두어야 할 주요 차이점은 다음과 같습니다.

-   SQL 명령에서 사용하는 이름이 명령에서 사용하는 테이블의 열 이름일 수도 있고 함수의 변수에 대한 참조일 수도 있으면, PL/SQL은 이를 열 이름으로 처리합니다. 기본적으로 PL/pgSQL은 이름이 모호하다는 오류를 발생시킵니다. [41.11.1절](plpgsql-implementation.md#PLPGSQL-VAR-SUBST)에 설명된 것처럼 `plpgsql.variable_conflict` = `use_column`을 지정하여 이 동작을 PL/SQL과 일치하도록 변경할 수 있습니다. 처음부터 그러한 모호함을 피하는 것이 가장 좋은 경우가 많지만, 이 동작에 의존하는 많은 양의 코드를 이식해야 하는 경우에는 `variable_conflict`를 설정하는 것이 최선의 해결책일 수 있습니다.

-   PostgreSQL에서 함수 본문은 문자열 리터럴로 써야 합니다. 따라서 달러 인용을 사용하거나 함수 본문의 작은따옴표를 이스케이프해야 합니다. ([41.12.1절](plpgsql-development-tips.md#PLPGSQL-QUOTE-TIPS)을 참고하세요.)

-   데이터 타입 이름을 바꿔야 하는 경우가 많습니다. 예를 들어 Oracle에서는 문자열 값을 흔히 SQL 표준이 아닌 타입인 `varchar2` 타입으로 선언합니다. PostgreSQL에서는 대신 `varchar`나 `text` 타입을 사용하세요. 마찬가지로 타입 `number`를 `numeric`으로 바꾸거나, 더 적절한 것이 있으면 다른 숫자 데이터 타입을 사용하세요.

-   패키지 대신 스키마를 사용하여 함수를 그룹으로 구성하세요.

-   패키지가 없으므로 패키지 수준 변수도 없습니다. 이는 다소 불편합니다. 대신 세션별 상태를 임시 테이블에 보관할 수 있습니다.

-   `REVERSE`가 있는 정수 `FOR` 루프는 다르게 동작합니다. PL/SQL은 두 번째 숫자에서 첫 번째 숫자로 내려가며 세는 반면, PL/pgSQL은 첫 번째 숫자에서 두 번째 숫자로 내려가며 세므로, 이식할 때 루프 경계를 서로 바꿔야 합니다. 이러한 비호환성은 유감스럽지만 변경될 가능성은 낮습니다. ([41.6.5.5절](plpgsql-control-structures.md#PLPGSQL-INTEGER-FOR)을 참고하세요.)

-   (커서가 아닌) 질의에 대한 `FOR` 루프도 다르게 동작합니다. PL/SQL은 대상 변수를 항상 암시적으로 선언하지만, PL/pgSQL에서는 대상 변수가 선언되어 있어야 합니다. 이 방식의 장점은 루프가 종료된 후에도 변수 값에 여전히 접근할 수 있다는 것입니다.

-   커서 변수를 사용하는 데에는 여러 가지 표기상의 차이가 있습니다.

## 41.13.1. 이식 예제 {#PLPGSQL-PORTING-EXAMPLES}

[예제 41.9](#PGSQL-PORTING-EX1)는 단순한 함수를 PL/SQL에서 PL/pgSQL로 이식하는 방법을 보여 줍니다.

<a id="PGSQL-PORTING-EX1"></a>**예제 41.9. 단순한 함수를 PL/SQL에서 PL/pgSQL로 이식**

다음은 Oracle PL/SQL 함수입니다.

```sql
CREATE OR REPLACE FUNCTION cs_fmt_browser_version(v_name varchar2,
                                                  v_version varchar2)
RETURN varchar2 IS
BEGIN
    IF v_version IS NULL THEN
        RETURN v_name;
    END IF;
    RETURN v_name || '/' || v_version;
END;
/
show errors;
```

이 함수를 살펴보면서 PL/pgSQL과의 차이점을 알아보겠습니다.

-   타입 이름 `varchar2`는 `varchar`나 `text`로 변경해야 합니다. 이 절의 예제에서는 `varchar`를 사용하지만, 특정한 문자열 길이 제한이 필요하지 않으면 `text`가 더 좋은 선택인 경우가 많습니다.

-   함수 원형(함수 본문이 아님)의 `RETURN` 키워드는 PostgreSQL에서 `RETURNS`가 됩니다. 또한 `IS`는 `AS`가 되며, PL/pgSQL이 사용할 수 있는 유일한 함수 언어가 아니므로 `LANGUAGE` 절을 추가해야 합니다.

-   PostgreSQL에서 함수 본문은 문자열 리터럴로 간주되므로, 따옴표나 달러 인용으로 둘러싸야 합니다. 이는 Oracle 방식에서 끝을 나타내는 `/`를 대신합니다.

-   `show errors` 명령은 PostgreSQL에 존재하지 않으며, 오류가 자동으로 보고되므로 필요하지도 않습니다.

이 함수를 PostgreSQL로 이식하면 다음과 같습니다.

```sql
CREATE OR REPLACE FUNCTION cs_fmt_browser_version(v_name varchar,
                                                  v_version varchar)
RETURNS varchar AS $$
BEGIN
    IF v_version IS NULL THEN
        RETURN v_name;
    END IF;
    RETURN v_name || '/' || v_version;
END;
$$ LANGUAGE plpgsql;
```

[예제 41.10](#PLPGSQL-PORTING-EX2)은 다른 함수를 만드는 함수를 이식하는 방법과 그에 따른 인용 문제를 처리하는 방법을 보여 줍니다.

<a id="PLPGSQL-PORTING-EX2"></a>**예제 41.10. 다른 함수를 만드는 함수를 PL/SQL에서 PL/pgSQL로 이식**

다음 프로시저는 `SELECT` 문에서 행을 가져와, 효율성을 위해 그 결과를 `IF` 문에 넣은 큰 함수를 만듭니다.

다음은 Oracle 버전입니다.

```sql
CREATE OR REPLACE PROCEDURE cs_update_referrer_type_proc IS
    CURSOR referrer_keys IS
        SELECT * FROM cs_referrer_keys
        ORDER BY try_order;
    func_cmd VARCHAR(4000);
BEGIN
    func_cmd := 'CREATE OR REPLACE FUNCTION cs_find_referrer_type(v_host IN VARCHAR2,
                 v_domain IN VARCHAR2, v_url IN VARCHAR2) RETURN VARCHAR2 IS BEGIN';

    FOR referrer_key IN referrer_keys LOOP
        func_cmd := func_cmd ||
          ' IF v_' || referrer_key.kind
          || ' LIKE ''' || referrer_key.key_string
          || ''' THEN RETURN ''' || referrer_key.referrer_type
          || '''; END IF;';
    END LOOP;

    func_cmd := func_cmd || ' RETURN NULL; END;';

    EXECUTE IMMEDIATE func_cmd;
END;
/
show errors;
```

이 함수는 PostgreSQL에서 다음과 같이 됩니다.

```sql
CREATE OR REPLACE PROCEDURE cs_update_referrer_type_proc() AS $func$
DECLARE
    referrer_keys CURSOR IS
        SELECT * FROM cs_referrer_keys
        ORDER BY try_order;
    func_body text;
    func_cmd text;
BEGIN
    func_body := 'BEGIN';

    FOR referrer_key IN referrer_keys LOOP
        func_body := func_body ||
          ' IF v_' || referrer_key.kind
          || ' LIKE ' || quote_literal(referrer_key.key_string)
          || ' THEN RETURN ' || quote_literal(referrer_key.referrer_type)
          || '; END IF;' ;
    END LOOP;

    func_body := func_body || ' RETURN NULL; END;';

    func_cmd :=
      'CREATE OR REPLACE FUNCTION cs_find_referrer_type(v_host varchar,
                                                        v_domain varchar,
                                                        v_url varchar)
        RETURNS varchar AS '
      || quote_literal(func_body)
      || ' LANGUAGE plpgsql;' ;

    EXECUTE func_cmd;
END;
$func$ LANGUAGE plpgsql;
```

함수의 본문을 별도로 만들고 `quote_literal`을 거쳐 그 안의 모든 따옴표를 두 번 쓰는 방식에 주목하세요. `referrer_key.key_string` 필드에서 어떤 문자열이 삽입될지 확실히 알 수 없어서 새 함수를 정의하는 데 달러 인용을 안전하게 사용할 수 없으므로 이 기법이 필요합니다. (여기서는 `referrer_key.kind`가 항상 `host`, `domain`, `url` 가운데 하나라고 신뢰할 수 있지만, `referrer_key.key_string`은 무엇이든 될 수 있으며 특히 달러 기호가 들어 있을 수 있다고 가정합니다.) 이 함수는 `referrer_key.key_string`이나 `referrer_key.referrer_type`에 따옴표가 들어 있을 때 깨진 코드를 생성하지 않으므로, 실제로 Oracle 원본보다 개선된 것입니다.

[예제 41.11](#PLPGSQL-PORTING-EX3)은 `OUT` 매개변수와 문자열 조작이 있는 함수를 이식하는 방법을 보여 줍니다. PostgreSQL에는 내장 `instr` 함수가 없지만, 다른 함수들을 조합하여 만들 수 있습니다. [41.13.3절](#PLPGSQL-PORTING-APPENDIX)에는 더 쉽게 이식하기 위해 사용할 수 있는 `instr`의 PL/pgSQL 구현이 있습니다.

<a id="PLPGSQL-PORTING-EX3"></a>**예제 41.11. 문자열 조작과 `OUT` 매개변수가 있는 프로시저를 PL/SQL에서 PL/pgSQL로 이식**

다음 Oracle PL/SQL 프로시저는 URL을 구문 분석하여 여러 요소(호스트, 경로, 질의)를 반환하는 데 사용됩니다.

다음은 Oracle 버전입니다.

```sql
CREATE OR REPLACE PROCEDURE cs_parse_url(
    v_url IN VARCHAR2,
    v_host OUT VARCHAR2,  -- This will be passed back
    v_path OUT VARCHAR2,  -- This one too
    v_query OUT VARCHAR2) -- And this one
IS
    a_pos1 INTEGER;
    a_pos2 INTEGER;
BEGIN
    v_host := NULL;
    v_path := NULL;
    v_query := NULL;
    a_pos1 := instr(v_url, '//');

    IF a_pos1 = 0 THEN
        RETURN;
    END IF;
    a_pos2 := instr(v_url, '/', a_pos1 + 2);
    IF a_pos2 = 0 THEN
        v_host := substr(v_url, a_pos1 + 2);
        v_path := '/';
        RETURN;
    END IF;

    v_host := substr(v_url, a_pos1 + 2, a_pos2 - a_pos1 - 2);
    a_pos1 := instr(v_url, '?', a_pos2 + 1);

    IF a_pos1 = 0 THEN
        v_path := substr(v_url, a_pos2);
        RETURN;
    END IF;

    v_path := substr(v_url, a_pos2, a_pos1 - a_pos2);
    v_query := substr(v_url, a_pos1 + 1);
END;
/
show errors;
```

다음은 PL/pgSQL로 옮길 수 있는 한 가지 방법입니다.

```sql
CREATE OR REPLACE FUNCTION cs_parse_url(
    v_url IN VARCHAR,
    v_host OUT VARCHAR,  -- This will be passed back
    v_path OUT VARCHAR,  -- This one too
    v_query OUT VARCHAR) -- And this one
AS $$
DECLARE
    a_pos1 INTEGER;
    a_pos2 INTEGER;
BEGIN
    v_host := NULL;
    v_path := NULL;
    v_query := NULL;
    a_pos1 := instr(v_url, '//');

    IF a_pos1 = 0 THEN
        RETURN;
    END IF;
    a_pos2 := instr(v_url, '/', a_pos1 + 2);
    IF a_pos2 = 0 THEN
        v_host := substr(v_url, a_pos1 + 2);
        v_path := '/';
        RETURN;
    END IF;

    v_host := substr(v_url, a_pos1 + 2, a_pos2 - a_pos1 - 2);
    a_pos1 := instr(v_url, '?', a_pos2 + 1);

    IF a_pos1 = 0 THEN
        v_path := substr(v_url, a_pos2);
        RETURN;
    END IF;

    v_path := substr(v_url, a_pos2, a_pos1 - a_pos2);
    v_query := substr(v_url, a_pos1 + 1);
END;
$$ LANGUAGE plpgsql;
```

이 함수는 다음과 같이 사용할 수 있습니다.

```sql
SELECT * FROM cs_parse_url('http://foobar.com/query.cgi?baz');
```

[예제 41.12](#PLPGSQL-PORTING-EX4)는 Oracle에 고유한 수많은 기능을 사용하는 프로시저를 이식하는 방법을 보여 줍니다.

<a id="PLPGSQL-PORTING-EX4"></a>**예제 41.12. 프로시저를 PL/SQL에서 PL/pgSQL로 이식**

Oracle 버전은 다음과 같습니다.

```sql
CREATE OR REPLACE PROCEDURE cs_create_job(v_job_id IN INTEGER) IS
    a_running_job_count INTEGER;
BEGIN
    LOCK TABLE cs_jobs IN EXCLUSIVE MODE;

    SELECT count(*) INTO a_running_job_count FROM cs_jobs WHERE end_stamp IS NULL;

    IF a_running_job_count > 0 THEN
        COMMIT; -- free lock
        raise_application_error(-20000,
                 'Unable to create a new job: a job is currently running.');
    END IF;

    DELETE FROM cs_active_job;
    INSERT INTO cs_active_job(job_id) VALUES (v_job_id);

    BEGIN
        INSERT INTO cs_jobs (job_id, start_stamp) VALUES (v_job_id, now());
    EXCEPTION
        WHEN dup_val_on_index THEN NULL; -- don't worry if it already exists
    END;
    COMMIT;
END;
/
show errors
```

이 프로시저는 다음과 같이 PL/pgSQL로 이식할 수 있습니다.

```sql
CREATE OR REPLACE PROCEDURE cs_create_job(v_job_id integer) AS $$
DECLARE
    a_running_job_count integer;
BEGIN
    LOCK TABLE cs_jobs IN EXCLUSIVE MODE;

    SELECT count(*) INTO a_running_job_count FROM cs_jobs WHERE end_stamp IS NULL;

    IF a_running_job_count > 0 THEN
        COMMIT; -- free lock
        RAISE EXCEPTION 'Unable to create a new job: a job is currently running'; -- (1)
    END IF;

    DELETE FROM cs_active_job;
    INSERT INTO cs_active_job(job_id) VALUES (v_job_id);

    BEGIN
        INSERT INTO cs_jobs (job_id, start_stamp) VALUES (v_job_id, now());
    EXCEPTION
        WHEN unique_violation THEN -- (2)
            -- don't worry if it already exists
    END;
    COMMIT;
END;
$$ LANGUAGE plpgsql;
```

1.  `RAISE`의 구문은 Oracle의 문과 상당히 다르지만, 기본적인 경우인 `RAISE exception_name`은 비슷하게 동작합니다.

2.  PL/pgSQL이 지원하는 예외 이름은 Oracle의 예외 이름과 다릅니다. 내장 예외 이름의 집합이 훨씬 더 큽니다([부록 A](https://www.postgresql.org/docs/19/errcodes-appendix.html) 참고). 현재 사용자 정의 예외 이름을 선언하는 방법은 없지만, 대신 사용자가 선택한 SQLSTATE 값을 발생시킬 수 있습니다.

## 41.13.2. 그 밖에 주의할 점 {#PLPGSQL-PORTING-OTHER}

이 절에서는 Oracle PL/SQL 함수를 PostgreSQL로 이식할 때 주의해야 할 몇 가지 다른 사항을 설명합니다.

### 41.13.2.1. 예외 발생 후 암시적 롤백 {#PLPGSQL-PORTING-EXCEPTIONS}

PL/pgSQL에서 `EXCEPTION` 절이 예외를 포착하면, 블록의 `BEGIN` 이후 이루어진 모든 데이터베이스 변경 사항이 자동으로 롤백됩니다. 즉, 이 동작은 Oracle에서 다음과 같이 하는 것과 동등합니다.

```sql
BEGIN
    SAVEPOINT s1;
    ... code here ...
EXCEPTION
    WHEN ... THEN
        ROLLBACK TO s1;
        ... code here ...
    WHEN ... THEN
        ROLLBACK TO s1;
        ... code here ...
END;
```

이 스타일로 `SAVEPOINT`와 `ROLLBACK TO`를 사용하는 Oracle 프로시저를 옮기는 경우 작업은 쉽습니다. `SAVEPOINT`와 `ROLLBACK TO`를 생략하기만 하면 됩니다. `SAVEPOINT`와 `ROLLBACK TO`를 다른 방식으로 사용하는 프로시저가 있으면 실제로 생각을 좀 해야 합니다.

### 41.13.2.2. `EXECUTE` {#PLPGSQL-PORTING-OTHER-EXECUTE}

PL/pgSQL 버전의 `EXECUTE`는 PL/SQL 버전과 비슷하게 동작하지만, [41.5.4절](plpgsql-statements.md#PLPGSQL-STATEMENTS-EXECUTING-DYN)에 설명된 것처럼 `quote_literal`과 `quote_ident`를 사용해야 한다는 점을 기억해야 합니다. 이 함수들을 사용하지 않으면 `EXECUTE 'SELECT * FROM $1';`과 같은 유형의 구문은 안정적으로 동작하지 않습니다.

### 41.13.2.3. PL/pgSQL 함수 최적화 {#PLPGSQL-PORTING-OPTIMIZATION}

PostgreSQL은 실행을 최적화하기 위한 두 가지 함수 생성 수식자를 제공합니다. "휘발성"(같은 인수가 주어질 때 함수가 항상 같은 결과를 반환하는지)과 "엄격성"(인수 가운데 하나라도 null이면 함수가 null을 반환하는지)입니다. 자세한 내용은 [CREATE FUNCTION](sql-createfunction.md) 참조 페이지를 참고하세요.

이러한 최적화 속성을 활용하면 `CREATE FUNCTION` 문은 다음과 같은 모습이 될 수 있습니다.

```sql
CREATE FUNCTION foo(...) RETURNS integer AS $$
...
$$ LANGUAGE plpgsql STRICT IMMUTABLE;
```

## 41.13.3. 부록 {#PLPGSQL-PORTING-APPENDIX}

이 절에는 이식 작업을 단순화하는 데 사용할 수 있는 Oracle 호환 `instr` 함수 집합의 코드가 들어 있습니다.

```sql
--
-- instr functions that mimic Oracle's counterpart
-- Syntax: instr(string1, string2 [, n [, m]])
-- where [] denotes optional parameters.
--
-- Search string1, beginning at the nth character, for the mth occurrence
-- of string2.  If n is negative, search backwards, starting at the abs(n)'th
-- character from the end of string1.
-- If n is not passed, assume 1 (search starts at first character).
-- If m is not passed, assume 1 (find first occurrence).
-- Returns starting index of string2 in string1, or 0 if string2 is not found.
--

CREATE FUNCTION instr(varchar, varchar) RETURNS integer AS $$
BEGIN
    RETURN instr($1, $2, 1);
END;
$$ LANGUAGE plpgsql STRICT IMMUTABLE;


CREATE FUNCTION instr(string varchar, string_to_search_for varchar,
                      beg_index integer)
RETURNS integer AS $$
DECLARE
    pos integer NOT NULL DEFAULT 0;
    temp_str varchar;
    beg integer;
    length integer;
    ss_length integer;
BEGIN
    IF beg_index > 0 THEN
        temp_str := substring(string FROM beg_index);
        pos := position(string_to_search_for IN temp_str);

        IF pos = 0 THEN
            RETURN 0;
        ELSE
            RETURN pos + beg_index - 1;
        END IF;
    ELSIF beg_index < 0 THEN
        ss_length := char_length(string_to_search_for);
        length := char_length(string);
        beg := length + 1 + beg_index;

        WHILE beg > 0 LOOP
            temp_str := substring(string FROM beg FOR ss_length);
            IF string_to_search_for = temp_str THEN
                RETURN beg;
            END IF;

            beg := beg - 1;
        END LOOP;

        RETURN 0;
    ELSE
        RETURN 0;
    END IF;
END;
$$ LANGUAGE plpgsql STRICT IMMUTABLE;


CREATE FUNCTION instr(string varchar, string_to_search_for varchar,
                      beg_index integer, occur_index integer)
RETURNS integer AS $$
DECLARE
    pos integer NOT NULL DEFAULT 0;
    occur_number integer NOT NULL DEFAULT 0;
    temp_str varchar;
    beg integer;
    i integer;
    length integer;
    ss_length integer;
BEGIN
    IF occur_index <= 0 THEN
        RAISE 'argument ''%'' is out of range', occur_index
          USING ERRCODE = '22003';
    END IF;

    IF beg_index > 0 THEN
        beg := beg_index - 1;
        FOR i IN 1..occur_index LOOP
            temp_str := substring(string FROM beg + 1);
            pos := position(string_to_search_for IN temp_str);
            IF pos = 0 THEN
                RETURN 0;
            END IF;
            beg := beg + pos;
        END LOOP;

        RETURN beg;
    ELSIF beg_index < 0 THEN
        ss_length := char_length(string_to_search_for);
        length := char_length(string);
        beg := length + 1 + beg_index;

        WHILE beg > 0 LOOP
            temp_str := substring(string FROM beg FOR ss_length);
            IF string_to_search_for = temp_str THEN
                occur_number := occur_number + 1;
                IF occur_number = occur_index THEN
                    RETURN beg;
                END IF;
            END IF;

            beg := beg - 1;
        END LOOP;

        RETURN 0;
    ELSE
        RETURN 0;
    END IF;
END;
$$ LANGUAGE plpgsql STRICT IMMUTABLE;
```
